"""Node detail forms: OO-LD form, Text tab, property and literal forms, multi-node table."""

from __future__ import annotations

import json
import math
from enum import Enum
from typing import Any

import pandas as pd
import panel as pn

# Imported as a module: the class does not exist yet while oold_graph_tool.py imports this mixin.
import panelini.panels.oold_graph_tool.oold_graph_tool as _tool
from panelini.panels.oold_graph_tool.entity_adapter import (
    EntityAdapter,
)
from panelini.panels.oold_graph_tool.oold_schema_utils import (
    OOLDSchemaIntrospector,
)
from panelini.panels.oold_graph_tool.utils import (
    _OOLD_META_SCHEMA,
    _SKIP_FIELDS,
    _cls_node_id,
    _infer_je_schema,
)


class EditingMixin:
    """Node detail forms: OO-LD form, Text tab, property and literal forms, multi-node table. Mixed into ``OOLDGraphDetailTool``."""

    # ===== Schema helpers for the OO-LD editor =====

    def _build_editor_schema(
        self: _tool.OOLDGraphDetailTool, entity_schema: dict, _seen: frozenset[int] = frozenset()
    ) -> dict:
        """Build a JSON Schema suitable for panelini JsonEditor from an OO-LD schema.

        Resolves inherited properties via allOf and strips OO-LD extensions
        (@context, $ref to OO-LD IRIs, x-oold-*, defaultProperties). List items that embed a
        registered class are expanded to that class' editor schema (``_seen`` stops cycles).
        """
        seen = _seen | {id(entity_schema)}
        props = self.introspector.get_properties(entity_schema)
        schema_props = {}
        required_names = []
        for name, info in props.items():
            schema_props[name] = self._clean_prop_for_editor(info.raw_schema, seen)
            if info.required:
                required_names.append(name)
        result: dict[str, Any] = {"type": "object", "properties": schema_props}
        title = entity_schema.get("title")
        if title:
            result["title"] = title
        if required_names:
            result["required"] = required_names
        return result

    def _embedded_class_schema(
        self: _tool.OOLDGraphDetailTool, prop: dict, items: dict, seen: frozenset[int]
    ) -> dict | None:
        """The registered class a list property embeds its items from, or None.

        IRI references (``range``), unknown references and classes already being expanded
        (a cycle) are not embedded.
        """
        ref = items.get("$ref")
        if not isinstance(ref, str) or prop.get("x-oold-range") or prop.get("range"):
            return None
        if items.get("x-oold-range") or items.get("range"):
            return None
        target = self.introspector.resolve_ref(ref)
        return target if target is not None and id(target) not in seen else None

    def _clean_items_for_editor(self: _tool.OOLDGraphDetailTool, prop: dict, items: dict, seen: frozenset[int]) -> dict:
        """Editor schema of a list property's items: the embedded class, or the items without OO-LD extensions."""
        embedded = self._embedded_class_schema(prop, items, seen)
        if embedded is not None:  # sub-objects: predefined keys instead of a bare object
            return self._build_editor_schema(embedded, seen)
        cleaned = {ik: iv for ik, iv in items.items() if ik != "$ref" and not ik.startswith(("x-oold-", "@"))}
        if not cleaned.get("type"):
            cleaned["type"] = "object"
        return cleaned

    def _clean_prop_for_editor(
        self: _tool.OOLDGraphDetailTool, prop: dict, _seen: frozenset[int] = frozenset()
    ) -> dict:
        """Strip OO-LD extensions and unresolvable $ref from a property schema."""
        result: dict[str, Any] = {}
        for k, v in prop.items():
            if k.startswith(("x-oold-", "@")) or k == "$ref":
                continue
            if k == "items" and isinstance(v, dict):
                result[k] = self._clean_items_for_editor(prop, v, _seen)
            elif k == "anyOf" and isinstance(v, list):
                non_null = [b for b in v if not (isinstance(b, dict) and b.get("type") == "null")]
                if len(non_null) == 1 and isinstance(non_null[0], dict):
                    inner = self._clean_prop_for_editor(non_null[0], _seen)
                    for ik, iv in inner.items():
                        if ik not in result:
                            result[ik] = iv
                else:
                    result[k] = [self._clean_prop_for_editor(b, _seen) if isinstance(b, dict) else b for b in v]
            else:
                result[k] = v
        if "type" not in result and "anyOf" not in result:
            result["type"] = "string"
        return result

    def _restore_persistent_oold_widgets(self: _tool.OOLDGraphDetailTool) -> None:
        """Ensure persistent OO-LD Form widgets are in the column (context menus may clear it)."""
        if self._oold_header not in list(self.oold_detail_col):
            self.oold_detail_col.clear()
            self.oold_detail_col.extend([self._oold_header, self.current_node_oold_editor, self._oold_btn_row])

    def show_node_details(self: _tool.OOLDGraphDetailTool, node_id: Any) -> None:
        """Override the method to show node details in the side panel in a OO-LD-specific fashion"""

        prev_active = self.detail_tabs.active
        super().show_node_details(node_id)
        self.detail_tabs.active = prev_active
        self._default_detail_tab_once()
        self._restore_persistent_oold_widgets()

        # Determine node kind and gather data
        class_schema = self._get_class_for_node_id(node_id)
        if class_schema is not None:
            type_name = self.introspector.get_type_name(class_schema)
            self._class_form_node_id = node_id
            self._oold_form_kind = "class"
            self._oold_header.object = f"### {type_name} (Class)"
            self.current_node_oold_editor.set_schema(self._SUBCLASS_DEF_SCHEMA, startval=class_schema)
            self._oold_jump_btn.visible = False
            self._update_text_tab(class_schema, json_schema=_OOLD_META_SCHEMA, node_id=node_id, node_kind="class")
            return

        field_parts = self._parse_field_node_id(node_id)
        if field_parts is not None:
            cls_nid, field_name = field_parts
            self._show_field_node_form(node_id, cls_nid, field_name)
            return

        parsed = self._parent_of_literal(node_id)
        if parsed is not None:
            entity_iri, field_name = parsed
            self._show_instance_property_form(node_id, entity_iri, field_name)
            return

        _node_entity = self.entity_dict.get(node_id)
        _node_type_label = _node_entity.type_name if _node_entity else "Unknown"
        current_entity = self.entity_dict.get(node_id, None)

        if current_entity is not None:
            schema = self._build_editor_schema(current_entity.schema)
            self._current_single_node_id = node_id
            self._oold_form_kind = "entity"
            self._oold_header.object = f"### Node ID: {node_id} of type {_node_type_label}"
            self.current_node_oold_editor.set_schema(schema, startval=current_entity.data)
            self._oold_jump_btn.visible = False
            self._update_text_tab(current_entity.data, json_schema=schema, node_id=node_id, node_kind="entity")
        else:
            self._new_entity_node_id = node_id
            self._oold_form_kind = "create_entity"
            self._oold_header.object = f"### Node ID: {node_id} of type {_node_type_label}"
            self.current_node_oold_editor.set_schema({"type": "object", "properties": {}}, startval={})
            self._oold_jump_btn.visible = False

    def _default_detail_tab_once(self: _tool.OOLDGraphDetailTool) -> None:
        """On the very first node click, switch to OO-LD Form. After that, preserve the user's tab."""
        if not self._detail_tab_initialized:
            self._detail_tab_initialized = True
            self.detail_tabs.active = 2

    def _on_oold_form_apply(self: _tool.OOLDGraphDetailTool, event: Any) -> None:
        """Unified apply handler for the persistent OO-LD Form editor."""
        kind = self._oold_form_kind
        new_val = self.current_node_oold_editor.value
        if kind == "class":
            self._save_state()
            self._apply_schema_text_changes(self._class_form_node_id, new_val)
        elif kind == "field":
            self._on_field_form_apply(event)
        elif kind == "instance_prop":
            self._on_instance_property_apply(event)
        elif kind == "entity":
            self._save_state()
            self._apply_entity_data_changes(self._current_single_node_id, new_val)
        # Nothing selected yet, or a not-yet-created node: nothing to apply

    def _apply_entity_data_changes(self: _tool.OOLDGraphDetailTool, node_id: str, new_data: dict) -> None:
        """Apply edited entity data from the OO-LD Form back to the entity."""
        entity = self.entity_dict[node_id]
        _internal = {"id", "__iris__"} | _SKIP_FIELDS
        entity_props = self.introspector.get_properties(entity.schema)
        self._set_entity_props_from_dict(entity, new_data, entity_props, _internal)
        self._clear_removed_optional_props(entity, new_data, entity_props, _internal)
        self._full_sync_after_edit(replace_nodes=True)

    def _update_text_tab(
        self: _tool.OOLDGraphDetailTool,
        data: dict,
        json_schema: dict | None = None,
        *,
        node_id: str | None = None,
        node_kind: str | None = None,
    ) -> None:
        """Update the persistent Text tab editor with new data."""
        self._text_tab_node_id = node_id
        self._text_tab_node_kind = node_kind
        self.current_text_editor.value = json.dumps(data, indent=2, default=str)
        self.current_text_editor.json_schema = json_schema

    def _on_text_apply(self: _tool.OOLDGraphDetailTool, event: Any) -> None:
        """Apply changes from the Text tab Monaco editor."""
        try:
            new_data = json.loads(self.current_text_editor.value)
        except json.JSONDecodeError as e:
            print(f"Invalid JSON: {e}")
            return

        node_id = self._text_tab_node_id
        node_kind = self._text_tab_node_kind
        # Nothing selected yet, or the node was deleted while the Text tab still shows it
        if node_id is None or node_id not in {n["id"] for n in self._full_visjs_nodes}:
            return

        self._save_state()

        if node_kind == "class":
            self._apply_schema_text_changes(node_id, new_data)
        elif node_kind == "field":
            self._apply_field_text_changes(node_id, new_data)
        elif node_kind == "instance_prop":
            self._apply_instance_prop_text_changes(node_id, new_data)
        else:
            self._apply_entity_text_changes(node_id, new_data)

    # -- Field node editing (property sub-schema) --------------------------------

    def _parse_field_node_id(self: _tool.OOLDGraphDetailTool, node_id: str) -> tuple[str, str] | None:
        """Parse a field node ID into (class_node_id, field_name), or None."""
        sep = "#field_"
        idx = node_id.find(sep)
        if idx < 0:
            return None
        for n in self._full_visjs_nodes:
            if n["id"] == node_id and n.get("node_kind") == "field":
                return node_id[:idx], node_id[idx + len(sep) :]
        return None

    def _show_field_node_form(self: _tool.OOLDGraphDetailTool, node_id: str, cls_nid: str, field_name: str) -> None:
        """Update persistent widgets for editing a property's sub-schema."""
        parent_schema = self._get_class_for_node_id(cls_nid)
        assert parent_schema is not None  # field nodes are removed with their class  # noqa: S101

        prop_sub_schema = parent_schema.get("properties", {}).get(field_name, {})

        ctx_entry = self._extract_context_entry(parent_schema, field_name)
        edit_value: dict[str, Any] = dict(prop_sub_schema)
        if ctx_entry is not None:
            edit_value["_context_entry"] = ctx_entry

        self._field_form_node_id = node_id
        self._field_form_cls_nid = cls_nid
        self._field_form_field_name = field_name
        self._oold_form_kind = "field"

        parent_name = self.introspector.get_type_name(parent_schema)
        self._oold_header.object = f"### Property **{field_name}** on {parent_name}"
        field_schema = self._build_field_edit_schema(edit_value)
        self.current_node_oold_editor.set_schema(field_schema, startval=edit_value)
        self._oold_jump_btn.visible = False
        self._update_text_tab(edit_value, node_id=node_id, node_kind="field")

    @staticmethod
    def _extract_context_entry(schema: dict, prop_name: str) -> Any:
        """Extract the JSON-LD @context entry for a property, or None."""
        ctx = schema.get("@context")
        if isinstance(ctx, dict):
            return ctx.get(prop_name)
        if isinstance(ctx, list):
            for item in ctx:
                if isinstance(item, dict) and prop_name in item:
                    return item[prop_name]
        return None

    @staticmethod
    def _build_field_edit_schema(edit_value: dict) -> dict:
        """Build a json-editor compatible schema from a property sub-schema value."""
        props: dict[str, Any] = {}
        for key, val in edit_value.items():
            props[key] = _infer_je_schema(val)
        return {
            "type": "object",
            "title": "Property Definition",
            "properties": props,
            "additionalProperties": True,
        }

    def _on_field_form_apply(self: _tool.OOLDGraphDetailTool, event: Any) -> None:
        """Apply the edited property sub-schema from the OO-LD Form."""
        self._save_state()
        self._apply_field_changes(
            self._field_form_cls_nid, self._field_form_field_name, self.current_node_oold_editor.value
        )

    def _apply_field_changes(self: _tool.OOLDGraphDetailTool, cls_nid: str, field_name: str, new_data: dict) -> None:
        """Write an edited property sub-schema (and its @context entry) back to the class schema."""
        parent_schema = self._get_class_for_node_id(cls_nid)
        assert parent_schema is not None  # field nodes are removed with their class  # noqa: S101
        ctx_entry = new_data.pop("_context_entry", None)
        parent_schema.setdefault("properties", {})[field_name] = new_data
        if ctx_entry is not None:
            self._set_context_entry(parent_schema, field_name, ctx_entry)
        self._apply_schema_text_changes(cls_nid, parent_schema)

    @staticmethod
    def _set_context_entry(schema: dict, prop_name: str, entry: Any) -> None:
        """Write a JSON-LD @context entry for a property."""
        ctx = schema.get("@context")
        if isinstance(ctx, list):
            for item in ctx:
                if isinstance(item, dict) and prop_name in item:
                    item[prop_name] = entry
                    return
            ctx_dicts = [c for c in ctx if isinstance(c, dict)]
            if ctx_dicts:
                ctx_dicts[-1][prop_name] = entry
            else:
                ctx.append({prop_name: entry})
        elif isinstance(ctx, dict):
            ctx[prop_name] = entry
        else:
            schema["@context"] = {prop_name: entry}

    # -- Instance property node editing ------------------------------------------

    def _show_instance_property_form(
        self: _tool.OOLDGraphDetailTool, node_id: str, entity_iri: str, field_name: str
    ) -> None:
        """Update persistent widgets for editing a single instance property value."""
        entity = self.entity_dict[entity_iri]  # checked by _parent_of_literal

        all_props = self.introspector.get_properties(entity.schema)
        prop_info = all_props.get(field_name)
        prop_schema = self._clean_prop_for_editor(prop_info.raw_schema) if prop_info else {}

        current_value = entity.get(field_name)
        wrapped_value = {field_name: current_value}
        wrapped_schema = {
            "type": "object",
            "properties": {field_name: prop_schema},
        }

        self._inst_prop_node_id = node_id
        self._inst_prop_entity_iri = entity_iri
        self._inst_prop_field_name = field_name
        self._oold_form_kind = "instance_prop"

        entity_name = entity.name or entity_iri
        self._oold_header.object = f"### Property **{field_name}** on {entity_name}"
        self.current_node_oold_editor.set_schema(wrapped_schema, startval=wrapped_value)

        cls_nid = _cls_node_id(entity.schema)
        field_nid = f"{cls_nid}#field_{field_name}"
        self._oold_jump_btn.label = "Jump to Defining Schema"
        self._oold_jump_btn.visible = True
        self._oold_jump_target = field_nid

        self._update_text_tab(wrapped_value, json_schema=wrapped_schema, node_id=node_id, node_kind="instance_prop")

    def _on_instance_property_apply(self: _tool.OOLDGraphDetailTool, event: Any) -> None:
        """Apply the edited instance property value from the OO-LD Form."""
        self._save_state()
        self._apply_instance_prop_value(
            self._inst_prop_entity_iri, self._inst_prop_field_name, self.current_node_oold_editor.value
        )

    def _apply_instance_prop_value(
        self: _tool.OOLDGraphDetailTool, entity_iri: str, field_name: str, new_data: dict
    ) -> None:
        """Set ``new_data[field_name]`` (converted to the property's type) on the entity."""
        entity = self.entity_dict[entity_iri]
        entity.set(field_name, self._deserialize_property_value(entity, field_name, new_data.get(field_name)))
        self._full_sync_after_edit(replace_nodes=True)

    def _apply_schema_text_changes(
        self: _tool.OOLDGraphDetailTool, node_id: str, new_schema: dict, show_details: bool = True
    ) -> None:
        """Apply edited schema from the Text tab back to the registry and rebuild the graph.

        ``show_details=False`` keeps the current OO-LD Form content (e.g. a multi-node table).
        """
        self._update_schema_in_registries(node_id, new_schema)
        self.introspector = OOLDSchemaIntrospector(self.schema_registry)

        for entity in self.entity_list:
            if _cls_node_id(entity.schema) == node_id:
                entity._schema = new_schema

        for n in self._full_visjs_nodes:
            if n["id"] == node_id and n.get("node_kind") == "class":
                n["label"] = self.introspector.get_type_name(new_schema)

        nodes_before = {n["id"] for n in self._full_visjs_nodes}
        self._rebuild_visjs_edges()
        self._reveal_new_schema_nodes(node_id, nodes_before)

        self.visnetwork_panel.nodes = list(self.visjs_nodes)
        self.visnetwork_panel.edges = list(self.visjs_edges)
        if show_details:
            self.show_node_details(node_id)

    def _reveal_new_schema_nodes(self: _tool.OOLDGraphDetailTool, node_id: str, nodes_before: set[str]) -> None:
        """After a schema rebuild, reveal newly created class/field nodes and their edges."""
        if self._visible_node_ids is None:
            return
        self._visible_node_ids.add(node_id)
        new_nodes = [n for n in self._full_visjs_nodes if n["id"] not in nodes_before]
        new_revealed = set()
        for n in new_nodes:
            if n.get("node_kind") in {"class", "field"}:
                self._visible_node_ids.add(n["id"])
                new_revealed.add(n["id"])
        if new_revealed and self._visible_edge_keys is not None:
            for e in self._full_visjs_edges:
                frm, to = e.get("from", ""), e.get("to", "")
                if (
                    (frm in new_revealed or to in new_revealed)
                    and frm in self._visible_node_ids
                    and to in self._visible_node_ids
                ):
                    self._visible_edge_keys.add((frm, to, e.get("label", "")))
        self._apply_visibility_filter_inplace()

    def _apply_field_text_changes(self: _tool.OOLDGraphDetailTool, node_id: str, new_data: dict) -> None:
        """Apply an edited field sub-schema from the Text tab."""
        parts = self._parse_field_node_id(node_id)
        assert parts is not None  # the Text tab shows a field node  # noqa: S101
        cls_nid, field_name = parts
        self._apply_field_changes(cls_nid, field_name, new_data)

    def _apply_instance_prop_text_changes(self: _tool.OOLDGraphDetailTool, node_id: str, new_data: dict) -> None:
        """Apply an edited instance property value from the Text tab."""
        parsed = self._parent_of_literal(node_id)
        assert parsed is not None  # the Text tab shows a property node  # noqa: S101
        entity_iri, field_name = parsed
        self._apply_instance_prop_value(entity_iri, field_name, new_data)

    def _apply_entity_text_changes(self: _tool.OOLDGraphDetailTool, node_id: str, new_data: dict) -> None:
        """Apply edited entity data from the Text tab back to the entity and rebuild."""
        entity = self.entity_dict[node_id]

        _internal = {"id", "__iris__"} | _SKIP_FIELDS
        entity_props = self.introspector.get_properties(entity.schema)
        self._set_entity_props_from_dict(entity, new_data, entity_props, _internal)
        self._clear_removed_optional_props(entity, new_data, entity_props, _internal)
        self._full_sync_after_edit(replace_nodes=True)

    def _set_entity_props_from_dict(
        self: _tool.OOLDGraphDetailTool, entity: EntityAdapter, new_data: dict, entity_props: dict, skip: set
    ) -> None:
        for prop_name, prop_value in new_data.items():
            if prop_name in skip or prop_name not in entity_props:
                continue
            try:
                entity.set(prop_name, self._deserialize_property_value(entity, prop_name, prop_value))
            except ValueError as e:  # e.g. "abc" for an integer; the other properties still update
                print(f"Warning: Could not update property '{prop_name}': {e}")

    def _clear_removed_optional_props(
        self: _tool.OOLDGraphDetailTool, entity: EntityAdapter, new_data: dict, entity_props: dict, skip: set
    ) -> None:
        for prop_name, prop_info in entity_props.items():
            if prop_name in skip or prop_name in new_data or prop_info.required:
                continue
            _base_type, _is_list, is_optional = self.introspector.classify_property(prop_info)
            if is_optional:
                entity.set(prop_name, None)

    # ===== Multi-Node Comparison Functionality =====

    def show_multi_node_editor(self: _tool.OOLDGraphDetailTool, node_ids: list[Any]) -> None:
        """Override to show OO-LD-aware multi-node comparison tables.

        Displays two comparison tables in the OO-LD Details tab:
        1. Comparison table for editing individual entity properties
        2. Set-all table for bulk editing all selected entities

        Args:
            node_ids: list of node IDs (IRIs) to compare
        """
        # Let parent handle visual properties in Details tab
        super().show_multi_node_editor(node_ids)

        # Now populate OO-LD Details tab with semantic properties
        self.oold_detail_col.clear()
        self.oold_detail_col.append(pn.pane.Markdown(f"### OO-LD Multi-Node Editor ({len(node_ids)} nodes)"))

        # Get entities
        selected_entities = [self.entity_dict[nid] for nid in node_ids if nid in self.entity_dict]

        if not selected_entities and node_ids and all(self._parse_field_node_id(str(nid)) for nid in node_ids):
            self._show_multi_field_editor([str(nid) for nid in node_ids])
            return

        if not selected_entities:
            self.oold_detail_col.append(pn.pane.Markdown("*No entities found for selected nodes*"))
            return

        # Find common properties
        common_props = self._get_common_properties(selected_entities)

        if not common_props:
            self.oold_detail_col.append(pn.pane.Markdown("*No common properties found*"))
            return

        # Build comparison DataFrame
        comp_df = self._build_comparison_dataframe(selected_entities, common_props)

        # Build editor configs
        editors = {"_iri": None}  # IRI column not editable
        for prop in common_props:
            editors[prop] = self._get_property_editor_config(selected_entities[0], prop)

        self._append_comparison_tables(comp_df, editors, common_props, node_ids, "entity")

    def _append_comparison_tables(
        self: _tool.OOLDGraphDetailTool,
        comp_df: pd.DataFrame,
        editors: dict[str, Any],
        columns: list[str],
        node_ids: list[Any],
        kind: str,
    ) -> None:
        """Add the comparison table, the set-all table and their Apply buttons to the OO-LD Form tab.

        Args:
            comp_df: one row per selected node; ``_iri`` holds the node id (hidden column)
            editors: tabulator editors per column
            columns: the editable value columns (those shown in the set-all table)
            node_ids: the selected node ids, kept for the Apply callbacks
            kind: ``"entity"`` (instance properties) or ``"field"`` (property definitions of classes)
        """
        noun = "properties" if kind == "field" else "entities"

        # Create comparison tabulator
        self.oold_detail_col.append(pn.pane.Markdown("#### Property Comparison Table"))
        self.oold_detail_col.append(pn.pane.Markdown(f"*Edit cells to update individual {noun}*"))

        self.oold_comparison_tabulator = pn.widgets.Tabulator(
            comp_df,
            editors=editors,
            hidden_columns=["_iri"],  # Hide IRI column
            sizing_mode="stretch_width",
            layout="fit_columns",
            height=min(400, 50 + len(node_ids) * 30),
        )
        # Don't auto-apply edits - wait for button click
        self.oold_detail_col.append(self.oold_comparison_tabulator)

        # "Apply Individual Changes" button for the comparison table
        self.multi_node_individual_apply_button = pn.widgets.Button(
            label="Apply Individual Changes", color="primary", width=200
        )
        self.multi_node_individual_apply_button.on_click(self._on_multi_node_individual_apply)
        self.multi_node_individual_show_checkbox = self._show_in_graph_checkbox("individual")
        self.oold_detail_col.append(
            pn.Row(self.multi_node_individual_apply_button, self.multi_node_individual_show_checkbox)
        )

        # Build set-all table
        self.oold_detail_col.append(pn.pane.Markdown(f"#### Set Value for All Selected {noun.capitalize()}"))
        self.oold_detail_col.append(pn.pane.Markdown(f"*Edit cells to apply value to ALL selected {noun}*"))

        table_data = comp_df.to_dict("records")
        set_all_row = self._build_set_all_row(table_data, columns)
        set_all_df = pd.DataFrame([set_all_row])

        self.oold_set_all_tabulator = pn.widgets.Tabulator(
            set_all_df,
            editors=editors,
            sizing_mode="stretch_width",
            layout="fit_columns",
            height=100,
        )
        # Don't auto-apply edits - wait for button click
        self.oold_detail_col.append(self.oold_set_all_tabulator)

        # "Apply to All" button for the set-all table
        self.multi_node_apply_button = pn.widgets.Button(label="Apply to All", color="primary", width=150)
        self.multi_node_apply_button.on_click(self.on_multi_node_apply_changes)
        self.multi_node_show_checkbox = self._show_in_graph_checkbox("all")
        self.oold_detail_col.append(pn.Row(self.multi_node_apply_button, self.multi_node_show_checkbox))

        # Store selected IDs for callbacks
        self._current_selected_node_ids = node_ids
        self._multi_kind = kind

        # Always switch to OO-LD tab for multi-node selection
        self.detail_tabs.active = 2

    def _show_in_graph_checkbox(self: _tool.OOLDGraphDetailTool, which: str) -> pn.widgets.Checkbox:
        """Checkbox next to an apply button; its state survives the rebuild of the tables."""
        checkbox = pn.widgets.Checkbox(name="Reveal Changes", value=self._show_in_graph[which], align="center")
        checkbox.param.watch(lambda event: self._show_in_graph.__setitem__(which, event.new), "value")
        return checkbox

    # ===== Multi-node comparison of property (field) definitions =====

    _STRING_SCHEMA_KEYS = frozenset({"title", "description", "format", "pattern", "$ref", "$id", "@id"})
    _FIELD_TABLE_FIXED_COLUMNS = ("_iri", "class", "property")

    def _field_property_data(self: _tool.OOLDGraphDetailTool, node_id: str) -> tuple[str, str, dict[str, Any]]:
        """Return (class node id, field name, property sub-schema incl. its ``_context_entry``)."""
        parsed = self._parse_field_node_id(node_id)
        assert parsed is not None  # callers select field nodes only  # noqa: S101
        cls_nid, field_name = parsed
        schema = self._get_class_for_node_id(cls_nid)
        assert schema is not None  # field nodes are removed with their class  # noqa: S101
        data = dict(schema.get("properties", {}).get(field_name, {}))
        ctx_entry = self._extract_context_entry(schema, field_name)
        if ctx_entry is not None:
            data["_context_entry"] = ctx_entry
        return cls_nid, field_name, data

    @staticmethod
    def _serialize_schema_value(value: Any) -> Any:
        """Table cell for a schema value: text as is, other values as JSON, missing as None."""
        if value is None or isinstance(value, str):
            return value
        return json.dumps(value)

    def _parse_schema_value(self: _tool.OOLDGraphDetailTool, key: str, text: Any, original: Any) -> Any:
        """Convert a table cell back to a schema value.

        Text stays text when the key holds text (or is a known text keyword like ``title``);
        otherwise JSON is parsed, so ``"[]"`` becomes a list and ``"5"`` a number.
        """
        if not isinstance(text, str) or isinstance(original, str) or key in self._STRING_SCHEMA_KEYS:
            return text
        try:
            return json.loads(text)
        except ValueError:
            return text

    @staticmethod
    def _is_blank_cell(value: Any) -> bool:
        return value is None or value == "" or (isinstance(value, float) and math.isnan(value))

    def _show_multi_field_editor(self: _tool.OOLDGraphDetailTool, node_ids: list[str]) -> None:
        """Comparison and set-all tables for the property definitions of the selected field nodes."""
        self.oold_detail_col.clear()
        self.oold_detail_col.append(pn.pane.Markdown(f"### OO-LD Multi-Node Editor ({len(node_ids)} properties)"))

        entries = []
        for nid in node_ids:
            cls_nid, field_name, data = self._field_property_data(nid)
            class_name = self.introspector.get_type_name(self._get_class_for_node_id(cls_nid) or {})
            entries.append((nid, class_name, field_name, data))

        # Union of all keys: priority keys first, the rest sorted
        keys = {key for *_, data in entries for key in data}
        priority = [k for k in ("title", "type", "description", "default") if k in keys]
        columns = priority + sorted(keys - set(priority))

        rows = [
            {
                "_iri": nid,
                "class": class_name,
                "property": field_name,
                **{key: self._serialize_schema_value(data.get(key)) for key in columns},
            }
            for nid, class_name, field_name, data in entries
        ]
        df = pd.DataFrame(
            rows,
            columns=[*self._FIELD_TABLE_FIXED_COLUMNS, *columns],  # ty: ignore[invalid-argument-type]
            dtype=object,
        )
        editors: dict[str, Any] = dict.fromkeys(self._FIELD_TABLE_FIXED_COLUMNS)
        editors.update({key: {"type": "input"} for key in columns})
        self._append_comparison_tables(df, editors, columns, node_ids, "field")

    def _apply_field_edits(self: _tool.OOLDGraphDetailTool, edits: dict[str, dict[str, Any]]) -> list[str]:
        """Write cell edits into the class schemas and rebuild each affected class once.
        Returns the ids of the edited property nodes.

        Args:
            edits: field node id -> {schema key: new cell text, or None to remove the key}
        """
        changed_classes: dict[str, dict] = {}
        for nid, key_edits in edits.items():
            cls_nid, field_name, _data = self._field_property_data(nid)
            schema = self._get_class_for_node_id(cls_nid)
            assert schema is not None  # noqa: S101
            prop = schema.setdefault("properties", {}).setdefault(field_name, {})
            for key, text in key_edits.items():
                if key == "_context_entry":
                    if text is not None:
                        self._set_context_entry(schema, field_name, self._parse_schema_value(key, text, {}))
                elif text is None:
                    prop.pop(key, None)
                else:
                    prop[key] = self._parse_schema_value(key, text, prop.get(key))
            changed_classes[cls_nid] = schema
        for cls_nid, schema in changed_classes.items():
            self._apply_schema_text_changes(cls_nid, schema, show_details=False)
        self.show_multi_node_editor(self._current_selected_node_ids)  # columns and cells follow the new schemas
        return list(edits)

    def _refresh_multi_field_editor(self: _tool.OOLDGraphDetailTool) -> None:
        """After undo/redo: rebuild the property tables if they are shown, so stale cells cannot be re-applied."""
        shown = self.oold_comparison_tabulator is not None and self.oold_comparison_tabulator in self.oold_detail_col
        if self._multi_kind != "field" or not shown:
            return
        visible = {n["id"] for n in self.visnetwork_panel.nodes}
        node_ids = [nid for nid in self._current_selected_node_ids if nid in visible and self._parse_field_node_id(nid)]
        if node_ids:
            self.show_multi_node_editor(node_ids)
        else:  # the selected properties no longer exist
            self.oold_detail_col.clear()

    def _apply_field_comparison_table(self: _tool.OOLDGraphDetailTool) -> list[str]:
        """Apply the individual edits of the comparison table to the selected property definitions."""
        assert self.oold_comparison_tabulator is not None  # noqa: S101
        edits: dict[str, dict[str, Any]] = {}
        for _idx, row in self.oold_comparison_tabulator.value.iterrows():
            _cls, _field, data = self._field_property_data(row["_iri"])
            for key, cell in row.items():
                if key in self._FIELD_TABLE_FIXED_COLUMNS:
                    continue
                current = self._serialize_schema_value(data.get(key))
                if current == cell or (current is None and self._is_blank_cell(cell)):
                    continue  # untouched; note a stored "" is blank too
                if self._is_blank_cell(cell):  # the cell was cleared (there is a current value, see above)
                    edits.setdefault(row["_iri"], {})[key] = None
                else:
                    edits.setdefault(row["_iri"], {})[key] = cell
        return self._apply_field_edits(edits)

    def _apply_field_set_all(self: _tool.OOLDGraphDetailTool) -> list[str]:
        """Write every filled cell of the set-all row to all selected property definitions."""
        assert self.oold_set_all_tabulator is not None  # noqa: S101
        set_all_row = self.oold_set_all_tabulator.value.iloc[0]
        edits: dict[str, dict[str, Any]] = {}
        for key, cell in set_all_row.items():
            if key in self._FIELD_TABLE_FIXED_COLUMNS or self._is_blank_cell(cell):
                continue  # blank means: leave as is
            for nid in self._current_selected_node_ids:
                edits.setdefault(str(nid), {})[key] = cell
        return self._apply_field_edits(edits)

    # ===== Property Introspection Helpers =====

    def _get_common_properties(self: _tool.OOLDGraphDetailTool, entities: list) -> list[str]:
        """Find properties common to all selected entities.

        Args:
            entities: list of EntityAdapter instances

        Returns:
            Sorted list of property names that exist on all entities
        """
        # Get properties from first entity as baseline (callers pass at least one entity)
        first_model_fields = set(self.introspector.get_properties(entities[0].schema).keys())

        # Find intersection across all entities
        common_fields = first_model_fields.copy()
        for entity in entities[1:]:
            entity_fields = set(self.introspector.get_properties(entity.schema).keys())
            common_fields &= entity_fields

        # Filter out internal/system fields
        exclude_fields = {"id", "type", "__iris__"}
        common_fields -= exclude_fields

        # Prioritize 'name' and 'label' to appear first
        priority_fields = ["name", "label"]
        result = []

        # Add priority fields first (if they exist)
        for field in priority_fields:
            if field in common_fields:
                result.append(field)
                common_fields.remove(field)

        # Add remaining fields in sorted order
        result.extend(sorted(common_fields))

        return result

    def _get_property_editor_config(
        self: _tool.OOLDGraphDetailTool, entity: EntityAdapter, prop_name: str
    ) -> dict[str, Any]:
        """Get Tabulator editor configuration for a property.

        Args:
            entity: Sample entity to inspect
            prop_name: Name of the property

        Returns:
            Dict with 'type' and optionally 'values' for editor config
        """
        prop_info = self.introspector.get_properties(entity.schema)[prop_name]
        base_type, is_list, is_optional = self.introspector.classify_property(prop_info)

        if prop_info.enum_values:
            return {"type": "list", "values": prop_info.enum_values}
        if is_list:
            return {"type": "input"}
        if base_type in ("integer", "number"):
            return {"type": "number"}
        elif base_type == "boolean":
            return {"type": "tickCross"}
        else:
            return {"type": "input"}

    def _serialize_property_value(self: _tool.OOLDGraphDetailTool, value: Any) -> Any:
        """Serialize a property value for display in tabulator.

        Handles enums, lists, and other complex types.

        Args:
            value: Property value from entity

        Returns:
            Serialized value suitable for tabulator display
        """
        if value is None:
            return None
        elif isinstance(value, Enum):
            return value.value
        elif isinstance(value, list):
            if all(isinstance(v, str) for v in value):
                return json.dumps(value)  # list of strings/IRIs
            elif all(isinstance(v, Enum) for v in value):
                return json.dumps([v.value for v in value])
            else:
                return json.dumps([str(v) for v in value])
        elif isinstance(value, (str, int, float, bool)):
            return value
        else:
            return str(value)

    def _deserialize_property_value(  # noqa: C901
        self: _tool.OOLDGraphDetailTool, entity: EntityAdapter, prop_name: str, value: Any
    ) -> Any:
        """Deserialize a tabulator value back to property type.

        Handles type conversion based on OO-LD schema property info.

        Args:
            entity: Entity to update
            prop_name: Property name
            value: Value from tabulator

        Returns:
            Deserialized value suitable for entity assignment
        """
        prop_info = self.introspector.get_properties(entity.schema)[prop_name]
        base_type, is_list, is_optional = self.introspector.classify_property(prop_info)

        if is_list:
            if isinstance(value, str):
                try:
                    parsed = json.loads(value)
                    if isinstance(parsed, list):
                        return parsed
                except (json.JSONDecodeError, ValueError):
                    pass
            return value

        _is_nan = isinstance(value, float) and math.isnan(value)

        if base_type == "integer":
            if value == "" or value is None or _is_nan:
                return None
            return int(value)
        elif base_type == "number":
            if value == "" or value is None or _is_nan:
                return None
            return float(value)
        elif base_type == "boolean":
            if value == "" or value is None or _is_nan:
                return None
            if isinstance(value, str):  # typed text, e.g. from the literal edit form
                return value.strip().lower() in ("true", "1", "yes")
            return bool(value)
        elif base_type == "string":
            if isinstance(value, dict):  # an embedded sub-object ($ref field), not text
                return value
            if value == "" or value is None or _is_nan:
                return None
            return str(value)

        return value

    # ===== Table Building =====

    def _build_comparison_dataframe(
        self: _tool.OOLDGraphDetailTool, entities: list, properties: list[str]
    ) -> pd.DataFrame:
        """Build DataFrame for comparison table.

        Args:
            entities: list of entities to compare
            properties: list of property names to include

        Returns:
            DataFrame with one row per entity
        """
        rows = []
        for entity in entities:
            row = {"_iri": entity.get_iri()}  # Hidden column for callbacks

            entity_dict = entity.data

            for prop in properties:
                # Get value from the dumped dict to avoid triggering __getattribute__ resolution
                value = entity_dict.get(prop, None)
                row[prop] = self._serialize_property_value(value)
            rows.append(row)

        return pd.DataFrame(rows)

    def _build_set_all_row(
        self: _tool.OOLDGraphDetailTool, table_data: list[dict[str, Any]], properties: list[str]
    ) -> dict[str, Any]:
        """Build single row for set-all table showing common values.

        Args:
            table_data: list of row dicts from comparison table
            properties: list of property names

        Returns:
            Dict with common values or empty/None for differing values
        """
        set_all_row = {}

        # Always include _iri as None (not editable)
        set_all_row["_iri"] = None

        for prop in properties:
            values = [row[prop] for row in table_data]
            first_val = values[0]

            # Check if all values are the same
            if all(v == first_val for v in values):
                set_all_row[prop] = first_val
            else:
                # Values differ - show empty for better UX
                set_all_row[prop] = "" if isinstance(first_val, str) else None

        return set_all_row

    def _refresh_oold_tabulators(self: _tool.OOLDGraphDetailTool) -> None:
        """Refresh OO-LD comparison and set-all tables with current entity data."""
        if self.oold_comparison_tabulator is None or self.oold_set_all_tabulator is None:
            return  # the multi-node editor has not been shown

        # Get current selected entities
        selected_entities = [
            self.entity_dict[nid] for nid in self._current_selected_node_ids if nid in self.entity_dict
        ]

        if not selected_entities:  # the selected entities were deleted since
            return

        # Same entities as when the tables were built, so they still share properties
        common_props = self._get_common_properties(selected_entities)

        # Rebuild comparison DataFrame
        comp_df = self._build_comparison_dataframe(selected_entities, common_props)
        self.oold_comparison_tabulator.value = comp_df

        # Rebuild set-all row
        table_data = comp_df.to_dict("records")
        set_all_row = self._build_set_all_row(table_data, common_props)
        set_all_df = pd.DataFrame([set_all_row])
        self.oold_set_all_tabulator.value = set_all_df

    def _show_literal_edit_form(self: _tool.OOLDGraphDetailTool, lit_id: str) -> None:
        """Show an inline edit form in the OO-LD Details tab for a literal node."""
        # Literal IDs are entity-scoped, so exactly one edge (from its entity) points to a literal node
        edge = next(e for e in self._full_visjs_edges if e.get("to") == lit_id)
        entity = self.entity_dict[edge["from"]]
        field_name = self._field_name_for_predicate(entity, edge["label"])
        assert field_name is not None  # RDF predicates come from @context mappings  # noqa: S101
        self._lit_edit_target = (entity, field_name)

        self.oold_detail_col.clear()
        self.oold_detail_col.append(pn.pane.Markdown(f"### Edit **{entity.name}**.{field_name}"))
        self._lit_edit_input = pn.widgets.TextInput(value=str(entity.get(field_name, "")), label="New value", width=300)
        apply_btn = pn.widgets.Button(label="Apply", color="primary", width=100)
        apply_btn.on_click(self._on_literal_edit_apply)
        cancel_btn = pn.widgets.Button(label="Cancel", color="default", width=100)
        cancel_btn.on_click(self._clear_detail_col)

        self.oold_detail_col.append(self._lit_edit_input)
        self.oold_detail_col.append(pn.Row(apply_btn, cancel_btn))
        self.detail_tabs.active = 2  # OO-LD Details tab

    def _on_literal_edit_apply(self: _tool.OOLDGraphDetailTool, event: Any) -> None:
        """Apply the edited literal value (converted to the property's type) to the entity."""
        entity, field_name = self._lit_edit_target
        try:
            new_val = self._deserialize_property_value(entity, field_name, self._lit_edit_input.value)
        except ValueError as e:  # e.g. "abc" for a number: keep the form open with the value
            self._lit_edit_input.description = f"Invalid value: {e}"
            return
        self._save_state()
        entity.set(field_name, new_val)
        # Literal node IDs are entity-scoped (<iri>#<field>), so the ID is stable across value changes.
        self._full_sync_after_edit()
        self.oold_detail_col.clear()

    # ===== Event Handlers =====

    def _apply_comparison_table(self: _tool.OOLDGraphDetailTool) -> list[tuple[str, str]]:
        """Apply individual edits from the comparison tabulator to entity data."""
        assert self.oold_comparison_tabulator is not None  # its Apply button belongs to it  # noqa: S101
        comparison_df = self.oold_comparison_tabulator.value
        # Rows are the selected entities (deleting one rebuilds the table), columns their common properties
        changes: list[tuple[str, str]] = []
        for _idx, row in comparison_df.iterrows():
            entity = self.entity_dict[row["_iri"]]
            for col, value in row.items():
                if col == "_iri":
                    continue
                try:
                    before = entity.get(col)
                    entity.set(col, self._deserialize_property_value(entity, col, value))
                    if entity.get(col) != before:
                        changes.append((row["_iri"], col))
                except ValueError as e:  # e.g. "abc" for an integer; the other cells still update
                    print(f"  Warning: Could not update {row['_iri']}.{col}: {e}")
        return changes

    def _on_multi_node_individual_apply(self: _tool.OOLDGraphDetailTool, event: Any) -> None:
        """Apply only individual edits from the comparison table to the graph."""
        with self._undo_batch():
            self._save_state()
            show = self._show_in_graph["individual"]
            if self._multi_kind == "field":
                nodes = self._apply_field_comparison_table()
                if show:
                    self._reveal_changes([], nodes)
                return
            changes = self._apply_comparison_table()
            self._full_sync_after_edit()
            if show:
                self._reveal_changes(changes, [])

    def on_multi_node_apply_changes(self: _tool.OOLDGraphDetailTool, event: Any) -> None:
        """Callback when 'Apply to All' button is clicked for multi-node editing.

        Applies changes from the set-all table to all selected entities.

        Args:
            event: Button click event
        """
        with self._undo_batch():
            self._save_state()
            self._apply_set_all(self._show_in_graph["all"])

    def _apply_set_all(self: _tool.OOLDGraphDetailTool, show: bool) -> None:
        if self._multi_kind == "field":
            nodes = self._apply_field_set_all()
            if show:
                self._reveal_changes([], nodes)
            return

        # The set-all table has exactly one row; empty cells mean "leave as is"
        assert self.oold_set_all_tabulator is not None  # its Apply button belongs to it  # noqa: S101
        set_all_row = self.oold_set_all_tabulator.value.iloc[0]
        # Selections may include class or literal nodes; only entities are edited
        entities = [self.entity_dict[nid] for nid in self._current_selected_node_ids if nid in self.entity_dict]
        changes: list[tuple[str, str]] = []
        for col, value in set_all_row.items():
            if col == "_iri" or value is None or value == "":
                continue
            for entity in entities:  # the table only lists properties common to all of them
                try:
                    before = entity.get(col)
                    entity.set(col, self._deserialize_property_value(entity, col, value))
                    if entity.get(col) != before:
                        changes.append((entity.get_iri(), col))
                except ValueError as e:  # e.g. "abc" for an integer; the other entities still update
                    print(f"  Warning: Could not update {entity.get_iri()}.{col}: {e}")

        self._full_sync_after_edit()
        if show:
            self._reveal_changes(changes, [])
