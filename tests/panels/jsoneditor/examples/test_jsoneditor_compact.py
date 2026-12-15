"""Playwright test: dense (compact) JsonEditor list controls and resizing."""

import copy

import panel as pn
import pytest
from playwright.sync_api import Locator, Page, expect

from examples.panels.jsoneditor.jsoneditor_compact import INSTANCE, app, compact_editor, width_slider
from panelini.testing import stop_server, wait_for_port, wait_until

# Scope every locator to the compact editor (the default editor renders the same schema)
COMPACT = ".je-compact"


def _right_edge(locator: Locator) -> float:
    box = locator.bounding_box()
    assert box is not None, "element is not rendered"
    return box["x"] + box["width"]


def _width(locator: Locator) -> float:
    box = locator.bounding_box()
    assert box is not None, "element is not rendered"
    return box["width"]


def _row_button(page: Page, path: str, kind: str):
    return page.locator(f'{COMPACT} [data-schemapath="{path}"] > .je-row-actions > .{kind}').first


@pytest.mark.media(role="feature", capture="screenshot", viewport=(1280, 760))
def test_compact_list_controls(page: Page, port):
    # The example's widgets are module-level: reset them so a retried run starts clean
    compact_editor.value = copy.deepcopy(INSTANCE)
    width_slider.value = 460
    server = pn.serve(app, port=port, threaded=True, show=False)
    wait_for_port(port)
    try:
        page.goto(f"http://localhost:{port}")
        page.locator(f"{COMPACT} .je-row-actions").first.wait_for()

        # Resizing after render reflows the content instead of overflowing the frame
        width_slider.value = 300
        wrapper = page.locator(COMPACT).first
        wait_until(lambda: _width(wrapper) <= 300)
        name_input = page.locator(f"{COMPACT} input[name='root[name]']").first
        assert _right_edge(name_input) <= _right_edge(wrapper)
        width_slider.value = 460
        wait_until(lambda: _width(wrapper) > 400)

        # Every row has all four actions; inapplicable ones are disabled, not hidden
        expect(_row_button(page, "root.tags.0", "moveup")).to_be_disabled()
        expect(_row_button(page, "root.tags.0", "movedown")).to_be_enabled()
        expect(_row_button(page, "root.tags.2", "moveup")).to_be_enabled()
        expect(_row_button(page, "root.tags.2", "movedown")).to_be_disabled()

        # Insert below the first tag: the new (empty) element lands at index 1
        _row_button(page, "root.tags.0", "json-editor-btntype-insert").click()
        wait_until(lambda: compact_editor.value["tags"] == ["sweet", "", "baked", "easy"])
        expect(_row_button(page, "root.tags.2", "movedown")).to_be_enabled()

        # Servings is bounded 1..3: at the minimum the bin and "Delete all" are unavailable
        expect(_row_button(page, "root.servings.0", "json-editor-btntype-delete")).to_be_disabled()
        servings_delete_all = page.locator(
            f'{COMPACT} [data-schemapath="root.servings"] .json-editor-btntype-deleteall'
        ).first
        expect(servings_delete_all).to_be_hidden()
        _row_button(page, "root.servings.0", "json-editor-btntype-insert").click()
        _row_button(page, "root.servings.1", "json-editor-btntype-insert").click()
        wait_until(lambda: len(compact_editor.value["servings"]) == 3)
        # At the maximum, no further inserts
        expect(_row_button(page, "root.servings.2", "json-editor-btntype-insert")).to_be_disabled()

        # Empty list: only the "+ Add" placeholder, which adds the first element
        add_note = page.locator(f'{COMPACT} [data-schemapath="root.notes"] .json-editor-btntype-add').first
        expect(add_note).to_be_visible()
        add_note.click()
        wait_until(lambda: compact_editor.value["notes"] == [""])
        expect(add_note).to_be_hidden()

        # The properties menu button is icon-only and explained by its tooltip
        props = page.locator(f'{COMPACT} [data-schemapath="root.steps.0"] .je-fields-button').first
        expect(props).to_have_attribute("title", "Select properties (2 of 2 shown)")
        page.wait_for_timeout(500)  # settle so the docs screenshot shows the final state

    finally:
        stop_server(server)
