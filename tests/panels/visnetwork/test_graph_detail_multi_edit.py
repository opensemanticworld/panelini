"""GraphDetailTool: editing several selected nodes at once through the two tables of the Details tab."""

from types import SimpleNamespace

import numpy as np

from panelini.panels.visnetwork import GraphDetailTool

NODES = [
    {"id": "a", "label": "A", "shape": "dot", "x": 0},
    {"id": "b", "label": "B", "shape": "dot", "x": 10},
    {"id": "c", "label": "C", "shape": "box"},
]


def _tool_with_selection() -> GraphDetailTool:
    tool = GraphDetailTool(nodes=[dict(n) for n in NODES], edges=[{"from": "a", "to": "b"}])
    tool.select_callback({"nodes": ["a", "b"]})
    return tool


def _node(tool: GraphDetailTool, node_id: str) -> dict:
    return next(n for n in tool.visnetwork_panel.nodes if n["id"] == node_id)


def test_selecting_several_nodes_shows_a_comparison_and_a_set_all_row():
    tool = _tool_with_selection()

    assert list(tool.comparison_tabulator.value["id"]) == ["a", "b"]
    set_all = tool.set_all_tabulator.value.iloc[0]
    assert set_all["shape"] == "dot"  # shared value
    assert set_all["label"] == ""  # values differ


def test_editing_one_row_changes_only_that_node():
    tool = _tool_with_selection()

    tool.on_tabulator_cell_edit(SimpleNamespace(row=1, column="x", value=np.int64(42)))

    assert _node(tool, "b")["x"] == 42
    assert type(_node(tool, "b")["x"]) is int  # JSON-serialisable for the browser
    assert _node(tool, "b")["fixed"] is True  # a moved node stays where it was put
    assert _node(tool, "a")["x"] == 0
    assert list(tool.comparison_tabulator.value["x"]) == [0, 42]


def test_editing_the_set_all_row_changes_every_selected_node():
    tool = _tool_with_selection()

    tool.on_set_all_cell_edit(SimpleNamespace(column="label", value=np.str_("same")))

    assert [_node(tool, i)["label"] for i in ("a", "b", "c")] == ["same", "same", "C"]
    assert tool.set_all_tabulator.value.iloc[0]["label"] == "same"


def test_numpy_and_missing_values_become_plain_python():
    tool = _tool_with_selection()
    convert = tool._convert_to_python_type

    assert type(convert(np.float32(1.5))) is float
    assert convert(np.bool_(True)) is True
    assert convert(float("nan")) is None
    assert convert(np.str_("x")) == "x"
    assert convert(None) is None
    assert convert([1, 2]) == [1, 2]  # non-scalars pass through
