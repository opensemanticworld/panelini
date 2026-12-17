"""Deleting entities, classes and values, with a confirmation that lists the cleared references."""

from __future__ import annotations

from typing import Any

import panel as pn

# Imported as a module: the class does not exist yet while oold_graph_tool.py imports this mixin.
import panelini.panels.oold_graph_tool.oold_graph_tool as _tool
from panelini.panels.oold_graph_tool.utils import (
    _SKIP_FIELDS,
    _cls_node_id,
)


class DeletionMixin:
    """Deleting entities, classes and values, with a confirmation that lists the cleared references. Mixed into ``OOLDGraphDetailTool``."""

    def _find_iri_references_to(self: _tool.OOLDGraphDetailTool, target_iri: str) -> list[tuple[Any, str]]:
        """Return (entity, field_name) pairs whose IRI-reference field points to target_iri."""
        results = []
        for entity in self.entity_list:
            dumped = entity.data
            for field_name in self.introspector.get_properties(entity.schema):
                if field_name in _SKIP_FIELDS:
                    continue
                if not self._is_iri_field(entity, field_name):
                    continue
                val = dumped.get(field_name)
                if val == target_iri or (isinstance(val, list) and target_iri in val):
                    results.append((entity, field_name))
        return results

    def _retype_to_parent_class(self: _tool.OOLDGraphDetailTool, schema: dict) -> str | None:
        """Return the IRI of the nearest ancestor schema that is still in entity_types."""
        type_schema_ids = {id(s) for s in self.entity_types.values()}
        for parent in self._resolved_parents(schema):
            if id(parent) in type_schema_ids:
                return _cls_node_id(parent)
        return None  # a root class

    def _initiate_delete(self: _tool.OOLDGraphDetailTool, node_id: str) -> None:
        """Dispatch to the correct delete handler based on node kind."""
        node = next((n for n in self._full_visjs_nodes if n["id"] == node_id), None)
        if node is None:
            return
        kind = node.get("node_kind")
        if kind == "literal":
            self._delete_literal_node(node_id)
        elif node_id in self.entity_dict:
            self._delete_entity_node(node_id)
        elif self._get_class_for_node_id(node_id) is not None:
            self._delete_class_node(node_id)

    def _initiate_delete_many(self: _tool.OOLDGraphDetailTool, node_ids: list[str]) -> None:
        """Delete several nodes after one confirmation listing everything that changes; one undo step."""
        nodes = {n["id"]: n for n in self._full_visjs_nodes}
        labels: list[str] = []
        retype_pairs: list[tuple[Any, str, str]] = []
        clear_pairs: list[tuple[Any, str]] = []
        steps: list[Any] = []
        for node_id in node_ids:
            node = nodes.get(node_id)
            if node is None:
                continue
            if node.get("node_kind") == "literal":
                steps.append(lambda nid=node_id: self._delete_literal_node(nid))
            elif node_id in self.entity_dict:
                refs = self._find_iri_references_to(node_id)
                clear_pairs.extend(refs)
                steps.append(lambda nid=node_id, refs=refs: self._delete_entity_by_iri(nid, refs))
            elif (cls := self._get_class_for_node_id(node_id)) is not None:
                parent_iri = self._retype_to_parent_class(cls)
                retypes = [
                    (entity, "type", parent_iri)
                    for entity in self.entity_list
                    if entity.data.get("type") == node_id and parent_iri is not None
                ]
                refs = self._find_iri_references_to(node_id)
                retype_pairs.extend(retypes)
                clear_pairs.extend(refs)
                steps.append(
                    lambda nid=node_id, cls=cls, retypes=retypes, refs=refs: self._execute_class_delete(
                        nid, cls, retypes, refs
                    )
                )
            else:
                continue
            labels.append(node.get("label", node_id))
        if not steps:
            return

        def delete_all() -> None:
            with self._undo_batch():
                for step in steps:
                    step()

        self._show_delete_confirmation(
            node_id=node_ids[0],
            retype_pairs=retype_pairs,
            clear_pairs=clear_pairs,
            on_confirm=delete_all,
            labels=labels,
        )

    def _delete_entity_by_iri(self: _tool.OOLDGraphDetailTool, node_id: str, refs: list[tuple[Any, str]]) -> None:
        """Clear the references to an entity and remove it (used by batched deletes)."""
        self._save_state()
        self._clear_references(refs, node_id)
        self._execute_entity_delete(node_id)

    def _delete_literal_node(self: _tool.OOLDGraphDetailTool, node_id: str) -> None:
        """Delete a literal node by setting its parent field to None."""
        parsed = self._parent_of_literal(node_id)
        if parsed is None:
            return
        entity_iri, field_name = parsed
        entity = self.entity_dict[entity_iri]
        self._save_state()
        entity.set(field_name, None)
        self._full_sync_after_edit()
        # Refresh the JSON editor if it is currently showing this entity
        if self._current_single_node_id == entity_iri:
            self.current_node_oold_editor.value = entity.data

    def _delete_entity_node(self: _tool.OOLDGraphDetailTool, node_id: str) -> None:
        """Delete an entity, with confirmation if other entities reference it."""
        refs = self._find_iri_references_to(node_id)

        def delete() -> None:
            self._save_state()
            self._clear_references(refs, node_id)
            self._execute_entity_delete(node_id)

        if refs:
            self._show_delete_confirmation(node_id=node_id, retype_pairs=[], clear_pairs=refs, on_confirm=delete)
        else:
            delete()

    @staticmethod
    def _clear_references(pairs: list[tuple[Any, str]], target_iri: str) -> None:
        """Remove ``target_iri`` from the given (entity, field) references: list entries are dropped,
        single references set to None."""
        for entity, field_name in pairs:
            value = entity.get(field_name)
            entity.set(field_name, [v for v in value if v != target_iri] if isinstance(value, list) else None)

    def _execute_entity_delete(self: _tool.OOLDGraphDetailTool, node_id: str) -> None:
        """Remove entity from all data structures and rebuild."""
        self.entity_list.remove(self.entity_dict.pop(node_id))
        self._full_visjs_nodes = [n for n in self._full_visjs_nodes if n["id"] != node_id]
        if self._visible_node_ids is not None:
            self._visible_node_ids.discard(node_id)
        self._rebuild_visjs_edges()
        self.visnetwork_panel.nodes = list(self.visjs_nodes)
        self.visnetwork_panel.edges = list(self.visjs_edges)
        self.oold_detail_col.clear()

    def _delete_class_node(self: _tool.OOLDGraphDetailTool, node_id: str) -> None:
        """Delete a class from entity_types, retying HasSchemaType instances and checking IRI refs."""
        cls = self._get_class_for_node_id(node_id)
        assert cls is not None  # only called for class nodes  # noqa: S101
        parent_iri = self._retype_to_parent_class(cls)
        # Entities whose 'type' field == this class IRI → retype to parent
        retype_pairs: list[tuple[Any, str, str]] = []  # (entity, field_name, new_iri)
        for entity in self.entity_list:
            dumped = entity.data
            if dumped.get("type") == node_id and parent_iri is not None:
                retype_pairs.append((entity, "type", parent_iri))
        # IRI-reference fields (non-type) pointing to this class
        iri_refs = self._find_iri_references_to(node_id)
        self._show_delete_confirmation(
            node_id=node_id,
            retype_pairs=retype_pairs,
            clear_pairs=iri_refs,
            on_confirm=lambda: self._execute_class_delete(node_id, cls, retype_pairs, iri_refs),
        )

    def _execute_class_delete(
        self: _tool.OOLDGraphDetailTool,
        node_id: str,
        cls: dict,
        retype_pairs: list,
        clear_pairs: list,
    ) -> None:
        """Apply retype + clear, remove class from entity_types, rebuild."""
        self._save_state()
        for entity, field_name, new_iri in retype_pairs:
            entity.set(field_name, new_iri)
        self._clear_references(clear_pairs, node_id)
        # Remove from entity_types
        self.entity_types = {k: v for k, v in (self.entity_types or {}).items() if id(v) != id(cls)}

        # The class node goes together with its property (field) nodes and their annotations
        def _belongs_to_class(nid: str) -> bool:
            return nid == node_id or nid.startswith(f"{node_id}#field_")

        self._full_visjs_nodes = [n for n in self._full_visjs_nodes if not _belongs_to_class(n["id"])]
        if self._visible_node_ids is not None:
            self._visible_node_ids = {nid for nid in self._visible_node_ids if not _belongs_to_class(nid)}
        self._rebuild_visjs_edges()
        self.visnetwork_panel.nodes = list(self.visjs_nodes)
        self.visnetwork_panel.edges = list(self.visjs_edges)
        self.oold_detail_col.clear()

    def _show_delete_confirmation(
        self: _tool.OOLDGraphDetailTool,
        node_id: str,
        retype_pairs: list,
        clear_pairs: list,
        on_confirm: Any,
        labels: list[str] | None = None,
    ) -> None:
        """Show a confirmation panel listing what will change on delete."""
        node = next((n for n in self._full_visjs_nodes if n["id"] == node_id), None)
        label = node.get("label", node_id) if node else node_id

        if labels:
            label = ", ".join(labels)
        lines = [f"### Delete **{label}**\n"]
        if retype_pairs:
            lines.append("**The following will be retyped to the next higher class:**")
            for entity, _field, new_iri in retype_pairs:
                lines.append(f"- {entity.name} → `{new_iri}`")
            lines.append("")
        if clear_pairs:
            lines.append("**The following references will be cleared:**")
            for entity, field_name in clear_pairs:
                lines.append(f"- {entity.name}.{field_name}")
            lines.append("")

        self.oold_detail_col.clear()
        self.oold_detail_col.append(pn.pane.Markdown("\n".join(lines)))

        confirm_btn = pn.widgets.Button(label="Confirm Delete", color="danger", width=150)
        cancel_btn = pn.widgets.Button(label="Cancel", color="default", width=100)

        def _on_confirm(_event: Any) -> None:
            on_confirm()

        confirm_btn.on_click(_on_confirm)
        cancel_btn.on_click(self._clear_detail_col)

        self.oold_detail_col.append(pn.Row(confirm_btn, cancel_btn))
        self.detail_tabs.active = 2
