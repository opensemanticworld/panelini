"""Docs media for the OO-LD graph tool: extend an ontology from the graph.

Served from the physics ontology example (``examples/panels/oold_graph/physics_ontology_json.py``)
and driven like a user, all through the graph's context menu:

1. right-click the *Circle* class -> "Create New Subclass" -> name it *Ring*,
2. right-click *Ring* -> "Create New Property" -> add ``inner_radius`` (a number),
3. right-click *Ring* -> "Create a: Ring" -> save the instance *Washer* with an inner radius,
4. right-click *Washer* -> "Expand: hasInnerRadius" shows the value of the property
   that only the new subclass defines, and clicking *Washer* shows it in the form.

Record only this clip (and leave every other docs media file untouched) with::

    make docs-media-sub MEDIA=tests/panels/oold_graph_tool/examples/test_oold_subclass_media.py
"""

import copy
import time

import panel as pn
import pytest
from playwright.sync_api import Page

from examples.panels.oold_graph.physics_ontology_json import config
from panelini.panels.oold_graph_tool.oold_graph_tool import OOLDGraphDetailTool
from panelini.testing import free_port, node_dom_pos, stop_server, vn_wait, wait_for_port, wait_until

_VIEWPORT = (1280, 800)
CIRCLE = "https://example.com/circle"
RING = "https://example.com/ring"


def _menu(page: Page, node_id: str, item: str) -> None:
    """Right-click *node_id* in the graph and choose *item* from its context menu."""
    x, y = node_dom_pos(page, node_id)
    page.mouse.click(x, y, button="right")
    menu = page.locator(".vn-context-menu")
    menu.wait_for(state="visible", timeout=5000)
    time.sleep(0.6)
    menu.locator(".vn-context-menu-item", has_text=item).first.click()
    time.sleep(1.0)


def _type(page: Page, field: str, text: str) -> None:
    """Replace the value of the visible form field ``root[<field>]`` by typing *text*."""
    box = page.locator(f"[name='root[{field}]']:visible").first
    box.click()
    box.press("Control+a")
    box.type(text, delay=40)
    box.press("Tab")  # json-editor commits the value on change
    time.sleep(0.3)


def _show_field(page: Page, field: str) -> None:
    """Tick *field* in json-editor's property menu (the "hamburger" button) so the form shows it."""
    menu_button = page.locator(".json-editor-btn-edit_properties:visible").first
    menu_button.click()
    entry = page.locator(".je-modal:visible").get_by_text(field, exact=True).first
    entry.scroll_into_view_if_needed()
    time.sleep(0.4)
    entry.click()
    time.sleep(0.4)
    menu_button.click()  # close the menu
    time.sleep(0.4)


def _choose(page: Page, field: str, option: str) -> None:
    page.locator(f"select[name='root[{field}]']:visible").first.select_option(option)
    time.sleep(0.3)


def _click(page: Page, label: str) -> None:
    page.locator("button:visible", has_text=label).first.click()
    time.sleep(1.5)


def _settle(page: Page, seconds: float = 1.0) -> None:
    """Finish vis-network's layout at once and fit the graph, so new nodes are in view.

    Stabilizing off-screen instead of watching the physics animation keeps the clip short
    and small: every frame of a moving graph is a new frame in the recording.
    """
    vn_wait(page)
    page.locator(".network-canvas").first.evaluate("el => { el._visNetwork.stabilize(500); el._visNetwork.fit(); }")
    time.sleep(seconds)


@pytest.mark.media(role="feature", capture="gif", name="oold_subclass", viewport=_VIEWPORT, width=1100, quality=50)
def test_create_subclass_instance_and_property_media(page: Page):
    tool = OOLDGraphDetailTool(config=copy.deepcopy(config))
    port = free_port()
    server = pn.serve(tool, port=port, threaded=True, show=False)  # ty: ignore[invalid-argument-type]
    wait_for_port(port)
    try:
        page.goto(f"http://localhost:{port}")
        vn_wait(page, timeout=20000)
        time.sleep(2.0)
        _settle(page)

        # 1. A subclass of Circle
        _menu(page, CIRCLE, "Create New Subclass")
        _type(page, "$id", RING)
        _type(page, "title", "Ring")
        _click(page, "Apply")
        wait_until(lambda: "Ring" in tool.entity_types)
        _settle(page)

        # 2. A property only Ring defines
        _menu(page, RING, "Create New Property")
        _type(page, "name", "inner_radius")
        _choose(page, "type", "number")
        _type(page, "description", "Inner radius in metres")
        _type(page, "context_iri", "ex:hasInnerRadius")
        _click(page, "Apply")
        wait_until(lambda: "inner_radius" in tool.entity_types["Ring"]["properties"])
        _settle(page)

        # 3. An instance of the new class
        _menu(page, RING, "Create a: Ring")
        _type(page, "name", "Washer")
        _show_field(page, "inner_radius")  # json-editor's property menu: the form starts with name and type
        _type(page, "inner_radius", "0.2")
        _click(page, "Save Entity")
        washer = next(e for e in tool.entity_list if e.name == "Washer")
        assert washer.get("inner_radius") == 0.2
        _settle(page)

        # 4. Its inner radius: a value of the property the subclass defines
        _menu(page, washer.get_iri(), "Expand: hasInnerRadius")
        wait_until(lambda: f"{washer.get_iri()}#inner_radius" in {n["id"] for n in tool.visjs_nodes})
        _settle(page)

        # ... and in Washer's form, next to the inherited fields
        page.mouse.click(*node_dom_pos(page, washer.get_iri()))
        inner_radius = page.locator("[name='root[inner_radius]']:visible").first
        inner_radius.wait_for(timeout=10000)
        assert inner_radius.input_value() == "0.2"
        time.sleep(2.5)
    finally:
        stop_server(server)
