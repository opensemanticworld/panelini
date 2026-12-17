"""Multi-node tables, value conversion, expansion policies and compact IRIs."""

import json
import uuid
from enum import Enum

import panel as pn
import pytest

from examples.panels.oold_graph.physics_ontology import Circle, unit_circle
from panelini.panels.oold_graph_tool.oold_graph_tool import (
    ExpansionStep,
    MultiExpansionPolicy,
    OOLDGraphConfig,
    OOLDGraphDetailTool,
    SingleNodeExpansionPolicy,
)
from tests.panels.oold_graph_tool.conftest import ENTITY_IRI, ENTITY_SCHEMA, _make_entity

GADGET_IRI = "https://example.com/gadget"
GADGET_SCHEMA = {
    "$id": GADGET_IRI,
    "title": "Gadget",
    "type": "object",
    "allOf": [{"$ref": ENTITY_IRI}],
    "properties": {
        "active": {"type": "boolean"},
        "size": {"type": "integer"},
        "tags": {"type": "array", "items": {"type": "string"}},
        "settings": {"type": "object"},
    },
}


def _tool(entity_list, entity_types, **config) -> OOLDGraphDetailTool:
    tool = OOLDGraphDetailTool(
        config=OOLDGraphConfig(
            uuid=str(uuid.uuid4()), name="t", entity_list=entity_list, entity_types=entity_types, **config
        )
    )
    tool.build_panel()
    return tool


def _policy(root, *relations, iter_limit=5) -> SingleNodeExpansionPolicy:
    steps = [ExpansionStep(uuid=str(uuid.uuid4()), name="s", relations=list(relations), iter_limit=iter_limit)]
    return SingleNodeExpansionPolicy(
        uuid=str(uuid.uuid4()), name="p", root_node=root, expansion_steps=steps if relations else []
    )


def _last_text(tool) -> str:
    pane = tool.oold_detail_col[-1]
    assert isinstance(pane, pn.pane.Markdown)
    return pane.object


@pytest.fixture
def gadgets():
    a = _make_entity("A", GADGET_IRI, active=True, size=1, tags=["x"])
    b = _make_entity("B", GADGET_IRI, active=False, size=2, tags=["y"])
    return _tool([a, b], [ENTITY_SCHEMA, GADGET_SCHEMA]), a["id"], b["id"]


class TestEntityForm:
    def test_invalid_value_is_skipped_and_the_rest_applied(self, json_social_network):
        tool, alice = json_social_network["tool"], json_social_network["alice"]["id"]
        tool.build_panel()
        tool.show_node_details(alice)

        tool.current_node_oold_editor.value = dict(tool.current_node_oold_editor.value, name="Alicia", age="abc")
        tool._oold_apply_btn.clicks += 1

        assert tool.entity_dict[alice].get("name") == "Alicia"
        assert tool.entity_dict[alice].get("age") == 41

    def test_removed_optional_values_are_cleared_others_kept(self, json_social_network):
        tool, alice = json_social_network["tool"], json_social_network["alice"]["id"]
        tool.build_panel()
        tool.entity_dict[alice].set("initialized_from", "https://example.com/template")
        tool.show_node_details(alice)

        data = dict(tool.current_node_oold_editor.value)
        del data["age"], data["initialized_from"]
        tool.current_node_oold_editor.value = data
        tool._oold_apply_btn.clicks += 1

        assert tool.entity_dict[alice].get("age") is None  # optional (anyOf null)
        assert tool.entity_dict[alice].get("initialized_from") == "https://example.com/template"  # not optional

    def test_values_without_null_option_are_kept_when_removed(self, gadgets):
        tool, a, _ = gadgets
        tool.show_node_details(a)

        data = dict(tool.current_node_oold_editor.value)
        del data["size"], data["active"]
        tool.current_node_oold_editor.value = data
        tool._oold_apply_btn.clicks += 1

        assert (tool.entity_dict[a].get("size"), tool.entity_dict[a].get("active")) == (1, True)


class TestMultiNodeEditor:
    def test_editors_follow_the_property_types(self, gadgets):
        tool, a, b = gadgets
        tool.show_multi_node_editor([a, b])
        editors = tool.oold_comparison_tabulator.editors
        assert (editors["active"], editors["size"], editors["tags"], editors["settings"]) == (
            {"type": "tickCross"},
            {"type": "number"},
            {"type": "input"},
            {"type": "input"},
        )

    def test_only_non_entities_selected(self, json_physics):
        tool = json_physics["tool"]
        tool.build_panel()
        tool.show_multi_node_editor([ENTITY_IRI, "https://example.com/circle"])
        assert "No entities found" in _last_text(tool)

    def test_entities_without_shared_properties(self):
        one = {"$id": "https://example.com/one", "title": "One", "type": "object", "properties": {"a": {}}}
        two = {"$id": "https://example.com/two", "title": "Two", "type": "object", "properties": {"b": {}}}
        x, y = {"id": "https://example.com/x", "type": one["$id"]}, {"id": "https://example.com/y", "type": two["$id"]}
        tool = _tool([x, y], [one, two])
        tool.show_multi_node_editor([x["id"], y["id"]])
        assert "No common properties" in _last_text(tool)

    def test_tables_survive_deleting_the_selection(self, json_social_network):
        tool = json_social_network["tool"]
        tool.build_panel()
        ids = [json_social_network["alice"]["id"], json_social_network["charlie"]["id"]]
        tool.show_multi_node_editor(ids)
        rows = len(tool.oold_comparison_tabulator.value)

        for nid in ids:
            tool._execute_entity_delete(nid)
        tool._full_sync_after_edit()

        assert len(tool.oold_comparison_tabulator.value) == rows  # stale table is left alone

    def test_set_all_converts_text_to_the_property_type(self, gadgets):
        tool, a, b = gadgets
        tool.show_multi_node_editor([a, b])
        df = tool.oold_set_all_tabulator.value.copy()
        df.loc[0, "active"] = "true"
        df.loc[0, "tags"] = '["p", "q"]'
        tool.oold_set_all_tabulator.value = df
        tool.multi_node_apply_button.clicks += 1

        for nid in (a, b):
            assert tool.entity_dict[nid].get("active") is True
            assert tool.entity_dict[nid].get("tags") == ["p", "q"]

    def test_invalid_set_all_value_is_skipped(self, gadgets):
        tool, a, b = gadgets
        tool.show_multi_node_editor([a, b])
        df = tool.oold_set_all_tabulator.value.astype(object)
        df.loc[0, "size"] = "big"
        df.loc[0, "active"] = "yes"
        tool.oold_set_all_tabulator.value = df
        tool.multi_node_apply_button.clicks += 1

        assert [tool.entity_dict[n].get("size") for n in (a, b)] == [1, 2]
        assert [tool.entity_dict[n].get("active") for n in (a, b)] == [True, True]

    def test_individual_edits_skip_invalid_cells(self, gadgets):
        tool, a, b = gadgets
        tool.show_multi_node_editor([a, b])
        df = tool.oold_comparison_tabulator.value.astype(object)
        row = dict(zip(df["_iri"], df.index, strict=True))
        df.at[row[a], "size"] = "big"
        df.at[row[b], "size"] = "7"
        tool.oold_comparison_tabulator.value = df

        tool._on_multi_node_individual_apply(None)

        assert [tool.entity_dict[n].get("size") for n in (a, b)] == [1, 7]


class _Color(Enum):
    RED = "red"
    BLUE = "blue"


class TestValueConversion:
    @pytest.mark.parametrize(
        ("value", "shown"),
        [
            (_Color.RED, "red"),
            ([_Color.RED, _Color.BLUE], '["red", "blue"]'),
            (["a", "b"], '["a", "b"]'),
            ([1, "a"], '["1", "a"]'),
            ({"k": 1}, "{'k': 1}"),
            (2.5, 2.5),
            (None, None),
        ],
        ids=["enum", "enum-list", "str-list", "mixed-list", "dict", "number", "none"],
    )
    def test_table_display(self, gadgets, value, shown):
        assert gadgets[0]._serialize_property_value(value) == shown

    @pytest.mark.parametrize(
        ("prop", "typed", "value"),
        [
            ("active", "false", False),
            ("active", " Yes ", True),
            ("active", 1, True),
            ("active", "", None),
            ("tags", "not json", "not json"),  # stored as typed, nothing is lost
            ("tags", '"x"', '"x"'),
            ("settings", {"k": 1}, {"k": 1}),
        ],
    )
    def test_typed_values_follow_the_schema(self, gadgets, prop, typed, value):
        tool, a, _ = gadgets
        assert tool._deserialize_property_value(tool.entity_dict[a], prop, typed) == value


class TestExpansionPolicies:
    def test_multi_policy_shows_the_union(self, json_social_network):
        fx = json_social_network
        policy = MultiExpansionPolicy(
            uuid=str(uuid.uuid4()),
            name="m",
            expansion_policies=[_policy(fx["bob"], "hobbies"), _policy(fx["sports"]["id"])],
        )
        tool = _tool(
            [fx[k] for k in ("alice", "bob", "charlie", "sports", "music")],
            list(fx["schemas"].values()),
            expansion_policy=policy,
        )

        assert tool._visible_node_ids == {fx["bob"]["id"], fx["music"]["id"], fx["sports"]["id"]}
        roots = [p["root_node"] for p in tool._query_editor.value["policies"]]
        assert roots == ["Bob", "Sports"]
        # A policy without steps is offered with one empty step to fill in
        assert tool._query_editor.value["policies"][1]["steps"] == [{"relations": [], "iter_limit": 1}]

    def test_unknown_root_shows_nothing(self, json_physics):
        tool = _tool(
            [json_physics["unit_circle"]],
            list(json_physics["schemas"].values()),
            expansion_policy=_policy("https://nowhere"),
        )
        assert tool._visible_node_ids == set()

    def test_unlimited_iterations_are_shown_as_one(self, json_physics):
        tool = _tool(
            [json_physics["unit_circle"]],
            list(json_physics["schemas"].values()),
            expansion_policy=_policy(ENTITY_SCHEMA, "-IsA", iter_limit=None),
        )
        assert tool._query_editor.value["policies"][0] == {
            "root_node": "Entity",  # a class root is shown by its label
            "steps": [{"relations": ["-IsA"], "iter_limit": 1}],
        }

    @pytest.mark.parametrize(
        ("root", "node_id"),
        [
            (Circle, "https://example.com/circle"),
            (ENTITY_SCHEMA, ENTITY_IRI),
            ({"@id": "ex:x", "name": "x"}, "ex:x"),
            ("ex:y", "ex:y"),
        ],
        ids=["class", "schema", "entity-dict", "id"],
    )
    def test_root_node_forms(self, root, node_id):
        assert OOLDGraphDetailTool._resolve_root_id(root) == node_id

    def test_model_instance_root(self):
        assert OOLDGraphDetailTool._resolve_root_id(unit_circle) == str(unit_circle.get_iri())


class TestQueryRoots:
    @pytest.mark.parametrize(
        ("typed", "found"),
        [
            ("{alice}", True),  # exact id
            (" ALICE ", True),  # label, case-insensitive
            ("Alice ({alice})", True),  # as offered by the picker
            ("Someone (nobody)", False),
            ("", False),
        ],
    )
    def test_typed_root_resolves_to_a_node(self, json_social_network, typed, found):
        tool, alice = json_social_network["tool"], json_social_network["alice"]["id"]
        assert tool._resolve_query_root(typed.format(alice=alice)) == (alice if found else None)

    def test_all_policies_failing_is_an_error(self, json_social_network):
        tool = json_social_network["tool"]
        tool.build_panel()
        visible = set(tool._visible_node_ids)
        tool._query_editor.value = {"policies": [{"root_node": "Nobody", "steps": [{"relations": ["knows"]}]}]}

        tool._on_query_apply(None)

        assert tool._query_status.object.startswith("**Error:** No matching nodes found.")
        assert "root 'Nobody' not found" in tool._query_status.object
        assert tool._visible_node_ids == visible


class TestCompactIris:
    @pytest.mark.parametrize(
        ("context", "expected"),
        [
            (None, None),
            ("https://example.com/context", None),  # a remote context is not resolved here
            (["https://example.com/context", {"ex": "https://example.com/"}], "https://example.com/"),
            ({"ex": {"@id": "https://example.com/"}}, "https://example.com/"),
        ],
    )
    def test_prefix_lookup(self, context, expected):
        assert OOLDGraphDetailTool._resolve_prefix_ns(context, "ex") == expected

    def test_prefix_from_a_dict_context_and_an_id_definition(self):
        schema = {
            "$id": "https://example.com/note",
            "title": "Note",
            "type": "object",
            "@context": {"ex": {"@id": "https://example.com/", "@prefix": True}, "name": "https://schema.org/name"},
            "properties": {"name": {"type": "string"}},
        }
        tool = _tool([{"id": "ex:n1", "name": "n", "type": schema["$id"]}], [schema])
        assert tool._iri_expand_map["ex:n1"] == "https://example.com/n1"
        assert json.dumps(tool._iri_compact_map)  # maps are plain data
