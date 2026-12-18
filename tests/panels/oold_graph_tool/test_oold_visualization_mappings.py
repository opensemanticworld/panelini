"""Visualization Config tab: mapping entity properties to node size, color, position and shape."""

import uuid
from enum import Enum

import pytest

from panelini.panels.oold_graph_tool.oold_graph_tool import OOLDGraphConfig, OOLDGraphDetailTool, numeric_to_color
from panelini.panels.oold_graph_tool.utils import lighten_color

VIRIDIS_LOW, VIRIDIS_HIGH = "#440154", "#fde725"
GRAY = "#808080"


class _Shade(Enum):
    DARK = "dark"


def _tool(entity_list, entity_types) -> OOLDGraphDetailTool:
    """Tool without expansion policy: everything, including value nodes, is shown."""
    tool = OOLDGraphDetailTool(
        config=OOLDGraphConfig(uuid=str(uuid.uuid4()), name="t", entity_list=entity_list, entity_types=entity_types)
    )
    tool.build_panel()
    return tool


@pytest.fixture
def social(json_social_network):
    """Social network tool with its Visualization Config tab populated."""
    tool = json_social_network["tool"]
    tool._populate_viz_config_tab()
    return json_social_network


def _choose(tool, visual_prop: str, source_prop: str | None) -> None:
    """Pick *source_prop* in the dropdown for *visual_prop*, as the user does."""
    options = tool._mapping_options[visual_prop]
    tool._mapping_dropdowns[visual_prop].value = next(label for label, prop in options.items() if prop == source_prop)


def _node(tool, entity: dict) -> dict:
    return next(n for n in tool.visjs_nodes if n["id"] == entity["id"])


def _info_text(tool) -> str:
    return "\n".join(str(getattr(obj, "object", "")) for obj in tool.viz_config_col[-1].objects)


class TestNumericMappings:
    def test_size_color_and_x_follow_a_numeric_property(self, social):
        tool, alice, bob, charlie = social["tool"], social["alice"], social["bob"], social["charlie"]
        for visual in ("size", "color", "x"):
            _choose(tool, visual, "age")

        tool._on_apply_mappings(None)

        # Ages 28..41 map linearly onto sizes 10..50, x -200..200 and the viridis range
        assert (_node(tool, charlie)["size"], _node(tool, alice)["size"]) == (10, 50)
        assert (_node(tool, charlie)["x"], _node(tool, alice)["x"]) == (-200, 200)
        # (node colours are lightened for label legibility)
        assert (_node(tool, charlie)["color"], _node(tool, alice)["color"]) == (
            lighten_color(VIRIDIS_LOW),
            lighten_color(VIRIDIS_HIGH),
        )
        # A sized node becomes a dot (ellipses ignore size); positioned nodes are pinned
        assert _node(tool, alice)["shape"] == "dot"
        assert _node(tool, alice)["fixed"] is True
        # Bob has no age: no size, gray, free to move
        assert "size" not in _node(tool, bob)
        assert _node(tool, bob)["color"] == lighten_color(GRAY)
        assert "x" not in _node(tool, bob)
        assert _node(tool, bob)["fixed"] is False
        # The graph and the info section show the result
        assert next(n for n in tool.visnetwork_panel.nodes if n["id"] == alice["id"])["size"] == 50
        assert "**Size**: age" in _info_text(tool)

    def test_a_single_value_maps_to_the_middle(self, social):
        tool, bob = social["tool"], social["bob"]
        _choose(tool, "size", "body_weight")  # only Bob has a body weight
        _choose(tool, "y", "body_weight")

        tool._on_apply_mappings(None)

        assert (_node(tool, bob)["size"], _node(tool, bob)["y"], _node(tool, bob)["fixed"]) == (25, 0, True)


class TestCategoricalMappings:
    def test_entity_type_drives_color_and_shape(self, social):
        tool = social["tool"]
        _choose(tool, "color", "entity_type")
        _choose(tool, "shape", "entity_type")

        tool._on_apply_mappings(None)

        alice, bob, sports = (_node(tool, social[k]) for k in ("alice", "bob", "sports"))
        assert (alice["color"], alice["shape"]) == (bob["color"], bob["shape"])
        assert alice["color"] == tool._get_color_for_type("Person")
        assert (sports["shape"], alice["shape"]) == ("ellipse", "box")  # sorted types: Hobby, Person

    def test_string_property_gives_each_value_its_own_color_and_shape(self, social):
        tool = social["tool"]
        _choose(tool, "color", "name")
        _choose(tool, "shape", "name")

        tool._on_apply_mappings(None)

        names = ["alice", "bob", "charlie", "music", "sports"]  # sorted by name
        nodes = [_node(tool, social[k]) for k in names]
        assert [n["color"] for n in nodes] == tool._predefined_colors[: len(names)]
        assert [n["shape"] for n in nodes] == ["ellipse", "box", "diamond", "star", "triangle"]

    def test_a_shape_mapping_wins_over_the_size_dot(self, social):
        tool, alice = social["tool"], social["alice"]
        _choose(tool, "size", "age")
        _choose(tool, "shape", "entity_type")

        tool._on_apply_mappings(None)

        assert (_node(tool, alice)["size"], _node(tool, alice)["shape"]) == (50, "box")

    def test_entities_without_a_value_keep_the_default_color(self, social):
        tool, alice, bob = social["tool"], social["alice"], social["bob"]
        tool.show_node_details(alice["id"])
        tool.current_node_oold_editor.value = dict(tool.current_node_oold_editor.value, profession="Pilot")
        tool._oold_apply_btn.clicks += 1
        tool.show_visualization_config()  # profession now has a value and is offered
        _choose(tool, "color", "profession")

        tool._on_apply_mappings(None)

        assert _node(tool, alice)["color"] == tool._predefined_colors[0]
        assert _node(tool, bob)["color"] == tool._get_color_for_type("Entity")

    @pytest.mark.parametrize(
        ("value", "key"),
        [(_Shade.DARK, "dark"), (["a", "b"], "a"), ([], None), (None, None), (3, "3")],
    )
    def test_values_are_grouped_by_their_category_key(self, value, key):
        assert OOLDGraphDetailTool._category_key(value) == key


class TestNonEntityNodes:
    def test_class_nodes_keep_their_look(self, json_physics):
        tool = json_physics["tool"]
        tool._populate_viz_config_tab()
        class_node = next(n for n in tool.visjs_nodes if n.get("node_kind") == "class")
        look = dict(class_node)

        _choose(tool, "color", "entity_type")
        tool._on_apply_mappings(None)
        tool._on_reset_mappings(None)

        assert class_node == look


class TestMappingsAfterEdits:
    def test_mappings_follow_edited_values(self, social):
        tool, alice = social["tool"], social["alice"]
        _choose(tool, "size", "age")
        tool._on_apply_mappings(None)
        tool.show_node_details(alice["id"])

        tool.current_node_oold_editor.value = dict(tool.current_node_oold_editor.value, age=28)
        tool._oold_apply_btn.clicks += 1

        assert _node(tool, alice)["size"] == 25  # Alice and Charlie are both 28 now: no range

    def test_removed_values_disappear_from_the_graph(self, json_social_network):
        fx = json_social_network
        tool = _tool([fx[k] for k in ("alice", "bob", "charlie")], list(fx["schemas"].values()))
        age_node = f"{fx['alice']['id']}#age"
        assert age_node in {n["id"] for n in tool.visnetwork_panel.nodes}
        tool.show_node_details(fx["alice"]["id"])

        tool.current_node_oold_editor.value = {
            k: v for k, v in tool.current_node_oold_editor.value.items() if k != "age"
        }
        tool._oold_apply_btn.clicks += 1

        assert age_node not in {n["id"] for n in tool.visnetwork_panel.nodes}


class TestReset:
    def test_reset_restores_the_default_look(self, social):
        tool, alice = social["tool"], social["alice"]
        default_color = _node(tool, alice)["color"]
        for visual in ("size", "color", "x", "y"):
            _choose(tool, visual, "age")
        tool._on_apply_mappings(None)

        tool._on_reset_mappings(None)

        node = _node(tool, alice)
        assert all(source is None for source in tool.property_mappings.values())
        assert all(dropdown.value == "(None)" for dropdown in tool._mapping_dropdowns.values())
        assert (node["color"], node["shape"], node["fixed"]) == (default_color, "ellipse", False)
        assert not {"size", "x", "y"} & set(node)
        assert "No active mappings" in _info_text(tool)


class TestUndoRedo:
    def test_undo_reverts_an_applied_mapping_and_redo_reapplies_it(self, social):
        tool, alice = social["tool"], social["alice"]
        _choose(tool, "size", "age")
        tool._on_apply_mappings(None)

        tool.undo()

        assert tool.property_mappings["size"] is None
        assert "size" not in _node(tool, alice)
        assert tool._mapping_dropdowns["size"].value == "(None)"
        assert "No active mappings" in _info_text(tool)

        tool.redo()

        assert tool.property_mappings["size"] == "age"
        assert _node(tool, alice)["size"] == 50
        assert tool._mapping_dropdowns["size"].value == "age (numeric)"
        assert "**Size**: age" in _info_text(tool)

    def test_undo_of_a_reset_brings_the_mapping_back(self, social):
        tool, alice = social["tool"], social["alice"]
        _choose(tool, "color", "entity_type")
        tool._on_apply_mappings(None)
        tool._on_reset_mappings(None)

        tool.undo()

        assert tool.property_mappings["color"] == "entity_type"
        assert _node(tool, alice)["color"] == tool._get_color_for_type("Person")

    def test_undoing_a_data_edit_keeps_the_mapping_active_at_that_time(self, social):
        tool, alice = social["tool"], social["alice"]
        _choose(tool, "size", "age")
        tool._on_apply_mappings(None)
        tool._save_state()
        tool.entity_dict[alice["id"]].set("age", 10)

        tool.undo()

        assert tool.entity_dict[alice["id"]].get("age") == 41
        assert _node(tool, alice)["size"] == 50

    def test_undo_and_redo_without_history_change_nothing(self, social):
        tool = social["tool"]
        nodes = list(tool.visjs_nodes)
        tool.undo()
        tool.redo()
        assert tool.visjs_nodes == nodes


class TestNumericToColor:
    def test_range_ends_and_clamping(self):
        assert numeric_to_color(0, 0, 10) == VIRIDIS_LOW
        assert numeric_to_color(10, 0, 10) == VIRIDIS_HIGH
        assert numeric_to_color(-5, 0, 10) == VIRIDIS_LOW
        assert numeric_to_color(99, 0, 10) == VIRIDIS_HIGH

    def test_invalid_value_is_gray(self):
        assert numeric_to_color(None, 0, 10) == GRAY  # ty: ignore[invalid-argument-type]

    def test_constant_range_uses_the_middle(self):
        assert numeric_to_color(3, 3, 3) == numeric_to_color(5, 0, 10)


@pytest.mark.parametrize("value", ["#12345", "#gggggg", "red"])
def test_lighten_color_leaves_non_hex_colors_alone(value):
    assert lighten_color(value) == value


def test_lighten_color_mixes_with_white():
    assert lighten_color("#000000", 0.5) == "#808080"
    assert lighten_color("#102030", 0) == "#102030"
