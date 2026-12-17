"""Hiding, expanding and revealing parts of the graph, and deleting nodes, via the context menus."""

import uuid
from typing import Any

import panel as pn
import pytest

from examples.panels.oold_graph.physics_ontology import Circle, unit_circle
from panelini.panels.oold_graph_tool.oold_graph_tool import (
    OOLDGraphConfig,
    OOLDGraphDetailTool,
    SingleNodeExpansionPolicy,
)
from tests.panels.oold_graph_tool.conftest import ENTITY_IRI, ENTITY_SCHEMA, _make_entity

GEOMETRY_IRI = "https://example.com/geometry"
CIRCLE_IRI = "https://example.com/circle"

MIXIN_SCHEMA: dict[str, Any] = {
    "$id": "https://example.com/colored",
    "title": "Colored",
    "type": "object",
    "@context": {"color": "https://example.com/color"},
    "properties": {"color": {"type": "string"}},
}
GADGET_SCHEMA: dict[str, Any] = {
    "$id": "https://example.com/gadget",
    "title": "Gadget",
    "type": "object",
    # an external parent, a mixin and the base class
    "allOf": [{"$ref": "https://other.org/Thing"}, {"$ref": MIXIN_SCHEMA["$id"]}, {"$ref": ENTITY_IRI}],
    "@context": [ENTITY_IRI, MIXIN_SCHEMA["$id"], {"nickname": "https://example.com/nickname"}],
    "properties": {"size": {"type": "integer"}},
}


def _tool(entity_list, entity_types, **config) -> OOLDGraphDetailTool:
    tool = OOLDGraphDetailTool(
        config=OOLDGraphConfig(
            uuid=str(uuid.uuid4()), name="t", entity_list=entity_list, entity_types=entity_types, **config
        )
    )
    tool.build_panel()
    return tool


def _visible(tool) -> set[str]:
    return {n["id"] for n in tool.visjs_nodes}


def _edges(tool) -> set[tuple[str, str, str]]:
    return {(e["from"], e["to"], e["label"]) for e in tool.visjs_edges}


def _first_text(tool) -> str:
    """Text of the heading pane at the top of the OO-LD detail column."""
    pane = tool.oold_detail_col[0]
    assert isinstance(pane, pn.pane.Markdown)
    return pane.object


def _confirm_delete(tool) -> None:
    row = tool.oold_detail_col[-1]
    assert isinstance(row, pn.Row)
    button = row[0]
    assert isinstance(button, pn.widgets.Button) and button.label == "Confirm Delete"
    button.clicks += 1


def _only(root: dict) -> SingleNodeExpansionPolicy:
    """Policy that shows nothing but *root*."""
    return SingleNodeExpansionPolicy(uuid=str(uuid.uuid4()), name="only", root_node=root, expansion_steps=[])


@pytest.fixture
def physics(json_physics):
    json_physics["tool"].build_panel()
    return json_physics


@pytest.fixture
def social(json_social_network):
    json_social_network["tool"].build_panel()
    return json_social_network


@pytest.fixture
def show_all(json_social_network):
    """The social network without expansion policy: everything is shown."""
    fx = json_social_network
    entities = [fx[k] for k in ("alice", "bob", "charlie", "sports", "music")]
    return _tool(entities, list(fx["schemas"].values())), fx


@pytest.fixture
def gadget():
    item = _make_entity("G", GADGET_SCHEMA["$id"], color="red", size=3, nickname="g")
    return _tool([item], [ENTITY_SCHEMA, MIXIN_SCHEMA, GADGET_SCHEMA], expansion_policy=_only(item)), item["id"]


class TestRevealDefinition:
    def test_the_whole_inheritance_chain_is_revealed(self, json_physics):
        disk = json_physics["disk"]["id"]
        tool = _tool(
            [json_physics["disk"]], list(json_physics["schemas"].values()), expansion_policy=_only(json_physics["disk"])
        )
        assert _visible(tool) == {disk}

        tool._on_context_menu_item("edge", f"{disk}|name|{disk}#name", "edge_reveal_definition")

        # Disk --HasSchemaType--> Circle --ExtendsSchema--> Geometry --ExtendsSchema--> Entity --definesProperty--> name
        assert {CIRCLE_IRI, GEOMETRY_IRI, ENTITY_IRI, f"{ENTITY_IRI}#field_name"} <= _visible(tool)
        assert {
            (disk, CIRCLE_IRI, "HasSchemaType"),
            (CIRCLE_IRI, GEOMETRY_IRI, "ExtendsSchema"),
            (GEOMETRY_IRI, ENTITY_IRI, "ExtendsSchema"),
            (ENTITY_IRI, f"{ENTITY_IRI}#field_name", "definesProperty"),
        } <= _edges(tool)

    def test_the_path_through_the_right_parent_is_taken(self, gadget):
        tool, item = gadget
        tool._on_context_menu_item("edge", f"{item}|color|{item}#color", "edge_reveal_definition")
        assert (GADGET_SCHEMA["$id"], MIXIN_SCHEMA["$id"], "ExtendsSchema") in tool._visible_edge_keys
        assert (GADGET_SCHEMA["$id"], ENTITY_IRI, "ExtendsSchema") not in tool._visible_edge_keys

        tool._on_context_menu_item("edge", f"{item}|name|{item}#name", "edge_reveal_definition")
        assert (GADGET_SCHEMA["$id"], ENTITY_IRI, "ExtendsSchema") in tool._visible_edge_keys

    def test_values_without_schema_definition_reveal_nothing(self, gadget):
        tool, item = gadget
        tool._on_context_menu_item("edge", f"{item}|nickname|{item}#literal_nickname", "edge_reveal_definition")
        assert _visible(tool) == {item}


class TestShowAllMode:
    def test_hiding_a_node_starts_filtering(self, show_all):
        tool, fx = show_all
        assert tool._visible_node_ids is None

        tool._on_context_menu_item("node", fx["bob"]["id"], "hide")

        assert fx["bob"]["id"] not in _visible(tool)
        assert fx["alice"]["id"] in _visible(tool)

    def test_a_hidden_edge_can_be_expanded_again(self, show_all):
        tool, fx = show_all
        alice, bob = fx["alice"]["id"], fx["bob"]["id"]
        tool._on_context_menu_item("edge", f"{alice}|knows|{bob}", "edge_hide")
        assert (alice, bob, "knows") not in _edges(tool)

        tool._on_context_menu_item("node", alice, "expand_knows")

        assert (alice, bob, "knows") in _edges(tool)

    def test_hiding_all_edges_of_a_label(self, show_all):
        tool, fx = show_all
        alice, bob = fx["alice"]["id"], fx["bob"]["id"]
        tool._on_context_menu_item("edge", f"{alice}|knows|{bob}", "edge_hide_all")
        assert not any(label == "knows" for _, _, label in _edges(tool))

    def test_reveal_definition(self, show_all):
        tool, fx = show_all
        alice = fx["alice"]["id"]
        tool._on_context_menu_item("edge", f"{alice}|name|{alice}#name", "edge_reveal_definition")
        assert f"{ENTITY_IRI}#field_name" in _visible(tool)

    @pytest.mark.parametrize("action", ["expand_knows", "expand_all"])
    def test_a_hidden_node_can_be_expanded_again(self, show_all, action):
        tool, fx = show_all
        alice, bob = fx["alice"]["id"], fx["bob"]["id"]
        tool._on_context_menu_item("node", bob, "hide")
        assert tool._visible_edge_keys is None  # only nodes are filtered so far

        tool._on_context_menu_item("node", alice, action)

        assert bob in _visible(tool)
        assert (alice, bob, "knows") in _edges(tool)

    def test_expand_all_of_a_label_after_hiding_one_edge(self, show_all):
        tool, fx = show_all
        alice, bob = fx["alice"]["id"], fx["bob"]["id"]
        tool._on_context_menu_item("edge", f"{alice}|knows|{bob}", "edge_hide")

        tool._on_context_menu_item("edge", f"{bob}|knows|{alice}", "edge_expand_all")

        assert (alice, bob, "knows") in _edges(tool)
        assert tool._visible_node_ids is None  # all nodes are still shown

    def test_delete(self, show_all):
        tool, fx = show_all
        tool._on_context_menu_item("node", fx["music"]["id"], "delete")
        _confirm_delete(tool)  # Bob's hobby: confirm
        assert fx["music"]["id"] not in _visible(tool)


class TestExpand:
    def test_expand_all_follows_incoming_edges_too(self, social):
        tool, alice, sports = social["tool"], social["alice"]["id"], social["sports"]["id"]
        tool._on_context_menu_item("node", alice, "hide")

        tool._on_context_menu_item("node", sports, "expand_all")

        assert alice in _visible(tool)
        assert (alice, sports, "hobbies") in _edges(tool)

    def test_expand_all_places_only_the_newly_shown_nodes(self, social):
        tool, alice, bob, sports = social["tool"], social["alice"]["id"], social["bob"]["id"], social["sports"]["id"]
        tool._on_context_menu_item("node", sports, "hide")
        for edge in (f"{alice}|knows|{bob}", f"{bob}|knows|{alice}"):  # Bob stays visible
            tool._on_context_menu_item("edge", edge, "edge_hide")
        tool.visnetwork_panel.nodes = [dict(n, x=0, y=0) if n["id"] == alice else n for n in tool.visjs_nodes]
        bob_before = next(n for n in tool.visjs_nodes if n["id"] == bob)

        tool._on_context_menu_item("node", alice, "expand_all")

        placed = {n["id"]: n for n in tool.visjs_nodes}
        assert round((placed[sports]["x"] ** 2 + placed[sports]["y"] ** 2) ** 0.5) == 100  # next to Alice
        assert (placed[bob].get("x"), placed[bob].get("y")) == (bob_before.get("x"), bob_before.get("y"))
        assert {(alice, bob, "knows"), (bob, alice, "knows")} <= _edges(tool)

    def test_expanding_a_hidden_edge_does_not_move_its_visible_target(self, social):
        tool, alice, bob = social["tool"], social["alice"]["id"], social["bob"]["id"]
        tool._on_context_menu_item("edge", f"{alice}|knows|{bob}", "edge_hide")
        tool.visnetwork_panel.nodes = [dict(n, x=0, y=0) if n["id"] == alice else n for n in tool.visjs_nodes]

        tool._on_context_menu_item("node", alice, "expand_knows")

        assert (alice, bob, "knows") in _edges(tool)
        assert "x" not in next(n for n in tool.visjs_nodes if n["id"] == bob)

    def test_a_node_reached_by_two_labels_is_placed_once(self, json_physics):
        disk = json_physics["disk"]["id"]
        tool = _tool(
            [json_physics["disk"]], list(json_physics["schemas"].values()), expansion_policy=_only(json_physics["disk"])
        )
        tool.visnetwork_panel.nodes = [dict(n, x=0, y=0) for n in tool.visjs_nodes]

        tool._on_context_menu_item("node", disk, "expand_all")  # HasRdfType and HasSchemaType lead to Circle

        circle = next(n for n in tool.visjs_nodes if n["id"] == CIRCLE_IRI)
        assert round((circle["x"] ** 2 + circle["y"] ** 2) ** 0.5) == 100

    def test_expanding_what_is_visible_changes_nothing(self, social):
        tool, alice = social["tool"], social["alice"]["id"]
        tool._on_context_menu_item("node", alice, "expand_knows")
        assert tool.undo_stack == []


class TestSubObjectFields:
    def test_only_identified_sub_objects_of_list_fields_are_expandable(self, json_recipe):
        tool, cake = json_recipe["tool"], json_recipe["cake"]["id"]
        entity = tool.entity_dict[cake]
        entity.set("ingredients", [{"name": "salt", "planned_mass_grams": 1}])  # no id
        assert tool._get_expandable_subobject_fields(cake) == []
        entity.set("ingredients", {"id": "https://example.com/salt"})  # not a list
        assert tool._get_expandable_subobject_fields(cake) == []
        assert tool._get_expandable_subobject_fields("https://example.com/not-an-entity") == []

    def test_expanding_registered_but_hidden_ingredients(self, json_recipe):
        fx = json_recipe
        tool = _tool([fx["cake"]], list(fx["schemas"].values()), expansion_policy=None)
        cake, sugar = fx["cake"]["id"], fx["sugar"]["id"]
        tool._on_context_menu_item("node", cake, "expand_subobj_ingredients")
        tool._on_context_menu_item("node", sugar, "hide")
        assert "expand_subobj_ingredients" in tool._expand_dict_for_node(cake)

        tool._on_context_menu_item("node", cake, "expand_subobj_ingredients")

        assert sugar in _visible(tool)
        assert len([e for e in tool.entity_list if e.get_iri() == sugar]) == 1


class TestDelete:
    def test_deleting_a_value_node_clears_the_property(self, physics):
        tool, disk = physics["tool"], physics["disk"]["id"]
        tool.show_node_details(disk)

        tool._on_context_menu_item("node", f"{disk}#radius", "delete")

        assert tool.entity_dict[disk].get("radius") is None
        assert tool.current_node_oold_editor.value.get("radius") is None  # the open form follows

    def test_value_nodes_without_schema_property_stay(self, gadget):
        tool, item = gadget
        tool._on_context_menu_item("node", f"{item}#literal_nickname", "delete")
        assert tool.entity_dict[item].get("nickname") == "g"

    def test_property_definition_nodes_are_not_deleted(self, physics):
        tool = physics["tool"]
        nodes = list(tool._full_visjs_nodes)
        tool._on_context_menu_item("node", f"{CIRCLE_IRI}#field_radius", "delete")
        assert tool._full_visjs_nodes == nodes

    def test_instances_of_a_root_class_keep_their_type(self):
        root = {"$id": "https://example.com/root", "title": "Root", "type": "object", "properties": {}}
        thing = {"id": "https://example.com/t", "type": root["$id"]}
        tool = _tool([thing], [root])

        tool._on_context_menu_item("node", root["$id"], "delete")
        assert "retyped" not in _first_text(tool)
        _confirm_delete(tool)

        assert tool.entity_dict[thing["id"]].get("type") == root["$id"]
        assert "Root" not in tool.entity_types

    def test_instances_move_to_the_nearest_remaining_type(self):
        # Circle's parents (Geometry, Entity) come from its pydantic hierarchy but are not configured types
        tool = _tool([unit_circle], [Circle])
        circle_type = tool.entity_dict[str(unit_circle.get_iri())].get("type")

        tool._on_context_menu_item("node", CIRCLE_IRI, "delete")
        _confirm_delete(tool)

        assert tool.entity_dict[str(unit_circle.get_iri())].get("type") == circle_type
        assert "Circle" not in tool.entity_types

    def test_references_to_a_deleted_class_are_cleared(self, social):
        tool, alice, bob = social["tool"], social["alice"]["id"], social["bob"]["id"]
        hobby_class = social["schemas"]["Hobby"]["$id"]
        tool.entity_dict[alice].set("profession", hobby_class)
        tool.entity_dict[bob].set("hobbies", [social["music"]["id"], hobby_class])
        tool._full_sync_after_edit()

        tool._on_context_menu_item("node", hobby_class, "delete")
        text = _first_text(tool)
        assert "Alice.profession" in text and "Bob.hobbies" in text
        _confirm_delete(tool)

        assert tool.entity_dict[alice].get("profession") is None
        assert tool.entity_dict[bob].get("hobbies") == [social["music"]["id"]]  # only the class IRI is removed

    def test_list_element_ids_map_to_their_property(self, social):
        tool, alice = social["tool"], social["alice"]["id"]
        assert tool._parent_of_literal(f"{alice}#hobbies_1") == (alice, "hobbies")


class TestClassForms:
    def test_create_property_and_subclass_open_their_forms(self, physics):
        tool = physics["tool"]
        tool._on_context_menu_item("node", CIRCLE_IRI, "create_property")
        assert "Property" in _first_text(tool)
        tool._on_context_menu_item("node", CIRCLE_IRI, "create_subclass")
        assert "Subclass" in _first_text(tool)
