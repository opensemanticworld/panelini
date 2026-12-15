"""Two-pane layout with a draggable divider and a collapsible right pane."""

from typing import Any, ClassVar

import param
from panel.reactive import ReactiveHTML

# ReactiveHTML rather than a JSComponent: AnyWidgetComponent children (VisNetwork, the
# JSON editor) fail to render inside a JSComponent's children in Panel 1.9.
_TEMPLATE = """
<div id="split" class="split">
  <div id="leftpane" class="split-pane split-left">${left}</div>
  <div id="handle" class="split-handle" tabindex="0" role="separator" aria-orientation="vertical"
       onpointerdown="${script('start_drag')}" ondblclick="${script('toggle')}"
       onkeydown="${script('key')}">
    <button id="toggle" class="split-toggle" type="button"
            onpointerdown="${script('stop')}" onclick="${script('toggle')}"></button>
  </div>
  <div id="rightpane" class="split-pane split-right">${right}</div>
</div>
"""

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

_CSS = """
/* The split has the height it is given, never the height of its content: a taller
   form in one pane must not resize the other (the graph would re-fit and jump).
   Overflowing content scrolls inside its own pane. */
:host {
  overflow: hidden;
}
.split {
  display: flex;
  flex-direction: row;
  width: 100%;
  height: 100%;
  min-height: 0;
  overflow: hidden;
}
.split-pane {
  display: flex;
  min-width: 0;
  min-height: 0;
  height: 100%;
}
.split-pane > * {
  flex: 1 1 auto;
  min-width: 0;
  min-height: 0;
}
.split-left {
  flex: 1 1 0;
  overflow: hidden;
}
.split-right {
  flex: 0 0 auto;
  overflow-x: hidden;
  overflow-y: auto;
}
.split.collapsed .split-right {
  display: none;
}
/* The divider: a hairline in an 8px grab area, highlighted on hover/drag/focus */
.split-handle {
  position: relative;
  flex: 0 0 8px;
  cursor: col-resize;
  touch-action: none;
  outline: none;
}
.split-handle::before {
  content: "";
  position: absolute;
  top: 0;
  bottom: 0;
  left: 3px;
  width: 1px;
  background: #dee2e6;
  transition: background 0.12s, width 0.12s, left 0.12s;
}
.split-handle:hover::before,
.split-handle:focus-visible::before,
.split.dragging .split-handle::before {
  left: 2px;
  width: 3px;
  background: #0d6efd;
}
.split.collapsed .split-handle {
  cursor: default;
}
.split.dragging {
  cursor: col-resize;
  user-select: none;
}
/* Collapse/expand button, centred on the divider near the top */
.split-toggle {
  position: absolute;
  top: 8px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 2;
  width: 16px;
  height: 28px;
  padding: 0;
  font-size: 14px;
  line-height: 26px;
  color: #5f6b76;
  background: #fff;
  border: 1px solid #ced4da;
  border-radius: 4px;
  cursor: pointer;
}
.split-toggle:hover,
.split-toggle:focus-visible {
  color: #0d6efd;
  border-color: #0d6efd;
}
"""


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
