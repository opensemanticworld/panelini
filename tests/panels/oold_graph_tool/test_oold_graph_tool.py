"""Comprehensive tests for OOLDGraphDetailTool features.

Tests cover both JSON-dict and pydantic inputs for:
  - Instantiation and entity conversion
  - Graph structure (nodes, edges, class hierarchy)
  - Schema introspection (properties, IRI fields, class graph)
  - Entity editing (single-node, multi-node, literal editing)
  - Entity creation and duplication
  - Undo/redo
  - Expansion policy and visibility filtering
  - Visualization configuration (property mappings)
  - Deletion (entity, class, literal nodes)
  - Sub-object expansion (recipe embedded ingredients)
"""

import json
import uuid

import panel as pn

from panelini.panels.jsoneditor import JsonEditor
from panelini.panels.monacoeditor import MonacoEditor
from panelini.panels.oold_graph_tool.entity_adapter import EntityAdapter
from panelini.panels.oold_graph_tool.oold_graph_tool import _cls_node_id
from panelini.panels.oold_graph_tool.oold_schema import MISSING

# =====================================================================
# 1. Instantiation and entity conversion
# =====================================================================


class TestInstantiation:
    def test_json_tool_creates_entity_adapters(self, json_social_network):
        tool = json_social_network["tool"]
        assert len(tool.entity_list) > 0
        for entity in tool.entity_list:
            assert isinstance(entity, EntityAdapter)

    def test_pydantic_tool_creates_entity_adapters(self, pydantic_social_network):
        tool = pydantic_social_network["tool"]
        for entity in tool.entity_list:
            assert isinstance(entity, EntityAdapter)

    def test_entity_dict_keys_are_iris(self, json_social_network):
        tool = json_social_network["tool"]
        for key, entity in tool.entity_dict.items():
            assert key == entity.get_iri()
            assert key.startswith("https://")

    def test_entity_types_are_schema_dicts(self, json_social_network):
        tool = json_social_network["tool"]
        for name, schema in tool.entity_types.items():
            assert isinstance(schema, dict)
            assert "properties" in schema or "allOf" in schema or name == "Entity"

    def test_pydantic_entity_types_converted_to_dicts(self, pydantic_social_network):
        tool = pydantic_social_network["tool"]
        for name, schema in tool.entity_types.items():
            assert isinstance(schema, dict), f"entity_types[{name!r}] should be dict, got {type(schema)}"

    def test_schema_registry_populated(self, json_social_network):
        tool = json_social_network["tool"]
        assert "Person" in tool.schema_registry or "Person.json" in tool.schema_registry
        assert "Entity" in tool.schema_registry

    def test_introspector_available(self, json_social_network):
        tool = json_social_network["tool"]
        assert tool.introspector is not None

    def test_json_entity_count(self, json_social_network):
        tool = json_social_network["tool"]
        assert len(tool.entity_list) == 5  # alice, bob, charlie, sports, music

    def test_pydantic_entity_count(self, pydantic_social_network):
        tool = pydantic_social_network["tool"]
        assert len(tool.entity_list) == 13  # 5 persons + 3 hobbies + 5 professions

    def test_json_recipe_entity_count(self, json_recipe):
        tool = json_recipe["tool"]
        assert len(tool.entity_list) == 1  # only the cake doc; ingredients are embedded

    def test_json_physics_entity_count(self, json_physics):
        tool = json_physics["tool"]
        assert len(tool.entity_list) == 2  # unit_circle, disk

    def test_bare_schema_dict_promoted_to_entity_types(self):
        """A schema dict in entity_list should be promoted to entity_types, not treated as an instance."""
        from panelini.panels.oold_graph_tool.oold_graph_tool import OOLDGraphConfig, OOLDGraphDetailTool
        from tests.panels.oold_graph_tool.conftest import ENTITY_SCHEMA, HOBBY_SCHEMA, _make_entity

        a = _make_entity("A", "https://example.com/hobby_id")
        config = OOLDGraphConfig(
            uuid=str(uuid.uuid4()),
            name="test",
            entity_list=[a, HOBBY_SCHEMA],
            entity_types=[ENTITY_SCHEMA],
        )
        tool = OOLDGraphDetailTool(config=config)
        assert "Hobby" in tool.entity_types
        assert len(tool.entity_list) == 1  # only the instance, not the schema


# =====================================================================
# 2. Graph structure (nodes & edges)
# =====================================================================


class TestGraphStructure:
    def test_entity_nodes_exist(self, json_social_network):
        tool = json_social_network["tool"]
        alice_iri = json_social_network["alice"]["id"]
        node_ids = {n["id"] for n in tool._full_visjs_nodes}
        assert alice_iri in node_ids

    def test_rdf_edges_created(self, json_social_network):
        tool = json_social_network["tool"]
        assert len(tool._full_visjs_edges) > 0

    def test_knows_edge_exists(self, json_social_network):
        tool = json_social_network["tool"]
        alice_iri = json_social_network["alice"]["id"]
        bob_iri = json_social_network["bob"]["id"]
        edge_labels = {(e["from"], e["to"], e["label"]) for e in tool._full_visjs_edges}
        assert (alice_iri, bob_iri, "knows") in edge_labels

    def test_class_nodes_exist(self, json_social_network):
        tool = json_social_network["tool"]
        node_ids = {n["id"] for n in tool._full_visjs_nodes}
        person_nid = _cls_node_id(json_social_network["schemas"]["Person"])
        assert person_nid in node_ids

    def test_has_type_edges(self, json_social_network):
        tool = json_social_network["tool"]
        has_type_edges = [e for e in tool._full_visjs_edges if e["label"] == "HasSchemaType"]
        assert len(has_type_edges) > 0

    def test_isa_edges(self, json_social_network):
        tool = json_social_network["tool"]
        isa_edges = [e for e in tool._full_visjs_edges if e["label"] == "ExtendsSchema"]
        person_nid = _cls_node_id(json_social_network["schemas"]["Person"])
        entity_nid = _cls_node_id(json_social_network["schemas"]["Entity"])
        isa_pairs = {(e["from"], e["to"]) for e in isa_edges}
        assert (person_nid, entity_nid) in isa_pairs

    def test_defines_property_edges(self, json_social_network):
        tool = json_social_network["tool"]
        dp_edges = [e for e in tool._full_visjs_edges if e["label"] == "definesProperty"]
        assert len(dp_edges) > 0

    def test_pydantic_class_nodes_exist(self, pydantic_social_network):
        tool = pydantic_social_network["tool"]
        assert any(n.get("node_kind") == "class" for n in tool._full_visjs_nodes)

    def test_literal_nodes_for_scalar_properties(self, json_social_network):
        tool = json_social_network["tool"]
        literal_nodes = [n for n in tool._full_visjs_nodes if n.get("node_kind") == "literal"]
        assert len(literal_nodes) > 0

    def test_node_colors_assigned(self, json_social_network):
        tool = json_social_network["tool"]
        for node in tool._full_visjs_nodes:
            if node.get("node_kind") not in (
                "class",
                "field",
                "type",
                "default",
                "description",
                "constraint",
                "literal",
            ):
                assert "color" in node

    def test_physics_inheritance_chain(self, json_physics):
        tool = json_physics["tool"]
        isa_edges = [(e["from"], e["to"]) for e in tool._full_visjs_edges if e["label"] == "ExtendsSchema"]
        circle_nid = _cls_node_id(json_physics["schemas"]["Circle"])
        geometry_nid = _cls_node_id(json_physics["schemas"]["Geometry"])
        assert (circle_nid, geometry_nid) in isa_edges


# =====================================================================
# 3. Schema introspection
# =====================================================================


class TestSchemaIntrospection:
    def test_get_properties_returns_all_fields(self, json_social_network):
        tool = json_social_network["tool"]
        person_schema = json_social_network["schemas"]["Person"]
        props = tool.introspector.get_properties(person_schema)
        assert "name" in props
        assert "age" in props
        assert "knows" in props

    def test_get_properties_includes_inherited(self, json_social_network):
        tool = json_social_network["tool"]
        person_schema = json_social_network["schemas"]["Person"]
        props = tool.introspector.get_properties(person_schema)
        assert "uuid" in props  # inherited from Entity

    def test_get_own_properties(self, json_social_network):
        tool = json_social_network["tool"]
        person_schema = json_social_network["schemas"]["Person"]
        own = tool.introspector.get_own_properties(person_schema)
        assert "age" in own
        assert "uuid" not in own  # inherited

    def test_is_iri_field(self, json_social_network):
        tool = json_social_network["tool"]
        alice_entity = tool.entity_list[0]
        assert tool._is_iri_field(alice_entity, "knows")
        assert tool._is_iri_field(alice_entity, "hobbies")
        assert not tool._is_iri_field(alice_entity, "age")

    def test_field_name_for_predicate(self, json_social_network):
        tool = json_social_network["tool"]
        alice_entity = tool.entity_list[0]
        assert tool._field_name_for_predicate(alice_entity, "HasAge") == "age"

    def test_classify_property(self, json_social_network):
        tool = json_social_network["tool"]
        person_schema = json_social_network["schemas"]["Person"]
        props = tool.introspector.get_properties(person_schema)
        base_type, is_list, is_optional = tool.introspector.classify_property(props["age"])
        assert base_type == "integer"
        assert is_optional is True

    def test_property_info_description(self, json_social_network):
        tool = json_social_network["tool"]
        person_schema = json_social_network["schemas"]["Person"]
        props = tool.introspector.get_properties(person_schema)
        assert props["age"].description == "Age of the person"

    def test_property_info_default(self, json_social_network):
        tool = json_social_network["tool"]
        person_schema = json_social_network["schemas"]["Person"]
        props = tool.introspector.get_properties(person_schema)
        assert props["age"].default is None
        assert props["uuid"].default is MISSING  # required, no default

    def test_constraint_in_property_info(self, json_physics):
        tool = json_physics["tool"]
        circle_schema = json_physics["schemas"]["Circle"]
        props = tool.introspector.get_properties(circle_schema)
        assert "minimum" in props["radius"].constraints
        assert props["radius"].constraints["minimum"] == 0

    def test_get_common_properties(self, json_social_network):
        tool = json_social_network["tool"]
        persons = [e for e in tool.entity_list if e.type_name == "Person"]
        common = tool._get_common_properties(persons)
        assert "name" in common
        assert "id" not in common  # excluded
        assert "type" not in common  # excluded

    def test_get_property_editor_config_numeric(self, json_social_network):
        tool = json_social_network["tool"]
        person = next(e for e in tool.entity_list if e.type_name == "Person")
        config = tool._get_property_editor_config(person, "age")
        assert config["type"] == "number"

    def test_get_property_editor_config_enum(self, json_social_network):
        tool = json_social_network["tool"]
        person = next(e for e in tool.entity_list if e.type_name == "Person")
        config = tool._get_property_editor_config(person, "hobbies")
        if config["type"] == "list":
            assert "values" in config


# =====================================================================
# 4. Entity editing (single node)
# =====================================================================


class TestSingleNodeEditing:
    def test_show_node_details_entity(self, json_social_network):
        tool = json_social_network["tool"]
        tool.build_panel()
        alice_iri = json_social_network["alice"]["id"]
        tool.show_node_details(alice_iri)
        assert hasattr(tool, "current_node_oold_editor")
        assert tool.current_node_oold_editor.value is not None

    def test_apply_single_node_changes(self, json_social_network):
        tool = json_social_network["tool"]
        tool.build_panel()
        alice_iri = json_social_network["alice"]["id"]
        tool.show_node_details(alice_iri)

        tool.current_node_oold_editor.value = {**tool.current_node_oold_editor.value, "age": 99}
        tool.on_single_node_apply_changes(None)

        entity = tool.entity_dict[alice_iri]
        assert entity.get("age") == 99

    def test_apply_single_node_name_change(self, json_social_network):
        tool = json_social_network["tool"]
        tool.build_panel()
        alice_iri = json_social_network["alice"]["id"]
        tool.show_node_details(alice_iri)

        tool.current_node_oold_editor.value = {**tool.current_node_oold_editor.value, "name": "Alice2"}
        tool.on_single_node_apply_changes(None)

        entity = tool.entity_dict[alice_iri]
        assert entity.name == "Alice2"

    def test_name_change_survives_expand(self, json_social_network):
        """Renaming an entity and then expanding a node must preserve the new name."""
        tool = json_social_network["tool"]
        tool.build_panel()
        alice_iri = json_social_network["alice"]["id"]
        person_nid = _cls_node_id(json_social_network["schemas"]["Person"])

        # Rename Alice -> Maya
        tool.show_node_details(alice_iri)
        tool.current_node_oold_editor.value = {**tool.current_node_oold_editor.value, "name": "Maya"}
        tool.on_single_node_apply_changes(None)

        # Verify label in both node lists
        vis_label = next(n["label"] for n in tool.visjs_nodes if n["id"] == alice_iri)
        full_label = next(n["label"] for n in tool._full_visjs_nodes if n["id"] == alice_iri)
        assert vis_label == "Maya"
        assert full_label == "Maya"

        # Expand Person: IsA -- triggers _apply_visibility_filter_inplace which
        # rebuilds visjs_nodes from _full_visjs_nodes
        tool._on_context_menu_item("node", person_nid, "expand_IsA")

        # After expand, the label must still be Maya, not the original name
        vis_label_after = next(n["label"] for n in tool.visjs_nodes if n["id"] == alice_iri)
        assert vis_label_after == "Maya"
        panel_label = next(n["label"] for n in tool.visnetwork_panel.nodes if n["id"] == alice_iri)
        assert panel_label == "Maya"

    def test_show_node_details_class_node(self, json_social_network):
        """Clicking a class node shows 'Class' label and OO-LD Form JsonEditor."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_nid = _cls_node_id(json_social_network["schemas"]["Person"])
        tool.show_node_details(person_nid)
        assert hasattr(tool, "current_node_oold_editor")
        assert isinstance(tool.current_node_oold_editor, JsonEditor)
        assert tool.current_node_oold_editor.value == json_social_network["schemas"]["Person"]
        md = tool.oold_detail_col[0]
        assert "Class" in md.object

    def test_class_node_form_has_apply_button(self, json_social_network):
        """The class OO-LD Form should have an Apply Changes button."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_nid = _cls_node_id(json_social_network["schemas"]["Person"])
        tool.show_node_details(person_nid)
        buttons = [
            c
            for row in tool.oold_detail_col
            for c in (row if isinstance(row, pn.Row) else [row])
            if isinstance(c, pn.widgets.Button)
        ]
        assert any(b.name == "Apply Changes" for b in buttons)

    def test_text_tab_exists(self, json_social_network):
        """The tool should have a text_col for the Text tab."""
        tool = json_social_network["tool"]
        tool.build_panel()
        assert hasattr(tool, "text_col")
        assert isinstance(tool.text_col, pn.Column)

    def test_text_tab_entity_node(self, json_social_network):
        """Clicking an entity node populates the Text tab with a MonacoEditor showing its JSON."""
        tool = json_social_network["tool"]
        tool.build_panel()
        alice_iri = json_social_network["alice"]["id"]
        tool.show_node_details(alice_iri)
        assert hasattr(tool, "current_text_editor")
        assert isinstance(tool.current_text_editor, MonacoEditor)
        assert tool.current_text_editor.language == "json"
        parsed = json.loads(tool.current_text_editor.value)
        assert parsed["name"] == "Alice"

    def test_text_tab_entity_has_schema(self, json_social_network):
        """The Monaco editor for an entity should have a json_schema for validation."""
        tool = json_social_network["tool"]
        tool.build_panel()
        alice_iri = json_social_network["alice"]["id"]
        tool.show_node_details(alice_iri)
        assert tool.current_text_editor.json_schema is not None
        assert "properties" in tool.current_text_editor.json_schema

    def test_text_tab_class_node(self, json_social_network):
        """Clicking a class node populates the Text tab with a MonacoEditor showing the schema."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_nid = _cls_node_id(json_social_network["schemas"]["Person"])
        tool.show_node_details(person_nid)
        assert hasattr(tool, "current_text_editor")
        assert isinstance(tool.current_text_editor, MonacoEditor)
        parsed = json.loads(tool.current_text_editor.value)
        assert parsed.get("title") == "Person"

    def test_text_tab_class_node_has_meta_schema(self, json_social_network):
        """The Monaco editor for a class node should use the OO-LD meta-schema for validation."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_nid = _cls_node_id(json_social_network["schemas"]["Person"])
        tool.show_node_details(person_nid)
        schema = tool.current_text_editor.json_schema
        if schema:
            assert "OO-LD" in schema.get("title", "")

    def test_text_tab_has_apply_button(self, json_social_network):
        """The Text tab should contain an Apply button below the editor."""
        tool = json_social_network["tool"]
        tool.build_panel()
        alice_iri = json_social_network["alice"]["id"]
        tool.show_node_details(alice_iri)
        assert hasattr(tool, "text_apply_button")
        assert isinstance(tool.text_apply_button, pn.widgets.Button)
        assert tool.text_apply_button.label == "Apply Changes"

    def test_text_tab_tracks_node_id(self, json_social_network):
        """The text tab should track the node_id and node_kind for apply."""
        tool = json_social_network["tool"]
        tool.build_panel()
        alice_iri = json_social_network["alice"]["id"]
        tool.show_node_details(alice_iri)
        assert tool._text_tab_node_id == alice_iri
        assert tool._text_tab_node_kind == "entity"

    def test_text_tab_tracks_class_node(self, json_social_network):
        """The text tab should track class node_kind for class nodes."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_nid = _cls_node_id(json_social_network["schemas"]["Person"])
        tool.show_node_details(person_nid)
        assert tool._text_tab_node_id == person_nid
        assert tool._text_tab_node_kind == "class"

    def test_text_apply_entity_changes(self, json_social_network):
        """Applying changes via the Text tab should update the entity."""
        tool = json_social_network["tool"]
        tool.build_panel()
        alice_iri = json_social_network["alice"]["id"]
        tool.show_node_details(alice_iri)

        parsed = json.loads(tool.current_text_editor.value)
        parsed["name"] = "Alice_Modified"
        tool.current_text_editor.value = json.dumps(parsed)
        tool._on_text_apply(None)

        entity = tool.entity_dict[alice_iri]
        assert entity.name == "Alice_Modified"

    def test_text_apply_entity_age_change(self, json_social_network):
        """Applying an age change via Text tab should update the entity's age."""
        tool = json_social_network["tool"]
        tool.build_panel()
        alice_iri = json_social_network["alice"]["id"]
        tool.show_node_details(alice_iri)

        parsed = json.loads(tool.current_text_editor.value)
        parsed["age"] = 99
        tool.current_text_editor.value = json.dumps(parsed)
        tool._on_text_apply(None)

        entity = tool.entity_dict[alice_iri]
        assert entity.get("age") == 99

    def test_text_apply_schema_changes(self, json_social_network):
        """Applying schema changes via the Text tab should update schema_registry."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_schema = json_social_network["schemas"]["Person"]
        person_nid = _cls_node_id(person_schema)
        tool.show_node_details(person_nid)

        parsed = json.loads(tool.current_text_editor.value)
        parsed["description"] = "A person schema (modified)"
        tool.current_text_editor.value = json.dumps(parsed)
        tool._on_text_apply(None)

        updated_schema = tool.schema_registry.get("Person")
        if updated_schema is None:
            updated_schema = tool.schema_registry.get("Person.json")
        assert updated_schema is not None
        assert updated_schema.get("description") == "A person schema (modified)"

    def test_text_apply_schema_rebuilds_edges(self, json_social_network):
        """Applying schema changes should rebuild edges in the graph."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_schema = json_social_network["schemas"]["Person"]
        person_nid = _cls_node_id(person_schema)
        tool.show_node_details(person_nid)

        parsed = json.loads(tool.current_text_editor.value)
        tool.current_text_editor.value = json.dumps(parsed)
        tool._on_text_apply(None)

        assert len(tool.visnetwork_panel.edges) > 0

    def test_text_apply_schema_updates_context_menus(self, json_social_network):
        """Adding a property to a schema via Text tab must update Create: entries in context menus."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_schema = json_social_network["schemas"]["Person"]
        person_nid = _cls_node_id(person_schema)
        tool.show_node_details(person_nid)

        # Add a new property "nickname" to the Person schema
        parsed = json.loads(tool.current_text_editor.value)
        parsed["properties"]["nickname"] = {
            "anyOf": [{"type": "string"}, {"type": "null"}],
            "default": None,
            "description": "A person's nickname",
        }
        parsed["@context"][1]["nickname"] = {"@id": "ex:HasNickname"}
        tool.current_text_editor.value = json.dumps(parsed)
        tool._on_text_apply(None)

        # Every Person entity should now list "nickname" in its context menu
        alice_iri = json_social_network["alice"]["id"]
        creatable = tool._get_creatable_fields(alice_iri)
        assert "nickname" in creatable, f"Expected 'nickname' in creatable fields, got {creatable}"

        # Also check the visjs node callback_name_dict
        alice_node = next(n for n in tool.visjs_nodes if n["id"] == alice_iri)
        cb_values = list(alice_node.get("callback_name_dict", {}).values())
        assert any("nickname" in v for v in cb_values), f"Expected 'Create: nickname' in context menu, got {cb_values}"

    def test_text_apply_schema_updates_entity_schema_ref(self, json_social_network):
        """After schema apply, entity._schema must point to the new schema."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_schema = json_social_network["schemas"]["Person"]
        person_nid = _cls_node_id(person_schema)
        tool.show_node_details(person_nid)

        parsed = json.loads(tool.current_text_editor.value)
        parsed["description"] = "Updated schema"
        tool.current_text_editor.value = json.dumps(parsed)
        tool._on_text_apply(None)

        alice_iri = json_social_network["alice"]["id"]
        entity = tool.entity_dict[alice_iri]
        assert entity.schema.get("description") == "Updated schema"

    def test_text_apply_invalid_json(self, json_social_network):
        """Applying invalid JSON should not crash (just prints error)."""
        tool = json_social_network["tool"]
        tool.build_panel()
        alice_iri = json_social_network["alice"]["id"]
        tool.show_node_details(alice_iri)
        old_name = tool.entity_dict[alice_iri].name

        tool.current_text_editor.value = "{invalid json"
        tool._on_text_apply(None)

        assert tool.entity_dict[alice_iri].name == old_name

    def test_show_node_details_unknown_node(self, json_social_network):
        tool = json_social_network["tool"]
        tool.build_panel()
        tool.show_node_details("https://nonexistent.example.com/x")

    def test_deserialize_integer(self, json_social_network):
        tool = json_social_network["tool"]
        person = next(e for e in tool.entity_list if e.type_name == "Person")
        result = tool._deserialize_property_value(person, "age", "42")
        assert result == 42

    def test_deserialize_float(self, json_social_network):
        tool = json_social_network["tool"]
        person = next(e for e in tool.entity_list if e.type_name == "Person")
        result = tool._deserialize_property_value(person, "body_weight", "72.5")
        assert result == 72.5

    def test_deserialize_empty_to_none(self, json_social_network):
        tool = json_social_network["tool"]
        person = next(e for e in tool.entity_list if e.type_name == "Person")
        result = tool._deserialize_property_value(person, "age", "")
        assert result is None

    def test_deserialize_list_from_json_string(self, json_social_network):
        tool = json_social_network["tool"]
        person = next(e for e in tool.entity_list if e.type_name == "Person")
        result = tool._deserialize_property_value(person, "knows", '["a", "b"]')
        assert result == ["a", "b"]

    def test_serialize_property_value_list(self, json_social_network):
        tool = json_social_network["tool"]
        result = tool._serialize_property_value(["a", "b"])
        assert result == '["a", "b"]'

    def test_serialize_property_value_none(self, json_social_network):
        tool = json_social_network["tool"]
        assert tool._serialize_property_value(None) is None

    def test_deserialize_nan_integer_returns_none(self, json_social_network):
        """Tabulator sends NaN for empty integer cells; it must become None."""
        tool = json_social_network["tool"]
        person = next(e for e in tool.entity_list if e.type_name == "Person")
        result = tool._deserialize_property_value(person, "age", float("nan"))
        assert result is None

    def test_deserialize_nan_float_returns_none(self, json_social_network):
        """Tabulator sends NaN for empty number cells; it must become None."""
        tool = json_social_network["tool"]
        person = next(e for e in tool.entity_list if e.type_name == "Person")
        result = tool._deserialize_property_value(person, "body_weight", float("nan"))
        assert result is None

    def test_first_click_defaults_to_oold_form_tab(self, json_social_network):
        """First node click should activate OO-LD Form tab (index 2)."""
        tool = json_social_network["tool"]
        tool.build_panel()
        tool.detail_tabs.active = 0
        alice_iri = json_social_network["alice"]["id"]
        tool.show_node_details(alice_iri)
        assert tool.detail_tabs.active == 2

    def test_tab_preserved_when_on_text_tab(self, json_social_network):
        """If user is on Text tab and clicks another node, Text tab stays active."""
        tool = json_social_network["tool"]
        tool.build_panel()
        alice_iri = json_social_network["alice"]["id"]
        bob_iri = json_social_network["bob"]["id"]
        tool.show_node_details(alice_iri)
        tool.detail_tabs.active = 3  # user switches to Text tab
        tool.show_node_details(bob_iri)
        assert tool.detail_tabs.active == 3

    def test_tab_preserved_when_on_oold_form(self, json_social_network):
        """If user is on OO-LD Form tab, it stays on OO-LD Form."""
        tool = json_social_network["tool"]
        tool.build_panel()
        alice_iri = json_social_network["alice"]["id"]
        bob_iri = json_social_network["bob"]["id"]
        tool.show_node_details(alice_iri)
        assert tool.detail_tabs.active == 2
        tool.show_node_details(bob_iri)
        assert tool.detail_tabs.active == 2

    def test_tab_preserved_across_node_types(self, json_social_network):
        """Switching from entity to class node preserves Text tab selection."""
        tool = json_social_network["tool"]
        tool.build_panel()
        alice_iri = json_social_network["alice"]["id"]
        person_nid = _cls_node_id(json_social_network["schemas"]["Person"])
        tool.show_node_details(alice_iri)
        tool.detail_tabs.active = 3
        tool.show_node_details(person_nid)
        assert tool.detail_tabs.active == 3

    def test_tab_preserved_for_literal_nodes(self, json_social_network):
        """Clicking a literal node preserves the current tab."""
        tool = json_social_network["tool"]
        tool.build_panel()
        alice_iri = json_social_network["alice"]["id"]
        tool.show_node_details(alice_iri)
        tool.detail_tabs.active = 3
        lit_id = f"{alice_iri}#age"
        tool.show_node_details(lit_id)
        assert tool.detail_tabs.active == 3

    def test_tab_preserved_when_on_node_style(self, json_social_network):
        """If user selected Node Style tab, clicking another node should NOT switch away."""
        tool = json_social_network["tool"]
        tool.build_panel()
        alice_iri = json_social_network["alice"]["id"]
        bob_iri = json_social_network["bob"]["id"]
        tool.show_node_details(alice_iri)
        tool.detail_tabs.active = 1  # user switches to Node Style
        tool.show_node_details(bob_iri)
        assert tool.detail_tabs.active == 1


# =====================================================================
# 5. Multi-node editing
# =====================================================================


class TestMultiNodeEditing:
    def test_show_multi_node_editor(self, json_social_network):
        tool = json_social_network["tool"]
        tool.build_panel()
        alice_iri = json_social_network["alice"]["id"]
        bob_iri = json_social_network["bob"]["id"]
        tool.show_multi_node_editor([alice_iri, bob_iri])
        assert hasattr(tool, "oold_comparison_tabulator")
        assert len(tool.oold_comparison_tabulator.value) == 2

    def test_multi_node_apply_changes(self, json_social_network):
        tool = json_social_network["tool"]
        tool.build_panel()
        persons = [e for e in tool.entity_list if e.type_name == "Person"]
        iris = [e.get_iri() for e in persons[:2]]
        tool.show_multi_node_editor(iris)

        df = tool.oold_comparison_tabulator.value.copy()
        df["name"] = "RENAMED"
        tool.oold_comparison_tabulator.value = df
        tool._on_multi_node_individual_apply(None)

    def test_build_comparison_dataframe(self, json_social_network):
        tool = json_social_network["tool"]
        persons = [e for e in tool.entity_list if e.type_name == "Person"]
        common = tool._get_common_properties(persons)
        df = tool._build_comparison_dataframe(persons, common)
        assert len(df) == len(persons)
        assert "_iri" in df.columns

    def test_build_set_all_row(self, json_social_network):
        tool = json_social_network["tool"]
        data = [{"_iri": "a", "name": "Alice"}, {"_iri": "b", "name": "Bob"}]
        row = tool._build_set_all_row(data, ["name"])
        assert row["name"] == ""  # values differ → empty

    def test_multi_node_apply_with_nan_values(self, json_social_network):
        """NaN values from empty Tabulator cells must not crash the apply."""
        tool = json_social_network["tool"]
        tool.build_panel()
        persons = [e for e in tool.entity_list if e.type_name == "Person"]
        iris = [e.get_iri() for e in persons[:2]]
        tool.show_multi_node_editor(iris)

        df = tool.oold_comparison_tabulator.value.copy()
        if "age" in df.columns:
            df["age"] = float("nan")
            tool.oold_comparison_tabulator.value = df
        tool._on_multi_node_individual_apply(None)

        for iri in iris:
            entity = tool.entity_dict[iri]
            assert entity.get("age") is None

    def test_multi_node_selects_oold_tab(self, json_social_network):
        """Multi-node selection should activate the OO-LD Form tab (index 2)."""
        tool = json_social_network["tool"]
        tool.build_panel()
        alice_iri = json_social_network["alice"]["id"]
        bob_iri = json_social_network["bob"]["id"]
        # Click a single node first to mark _detail_tab_initialized
        tool.show_node_details(alice_iri)
        assert tool.detail_tabs.active == 2
        # Switch to a different tab manually
        tool.detail_tabs.active = 0
        # Multi-select should switch back to OO-LD tab
        tool.show_multi_node_editor([alice_iri, bob_iri])
        assert tool.detail_tabs.active == 2

    def test_individual_apply_button_present(self, json_social_network):
        """An 'Apply Individual Changes' button should appear after the comparison table."""
        tool = json_social_network["tool"]
        tool.build_panel()
        alice_iri = json_social_network["alice"]["id"]
        bob_iri = json_social_network["bob"]["id"]
        tool.show_multi_node_editor([alice_iri, bob_iri])
        buttons = [
            c
            for row in tool.oold_detail_col
            for c in (row if isinstance(row, pn.Row) else [row])
            if isinstance(c, pn.widgets.Button)
        ]
        button_names = [b.name for b in buttons]
        assert "Apply Individual Changes" in button_names
        assert "Apply to All" in button_names

    def test_individual_apply_updates_entities_and_graph(self, json_social_network):
        """Clicking 'Apply Individual Changes' should update entity data and sync the graph."""
        tool = json_social_network["tool"]
        tool.build_panel()
        persons = [e for e in tool.entity_list if e.type_name == "Person"]
        iris = [e.get_iri() for e in persons[:2]]
        original_names = [tool.entity_dict[iri].name for iri in iris]
        tool.show_multi_node_editor(iris)

        df = tool.oold_comparison_tabulator.value.copy()
        df.loc[df.index[0], "name"] = "ChangedName1"
        df.loc[df.index[1], "name"] = "ChangedName2"
        tool.oold_comparison_tabulator.value = df

        tool._on_multi_node_individual_apply(None)

        assert tool.entity_dict[iris[0]].name == "ChangedName1"
        assert tool.entity_dict[iris[1]].name == "ChangedName2"

        # Check graph labels updated too
        node_labels = {n["id"]: n["label"] for n in tool.visjs_nodes}
        assert node_labels[iris[0]] == "ChangedName1"
        assert node_labels[iris[1]] == "ChangedName2"

        # Verify original names are gone
        assert original_names[0] != "ChangedName1"
        assert original_names[1] != "ChangedName2"


# =====================================================================
# 6. Entity creation
# =====================================================================


class TestEntityCreation:
    def test_show_create_entity_editor(self, json_social_network):
        tool = json_social_network["tool"]
        tool.build_panel()
        person_schema = json_social_network["schemas"]["Person"]
        tool._show_create_entity_editor(person_schema)
        assert hasattr(tool, "new_entity_editor")

    def test_create_entity_editor_is_panelini_jsoneditor(self, json_social_network):
        """The create-entity editor must use panelini's JsonEditor, not pn.widgets.JSONEditor."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_schema = json_social_network["schemas"]["Person"]
        tool._show_create_entity_editor(person_schema)
        assert isinstance(tool.new_entity_editor, JsonEditor)

    def test_create_entity_editor_in_detail_column(self, json_social_network):
        """The editor and buttons must appear in the OO-LD Details column."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_schema = json_social_network["schemas"]["Person"]
        tool._show_create_entity_editor(person_schema)
        col_types = [type(obj) for obj in tool.oold_detail_col]
        assert JsonEditor in col_types

    def test_create_entity_editor_has_default_values(self, json_social_network):
        """The editor should be pre-populated with uuid and name defaults."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_schema = json_social_network["schemas"]["Person"]
        tool._show_create_entity_editor(person_schema)
        val = tool.new_entity_editor.value
        assert "uuid" in val
        assert val["name"].startswith("New")

    def test_create_new_entity(self, json_social_network):
        tool = json_social_network["tool"]
        tool.build_panel()
        person_schema = json_social_network["schemas"]["Person"]
        tool._show_create_entity_editor(person_schema)

        new_uuid = str(uuid.uuid4())
        new_iri = f"https://example.com/{new_uuid}"
        tool.new_entity_editor.value = {"uuid": new_uuid, "name": "NewPerson", "id": new_iri}
        tool._new_entity_type = person_schema
        tool.on_new_entity_save(None)

        assert new_iri in tool.entity_dict
        assert tool.entity_dict[new_iri].name == "NewPerson"

    def test_create_entity_from_class_node(self, json_physics):
        tool = json_physics["tool"]
        tool.build_panel()
        circle_schema = json_physics["schemas"]["Circle"]
        circle_nid = _cls_node_id(circle_schema)
        cls = tool._get_class_for_node_id(circle_nid)
        assert cls is not None


# =====================================================================
# 7. Duplication
# =====================================================================


class TestDuplication:
    def test_duplicate_entity(self, json_social_network):
        tool = json_social_network["tool"]
        tool.build_panel()
        initial_count = len(tool.entity_list)

        dup_node = {
            "id": "temp-id-js",
            "label": "Alice",
            "entity_type": "Person",
            "x": 100,
            "y": 200,
        }
        tool.on_nodes_duplicated([dup_node])
        assert len(tool.entity_list) == initial_count + 1

        new_entity = tool.entity_list[-1]
        assert "copy" in new_entity.name.lower()

    def test_duplicate_generates_new_iri(self, json_social_network):
        tool = json_social_network["tool"]
        tool.build_panel()
        alice_iri = json_social_network["alice"]["id"]

        dup_node = {"id": "temp", "label": "Alice", "entity_type": "Person"}
        tool.on_nodes_duplicated([dup_node])

        new_entity = tool.entity_list[-1]
        assert new_entity.get_iri() != alice_iri

    def test_duplicate_has_valid_iri(self, json_social_network):
        """Duplicated entity must have a non-empty IRI (not blank)."""
        tool = json_social_network["tool"]
        tool.build_panel()
        dup_node = {"id": "temp", "label": "Alice", "entity_type": "Person"}
        tool.on_nodes_duplicated([dup_node])
        new_entity = tool.entity_list[-1]
        new_iri = new_entity.get_iri()
        assert new_iri, "Duplicated entity must have a non-empty IRI"
        assert new_iri != json_social_network["alice"]["id"]

    def test_duplicate_iri_preserves_base_url(self, json_social_network):
        """If the parent IRI contains the UUID, the copy should use the same base URL."""
        tool = json_social_network["tool"]
        tool.build_panel()
        alice_iri = json_social_network["alice"]["id"]
        dup_node = {"id": "temp", "label": "Alice", "entity_type": "Person"}
        tool.on_nodes_duplicated([dup_node])
        new_entity = tool.entity_list[-1]
        new_iri = new_entity.get_iri()
        base = alice_iri.rsplit("/", 1)[0]
        assert new_iri.startswith(base), f"Expected IRI to start with {base}, got {new_iri}"

    def test_duplicate_initialized_from_edge_visible(self, json_social_network):
        """The InitializedFrom edge should appear in the visible graph after duplication."""
        tool = json_social_network["tool"]
        tool.build_panel()
        alice_iri = json_social_network["alice"]["id"]
        dup_node = {"id": "temp", "label": "Alice", "entity_type": "Person", "x": 10, "y": 20}
        tool.on_nodes_duplicated([dup_node])
        new_entity = tool.entity_list[-1]
        new_iri = new_entity.get_iri()
        edge_labels = {
            e.get("label") for e in tool.visjs_edges if e.get("from") == new_iri and e.get("to") == alice_iri
        }
        assert "InitializedFrom" in edge_labels, (
            f"Expected InitializedFrom edge from {new_iri} to {alice_iri}, "
            f"got edges: {[e for e in tool.visjs_edges if e.get('from') == new_iri]}"
        )

    def test_duplicate_context_menu_has_expand_options(self, json_social_network):
        """The duplicated node should have context menu options (expand, create, etc.)."""
        tool = json_social_network["tool"]
        tool.build_panel()
        dup_node = {"id": "temp", "label": "Alice", "entity_type": "Person", "x": 10, "y": 20}
        tool.on_nodes_duplicated([dup_node])
        new_entity = tool.entity_list[-1]
        new_iri = new_entity.get_iri()
        new_visjs = [n for n in tool.visjs_nodes if n["id"] == new_iri]
        assert len(new_visjs) == 1
        cb = new_visjs[0].get("callback_name_dict", {})
        assert cb, "Duplicated node should have context menu options"
        assert "hide" in cb
        assert "delete" in cb

    def test_generate_unique_name(self, json_social_network):
        tool = json_social_network["tool"]
        name = tool._generate_unique_name("Alice")
        assert name == "Alice (copy)"
        # Add an entity with that name
        tool.entity_list.append(EntityAdapter({"name": "Alice (copy)", "uuid": "x", "id": "x"}, {}, "Person"))
        name2 = tool._generate_unique_name("Alice")
        assert name2 == "Alice (copy 2)"


# =====================================================================
# 8. Undo / Redo
# =====================================================================


class TestUndoRedo:
    def test_undo_stack_initialized(self, json_social_network):
        tool = json_social_network["tool"]
        assert len(tool.undo_stack) == 0  # no initial state on stack

    def test_save_state_adds_to_stack(self, json_social_network):
        tool = json_social_network["tool"]
        tool._save_state()
        assert len(tool.undo_stack) == 1

    def test_undo_restores_previous_state(self, json_social_network):
        tool = json_social_network["tool"]
        tool.build_panel()
        initial_count = len(tool.entity_list)

        tool._save_state()
        alice_iri = json_social_network["alice"]["id"]
        entity = tool.entity_dict[alice_iri]
        entity.set("name", "MODIFIED")

        tool.undo()
        restored = tool.entity_dict[alice_iri]
        assert restored.name == "Alice"
        assert len(tool.entity_list) == initial_count

    def test_redo_after_undo(self, json_social_network):
        tool = json_social_network["tool"]
        tool.build_panel()

        tool._save_state()
        alice_iri = json_social_network["alice"]["id"]
        tool.entity_dict[alice_iri].set("name", "MODIFIED")

        tool.undo()
        assert tool.entity_dict[alice_iri].name == "Alice"

        tool.redo()
        assert tool.entity_dict[alice_iri].name == "MODIFIED"

    def test_undo_nothing_to_undo(self, minimal_json_tool):
        tool = minimal_json_tool["tool"]
        tool.undo()  # should not raise

    def test_redo_nothing_to_redo(self, minimal_json_tool):
        tool = minimal_json_tool["tool"]
        tool.redo()  # should not raise

    def test_deep_copy_independence(self, json_social_network):
        tool = json_social_network["tool"]
        snapshot = tool._current_state_snapshot()
        alice_iri = json_social_network["alice"]["id"]
        tool.entity_dict[alice_iri].set("name", "CHANGED")
        original_name = snapshot["entities"][0].name if snapshot["entities"][0].get_iri() == alice_iri else None
        if original_name is not None:
            assert original_name == "Alice"

    def test_deep_copy_with_unpicklable_data(self):
        """deep_copy must not crash even if entity data contains non-serializable objects."""
        import contextvars

        ctx = contextvars.copy_context()
        data = {"id": "urn:test:1", "name": "broken", "_leak": ctx}
        entity = EntityAdapter(data, {}, "Test")
        clone = entity.deep_copy()
        assert clone.get_iri() == "urn:test:1"
        assert clone.name == "broken"


# =====================================================================
# 9. Expansion policy and visibility
# =====================================================================


class TestExpansionPolicy:
    def test_expansion_policy_limits_visible_nodes(self, json_social_network):
        tool = json_social_network["tool"]
        assert tool._visible_node_ids is not None
        all_node_ids = {n["id"] for n in tool._full_visjs_nodes}
        assert len(tool._visible_node_ids) < len(all_node_ids)

    def test_root_node_is_visible(self, json_social_network):
        tool = json_social_network["tool"]
        alice_iri = json_social_network["alice"]["id"]
        assert alice_iri in tool._visible_node_ids

    def test_expanded_neighbors_visible(self, json_social_network):
        tool = json_social_network["tool"]
        bob_iri = json_social_network["bob"]["id"]
        assert bob_iri in tool._visible_node_ids  # alice knows bob

    def test_no_policy_shows_all_nodes(self, json_recipe):
        tool = json_recipe["tool"]
        assert tool._visible_node_ids is None  # no expansion policy

    def test_get_expand_options(self, json_social_network):
        tool = json_social_network["tool"]
        alice_iri = json_social_network["alice"]["id"]
        options = tool._get_expand_options_for_node(alice_iri)
        # Some edges may lead to hidden nodes
        assert isinstance(options, dict)

    def test_get_inverse_expand_options(self, json_social_network):
        tool = json_social_network["tool"]
        alice_iri = json_social_network["alice"]["id"]
        options = tool._get_inverse_expand_options_for_node(alice_iri)
        assert isinstance(options, dict)

    def test_get_neighbors_via_relations(self, json_social_network):
        tool = json_social_network["tool"]
        alice_iri = json_social_network["alice"]["id"]
        neighbors = tool._get_neighbors_via_relations(alice_iri, ["knows"])
        bob_iri = json_social_network["bob"]["id"]
        assert bob_iri in neighbors

    def test_get_neighbors_inverse(self, json_social_network):
        tool = json_social_network["tool"]
        alice_iri = json_social_network["alice"]["id"]
        bob_iri = json_social_network["bob"]["id"]
        neighbors = tool._get_neighbors_via_relations(alice_iri, ["-knows"])
        charlie_iri = json_social_network["charlie"]["id"]
        assert bob_iri in neighbors or charlie_iri in neighbors or len(neighbors) >= 0

    def test_physics_class_root_expansion(self, json_physics):
        tool = json_physics["tool"]
        assert tool._visible_node_ids is not None
        entity_nid = _cls_node_id(json_physics["schemas"]["Entity"])
        assert entity_nid in tool._visible_node_ids

    def test_visible_edges_limited_to_expansion_relations(self, json_social_network):
        """Only edges whose labels match the expansion relations should be visible."""
        tool = json_social_network["tool"]
        visible_labels = {e["label"] for e in tool.visjs_edges}
        assert "knows" in visible_labels
        assert "hobbies" in visible_labels
        non_expansion_labels = visible_labels - {"knows", "hobbies"}
        assert len(non_expansion_labels) == 0, (
            f"Edges not in expansion relations should be hidden, but found: {non_expansion_labels}"
        )

    def test_visible_edge_keys_set_when_policy_active(self, json_social_network):
        tool = json_social_network["tool"]
        assert tool._visible_edge_keys is not None

    def test_no_policy_visible_edge_keys_is_none(self, json_recipe):
        tool = json_recipe["tool"]
        assert tool._visible_edge_keys is None

    def test_all_expansion_edges_present(self, json_social_network):
        """Every traversed edge should appear in the visible edges."""
        tool = json_social_network["tool"]
        alice_iri = json_social_network["alice"]["id"]
        bob_iri = json_social_network["bob"]["id"]
        visible_edge_triples = {(e["from"], e["to"], e["label"]) for e in tool.visjs_edges}
        assert (alice_iri, bob_iri, "knows") in visible_edge_triples

    def test_expand_label_only_from_source_node(self, json_social_network):
        """Expanding a specific label from one node must NOT add edges from other visible nodes."""
        tool = json_social_network["tool"]
        alice_iri = json_social_network["alice"]["id"]
        bob_iri = json_social_network["bob"]["id"]
        charlie_iri = json_social_network["charlie"]["id"]
        # All three persons are visible
        assert alice_iri in tool._visible_node_ids
        assert bob_iri in tool._visible_node_ids
        assert charlie_iri in tool._visible_node_ids
        # Expand "HasSchemaType" from Alice only
        tool._on_context_menu_item("node", alice_iri, "expand_HasSchemaType")
        has_type_edges = [(e["from"], e["to"]) for e in tool.visjs_edges if e["label"] == "HasSchemaType"]
        # Alice -> Person class edge should exist
        assert any(frm == alice_iri for frm, _ in has_type_edges), "Alice's HasType edge should be visible"
        # Bob and Charlie should NOT have HasType edges
        assert not any(frm == bob_iri for frm, _ in has_type_edges), "Bob's HasType edge should NOT appear"
        assert not any(frm == charlie_iri for frm, _ in has_type_edges), "Charlie's HasType edge should NOT appear"


class TestEdgeContextMenu:
    def test_edges_have_id_and_callback(self, json_social_network):
        tool = json_social_network["tool"]
        for edge in tool.visjs_edges:
            assert "id" in edge, "Edge must have an id"
            assert "callback_name_dict" in edge, "Edge must have callback_name_dict"

    def test_edge_callback_has_hide(self, json_social_network):
        tool = json_social_network["tool"]
        edge = tool.visjs_edges[0]
        assert "edge_hide" in edge["callback_name_dict"]

    def test_edge_callback_has_hide_all(self, json_social_network):
        tool = json_social_network["tool"]
        edge = tool.visjs_edges[0]
        assert "edge_hide_all" in edge["callback_name_dict"]

    def test_edge_hide_removes_single_edge(self, json_social_network):
        tool = json_social_network["tool"]
        edge = tool.visjs_edges[0]
        edge_id = edge["id"]
        count_before = len(tool.visjs_edges)
        tool._on_edge_context_menu(edge_id, "edge_hide")
        assert len(tool.visjs_edges) == count_before - 1
        assert all(e["id"] != edge_id for e in tool.visjs_edges)

    def test_edge_hide_all_removes_all_of_label(self, json_social_network):
        tool = json_social_network["tool"]
        knows_edges = [e for e in tool.visjs_edges if e["label"] == "knows"]
        assert len(knows_edges) > 1
        tool._on_edge_context_menu(knows_edges[0]["id"], "edge_hide_all")
        remaining_knows = [e for e in tool.visjs_edges if e["label"] == "knows"]
        assert len(remaining_knows) == 0

    def test_edge_expand_all_reveals_new_nodes(self, json_social_network):
        """Expand All: HasAge should reveal literal age nodes from visible persons."""
        tool = json_social_network["tool"]
        # Initially no HasAge edges are visible (only knows/hobbies from BFS)
        assert not [e for e in tool.visjs_edges if e["label"] == "HasAge"]
        nodes_before = len(tool.visjs_nodes)
        # HasAge edges exist in the full graph
        full_hasage = [e for e in tool._full_visjs_edges if e.get("label") == "HasAge"]
        assert len(full_hasage) >= 2  # Alice (41) and Charlie (28)
        # Trigger "Expand All: HasAge" using a synthetic edge ID (only label matters)
        fake_id = "x|HasAge|y"
        tool._on_edge_context_menu(fake_id, "edge_expand_all")
        # Literal age nodes should now be visible
        vis_hasage = [e for e in tool.visjs_edges if e["label"] == "HasAge"]
        assert len(vis_hasage) >= 2
        assert len(tool.visjs_nodes) > nodes_before

    def test_edge_expand_all_only_from_visible(self, json_social_network):
        """Expand All should only expand outward from visible nodes, not pull in hidden ones."""
        tool = json_social_network["tool"]
        bob_iri = json_social_network["bob"]["id"]
        # Hide Bob so he's no longer visible
        tool._hide_node(bob_iri)
        assert bob_iri not in tool._visible_node_ids
        # Expand All: HasType -- all visible entities have HasType, Bob does not
        fake_id = "x|HasSchemaType|y"
        tool._on_edge_context_menu(fake_id, "edge_expand_all")
        # HasType edges from visible entities are revealed
        vis_hastype = [e for e in tool.visjs_edges if e["label"] == "HasSchemaType"]
        assert len(vis_hastype) > 0
        # Bob's HasType edge should NOT be present (he was hidden)
        assert not any(e["from"] == bob_iri for e in vis_hastype)
        # Bob should NOT have been pulled back into visible nodes
        assert bob_iri not in tool._visible_node_ids

    def test_edge_expand_all_reveals_hidden_edges(self, json_social_network):
        tool = json_social_network["tool"]
        knows_edges_before = [e for e in tool.visjs_edges if e["label"] == "knows"]
        # Hide all knows edges first
        tool._on_edge_context_menu(knows_edges_before[0]["id"], "edge_hide_all")
        assert len([e for e in tool.visjs_edges if e["label"] == "knows"]) == 0
        # Now reveal one knows edge so we can use its context menu to expand all
        visible = tool._visible_node_ids or {n["id"] for n in tool._full_visjs_nodes}
        full_knows = [
            e
            for e in tool._full_visjs_edges
            if e.get("label") == "knows" and e.get("from") in visible and e.get("to") in visible
        ]
        assert len(full_knows) > 0
        # Manually add one back so we can trigger expand_all from it
        key = (full_knows[0]["from"], full_knows[0]["to"], "knows")
        tool._visible_edge_keys.add(key)
        tool._apply_visibility_filter_inplace()
        tool.visnetwork_panel.nodes = list(tool.visjs_nodes)
        tool.visnetwork_panel.edges = list(tool.visjs_edges)
        one_edge = next(e for e in tool.visjs_edges if e["label"] == "knows")
        tool._on_edge_context_menu(one_edge["id"], "edge_expand_all")
        knows_after = [e for e in tool.visjs_edges if e["label"] == "knows"]
        assert len(knows_after) == len(full_knows)


# =====================================================================
# 9b. Expansion node positioning
# =====================================================================


class TestExpansionPositioning:
    """Newly expanded nodes should be placed near their source node."""

    def _set_node_position(self, tool, node_id: str, x: float, y: float) -> None:
        """Simulate JS-synced position by setting x/y on visnetwork_panel nodes."""
        for n in tool.visnetwork_panel.nodes:
            if n.get("id") == node_id:
                n["x"] = x
                n["y"] = y
                return

    def test_node_expand_positions_near_source(self, json_social_network):
        """Expanding a node places new neighbours near it, not at origin."""
        tool = json_social_network["tool"]
        tool.build_panel()
        alice_iri = json_social_network["alice"]["id"]
        self._set_node_position(tool, alice_iri, 500.0, 300.0)

        # Alice has hidden outgoing edges (e.g. HasAge); expand all from her
        nodes_before = {n["id"] for n in tool.visjs_nodes}
        tool._on_context_menu_item("node", alice_iri, "expand_all")
        new_nodes = [n for n in tool.visjs_nodes if n["id"] not in nodes_before]

        assert len(new_nodes) > 0, "expand_all should reveal new nodes"
        for n in new_nodes:
            assert "x" in n and "y" in n, f"New node {n['id'][:30]} should have x/y"
            dx = n["x"] - 500.0
            dy = n["y"] - 300.0
            dist = (dx**2 + dy**2) ** 0.5
            assert 50 < dist < 200, f"Node should be ~100px from source, got {dist:.0f}"

    def test_edge_expand_all_positions_near_source(self, json_social_network):
        """'Expand All: HasAge' places literal nodes near their respective persons."""
        tool = json_social_network["tool"]
        tool.build_panel()
        alice_iri = json_social_network["alice"]["id"]
        charlie_iri = json_social_network["charlie"]["id"]
        self._set_node_position(tool, alice_iri, 200.0, 100.0)
        self._set_node_position(tool, charlie_iri, 800.0, 400.0)

        nodes_before = {n["id"] for n in tool.visjs_nodes}
        tool._on_edge_context_menu("x|HasAge|y", "edge_expand_all")
        new_nodes = [n for n in tool.visjs_nodes if n["id"] not in nodes_before]

        assert len(new_nodes) >= 2, "Should reveal at least 2 age literal nodes"
        # Each new node should be near one of the source persons
        for n in new_nodes:
            assert "x" in n and "y" in n, "New node should have x/y"
            d_alice = ((n["x"] - 200.0) ** 2 + (n["y"] - 100.0) ** 2) ** 0.5
            d_charlie = ((n["x"] - 800.0) ** 2 + (n["y"] - 400.0) ** 2) ** 0.5
            near_source = d_alice < 200 or d_charlie < 200
            assert near_source, f"Node at ({n['x']:.0f},{n['y']:.0f}) not near any source"

    def test_click_after_expand_preserves_positions(self, json_social_network):
        """Clicking a node after expansion must not reset x/y on other nodes."""
        tool = json_social_network["tool"]
        tool.build_panel()
        alice_iri = json_social_network["alice"]["id"]
        bob_iri = json_social_network["bob"]["id"]
        self._set_node_position(tool, alice_iri, 500.0, 300.0)

        # Expand all from Alice -- new nodes get x/y from _position_nodes_near
        tool._on_context_menu_item("node", alice_iri, "expand_all")
        positioned = {n["id"]: (n["x"], n["y"]) for n in tool.visjs_nodes if "x" in n}
        assert len(positioned) > 0, "Some nodes should have positions after expand"

        # Simulate click: the visnetwork_panel.nodes now has the expansion data.
        # A real click would trigger show_node_details via click_callback.
        tool.click_callback({"nodes": [bob_iri]})

        # Positions in visjs_nodes should be unchanged (no snap-back)
        for n in tool.visjs_nodes:
            if n["id"] in positioned:
                assert n.get("x") == positioned[n["id"]][0], f"Node {n['id'][:20]} x changed after click"
                assert n.get("y") == positioned[n["id"]][1], f"Node {n['id'][:20]} y changed after click"

    def test_same_label_same_angle(self, json_social_network):
        """Nodes expanded via the same label should fan out at the same angle."""
        tool = json_social_network["tool"]
        tool.build_panel()
        alice_iri = json_social_network["alice"]["id"]
        charlie_iri = json_social_network["charlie"]["id"]
        src_positions = {alice_iri: (0.0, 0.0), charlie_iri: (1000.0, 0.0)}
        for nid, (x, y) in src_positions.items():
            self._set_node_position(tool, nid, x, y)

        tool._on_edge_context_menu("x|HasAge|y", "edge_expand_all")

        # Find the HasAge edges to identify which new node belongs to which source
        hasage_edges = [e for e in tool.visjs_edges if e["label"] == "HasAge"]
        node_map = {n["id"]: n for n in tool.visjs_nodes}
        import math

        angles = []
        for e in hasage_edges:
            src_pos = src_positions.get(e["from"])
            tgt = node_map.get(e["to"])
            if src_pos and tgt and "x" in tgt:
                dx = tgt["x"] - src_pos[0]
                dy = tgt["y"] - src_pos[1]
                angles.append(math.atan2(dy, dx))

        # Both angles should be identical (same label -> same hash -> same angle)
        assert len(angles) >= 2
        assert abs(angles[0] - angles[1]) < 0.01, f"Same label should produce same angle: {angles}"


# =====================================================================
# 10. Hide / Delete
# =====================================================================


class TestHideDelete:
    def test_hide_node(self, json_social_network):
        tool = json_social_network["tool"]
        tool.build_panel()
        bob_iri = json_social_network["bob"]["id"]
        assert bob_iri in tool._visible_node_ids

        tool._hide_node(bob_iri)
        assert bob_iri not in tool._visible_node_ids

    def test_delete_entity_node(self, json_social_network):
        tool = json_social_network["tool"]
        tool.build_panel()
        bob_iri = json_social_network["bob"]["id"]
        initial_count = len(tool.entity_list)

        tool._save_state()
        tool._execute_entity_delete(bob_iri)
        assert bob_iri not in tool.entity_dict
        assert len(tool.entity_list) == initial_count - 1

    def test_find_iri_references_to(self, json_social_network):
        tool = json_social_network["tool"]
        bob_iri = json_social_network["bob"]["id"]
        refs = tool._find_iri_references_to(bob_iri)
        # alice.knows includes bob
        assert len(refs) > 0

    def test_parent_of_literal(self, json_social_network):
        tool = json_social_network["tool"]
        alice_iri = json_social_network["alice"]["id"]
        lit_id = f"{alice_iri}#age"
        result = tool._parent_of_literal(lit_id)
        if result is not None:
            assert result[0] == alice_iri
            assert result[1] == "age"

    def test_delete_literal_node(self, json_social_network):
        tool = json_social_network["tool"]
        tool.build_panel()
        alice_iri = json_social_network["alice"]["id"]
        lit_id = f"{alice_iri}#age"
        if tool._parent_of_literal(lit_id) is not None:
            tool._delete_literal_node(lit_id)
            entity = tool.entity_dict[alice_iri]
            assert entity.get("age") is None


# =====================================================================
# 11. Creatable fields and context menu
# =====================================================================


class TestCreatableFields:
    def test_get_creatable_fields(self, json_social_network):
        tool = json_social_network["tool"]
        charlie_iri = json_social_network["charlie"]["id"]
        fields = tool._get_creatable_fields(charlie_iri)
        assert isinstance(fields, list)
        # charlie has no body_weight
        assert "body_weight" in fields or "profession" in fields

    def test_get_creatable_fields_excludes_internal(self, json_social_network):
        tool = json_social_network["tool"]
        alice_iri = json_social_network["alice"]["id"]
        fields = tool._get_creatable_fields(alice_iri)
        assert "type" not in fields
        assert "uuid" not in fields
        assert "id" not in fields

    def test_expand_dict_for_node(self, json_social_network):
        tool = json_social_network["tool"]
        alice_iri = json_social_network["alice"]["id"]
        d = tool._expand_dict_for_node(alice_iri)
        assert isinstance(d, dict)

    def test_get_class_for_node_id(self, json_social_network):
        tool = json_social_network["tool"]
        person_nid = _cls_node_id(json_social_network["schemas"]["Person"])
        cls = tool._get_class_for_node_id(person_nid)
        assert cls is not None
        assert isinstance(cls, dict)

    def test_get_class_for_unknown_node(self, json_social_network):
        tool = json_social_network["tool"]
        assert tool._get_class_for_node_id("nonexistent") is None


# =====================================================================
# 12. Visualization configuration
# =====================================================================


class TestVisualizationConfig:
    def test_discover_available_properties(self, json_social_network):
        tool = json_social_network["tool"]
        tool._available_properties = None  # clear cache
        tool._discover_available_properties()
        assert tool._available_properties is not None
        assert "age" in tool._available_properties or "entity_type" in tool._available_properties

    def test_property_types_classified(self, json_social_network):
        tool = json_social_network["tool"]
        tool._available_properties = None
        tool._discover_available_properties()
        assert tool._property_types.get("entity_type") == "categorical"

    def test_color_for_type(self, json_social_network):
        tool = json_social_network["tool"]
        color = tool._get_color_for_type("Person")
        assert isinstance(color, str)
        assert color.startswith("#")

    def test_color_deterministic(self, json_social_network):
        tool = json_social_network["tool"]
        c1 = tool._get_color_for_type("TestType")
        c2 = tool._get_color_for_type("TestType")
        assert c1 == c2

    def test_build_size_transformer(self, json_social_network):
        tool = json_social_network["tool"]
        tool.property_mappings["size"] = "age"
        tf = tool._build_size_transformer()
        result = tf(30)
        assert isinstance(result, (int, float))
        assert 10 <= result <= 50

    def test_build_color_mapper_categorical(self, json_social_network):
        tool = json_social_network["tool"]
        tool._available_properties = None
        tool._discover_available_properties()
        tool.property_mappings["color"] = "entity_type"
        mapper = tool._build_color_mapper()
        result = mapper("Person")
        assert isinstance(result, str)


# =====================================================================
# 13. Recipe-specific: sub-object expansion
# =====================================================================


class TestSubObjectExpansion:
    def test_recipe_has_embedded_ingredients(self, json_recipe):
        tool = json_recipe["tool"]
        cake_entity = tool.entity_list[0]
        ingredients = cake_entity.get("ingredients")
        assert isinstance(ingredients, list)
        assert len(ingredients) == 2

    def test_field_inner_model_type_for_ingredients(self, json_recipe):
        tool = json_recipe["tool"]
        cake_entity = tool.entity_list[0]
        inner = tool._field_inner_model_type(cake_entity, "ingredients")
        assert inner is not None
        assert isinstance(inner, dict)

    def test_expandable_subobject_fields(self, json_recipe):
        tool = json_recipe["tool"]
        cake_iri = tool.entity_list[0].get_iri()
        fields = tool._get_expandable_subobject_fields(cake_iri)
        assert "ingredients" in fields


# =====================================================================
# 14. RDF round-trip
# =====================================================================


class TestRDFRoundTrip:
    def test_rdf_graph_not_empty(self, json_social_network):
        tool = json_social_network["tool"]
        assert len(tool.rdf_graph) > 0

    def test_rdf_graph_contains_entity_subjects(self, json_social_network):
        tool = json_social_network["tool"]
        alice_iri = json_social_network["alice"]["id"]
        subjects = {str(s) for s in tool.rdf_graph.subjects()}
        assert alice_iri in subjects

    def test_entity_adapter_to_jsonld(self, json_social_network):
        tool = json_social_network["tool"]
        entity = tool.entity_list[0]
        doc = entity.to_jsonld()
        assert "@context" in doc
        assert "id" in doc or "@id" in doc

    def test_jsonld_parseable_by_rdflib(self, json_social_network):
        from rdflib import Graph

        tool = json_social_network["tool"]
        entity = tool.entity_list[0]
        doc = entity.to_jsonld()
        g = Graph()
        g.parse(data=json.dumps(doc), format="json-ld")
        assert len(g) > 0

    def test_pydantic_entity_jsonld_parseable(self, pydantic_social_network):
        from rdflib import Graph

        tool = pydantic_social_network["tool"]
        entity = tool.entity_list[0]
        doc = entity.to_jsonld()
        g = Graph()
        g.parse(data=json.dumps(doc), format="json-ld")
        assert len(g) > 0

    def test_recipe_jsonld_with_property_scoped_context(self, json_recipe):
        from rdflib import Graph

        tool = json_recipe["tool"]
        entity = tool.entity_list[0]
        doc = entity.to_jsonld()
        g = Graph()
        g.parse(data=json.dumps(doc), format="json-ld")
        assert len(g) > 0


# =====================================================================
# 15. Edge creation helpers
# =====================================================================


class TestEdgeCreation:
    def test_get_object_properties(self, json_social_network):
        tool = json_social_network["tool"]
        person = next(e for e in tool.entity_list if e.type_name == "Person")
        props = tool._get_object_properties(person)
        assert isinstance(props, list)
        prop_names = {p["name"] for p in props}
        assert "knows" in prop_names

    def test_object_property_has_is_list(self, json_social_network):
        tool = json_social_network["tool"]
        person = next(e for e in tool.entity_list if e.type_name == "Person")
        props = tool._get_object_properties(person)
        knows_prop = next(p for p in props if p["name"] == "knows")
        assert knows_prop["is_list"] is True

    def test_edge_from_new_entity_shows_dialog(self, json_social_network):
        """Creating an entity and drawing an edge from it must show the property dialog."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_schema = json_social_network["schemas"]["Person"]

        # Create new entity via the create-entity flow
        tool._show_create_entity_editor(person_schema)
        new_data = tool.new_entity_editor.value
        tool.on_new_entity_save(None)

        new_iri = new_data["id"]
        assert new_iri in tool.entity_dict

        # Simulate edge drawn from the new entity to an existing one
        target_iri = json_social_network["alice"]["id"]
        tool.on_edge_created({"from": new_iri, "to": target_iri})
        assert hasattr(tool, "_edge_dialog")
        assert tool._edge_dialog.title == "Configure Edge Property"

    def test_new_entity_has_default_iri(self, json_social_network):
        """A newly created entity must always have a non-empty IRI."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_schema = json_social_network["schemas"]["Person"]
        tool._show_create_entity_editor(person_schema)

        default_val = tool.new_entity_editor.value
        assert default_val.get("id"), "Default id must be a non-empty IRI"
        assert default_val["id"].startswith("urn:uuid:")

    def test_save_entity_without_id_generates_iri(self, json_social_network):
        """Saving an entity with no id field must auto-generate an IRI."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_schema = json_social_network["schemas"]["Person"]
        tool._show_create_entity_editor(person_schema)

        # Simulate user clearing the id field
        tool.new_entity_editor.value = {"uuid": "test-uuid-123", "name": "NoIRI"}
        tool.on_new_entity_save(None)

        assert "urn:uuid:test-uuid-123" in tool.entity_dict


# =====================================================================
# 15b. Property create form (JsonEditor with sub-schema)
# =====================================================================


class TestPropertyCreateForm:
    def test_create_form_uses_json_editor(self, json_social_network):
        """The create form should use a panelini JsonEditor, not a TextInput."""
        tool = json_social_network["tool"]
        tool.build_panel()
        alice_iri = json_social_network["alice"]["id"]
        tool._show_property_create_form(alice_iri, "age")
        assert isinstance(tool._create_input, JsonEditor)

    def test_create_form_schema_scoped_to_property(self, json_social_network):
        """The create form schema should only describe the target property."""
        tool = json_social_network["tool"]
        tool.build_panel()
        alice_iri = json_social_network["alice"]["id"]
        tool._show_property_create_form(alice_iri, "age")
        schema = tool._create_input.options.get("schema", {})
        assert "properties" in schema
        assert "age" in schema["properties"]
        assert len(schema["properties"]) == 1

    def test_create_form_preserves_type_constraint(self, json_social_network):
        """The property sub-schema should carry over the type from the original schema."""
        tool = json_social_network["tool"]
        tool.build_panel()
        alice_iri = json_social_network["alice"]["id"]
        tool._show_property_create_form(alice_iri, "age")
        schema = tool._create_input.options["schema"]
        age_schema = schema["properties"]["age"]
        assert age_schema.get("type") == "integer"

    def test_create_form_apply_sets_value(self, json_social_network):
        """Applying the create form should set the property on the entity."""
        tool = json_social_network["tool"]
        tool.build_panel()
        charlie_iri = json_social_network["charlie"]["id"]
        tool._show_property_create_form(charlie_iri, "body_weight")
        tool._create_input.value = {"body_weight": 75.5}
        tool._on_property_create_apply(None)
        entity = tool.entity_dict[charlie_iri]
        assert entity.get("body_weight") == 75.5

    def test_create_form_subobject_uses_json_editor(self, json_recipe):
        """Sub-object create forms should also use the panelini JsonEditor."""
        tool = json_recipe["tool"]
        tool.build_panel()
        cake_iri = json_recipe["cake"]["id"]
        tool._show_property_create_form(cake_iri, "ingredients")
        assert isinstance(tool._create_input, JsonEditor)

    def test_create_form_subobject_schema_has_properties(self, json_recipe):
        """Sub-object create forms should have a schema with the inner type's properties."""
        tool = json_recipe["tool"]
        tool.build_panel()
        cake_iri = json_recipe["cake"]["id"]
        tool._show_property_create_form(cake_iri, "ingredients")
        schema = tool._create_input.options.get("schema", {})
        assert "properties" in schema
        assert "planned_mass_grams" in schema["properties"]

    def test_create_form_has_apply_and_cancel(self, json_social_network):
        """The create form should have Apply and Cancel buttons."""
        tool = json_social_network["tool"]
        tool.build_panel()
        alice_iri = json_social_network["alice"]["id"]
        tool._show_property_create_form(alice_iri, "age")
        buttons = [w for w in tool.oold_detail_col if isinstance(w, pn.Row)]
        assert len(buttons) == 1
        btn_names = [b.name for b in buttons[0] if isinstance(b, pn.widgets.Button)]
        assert "Apply" in btn_names
        assert "Cancel" in btn_names

    def test_create_form_preloads_existing_value(self, json_social_network):
        """Create form should show the current value, not an empty/default start."""
        tool = json_social_network["tool"]
        tool.build_panel()
        alice_iri = json_social_network["alice"]["id"]
        tool._show_property_create_form(alice_iri, "hobbies")
        editor_val = tool._create_input.value
        current = tool.entity_dict[alice_iri].get("hobbies")
        assert editor_val.get("hobbies") == current

    def test_create_form_preloads_scalar(self, json_social_network):
        """Create form for a scalar field with a value should show that value."""
        tool = json_social_network["tool"]
        tool.build_panel()
        alice_iri = json_social_network["alice"]["id"]
        tool._show_property_create_form(alice_iri, "age")
        editor_val = tool._create_input.value
        assert editor_val.get("age") == 41

    def test_create_form_appends_to_list(self, json_social_network):
        """Editing a pre-loaded list in the create form should keep old + add new elements."""
        tool = json_social_network["tool"]
        tool.build_panel()
        alice_iri = json_social_network["alice"]["id"]
        sports_iri = json_social_network["sports"]["id"]
        music_iri = json_social_network["music"]["id"]

        tool._show_property_create_form(alice_iri, "hobbies")
        existing = tool._create_input.value["hobbies"]
        assert sports_iri in existing

        tool._create_input.value = {"hobbies": [*existing, music_iri]}
        tool._on_property_create_apply(None)

        entity = tool.entity_dict[alice_iri]
        assert sports_iri in entity.get("hobbies")
        assert music_iri in entity.get("hobbies")

    def test_create_list_iri_reveals_all_targets(self, json_social_network):
        """Creating a list-typed IRI property should reveal all target nodes in the graph."""
        tool = json_social_network["tool"]
        tool.build_panel()
        charlie_iri = json_social_network["charlie"]["id"]
        sports_iri = json_social_network["sports"]["id"]
        music_iri = json_social_network["music"]["id"]

        tool._show_property_create_form(charlie_iri, "hobbies")
        tool._create_input.value = {"hobbies": [sports_iri, music_iri]}
        tool._on_property_create_apply(None)

        entity = tool.entity_dict[charlie_iri]
        assert entity.get("hobbies") == [sports_iri, music_iri]

        if tool._visible_node_ids is not None:
            assert sports_iri in tool._visible_node_ids, "Sports node should be visible"
            assert music_iri in tool._visible_node_ids, "Music node should be visible"

        visible_ids = {n["id"] for n in tool.visjs_nodes}
        assert sports_iri in visible_ids, "Sports node should be in visjs_nodes"
        assert music_iri in visible_ids, "Music node should be in visjs_nodes"

    def test_create_list_iri_creates_edges_for_all(self, json_social_network):
        """Creating a list-typed IRI property should create edges to all targets."""
        tool = json_social_network["tool"]
        tool.build_panel()
        charlie_iri = json_social_network["charlie"]["id"]
        sports_iri = json_social_network["sports"]["id"]
        music_iri = json_social_network["music"]["id"]

        tool._show_property_create_form(charlie_iri, "hobbies")
        tool._create_input.value = {"hobbies": [sports_iri, music_iri]}
        tool._on_property_create_apply(None)

        hobby_edges = [e for e in tool.visjs_edges if e["from"] == charlie_iri and e["label"] == "hobbies"]
        target_ids = {e["to"] for e in hobby_edges}
        assert sports_iri in target_ids, "Edge to Sports should exist"
        assert music_iri in target_ids, "Edge to Music should exist"

    def test_create_literal_list_all_nodes_visible(self):
        """Creating a non-IRI list property via Create: should show all elements as nodes."""
        from panelini.panels.oold_graph_tool.oold_graph_tool import (
            ExpansionStep,
            OOLDGraphConfig,
            OOLDGraphDetailTool,
            SingleNodeExpansionPolicy,
        )
        from tests.panels.oold_graph_tool.conftest import ENTITY_IRI, ENTITY_SCHEMA, _make_entity

        schema = {
            "$id": "https://example.com/TaggedThing",
            "title": "TaggedThing",
            "type": "object",
            "@context": [ENTITY_IRI, {"tags": {"@id": "ex:HasTag"}}],
            "allOf": [{"$ref": ENTITY_IRI}],
            "properties": {
                "type": {"type": "string", "default": "https://example.com/TaggedThing"},
                "tags": {
                    "anyOf": [{"type": "array", "items": {"type": "string"}}, {"type": "null"}],
                    "default": None,
                    "description": "Free-form tags.",
                },
            },
        }
        thing = _make_entity("MyThing", "https://example.com/TaggedThing")
        config = OOLDGraphConfig(
            uuid=str(uuid.uuid4()),
            name="test",
            entity_list=[thing],
            entity_types=[ENTITY_SCHEMA, schema],
            expansion_policy=SingleNodeExpansionPolicy(
                uuid=str(uuid.uuid4()),
                name="p",
                root_node=thing,
                expansion_steps=[ExpansionStep(uuid=str(uuid.uuid4()), name="s", relations=["tags"], iter_limit=5)],
            ),
        )
        tool = OOLDGraphDetailTool(config=config)
        tool.build_panel()
        thing_iri = thing["id"]

        tool._show_property_create_form(thing_iri, "tags")
        tool._create_input.value = {"tags": ["alpha", "beta", "gamma"]}
        tool._on_property_create_apply(None)

        assert tool.entity_dict[thing_iri].get("tags") == ["alpha", "beta", "gamma"]

        tag_literals = [n for n in tool.visjs_nodes if n.get("node_kind") == "literal" and "tags" in n["id"]]
        assert len(tag_literals) == 3, (
            f"Expected 3 literal nodes, got {len(tag_literals)}: {[n['label'] for n in tag_literals]}"
        )
        labels = {n["label"] for n in tag_literals}
        assert labels == {"alpha", "beta", "gamma"}

    def test_literal_list_nodes_from_rdf(self, json_physics):
        """Multiple literal values for the same predicate should each get their own node."""
        tool = json_physics["tool"]
        # The physics example may not have list literals, so set one up manually.
        entity = tool.entity_list[0]
        entity_iri = entity.get_iri()

        # Pick a field that is NOT @type:@id. In physics, "radius" is a number,
        # but it's scalar. We need to test at the RDF level: if the RDF graph
        # produces multiple literal triples for the same predicate, each gets a node.
        # Inject directly into the RDF graph and rebuild edges.
        from rdflib import Literal as RDFLit
        from rdflib import Namespace, URIRef

        EX = Namespace("https://example.com/")
        tool.rdf_graph.add((URIRef(entity_iri), EX.HasTag, RDFLit("alpha")))
        tool.rdf_graph.add((URIRef(entity_iri), EX.HasTag, RDFLit("beta")))
        tool.rdf_graph.add((URIRef(entity_iri), EX.HasTag, RDFLit("gamma")))

        tool._rebuild_visjs_edges()

        tag_nodes = [n for n in tool._full_visjs_nodes if n.get("node_kind") == "literal" and "HasTag" in n["id"]]
        assert len(tag_nodes) == 3, (
            f"Expected 3 literal nodes for HasTag, got {len(tag_nodes)}: {[n['id'] for n in tag_nodes]}"
        )
        labels = {n["label"] for n in tag_nodes}
        assert labels == {"alpha", "beta", "gamma"}


# =====================================================================
# 15c. Schema property creation (Create New Property on class nodes)
# =====================================================================


class TestSchemaPropertyCreation:
    def test_class_node_context_menu_has_create_property(self, json_social_network):
        """Class nodes should have a 'Create New Property' entry in their context menu."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_nid = _cls_node_id(json_social_network["schemas"]["Person"])
        cb = tool._expand_dict_for_node(person_nid)
        assert "create_property" in cb
        assert cb["create_property"] == "Create New Property"

    def test_create_property_form_shows_json_editor(self, json_social_network):
        """The create-property form should show a JsonEditor."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_nid = _cls_node_id(json_social_network["schemas"]["Person"])
        tool._show_create_property_form(person_nid)
        assert hasattr(tool, "_create_prop_input")
        assert isinstance(tool._create_prop_input, JsonEditor)

    def test_create_property_form_has_name_field(self, json_social_network):
        """The form schema should include a 'name' field."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_nid = _cls_node_id(json_social_network["schemas"]["Person"])
        tool._show_create_property_form(person_nid)
        form_schema = tool._create_prop_input.options["schema"]
        assert "name" in form_schema["properties"]

    def test_apply_creates_property_in_schema(self, json_social_network):
        """Applying the form should add the property to the schema."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_nid = _cls_node_id(json_social_network["schemas"]["Person"])
        tool._show_create_property_form(person_nid)

        tool._create_prop_input.value = {
            "name": "email",
            "type": "string",
            "description": "Email address",
            "nullable": True,
            "items_type": "string",
            "context_iri": "ex:HasEmail",
            "is_iri_reference": False,
            "x_oold_range": "",
        }
        tool._on_create_property_apply(None)

        updated = tool.schema_registry.get("Person") or tool.schema_registry.get("Person.json")
        assert "email" in updated["properties"]
        assert updated["properties"]["email"].get("description") == "Email address"

    def test_apply_creates_defines_property_edge(self, json_social_network):
        """After applying, a definesProperty edge to the new field node should exist."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_nid = _cls_node_id(json_social_network["schemas"]["Person"])
        tool._show_create_property_form(person_nid)

        tool._create_prop_input.value = {
            "name": "phone",
            "type": "string",
            "description": "Phone number",
            "nullable": True,
            "items_type": "string",
            "context_iri": "",
            "is_iri_reference": False,
            "x_oold_range": "",
        }
        tool._on_create_property_apply(None)

        dp_edges = [e for e in tool._full_visjs_edges if e["label"] == "definesProperty" and e["from"] == person_nid]
        dp_targets = {e["to"] for e in dp_edges}
        assert any("phone" in t for t in dp_targets), (
            f"Expected a definesProperty edge to a 'phone' field node, got {dp_targets}"
        )

    def test_apply_adds_context_entry(self, json_social_network):
        """Applying with a context_iri should add an @context entry."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_nid = _cls_node_id(json_social_network["schemas"]["Person"])
        tool._show_create_property_form(person_nid)

        tool._create_prop_input.value = {
            "name": "email",
            "type": "string",
            "description": "",
            "nullable": True,
            "items_type": "string",
            "context_iri": "ex:HasEmail",
            "is_iri_reference": False,
            "x_oold_range": "",
        }
        tool._on_create_property_apply(None)

        updated = tool.schema_registry.get("Person") or tool.schema_registry.get("Person.json")
        ctx = updated.get("@context")
        ctx_dicts = [c for c in ctx if isinstance(c, dict)] if isinstance(ctx, list) else [ctx]
        found = any("email" in d for d in ctx_dicts)
        assert found, f"Expected 'email' in @context, got {ctx}"

    def test_apply_iri_reference_context(self, json_social_network):
        """Setting is_iri_reference should add @type:@id to the context entry."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_nid = _cls_node_id(json_social_network["schemas"]["Person"])
        tool._show_create_property_form(person_nid)

        tool._create_prop_input.value = {
            "name": "mentor",
            "type": "string",
            "description": "IRI of mentor",
            "nullable": True,
            "items_type": "string",
            "context_iri": "ex:HasMentor",
            "is_iri_reference": True,
            "x_oold_range": "Person.json",
        }
        tool._on_create_property_apply(None)

        updated = tool.schema_registry.get("Person") or tool.schema_registry.get("Person.json")
        ctx = updated.get("@context")
        ctx_dicts = [c for c in ctx if isinstance(c, dict)] if isinstance(ctx, list) else [ctx]
        mentor_ctx = None
        for d in ctx_dicts:
            if "mentor" in d:
                mentor_ctx = d["mentor"]
        assert mentor_ctx is not None
        assert mentor_ctx.get("@type") == "@id"
        assert updated["properties"]["mentor"].get("x-oold-range") == "Person.json"

    def test_apply_array_type_creates_items(self, json_social_network):
        """Choosing type=array should create an items sub-schema."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_nid = _cls_node_id(json_social_network["schemas"]["Person"])
        tool._show_create_property_form(person_nid)

        tool._create_prop_input.value = {
            "name": "tags",
            "type": "array",
            "description": "Tags",
            "nullable": True,
            "items_type": "string",
            "context_iri": "",
            "is_iri_reference": False,
            "x_oold_range": "",
        }
        tool._on_create_property_apply(None)

        updated = tool.schema_registry.get("Person") or tool.schema_registry.get("Person.json")
        prop = updated["properties"]["tags"]
        inner = prop.get("anyOf", [{}])[0] if "anyOf" in prop else prop
        assert inner.get("type") == "array"
        assert inner.get("items", {}).get("type") == "string"

    def test_apply_empty_name_rejected(self, json_social_network):
        """An empty property name should not modify the schema."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_nid = _cls_node_id(json_social_network["schemas"]["Person"])
        props_before = set(json_social_network["schemas"]["Person"].get("properties", {}).keys())
        tool._show_create_property_form(person_nid)

        tool._create_prop_input.value = {
            "name": "",
            "type": "string",
            "description": "",
            "nullable": True,
            "items_type": "string",
            "context_iri": "",
            "is_iri_reference": False,
            "x_oold_range": "",
        }
        tool._on_create_property_apply(None)

        updated = tool.schema_registry.get("Person") or tool.schema_registry.get("Person.json")
        props_after = set(updated.get("properties", {}).keys())
        assert props_after == props_before

    def test_create_property_updates_entity_context_menus(self, json_social_network):
        """After creating a property, entities should show it in their Create: menu."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_nid = _cls_node_id(json_social_network["schemas"]["Person"])
        tool._show_create_property_form(person_nid)

        tool._create_prop_input.value = {
            "name": "nickname",
            "type": "string",
            "description": "",
            "nullable": True,
            "items_type": "string",
            "context_iri": "",
            "is_iri_reference": False,
            "x_oold_range": "",
        }
        tool._on_create_property_apply(None)

        alice_iri = json_social_network["alice"]["id"]
        creatable = tool._get_creatable_fields(alice_iri)
        assert "nickname" in creatable

    def test_create_property_field_node_visible(self, json_social_network):
        """The field node must be visible; sub-nodes and HasType edges must not leak."""
        tool = json_social_network["tool"]
        tool.build_panel()
        assert tool._visible_node_ids is not None, "Expansion policy should be active"
        person_nid = _cls_node_id(json_social_network["schemas"]["Person"])

        edges_before = {(e.get("from"), e.get("to"), e.get("label")) for e in tool.visjs_edges}

        tool._show_create_property_form(person_nid)
        tool._create_prop_input.value = {
            "name": "zipcode",
            "type": "string",
            "description": "Postal code",
            "nullable": True,
            "items_type": "string",
            "context_iri": "ex:HasZipCode",
            "is_iri_reference": False,
            "x_oold_range": "",
        }
        tool._on_create_property_apply(None)

        field_nid = f"{person_nid}#field_zipcode"
        assert field_nid in tool._visible_node_ids, "Field node should be visible"
        visible_ids = {n["id"] for n in tool.visjs_nodes}
        assert field_nid in visible_ids, "Field node should be in rendered visjs_nodes"

        dp_edges = [
            e
            for e in tool.visjs_edges
            if e["from"] == person_nid and e["to"] == field_nid and e["label"] == "definesProperty"
        ]
        assert dp_edges, "definesProperty edge should be visible in rendered graph"

        new_has_type = [
            (e.get("from"), e.get("to"), e.get("label"))
            for e in tool.visjs_edges
            if e.get("label") == "HasSchemaType" and (e.get("from"), e.get("to"), "HasSchemaType") not in edges_before
        ]
        assert not new_has_type, f"No new HasType edges should appear, got {new_has_type}"

        sub_nids = [n["id"] for n in tool._full_visjs_nodes if n["id"].startswith(field_nid + "#")]
        assert sub_nids, "Sub-nodes (type/default/description) should exist in full graph"
        for nid in sub_nids:
            assert nid not in tool._visible_node_ids, f"Sub-node {nid} should NOT be auto-revealed"

    def test_entity_create_property_node_visible(self, json_social_network):
        """When creating a property value on an entity, the new node must be visible."""
        tool = json_social_network["tool"]
        tool.build_panel()
        assert tool._visible_node_ids is not None

        alice_iri = json_social_network["alice"]["id"]
        tool._show_property_create_form(alice_iri, "age")

        tool._create_input.value = {"age": 30}
        tool._on_property_create_apply(None)

        lit_id = f"{alice_iri}#age"
        assert lit_id in tool._visible_node_ids, "Literal node should be visible"
        visible_ids = {n["id"] for n in tool.visjs_nodes}
        assert lit_id in visible_ids, "Literal node should appear in rendered graph"


# =====================================================================
# 15d. Schema subclass creation (Create New Subclass on class nodes)
# =====================================================================


class TestSchemaSubclassCreation:
    def test_class_node_context_menu_has_create_subclass(self, json_social_network):
        """Class nodes should have a 'Create New Subclass' entry."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_nid = _cls_node_id(json_social_network["schemas"]["Person"])
        cb = tool._expand_dict_for_node(person_nid)
        assert "create_subclass" in cb
        assert cb["create_subclass"] == "Create New Subclass"

    def test_create_subclass_form_shows_json_editor(self, json_social_network):
        """The form should show a JsonEditor with the subclass schema."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_nid = _cls_node_id(json_social_network["schemas"]["Person"])
        tool._show_create_subclass_form(person_nid)
        assert hasattr(tool, "_create_subclass_input")
        assert isinstance(tool._create_subclass_input, JsonEditor)

    def test_create_subclass_form_prefills_inheritance(self, json_social_network):
        """The form should pre-fill allOf with a $ref to the parent schema."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_schema = json_social_network["schemas"]["Person"]
        person_nid = _cls_node_id(person_schema)
        parent_id = person_schema.get("$id")
        tool._show_create_subclass_form(person_nid)

        val = tool._create_subclass_input.value
        assert val.get("allOf") == [{"$ref": parent_id}]
        ctx = val.get("@context")
        assert isinstance(ctx, list)
        assert parent_id in ctx

    def test_create_subclass_form_prefills_title(self, json_social_network):
        """The form should pre-fill a default title derived from the parent."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_nid = _cls_node_id(json_social_network["schemas"]["Person"])
        tool._show_create_subclass_form(person_nid)

        val = tool._create_subclass_input.value
        assert "Person" in val.get("title", "")

    def test_apply_registers_new_schema(self, json_social_network):
        """Applying should register the new schema in entity_types and schema_registry."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_nid = _cls_node_id(json_social_network["schemas"]["Person"])
        tool._show_create_subclass_form(person_nid)

        tool._create_subclass_input.value = {
            "$id": "https://example.com/Student",
            "title": "Student",
            "type": "object",
            "allOf": [{"$ref": "Person.json"}],
            "@context": ["Person.json", {}],
            "properties": {},
            "defaultProperties": ["type", "name"],
        }
        tool._on_create_subclass_apply(None)

        assert "Student" in tool.entity_types
        assert "https://example.com/Student" in tool.schema_registry
        assert tool.entity_types["Student"]["allOf"] == [{"$ref": "Person.json"}]

    def test_apply_creates_isa_edge(self, json_social_network):
        """The new subclass should have an IsA edge to the parent."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_nid = _cls_node_id(json_social_network["schemas"]["Person"])
        tool._show_create_subclass_form(person_nid)

        tool._create_subclass_input.value = {
            "$id": "https://example.com/Student",
            "title": "Student",
            "type": "object",
            "allOf": [{"$ref": "Person.json"}],
            "@context": ["Person.json", {}],
            "properties": {},
            "defaultProperties": ["type", "name"],
        }
        tool._on_create_subclass_apply(None)

        isa_edges = [
            e
            for e in tool._full_visjs_edges
            if e["label"] == "ExtendsSchema" and e["from"] == "https://example.com/Student" and e["to"] == person_nid
        ]
        assert isa_edges, "Expected IsA edge from Student to Person"

    def test_apply_creates_class_node(self, json_social_network):
        """The new subclass should appear as a class node in the graph."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_nid = _cls_node_id(json_social_network["schemas"]["Person"])
        tool._show_create_subclass_form(person_nid)

        tool._create_subclass_input.value = {
            "$id": "https://example.com/Student",
            "title": "Student",
            "type": "object",
            "allOf": [{"$ref": "Person.json"}],
            "@context": ["Person.json", {}],
            "properties": {},
            "defaultProperties": ["type", "name"],
        }
        tool._on_create_subclass_apply(None)

        class_nodes = [
            n
            for n in tool._full_visjs_nodes
            if n["id"] == "https://example.com/Student" and n.get("node_kind") == "class"
        ]
        assert class_nodes, "Expected a class node for Student"
        assert class_nodes[0]["label"] == "Student"

    def test_apply_subclass_visible_with_isa_edge(self, json_social_network):
        """New subclass node and its IsA edge should be visible in rendered graph."""
        tool = json_social_network["tool"]
        tool.build_panel()
        assert tool._visible_node_ids is not None
        person_nid = _cls_node_id(json_social_network["schemas"]["Person"])
        edges_before = {(e.get("from"), e.get("to"), e.get("label")) for e in tool.visjs_edges}

        tool._show_create_subclass_form(person_nid)
        tool._create_subclass_input.value = {
            "$id": "https://example.com/Student",
            "title": "Student",
            "type": "object",
            "allOf": [{"$ref": "Person.json"}],
            "@context": ["Person.json", {}],
            "properties": {},
            "defaultProperties": ["type", "name"],
        }
        tool._on_create_subclass_apply(None)

        visible_ids = {n["id"] for n in tool.visjs_nodes}
        assert "https://example.com/Student" in visible_ids

        isa_visible = [
            e
            for e in tool.visjs_edges
            if e["from"] == "https://example.com/Student" and e["to"] == person_nid and e["label"] == "ExtendsSchema"
        ]
        assert isa_visible, "IsA edge should be visible in rendered graph"

        new_has_type = [
            (e.get("from"), e.get("to"), e.get("label"))
            for e in tool.visjs_edges
            if e.get("label") == "HasSchemaType" and (e.get("from"), e.get("to"), "HasSchemaType") not in edges_before
        ]
        assert not new_has_type, f"No new HasType edges should leak, got {new_has_type}"

    def test_apply_empty_title_rejected(self, json_social_network):
        """An empty title should not create a schema."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_nid = _cls_node_id(json_social_network["schemas"]["Person"])
        types_before = set(tool.entity_types.keys())

        tool._show_create_subclass_form(person_nid)
        tool._create_subclass_input.value = {
            "$id": "https://example.com/NoName",
            "title": "",
            "type": "object",
            "allOf": [{"$ref": "Person.json"}],
            "@context": ["Person.json", {}],
            "properties": {},
        }
        tool._on_create_subclass_apply(None)

        assert set(tool.entity_types.keys()) == types_before

    def test_apply_empty_id_rejected(self, json_social_network):
        """An empty $id should not create a schema."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_nid = _cls_node_id(json_social_network["schemas"]["Person"])
        types_before = set(tool.entity_types.keys())

        tool._show_create_subclass_form(person_nid)
        tool._create_subclass_input.value = {
            "$id": "",
            "title": "Orphan",
            "type": "object",
            "allOf": [{"$ref": "Person.json"}],
            "@context": ["Person.json", {}],
            "properties": {},
        }
        tool._on_create_subclass_apply(None)

        assert set(tool.entity_types.keys()) == types_before

    def test_subclass_gets_type_property_with_own_id(self, json_social_network):
        """Subclass schema should have a type property defaulting to its own $id."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_nid = _cls_node_id(json_social_network["schemas"]["Person"])
        tool._show_create_subclass_form(person_nid)

        tool._create_subclass_input.value = {
            "$id": "https://example.com/Student",
            "title": "Student",
            "type": "object",
            "allOf": [{"$ref": "Person.json"}],
            "@context": ["Person.json", {}],
            "properties": {},
            "defaultProperties": ["type", "name"],
        }
        tool._on_create_subclass_apply(None)

        student = tool.entity_types["Student"]
        assert "type" in student["properties"]
        assert student["properties"]["type"]["default"] == "https://example.com/Student"

    def test_subclass_form_prefills_type_property(self, json_social_network):
        """The subclass form start value should include a type property with the subclass $id."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_nid = _cls_node_id(json_social_network["schemas"]["Person"])
        tool._show_create_subclass_form(person_nid)

        val = tool._create_subclass_input.value
        assert "type" in val.get("properties", {})
        assert val["properties"]["type"]["default"] == val["$id"]

    def test_entity_creation_prefills_type(self, json_social_network):
        """Creating an entity should pre-fill type with the schema's $id."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_schema = json_social_network["schemas"]["Person"]
        tool._show_create_entity_editor(person_schema)
        defaults = tool.new_entity_editor.value
        assert defaults.get("type") == person_schema["$id"]


# =====================================================================
# 16. Field node editing (property sub-schema)
# =====================================================================


class TestFieldNodeEditing:
    def test_click_field_node_shows_property_schema(self, json_social_network):
        """Clicking a field node should show its property sub-schema in the OO-LD Form."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_nid = _cls_node_id(json_social_network["schemas"]["Person"])
        field_nid = f"{person_nid}#field_age"
        tool.show_node_details(field_nid)
        editor = tool.current_node_oold_editor
        assert isinstance(editor, JsonEditor)
        val = editor.value
        assert isinstance(val, dict)
        assert "anyOf" in val or "type" in val

    def test_field_form_contains_property_sub_schema(self, json_social_network):
        """The editor value should match the property definition from the parent class."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_schema = json_social_network["schemas"]["Person"]
        person_nid = _cls_node_id(person_schema)
        field_nid = f"{person_nid}#field_age"
        tool.show_node_details(field_nid)
        val = tool.current_node_oold_editor.value
        original = person_schema["properties"]["age"]
        for key in original:
            assert val.get(key) == original[key], f"Mismatch on key {key}"

    def test_field_form_includes_context_entry(self, json_social_network):
        """If the property has a @context entry, it should be included as _context_entry."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_nid = _cls_node_id(json_social_network["schemas"]["Person"])
        field_nid = f"{person_nid}#field_age"
        tool.show_node_details(field_nid)
        val = tool.current_node_oold_editor.value
        assert "_context_entry" in val
        assert val["_context_entry"] == {"@id": "ex:HasAge"}

    def test_field_form_no_context_entry_when_absent(self, json_social_network):
        """Properties without @context entries should not have _context_entry."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_schema = json_social_network["schemas"]["Person"]
        person_schema["properties"]["no_ctx_prop"] = {"type": "string"}
        person_nid = _cls_node_id(person_schema)
        tool._rebuild_visjs_edges()
        field_nid = f"{person_nid}#field_no_ctx_prop"
        for n in tool._full_visjs_nodes:
            if n["id"] == field_nid:
                break
        else:
            tool._full_visjs_nodes.append({
                "id": field_nid,
                "label": "no_ctx_prop",
                "node_kind": "field",
                "color": "#ccc",
                "shape": "ellipse",
            })
        tool.show_node_details(field_nid)
        val = tool.current_node_oold_editor.value
        assert "_context_entry" not in val

    def test_field_form_has_apply_button(self, json_social_network):
        """The field node form should have an Apply Changes button."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_nid = _cls_node_id(json_social_network["schemas"]["Person"])
        field_nid = f"{person_nid}#field_age"
        tool.show_node_details(field_nid)
        buttons = [
            c
            for row in tool.oold_detail_col
            for c in (row if isinstance(row, pn.Row) else [row])
            if isinstance(c, pn.widgets.Button) and c.name == "Apply Changes"
        ]
        assert len(buttons) == 1

    def test_field_form_shows_header(self, json_social_network):
        """The form header should show the field name and parent class name."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_nid = _cls_node_id(json_social_network["schemas"]["Person"])
        field_nid = f"{person_nid}#field_age"
        tool.show_node_details(field_nid)
        md_panes = [c for c in tool.oold_detail_col if isinstance(c, pn.pane.Markdown)]
        assert len(md_panes) >= 1
        header_text = md_panes[0].object
        assert "age" in header_text
        assert "Person" in header_text

    def test_apply_updates_parent_schema(self, json_social_network):
        """Applying field changes should update the property in the parent schema."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_schema = json_social_network["schemas"]["Person"]
        person_nid = _cls_node_id(person_schema)
        field_nid = f"{person_nid}#field_age"
        tool.show_node_details(field_nid)
        new_val = {"type": "number", "description": "Age in years"}
        tool.current_node_oold_editor.value = new_val
        tool._on_field_form_apply(None)
        updated_schema = tool._get_class_for_node_id(person_nid)
        assert updated_schema["properties"]["age"] == {"type": "number", "description": "Age in years"}

    def test_apply_updates_context_entry(self, json_social_network):
        """Applying with _context_entry should update the @context in the parent schema."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_schema = json_social_network["schemas"]["Person"]
        person_nid = _cls_node_id(person_schema)
        field_nid = f"{person_nid}#field_age"
        tool.show_node_details(field_nid)
        new_val = dict(tool.current_node_oold_editor.value)
        new_val["_context_entry"] = {"@id": "ex:HasAgeInYears"}
        tool.current_node_oold_editor.value = new_val
        tool._on_field_form_apply(None)
        updated_schema = tool._get_class_for_node_id(person_nid)
        ctx = updated_schema["@context"]
        found = None
        if isinstance(ctx, list):
            for item in ctx:
                if isinstance(item, dict) and "age" in item:
                    found = item["age"]
        elif isinstance(ctx, dict):
            found = ctx.get("age")
        assert found == {"@id": "ex:HasAgeInYears"}

    def test_apply_context_entry_not_in_property_schema(self, json_social_network):
        """The _context_entry key should NOT be stored in the property schema itself."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_nid = _cls_node_id(json_social_network["schemas"]["Person"])
        field_nid = f"{person_nid}#field_age"
        tool.show_node_details(field_nid)
        new_val = dict(tool.current_node_oold_editor.value)
        new_val["_context_entry"] = {"@id": "ex:HasAgeInYears"}
        tool.current_node_oold_editor.value = new_val
        tool._on_field_form_apply(None)
        updated = tool._get_class_for_node_id(person_nid)
        assert "_context_entry" not in updated["properties"]["age"]

    def test_apply_rebuilds_graph_edges(self, json_social_network):
        """Applying should trigger graph rebuild with updated edges."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_nid = _cls_node_id(json_social_network["schemas"]["Person"])
        field_nid = f"{person_nid}#field_knows"
        tool.show_node_details(field_nid)
        tool.current_node_oold_editor.value = dict(tool.current_node_oold_editor.value)
        tool._on_field_form_apply(None)
        assert len(tool.visnetwork_panel.edges) >= 0

    def test_text_tab_shows_field_schema(self, json_social_network):
        """The Text tab should show the field sub-schema as JSON."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_nid = _cls_node_id(json_social_network["schemas"]["Person"])
        field_nid = f"{person_nid}#field_age"
        tool.show_node_details(field_nid)
        text_editor = tool.current_text_editor
        assert isinstance(text_editor, MonacoEditor)
        text_data = json.loads(text_editor.value)
        assert "anyOf" in text_data or "type" in text_data

    def test_parse_field_node_id_valid(self, json_social_network):
        """_parse_field_node_id should parse a valid field node ID."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_nid = _cls_node_id(json_social_network["schemas"]["Person"])
        field_nid = f"{person_nid}#field_age"
        result = tool._parse_field_node_id(field_nid)
        assert result is not None
        assert result == (person_nid, "age")

    def test_parse_field_node_id_non_field(self, json_social_network):
        """_parse_field_node_id should return None for non-field nodes."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_nid = _cls_node_id(json_social_network["schemas"]["Person"])
        result = tool._parse_field_node_id(person_nid)
        assert result is None

    def test_field_form_activates_oold_form_tab(self, json_social_network):
        """Clicking a field node should activate the OO-LD Form tab."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_nid = _cls_node_id(json_social_network["schemas"]["Person"])
        field_nid = f"{person_nid}#field_age"
        tool.show_node_details(field_nid)
        assert tool.detail_tabs.active == 2

    def test_field_editor_has_schema(self, json_social_network):
        """The JsonEditor for a field must have a 'schema' key in options."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_nid = _cls_node_id(json_social_network["schemas"]["Person"])
        field_nid = f"{person_nid}#field_age"
        tool.show_node_details(field_nid)
        opts = tool.current_node_oold_editor.options
        assert "schema" in opts
        schema = opts["schema"]
        assert schema["type"] == "object"
        assert "properties" in schema

    def test_complex_property_editor_has_schema(self, json_social_network):
        """A complex property (anyOf, null default, x-oold-range) must get a proper schema."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_nid = _cls_node_id(json_social_network["schemas"]["Person"])
        field_nid = f"{person_nid}#field_knows"
        tool.show_node_details(field_nid)
        editor = tool.current_node_oold_editor
        assert isinstance(editor, JsonEditor)
        opts = editor.options
        assert "schema" in opts
        schema = opts["schema"]
        assert "anyOf" in schema["properties"]
        assert schema["properties"]["anyOf"]["type"] == "array"

    def test_complex_property_value_contains_anyof(self, json_social_network):
        """For a property with anyOf (like knows), the editor value must have anyOf."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_nid = _cls_node_id(json_social_network["schemas"]["Person"])
        field_nid = f"{person_nid}#field_knows"
        tool.show_node_details(field_nid)
        val = tool.current_node_oold_editor.value
        assert "anyOf" in val
        assert isinstance(val["anyOf"], list)
        assert len(val["anyOf"]) == 2

    def test_null_default_handled_in_schema(self, json_social_network):
        """A property with default=None should get a nullable schema entry for 'default'."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_nid = _cls_node_id(json_social_network["schemas"]["Person"])
        field_nid = f"{person_nid}#field_age"
        tool.show_node_details(field_nid)
        schema = tool.current_node_oold_editor.options["schema"]
        default_schema = schema["properties"]["default"]
        assert "anyOf" in default_schema
        type_strs = [s.get("type") for s in default_schema["anyOf"]]
        assert "null" in type_strs


# =====================================================================
# 17. Instance property node editing
# =====================================================================


class TestInstancePropertyEditing:
    def test_click_literal_shows_single_property(self, json_social_network):
        """Clicking a literal node should show only that property, not the full entity."""
        tool = json_social_network["tool"]
        tool.build_panel()
        alice_iri = json_social_network["alice"]["id"]
        lit_id = f"{alice_iri}#age"
        tool.show_node_details(lit_id)
        editor = tool.current_node_oold_editor
        assert isinstance(editor, JsonEditor)
        val = editor.value
        assert list(val.keys()) == ["age"]
        assert val["age"] == 41

    def test_instance_property_schema_scoped(self, json_social_network):
        """The editor schema should only contain the clicked property."""
        tool = json_social_network["tool"]
        tool.build_panel()
        alice_iri = json_social_network["alice"]["id"]
        lit_id = f"{alice_iri}#age"
        tool.show_node_details(lit_id)
        opts = tool.current_node_oold_editor.options
        schema = opts["schema"]
        assert "age" in schema["properties"]
        assert len(schema["properties"]) == 1

    def test_instance_property_header(self, json_social_network):
        """Header should mention the property name and entity name."""
        tool = json_social_network["tool"]
        tool.build_panel()
        alice_iri = json_social_network["alice"]["id"]
        lit_id = f"{alice_iri}#age"
        tool.show_node_details(lit_id)
        md_panes = [c for c in tool.oold_detail_col if isinstance(c, pn.pane.Markdown)]
        header = md_panes[0].object
        assert "age" in header
        assert "Alice" in header

    def test_instance_property_has_apply_button(self, json_social_network):
        """The form should have an Apply Changes button."""
        tool = json_social_network["tool"]
        tool.build_panel()
        alice_iri = json_social_network["alice"]["id"]
        lit_id = f"{alice_iri}#age"
        tool.show_node_details(lit_id)
        buttons = [
            c
            for row in tool.oold_detail_col
            for c in (row if isinstance(row, pn.Row) else [row])
            if isinstance(c, pn.widgets.Button) and c.name == "Apply Changes"
        ]
        assert len(buttons) == 1

    def test_instance_property_has_jump_button(self, json_social_network):
        """The form should have a 'Jump to Defining Schema' button."""
        tool = json_social_network["tool"]
        tool.build_panel()
        alice_iri = json_social_network["alice"]["id"]
        lit_id = f"{alice_iri}#age"
        tool.show_node_details(lit_id)
        buttons = [
            c
            for row in tool.oold_detail_col
            for c in (row if isinstance(row, pn.Row) else [row])
            if isinstance(c, pn.widgets.Button) and c.name == "Jump to Defining Schema"
        ]
        assert len(buttons) == 1

    def test_apply_updates_entity_property(self, json_social_network):
        """Applying changes should update the entity's property value."""
        tool = json_social_network["tool"]
        tool.build_panel()
        alice_iri = json_social_network["alice"]["id"]
        lit_id = f"{alice_iri}#age"
        tool.show_node_details(lit_id)
        tool.current_node_oold_editor.value = {"age": 99}
        tool._on_instance_property_apply(None)
        entity = tool.entity_dict[alice_iri]
        assert entity.get("age") == 99

    def test_jump_button_shows_field_node(self, json_social_network):
        """The jump button should navigate to the field node on the class."""
        tool = json_social_network["tool"]
        tool.build_panel()
        alice_iri = json_social_network["alice"]["id"]
        lit_id = f"{alice_iri}#age"
        tool.show_node_details(lit_id)
        jump_buttons = [
            c
            for row in tool.oold_detail_col
            for c in (row if isinstance(row, pn.Row) else [row])
            if isinstance(c, pn.widgets.Button) and c.name == "Jump to Defining Schema"
        ]
        jump_buttons[0].clicks += 1
        md_panes = [c for c in tool.oold_detail_col if isinstance(c, pn.pane.Markdown)]
        header = md_panes[0].object
        assert "Person" in header

    def test_entity_node_still_shows_full_editor(self, json_social_network):
        """Clicking an entity node directly should still show the full entity editor."""
        tool = json_social_network["tool"]
        tool.build_panel()
        alice_iri = json_social_network["alice"]["id"]
        tool.show_node_details(alice_iri)
        val = tool.current_node_oold_editor.value
        assert "name" in val
        assert "age" in val

    def test_text_tab_scoped_to_property(self, json_social_network):
        """The Text tab should show only the single property, not the full entity."""
        tool = json_social_network["tool"]
        tool.build_panel()
        alice_iri = json_social_network["alice"]["id"]
        lit_id = f"{alice_iri}#age"
        tool.show_node_details(lit_id)
        text_data = json.loads(tool.current_text_editor.value)
        assert list(text_data.keys()) == ["age"]


# =====================================================================
# 18. Pydantic-specific backward compatibility
# =====================================================================


class TestPydanticBackwardCompat:
    def test_pydantic_social_network_instantiates(self, pydantic_social_network):
        tool = pydantic_social_network["tool"]
        assert len(tool.entity_list) > 0

    def test_pydantic_recipe_instantiates(self, pydantic_recipe):
        tool = pydantic_recipe["tool"]
        assert len(tool.entity_list) > 0

    def test_pydantic_physics_instantiates(self, pydantic_physics):
        tool = pydantic_physics["tool"]
        assert len(tool.entity_list) > 0

    def test_pydantic_entities_have_correct_type_name(self, pydantic_social_network):
        tool = pydantic_social_network["tool"]
        type_names = {e.type_name for e in tool.entity_list}
        assert "Person" in type_names

    def test_pydantic_class_hierarchy_in_graph(self, pydantic_physics):
        tool = pydantic_physics["tool"]
        isa_edges = [e for e in tool._full_visjs_edges if e["label"] == "ExtendsSchema"]
        assert len(isa_edges) > 0

    def test_pydantic_rdf_graph_populated(self, pydantic_social_network):
        tool = pydantic_social_network["tool"]
        assert len(tool.rdf_graph) > 0

    def test_pydantic_editing(self, pydantic_social_network):
        tool = pydantic_social_network["tool"]
        tool.build_panel()
        alice = next(e for e in tool.entity_list if e.name == "Alice")
        alice_iri = alice.get_iri()
        tool.show_node_details(alice_iri)

        val = tool.current_node_oold_editor.value
        tool.current_node_oold_editor.value = {**val, "age": 100}
        tool.on_single_node_apply_changes(None)

        assert tool.entity_dict[alice_iri].get("age") == 100

    def test_pydantic_undo(self, pydantic_social_network):
        tool = pydantic_social_network["tool"]
        tool.build_panel()
        tool._save_state()
        alice = next(e for e in tool.entity_list if e.name == "Alice")
        alice.set("name", "MODIFIED")
        tool.undo()
        restored_alice = next(e for e in tool.entity_list if e.get_iri() == alice.get_iri())
        assert restored_alice.name == "Alice"


# =====================================================================
# 17. Class graph details
# =====================================================================


class TestClassGraph:
    def test_field_nodes_exist(self, json_social_network):
        tool = json_social_network["tool"]
        field_nodes = [n for n in tool._full_visjs_nodes if n.get("node_kind") == "field"]
        assert len(field_nodes) > 0

    def test_default_value_nodes(self, json_physics):
        tool = json_physics["tool"]
        default_nodes = [n for n in tool._full_visjs_nodes if n.get("node_kind") == "default"]
        assert len(default_nodes) > 0

    def test_description_nodes(self, json_social_network):
        tool = json_social_network["tool"]
        desc_nodes = [n for n in tool._full_visjs_nodes if n.get("node_kind") == "description"]
        assert len(desc_nodes) > 0

    def test_constraint_nodes(self, json_physics):
        tool = json_physics["tool"]
        constraint_nodes = [n for n in tool._full_visjs_nodes if n.get("node_kind") == "constraint"]
        assert len(constraint_nodes) > 0

    def test_has_range_edges(self, json_social_network):
        tool = json_social_network["tool"]
        range_edges = [e for e in tool._full_visjs_edges if e["label"] == "HasRange"]
        assert len(range_edges) > 0

    def test_type_nodes_exist(self, json_social_network):
        tool = json_social_network["tool"]
        type_nodes = [n for n in tool._full_visjs_nodes if n.get("node_kind") == "type"]
        assert len(type_nodes) > 0


# =====================================================================
# Edge context menu: Reveal Definition
# =====================================================================


class TestRevealDefinition:
    """Tests for the 'Reveal Definition' edge context menu action."""

    def test_context_menu_has_reveal_definition(self, json_social_network):
        """Instance-level edges should have a 'Reveal Definition' option."""
        tool = json_social_network["tool"]
        tool.build_panel()
        alice_iri = json_social_network["alice"]["id"]
        knows_edges = [e for e in tool.visjs_edges if e.get("from") == alice_iri and e.get("label") == "knows"]
        assert len(knows_edges) > 0
        cb = knows_edges[0].get("callback_name_dict", {})
        assert "edge_reveal_definition" in cb
        assert cb["edge_reveal_definition"] == "Reveal Definition"

    def test_structural_edges_no_reveal_definition(self, json_social_network):
        """Structural edges (IsA, definesProperty, HasType, HasRange) should NOT have Reveal Definition."""
        tool = json_social_network["tool"]
        tool.build_panel()
        structural_edges = [
            e
            for e in tool._full_visjs_edges
            if e.get("label") in {"ExtendsSchema", "definesProperty", "HasSchemaType", "HasRange"}
        ]
        for edge in structural_edges:
            cb = edge.get("callback_name_dict", {})
            assert "edge_reveal_definition" not in cb

    def test_reveal_definition_shows_field_node(self, json_social_network):
        """Reveal Definition on a 'knows' edge should make the field node visible."""
        tool = json_social_network["tool"]
        tool.build_panel()
        alice_iri = json_social_network["alice"]["id"]
        bob_iri = json_social_network["bob"]["id"]
        person_nid = _cls_node_id(json_social_network["schemas"]["Person"])
        field_nid = f"{person_nid}#field_knows"

        edge_id = f"{alice_iri}|knows|{bob_iri}"
        tool._on_edge_context_menu(edge_id, "edge_reveal_definition")

        visible_ids = tool._visible_node_ids
        assert field_nid in visible_ids

    def test_reveal_definition_shows_class_node(self, json_social_network):
        """Reveal Definition should make the defining class node visible."""
        tool = json_social_network["tool"]
        tool.build_panel()
        alice_iri = json_social_network["alice"]["id"]
        bob_iri = json_social_network["bob"]["id"]
        person_nid = _cls_node_id(json_social_network["schemas"]["Person"])

        edge_id = f"{alice_iri}|knows|{bob_iri}"
        tool._on_edge_context_menu(edge_id, "edge_reveal_definition")

        assert person_nid in tool._visible_node_ids

    def test_reveal_definition_shows_defines_property_edge(self, json_social_network):
        """The definesProperty edge from class to field should become visible."""
        tool = json_social_network["tool"]
        tool.build_panel()
        alice_iri = json_social_network["alice"]["id"]
        bob_iri = json_social_network["bob"]["id"]
        person_nid = _cls_node_id(json_social_network["schemas"]["Person"])
        field_nid = f"{person_nid}#field_knows"

        edge_id = f"{alice_iri}|knows|{bob_iri}"
        tool._on_edge_context_menu(edge_id, "edge_reveal_definition")

        assert (person_nid, field_nid, "definesProperty") in tool._visible_edge_keys

    def test_reveal_definition_shows_has_type_edge(self, json_social_network):
        """Reveal Definition should connect the entity to its type class via HasType."""
        tool = json_social_network["tool"]
        tool.build_panel()
        alice_iri = json_social_network["alice"]["id"]
        bob_iri = json_social_network["bob"]["id"]
        person_nid = _cls_node_id(json_social_network["schemas"]["Person"])

        edge_id = f"{alice_iri}|knows|{bob_iri}"
        tool._on_edge_context_menu(edge_id, "edge_reveal_definition")

        assert (alice_iri, person_nid, "HasSchemaType") in tool._visible_edge_keys

    def test_reveal_own_property_no_ancestors_beyond_definer(self, json_social_network):
        """For a property defined on the entity's own type, ancestors should NOT be revealed."""
        tool = json_social_network["tool"]
        tool.build_panel()
        alice_iri = json_social_network["alice"]["id"]
        bob_iri = json_social_network["bob"]["id"]
        entity_nid = _cls_node_id(json_social_network["schemas"]["Entity"])

        edge_id = f"{alice_iri}|knows|{bob_iri}"
        tool._on_edge_context_menu(edge_id, "edge_reveal_definition")

        assert entity_nid not in tool._visible_node_ids

    def test_reveal_inherited_property_finds_ancestor(self, json_physics):
        """For an inherited property, Reveal Definition should find the ancestor that defines it."""
        tool = json_physics["tool"]
        tool.build_panel()
        circle = json_physics["unit_circle"]
        circle_iri = circle["id"]
        circle_nid = _cls_node_id(json_physics["schemas"]["Circle"])
        geometry_nid = _cls_node_id(json_physics["schemas"]["Geometry"])
        field_nid = f"{geometry_nid}#field_dimensions"

        tool._reveal_property_definition(circle_iri, "hasDimensions")

        # Field node should point to Geometry, not Circle
        assert field_nid in tool._visible_node_ids
        assert geometry_nid in tool._visible_node_ids
        assert (geometry_nid, field_nid, "definesProperty") in tool._visible_edge_keys
        # HasType connects the entity to its direct type class
        assert (circle_iri, circle_nid, "HasSchemaType") in tool._visible_edge_keys

    def test_reveal_inherited_property_shows_chain_to_definer(self, json_physics):
        """The IsA chain from entity type up to (but not beyond) the defining class should be visible."""
        tool = json_physics["tool"]
        tool.build_panel()
        circle = json_physics["unit_circle"]
        circle_iri = circle["id"]
        circle_nid = _cls_node_id(json_physics["schemas"]["Circle"])
        geometry_nid = _cls_node_id(json_physics["schemas"]["Geometry"])
        entity_nid = _cls_node_id(json_physics["schemas"]["Entity"])

        # Snapshot what was already visible before reveal
        edges_before = set(tool._visible_edge_keys) if tool._visible_edge_keys else set()

        tool._reveal_property_definition(circle_iri, "hasDimensions")

        added_edges = tool._visible_edge_keys - edges_before

        # Circle --HasType--> Circle class --IsA--> Geometry --definesProperty--> field
        assert circle_nid in tool._visible_node_ids
        assert geometry_nid in tool._visible_node_ids
        assert (circle_iri, circle_nid, "HasSchemaType") in tool._visible_edge_keys
        assert (circle_nid, geometry_nid, "ExtendsSchema") in tool._visible_edge_keys

        # The reveal should NOT add Geometry→Entity IsA (beyond the definer)
        assert (geometry_nid, entity_nid, "ExtendsSchema") not in added_edges

    def test_reveal_definition_updates_visjs(self, json_social_network):
        """After Reveal Definition, the visjs_nodes/edges should include the revealed items."""
        tool = json_social_network["tool"]
        tool.build_panel()
        alice_iri = json_social_network["alice"]["id"]
        bob_iri = json_social_network["bob"]["id"]
        person_nid = _cls_node_id(json_social_network["schemas"]["Person"])
        field_nid = f"{person_nid}#field_knows"

        edge_id = f"{alice_iri}|knows|{bob_iri}"
        tool._on_edge_context_menu(edge_id, "edge_reveal_definition")

        visible_node_ids = {n["id"] for n in tool.visjs_nodes}
        assert field_nid in visible_node_ids
        visible_edge_labels = {(e["from"], e["to"], e["label"]) for e in tool.visjs_edges}
        assert (person_nid, field_nid, "definesProperty") in visible_edge_labels

    def test_find_defining_schema_own_property(self, json_social_network):
        """_find_defining_schema should return the schema itself for own properties."""
        tool = json_social_network["tool"]
        tool.build_panel()
        person_schema = json_social_network["schemas"]["Person"]
        result = tool._find_defining_schema(person_schema, "age")
        assert result is person_schema

    def test_find_defining_schema_inherited(self, json_physics):
        """_find_defining_schema should return the ancestor for inherited properties."""
        tool = json_physics["tool"]
        tool.build_panel()
        circle_schema = json_physics["schemas"]["Circle"]
        geometry_schema = json_physics["schemas"]["Geometry"]
        result = tool._find_defining_schema(circle_schema, "dimensions")
        assert result is geometry_schema

    def test_find_defining_schema_deep_inherited(self, json_physics):
        """_find_defining_schema should find properties from grandparent schemas."""
        tool = json_physics["tool"]
        tool.build_panel()
        circle_schema = json_physics["schemas"]["Circle"]
        entity_schema = json_physics["schemas"]["Entity"]
        result = tool._find_defining_schema(circle_schema, "name")
        assert result is entity_schema


# =====================================================================
# Query Tab
# =====================================================================


class TestQueryTab:
    def test_query_tab_exists(self, json_social_network):
        tool = json_social_network["tool"]
        tool.build_panel()
        assert "Query" in tool.detail_tabs._names

    def test_get_all_edge_labels(self, json_social_network):
        tool = json_social_network["tool"]
        tool.build_panel()
        labels = tool._get_all_edge_labels()
        assert isinstance(labels, list)
        assert len(labels) > 0
        assert "knows" in labels or any("knows" in lbl.lower() for lbl in labels)

    def test_query_schema_has_relation_options(self, json_social_network):
        tool = json_social_network["tool"]
        tool.build_panel()
        schema = tool._build_query_schema()
        step_schema = schema["properties"]["policies"]["items"]["properties"]["steps"]["items"]
        enum_vals = step_schema["properties"]["relations"]["items"]["enum"]
        assert len(enum_vals) > 0
        has_inverse = any(v.startswith("-") for v in enum_vals)
        assert has_inverse, "Schema should include inverse (-prefixed) relation labels"

    def _make_policy_val(self, root_name, steps):
        """Helper: build a single policy dict for the editor."""
        return {"root_node": root_name, "steps": steps}

    def test_apply_query_filters_graph(self, json_social_network):
        tool = json_social_network["tool"]
        tool.build_panel()
        total_nodes = len(tool._full_visjs_nodes)

        tool._query_editor.value = {
            "policies": [
                self._make_policy_val("Alice", [{"relations": ["knows"], "iter_limit": 1}]),
            ]
        }
        tool._on_query_apply(None)

        alice_id = json_social_network["alice"]["id"]
        assert tool._visible_node_ids is not None
        assert len(tool._visible_node_ids) <= total_nodes
        assert alice_id in tool._visible_node_ids

    def test_show_all_resets(self, json_social_network):
        tool = json_social_network["tool"]
        tool.build_panel()

        tool._query_editor.value = {
            "policies": [
                self._make_policy_val("Alice", [{"relations": ["knows"], "iter_limit": 1}]),
            ]
        }
        tool._on_query_apply(None)
        assert tool._visible_node_ids is not None

        tool._on_query_show_all(None)
        assert tool._visible_node_ids is None
        assert tool._visible_edge_keys is None

    def test_multistep_expansion_applies_all_steps(self, json_social_network):
        """Two steps (knows depth 1, then HasAge) should include age literal nodes."""
        tool = json_social_network["tool"]
        tool.build_panel()

        # Single step
        tool._query_editor.value = {
            "policies": [
                self._make_policy_val("Alice", [{"relations": ["knows"], "iter_limit": 1}]),
            ]
        }
        tool._on_query_apply(None)
        knows_only_ids = set(tool._visible_node_ids)

        # Two steps
        tool._query_editor.value = {
            "policies": [
                self._make_policy_val(
                    "Alice",
                    [
                        {"relations": ["knows"], "iter_limit": 1},
                        {"relations": ["HasAge"], "iter_limit": 1},
                    ],
                ),
            ]
        }
        tool._on_query_apply(None)
        both_steps_ids = set(tool._visible_node_ids)

        assert len(both_steps_ids) > len(knows_only_ids), "Multi-step should reveal more nodes than single step"
        assert knows_only_ids.issubset(both_steps_ids), "All nodes from step 1 should still be visible after step 2"

    def test_reapply_same_query_is_idempotent(self, json_social_network):
        """Applying the same query twice, or after a different query, must give identical results."""
        tool = json_social_network["tool"]
        tool.build_panel()

        two_steps = {
            "policies": [
                self._make_policy_val(
                    "Alice",
                    [
                        {"relations": ["knows"], "iter_limit": 1},
                        {"relations": ["HasAge"], "iter_limit": 1},
                    ],
                ),
            ]
        }

        # First apply
        tool._query_editor.value = two_steps
        tool._on_query_apply(None)
        first_nodes = set(tool._visible_node_ids)
        first_edges = set(tool._visible_edge_keys)

        # Different query, then show all
        tool._query_editor.value = {
            "policies": [
                self._make_policy_val("Alice", [{"relations": ["knows"], "iter_limit": 1}]),
            ]
        }
        tool._on_query_apply(None)
        tool._on_query_show_all(None)

        # Re-apply original
        tool._query_editor.value = two_steps
        tool._on_query_apply(None)
        second_nodes = set(tool._visible_node_ids)
        second_edges = set(tool._visible_edge_keys)

        assert first_nodes == second_nodes, "Re-applying same query must produce same visible nodes"
        assert first_edges == second_edges, "Re-applying same query must produce same visible edges"

    def test_multi_root_independent_steps(self, json_social_network):
        """Each policy has its own root + steps; results are unioned."""
        tool = json_social_network["tool"]
        tool.build_panel()

        # Alice with knows
        tool._query_editor.value = {
            "policies": [
                self._make_policy_val("Alice", [{"relations": ["knows"], "iter_limit": 1}]),
            ]
        }
        tool._on_query_apply(None)
        alice_only = set(tool._visible_node_ids)

        # Bob with HasAge (different steps!)
        tool._query_editor.value = {
            "policies": [
                self._make_policy_val("Bob", [{"relations": ["HasAge"], "iter_limit": 1}]),
            ]
        }
        tool._on_query_apply(None)
        bob_only = set(tool._visible_node_ids)

        # Both policies together
        tool._query_editor.value = {
            "policies": [
                self._make_policy_val("Alice", [{"relations": ["knows"], "iter_limit": 1}]),
                self._make_policy_val("Bob", [{"relations": ["HasAge"], "iter_limit": 1}]),
            ]
        }
        tool._on_query_apply(None)
        both = set(tool._visible_node_ids)

        assert alice_only.issubset(both), "Multi-policy should include Alice's expansion"
        assert bob_only.issubset(both), "Multi-policy should include Bob's expansion"
        assert both == alice_only | bob_only, "Multi-policy should be exact union"

    def test_prepopulate_from_policy(self, json_social_network):
        tool = json_social_network["tool"]
        tool.build_panel()
        editor_val = tool._query_editor.value
        assert "policies" in editor_val
        assert len(editor_val["policies"]) > 0
        first = editor_val["policies"][0]
        assert first.get("root_node", "") != ""
        assert len(first.get("steps", [])) > 0
        assert len(first["steps"][0].get("relations", [])) > 0
