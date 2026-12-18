# pytest test_oold_graph_tool_playwright.py --headed --slowmo 1000

import time

import panel as pn
from playwright.sync_api import Page

from examples.panels.oold_graph.recipy import config as pydantic_recipe_config
from examples.panels.oold_graph.recipy_json import config
from panelini.panels.oold_graph_tool.oold_graph_tool import OOLDGraphDetailTool


def _serve(tool, page, port):
    """Serve tool and wait for vis-network to render."""
    server = pn.serve(tool, port=port, threaded=True, show=False)
    time.sleep(0.2)
    page.goto(f"http://localhost:{port}")
    time.sleep(5)
    assert page.locator(".vis-network canvas").first.is_visible()
    return server


def test_click_node_shows_jsoneditor(page: Page, port):
    """Clicking an entity node opens OO-LD Form with a visible JsonEditor."""
    tool = OOLDGraphDetailTool(config=config)
    server = _serve(tool, page, port)

    cake_iri = tool.entity_list[0].get_iri()
    tool.show_node_details(cake_iri)
    time.sleep(3)

    # OO-LD Form tab (index 2) must be active
    tab = page.locator(".bk-tab.bk-active")
    assert tab.inner_text() == "OO-LD Form"

    # panelini JsonEditor (json-editor/json-editor) renders with .je-object__title
    je = page.locator(".je-object__title")
    assert je.count() >= 1, "No .je-object__title element found - JsonEditor not rendered"
    assert je.first.is_visible(), "JsonEditor title is present but not visible"

    server.stop()


def test_jsoneditor_shows_entity_data(page: Page, port):
    """JsonEditor form should contain inputs for entity properties."""
    tool = OOLDGraphDetailTool(config=config)
    server = _serve(tool, page, port)

    cake_iri = tool.entity_list[0].get_iri()
    tool.show_node_details(cake_iri)
    time.sleep(3)

    # The name input should contain the entity's name
    name_input = page.locator("[name='root[name]']")
    assert name_input.count() >= 1, "No name input field found"
    assert name_input.first.input_value() == "My cake recipe"

    server.stop()


def test_apply_button_present(page: Page, port):
    """An 'Apply Changes' button should appear below the JsonEditor."""
    tool = OOLDGraphDetailTool(config=config)
    server = _serve(tool, page, port)

    cake_iri = tool.entity_list[0].get_iri()
    tool.show_node_details(cake_iri)
    time.sleep(3)

    btn = page.locator("button", has_text="Apply Changes")
    assert btn.count() >= 1, "No 'Apply Changes' button found"
    assert btn.first.is_visible()

    server.stop()


def test_create_property_apply_works_on_first_click(page: Page, port):
    """Typing a value and clicking Apply once must apply it, with the validation error shown meanwhile.

    The empty required field shows a validation error that vanishes once a valid value is typed.
    If that only happened on blur, the Apply button moved up between mouse-down and mouse-up and
    the first click was lost. The editor therefore commits shortly after typing stops.
    """
    tool = OOLDGraphDetailTool(config=pydantic_recipe_config)
    server = _serve(tool, page, port)

    tool._on_context_menu_item("node", tool.entity_list[0].get_iri(), "expand_subobj_ingredients")
    sugar = next(e.get_iri() for e in tool.entity_list if e.name == "sugar")
    tool._on_context_menu_item("node", sugar, "create_actual_mass_grams")
    time.sleep(2)

    field = page.locator("[name='root[actual_mass_grams]']")
    # the validation message is shown, and nothing (e.g. the description tooltip) is clipped or scrolls
    field.click()
    assert page.get_by_text("Value must be of type number.").is_visible()
    assert field.evaluate(
        "el => { const w = el.closest('.bootstrap-wrapper'); return w.scrollHeight <= w.clientHeight }"
    )

    field.press_sequentially("12.5", delay=60)  # typing must not be disturbed by the early commit
    assert field.input_value() == "12.5"
    time.sleep(0.5)  # the pointer travels to the button
    page.get_by_role("button", name="Apply").click(delay=100)  # human-like press
    time.sleep(1.5)

    assert tool.entity_dict[sugar].get("actual_mass_grams") == 12.5

    server.stop()


def test_multi_node_tables_follow_the_splitter(page: Page, port):
    """The comparison tables of a multi-selection scale with the width of the right pane."""
    tool = OOLDGraphDetailTool(config=pydantic_recipe_config)
    server = _serve(tool, page, port)

    tool._on_context_menu_item("node", tool.entity_list[0].get_iri(), "expand_subobj_ingredients")
    tool.show_multi_node_editor([e.get_iri() for e in tool.entity_list if e.name in {"sugar", "nuts", "flour"}])
    time.sleep(2)

    tables = page.locator(".tabulator")
    assert tables.count() >= 2  # comparison and set-all table (of the node style and the OO-LD tab)

    widths = {}
    for right_width in (500, 800, 350):
        tool._panel.right_width = right_width  # ty: ignore[invalid-assignment]
        time.sleep(1.5)
        widths[right_width] = [
            round(tables.nth(i).bounding_box()["width"])  # ty: ignore[not-subscriptable]
            for i in range(tables.count())
        ]
        assert all(w <= right_width for w in widths[right_width])  # never wider than the pane
    assert min(widths[800]) > max(widths[500]) > max(widths[350])  # grows and shrinks with the pane

    server.stop()
