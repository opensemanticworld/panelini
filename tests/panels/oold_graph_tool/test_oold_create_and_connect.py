"""Creating values, sub-objects, entities and edges from the graph, and duplicating nodes."""

import uuid
from typing import Any

import panel as pn
import pytest

from panelini.panels.oold_graph_tool.entity_adapter import EntityAdapter
from panelini.panels.oold_graph_tool.oold_graph_tool import (
    OOLDGraphConfig,
    OOLDGraphDetailTool,
    SingleNodeExpansionPolicy,
)
from tests.panels.oold_graph_tool.conftest import (
    COOKING_PROCESS_SCHEMA,
    ENTITY_SCHEMA,
    INGREDIENT_CONTENT_SCHEMA,
    _make_entity,
)

PART_SCHEMA: dict[str, Any] = {  # a plain embedded type: no Entity parent, so no uuid, name or IRI fields
    "$id": "https://example.com/part",
    "title": "Part",
    "type": "object",
    "properties": {"weight": {"type": "number"}},
}
BOX_SCHEMA: dict[str, Any] = {
    "$id": "https://example.com/box",
    "title": "Box",
    "type": "object",
    "properties": {"name": {"type": "string"}, "part": {"$ref": PART_SCHEMA["$id"]}},
}
CIRCLE_SCHEMA_IRI = "https://example.com/circle"
RECIPE_IRI = "https://example.com/Recipy"


def _tool(entity_list, entity_types, **config) -> OOLDGraphDetailTool:
    tool = OOLDGraphDetailTool(
        config=OOLDGraphConfig(
            uuid=str(uuid.uuid4()), name="t", entity_list=entity_list, entity_types=entity_types, **config
        )
    )
    tool.build_panel()
    return tool


def _only(root: dict) -> SingleNodeExpansionPolicy:
    """Policy that shows nothing but *root*."""
    return SingleNodeExpansionPolicy(uuid=str(uuid.uuid4()), name="only", root_node=root, expansion_steps=[])


def _click(tool, label: str) -> None:
    """Click the button labelled *label* in the OO-LD detail column (also inside the edge dialog)."""
    rows = [o for o in tool.oold_detail_col if isinstance(o, pn.Row)]
    rows += [o for card in tool.oold_detail_col if isinstance(card, pn.Card) for o in card[0] if isinstance(o, pn.Row)]
    next(w for row in rows for w in row if isinstance(w, pn.widgets.Button) and w.label == label).clicks += 1


def _detail_text(tool) -> str:
    return "\n".join(str(o.object) for o in tool.oold_detail_col if isinstance(o, pn.pane.Markdown))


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
def recipe(json_recipe):
    json_recipe["tool"].build_panel()
    return json_recipe


@pytest.fixture
def recipe_only_cake(json_recipe):
    """The recipe with a policy showing only the cake."""
    cake = json_recipe["cake"]
    types = [ENTITY_SCHEMA, COOKING_PROCESS_SCHEMA, INGREDIENT_CONTENT_SCHEMA]
    return _tool([cake], types, expansion_policy=_only(cake)), cake["id"]


class TestCreateValue:
    def test_text_is_trimmed_and_typed(self, social):
        tool, charlie = social["tool"], social["charlie"]["id"]
        tool._on_context_menu_item("node", charlie, "create_body_weight")

        tool._create_input.value = {"body_weight": " 70.5 "}
        _click(tool, "Apply")

        assert tool.entity_dict[charlie].get("body_weight") == 70.5
        assert f"{charlie}#body_weight" in tool._visible_node_ids  # policy mode: the new value is shown
        assert len(tool.oold_detail_col) == 0

    @pytest.mark.parametrize("entered", ["   ", None, []])
    def test_nothing_entered_changes_nothing(self, social, entered):
        tool, charlie = social["tool"], social["charlie"]["id"]
        tool._on_context_menu_item("node", charlie, "create_body_weight")
        history = len(tool.undo_stack)

        tool._create_input.value = {"body_weight": entered}
        _click(tool, "Apply")

        assert tool.entity_dict[charlie].get("body_weight") is None
        assert len(tool.undo_stack) == history

    def test_invalid_number_keeps_the_form_open(self, social):
        tool, charlie = social["tool"], social["charlie"]["id"]
        tool._on_context_menu_item("node", charlie, "create_body_weight")

        tool._create_input.value = {"body_weight": "heavy"}
        _click(tool, "Apply")

        assert tool.entity_dict[charlie].get("body_weight") is None
        assert tool._create_input in tool.oold_detail_col.objects

    def test_value_in_show_all_mode(self, show_all):
        tool, fx = show_all
        alice = fx["alice"]["id"]
        tool._on_context_menu_item("node", alice, "create_body_weight")

        tool._create_input.value = {"body_weight": 61}
        _click(tool, "Apply")

        assert tool._visible_node_ids is None
        assert f"{alice}#body_weight" in {n["id"] for n in tool.visjs_nodes}


class TestCreateSubObject:
    def test_emptied_form_creates_nothing(self, recipe):
        tool, cake = recipe["tool"], recipe["cake"]["id"]
        tool._on_context_menu_item("node", cake, "create_ingredients")

        tool._create_input.value = {}
        _click(tool, "Apply")

        assert len(tool.entity_dict[cake].get("ingredients")) == 2

    def test_new_sub_object_is_shown_in_policy_mode(self, recipe_only_cake):
        tool, cake = recipe_only_cake
        tool._on_context_menu_item("node", cake, "create_ingredients")

        tool._create_input.value = dict(tool._create_input.value, name="eggs")
        _click(tool, "Apply")

        eggs = next(e for e in tool.entity_list if e.name == "eggs")
        assert eggs.get_iri() in tool._visible_node_ids

    def test_single_embedded_sub_object_follows_edits_of_its_parent(self):
        part = {"id": "https://example.com/p1", "weight": 1.0}
        box = {"id": "https://example.com/b1", "name": "Box", "type": BOX_SCHEMA["$id"], "part": part}
        tool = _tool([box], [PART_SCHEMA, BOX_SCHEMA])
        registered = EntityAdapter(dict(part), PART_SCHEMA, "Part", tool.schema_registry)
        tool.entity_list.append(registered)
        tool.entity_dict[part["id"]] = registered

        tool._apply_entity_data_changes(box["id"], {**box, "part": {"id": part["id"], "weight": 3.0}})

        assert registered.get("weight") == 3.0
        assert tool.entity_dict[box["id"]].get("part") is registered.data  # one dict again

    def test_single_sub_object_of_a_plain_type(self):
        box = {"id": "https://example.com/b1", "name": "Box", "type": BOX_SCHEMA["$id"]}
        tool = _tool([box], [PART_SCHEMA, BOX_SCHEMA])
        tool._on_context_menu_item("node", box["id"], "create_part")
        assert tool._create_input.value == {}  # nothing to prefill: Part has no uuid or name

        tool._create_input.value = {"weight": 2.5}
        _click(tool, "Apply")

        assert tool.entity_dict[box["id"]].get("part") == {"weight": 2.5}  # a single object, not a list
        assert list(tool.entity_dict) == [box["id"]]  # without identity it stays an embedded value


def _edge_dialog(tool):
    """(property select, action select) of the new-edge dialog."""
    content = tool._edge_dialog.objects[0]
    select = next(w for w in content if isinstance(w, pn.widgets.Select))
    action = next(w for w in content if isinstance(w, pn.widgets.RadioButtonGroup))
    return select, action


def _draw(tool, frm: str, to: str) -> None:
    """Draw an edge in the browser: vis.js adds it to the panel, then reports it."""
    tool.visnetwork_panel.edges = [*tool.visnetwork_panel.edges, {"from": frm, "to": to}]
    tool.on_edge_created({"from": frm, "to": to})


def _panel_edges(tool) -> set[tuple]:
    return {(e["from"], e["to"], e.get("label")) for e in tool.visnetwork_panel.edges}


class TestDrawEdge:
    def test_from_a_class_node_the_edge_is_discarded(self, social):
        tool, alice = social["tool"], social["alice"]["id"]
        before = _panel_edges(tool)

        _draw(tool, "Person.json", alice)

        assert _panel_edges(tool) == before
        assert not any(isinstance(o, pn.Card) for o in tool.oold_detail_col)  # no dialog

    def test_without_reference_properties_the_edge_is_discarded(self):
        boxes: list[dict[str, Any]] = [
            {"id": f"https://example.com/b{i}", "name": f"B{i}", "type": BOX_SCHEMA["$id"]} for i in (1, 2)
        ]
        tool = _tool(boxes, [PART_SCHEMA, BOX_SCHEMA])
        before = _panel_edges(tool)

        _draw(tool, boxes[0]["id"], boxes[1]["id"])

        assert _panel_edges(tool) == before

    def test_embedded_sub_object_fields_are_not_offered(self, recipe):
        tool, cake, sugar = recipe["tool"], recipe["cake"]["id"], recipe["sugar"]["id"]

        _draw(tool, cake, sugar)

        select, _ = _edge_dialog(tool)
        assert list(select.options.values()) == ["initialized_from"]  # not "ingredients"

    def test_single_reference_is_replaced_and_its_value_shown(self, social):
        tool, alice, music = social["tool"], social["alice"]["id"], social["music"]["id"]
        tool.entity_dict[alice].set("profession", social["sports"]["id"])
        _draw(tool, alice, music)
        select, action = _edge_dialog(tool)

        select.value = "profession"
        current = next(o for o in tool._edge_dialog.objects[0] if "Current value" in str(getattr(o, "object", "")))
        assert social["sports"]["id"] in current.object
        action.value = "Append to list"  # ignored for single references
        _click(tool, "Apply")

        assert tool.entity_dict[alice].get("profession") == music

    def test_cancel_discards_only_the_drawn_edge(self, show_all):
        tool, fx = show_all
        alice, bob = fx["alice"]["id"], fx["bob"]["id"]
        before = _panel_edges(tool)
        assert (alice, bob, "knows") in before

        _draw(tool, alice, bob)
        _click(tool, "Cancel")

        assert _panel_edges(tool) == before  # the existing "knows" edge stays
        assert tool.entity_dict[alice].get("knows") == [bob, fx["charlie"]["id"]]
        assert "Edge creation cancelled" in _detail_text(tool)


class TestDuplicate:
    def test_class_nodes_are_not_copied(self, social):
        tool = social["tool"]
        count = len(tool.entity_list)

        tool.on_nodes_duplicated([{"id": "tmp", "label": "Person"}])

        assert len(tool.entity_list) == count

    def test_copied_sub_objects_follow_the_visibility_of_their_origin_in_policy_mode(self, recipe_only_cake):
        tool, cake = recipe_only_cake

        tool.on_nodes_duplicated([
            {"id": "tmp", "label": "My cake recipe", "entity_type": "CookingProcessDocumentation"}
        ])

        copy = next(e for e in tool.entity_list if e.name == "My cake recipe (copy)")
        copied = {i["id"] for i in copy.get("ingredients")}
        assert copied <= set(tool.entity_dict)  # registered ...
        assert not copied & tool._visible_node_ids  # ... but, like the original ingredients, not shown

    def test_recipe_without_ingredients(self):
        empty = _make_entity("Water", RECIPE_IRI, ingredients=[])
        tool = _tool([empty], [ENTITY_SCHEMA, COOKING_PROCESS_SCHEMA, INGREDIENT_CONTENT_SCHEMA])

        tool.on_nodes_duplicated([{"id": "tmp", "label": "Water", "entity_type": "CookingProcessDocumentation"}])

        assert next(e for e in tool.entity_list if e.name == "Water (copy)").get("ingredients") == []

    @pytest.mark.parametrize(
        ("parent_iri", "parent_uuid", "expected"),
        [
            ("https://example.com/item/u1", "u1", "https://example.com/item/u2"),
            ("https://example.com/item/fixed", "u1", "urn:uuid:u2"),  # the IRI doesn't contain the uuid
            ("https://example.com/item/u1", "", "urn:uuid:u2"),
        ],
    )
    def test_new_iri_follows_the_parent_pattern(self, parent_iri, parent_uuid, expected):
        assert OOLDGraphDetailTool._derive_new_iri_from_parts(parent_iri, parent_uuid, "u2") == expected


class TestNewEntity:
    def test_entity_is_placed_where_the_user_clicked(self, show_all):
        tool, _ = show_all
        tool._on_node_created({"id": "tmp", "x": 10, "y": 20})
        tool.show_node_details("tmp")  # the new node is selected
        tool._show_create_entity_editor(tool.entity_types["Hobby"])

        tool.new_entity_editor.value = dict(tool.new_entity_editor.value, name="Chess")
        _click(tool, "Save Entity")

        chess = next(e for e in tool.entity_list if e.name == "Chess")
        node = next(n for n in tool.visjs_nodes if n["id"] == chess.get_iri())
        assert (node["x"], node["y"], node["fixed"]) == (10, 20, True)
        assert tool._visible_node_ids is None  # show-all mode stays
        assert tool._pending_node_positions == {}

    def test_prefill_follows_the_schema(self):
        tool = _tool([], [PART_SCHEMA, BOX_SCHEMA])

        tool._show_create_entity_editor(PART_SCHEMA)
        assert tool.new_entity_editor.value == {}

        bare = {"title": "Bare", "type": "object", "properties": {"uuid": {}, "type": {}}}
        tool._show_create_entity_editor(bare)
        assert set(tool.new_entity_editor.value) == {"uuid"}  # no schema IRI to use as type

    def test_cancel(self, physics_tool):
        tool = physics_tool
        tool._on_context_menu_item("node", CIRCLE_SCHEMA_IRI, "create_instance")
        count = len(tool.entity_list)

        _click(tool, "Cancel")

        assert len(tool.entity_list) == count
        assert "Entity creation cancelled" in _detail_text(tool)


@pytest.fixture
def physics_tool(json_physics):
    json_physics["tool"].build_panel()
    return json_physics["tool"]
