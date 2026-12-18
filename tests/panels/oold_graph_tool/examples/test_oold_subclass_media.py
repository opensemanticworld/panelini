"""Docs media for the OO-LD graph tool: extend an ontology from the graph.

Served from the physics ontology example (``examples/panels/oold_graph/physics_ontology_json.py``)
and driven like a user, all through the graph's context menu:

1. right-click the *Circle* class -> "Create New Subclass" -> name it *Ring*,
2. right-click *Ring* -> "Create a: Ring" -> save the instance *Washer*.

The clip is an eye catcher for the docs page, so it is kept short (5 to 10 s) and small:
every pause and every typed character becomes frames in the recording.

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

_VIEWPORT = (1100, 700)
CIRCLE = "https://example.com/circle"
RING = "https://example.com/ring"


def _menu(page: Page, node_id: str, item: str) -> None:
    """Right-click *node_id* in the graph and choose *item* from its context menu."""
    x, y = node_dom_pos(page, node_id)
    page.mouse.click(x, y, button="right")
    menu = page.locator(".vn-context-menu")
    menu.wait_for(state="visible", timeout=5000)
    time.sleep(0.2)
    menu.locator(".vn-context-menu-item", has_text=item).first.click()
    time.sleep(0.2)


def _type(page: Page, field: str, text: str) -> None:
    """Replace the value of the visible form field ``root[<field>]`` by *text*.

    ``fill`` sets the value at once: typing it key by key would add a frame per character.
    """
    box = page.locator(f"[name='root[{field}]']:visible").first
    box.click()
    box.fill(text)
    box.press("Tab")  # json-editor commits the value on change
    time.sleep(0.2)


def _click(page: Page, label: str) -> None:
    page.locator("button:visible", has_text=label).first.click()
    time.sleep(0.4)


def _settle(page: Page, seconds: float = 0.2) -> None:
    """Finish vis-network's layout at once and fit the graph, so new nodes are in view.

    Stabilizing off-screen instead of watching the physics animation keeps the clip short
    and small: every frame of a moving graph is a new frame in the recording.
    """
    vn_wait(page)
    page.locator(".network-canvas").first.evaluate(
        "el => { el._visNetwork.stabilize(500); el._visNetwork.fit({ animation: false }); }"
    )
    time.sleep(seconds)


@pytest.mark.media(role="feature", capture="gif@2:", name="oold_subclass", viewport=_VIEWPORT, width=900, quality=50)
def test_create_subclass_and_instance_media(page: Page):
    tool = OOLDGraphDetailTool(config=copy.deepcopy(config))
    port = free_port()
    server = pn.serve(tool, port=port, threaded=True, show=False)  # ty: ignore[invalid-argument-type]
    wait_for_port(port)
    try:
        page.goto(f"http://localhost:{port}")
        vn_wait(page, timeout=20000)
        time.sleep(0.5)
        _settle(page)

        # 1. A subclass of Circle
        _menu(page, CIRCLE, "Create New Subclass")
        _type(page, "$id", RING)
        _type(page, "title", "Ring")
        _click(page, "Apply")
        wait_until(lambda: "Ring" in tool.entity_types)
        _settle(page)

        # 2. An instance of the new class
        _menu(page, RING, "Create a: Ring")
        _type(page, "name", "Washer")
        _click(page, "Save Entity")
        wait_until(lambda: any(e.name == "Washer" for e in tool.entity_list))
        _settle(page, 0.6)
    finally:
        stop_server(server)
