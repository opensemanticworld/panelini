"""Tests for SplitLayout: two panes with a draggable divider and a collapsible right pane."""

import panel as pn
from playwright.sync_api import Page, ViewportSize, expect

from panelini.panels.visnetwork import SplitLayout, VisNetwork
from panelini.testing import stop_server, wait_for_port, wait_until

VIEWPORT: ViewportSize = {"width": 1200, "height": 700}


def test_children_positional_or_keyword():
    left, right = pn.pane.Markdown("left"), pn.pane.Markdown("right")
    assert (SplitLayout(left, right).left, SplitLayout(left, right).right) == (left, right)
    split = SplitLayout(left=left, right=right, right_width=300)
    assert (split.left, split.right, split.right_width, split.collapsed) == (left, right, 300, False)
    assert (SplitLayout().left, SplitLayout().right) == (None, None)  # panes can be set later


def _width(page: Page, selector: str) -> float:
    box = page.locator(selector).first.bounding_box()
    assert box is not None, f"{selector} is not rendered"
    return box["width"]


def test_divider_resizes_and_collapses(page: Page, port):
    vis = VisNetwork(nodes=[{"id": 1, "label": "A"}, {"id": 2, "label": "B"}], edges=[{"from": 1, "to": 2}])
    details = pn.Column(pn.pane.Markdown("details"), sizing_mode="stretch_both")
    split = SplitLayout(
        pn.Column(vis, sizing_mode="stretch_both"),
        details,
        right_width=400,
        min_right_width=250,
        min_left_width=300,
        sizing_mode="stretch_both",
    )
    server = pn.serve(split, port=port, threaded=True, show=False)
    wait_for_port(port)
    try:
        page.set_viewport_size(VIEWPORT)
        page.goto(f"http://localhost:{port}")
        handle = page.locator(".split-handle")
        handle.wait_for()
        wait_until(lambda: _width(page, ".split-right") == 400)
        box = handle.bounding_box()
        assert box is not None
        x, y = box["x"] + box["width"] / 2, box["y"] + 300

        # Dragging left widens the right pane live; Python learns the width on release
        page.mouse.move(x, y)
        page.mouse.down()
        page.mouse.move(x - 150, y, steps=5)
        assert _width(page, ".split-right") == 550
        assert split.right_width == 400
        page.mouse.up()
        wait_until(lambda: split.right_width == 550)

        # The right pane never gets narrower than min_right_width ...
        page.mouse.move(x - 150, y)
        page.mouse.down()
        page.mouse.move(VIEWPORT["width"] - 2, y, steps=5)
        page.mouse.up()
        wait_until(lambda: split.right_width == 250)

        # ... and always leaves the left pane min_left_width
        box = handle.bounding_box()
        assert box is not None
        page.mouse.move(box["x"] + box["width"] / 2, y)
        page.mouse.down()
        page.mouse.move(2, y, steps=5)
        page.mouse.up()
        wait_until(lambda: abs(_width(page, ".split-left") - 300) <= 1)
        wait_until(lambda: split.right_width == round(_width(page, ".split-right")))

        # The button collapses the right pane to the edge and brings it back at its width
        width_before = split.right_width
        page.locator(".split-toggle").click()
        wait_until(lambda: split.collapsed)
        expect(page.locator(".split-right")).to_be_hidden()
        expect(page.locator(".split-toggle")).to_have_attribute("title", "Show the side panel")
        page.locator(".split-toggle").click()
        wait_until(lambda: not split.collapsed)
        wait_until(lambda: _width(page, ".split-right") == width_before)

        # Double-click on the divider toggles as well
        handle.dblclick(position={"x": 4, "y": 300})
        wait_until(lambda: split.collapsed)
        handle.dblclick(position={"x": 4, "y": 300})
        wait_until(lambda: not split.collapsed)

        # Keyboard: arrows resize (20 px per step), Enter toggles
        split.right_width = 400
        wait_until(lambda: _width(page, ".split-right") == 400)
        handle.focus()
        page.keyboard.press("ArrowLeft")
        wait_until(lambda: split.right_width == 420)
        page.keyboard.press("ArrowRight")
        page.keyboard.press("ArrowRight")
        wait_until(lambda: split.right_width == 380)
        page.keyboard.press("Enter")
        wait_until(lambda: split.collapsed)
        page.keyboard.press("Enter")
        wait_until(lambda: not split.collapsed)

        # A tall right pane scrolls; it must not change the height of the left pane
        left_height = page.locator(".split-left").bounding_box()["height"]  # ty: ignore[not-subscriptable]
        details.extend([pn.Spacer(height=3000), pn.pane.Markdown("end of details")])
        expect(page.get_by_text("end of details")).to_be_attached()
        assert page.locator(".split-left").bounding_box()["height"] == left_height  # ty: ignore[not-subscriptable]
    finally:
        stop_server(server)
