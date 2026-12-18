"""Playwright test: compact JsonEditor with anyOf, table, tabs, categories, grid, checkbox."""

import copy

import panel as pn
from playwright.sync_api import FloatRect, Locator, Page, expect

from examples.panels.jsoneditor.jsoneditor_compact_features import INSTANCE, app, compact_editor, width_slider
from panelini.testing import stop_server, wait_for_port, wait_until

# Scope every locator to the compact editor (the default editor renders the same schema)
COMPACT = ".je-compact"


def _box(locator: Locator) -> FloatRect:
    box = locator.bounding_box()
    assert box is not None, "element is not rendered"
    return box


def _field(page: Page, path: str) -> Locator:
    return page.locator(f'{COMPACT} [data-schemapath="{path}"]').first


def _add_key(page: Page, path: str, key: str) -> None:
    """Add *key* to the free-form object at *path* through its properties menu."""
    field = _field(page, path)
    menu_button = field.locator(".json-editor-btn-edit_properties:visible").first
    menu_button.click()
    menu = page.locator(f"{COMPACT} .je-modal:visible").first
    menu.locator("input.property-selector-input").fill(key)
    menu.locator(".json-editor-btntype-add").click()
    if menu.is_visible():
        menu_button.click()  # close the menu


def test_compact_features(page: Page, port):
    # The example's widgets are module-level: reset them so a retried run starts clean
    compact_editor.value = copy.deepcopy(INSTANCE)
    width_slider.value = 460
    server = pn.serve(app, port=port, threaded=True, show=False)
    wait_for_port(port)
    try:
        page.goto(f"http://localhost:{port}")
        switcher = page.locator(f"{COMPACT} select.je-switcher").first
        switcher.wait_for()

        # --- anyOf: the shape choice sits next to the field name ---
        expect(switcher).to_have_value("Book")  # chosen from the loaded value
        expect(_field(page, "root.source").locator("input[name='root[source][book]']")).to_have_value("Baking Basics")
        # A free-form object ("Other") is edited as an object: the properties menu adds keys
        switcher.select_option(label="Other")
        wait_until(lambda: compact_editor.value["source"] == {})
        _add_key(page, "root.source", "author")
        author = page.locator(f"{COMPACT} input[name='root[source][author]']").first
        author.fill("Grandma")
        author.blur()
        wait_until(lambda: compact_editor.value["source"] == {"author": "Grandma"})
        # A key's value can itself be an object, shown with its own fields (not as text)
        _add_key(page, "root.source", "kitchen")
        _field(page, "root.source.kitchen").locator("select.je-switcher").first.select_option(label="object")
        wait_until(lambda: compact_editor.value["source"].get("kitchen") == {})
        _add_key(page, "root.source.kitchen", "city")
        city = page.locator(f"{COMPACT} input[name='root[source][kitchen][city]']").first
        city.fill("Vienna")
        city.blur()
        wait_until(lambda: compact_editor.value["source"] == {"author": "Grandma", "kitchen": {"city": "Vienna"}})
        expect(_field(page, "root.source").locator("textarea:visible")).to_have_count(0)
        switcher.select_option(label="Website")
        wait_until(lambda: compact_editor.value["source"] == "")

        # --- format "table": the list row actions, in the last column ---
        rows = page.locator(f'{COMPACT} [data-schemapath="root.ingredients"] tbody > tr')
        expect(rows).to_have_count(2)
        expect(rows.nth(0).locator(".je-row-actions > .moveup")).to_be_disabled()
        expect(rows.nth(1).locator(".je-row-actions > .movedown")).to_be_disabled()
        rows.nth(0).locator(".je-row-actions > .json-editor-btntype-insert").click()
        wait_until(lambda: len(compact_editor.value["ingredients"]) == 3)
        rows.nth(1).locator("input[name='root[ingredients][1][item]']").fill("sugar")
        rows.nth(1).locator("input[name='root[ingredients][1][item]']").blur()
        wait_until(lambda: [i["item"] for i in compact_editor.value["ingredients"]] == ["flour", "sugar", "eggs"])
        # Cell inputs line up under their column headers
        header = page.locator(f'{COMPACT} [data-schemapath="root.ingredients"] thead th').first
        amount = rows.nth(0).locator("input").first
        assert abs(_box(amount)["x"] - _box(header)["x"]) < 8

        # --- format "tabs": one tab per item, named by headerTemplate ---
        variations = _field(page, "root.variations")
        variations.locator("a.nav-link", has_text="Chocolate").click()
        expect(variations.locator("input[name='root[variations][1][change]']")).to_be_visible()
        expect(variations.locator("input[name='root[variations][0][change]']")).to_be_hidden()

        # --- format "categories": editing keeps the open tab ---
        details = _field(page, "root.details")
        details.locator("a.nav-link", has_text="Equipment").click()
        details.locator("label", has_text="scale").click()
        wait_until(lambda: "scale" in compact_editor.value["details"]["equipment"])
        expect(details.locator("a.nav-link.active")).to_have_text("Equipment")

        # --- format "checkbox": the options sit inline in the value column ---
        oven = details.locator("label", has_text="oven")
        mixer = details.locator("label", has_text="mixer")
        assert abs(_box(oven)["y"] - _box(mixer)["y"]) < 4

        # --- format "grid": two fields per line from 560px editor width, stacked below ---
        details.locator("a.nav-link", has_text="Nutrition").click()
        kcal = details.locator("input[name='root[details][nutrition][kcal]']")
        protein = details.locator("input[name='root[details][nutrition][protein]']")
        expect(kcal).to_be_visible()
        assert _box(protein)["y"] > _box(kcal)["y"] + 10
        width_slider.value = 700
        wait_until(lambda: abs(_box(protein)["y"] - _box(kcal)["y"]) < 4)
        width_slider.value = 460
        wait_until(lambda: _box(protein)["y"] > _box(kcal)["y"] + 10)

        # Settle on the loaded "Book" shape so the docs screenshot shows the switcher
        switcher.select_option(label="Book")
        page.locator(f"{COMPACT} input[name='root[source][book]']").fill("Baking Basics")
        page.locator(f"{COMPACT} input[name='root[source][book]']").blur()
        wait_until(
            lambda: isinstance(src := compact_editor.value["source"], dict) and src.get("book") == "Baking Basics"
        )
        # Docs screenshot: page at the top, the editor scrolled to the anyOf field
        switcher.evaluate("el => el.closest('.je-switcher-row').scrollIntoView({block: 'start'})")
        page.evaluate("window.scrollTo(0, 0)")
        page.mouse.move(1270, 5)  # no hover tooltip in the shot
        page.wait_for_timeout(500)

    finally:
        stop_server(server)
