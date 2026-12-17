"""OO-LD Form / Text tab editing, undo history and tool configuration details."""

import copy
import json
import threading
import uuid
from typing import Any

import pytest
from oold.model import LinkedBaseModel

from examples.panels.oold_graph.physics_ontology import Circle
from panelini.panels.oold_graph_tool.oold_graph_tool import OOLDGraphConfig, OOLDGraphDetailTool
from panelini.panels.oold_graph_tool.utils import _cls_node_id, _infer_je_schema
from tests.panels.oold_graph_tool.conftest import (
    CIRCLE_SCHEMA,
    ENTITY_SCHEMA,
    GEOMETRY_SCHEMA,
    HOBBY_SCHEMA,
    _make_entity,
)

CIRCLE_IRI = CIRCLE_SCHEMA["$id"]
RADIUS_FIELD = f"{CIRCLE_IRI}#field_radius"


@pytest.fixture
def physics(json_physics):
    json_physics["tool"].build_panel()
    return json_physics


def _apply_form(tool, value: dict) -> None:
    tool.current_node_oold_editor.value = value
    tool._oold_apply_btn.clicks += 1


def _apply_text(tool, value: dict) -> None:
    tool.current_text_editor.value = json.dumps(value)
    tool._on_text_apply(None)


def _tool(entity_list, entity_types=None, **config) -> OOLDGraphDetailTool:
    return OOLDGraphDetailTool(
        config=OOLDGraphConfig(
            uuid=str(uuid.uuid4()), name="t", entity_list=entity_list, entity_types=entity_types, **config
        )
    )


class TestClassNodeIds:
    def test_pydantic_classes_use_their_iri_or_name(self):
        class NoIri(LinkedBaseModel):
            pass

        assert _cls_node_id(Circle) == "https://example.com/circle"
        assert _cls_node_id(NoIri) == "class:NoIri"
        assert _cls_node_id({"title": "Untitled"}) == "class:Untitled"


@pytest.mark.parametrize(
    ("value", "schema"),
    [
        (True, {"type": "boolean"}),
        (["a"], {"type": "array", "items": {"type": "string"}}),
        ([{"a": 1}], {"type": "array", "format": "table", "items": {"type": "object", "additionalProperties": True}}),
        ({"n": 1.5}, {"type": "object", "properties": {"n": {"type": "number"}}, "additionalProperties": True}),
    ],
)
def test_field_form_schema_follows_the_value_type(value, schema):
    assert _infer_je_schema(value) == schema


class TestConfiguration:
    def test_schema_alias_resolves_entities_and_labels_subclass_edges(self):
        # An ontology class ("foaf:Person") whose instances are documented by the Hobby schema
        alias_schema = {**copy.deepcopy(HOBBY_SCHEMA), "$id": "foaf:Agent", "title": "Agent"}
        alias_schema["allOf"] = [{"$ref": ENTITY_SCHEMA["$id"]}]
        thing = _make_entity("Ann", "foaf:Person")
        tool = _tool(
            [thing],
            [ENTITY_SCHEMA, HOBBY_SCHEMA, alias_schema],
            schema_aliases={"foaf:Person": "Hobby", "foaf:Agent": "Agent"},
        )

        assert tool.entity_dict[thing["id"]].type_name == "Hobby"
        labels = {(e["from"], e["label"]) for e in tool._full_visjs_edges}
        assert ("foaf:Agent", "SubClassOf") in labels
        assert (HOBBY_SCHEMA["$id"], "ExtendsSchema") in labels

    def test_alias_to_an_unknown_schema_is_ignored(self):
        tool = _tool([], [ENTITY_SCHEMA], schema_aliases={"foaf:Person": "Nope"})
        assert "foaf:Person" not in tool.schema_registry

    def test_types_can_come_from_the_entity_list_alone(self):
        untitled = {"title": "Note", "type": "object", "properties": {"text": {"type": "string"}}}
        tool = _tool([untitled, Circle])
        assert {"Note", "Circle"} <= set(tool.entity_types)
        assert "class:Note" in {n["id"] for n in tool._full_visjs_nodes}

    def test_pydantic_class_without_iri_in_the_entity_list(self):
        class Memo(LinkedBaseModel):
            text: str = ""

        tool = _tool([Memo])
        assert "Memo" in tool.entity_types
        assert "class:Memo" in {n["id"] for n in tool._full_visjs_nodes}

    def test_a_parent_listed_twice_gives_one_edge(self):
        twice = {**copy.deepcopy(HOBBY_SCHEMA), "allOf": [{"$ref": ENTITY_SCHEMA["$id"]}] * 2}
        tool = _tool([], [ENTITY_SCHEMA, twice])
        isa = [e for e in tool._full_visjs_edges if e["label"] == "ExtendsSchema"]
        assert [(e["from"], e["to"]) for e in isa] == [(HOBBY_SCHEMA["$id"], ENTITY_SCHEMA["$id"])]

    def test_entities_without_id_get_one(self):
        with_uuid = {"uuid": "u1", "name": "A", "type": HOBBY_SCHEMA["$id"]}
        bare = {"name": "B", "type": HOBBY_SCHEMA["$id"]}
        tool = _tool([with_uuid, bare], [ENTITY_SCHEMA, HOBBY_SCHEMA])

        ids = [e.get_iri() for e in tool.entity_list]
        assert ids[0] == "urn:uuid:u1"
        assert ids[1].startswith("urn:uuid:")
        assert set(ids) <= {n["id"] for n in tool._full_visjs_nodes}

    def test_entities_with_an_unknown_prefix_are_shown_unlinked(self):
        thing = {"id": "nope:thing", "name": "Thing", "type": HOBBY_SCHEMA["$id"]}
        tool = _tool([thing], [ENTITY_SCHEMA, HOBBY_SCHEMA])
        assert "nope:thing" not in tool._iri_expand_map
        assert "nope:thing" in {n["id"] for n in tool._full_visjs_nodes}

    def test_explicit_type_without_iri(self):
        tool = _tool([], [{"title": "Note", "type": "object", "properties": {}}])
        assert tool.schema_registry["Note"]["title"] == "Note"


class TestUndoHistory:
    def test_history_is_capped(self, physics):
        tool = physics["tool"]
        tool.max_history = 2
        for _ in range(3):
            tool._save_state()
        assert len(tool.undo_stack) == 2

    def test_creating_an_entity_can_be_undone(self, physics):
        tool = physics["tool"]
        tool._on_context_menu_item("node", CIRCLE_IRI, "create_instance")
        tool.new_entity_editor.value = dict(tool.new_entity_editor.value, name="Ring")
        tool.on_new_entity_save(None)
        assert any(e.name == "Ring" for e in tool.entity_list)

        tool.undo()

        assert not any(e.name == "Ring" for e in tool.entity_list)

    def test_a_text_tab_property_edit_is_one_undo_step(self, physics):
        tool, disk = physics["tool"], physics["disk"]["id"]
        tool.show_node_details(f"{disk}#radius")
        _apply_text(tool, {"radius": 0.9})

        tool.undo()

        assert tool.entity_dict[disk].get("radius") == 0.3


class TestSchemaUndo:
    """Edits of class schemas (properties, classes) are part of the undo history."""

    @pytest.fixture
    def tool(self):
        """A circle tool on its own copies of the schemas, so the edits do not leak into other tests."""
        schemas = [copy.deepcopy(s) for s in (ENTITY_SCHEMA, GEOMETRY_SCHEMA, CIRCLE_SCHEMA)]
        config = OOLDGraphConfig(
            uuid=str(uuid.uuid4()),
            name="t",
            entity_list=[_make_entity("Disk", CIRCLE_IRI, radius=0.3)],  # ty: ignore[invalid-argument-type]
            entity_types=schemas,
        )
        tool = OOLDGraphDetailTool(config=config)
        tool.build_panel()
        return tool

    @staticmethod
    def _radius(tool) -> dict:
        return tool._get_class_for_node_id(CIRCLE_IRI)["properties"]["radius"]

    def test_a_property_edit_can_be_undone_and_redone(self, tool):
        tool.show_node_details(RADIUS_FIELD)
        _apply_form(tool, dict(tool.current_node_oold_editor.value, description="Edited"))
        assert self._radius(tool)["description"] == "Edited"

        tool.undo()
        assert self._radius(tool).get("description") != "Edited"

        tool.redo()
        assert self._radius(tool)["description"] == "Edited"

    def test_schemas_that_came_from_a_widget_are_snapshotted(self, tool):
        """Values read back from the browser are Bokeh property containers that reference the document."""

        class _WidgetDict(dict):
            def __init__(self, *args):
                super().__init__(*args)
                self.owner = threading.Lock()  # like the document/event loop: cannot be deep-copied

        schema = _WidgetDict(_make_entity("Gizmo", CIRCLE_IRI))  # ty: ignore[invalid-argument-type]
        schema.update({"$id": "https://example.com/gizmo", "title": "Gizmo", "properties": _WidgetDict()})
        tool.schema_registry["Gizmo"] = tool.entity_types["Gizmo"] = schema

        tool._save_state()
        snapshot = tool.undo_stack[-1]

        assert snapshot["entity_types"]["Gizmo"]["title"] == "Gizmo"
        assert type(snapshot["entity_types"]["Gizmo"]) is dict
        assert snapshot["entity_types"]["Gizmo"] is snapshot["schema_registry"]["Gizmo"]  # still shared

    def test_entities_follow_the_restored_schema(self, tool):
        disk = tool.entity_list[0].get_iri()
        tool.show_node_details(RADIUS_FIELD)
        _apply_form(tool, dict(tool.current_node_oold_editor.value, description="Edited"))

        tool.undo()

        assert tool.entity_dict[disk].schema is tool._get_class_for_node_id(CIRCLE_IRI)  # bound to the live schema
        assert tool.schema_registry[CIRCLE_IRI] is tool._get_class_for_node_id(
            CIRCLE_IRI
        )  # and shared with the registry
        assert tool.introspector.registry is tool.schema_registry


class TestBackgroundClick:
    def test_clicking_the_canvas_opens_the_visualization_config(self, physics):
        tool = physics["tool"]
        tool.click_callback({"nodes": []})
        assert tool.detail_tabs.active == 3


class TestEditorSchema:
    def test_title_and_required_are_only_set_when_present(self, physics):
        tool = physics["tool"]
        schema = tool._build_editor_schema({"properties": {"a": {"type": "string"}}})
        assert schema == {"type": "object", "properties": {"a": {"type": "string"}}}

    def test_any_of_with_several_alternatives_is_kept(self, physics):
        tool = physics["tool"]
        prop = {"anyOf": [{"type": "string", "x-oold-range": "r"}, {"type": "integer"}, True]}
        assert tool._clean_prop_for_editor(prop) == {"anyOf": [{"type": "string"}, {"type": "integer"}, True]}

    def test_outer_keywords_win_over_the_optional_branch(self, physics):
        tool = physics["tool"]
        prop = {"description": "outer", "anyOf": [{"type": "string", "description": "inner"}, {"type": "null"}]}
        assert tool._clean_prop_for_editor(prop) == {"description": "outer", "type": "string"}

    @pytest.mark.parametrize("recipe", ["pydantic_recipe", "json_recipe"])
    def test_embedded_list_items_get_the_keys_of_their_class(self, recipe, request):
        """``ingredients: list[IngredientContent]`` must offer the ingredient's properties, not a bare object."""
        tool = request.getfixturevalue(recipe)["tool"]
        cake_class = next(s for s in tool.entity_types.values() if s.get("title") == "CookingProcessDocumentation")

        items = tool._build_editor_schema(cake_class)["properties"]["ingredients"]["items"]

        assert items["type"] == "object"
        assert {"name", "planned_mass_grams", "actual_mass_grams"} <= set(items["properties"])
        assert "uuid" in items["required"]

    def test_references_and_cycles_are_not_expanded(self, physics):
        tool = physics["tool"]
        node = {"$id": "https://example.com/node", "title": "Node", "type": "object"}
        node["properties"] = {
            "children": {"type": "array", "items": {"$ref": node["$id"]}},  # a class containing itself
            "known": {"type": "array", "items": {"$ref": node["$id"], "x-oold-range": node["$id"]}},  # IRIs
            "unknown": {"type": "array", "items": {"$ref": "https://example.com/missing"}},
        }
        tool.schema_registry[node["$id"]] = node

        props = tool._build_editor_schema(node)["properties"]

        assert props["children"]["items"] == {"type": "object"}
        assert props["known"]["items"] == {"type": "object"}
        assert props["unknown"]["items"] == {"type": "object"}


class TestOoldForm:
    def test_editing_a_class_updates_its_schema(self, physics):
        tool = physics["tool"]
        tool.show_node_details(CIRCLE_IRI)

        _apply_form(tool, dict(tool.entity_types["Circle"], description="A round shape"))

        assert tool.entity_types["Circle"]["description"] == "A round shape"

    def test_editing_a_property_definition_updates_the_class(self, physics):
        tool = physics["tool"]
        tool.show_node_details(RADIUS_FIELD)

        value: dict[str, Any] = dict(tool.current_node_oold_editor.value, description="Radius in cm")
        value["_context_entry"] = {"@id": "ex:hasRadiusInCm"}
        _apply_form(tool, value)

        circle = tool.entity_types["Circle"]
        assert circle["properties"]["radius"]["description"] == "Radius in cm"
        assert tool._extract_context_entry(circle, "radius") == {"@id": "ex:hasRadiusInCm"}

    def test_editing_a_property_value_updates_the_entity(self, physics):
        tool, disk = physics["tool"], physics["disk"]["id"]
        tool.show_node_details(f"{disk}#radius")

        _apply_form(tool, {"radius": 0.4})

        assert tool.entity_dict[disk].get("radius") == 0.4

    def test_apply_without_selection_changes_nothing(self, physics):
        tool = physics["tool"]
        _apply_form(tool, {"name": "x"})
        assert tool.undo_stack == []

    def test_annotation_nodes_are_not_editable(self, physics):
        tool = physics["tool"]
        tool.show_node_details(f"{RADIUS_FIELD}#description")
        assert tool._oold_form_kind == "create_entity"


class TestTextTab:
    def test_apply_without_selection_changes_nothing(self, physics):
        tool = physics["tool"]
        _apply_text(tool, {"name": "x"})
        assert tool.undo_stack == []

    def test_apply_after_the_node_was_deleted_changes_nothing(self, physics):
        tool, disk = physics["tool"], physics["disk"]["id"]
        tool.show_node_details(disk)
        tool._on_context_menu_item("node", disk, "delete")
        history = len(tool.undo_stack)

        _apply_text(tool, {"name": "Ghost"})

        assert disk not in tool.entity_dict
        assert len(tool.undo_stack) == history

    def test_invalid_json_changes_nothing(self, physics):
        tool, disk = physics["tool"], physics["disk"]["id"]
        tool.show_node_details(disk)
        tool.current_text_editor.value = "{not json"
        tool._on_text_apply(None)
        assert tool.undo_stack == []

    def test_editing_a_class_without_expansion_policy(self, json_recipe):
        tool = json_recipe["tool"]
        tool.build_panel()
        recipe_iri = json_recipe["schemas"]["CookingProcessDocumentation"]["$id"]
        tool.show_node_details(recipe_iri)

        edited = json.loads(tool.current_text_editor.value)
        edited["properties"]["servings"] = {"type": "integer"}
        _apply_text(tool, edited)

        assert f"{recipe_iri}#field_servings" in {n["id"] for n in tool.visjs_nodes}

    def test_class_schema_without_iri_and_title_keeps_its_registry_keys(self, physics):
        tool = physics["tool"]
        tool.show_node_details(CIRCLE_IRI)
        edited = json.loads(tool.current_text_editor.value)
        del edited["$id"], edited["title"]

        _apply_text(tool, edited)

        assert "title" not in tool.entity_types["Circle"]
        assert tool.schema_registry[CIRCLE_IRI] is tool.entity_types["Circle"]


class TestNewPropertySchema:
    @pytest.mark.parametrize(
        ("form", "expected"),
        [
            ({"type": "integer"}, {"anyOf": [{"type": "integer"}, {"type": "null"}], "default": None}),
            ({"type": "integer", "nullable": False, "default": 3}, {"type": "integer", "default": 3}),
            ({"type": "string", "nullable": False, "default": ""}, {"type": "string"}),  # empty: no default
            (
                {"type": "array", "items_type": "number", "nullable": False, "description": " d ", "x_oold_range": "X"},
                {"type": "array", "items": {"type": "number"}, "description": "d", "x-oold-range": "X"},
            ),
        ],
    )
    def test_form_values_become_a_json_schema_property(self, form, expected):
        assert OOLDGraphDetailTool._build_prop_schema_from_form(form) == expected


class TestContextEntries:
    @pytest.mark.parametrize(
        ("context", "expected"),
        [
            ({"radius": "ex:r"}, {"radius": "ex:new"}),
            (
                ["https://example.com/base", {"other": "ex:o"}],
                ["https://example.com/base", {"other": "ex:o", "radius": "ex:new"}],
            ),
            (["https://example.com/base"], ["https://example.com/base", {"radius": "ex:new"}]),
            (None, {"radius": "ex:new"}),
        ],
        ids=["dict", "list-with-dict", "list-of-iris", "none"],
    )
    def test_entry_is_written_where_json_ld_expects_it(self, context, expected):
        schema = {} if context is None else {"@context": context}
        OOLDGraphDetailTool._set_context_entry(schema, "radius", "ex:new")
        assert schema["@context"] == expected
        assert OOLDGraphDetailTool._extract_context_entry(schema, "radius") == "ex:new"

    def test_missing_entry(self):
        assert OOLDGraphDetailTool._extract_context_entry({"@context": "https://x"}, "radius") is None


class TestClassDelete:
    def test_property_nodes_go_with_their_class(self, physics):
        tool = physics["tool"]
        tool._on_context_menu_item("node", CIRCLE_IRI, "delete")
        tool.oold_detail_col[-1][0].clicks += 1  # Confirm Delete

        assert not any(n["id"].startswith(f"{CIRCLE_IRI}#") for n in tool._full_visjs_nodes)
        assert GEOMETRY_SCHEMA["$id"] in {n["id"] for n in tool._full_visjs_nodes}


def test_undo_batches_nest_into_one_undo_step():
    tool = OOLDGraphDetailTool(
        config=OOLDGraphConfig(uuid=str(uuid.uuid4()), name="t", entity_list=[], entity_types=[])
    )
    tool.build_panel()
    with tool._undo_batch():
        tool._save_state()
        with tool._undo_batch():  # an inner batch does not start a new step
            tool._save_state()
        tool._save_state()
    assert len(tool.undo_stack) == 1
    tool._save_state()
    assert len(tool.undo_stack) == 2
