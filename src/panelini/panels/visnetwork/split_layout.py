"""Two-pane layout with a draggable divider and a collapsible right pane."""

from pathlib import Path
from typing import Any, ClassVar

import param
from panel.reactive import ReactiveHTML

# ReactiveHTML rather than a JSComponent: AnyWidgetComponent children (VisNetwork, the
# JSON editor) fail to render inside a JSComponent's children in Panel 1.9.
# The markup and the styles live next to this module; the event handlers stay here,
# keyed by the names the template's ``script(...)`` calls refer to.
_HERE = Path(__file__).parent
_TEMPLATE = (_HERE / "split_layout.html").read_text(encoding="utf-8")
_CSS = (_HERE / "split_layout.css").read_text(encoding="utf-8")

_SCRIPTS = {
    # Right pane width, kept between its minimum and what leaves the left pane its minimum
    "render": """
        state.clamp = (w) => {
          const total = split.getBoundingClientRect().width;
          const max = total > 0 ? total - data.min_left_width - handle.offsetWidth : w;
          return Math.round(Math.max(data.min_right_width, Math.min(w, max)));
        };
        state.apply = () => {
          const collapsed = data.collapsed;
          split.classList.toggle("collapsed", collapsed);
          rightpane.style.width = collapsed ? "0px" : `${state.clamp(data.right_width)}px`;
          toggle.textContent = collapsed ? "\\u2039" : "\\u203A";
          const tip = collapsed ? "Show the side panel" : "Hide the side panel";
          toggle.title = tip;
          toggle.setAttribute("aria-label", tip);
          handle.title = collapsed ? "" : "Drag to resize, double-click to hide";
          handle.setAttribute("aria-valuenow", String(collapsed ? 0 : data.right_width));
          // Children that size themselves on window resize (e.g. canvases) get a nudge
          window.dispatchEvent(new Event("resize"));
        };
        state.apply();
    """,
    "right_width": "state.apply()",
    "collapsed": "state.apply()",
    "min_right_width": "state.apply()",
    "min_left_width": "state.apply()",
    "stop": "event.stopPropagation()",
    "toggle": """
        event.stopPropagation();
        data.collapsed = !data.collapsed;
    """,
    # Dragging: live width on the element, synced to Python once on release
    "start_drag": """
        if (data.collapsed || event.button !== 0) return;
        event.preventDefault();
        handle.setPointerCapture(event.pointerId);
        split.classList.add("dragging");
        const startX = event.clientX;
        const startW = rightpane.getBoundingClientRect().width;
        let width = startW;
        const move = (ev) => {
          width = state.clamp(startW - (ev.clientX - startX));
          rightpane.style.width = `${width}px`;
        };
        const up = () => {
          handle.removeEventListener("pointermove", move);
          handle.removeEventListener("pointerup", up);
          handle.removeEventListener("pointercancel", up);
          split.classList.remove("dragging");
          data.right_width = width;
          window.dispatchEvent(new Event("resize"));
        };
        handle.addEventListener("pointermove", move);
        handle.addEventListener("pointerup", up);
        handle.addEventListener("pointercancel", up);
    """,
    # Keyboard: arrows resize (Shift: larger steps), Enter/Space hides or shows the pane
    "key": """
        if (event.target !== handle) return;
        const step = event.shiftKey ? 100 : 20;
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          data.collapsed = !data.collapsed;
        } else if (!data.collapsed && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
          event.preventDefault();
          data.right_width = state.clamp(data.right_width + (event.key === "ArrowLeft" ? step : -step));
        }
    """,
}


class SplitLayout(ReactiveHTML):
    """Two panes side by side, divided by a draggable handle.

    The right pane has a width in pixels (``right_width``) that the user changes by
    dragging the divider (or with the arrow keys while it has focus). A button on the
    divider, a double-click on it, or Enter collapses the right pane to the right edge
    and brings it back at its previous width.

    Args:
        left: Content of the left pane; it takes the remaining width.
        right: Content of the right pane.
        right_width: Width of the right pane in pixels.
        min_right_width: Smallest width the right pane can be dragged to.
        min_left_width: Width the left pane always keeps.
        collapsed: Whether the right pane is hidden.
    """

    left = param.Parameter(doc="Content of the left pane (takes the remaining width).")
    right = param.Parameter(doc="Content of the right (resizable, collapsible) pane.")
    right_width = param.Integer(default=420, bounds=(0, None), doc="Width of the right pane in pixels.")
    min_right_width = param.Integer(default=250, bounds=(0, None), doc="Minimum width of the right pane.")
    min_left_width = param.Integer(default=200, bounds=(0, None), doc="Width the left pane always keeps.")
    collapsed = param.Boolean(default=False, doc="Whether the right pane is collapsed to the right edge.")

    _template = _TEMPLATE
    _scripts: ClassVar[dict[str, str]] = _SCRIPTS
    _stylesheets: ClassVar[list[str]] = [_CSS]

    def __init__(self, left: Any = None, right: Any = None, **params: Any) -> None:
        if left is not None:
            params["left"] = left
        if right is not None:
            params["right"] = right
        super().__init__(**params)
