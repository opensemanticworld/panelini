"""Docs stills for the OO-LD graph examples: each example served and rendered in a browser.

One lossy WebP screenshot per example scenario (the pydantic and JSON variants render
the same graph, so only the JSON variant is captured). Record only these stills with::

    make docs-media-sub MEDIA=tests/panels/oold_graph_tool/examples/test_oold_examples_media.py
"""

import copy
import importlib
import time

import panel as pn
import pytest
from playwright.sync_api import Page

from panelini.panels.oold_graph_tool.oold_graph_tool import OOLDGraphDetailTool
from panelini.testing import free_port, stop_server, vn_wait, wait_for_port, wait_until


def _still(stem: str):
    return pytest.param(
        stem,
        marks=pytest.mark.media(
            role="feature", capture="screenshot", name=stem, viewport=(1280, 800), width=900, quality=60
        ),
        id=stem,
    )


@pytest.mark.parametrize(
    "stem",
    [
        _still("social_network_json"),
        _still("recipy_json"),
        _still("large_social_network_json"),
    ],
)
def test_example_renders(page: Page, stem: str):
    module = importlib.import_module(f"examples.panels.oold_graph.{stem}")
    tool = OOLDGraphDetailTool(config=copy.deepcopy(module.config))
    expected = {n["id"] for n in tool.visjs_nodes}
    assert expected, "the expansion policy shows no nodes"

    port = free_port()
    server = pn.serve(tool, port=port, threaded=True, show=False)  # ty: ignore[invalid-argument-type]
    try:
        wait_for_port(port)
        page.goto(f"http://localhost:{port}")
        vn_wait(page, timeout=30000)
        canvas = page.locator(".network-canvas").first
        # Every node the expansion policy shows is drawn by vis-network in the browser.
        wait_until(
            lambda: set(canvas.evaluate("el => el._visNetwork ? el._visNetwork.body.nodeIndices : []")) >= expected,
            timeout=30,
        )
        canvas.evaluate("el => { el._visNetwork.stabilize(500); el._visNetwork.fit(); }")
        time.sleep(1.5)
    finally:
        stop_server(server)
