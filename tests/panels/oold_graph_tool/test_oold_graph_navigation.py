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

    def test_pydantic_ingredients_with_local_defs_ref_are_expandable(self, pydantic_recipe):
        """``list[IngredientContent]`` is described by ``#/$defs/IngredientContent``; it must still expand."""
        tool, cake = pydantic_recipe["tool"], pydantic_recipe["cake"].id
        sub_iris = [sub["id"] for sub in tool.entity_dict[cake].get("ingredients")]
        assert tool._get_expandable_subobject_fields(cake) == ["ingredients"]
        assert "expand_subobj_ingredients" in tool._expand_dict_for_node(cake)
        assert not set(sub_iris) & _visible(tool)

        tool._on_context_menu_item("node", cake, "expand_subobj_ingredients")

        assert set(sub_iris) <= _visible(tool)
        assert {(cake, iri, "HasIngredient") for iri in sub_iris} <= _edges(tool)
        assert tool._get_expandable_subobject_fields(cake) == []

    def test_expanded_sub_objects_do_not_reveal_edges_to_already_visible_nodes(self, pydantic_recipe):
        tool, cake = pydantic_recipe["tool"], pydantic_recipe["cake"].id
        sub_iris = [sub["id"] for sub in tool.entity_dict[cake].get("ingredients")]
        edges_before = _edges(tool)

        tool._on_context_menu_item("node", cake, "expand_subobj_ingredients")

        # only the HasIngredient edges appear; the type edges to the visible class node stay hidden...
        assert _edges(tool) - edges_before == {(cake, iri, "HasIngredient") for iri in sub_iris}
        # ...but can still be expanded on purpose
        menu = tool._expand_dict_for_node(sub_iris[0])
        assert "expand_HasSchemaType" in menu
        assert "expand_HasRdfType" in menu


class TestRevealNewEdges:
    """After an edit, new edges between visible nodes are revealed unless ``reveal_edge`` rejects them."""

    def _bob_now_knows_charlie(self, social):
        tool, alice, bob, charlie = social["tool"], social["alice"]["id"], social["bob"]["id"], social["charlie"]["id"]
        assert {bob, charlie} <= _visible(tool)
        assert (bob, charlie, "knows") not in tool._visible_edge_keys
        tool.entity_dict[bob].set("knows", [alice, charlie])
        return tool, (bob, charlie, "knows")

    def test_new_edges_between_visible_nodes_are_revealed_by_default(self, social):
        tool, new_edge = self._bob_now_knows_charlie(social)
        tool._full_sync_after_edit()
        assert new_edge in tool._visible_edge_keys
        assert new_edge in _edges(tool)

    def test_reveal_edge_filter_keeps_rejected_edges_hidden(self, social):
        tool, new_edge = self._bob_now_knows_charlie(social)
        tool._full_sync_after_edit(reveal_edge=lambda key: False)
        assert new_edge not in tool._visible_edge_keys
        assert new_edge not in _edges(tool)
        assert new_edge in {(e["from"], e["to"], e["label"]) for e in tool._full_visjs_edges}  # still part of the graph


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


class TestMultiSelection:
    """Right-clicking inside a multi-selection applies the action to every selected element."""

    @staticmethod
    def _select(tool, *ids: str) -> None:
        tool.visnetwork_panel.context_menu_targets = list(ids)

    @staticmethod
    def _class_chain(tool) -> None:
        """Make Entity, Geometry and Circle visible (the tool starts at Entity)."""
        tool._on_context_menu_item("node", ENTITY_IRI, "expand_inv_ExtendsSchema")
        tool._on_context_menu_item("node", GEOMETRY_IRI, "expand_inv_ExtendsSchema")

    @staticmethod
    def _fields(tool, cls_iri: str) -> set[str]:
        return {i for i in _visible(tool) if i.startswith(f"{cls_iri}#field_")}

    def test_expand_runs_on_every_selected_node_as_one_undo_step(self, physics):
        tool = physics["tool"]
        self._class_chain(tool)
        classes = [CIRCLE_IRI, GEOMETRY_IRI]
        assert not any(self._fields(tool, c) for c in classes)
        undo_steps = len(tool.undo_stack)

        self._select(tool, *classes)
        tool._on_context_menu_item("node", CIRCLE_IRI, "expand_definesProperty")

        assert all(self._fields(tool, c) for c in classes)
        assert len(tool.undo_stack) == undo_steps + 1
        tool.undo()
        assert not any(self._fields(tool, c) for c in classes)

    def test_nodes_the_action_does_not_apply_to_are_skipped(self, physics):
        tool = physics["tool"]
        self._class_chain(tool)
        tool._on_context_menu_item("node", CIRCLE_IRI, "expand_all")  # shows the instances
        disk = physics["disk"]["id"]
        assert disk in _visible(tool)
        self._select(tool, CIRCLE_IRI, disk)  # an instance has no definesProperty

        tool._on_context_menu_item("node", CIRCLE_IRI, "expand_definesProperty")

        assert self._fields(tool, CIRCLE_IRI)

    def test_a_click_outside_the_selection_only_affects_that_node(self, physics):
        tool = physics["tool"]
        self._class_chain(tool)
        self._select(tool, GEOMETRY_IRI, ENTITY_IRI)

        tool._on_context_menu_item("node", CIRCLE_IRI, "expand_definesProperty")

        assert self._fields(tool, CIRCLE_IRI) and not self._fields(tool, GEOMETRY_IRI)

    def test_hide_removes_all_selected_nodes_in_one_step(self, social):
        tool, alice, bob = social["tool"], social["alice"]["id"], social["bob"]["id"]
        undo_steps = len(tool.undo_stack)
        self._select(tool, alice, bob)

        tool._on_context_menu_item("node", alice, "hide")

        assert not {alice, bob} & _visible(tool)
        assert len(tool.undo_stack) == undo_steps + 1

    def test_hiding_edges_applies_to_all_selected_edges(self, social):
        tool, alice, bob = social["tool"], social["alice"]["id"], social["bob"]["id"]
        edges = [f"{alice}|knows|{bob}", f"{bob}|knows|{alice}"]
        assert {(alice, bob, "knows"), (bob, alice, "knows")} <= _edges(tool)
        undo_steps = len(tool.undo_stack)
        self._select(tool, *edges)

        tool._on_context_menu_item("edge", edges[0], "edge_hide")

        assert not {(alice, bob, "knows"), (bob, alice, "knows")} & _edges(tool)
        assert len(tool.undo_stack) == undo_steps + 1

    def test_delete_asks_once_and_deletes_everything_selected(self, social):
        tool, alice, bob = social["tool"], social["alice"]["id"], social["bob"]["id"]
        self._select(tool, alice, bob)

        tool._on_context_menu_item("node", alice, "delete")
        assert alice in tool.entity_dict and bob in tool.entity_dict  # nothing before the confirmation
        text = _first_text(tool)
        assert "Alice" in text and "Bob" in text
        undo_steps = len(tool.undo_stack)
        _confirm_delete(tool)

        assert alice not in tool.entity_dict and bob not in tool.entity_dict
        assert len(tool.undo_stack) == undo_steps + 1
        tool.undo()
        assert alice in tool.entity_dict and bob in tool.entity_dict

    def test_stale_targets_do_not_leak_into_single_actions(self, social):
        tool, alice, bob = social["tool"], social["alice"]["id"], social["bob"]["id"]
        self._select(tool, bob, social["charlie"]["id"])

        tool._on_context_menu_item("node", alice, "hide")

        assert bob in _visible(tool) and alice not in _visible(tool)


class TestHidingEdgesLeavesNoFloatingNodes:
    def test_a_node_without_remaining_edges_is_hidden_too(self, social):
        tool, alice, sports = social["tool"], social["alice"]["id"], social["sports"]["id"]
        tool._on_context_menu_item("node", alice, "expand_all")
        assert sports in _visible(tool)
        for edge in [e for e in tool.visjs_edges if sports in (e["from"], e["to"])]:
            if edge["from"] != alice and edge["to"] != alice:
                tool._on_context_menu_item("edge", edge["id"], "edge_hide")  # other connections first

        tool._on_context_menu_item("edge", f"{alice}|hobbies|{sports}", "edge_hide")

        assert sports not in _visible(tool) and alice in _visible(tool)

    def test_nodes_that_keep_an_edge_stay(self, social):
        tool, alice, bob = social["tool"], social["alice"]["id"], social["bob"]["id"]
        tool._on_context_menu_item("edge", f"{alice}|knows|{bob}", "edge_hide")
        assert {alice, bob} <= _visible(tool)  # each still has other edges


class TestShowChangesInGraph:
    """The "show in Graph" checkboxes next to the apply buttons of the multi-node tables."""

    @staticmethod
    def _set_all_name(social) -> tuple[Any, str, str]:
        tool, alice, bob = social["tool"], social["alice"]["id"], social["bob"]["id"]
        tool._visible_node_ids = {alice, bob}
        tool._visible_edge_keys = set()
        tool._apply_visibility_filter_inplace()
        tool.show_multi_node_editor([alice, bob])
        df = tool.oold_set_all_tabulator.value.copy()
        df.loc[0, "name"] = "Renamed"
        tool.oold_set_all_tabulator.value = df
        return tool, alice, bob

    def test_the_changed_values_stay_hidden_when_unchecked(self, social):
        tool, alice, bob = self._set_all_name(social)
        assert tool.multi_node_show_checkbox.value  # "Reveal Changes" is on by default
        tool.multi_node_show_checkbox.value = False

        tool.multi_node_apply_button.clicks += 1

        assert tool.entity_dict[alice].get("name") == "Renamed"
        assert _visible(tool) == {alice, bob}

    def test_checked_reveals_the_changed_values_down_to_the_literal_nodes(self, social):
        tool, alice, bob = self._set_all_name(social)

        tool.multi_node_apply_button.clicks += 1

        assert {f"{alice}#name", f"{bob}#name"} <= _visible(tool)
        assert {(alice, f"{alice}#name", "name"), (bob, f"{bob}#name", "name")} <= _edges(tool)
        assert _visible(tool) == {alice, bob, f"{alice}#name", f"{bob}#name"}  # only the changes

    def test_individual_apply_has_its_own_checkbox_and_is_one_undo_step(self, social):
        tool, alice, bob = self._set_all_name(social)
        df = tool.oold_comparison_tabulator.value.copy()
        df.loc[0, "name"] = "Solo"
        tool.oold_comparison_tabulator.value = df
        assert tool.multi_node_individual_show_checkbox.value
        history = len(tool.undo_stack)

        tool.multi_node_individual_apply_button.clicks += 1

        assert any(n.endswith("#name") for n in _visible(tool))
        assert len(tool.undo_stack) == history + 1
        tool.undo()
        assert _visible(tool) == {alice, bob}


class TestMultiSelectionEdges:
    """Edge actions on several selected edges, and the nodes they leave floating."""

    @staticmethod
    def _select(tool, *ids: str) -> None:
        tool.visnetwork_panel.context_menu_targets = list(ids)

    def test_edges_that_do_not_offer_the_action_are_skipped(self, social):
        tool, alice, bob = social["tool"], social["alice"]["id"], social["bob"]["id"]
        edge = f"{alice}|knows|{bob}"
        self._select(tool, edge, "ghost|knows|edge")

        tool._on_context_menu_item("edge", edge, "edge_hide")

        assert (alice, bob, "knows") not in _edges(tool)

    def test_label_wide_actions_run_once_per_label(self, social):
        tool = social["tool"]
        knows = [e["id"] for e in tool.visjs_edges if e["label"] == "knows"]
        assert len(knows) > 2
        self._select(tool, *knows[:2])
        tool._on_context_menu_item("edge", knows[0], "edge_hide_all")  # the second edge shares the label
        assert not [e for e in tool.visjs_edges if e["label"] == "knows"]

    def test_expanding_a_label_on_several_edges_reveals_it_once(self, social):
        tool, alice, bob = social["tool"], social["alice"]["id"], social["bob"]["id"]
        knows = [e["id"] for e in tool.visjs_edges if e["label"] == "knows"]
        tool._on_context_menu_item("edge", f"{alice}|knows|{bob}", "edge_hide")
        visible = [e["id"] for e in tool.visjs_edges if e["label"] == "knows"]
        self._select(tool, *visible[:2])

        tool._on_context_menu_item("edge", visible[0], "edge_expand_all")

        assert sorted(e["id"] for e in tool.visjs_edges if e["label"] == "knows") == sorted(knows)

    def test_reveal_definition_works_on_several_edges(self, social):
        tool = social["tool"]
        edges = [e for e in tool.visjs_edges if "reveal_definition" in "".join(e["callback_name_dict"])]
        assert len(edges) > 1
        self._select(tool, *(e["id"] for e in edges))

        tool._on_context_menu_item("edge", edges[0]["id"], "edge_reveal_definition")

        assert any(i.count("#field_") for i in _visible(tool))

    def test_a_value_node_left_without_edge_disappears_in_show_all_mode(self, show_all):
        tool, fx = show_all
        alice = fx["alice"]["id"]
        value = next(n["id"] for n in tool.visjs_nodes if n["id"].startswith(f"{alice}#"))
        assert tool._visible_node_ids is None

        tool._on_context_menu_item("edge", next(e["id"] for e in tool.visjs_edges if e["to"] == value), "edge_hide")

        assert value not in _visible(tool)


class TestMultiDelete:
    def test_one_confirmation_for_values_entities_and_classes(self, physics):
        tool, disk = physics["tool"], physics["disk"]["id"]
        nodes = [f"{disk}#radius", disk, CIRCLE_IRI, f"{CIRCLE_IRI}#field_radius", "ghost"]
        history = len(tool.undo_stack)

        tool._initiate_delete_many(nodes)
        assert disk in tool.entity_dict  # nothing before the confirmation
        _confirm_delete(tool)

        assert disk not in tool.entity_dict
        assert "Circle" not in tool.entity_types
        assert len(tool.undo_stack) == history + 1

    def test_nothing_to_delete_shows_no_confirmation(self, physics):
        tool = physics["tool"]
        tool.oold_detail_col.clear()

        tool._initiate_delete_many(["ghost", f"{CIRCLE_IRI}#field_radius"])

        assert len(tool.oold_detail_col) == 0
