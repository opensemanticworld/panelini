"""Editing flows started from the graph's context menu: delete, literal edit, sub-objects, duplication."""

import json

import panel as pn
import pytest

from tests.panels.oold_graph_tool.conftest import ENTITY_IRI

GEOMETRY_IRI = "https://example.com/geometry"
CIRCLE_IRI = "https://example.com/circle"


def _click(tool, label: str) -> None:
    """Click the button labelled *label* in the OO-LD detail column."""
    buttons = [
        w
        for row in tool.oold_detail_col
        if isinstance(row, pn.Row)
        for w in row
        if isinstance(w, pn.widgets.Button) and w.label == label
    ]
    assert buttons, f"No {label!r} button in the detail column"
    buttons[0].clicks += 1


def _detail_text(tool) -> str:
    return "\n".join(str(o.object) for o in tool.oold_detail_col if isinstance(o, pn.pane.Markdown))


def _node_ids(tool) -> set[str]:
    return {n["id"] for n in tool.visjs_nodes}


def _literal_of(tool, entity_iri: str, field: str) -> dict:
    """The literal node holding *entity_iri*'s *field* value (visible or not)."""
    return next(
        n for n in tool._full_visjs_nodes if n.get("node_kind") == "literal" and n["id"] == f"{entity_iri}#{field}"
    )


@pytest.fixture
def physics(json_physics):
    json_physics["tool"].build_panel()
    return json_physics


@pytest.fixture
def social(json_social_network):
    json_social_network["tool"].build_panel()
    return json_social_network


@pytest.fixture
def recipe(json_recipe):
    json_recipe["tool"].build_panel()
    return json_recipe


class TestDeleteEntity:
    def test_referenced_entity_asks_for_confirmation_first(self, social):
        tool, bob = social["tool"], social["bob"]["id"]

        tool._on_context_menu_item("node", bob, "delete")

        # Alice and Charlie know Bob: nothing is deleted until the user confirms
        assert bob in tool.entity_dict
        text = _detail_text(tool)
        assert "Delete **Bob**" in text
        assert "Alice.knows" in text and "Charlie.knows" in text

        _click(tool, "Confirm Delete")

        assert bob not in tool.entity_dict
        assert bob not in _node_ids(tool)
        assert not any(bob in (e["from"], e["to"]) for e in tool.visjs_edges)
        # The listed references are cleared; other list entries stay
        alice, charlie = social["alice"]["id"], social["charlie"]["id"]
        assert tool.entity_dict[alice].get("knows") == [charlie]
        assert tool.entity_dict[charlie].get("knows") == [alice]

        tool.undo()
        assert bob in tool.entity_dict
        assert tool.entity_dict[alice].get("knows") == [bob, charlie]

    def test_cancel_keeps_the_entity(self, social):
        tool, bob = social["tool"], social["bob"]["id"]
        tool._on_context_menu_item("node", bob, "delete")

        _click(tool, "Cancel")

        assert bob in tool.entity_dict
        assert len(tool.oold_detail_col) == 0

    def test_unreferenced_entity_is_deleted_immediately_and_undoable(self, physics):
        tool, disk = physics["tool"], physics["disk"]["id"]

        tool._on_context_menu_item("node", disk, "delete")

        assert disk not in tool.entity_dict
        tool.undo()
        assert disk in tool.entity_dict

    def test_unknown_node_is_ignored(self, social):
        tool = social["tool"]
        before = len(tool.entity_list)
        tool._on_context_menu_item("node", "https://example.com/nope", "delete")
        assert len(tool.entity_list) == before


class TestDeleteClass:
    def test_instances_are_retyped_to_the_parent_class(self, physics):
        tool = physics["tool"]
        circles = [physics["unit_circle"]["id"], physics["disk"]["id"]]

        tool._on_context_menu_item("node", CIRCLE_IRI, "delete")

        text = _detail_text(tool)
        assert "will be retyped" in text
        assert f"Unit Circle → `{GEOMETRY_IRI}`" in text
        assert tool.entity_dict[circles[0]].get("type") == CIRCLE_IRI  # not yet

        _click(tool, "Confirm Delete")

        assert all(tool.entity_dict[c].get("type") == GEOMETRY_IRI for c in circles)
        assert "Circle" not in tool.entity_types
        assert CIRCLE_IRI not in _node_ids(tool)
        tool.undo()
        assert tool.entity_dict[circles[0]].get("type") == CIRCLE_IRI
        assert "Circle" in tool.entity_types  # the class itself comes back as well
        assert tool._get_class_for_node_id(CIRCLE_IRI) is not None


class TestLiteralEdit:
    def test_edit_value_updates_the_entity_and_the_graph(self, physics):
        tool, disk = physics["tool"], physics["disk"]["id"]
        literal = _literal_of(tool, disk, "radius")

        tool._on_context_menu_item("node", literal["id"], "edit_value")

        assert "Edit **Disk (r=0.3)**.radius" in _detail_text(tool)
        assert tool._lit_edit_input.value == "0.3"

        tool._lit_edit_input.value = "0.5"
        _click(tool, "Apply")

        assert tool.entity_dict[disk].get("radius") == 0.5
        assert _literal_of(tool, disk, "radius")["label"] == "0.5"
        assert len(tool.oold_detail_col) == 0

    def test_invalid_value_keeps_the_form_open(self, physics):
        tool, disk = physics["tool"], physics["disk"]["id"]
        tool._on_context_menu_item("node", _literal_of(tool, disk, "radius")["id"], "edit_value")
        history = len(tool.undo_stack)

        tool._lit_edit_input.value = "wide"
        _click(tool, "Apply")

        assert tool.entity_dict[disk].get("radius") == 0.3
        assert "Invalid value" in tool._lit_edit_input.description
        assert tool._lit_edit_input in tool.oold_detail_col.objects
        assert len(tool.undo_stack) == history


class TestSubObjects:
    def test_expand_registers_embedded_ingredients_as_nodes(self, recipe):
        tool, cake = recipe["tool"], recipe["cake"]["id"]
        sugar, flour = recipe["sugar"]["id"], recipe["flour"]["id"]
        assert "expand_subobj_ingredients" in tool._expand_dict_for_node(cake)

        tool._on_context_menu_item("node", cake, "expand_subobj_ingredients")

        assert {sugar, flour} <= set(tool.entity_dict)
        assert tool.entity_dict[sugar].type_name == "IngredientContent"
        assert {sugar, flour} <= _node_ids(tool)
        assert {(cake, sugar), (cake, flour)} <= {(e["from"], e["to"]) for e in tool.visjs_edges}
        # Everything is visible now, so the menu no longer offers the expansion
        assert "expand_subobj_ingredients" not in tool._expand_dict_for_node(cake)

    def test_expand_all_also_expands_list_fields_as_one_undo_step(self, recipe):
        tool, cake = recipe["tool"], recipe["cake"]["id"]
        sugar, flour = recipe["sugar"]["id"], recipe["flour"]["id"]
        assert "expand_all" in tool._expand_dict_for_node(cake)
        history = len(tool.undo_stack)

        tool._on_context_menu_item("node", cake, "expand_all")

        assert {sugar, flour} <= _node_ids(tool)
        assert {(cake, sugar), (cake, flour)} <= {(e["from"], e["to"]) for e in tool.visjs_edges}
        assert len(tool.undo_stack) == history + 1

    @staticmethod
    def _edited_recipe_data(tool, cake: str, sugar: str, **values) -> dict:
        """The recipe's data as the OO-LD form would return it, with *values* set on the sugar ingredient."""
        data = json.loads(json.dumps(tool.entity_dict[cake].data))
        for ingredient in data["ingredients"]:
            if ingredient["id"] == sugar:
                ingredient.update(values)
        return data

    def test_recipe_edits_reach_the_ingredient_nodes(self, recipe):
        tool, cake, sugar = recipe["tool"], recipe["cake"]["id"], recipe["sugar"]["id"]
        tool._on_context_menu_item("node", cake, "expand_subobj_ingredients")

        tool._apply_entity_data_changes(cake, self._edited_recipe_data(tool, cake, sugar, actual_mass_grams=30))

        assert tool.entity_dict[sugar].get("actual_mass_grams") == 30
        tool.show_node_details(sugar)
        assert tool.current_node_oold_editor.value["actual_mass_grams"] == 30

    def test_ingredient_edits_reach_the_recipe(self, recipe):
        tool, cake, sugar = recipe["tool"], recipe["cake"]["id"], recipe["sugar"]["id"]
        tool._on_context_menu_item("node", cake, "expand_subobj_ingredients")
        sugar_data = json.loads(json.dumps(tool.entity_dict[sugar].data))

        tool._apply_entity_data_changes(sugar, {**sugar_data, "actual_mass_grams": 31})

        embedded = next(i for i in tool.entity_dict[cake].get("ingredients") if i["id"] == sugar)
        assert embedded["actual_mass_grams"] == 31

    def test_ingredient_edits_are_undoable_on_both_sides(self, recipe):
        tool, cake, sugar = recipe["tool"], recipe["cake"]["id"], recipe["sugar"]["id"]
        tool._on_context_menu_item("node", cake, "expand_subobj_ingredients")
        tool._save_state()
        tool._apply_entity_data_changes(cake, self._edited_recipe_data(tool, cake, sugar, actual_mass_grams=30))

        tool.undo()

        assert tool.entity_dict[sugar].get("actual_mass_grams") is None
        embedded = next(i for i in tool.entity_dict[cake].get("ingredients") if i["id"] == sugar)
        assert embedded.get("actual_mass_grams") is None
        assert embedded is tool.entity_dict[sugar].data  # still one dict

    def test_expand_is_idempotent(self, recipe):
        tool, cake = recipe["tool"], recipe["cake"]["id"]
        tool._on_context_menu_item("node", cake, "expand_subobj_ingredients")
        count = len(tool.entity_list)

        tool._on_context_menu_item("node", cake, "expand_subobj_ingredients")

        assert len(tool.entity_list) == count

    def test_create_ingredient_appends_a_new_sub_object(self, recipe):
        tool, cake = recipe["tool"], recipe["cake"]["id"]

        tool._on_context_menu_item("node", cake, "create_ingredients")
        new = dict(tool._create_input.value, name="butter", planned_mass_grams=100)
        tool._create_input.value = new
        _click(tool, "Apply")

        ingredients = tool.entity_dict[cake].get("ingredients")
        assert [i["name"] for i in ingredients] == ["sugar", "flour", "butter"]
        butter = next(e for e in tool.entity_list if e.name == "butter")
        assert butter.type_name == "IngredientContent"
        assert butter.get_iri() == f"urn:uuid:{butter.get('uuid')}"  # the new sub-object has its own IRI
        assert butter.get_iri() in _node_ids(tool)

    def test_duplicating_a_recipe_copies_its_ingredients(self, recipe):
        tool, cake = recipe["tool"], recipe["cake"]
        original_ids = {recipe["sugar"]["id"], recipe["flour"]["id"]}

        tool.on_nodes_duplicated([{"id": "tmp", "label": cake["name"], "entity_type": "CookingProcessDocumentation"}])

        copy = next(e for e in tool.entity_list if e.name == f"{cake['name']} (copy)")
        copied = copy.get("ingredients")
        assert [i["name"] for i in copied] == ["sugar", "flour"]
        copied_ids = {i["id"] for i in copied}
        # The copy has its own ingredients (new IRIs), each registered as an entity
        assert not copied_ids & original_ids
        assert copied_ids <= set(tool.entity_dict)
        # The original recipe is untouched
        assert {i["id"] for i in tool.entity_dict[cake["id"]].get("ingredients")} == original_ids


class TestDuplicationVisibility:
    """A duplicated node shows what its origin shows (and its copied children likewise)."""

    @staticmethod
    def _show_only(tool, node_id: str) -> None:
        """Expansion mode with nothing but *node_id* visible."""
        tool._visible_node_ids = {node_id}
        tool._visible_edge_keys = set()
        tool._apply_visibility_filter_inplace()

    @staticmethod
    def _duplicate(tool, cake: dict) -> str:
        tool.on_nodes_duplicated([{"id": "tmp", "label": cake["name"], "entity_type": "CookingProcessDocumentation"}])
        return next(e for e in tool.entity_list if e.name == f"{cake['name']} (copy)").get_iri()

    @staticmethod
    def _edges_of(tool, node_id: str) -> set[tuple[str, str]]:
        """(label, target-or-source) pairs of the visible edges at *node_id*."""
        return {
            (e["label"], e["to"] if e["from"] == node_id else e["from"])
            for e in tool.visjs_edges
            if node_id in (e["from"], e["to"])
        }

    def test_the_copy_has_the_same_visible_edges_as_the_origin(self, recipe):
        tool, cake = recipe["tool"], recipe["cake"]
        self._show_only(tool, cake["id"])
        tool._on_context_menu_item("node", cake["id"], "expand_all")
        for edge in [e for e in tool.visjs_edges if e["from"] == cake["id"] and e["label"] == "HasRdfType"]:
            tool._on_context_menu_item("edge", edge["id"], "edge_hide")  # the origin does not show it
        origin_edges = {label for label, _ in self._edges_of(tool, cake["id"])}
        assert "HasRdfType" not in origin_edges and origin_edges

        copy_iri = self._duplicate(tool, cake)

        assert {label for label, _ in self._edges_of(tool, copy_iri)} - {"InitializedFrom"} == origin_edges

    def test_collapsed_ingredients_stay_collapsed_on_the_copy(self, recipe):
        tool, cake = recipe["tool"], recipe["cake"]
        self._show_only(tool, cake["id"])
        copy_iri = self._duplicate(tool, cake)

        copied = {i["id"] for i in tool.entity_dict[copy_iri].get("ingredients")}
        assert copied and not copied & _node_ids(tool)

    def test_expanded_ingredients_are_expanded_on_the_copy(self, recipe):
        tool, cake = recipe["tool"], recipe["cake"]
        self._show_only(tool, cake["id"])
        tool._on_context_menu_item("node", cake["id"], "expand_subobj_ingredients")
        origin_ingredients = {i["id"] for i in tool.entity_dict[cake["id"]].get("ingredients")}
        origin_edges = self._edges_of(tool, next(iter(origin_ingredients)))

        copy_iri = self._duplicate(tool, cake)

        copied = {i["id"] for i in tool.entity_dict[copy_iri].get("ingredients")}
        assert copied <= _node_ids(tool)
        copied_labels = {label for label, _ in self._edges_of(tool, next(iter(copied)))}
        assert copied_labels == {label for label, _ in origin_edges}  # e.g. no HasSchemaType the origin lacks


class TestContextMenuDispatch:
    def test_hide_removes_the_node_from_view(self, social):
        tool, bob = social["tool"], social["bob"]["id"]
        assert bob in _node_ids(tool)

        tool._on_context_menu_item("node", bob, "hide")

        assert bob not in _node_ids(tool)
        assert bob in tool.entity_dict

    def test_create_instance_of_a_class_adds_a_typed_entity(self, physics):
        tool = physics["tool"]

        tool._on_context_menu_item("node", CIRCLE_IRI, "create_instance")

        assert "Create New Circle" in _detail_text(tool)
        assert tool.new_entity_editor.value["type"] == CIRCLE_IRI
        tool.new_entity_editor.value = dict(tool.new_entity_editor.value, name="Ring", radius=2.0)
        _click(tool, "Save Entity")

        ring = next(e for e in tool.entity_list if e.name == "Ring")
        assert (ring.type_name, ring.get("radius")) == ("Circle", 2.0)
        assert ring.get_iri() in _node_ids(tool)

    def test_edge_hide_hides_only_that_edge(self, social):
        tool, alice, bob = social["tool"], social["alice"]["id"], social["bob"]["id"]
        edge = next(e for e in tool.visjs_edges if e["from"] == alice and e["to"] == bob)

        tool._on_context_menu_item("edge", f"{alice}|{edge['label']}|{bob}", "edge_hide")

        assert not any(e["from"] == alice and e["to"] == bob and e["label"] == edge["label"] for e in tool.visjs_edges)
        assert bob in _node_ids(tool)

    def test_expand_inverse_reveals_the_sources(self, social):
        tool, alice, bob, charlie = social["tool"], social["alice"]["id"], social["bob"]["id"], social["charlie"]["id"]
        for node in (bob, charlie):
            tool._on_context_menu_item("node", node, "hide")
        assert not {bob, charlie} & _node_ids(tool)

        tool._on_context_menu_item("node", alice, "expand_inv_knows")

        assert {bob, charlie} <= _node_ids(tool)


def _edge_dialog_widgets(tool):
    """(property select, action select, Apply button) of the new-edge dialog."""
    content = tool._edge_dialog.objects[0]
    select = next(w for w in content if isinstance(w, pn.widgets.Select))
    action = next(w for w in content if isinstance(w, pn.widgets.RadioButtonGroup))
    row = next(w for w in content if isinstance(w, pn.Row))
    apply_btn = next(b for b in row if b.label == "Apply")
    return select, action, apply_btn


class TestNewEdgeDialog:
    def test_drawn_edge_appends_to_the_chosen_list_property(self, social):
        tool, bob, charlie = social["tool"], social["bob"]["id"], social["charlie"]["id"]
        music = social["music"]["id"]

        tool.on_edge_created({"from": charlie, "to": music})
        select, action, apply_btn = _edge_dialog_widgets(tool)
        select.value = "hobbies"
        action.value = "Append to list"
        apply_btn.clicks += 1

        assert tool.entity_dict[charlie].get("hobbies") == [music]
        assert "Property **hobbies** updated" in _detail_text(tool)

        tool.on_edge_created({"from": bob, "to": charlie})
        select, action, apply_btn = _edge_dialog_widgets(tool)
        select.value = "knows"
        apply_btn.clicks += 1

        assert tool.entity_dict[bob].get("knows") == [social["alice"]["id"], charlie]

    def test_replace_overwrites_the_list(self, social):
        tool, bob, charlie = social["tool"], social["bob"]["id"], social["charlie"]["id"]

        tool.on_edge_created({"from": bob, "to": charlie})
        select, action, apply_btn = _edge_dialog_widgets(tool)
        select.value = "knows"
        action.value = "Replace value"
        apply_btn.clicks += 1

        assert tool.entity_dict[bob].get("knows") == [charlie]
        assert (bob, charlie) in {(e["from"], e["to"]) for e in tool.visjs_edges}


class TestMultiNodeSetAll:
    def test_apply_to_all_sets_the_value_on_every_selected_entity(self, social):
        tool = social["tool"]
        alice, charlie = social["alice"]["id"], social["charlie"]["id"]
        tool.show_multi_node_editor([alice, charlie])

        df = tool.oold_set_all_tabulator.value.copy()
        df.loc[0, "age"] = 30
        tool.oold_set_all_tabulator.value = df
        tool.multi_node_apply_button.clicks += 1

        assert tool.entity_dict[alice].get("age") == 30
        assert tool.entity_dict[charlie].get("age") == 30
        assert tool.entity_dict[social["bob"]["id"]].get("age") is None
        tool.undo()
        assert tool.entity_dict[alice].get("age") == 41


class TestTextTab:
    def test_editing_a_property_node_as_json_updates_the_entity(self, physics):
        tool, disk = physics["tool"], physics["disk"]["id"]

        tool.show_node_details(f"{disk}#radius")

        assert json.loads(tool.current_text_editor.value) == {"radius": 0.3}
        tool.current_text_editor.value = json.dumps({"radius": 0.7})
        tool._on_text_apply(None)

        assert tool.entity_dict[disk].get("radius") == 0.7

    def test_editing_a_field_node_as_json_updates_the_class_schema(self, physics):
        tool = physics["tool"]
        field_node = f"{CIRCLE_IRI}#field_radius"

        tool.show_node_details(field_node)

        edited = json.loads(tool.current_text_editor.value)
        assert edited["description"] == "Radius in metres"
        edited["description"] = "Radius in millimetres"
        tool.current_text_editor.value = json.dumps(edited)
        tool._on_text_apply(None)

        assert tool.entity_types["Circle"]["properties"]["radius"]["description"] == "Radius in millimetres"


class TestQueryErrors:
    def test_no_policy_is_reported(self, social):
        tool = social["tool"]
        tool._query_editor.value = {"policies": []}

        tool._on_query_apply(None)

        assert "Add at least one policy" in tool._query_status.object

    def test_unknown_root_is_reported_and_known_roots_still_apply(self, social):
        tool, alice, bob = social["tool"], social["alice"]["id"], social["bob"]["id"]
        tool._query_editor.value = {
            "policies": [
                {"root_node": "Nobody", "steps": [{"relations": ["knows"], "iter_limit": 1}]},
                # "label (id)" as offered by the root-node picker; the empty step is skipped
                {
                    "root_node": f"Bob ({bob})",
                    "steps": [{"relations": []}, {"relations": ["hobbies"], "iter_limit": 1}],
                },
                {"root_node": "Alice", "steps": [{"relations": []}]},
            ]
        }

        tool._on_query_apply(None)

        status = tool._query_status.object
        assert "root 'Nobody' not found" in status
        assert "Policy 3: no steps with relations" in status
        assert {bob, social["music"]["id"]} <= tool._visible_node_ids
        assert alice not in tool._visible_node_ids


class TestCompactIris:
    def test_entities_with_curie_ids_are_linked_by_their_expanded_iri(self):
        from panelini.panels.oold_graph_tool.oold_graph_tool import OOLDGraphConfig, OOLDGraphDetailTool
        from tests.panels.oold_graph_tool.conftest import ENTITY_SCHEMA, PERSON_SCHEMA_TEMPLATE

        alice = {"uuid": "a", "id": "ex:alice", "name": "Alice", "type": "Person.json"}
        bob = {"uuid": "b", "id": "ex:bob", "name": "Bob", "type": "Person.json", "knows": ["ex:alice"]}
        tool = OOLDGraphDetailTool(
            config=OOLDGraphConfig(
                uuid="cfg",
                name="curie",
                entity_list=[alice, bob],
                entity_types=[ENTITY_SCHEMA, PERSON_SCHEMA_TEMPLATE],
            )
        )

        assert tool._iri_expand_map["ex:alice"] == "https://example.com/alice"
        assert tool._iri_compact_map["https://example.com/bob"] == "ex:bob"
        assert ("ex:bob", "ex:alice", "knows") in {(e["from"], e["to"], e["label"]) for e in tool.visjs_edges}


class TestRevealChangesAndMultiExpand:
    @staticmethod
    def _show_only(tool, *node_ids: str) -> None:
        tool._visible_node_ids = set(node_ids)
        tool._visible_edge_keys = set()
        tool._apply_visibility_filter_inplace()

    def test_expanding_list_fields_on_several_selected_nodes(self, recipe):
        tool, cake = recipe["tool"], recipe["cake"]["id"]
        self._show_only(tool, cake, ENTITY_IRI)
        tool.visnetwork_panel.context_menu_targets = [cake, ENTITY_IRI]

        tool._on_context_menu_item("node", cake, "expand_subobj_ingredients")

        assert {recipe["sugar"]["id"], recipe["flour"]["id"]} <= _node_ids(tool)

    def test_changes_of_hidden_or_unknown_entities_are_ignored(self, recipe):
        tool, cake = recipe["tool"], recipe["cake"]["id"]
        self._show_only(tool, ENTITY_IRI)
        before = _node_ids(tool)

        tool._reveal_changes([("ghost", "name"), (cake, "name")], [])  # unknown and not visible

        assert _node_ids(tool) == before

    def test_changed_list_fields_are_expanded(self, recipe):
        tool, cake = recipe["tool"], recipe["cake"]["id"]
        self._show_only(tool, cake)

        tool._reveal_changes([(cake, "ingredients")], [])

        assert {recipe["sugar"]["id"], recipe["flour"]["id"]} <= _node_ids(tool)

    @pytest.mark.parametrize("nodes_unfiltered", [True, False])
    def test_missing_visibility_state_is_initialised(self, recipe, nodes_unfiltered):
        tool, cake = recipe["tool"], recipe["cake"]["id"]
        if nodes_unfiltered:
            tool._visible_node_ids = None
            tool._visible_edge_keys = set()
        else:
            tool._visible_node_ids = {n["id"] for n in tool._full_visjs_nodes}
            tool._visible_edge_keys = None

        tool._reveal_changes([(cake, "name")], [])

        assert (cake, f"{cake}#name", "name") in {(e["from"], e["to"], e["label"]) for e in tool.visjs_edges}

    def test_already_visible_values_are_not_moved(self, recipe):
        tool, cake = recipe["tool"], recipe["cake"]["id"]
        self._show_only(tool, cake, f"{cake}#name")
        tool._visible_edge_keys = {(cake, f"{cake}#name", "name")}
        tool._apply_visibility_filter_inplace()
        positions = {n["id"]: (n.get("x"), n.get("y")) for n in tool.visjs_nodes}

        tool._reveal_changes([(cake, "name")], [])

        assert {n["id"]: (n.get("x"), n.get("y")) for n in tool.visjs_nodes} == positions

    def test_hidden_property_nodes_stay_hidden(self, recipe):
        tool, cake = recipe["tool"], recipe["cake"]["id"]
        self._show_only(tool, cake)
        before = _node_ids(tool)

        tool._reveal_changes([], [f"{ENTITY_IRI}#field_name"])

        assert _node_ids(tool) == before

    def test_subobject_nodes_are_linked_to_their_parent_after_registering(self, recipe):
        tool, cake = recipe["tool"], recipe["cake"]["id"]
        tool._reassign_and_register_subobjects(tool.entity_dict[cake])  # origin_of is optional

        assert all(i["id"] in tool.entity_dict for i in tool.entity_dict[cake].get("ingredients"))
