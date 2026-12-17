"""Interactive playground for the vis-network physics settings.

Re-creates the graph of ``examples/panels/oold_graph/recipy.py`` (entity nodes,
class nodes and literal nodes, all ellipses, connected by labelled edges) with
the same physics defaults as the ``VisNetwork`` component, and exposes every
physics option as a Panel widget. Changes are applied live through
``VisNetwork.options``.

Use it to find settings under which the graph comes to rest within a few
seconds. The "Options" tab shows the exact dict that is currently applied, so
it can be copied into ``VisNetwork(options=...)``.
"""

import json
from typing import Any

import panel as pn

from panelini.panels.visnetwork import VisNetwork

pn.extension()

# Same colours as panelini.panels.oold_graph_tool.utils
CLS_COLOR = "#9B59B6"
ENTITY_COLOR = "#3498DB"
LITERAL_COLOR = "#F39C12"
HAS_TYPE_EDGE_COLOR = "#888888"
ISA_EDGE_COLOR = "#e74c3c"


def _node(node_id: str, label: str, color: str) -> dict[str, Any]:
    return {"id": node_id, "label": label, "color": color, "shape": "ellipse"}


def _edge(src: str, dst: str, label: str, color: str | None = None) -> dict[str, Any]:
    edge: dict[str, Any] = {"from": src, "to": dst, "label": label, "arrows": "to"}
    if color:
        edge["color"] = color
    return edge


def build_recipy_graph() -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    """Build the same kind of graph recipy.py shows: a recipe with three ingredients."""
    nodes = [
        # class nodes
        _node("Entity", "Entity", CLS_COLOR),
        _node("Recipy", "CookingProcessDocumentation", CLS_COLOR),
        _node("IngredientContent", "IngredientContent", CLS_COLOR),
        # entity nodes
        _node("cake", "My cake recipe", ENTITY_COLOR),
    ]
    edges = [
        _edge("Recipy", "Entity", "ExtendsSchema", ISA_EDGE_COLOR),
        _edge("IngredientContent", "Entity", "ExtendsSchema", ISA_EDGE_COLOR),
        _edge("cake", "Recipy", "HasSchemaType", HAS_TYPE_EDGE_COLOR),
    ]
    for key, name, mass in [("sugar", "sugar", 50), ("flour", "flour", 200), ("nuts", "nuts", 100)]:
        nodes.append(_node(key, name, ENTITY_COLOR))
        edges.append(_edge("cake", key, "HasIngredient"))
        edges.append(_edge(key, "IngredientContent", "HasSchemaType", HAS_TYPE_EDGE_COLOR))
        # literal nodes
        nodes.append(_node(f"{key}_mass", str(mass), LITERAL_COLOR))
        edges.append(_edge(key, f"{key}_mass", "HasPlannedMass"))
    return nodes, edges


# ---------------------------------------------------------------------------
# Physics parameter specs: name -> (start, end, step)
# Defaults match the VisNetwork component defaults.
# ---------------------------------------------------------------------------
SOLVERS: dict[str, dict[str, tuple[float, tuple[float, float, float]]]] = {
    "forceAtlas2Based": {
        "gravitationalConstant": (-55, (-500, 0, 1)),
        "centralGravity": (0.005, (0, 1, 0.001)),
        "springLength": (86, (0, 500, 1)),
        "springConstant": (0.1, (0, 1, 0.001)),
        "damping": (0.9, (0, 1, 0.01)),
        "avoidOverlap": (1, (0, 1, 0.01)),
    },
    "barnesHut": {
        "gravitationalConstant": (-2000, (-30000, 0, 50)),
        "centralGravity": (0.3, (0, 10, 0.01)),
        "springLength": (120, (0, 500, 1)),
        "springConstant": (0.152, (0, 1.2, 0.001)),
        "damping": (0.2, (0, 1, 0.01)),
        "avoidOverlap": (0.1, (0, 1, 0.01)),
    },
    "repulsion": {
        "nodeDistance": (115, (0, 500, 1)),
        "centralGravity": (0.2, (0, 10, 0.01)),
        "springLength": (200, (0, 500, 1)),
        "springConstant": (0.05, (0, 1.2, 0.001)),
        "damping": (0.09, (0, 1, 0.01)),
    },
    "hierarchicalRepulsion": {
        "nodeDistance": (120, (0, 500, 1)),
        "centralGravity": (0.0, (0, 10, 0.01)),
        "springLength": (100, (0, 500, 1)),
        "springConstant": (0.01, (0, 1.2, 0.001)),
        "damping": (0.09, (0, 1, 0.01)),
        "avoidOverlap": (0, (0, 1, 0.01)),
    },
}

# ---------------------------------------------------------------------------
# Widgets
# ---------------------------------------------------------------------------
enabled = pn.widgets.Checkbox(name="physics.enabled", value=True)
solver = pn.widgets.Select(name="physics.solver", options=list(SOLVERS), value="barnesHut")

solver_widgets: dict[str, dict[str, pn.widgets.FloatSlider]] = {
    solver_name: {
        param_name: pn.widgets.FloatSlider(
            name=param_name, value=default, start=lo, end=hi, step=step, sizing_mode="stretch_width"
        )
        for param_name, (default, (lo, hi, step)) in params.items()
    }
    for solver_name, params in SOLVERS.items()
}

max_velocity = pn.widgets.FloatSlider(
    name="maxVelocity", value=50, start=1, end=200, step=1, sizing_mode="stretch_width"
)
min_velocity = pn.widgets.FloatSlider(
    name="minVelocity", value=0.1, start=0, end=5, step=0.05, sizing_mode="stretch_width"
)
timestep = pn.widgets.FloatSlider(name="timestep", value=0.5, start=0.01, end=1, step=0.01, sizing_mode="stretch_width")
adaptive_timestep = pn.widgets.Checkbox(name="adaptiveTimestep", value=True)

stab_enabled = pn.widgets.Checkbox(name="stabilization.enabled", value=True)
stab_iterations = pn.widgets.IntSlider(
    name="stabilization.iterations", value=190, start=0, end=2000, step=10, sizing_mode="stretch_width"
)
stab_interval = pn.widgets.IntSlider(
    name="stabilization.updateInterval", value=25, start=1, end=200, step=1, sizing_mode="stretch_width"
)
stab_fit = pn.widgets.Checkbox(name="stabilization.fit", value=True)

smooth_type = pn.widgets.Select(
    name="edges.smooth.type",
    options=[
        "continuous",
        "dynamic",
        "discrete",
        "diagonalCross",
        "straightCross",
        "horizontal",
        "vertical",
        "curvedCW",
        "curvedCCW",
        "cubicBezier",
        "off",
    ],
    value="dynamic",
)

reset_button = pn.widgets.Button(name="Reset to defaults", button_type="warning")
rebuild_button = pn.widgets.Button(name="Rebuild graph (restart simulation)", button_type="primary")

options_view = pn.pane.JSON({}, depth=-1, sizing_mode="stretch_width")

# ---------------------------------------------------------------------------
# Graph
# ---------------------------------------------------------------------------
nodes, edges = build_recipy_graph()
vis = VisNetwork(nodes=nodes, edges=edges, options={}, height=750, sizing_mode="stretch_width")


def build_options() -> dict[str, Any]:
    """Assemble the vis-network options dict from the widget values."""
    physics: dict[str, Any] = {
        "enabled": enabled.value,
        "solver": solver.value,
        "maxVelocity": max_velocity.value,
        "minVelocity": min_velocity.value,
        "timestep": timestep.value,
        "adaptiveTimestep": adaptive_timestep.value,
        "stabilization": {
            "enabled": stab_enabled.value,
            "iterations": stab_iterations.value,
            "updateInterval": stab_interval.value,
            "fit": stab_fit.value,
        },
    }
    for solver_name, widgets in solver_widgets.items():
        physics[solver_name] = {name: w.value for name, w in widgets.items()}

    smooth: Any = False if smooth_type.value == "off" else {"type": smooth_type.value}
    return {"physics": physics, "edges": {"smooth": smooth}}


def apply_options(*_: Any) -> None:
    """Push the current widget state to the VisNetwork component."""
    options = build_options()
    vis.options = options
    options_view.object = json.loads(json.dumps(options))


all_widgets: list[Any] = [
    enabled,
    solver,
    max_velocity,
    min_velocity,
    timestep,
    adaptive_timestep,
    stab_enabled,
    stab_iterations,
    stab_interval,
    stab_fit,
    smooth_type,
    *(w for widgets in solver_widgets.values() for w in widgets.values()),
]
defaults = {id(w): w.value for w in all_widgets}
for w in all_widgets:
    w.param.watch(apply_options, "value")


def reset_defaults(_: Any) -> None:
    for w in all_widgets:
        w.param.update(value=defaults[id(w)])
    apply_options()


def rebuild_graph(_: Any) -> None:
    """Re-assign fresh nodes/edges so the simulation starts again from scratch."""
    new_nodes, new_edges = build_recipy_graph()
    vis.nodes = new_nodes
    vis.edges = new_edges


reset_button.on_click(reset_defaults)
rebuild_button.on_click(rebuild_graph)

# Show only the widgets of the selected solver
solver_tabs = pn.Tabs(
    *((name, pn.Column(*widgets.values())) for name, widgets in solver_widgets.items()),
    dynamic=False,
)


def _sync_tab(event: Any) -> None:
    solver_tabs.active = list(SOLVERS).index(event.new)


solver.param.watch(_sync_tab, "value")

controls = pn.Column(
    pn.Row(reset_button, rebuild_button),
    pn.Tabs(
        (
            "Physics",
            pn.Column(
                enabled,
                solver,
                solver_tabs,
                "#### Simulation",
                max_velocity,
                min_velocity,
                timestep,
                adaptive_timestep,
            ),
        ),
        ("Stabilization", pn.Column(stab_enabled, stab_iterations, stab_interval, stab_fit)),
        ("Edges", pn.Column(smooth_type)),
        ("Options", options_view),
    ),
    width=420,
)

apply_options()

layout = pn.Row(controls, vis, sizing_mode="stretch_width")

if __name__ == "__main__":
    pn.serve(layout, threaded=True)
