# pip install panel pytest pytest-playwright
# playwright install
# pytest test_physics_parameters.py --headed --slowmo 1000

import time

import panel as pn
import pytest
from playwright.sync_api import Page

from examples.panels.visnetwork import physics_parameters as example
from panelini.panels.visnetwork import VisNetwork
from panelini.testing import stop_server, wait_for_port


def test_defaults_match_the_component_defaults():
    options = example.build_options()
    physics = options["physics"]
    assert physics["solver"] == "barnesHut"
    assert physics["barnesHut"]["springLength"] == 120
    assert example.options_view.object == options


def test_widgets_drive_the_options_of_the_network():
    example.solver_widgets["barnesHut"]["damping"].value = 0.4  # every widget re-applies the options
    assert example.vis.options["physics"]["barnesHut"]["damping"] == 0.4
    assert example.options_view.object["physics"]["barnesHut"]["damping"] == 0.4


def test_graph_is_a_recipe_with_three_ingredients():
    nodes, edges = example.build_recipy_graph()
    assert {n["label"] for n in nodes} >= {"My cake recipe", "sugar", "flour", "nuts"}
    assert sum(e["label"] == "HasIngredient" for e in edges) == 3


@pytest.mark.media(role="feature", capture="screenshot")
def test_component(page: Page, port):
    server = pn.serve(example.layout, port=port, threaded=True, show=False)
    wait_for_port(port)

    page.goto(f"http://localhost:{port}")
    page.wait_for_selector(".vis-network canvas", timeout=15000)
    time.sleep(4)  # let the physics settle for the screenshot

    assert isinstance(example.vis, VisNetwork)
    assert page.locator(".vis-network canvas").first.is_visible()

    stop_server(server)
