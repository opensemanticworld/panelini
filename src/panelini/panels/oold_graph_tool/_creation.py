"""Creating things: instances, properties, subclasses, values and sub-objects, drawn nodes and edges."""

from __future__ import annotations

import json
import uuid
from typing import Any, ClassVar

import panel as pn

# Imported as a module: the class does not exist yet while oold_graph_tool.py imports this mixin.
import panelini.panels.oold_graph_tool.oold_graph_tool as _tool
from panelini.panels.jsoneditor import JsonEditor
from panelini.panels.oold_graph_tool.entity_adapter import (
    EntityAdapter,
)
from panelini.panels.oold_graph_tool.oold_schema_utils import (
    MISSING,
    OOLDSchemaIntrospector,
)
from panelini.panels.oold_graph_tool.utils import (
    _SKIP_FIELDS,
    _cls_node_id,
)


class CreationMixin:
    """Creating things: instances, properties, subclasses, values and sub-objects, drawn nodes and edges. Mixed into ``OOLDGraphDetailTool``."""

    def _field_inner_model_type(self: _tool.OOLDGraphDetailTool, entity: EntityAdapter, field_name: str) -> dict | None:
        """Return the target schema dict if field_name expects a sub-object, else None."""
        prop_info = self.introspector.get_properties(entity.schema)[field_name]
        return self.introspector.resolve_ref(prop_info.ref) if prop_info.ref else None

    def _build_property_create_schema(
        self: _tool.OOLDGraphDetailTool, entity: EntityAdapter, field_name: str
    ) -> tuple[dict, dict]:
        """Build a JSON Schema and start value for a single-property create form."""
        prop_info = self.introspector.get_properties(entity.schema)[field_name]
        cleaned = self._clean_prop_for_editor(prop_info.raw_schema)
        schema = {"type": "object", "properties": {field_name: cleaned}}
        current = entity.get(field_name)
        if current is not None:
            start = {field_name: current}
        else:
            default = prop_info.default if prop_info.default is not MISSING else None
            start = {field_name: default}
        return schema, start

    # -- Schema property creation ------------------------------------------------

    _PROPERTY_DEF_SCHEMA: ClassVar[dict] = {
        "type": "object",
        "title": "New Property",
        "properties": {
            "name": {"type": "string", "description": "Property name (key in the schema)."},
            "type": {
                "type": "string",
                "enum": ["string", "integer", "number", "boolean", "array", "object"],
                "default": "string",
                "description": "JSON Schema type.",
            },
            "description": {
                "type": "string",
                "default": "",
                "description": "Human-readable description.",
            },
            "default": {"description": "Default value (leave empty for none)."},
            "nullable": {
                "type": "boolean",
                "default": True,
                "description": "Wrap in anyOf with null.",
            },
            "items_type": {
                "type": "string",
                "enum": ["string", "integer", "number", "boolean", "object"],
                "default": "string",
                "description": "Element type (only for arrays).",
            },
            "context_iri": {
                "type": "string",
                "default": "",
                "description": "JSON-LD predicate IRI (e.g. ex:HasAge).",
            },
            "is_iri_reference": {
                "type": "boolean",
                "default": False,
                "description": "Mark as @type:@id in JSON-LD context.",
            },
            "x_oold_range": {
                "type": "string",
                "default": "",
                "description": "OO-LD range constraint ($id of target schema).",
            },
        },
        "required": ["name", "type"],
    }

    def _show_create_property_form(self: _tool.OOLDGraphDetailTool, class_node_id: str) -> None:
        """Show a form to define a new property on a class/schema node."""
        schema = self._get_class_for_node_id(class_node_id)
        assert schema is not None  # offered on class nodes only  # noqa: S101
        self._create_prop_class_node_id = class_node_id
        type_name = self.introspector.get_type_name(schema)

        self.oold_detail_col.clear()
        self.oold_detail_col.append(pn.pane.Markdown(f"### Create New Property on **{type_name}**"))

        start_val = {
            "name": "",
            "type": "string",
            "description": "",
            "nullable": True,
            "items_type": "string",
            "context_iri": "",
            "is_iri_reference": False,
            "x_oold_range": "",
        }
        self._create_prop_input = JsonEditor(
            value=start_val,
            options={"schema": self._PROPERTY_DEF_SCHEMA, "startval": start_val},
            compact=True,
            sizing_mode="stretch_width",
        )
        apply_btn = pn.widgets.Button(label="Apply", color="primary", width=100)
        apply_btn.on_click(self._on_create_property_apply)
        cancel_btn = pn.widgets.Button(label="Cancel", color="default", width=100)
        cancel_btn.on_click(self._clear_detail_col)

        self.oold_detail_col.append(self._create_prop_input)
        self.oold_detail_col.append(pn.Row(apply_btn, cancel_btn))
        self.detail_tabs.active = 2

    def _on_create_property_apply(self: _tool.OOLDGraphDetailTool, event: Any) -> None:
        """Apply a new property definition to the class schema."""
        node_id = self._create_prop_class_node_id
        schema = self._get_class_for_node_id(node_id)
        assert schema is not None  # deleting the class clears the form  # noqa: S101

        val = self._create_prop_input.value
        prop_name = (val.get("name") or "").strip()
        if not prop_name:
            print("Property name is required")
            return

        self._save_state()

        prop_schema = self._build_prop_schema_from_form(val)
        schema.setdefault("properties", {})[prop_name] = prop_schema

        self._add_property_to_context(schema, prop_name, val)

        self._apply_schema_text_changes(node_id, schema)
        self.oold_detail_col.clear()

    @staticmethod
    def _build_prop_schema_from_form(val: dict) -> dict:
        """Convert the create-property form values into a JSON Schema property dict."""
        prop_type = val.get("type", "string")
        nullable = val.get("nullable", True)
        description = (val.get("description") or "").strip()
        x_range = (val.get("x_oold_range") or "").strip()

        inner: dict[str, Any] = {}
        if prop_type == "array":
            items_type = val.get("items_type", "string")
            inner = {"type": "array", "items": {"type": items_type}}
        else:
            inner = {"type": prop_type}

        if nullable:
            prop_schema: dict[str, Any] = {"anyOf": [inner, {"type": "null"}], "default": None}
        else:
            prop_schema = dict(inner)

        if "default" in val and val["default"] is not None and val["default"] != "":
            prop_schema["default"] = val["default"]

        if description:
            prop_schema["description"] = description
        if x_range:
            prop_schema["x-oold-range"] = x_range
        return prop_schema

    @classmethod
    def _add_property_to_context(cls: type[_tool.OOLDGraphDetailTool], schema: dict, prop_name: str, val: dict) -> None:
        """Add a JSON-LD context entry for the new property if a context IRI was given."""
        context_iri = (val.get("context_iri") or "").strip()
        if not context_iri:
            return
        entry = {"@id": context_iri, "@type": "@id"} if val.get("is_iri_reference") else {"@id": context_iri}
        cls._set_context_entry(schema, prop_name, entry)

    # -- Schema subclass creation ------------------------------------------------

    _SUBCLASS_DEF_SCHEMA: ClassVar[dict] = {
        "$schema": "https://oo-ld.org/latest/meta/oold-meta-schema.json",
        "type": "object",
        "title": "New Subclass",
        "properties": {
            "$id": {
                "type": "string",
                "description": "Unique IRI identifier for the new schema.",
            },
            "title": {
                "type": "string",
                "description": "Human-readable class name.",
            },
            "description": {
                "type": "string",
                "default": "",
                "description": "Description of the new class.",
            },
            "type": {
                "type": "string",
                "default": "object",
                "enum": ["object"],
                "description": "JSON Schema type (always 'object' for classes).",
                "x-oold-ui-form-hidden": True,
            },
            "allOf": {
                "type": "array",
                "items": {
                    "type": "object",
                    "properties": {"$ref": {"type": "string"}},
                },
                "description": "Parent schema references (inheritance).",
            },
            "@context": {
                "description": "JSON-LD context (inherits parent context by reference).",
                "anyOf": [
                    {"type": "object"},
                    {"type": "string"},
                    {"type": "array", "items": {"anyOf": [{"type": "object"}, {"type": "string"}, {"type": "null"}]}},
                    {"type": "null"},
                ],
            },
            "properties": {
                "type": "object",
                "default": {},
                "description": "Own properties (start empty, add later).",
            },
            "x-oold-instance-rdf-type": {
                "type": "array",
                "items": {"type": "string"},
                "default": [],
                "description": "rdf:type(s) for instances (OO-LD spec section 6.3).",
            },
            "defaultProperties": {
                "type": "array",
                "items": {"type": "string"},
                "default": [],
                "description": "Properties shown by default in forms.",
            },
        },
        "required": ["$id", "title"],
    }

    def _show_create_subclass_form(self: _tool.OOLDGraphDetailTool, parent_node_id: str) -> None:
        """Show a form to create a new subclass inheriting from the given class."""
        parent_schema = self._get_class_for_node_id(parent_node_id)
        assert parent_schema is not None  # offered on class nodes only  # noqa: S101
        self._create_subclass_parent_node_id = parent_node_id
        parent_name = self.introspector.get_type_name(parent_schema)
        parent_id = parent_schema.get("$id") or parent_schema.get("iri") or parent_node_id

        self.oold_detail_col.clear()
        self.oold_detail_col.append(pn.pane.Markdown(f"### Create New Subclass of **{parent_name}**"))

        subclass_id = f"{parent_id.rsplit('.', 1)[0]}Subclass.json" if "." in parent_id else f"{parent_id}/Subclass"
        start_val: dict[str, Any] = {
            "$id": subclass_id,
            "title": f"{parent_name}Subclass",
            "description": "",
            "type": "object",
            "allOf": [{"$ref": parent_id}],
            "@context": [parent_id, {}],
            "properties": {"type": {"type": "string", "default": subclass_id}},
            "x-oold-instance-rdf-type": [subclass_id],
            "defaultProperties": ["type", "name"],
        }

        self._create_subclass_input = JsonEditor(
            value=start_val,
            options={"schema": self._SUBCLASS_DEF_SCHEMA, "startval": start_val},
            compact=True,
            sizing_mode="stretch_width",
        )
        apply_btn = pn.widgets.Button(label="Apply", color="primary", width=100)
        apply_btn.on_click(self._on_create_subclass_apply)
        cancel_btn = pn.widgets.Button(label="Cancel", color="default", width=100)
        cancel_btn.on_click(self._clear_detail_col)

        self.oold_detail_col.append(self._create_subclass_input)
        self.oold_detail_col.append(pn.Row(apply_btn, cancel_btn))
        self.detail_tabs.active = 2

    def _on_create_subclass_apply(self: _tool.OOLDGraphDetailTool, event: Any) -> None:
        """Apply the new subclass schema: register it and rebuild the graph."""
        parent_node_id = self._create_subclass_parent_node_id

        new_schema = self._create_subclass_input.value
        schema_id = (new_schema.get("$id") or "").strip()
        title = (new_schema.get("title") or "").strip()
        if not schema_id or not title:
            print("$id and title are required")
            return

        self._save_state()

        new_schema.setdefault("type", "object")
        new_schema.setdefault("properties", {})
        new_schema["properties"].setdefault("type", {"type": "string", "default": schema_id})

        self.schema_registry[schema_id] = new_schema
        self.schema_registry[title] = new_schema
        self.entity_types[title] = new_schema

        self.introspector = OOLDSchemaIntrospector(self.schema_registry)

        new_node_id = _cls_node_id(new_schema)
        nodes_before = {n["id"] for n in self._full_visjs_nodes}
        self._rebuild_visjs_edges()
        self._reveal_new_schema_nodes(parent_node_id, nodes_before)

        self.visnetwork_panel.nodes = list(self.visjs_nodes)
        self.visnetwork_panel.edges = list(self.visjs_edges)
        self.oold_detail_col.clear()
        self.show_node_details(new_node_id)

    def _show_property_create_form(self: _tool.OOLDGraphDetailTool, entity_id: str, field_name: str) -> None:
        """Show an inline create form for a single property using the panelini JsonEditor."""
        entity = self.entity_dict[entity_id]  # "Create:" is offered on entity nodes only
        self._create_entity_id = entity_id
        self._create_field_name = field_name
        self.oold_detail_col.clear()
        self.oold_detail_col.append(pn.pane.Markdown(f"### Create **{entity.name}**.{field_name}"))

        inner_type = self._field_inner_model_type(entity, field_name)
        self._create_is_subobject = inner_type is not None

        apply_btn = pn.widgets.Button(label="Apply", color="primary", width=100)
        apply_btn.on_click(self._on_property_create_apply)
        cancel_btn = pn.widgets.Button(label="Cancel", color="default", width=100)
        cancel_btn.on_click(self._clear_detail_col)

        if inner_type is not None:
            self._create_inner_type = inner_type
            inner_schema = self._build_editor_schema(inner_type)
            default_values = self._new_instance_defaults(inner_type)
            self._create_input = JsonEditor(
                value=default_values,
                options={"schema": inner_schema, "startval": default_values},
                compact=True,
                sizing_mode="stretch_width",
            )
        else:
            schema, start_val = self._build_property_create_schema(entity, field_name)
            self._create_input = JsonEditor(
                value=start_val,
                options={"schema": schema, "startval": start_val},
                compact=True,
                sizing_mode="stretch_width",
            )

        self.oold_detail_col.append(self._create_input)
        self.oold_detail_col.append(pn.Row(apply_btn, cancel_btn))
        self.detail_tabs.active = 2

    def _on_property_create_apply(self: _tool.OOLDGraphDetailTool, event: Any) -> None:
        """Apply a newly created field value; routes to sub-object, IRI edge, or typed literal."""
        entity = self.entity_dict[self._create_entity_id]  # deleting the entity clears the form
        field_name = self._create_field_name
        _base_type, is_list, _ = self.introspector.classify_property(
            self.introspector.get_properties(entity.schema)[field_name]
        )
        if self._create_is_subobject:
            self._create_subobject(entity, field_name, is_list)
        else:
            self._create_property_value(entity, field_name, is_list)

    def _create_subobject(
        self: _tool.OOLDGraphDetailTool, entity: EntityAdapter, field_name: str, is_list: bool
    ) -> None:
        """Embed the sub-object from the create form and register it as a graph node."""
        data = self._create_input.value
        if not data:  # the user emptied the form
            return
        self._save_state()
        inner_type = self._create_inner_type
        sub_obj = EntityAdapter(data, inner_type, self.introspector.get_type_name(inner_type), self.schema_registry)
        entity.set(field_name, [*(entity.get(field_name) or []), sub_obj.data] if is_list else sub_obj.data)

        sub_iri = sub_obj.get_iri()
        if sub_iri:  # sub-objects without uuid/id stay embedded values, like when expanding a list
            self.entity_list.append(sub_obj)
            self.entity_dict[sub_iri] = sub_obj
            self._full_visjs_nodes.append(self._entity_node(sub_obj))
            if self._visible_node_ids is not None:
                self._visible_node_ids.add(sub_iri)
        self._full_sync_after_edit(replace_nodes=True)
        self.oold_detail_col.clear()

    def _create_property_value(
        self: _tool.OOLDGraphDetailTool, entity: EntityAdapter, field_name: str, is_list: bool
    ) -> None:
        """Set the value from the create form: IRI references become edges, other values literal nodes."""
        raw = self._create_input.value.get(field_name)
        if isinstance(raw, str):
            raw = raw.strip()
        if raw is None or raw == "" or raw == []:  # nothing entered
            return

        new_node_ids: list[str] = []
        if self._is_iri_field(entity, field_name):
            iri_values = [v for v in (raw if isinstance(raw, list) else [raw]) if isinstance(v, str) and v.strip()]
            new_val: Any = iri_values if is_list else iri_values[0]
            known_ids = set(self.entity_dict) | {_cls_node_id(c) for c in self.entity_types.values()}
            new_node_ids = [v for v in iri_values if v in known_ids]  # external IRIs get no node
        else:
            try:
                new_val = self._deserialize_property_value(entity, field_name, raw)
            except ValueError as exc:  # e.g. "abc" for a number: keep the form open
                print(f"Error creating {entity.name}.{field_name}: {exc}")
                return
            base_lit_id = f"{entity.get_iri()}#{field_name}"
            count = len(raw) if isinstance(raw, list) else 1
            new_node_ids = [base_lit_id] + [f"{base_lit_id}_{i}" for i in range(1, count)]

        self._save_state()
        entity.set(field_name, new_val)
        if self._visible_node_ids is not None:
            self._visible_node_ids.update(new_node_ids)
        self._full_sync_after_edit(replace_nodes=True)
        self.oold_detail_col.clear()

    def _on_node_created(self: _tool.OOLDGraphDetailTool, node_data: dict[str, Any]) -> None:
        """Pin a freshly placed node and store its position for later entity creation.

        Called after the user clicks in the canvas during addNodeMode.
        The node already exists in vis-network's DataSet at this point, so
        update_nodes() with fixed=True takes immediate effect.
        """
        node_id, x, y = node_data["id"], node_data.get("x"), node_data.get("y")
        # Pin the temp node so it doesn't drift while the user fills the form
        self.visnetwork_panel.update_nodes([{"id": node_id, "x": x, "y": y, "fixed": True}])
        # Store position so on_new_entity_save can place the entity node here
        self._pending_node_positions[node_id] = {"x": x, "y": y}

    @staticmethod
    def _derive_new_iri_from_parts(parent_iri: str, parent_uuid: str, new_uuid: str) -> str:
        """Derive a new IRI by replacing the parent UUID in the parent IRI."""
        if parent_uuid and parent_iri and parent_uuid in parent_iri:
            return parent_iri.replace(parent_uuid, new_uuid, 1)
        return f"urn:uuid:{new_uuid}"

    def _derive_new_iri(self: _tool.OOLDGraphDetailTool, parent_entity: EntityAdapter, new_uuid: str) -> str:
        """Derive a new IRI for a duplicated entity based on its parent's IRI pattern."""
        parent_iri = parent_entity.get_iri()
        parent_uuid = parent_entity.get("uuid", "")
        return self._derive_new_iri_from_parts(parent_iri, parent_uuid, new_uuid)

    def _reassign_and_register_subobjects(
        self: _tool.OOLDGraphDetailTool, entity: EntityAdapter, origin_of: dict[str, str] | None = None
    ) -> None:
        """Recursively give each sub-object a new UUID and register it as a standalone entity.

        Called after deep-copying a parent entity so that embedded sub-objects don't share
        IRIs with the originals. A copy is only shown when the sub-object it was copied from is
        visible; ``origin_of`` collects ``{copy_iri: origin_iri}``.
        """
        if origin_of is None:
            origin_of = {}
        for field_name, prop_info in self.introspector.get_properties(entity.schema).items():
            inner_type = self._field_inner_model_type(entity, field_name)
            val = entity.get(field_name)
            # Only embedded sub-objects; ranged fields hold IRIs of standalone entities
            if field_name in _SKIP_FIELDS or prop_info.range or inner_type is None or not val:
                continue
            is_list = isinstance(val, list)
            inner_type_name = self.introspector.get_type_name(inner_type)
            new_items = []
            for sub_data in val if is_list else [val]:  # embedded sub-objects are plain dicts
                old_uuid = sub_data.get("uuid", "")
                old_iri = sub_data.get("id") or sub_data.get("@id", "")
                new_sub_uuid = str(uuid.uuid4())
                new_data = {k: v for k, v in sub_data.items() if k not in ("id", "@id", "__iris__")}
                new_data["uuid"] = new_sub_uuid
                new_data["id"] = self._derive_new_iri_from_parts(old_iri, old_uuid, new_sub_uuid)
                new_sub = EntityAdapter(new_data, inner_type, inner_type_name, self.schema_registry)
                self._reassign_and_register_subobjects(new_sub, origin_of)  # nested sub-objects
                # Register as a standalone entity so the graph shows it
                sub_iri = new_sub.get_iri()
                self.entity_list.append(new_sub)
                self.entity_dict[sub_iri] = new_sub
                self._full_visjs_nodes.append(self._entity_node(new_sub))
                origin_of[sub_iri] = old_iri
                if self._visible_node_ids is not None and old_iri in self._visible_node_ids:
                    self._visible_node_ids.add(sub_iri)
                new_items.append(new_sub.data)
            entity.set(field_name, new_items if is_list else new_items[0])

    def on_nodes_duplicated(self: _tool.OOLDGraphDetailTool, duplicated_nodes: list[dict[str, Any]]) -> None:
        """Callback when nodes are duplicated via Ctrl+drag.

        Creates a deep copy of each entity with a new UUID and "<name> (copy)" label.
        The JS side passes the *duplicated* node dict (temp ID), not the original IRI,
        so we look up the source entity by label + type.
        """
        self._save_state()  # save BEFORE mutations so undo restores the pre-copy state
        origin_of: dict[str, str] = {}  # {copy_iri: origin_iri}, also for the copied sub-objects
        visible_edges_before = None if self._visible_edge_keys is None else set(self._visible_edge_keys)

        for dup_node in duplicated_nodes:
            entity_type_name = dup_node.get("entity_type", "")
            if entity_type_name not in self.entity_types:  # class, field and literal nodes are not copied
                continue

            entity_type = self.entity_types[entity_type_name]
            base_name = dup_node.get("label", "Copy")
            unique_name = self._generate_unique_name(base_name)

            # dup_node.id is a JS-generated temp ID, not an IRI --find the source by its label
            # (entity node labels are always the entity name)
            parent_entity = next(e for e in self.entity_list if e.type_name == entity_type_name and e.name == base_name)
            new_uuid = str(uuid.uuid4())
            entity_data = json.loads(json.dumps(parent_entity.data, default=str))
            entity_data.pop("id", None)
            entity_data.pop("__iris__", None)
            entity_data["uuid"] = new_uuid
            entity_data["name"] = unique_name
            entity_data["id"] = self._derive_new_iri(parent_entity, new_uuid)
            entity_data["initialized_from"] = parent_entity.get_iri()
            new_entity = EntityAdapter(entity_data, entity_type, entity_type_name, self.schema_registry)
            # Deep-copy sub-objects: give each a new UUID and register as standalone entity
            origin_of[new_entity.get_iri()] = parent_entity.get_iri()
            self._reassign_and_register_subobjects(new_entity, origin_of)

            new_iri = new_entity.get_iri()
            self.entity_list.append(new_entity)
            self.entity_dict[new_iri] = new_entity

            new_visjs_node = {
                "id": new_iri,
                "label": unique_name,
                "shape": "ellipse",
                "entity_type": entity_type_name,
                "color": self._get_color_for_type(entity_type_name),
                "x": dup_node.get("x"),
                "y": dup_node.get("y"),
                "fixed": dup_node.get("fixed", True),
            }
            # Must add to _full_visjs_nodes: _rebuild_visjs_edges starts from that list.
            self.visjs_nodes.append(new_visjs_node)
            self._full_visjs_nodes.append(dict(new_visjs_node))

            # Keep new node visible when expansion mode is active
            if self._visible_node_ids is not None:
                self._visible_node_ids.add(new_iri)

        # The copies show what their origins show, and nothing else
        self._mirror_origin_visibility(origin_of)
        # replace_nodes=True removes the phantom temp node the JS side injected
        self._full_sync_after_edit(
            replace_nodes=True,
            reveal_edge=lambda key: (
                (key[2] == "InitializedFrom" and origin_of.get(key[0]) == key[1])  # the link to the origin
                or self._origin_edge_key(key, origin_of) in (visible_edges_before or ())
            ),
        )

    @staticmethod
    def _origin_id(node_id: str, origin_of: dict[str, str]) -> str:
        """The node a copied node (or one of its value nodes ``<iri>#<field>``) was copied from."""
        if node_id in origin_of:
            return origin_of[node_id]
        head, sep, tail = node_id.partition("#")
        return f"{origin_of[head]}#{tail}" if sep and head in origin_of else node_id

    def _origin_edge_key(
        self: _tool.OOLDGraphDetailTool, key: tuple[str, str, str], origin_of: dict[str, str]
    ) -> tuple[str, str, str]:
        """Map an edge key to the key of the edge it was copied from."""
        return self._origin_id(key[0], origin_of), self._origin_id(key[1], origin_of), key[2]

    def _mirror_origin_visibility(self: _tool.OOLDGraphDetailTool, origin_of: dict[str, str]) -> None:
        """Show the value nodes of copies whose origin value nodes are visible."""
        if self._visible_node_ids is None:
            return
        for copy_iri, origin_iri in origin_of.items():
            prefix = f"{origin_iri}#"
            self._visible_node_ids.update(
                f"{copy_iri}#{nid[len(prefix) :]}" for nid in list(self._visible_node_ids) if nid.startswith(prefix)
            )

    def on_edge_created(self: _tool.OOLDGraphDetailTool, edge_data: dict[str, Any]) -> None:
        """Callback when an edge is created via manipulation controls.

        Shows a popup dialog to help set the correct property in the origin node.

        Args:
            edge_data: The newly created edge dict with 'from' and 'to' keys
        """
        # Edges can be drawn from any node; only entities have properties to set
        source_entity = self.entity_dict.get(str(edge_data["from"]))
        object_properties = self._get_object_properties(source_entity) if source_entity else []
        if source_entity is None or not object_properties:  # e.g. from a class node or to a type w/o IRI fields
            self._discard_drawn_edge()
            return
        self._show_edge_property_dialog(source_entity, str(edge_data["to"]), object_properties)

    def _discard_drawn_edge(self: _tool.OOLDGraphDetailTool) -> None:
        """Remove an edge the user drew in the browser by resending the tool's edges (which lack it)."""
        self.visnetwork_panel.edges = list(self.visjs_edges)

    def _get_object_properties(self: _tool.OOLDGraphDetailTool, entity: EntityAdapter) -> list[dict[str, Any]]:
        """Get the properties of ``entity`` that hold IRI references to other nodes.

        Embedded sub-object fields (``$ref`` without an IRI @context mapping) are excluded:
        an edge target IRI can't be stored in them.

        Returns:
            list of dicts with 'name', 'type', 'description' and 'is_list' per property
        """
        object_props = []
        for prop_name, prop_info in self.introspector.get_properties(entity.schema).items():
            if prop_name in ("id", "type", "__iris__", "uuid") or not self.introspector.is_iri_field(
                entity.schema, prop_name
            ):
                continue
            _base_type, is_list, _ = self.introspector.classify_property(prop_info)
            target = self.introspector.resolve_ref(prop_info.range) if prop_info.range else None
            type_label = self.introspector.get_type_name(target) if target else "IRI"
            object_props.append({
                "name": prop_name,
                "type": f"list[{type_label}]" if is_list else type_label,
                "description": prop_info.description or "",
                "is_list": is_list,
            })
        return object_props

    def _show_edge_property_dialog(
        self: _tool.OOLDGraphDetailTool,
        source_entity: EntityAdapter,
        target_iri: str,
        object_properties: list[dict[str, Any]],
    ) -> None:
        """Show a dialog to select which property should be set for the new edge.

        Args:
            source_entity: The source entity to update
            target_iri: The IRI of the target node
            object_properties: list of available object properties
        """
        # Create a modal dialog
        dialog_content = pn.Column()

        dialog_content.append(pn.pane.Markdown("### Set Property for New Edge"))
        dialog_content.append(
            pn.pane.Markdown(
                f"**From:** {source_entity.name}\n\n"
                f"**To:** {target_iri}\n\n"
                f"Select which property in the source entity should reference the target:"
            )
        )

        # Create options for the select widget
        property_options = {}
        for prop_info in object_properties:
            label = f"{prop_info['name']} ({prop_info['type']})"
            if prop_info["description"]:
                label += f" - {prop_info['description']}"
            property_options[label] = prop_info["name"]

        property_select = pn.widgets.Select(label="Property", options=property_options, width=500)

        # Show current value of selected property
        current_value_pane = pn.pane.Markdown("")

        def show_current_value(prop_name: str) -> None:
            current_value_pane.object = f"**Current value:** `{source_entity.data.get(prop_name)}`"

        property_select.param.watch(lambda event: show_current_value(event.new), "value")
        show_current_value(property_select.value)  # the dialog is only shown with at least one property

        dialog_content.append(property_select)
        dialog_content.append(current_value_pane)

        # Action selection: add to list or replace
        action_select = pn.widgets.RadioButtonGroup(
            label="Action", options=["Append to list", "Replace value"], value="Append to list", width=300
        )
        dialog_content.append(action_select)

        # Buttons
        button_row = pn.Row()

        apply_button = pn.widgets.Button(label="Apply", color="primary", width=100)

        cancel_button = pn.widgets.Button(label="Cancel", color="default", width=100)

        button_row.append(apply_button)
        button_row.append(cancel_button)
        dialog_content.append(button_row)

        # Store dialog reference
        self._edge_dialog = pn.Card(
            dialog_content, title="Configure Edge Property", width=600, collapsed=False, header_background="#4CAF50"
        )

        # Add dialog to the detail column
        self.oold_detail_col.clear()
        self.oold_detail_col.append(self._edge_dialog)

        # Switch to OO-LD Details tab
        self.detail_tabs.active = 2

        # Define button callbacks
        def on_apply(event):
            """Apply the property change."""
            prop_name = property_select.value
            self._save_state()

            is_list = next(p["is_list"] for p in object_properties if p["name"] == prop_name)
            if not is_list:
                new_value: Any = target_iri  # a single reference is always replaced
            elif action_select.value == "Append to list":
                new_value = [*(source_entity.data.get(prop_name) or []), target_iri]
            else:
                new_value = [target_iri]
            source_entity.set(prop_name, new_value)
            self._full_sync_after_edit()

            # Close dialog
            self.oold_detail_col.clear()
            self.oold_detail_col.append(pn.pane.Markdown(f"✓ Property **{prop_name}** updated successfully"))

        def on_cancel(event):
            """Cancel and close dialog."""
            self._discard_drawn_edge()

            self.oold_detail_col.clear()
            self.oold_detail_col.append(pn.pane.Markdown("Edge creation cancelled"))

        apply_button.on_click(on_apply)
        cancel_button.on_click(on_cancel)

    def _generate_unique_name(self: _tool.OOLDGraphDetailTool, base_name: str) -> str:
        """Generate a unique name by appending _copy, _copy_2, etc.

        Args:
            base_name: The base name to make unique

        Returns:
            A unique name not used by any existing entity
        """
        existing_names = {entity.name for entity in self.entity_list}

        # Try "base_name (copy)", "base_name (copy 2)", etc.
        candidate = f"{base_name} (copy)"
        counter = 2
        while candidate in existing_names:
            candidate = f"{base_name} (copy {counter})"
            counter += 1

        return candidate

    def _new_instance_defaults(self: _tool.OOLDGraphDetailTool, schema: dict) -> dict[str, Any]:
        """Prefilled values for a new instance of ``schema``: a uuid, the matching ``urn:uuid`` IRI,
        a placeholder name and the type IRI, each only if the schema has that field (and an IRI)."""
        new_uuid = str(uuid.uuid4())
        candidates = {
            "uuid": new_uuid,
            "id": f"urn:uuid:{new_uuid}",
            "name": f"New{self.introspector.get_type_name(schema)}",
            "type": schema.get("$id") or schema.get("iri"),
        }
        props = self.introspector.get_properties(schema)
        return {key: value for key, value in candidates.items() if key in props and value}

    def _show_create_entity_editor(self: _tool.OOLDGraphDetailTool, entity_type: dict) -> None:
        """Show the JSON editor UI for creating a new entity of entity_type (schema dict)."""
        entity_type_name = self.introspector.get_type_name(entity_type)
        self.oold_detail_col.clear()
        self.oold_detail_col.append(pn.pane.Markdown(f"### Create New {entity_type_name}"))

        default_values = self._new_instance_defaults(entity_type)

        schema = self._build_editor_schema(entity_type)
        self.new_entity_editor = JsonEditor(
            value=default_values,
            options={"schema": schema, "startval": default_values},
            compact=True,
            sizing_mode="stretch_width",
        )
        self.new_entity_save_button = pn.widgets.Button(label="Save Entity", color="primary", width=150)
        self.new_entity_save_button.on_click(self.on_new_entity_save)
        self.new_entity_cancel_button = pn.widgets.Button(label="Cancel", color="default", width=150)
        self.new_entity_cancel_button.on_click(self.on_new_entity_cancel)
        self._new_entity_type = entity_type

        self.oold_detail_col.append(self.new_entity_editor)
        self.oold_detail_col.append(pn.Row(self.new_entity_save_button, self.new_entity_cancel_button))
        self.detail_tabs.active = 2

    def on_new_entity_save(self: _tool.OOLDGraphDetailTool, event: Any) -> None:
        """Callback when the 'Save Entity' button is clicked.

        Creates the new entity, adds it to all data structures, and updates the visualization.

        Args:
            event: Button click event
        """
        self._save_state()  # before mutating, so undo removes the new entity

        # Get the entity data from editor
        entity_data = self.new_entity_editor.value
        entity_type = self._new_entity_type
        entity_type_name = self.introspector.get_type_name(entity_type)

        print(f"Creating new entity of type {entity_type_name}: {entity_data}")

        # Ensure the entity has an IRI so it can be referenced by edges
        if not entity_data.get("id") and not entity_data.get("@id"):
            fallback_uuid = entity_data.get("uuid", str(uuid.uuid4()))
            entity_data["id"] = f"urn:uuid:{fallback_uuid}"

        # Create the entity instance
        new_entity = EntityAdapter(entity_data, entity_type, entity_type_name, self.schema_registry)
        entity_iri = new_entity.get_iri()

        # Add to entity_list and entity_dict
        self.entity_list.append(new_entity)
        self.entity_dict[entity_iri] = new_entity

        # Create visjs node for the new entity, preserving the cursor position if available
        node_label = entity_data.get("name", entity_iri)
        pending_pos = self._pending_node_positions.pop(self._new_entity_node_id, {})
        new_visjs_node = {
            "id": entity_iri,
            "label": node_label,
            "shape": "ellipse",
            "entity_type": entity_type_name,  # metadata for duplication
            "color": self._get_color_for_type(entity_type_name),
            **({k: v for k, v in pending_pos.items() if v is not None}),
            **({"fixed": True} if pending_pos else {}),
        }
        self.visjs_nodes.append(new_visjs_node)
        self._full_visjs_nodes.append(dict(new_visjs_node))

        if self._visible_node_ids is not None:
            self._visible_node_ids.add(entity_iri)

        # Full sync to update RDF graph and edges
        self._full_sync_after_edit(replace_nodes=True)

        # Clear the creation UI and show success message
        self.oold_detail_col.clear()
        self.oold_detail_col.append(pn.pane.Markdown(f"### ✓ Entity Created Successfully\n\nIRI: `{entity_iri}`"))
        self.oold_detail_col.append(pn.pane.Markdown(f"The new {entity_type_name} has been added to the graph."))

    def on_new_entity_cancel(self: _tool.OOLDGraphDetailTool, event: Any) -> None:
        """Callback when the 'Cancel' button is clicked during entity creation.

        Clears the creation UI.

        Args:
            event: Button click event
        """
        self.oold_detail_col.clear()
        self.oold_detail_col.append(pn.pane.Markdown("### Entity creation cancelled"))
