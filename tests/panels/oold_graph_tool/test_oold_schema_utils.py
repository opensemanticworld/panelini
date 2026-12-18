"""Unit tests for OO-LD schema introspection and JSON-LD context building."""

import copy

import pytest

from panelini.panels.oold_graph_tool.oold_schema_utils import (
    MISSING,
    OOLDSchemaIntrospector,
    _classify_json_schema,
    _Missing,
    build_context_from_schema,
)

BASE_IRI = "https://example.com/base"
CHILD_IRI = "https://example.com/child"
INGREDIENT_IRI = "https://example.com/ingredient"

BASE = {
    "$id": BASE_IRI,
    "title": "Base",
    "type": "object",
    "@context": {"schema": "https://schema.org/", "name": "schema:name"},
    "properties": {"name": {"type": "string"}, "uuid": {"type": "string"}},
    "required": ["uuid"],
}
CHILD_OWN_CONTEXT = {"friend": {"@id": "schema:knows", "@type": "@id"}, "nickname": "schema:alternateName"}
CHILD = {
    "$id": CHILD_IRI,
    "title": "Child",
    "type": "object",
    "allOf": [{"$ref": BASE_IRI}],
    "@context": [BASE_IRI, CHILD_OWN_CONTEXT],
    "properties": {"friend": {"type": "string"}, "nickname": {"type": "string"}, "name": {"type": "string"}},
}
REGISTRY = {BASE_IRI: BASE, CHILD_IRI: CHILD}


@pytest.fixture
def introspector() -> OOLDSchemaIntrospector:
    return OOLDSchemaIntrospector(copy.deepcopy(REGISTRY))


# ---------------------------------------------------------------------------
# Property classification
# ---------------------------------------------------------------------------


class TestClassify:
    @pytest.mark.parametrize(
        ("schema", "expected"),
        [
            ({"type": "integer"}, ("integer", False, False)),
            ({}, ("string", False, False)),
            ({"type": "array", "items": {"type": "number"}}, ("number", True, False)),
            ({"type": "array", "items": [{"type": "number"}]}, ("string", True, False)),
            ({"anyOf": [{"type": "string"}, {"type": "null"}]}, ("string", False, True)),
            ({"anyOf": [{"type": "array", "items": {"type": "integer"}}]}, ("integer", True, False)),
            ({"anyOf": [{"type": "null"}]}, ("null", False, True)),
            ({"anyOf": [True, {"type": "null"}]}, ("string", False, True)),
        ],
        ids=["plain", "untyped", "array", "tuple-items", "optional", "anyOf-array", "only-null", "boolean-schema"],
    )
    def test_base_type_list_and_optional(self, schema, expected):
        assert _classify_json_schema(schema) == expected


class TestPropertyInfo:
    def test_ref_found_in_any_of_branch(self, introspector):
        schema = {"properties": {"best": {"anyOf": [{"$ref": INGREDIENT_IRI}, {"type": "null"}]}}}
        assert introspector.get_properties(schema)["best"].ref == INGREDIENT_IRI

    def test_ref_found_in_any_of_branch_items(self, introspector):
        schema = {"properties": {"all": {"anyOf": [{"type": "array", "items": {"$ref": INGREDIENT_IRI}}]}}}
        assert introspector.get_properties(schema)["all"].ref == INGREDIENT_IRI

    def test_boolean_schema_branches_carry_no_ref(self, introspector):
        schema = {"properties": {"x": {"anyOf": [True, {"$ref": INGREDIENT_IRI}]}}}
        assert introspector.get_properties(schema)["x"].ref == INGREDIENT_IRI

    def test_first_ref_wins(self, introspector):
        schema = {"properties": {"x": {"$ref": BASE_IRI, "anyOf": [{"$ref": INGREDIENT_IRI}]}}}
        assert introspector.get_properties(schema)["x"].ref == BASE_IRI

    def test_range_enum_and_constraints_from_items(self, introspector):
        prop = {"type": "array", "items": {"range": INGREDIENT_IRI, "enum": ["a", "b"]}, "maxLength": 3}
        info = introspector.get_properties({"properties": {"p": prop}})["p"]
        assert (info.range, info.enum_values, info.constraints) == (INGREDIENT_IRI, ["a", "b"], {"maxLength": 3})

    def test_default_is_missing_unless_given(self, introspector):
        props = introspector.get_properties({"properties": {"a": {}, "b": {"default": None}}})
        assert props["a"].default is MISSING
        assert props["b"].default is None


class TestMissing:
    def test_is_a_falsy_singleton(self):
        assert _Missing() is MISSING
        assert not MISSING
        assert repr(MISSING) == "MISSING"


# ---------------------------------------------------------------------------
# Identity, inheritance, references
# ---------------------------------------------------------------------------


class TestIdentity:
    @pytest.mark.parametrize(
        ("schema", "expected"),
        [
            ({"title": "Recipe", "$id": "https://example.com/x"}, "Recipe"),
            ({"$id": "https://example.com/schemas/Ingredient.schema.json"}, "Ingredient"),
            ({"iri": "https://example.com/vocab#Tool"}, "Tool"),
            ({}, "Unknown"),
        ],
    )
    def test_type_name(self, schema, expected):
        assert OOLDSchemaIntrospector.get_type_name(schema) == expected


class TestInheritance:
    def test_properties_are_inherited_with_their_required_flags(self, introspector):
        props = introspector.get_properties(CHILD)
        assert set(props) == {"name", "uuid", "friend", "nickname"}
        assert props["uuid"].required is True
        assert props["friend"].required is False

    def test_unresolvable_parent_is_ignored(self, introspector):
        schema = {"allOf": [{"$ref": "https://example.com/missing"}, "not-a-dict"], "properties": {"a": {}}}
        assert set(introspector.get_properties(schema)) == {"a"}

    def test_own_properties_exclude_inherited(self, introspector):
        assert introspector.get_own_properties(CHILD) == {"friend", "nickname", "name"}

    @pytest.mark.parametrize(
        ("prop", "expected"),
        [({"$ref": BASE_IRI}, True), ({"$ref": "#"}, True), ({"range": "https://example.com/x"}, False), ({}, False)],
        ids=["registered", "self", "unknown", "plain"],
    )
    def test_is_object_ref(self, introspector, prop, expected):
        info = introspector.get_properties({"properties": {"p": prop}})["p"]
        assert introspector.is_object_ref(info) is expected

    def test_self_reference_does_not_resolve(self, introspector):
        assert introspector.resolve_ref("#") is None

    def test_local_defs_reference_resolves_via_the_registry_name(self):
        """Pydantic emits ``#/$defs/<Name>`` for nested models; the registry also holds them by name."""
        ingredient = {"$id": INGREDIENT_IRI, "title": "Ingredient", "type": "object"}
        introspector = OOLDSchemaIntrospector({"Ingredient": ingredient, INGREDIENT_IRI: ingredient})
        info = introspector.get_properties({
            "properties": {"items": {"type": "array", "items": {"$ref": "#/$defs/Ingredient"}}}
        })["items"]
        assert info.ref == "#/$defs/Ingredient"
        assert introspector.resolve_ref("#/$defs/Ingredient") is ingredient
        assert introspector.is_object_ref(info) is True
        assert introspector.resolve_ref("#/$defs/Missing") is None


# ---------------------------------------------------------------------------
# Context analysis (IRI fields, predicate -> field name)
# ---------------------------------------------------------------------------


class TestContextAnalysis:
    def test_iri_field_declared_in_own_list_context(self, introspector):
        assert introspector.is_iri_field(CHILD, "friend") is True
        assert introspector.is_iri_field(CHILD, "name") is False

    def test_parent_context_reached_via_string_entry(self, introspector):
        # "name" is only mapped in the parent's context, referenced by IRI in the list
        assert introspector.field_name_for_predicate(CHILD, "alternateName") == "nickname"
        assert introspector.field_name_for_predicate(CHILD, "knows") == "friend"

    def test_direct_property_name_wins(self, introspector):
        assert introspector.field_name_for_predicate(CHILD, "name") == "name"

    def test_unmapped_predicate(self, introspector):
        assert introspector.field_name_for_predicate(CHILD, "unknown") is None

    def test_odd_context_values_are_skipped(self):
        schema = {"@context": [{"count": 3, "title": "schema:label"}], "properties": {"count": {}, "title": {}}}
        assert OOLDSchemaIntrospector().field_name_for_predicate(schema, "label") == "title"

    def test_unresolvable_context_sources_are_ignored(self, introspector):
        schema = {
            "allOf": [{"$ref": "https://example.com/missing"}],
            "@context": ["https://www.w3.org/ns/remote.jsonld", 42, {"link": {"@type": "@id"}}],
        }
        assert introspector.is_iri_field(schema, "link") is True
        assert introspector.is_iri_field({"@context": "https://www.w3.org/ns/remote.jsonld"}, "link") is False

    def test_context_cycle_terminates(self):
        a = {"$id": "https://example.com/a", "@context": ["https://example.com/b", {"x": {"@type": "@id"}}]}
        b = {
            "$id": "https://example.com/b",
            "allOf": [{"$ref": "https://example.com/a"}],
            "@context": ["https://example.com/a"],
        }
        introspector = OOLDSchemaIntrospector({a["$id"]: a, b["$id"]: b})
        assert introspector.is_iri_field(a, "x") is True


# ---------------------------------------------------------------------------
# build_context_from_schema
# ---------------------------------------------------------------------------


class TestBuildContext:
    def test_no_context(self):
        assert build_context_from_schema({"$id": "https://example.com/none"}, {}) == {}

    def test_dict_context_is_copied(self):
        ctx = build_context_from_schema(BASE, REGISTRY)
        assert ctx == BASE["@context"]
        assert ctx is not BASE["@context"]

    def test_list_context_merges_parents_first(self):
        ctx = build_context_from_schema(CHILD, REGISTRY)
        assert ctx == [BASE["@context"], CHILD_OWN_CONTEXT]

    def test_parent_list_context_is_flattened(self):
        grandchild = {"$id": "https://example.com/gc", "@context": [CHILD_IRI, {"extra": "schema:extra"}]}
        ctx = build_context_from_schema(grandchild, REGISTRY)
        assert ctx == [BASE["@context"], CHILD_OWN_CONTEXT, {"extra": "schema:extra"}]

    def test_unknown_iris_and_other_entries_are_kept(self):
        schema = {"@context": ["https://www.w3.org/ns/remote.jsonld", 42]}
        assert build_context_from_schema(schema, REGISTRY) == ["https://www.w3.org/ns/remote.jsonld", 42]

    def test_parent_without_context_adds_nothing(self):
        bare = {"$id": "https://example.com/bare"}
        schema = {"@context": ["https://example.com/bare", {"a": "schema:a"}]}
        assert build_context_from_schema(schema, {bare["$id"]: bare}) == [{"a": "schema:a"}]

    def test_string_context(self):
        assert build_context_from_schema({"@context": BASE_IRI}, REGISTRY) == BASE["@context"]
        assert build_context_from_schema({"@context": "https://other.org/ctx"}, REGISTRY) == "https://other.org/ctx"

    def test_unsupported_context_value(self):
        assert build_context_from_schema({"@context": 42}, REGISTRY) == {}

    def test_property_scoped_context_is_resolved(self):
        ingredient = {"$id": INGREDIENT_IRI, "@context": {"amount": "schema:amount"}}
        empty = {"$id": "https://example.com/empty", "@context": {}}
        recipe = {
            "@context": {
                "ingredients": {"@id": "schema:ingredient", "@context": INGREDIENT_IRI},
                "tools": {"@id": "schema:tool", "@context": "https://example.com/empty"},
                "unknown": {"@id": "schema:x", "@context": "https://example.com/missing"},
                "name": "schema:name",
            }
        }
        registry = {INGREDIENT_IRI: ingredient, empty["$id"]: empty}
        ctx = build_context_from_schema(recipe, registry)
        assert isinstance(ctx, dict)
        assert ctx["ingredients"]["@context"] == {"amount": "schema:amount"}
        assert ctx["tools"]["@context"] == "https://example.com/empty"  # nothing to resolve to
        assert ctx["unknown"]["@context"] == "https://example.com/missing"
        assert recipe["@context"]["ingredients"]["@context"] == INGREDIENT_IRI  # input untouched

    def test_cycle_terminates(self):
        a = {"$id": "https://example.com/a", "@context": ["https://example.com/b", {"a": "schema:a"}]}
        b = {"$id": "https://example.com/b", "@context": ["https://example.com/a", {"b": "schema:b"}]}
        assert build_context_from_schema(a, {a["$id"]: a, b["$id"]: b}) == [{"b": "schema:b"}, {"a": "schema:a"}]
