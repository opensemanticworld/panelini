"""Unit tests for the entity adapter: turning pydantic models and JSON dicts into EntityAdapters."""

from typing import Any, ClassVar

import pytest

from examples.panels.oold_graph.physics_ontology import Circle, Geometry
from panelini.panels.oold_graph_tool.entity_adapter import (
    EntityAdapter,
    adapt_entity,
    adapt_type,
    register_pydantic_hierarchy,
)
from panelini.panels.oold_graph_tool.oold_graph_tool import Entity
from panelini.panels.oold_graph_tool.oold_schema_utils import OOLDSchemaIntrospector

CIRCLE_IRI = "https://example.com/circle"
GEOMETRY_IRI = "https://example.com/geometry"


# ---------------------------------------------------------------------------
# adapt_type: schema dict or pydantic class -> (type name, schema)
# ---------------------------------------------------------------------------


class TestAdaptType:
    def test_schema_title_is_the_type_name(self):
        schema = {"title": "Recipe", "type": "object", "properties": {}}
        assert adapt_type(schema) == ("Recipe", schema)

    def test_explicit_name_wins(self):
        assert adapt_type({"title": "Recipe"}, name="Dish")[0] == "Dish"

    @pytest.mark.parametrize(
        ("schema", "expected"),
        [
            ({"$id": "https://example.com/schemas/Ingredient.schema.json"}, "Ingredient"),
            ({"iri": "https://example.com/vocab#Tool"}, "Tool"),
            ({}, "Unknown"),
        ],
    )
    def test_untitled_schema_named_from_its_iri(self, schema, expected):
        assert adapt_type(schema)[0] == expected

    def test_pydantic_class_exports_its_schema(self):
        name, schema = adapt_type(Circle)
        assert name == "Circle"
        assert schema["iri"] == CIRCLE_IRI
        assert "radius" in schema["properties"]

    def test_unsupported_input_is_rejected(self):
        with pytest.raises(TypeError, match="Unsupported type input"):
            adapt_type(42)


# ---------------------------------------------------------------------------
# adapt_entity: JSON dicts
# ---------------------------------------------------------------------------

THING_IRI = "https://example.com/thing"
THING_SCHEMA = {"$id": THING_IRI, "title": "Thing", "type": "object", "properties": {}}


class TestAdaptDict:
    def test_schema_found_by_registry_key(self):
        entity = adapt_entity({"type": "https://example.com/thing", "name": "a"}, {THING_IRI: THING_SCHEMA})
        assert entity.schema is THING_SCHEMA
        assert entity.type_name == "Thing"

    def test_schema_found_by_its_iri_when_registered_under_a_name(self):
        entity = adapt_entity({"type": "https://example.com/thing"}, {"Thing": THING_SCHEMA})
        assert entity.schema is THING_SCHEMA
        assert entity.type_name == "Thing"

    def test_at_type_is_accepted(self):
        entity = adapt_entity({"@type": "https://example.com/thing"}, {"Thing": THING_SCHEMA})
        assert entity.schema is THING_SCHEMA

    def test_unknown_type_keeps_the_type_value_as_name(self):
        entity = adapt_entity({"type": "https://example.com/unknown"}, {"Thing": THING_SCHEMA})
        assert entity.schema == {}
        assert entity.type_name == "https://example.com/unknown"

    def test_data_is_copied(self):
        data = {"type": "https://example.com/thing", "name": "a"}
        entity = adapt_entity(data, {"Thing": THING_SCHEMA})
        entity.set("name", "b")
        assert data["name"] == "a"

    def test_unsupported_entity_is_rejected(self):
        with pytest.raises(TypeError, match="Unsupported entity type"):
            adapt_entity(object(), {})


# ---------------------------------------------------------------------------
# adapt_entity: pydantic (and pydantic-like) instances
# ---------------------------------------------------------------------------


class _IriListModel:
    """Pydantic-like object whose class IRI is a list (as oold allows)."""

    @classmethod
    def get_cls_iri(cls) -> list[str]:
        return ["https://example.com/other", CIRCLE_IRI]

    def model_dump(self) -> dict:
        return {"name": "listed"}


class _ConfigIriModel:
    """Pydantic-like object that declares its IRI only in model_config."""

    model_config: ClassVar[dict[str, Any]] = {"json_schema_extra": {"$id": CIRCLE_IRI}}

    def model_dump(self) -> dict:
        return {"name": "configured"}


class _NoIriModel:
    def model_dump(self) -> dict:
        return {"name": "anonymous"}


class _CallableExtraModel:
    """pydantic allows json_schema_extra to be a callable: it carries no IRI."""

    model_config: ClassVar[dict[str, Any]] = {"json_schema_extra": lambda schema: None}

    def model_dump(self) -> dict:
        return {"name": "callable"}


class _UnsavedModel:
    """An instance whose IRI is not known yet keeps its data's id."""

    def get_iri(self) -> str:
        return ""

    def model_dump(self) -> dict:
        return {"id": "draft", "name": "unsaved"}


class TestAdaptPydantic:
    def test_instance_data_schema_and_iri(self):
        registry: dict[str, dict] = {}
        register_pydantic_hierarchy(Circle, registry)
        circle = Circle(uuid="c1", name="Unit Circle", radius=1.0)

        entity = adapt_entity(circle, registry)

        assert entity.type_name == "Circle"
        assert entity.schema is registry["Circle"]
        assert entity.get("radius") == 1.0
        assert entity.get_iri() == "https://example.com/c1"

    def test_schema_found_by_class_iri(self):
        schema = Circle.export_schema()
        entity = adapt_entity(Circle(uuid="c2", name="c"), {CIRCLE_IRI: schema})
        assert entity.schema is schema

    def test_schema_found_by_any_iri_of_a_list(self):
        schema = {"title": "Circle"}
        assert adapt_entity(_IriListModel(), {CIRCLE_IRI: schema}).schema is schema

    def test_schema_found_by_model_config_iri(self):
        schema = {"title": "Circle"}
        assert adapt_entity(_ConfigIriModel(), {CIRCLE_IRI: schema}).schema is schema

    @pytest.mark.parametrize(
        "model",
        [_NoIriModel(), _CallableExtraModel()],
        ids=["no-iri", "callable-schema-extra"],
    )
    def test_no_schema_without_a_match(self, model):
        entity = adapt_entity(model, {CIRCLE_IRI: {"title": "Circle"}})
        assert entity.schema == {}

    def test_no_schema_when_no_iri_of_the_list_is_registered(self):
        assert adapt_entity(_IriListModel(), {"https://example.com/elsewhere": {}}).schema == {}

    def test_empty_iri_keeps_the_data_id(self):
        assert adapt_entity(_UnsavedModel(), {}).get_iri() == "draft"


# ---------------------------------------------------------------------------
# register_pydantic_hierarchy: class tree -> OO-LD style registry
# ---------------------------------------------------------------------------


class _BrokenBase:
    @classmethod
    def export_schema(cls) -> dict:
        msg = "cannot export"
        raise RuntimeError(msg)


class _Leaf(_BrokenBase):
    @classmethod
    def export_schema(cls) -> dict:
        return {"title": "Leaf", "iri": "https://example.com/leaf", "type": "object", "properties": {}}


class _Root:
    @classmethod
    def export_schema(cls) -> dict:
        return {"title": "Root", "$id": "https://example.com/root", "type": "object", "properties": {}}


class TestRegisterHierarchy:
    def test_every_ancestor_is_registered_by_name_and_iri(self):
        registry: dict[str, dict] = {}
        register_pydantic_hierarchy(Circle, registry)
        entity_iri = Entity.get_cls_iri()
        assert isinstance(entity_iri, str)
        for name, iri in [("Circle", CIRCLE_IRI), ("Geometry", GEOMETRY_IRI), ("Entity", entity_iri)]:
            assert registry[name] is registry[iri]
            assert registry[name]["$id"] == iri

    def test_children_reference_their_parents(self):
        registry: dict[str, dict] = {}
        register_pydantic_hierarchy(Circle, registry)
        assert registry["Circle"]["allOf"] == [{"$ref": GEOMETRY_IRI}]
        assert registry["Geometry"]["allOf"] == [{"$ref": Entity.get_cls_iri()}]

    def test_children_only_keep_the_properties_they_define(self):
        """export_schema() lists inherited fields too; OO-LD schemas inherit them through allOf instead."""
        registry: dict[str, dict] = {}
        register_pydantic_hierarchy(Circle, registry)
        entity_props = set(registry["Entity"]["properties"])
        assert {"uuid", "name", "type"} <= entity_props  # the root defines them
        assert set(registry["Geometry"]["properties"]) == {"dimensions", "type"}  # nothing inherited is repeated
        assert not {"uuid", "name", "id"} & set(registry["Circle"]["properties"])
        assert "radius" in registry["Circle"]["properties"]
        # an override (here the default of ``type``) is not a repetition and stays
        assert registry["Circle"]["properties"]["type"] != registry["Entity"]["properties"]["type"]

    def test_inherited_properties_stay_available_through_the_introspector(self):
        registry: dict[str, dict] = {}
        register_pydantic_hierarchy(Circle, registry)
        introspector = OOLDSchemaIntrospector(registry)
        assert {"radius", "uuid", "name", "type"} <= set(introspector.get_properties(registry["Circle"]))
        assert "uuid" not in introspector.get_own_properties(registry["Circle"])

    def test_registered_schema_is_kept_and_enriched(self):
        existing = {"title": "Geometry", "iri": GEOMETRY_IRI, "type": "object", "properties": {}}
        registry = {"Geometry": existing}
        register_pydantic_hierarchy(Geometry, registry)
        assert registry["Geometry"] is existing
        assert existing["$id"] == GEOMETRY_IRI

    def test_ancestor_that_cannot_export_is_skipped(self):
        registry: dict[str, dict] = {}
        register_pydantic_hierarchy(_Leaf, registry)
        assert "_BrokenBase" not in registry
        assert registry["_Leaf"]["$id"] == "https://example.com/leaf"
        assert "allOf" not in registry["_Leaf"]

    def test_root_class_has_no_parent_reference(self):
        registry: dict[str, dict] = {}
        register_pydantic_hierarchy(_Root, registry)
        assert registry["_Root"] is registry["https://example.com/root"]
        assert "allOf" not in registry["_Root"]


# ---------------------------------------------------------------------------
# EntityAdapter
# ---------------------------------------------------------------------------


class TestEntityAdapter:
    def test_to_jsonld_carries_the_schema_context(self):
        schema = {"@context": {"name": "https://schema.org/name"}, "type": "object", "properties": {}}
        doc = EntityAdapter({"id": "https://example.com/a", "name": "A"}, schema, "Thing").to_jsonld()
        assert doc == {"@context": {"name": "https://schema.org/name"}, "id": "https://example.com/a", "name": "A"}

    def test_to_jsonld_without_context(self):
        doc = EntityAdapter({"name": "A"}, {"type": "object"}, "Thing").to_jsonld()
        assert doc == {"name": "A"}

    @pytest.mark.parametrize(
        ("data", "expected"),
        [
            ({"name": "N", "title": "T"}, "N"),
            ({"title": "T", "prefLabel": "P"}, "T"),
            ({"prefLabel": "P"}, "P"),
            ({}, ""),
        ],
    )
    def test_name_falls_back_to_title_and_label(self, data, expected):
        assert EntityAdapter(data, {}, "Thing").name == expected

    def test_repr_names_type_iri_and_name(self):
        entity = EntityAdapter({"id": "https://example.com/a", "name": "A"}, {}, "Thing")
        assert repr(entity) == "EntityAdapter('Thing', iri='https://example.com/a', name='A')"


def test_inherited_properties_ignore_unknown_parents_and_cycles():
    from panelini.panels.oold_graph_tool.entity_adapter import _drop_inherited_properties, _merged_properties

    a = {
        "$id": "a",
        "allOf": [{"$ref": "b"}, {"$ref": "unknown"}, "not-a-dict"],
        "properties": {"x": {"type": "string"}},
    }
    b = {"$id": "b", "allOf": [{"$ref": "a"}], "properties": {"y": {"type": "string"}, "x": {"type": "string"}}}
    registry = {"a": a, "b": b}

    assert set(_merged_properties(a, registry)) == {"x", "y"}  # the cycle a -> b -> a ends
    _drop_inherited_properties(a, registry)
    assert a["properties"] == {}  # x repeats b's definition
