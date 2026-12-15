# pip install panel pytest pytest-playwright
# playwright install
# pytest test_rotating_circles.py --headed --slowmo 1000

import time

import panel as pn
import pytest
from playwright.sync_api import Page

from examples.panels.visnetwork.rotating_circles import create_app, edges, nodes
from panelini.panels.visnetwork import VisNetwork
from panelini.testing import stop_server, wait_for_port, wait_until


@pytest.mark.media(role="feature", capture="screenshot")
def test_component(page: Page, port):
    url = f"http://localhost:{port}"

    vis = VisNetwork(nodes=nodes, edges=edges, sizing_mode="stretch_both")

    server = pn.serve(vis, port=port, threaded=True, show=False)
    time.sleep(0.2)

    page.goto(url)
    time.sleep(5)  # wait for page to load

    # Verify the VisNetwork component has the expected nodes and edges
    assert vis.nodes == nodes
    assert vis.edges == edges
    assert len(vis.nodes) == 10
    assert len(vis.edges) == 10

    # Check that the vis-network canvas is rendered
    assert page.locator(".vis-network canvas").first.is_visible()

    stop_server(server)


def test_rotation_animates(page: Page, port):
    """The ring keeps moving: the periodic callback is started inside each session."""
    created: list[pn.Column] = []

    def factory() -> pn.Column:
        created.append(create_app())
        return created[-1]

    server = pn.serve(factory, port=port, threaded=True, show=False)
    wait_for_port(port)
    try:
        page.goto(f"http://localhost:{port}")
        page.locator(".vis-network canvas").first.wait_for()
        wait_until(lambda: len(created) == 1)
        vis = created[0][0]
        assert isinstance(vis, VisNetwork)
        # Sample node 1 twice: both samples must have moved on
        start = (vis.nodes[0]["x"], vis.nodes[0]["y"])
        wait_until(lambda: (vis.nodes[0]["x"], vis.nodes[0]["y"]) != start)
        later = (vis.nodes[0]["x"], vis.nodes[0]["y"])
        wait_until(lambda: (vis.nodes[0]["x"], vis.nodes[0]["y"]) != later)
    finally:
        stop_server(server)
