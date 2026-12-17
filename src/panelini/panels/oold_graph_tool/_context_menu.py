"""Right-click menus of nodes and edges: expand, reveal, hide."""

from __future__ import annotations

from typing import Any

# Imported as a module: the class does not exist yet while oold_graph_tool.py imports this mixin.
import panelini.panels.oold_graph_tool.oold_graph_tool as _tool
from panelini.panels.oold_graph_tool.entity_adapter import (
    EntityAdapter,
    adapt_entity,
)
from panelini.panels.oold_graph_tool.utils import (
    _SKIP_FIELDS,
    _cls_node_id,
)


class ContextMenuMixin:
    """Right-click menus of nodes and edges: expand, reveal, hide. Mixed into ``OOLDGraphDetailTool``."""

    def _get_expand_options_for_node(self: _tool.OOLDGraphDetailTool, node_id: str) -> dict[str, list[str]]:
        """Return {edge_label: [target_node_id, ...]} for expandable outgoing edges.

        An edge is expandable when its target node is hidden, OR when the
        edge itself is hidden by ``_visible_edge_keys`` even though both
        endpoints are visible.
        """
        if self._visible_node_ids is None and self._visible_edge_keys is None:
            return {}
        result: dict[str, list[str]] = {}
        for edge in self._full_visjs_edges:
            if edge.get("from") != node_id:
                continue
            target = str(edge.get("to", ""))
            node_hidden = self._visible_node_ids is not None and target not in self._visible_node_ids
            edge_key = (edge.get("from", ""), target, edge.get("label", ""))
            edge_hidden = self._visible_edge_keys is not None and edge_key not in self._visible_edge_keys
            if node_hidden or edge_hidden:
                result.setdefault(edge.get("label", ""), []).append(target)
        return result

    def _get_inverse_expand_options_for_node(self: _tool.OOLDGraphDetailTool, node_id: str) -> dict[str, list[str]]:
        """Return {edge_label: [source_node_id, ...]} for expandable incoming edges.

        An edge is expandable when its source node is hidden, OR when the
        edge itself is hidden by ``_visible_edge_keys`` even though both
        endpoints are visible.
        """
        if self._visible_node_ids is None and self._visible_edge_keys is None:
            return {}
        result: dict[str, list[str]] = {}
        for edge in self._full_visjs_edges:
            if edge.get("to") != node_id:
                continue
            source = str(edge.get("from", ""))
            node_hidden = self._visible_node_ids is not None and source not in self._visible_node_ids
            edge_key = (source, edge.get("to", ""), edge.get("label", ""))
            edge_hidden = self._visible_edge_keys is not None and edge_key not in self._visible_edge_keys
            if node_hidden or edge_hidden:
                result.setdefault(edge.get("label", ""), []).append(source)
        return result

    def _get_creatable_fields(self: _tool.OOLDGraphDetailTool, entity_id: str) -> list[str]:
        """Return field names that are None/empty and not internal, for the 'Create:' menu."""
        entity = self.entity_dict.get(entity_id)
        if entity is None:
            return []
        dumped = entity.data
        result = []
        for field_name in self.introspector.get_properties(entity.schema):
            if field_name in _SKIP_FIELDS:
                continue
            val = dumped.get(field_name)
            if val is None or val == "" or isinstance(val, list):
                result.append(field_name)
        return result

    def _get_expandable_subobject_fields(self: _tool.OOLDGraphDetailTool, entity_id: str) -> list[str]:
        """Return list-field names that have ≥1 sub-object element not yet fully visible."""
        entity = self.entity_dict.get(entity_id)
        if entity is None:  # class, field and literal nodes have no sub-objects
            return []
        return [
            field_name
            for field_name in self.introspector.get_properties(entity.schema)
            if field_name not in _SKIP_FIELDS and self._hidden_subobjects(entity, field_name)
        ]

    def _hidden_subobjects(
        self: _tool.OOLDGraphDetailTool, entity: EntityAdapter, field_name: str
    ) -> list[tuple[str, dict]]:
        """(IRI, data) of embedded sub-objects in a list field that are not registered or not visible."""
        prop_info = self.introspector.get_properties(entity.schema)[field_name]
        val = entity.get(field_name)
        if prop_info.range or not isinstance(val, list) or self._field_inner_model_type(entity, field_name) is None:
            return []  # IRI references, scalars and lists of plain values are no sub-objects
        return [
            (sub_iri, sub)
            for sub in val
            if isinstance(sub, dict)
            and (sub_iri := sub.get("id") or sub.get("@id"))
            and (
                sub_iri not in self.entity_dict
                or (self._visible_node_ids is not None and sub_iri not in self._visible_node_ids)
            )
        ]

    def _expand_dict_for_node(self: _tool.OOLDGraphDetailTool, node_id: str) -> dict[str, str]:
        """Return callback_name_dict with Expand:/Create: options for an entity node."""
        outgoing = self._get_expand_options_for_node(node_id)
        incoming = self._get_inverse_expand_options_for_node(node_id)
        creatable = self._get_creatable_fields(node_id)
        expandable_subobjs = self._get_expandable_subobject_fields(node_id)
        is_class_node = self._get_class_for_node_id(node_id) is not None
        if not outgoing and not incoming and not creatable and not expandable_subobjs and not is_class_node:
            return {}
        d: dict[str, str] = {}
        if outgoing or incoming:
            d["expand_all"] = "Expand: All"
        for label in outgoing:
            d[f"expand_{label}"] = f"Expand: {label}"
        for label in incoming:
            d[f"expand_inv_{label}"] = f"Expand: -{label}"
        for field_name in expandable_subobjs:
            d[f"expand_subobj_{field_name}"] = f"Expand: {field_name}"
        for field_name in creatable:
            d[f"create_{field_name}"] = f"Create: {field_name}"
        if is_class_node:
            schema = self._get_class_for_node_id(node_id)
            type_name = self.introspector.get_type_name(schema) if schema else "Unknown"
            d["create_instance"] = f"Create a: {type_name}"
            d["create_property"] = "Create New Property"
            d["create_subclass"] = "Create New Subclass"
        return d

    def _on_context_menu_item(  # noqa: C901
        self: _tool.OOLDGraphDetailTool, element_type: str, element_id: Any, action_id: str
    ) -> None:
        """Handle a right-click context-menu selection on a node or edge."""
        if element_type == "edge" and action_id.startswith("edge_"):
            self._on_edge_context_menu(str(element_id), action_id)
            return

        node_id = str(element_id)

        if action_id == "edit_value":
            self._show_literal_edit_form(node_id)
            return

        if action_id == "hide":
            self._hide_node(node_id)
            return

        if action_id == "delete":
            self._initiate_delete(node_id)
            return

        if action_id == "create_instance":  # offered on class nodes only
            self._new_entity_node_id = None
            self._show_create_entity_editor(self._get_class_for_node_id(node_id))  # ty: ignore[invalid-argument-type]
            return

        if action_id == "create_property":
            self._show_create_property_form(node_id)
            return

        if action_id == "create_subclass":
            self._show_create_subclass_form(node_id)
            return

        if action_id.startswith("expand_subobj_"):
            field_name = action_id[len("expand_subobj_") :]
            self._expand_subobject_list(node_id, field_name)
            return

        if action_id.startswith("create_"):
            field_name = action_id[len("create_") :]
            self._show_property_create_form(node_id, field_name)
            return

        outgoing = self._get_expand_options_for_node(node_id)
        incoming = self._get_inverse_expand_options_for_node(node_id)

        added: set[str] = set()
        expand_label: str | None = None
        is_inverse: bool = False
        if action_id == "expand_all":
            for targets in outgoing.values():
                added.update(targets)
            for sources in incoming.values():
                added.update(sources)
        elif action_id.startswith("expand_inv_"):
            expand_label = action_id[len("expand_inv_") :]
            is_inverse = True
            added.update(incoming.get(expand_label, []))
        else:  # expand_<label>
            expand_label = action_id[len("expand_") :]
            added.update(outgoing.get(expand_label, []))

        if not added:  # everything reachable this way is visible already
            return

        # Save state for undo before mutating
        self._save_state()
        if self._visible_node_ids is None:  # "show all" mode with some edges hidden
            self._visible_node_ids = {n["id"] for n in self._full_visjs_nodes}

        # Transition _visible_edge_keys: for specific-label expand, only show the
        # edges through which nodes were expanded (suppress all others on new nodes).
        # For expand_all, keep _visible_edge_keys as-is (None = show all; set = add all).
        if expand_label is not None:
            if self._visible_edge_keys is None:
                # First specific expand: snapshot all currently visible edges
                self._visible_edge_keys = self._snapshot_visible_edge_keys()
            # Add only the edges matching the expand_label between node_id and the new nodes
            for e in self._full_visjs_edges:
                frm, to, lbl = e.get("from", ""), e.get("to", ""), e.get("label", "")
                if lbl != expand_label:
                    continue
                if (not is_inverse and frm == node_id and to in added) or (
                    is_inverse and to == node_id and frm in added
                ):
                    self._visible_edge_keys.add((frm, to, lbl))
        else:
            # expand_all: only add edges directly connecting node_id to the new nodes
            if self._visible_edge_keys is None:
                self._visible_edge_keys = self._snapshot_visible_edge_keys()
            for e in self._full_visjs_edges:
                frm, to, lbl = e.get("from", ""), e.get("to", ""), e.get("label", "")
                if (frm == node_id and to in added) or (to == node_id and frm in added):
                    self._visible_edge_keys.add((frm, to, lbl))

        newly_shown = added - self._visible_node_ids  # the rest only had a hidden edge
        self._visible_node_ids.update(added)
        self._apply_visibility_filter_inplace()

        # Position newly shown nodes near the source, angled by edge label; visible ones stay put
        if expand_label is not None:
            label_map: dict[str, set[str]] = {expand_label: newly_shown}
        else:
            label_map = {}
            for lbl, neighbors in [*outgoing.items(), *incoming.items()]:
                if shown := newly_shown & set(neighbors):
                    label_map.setdefault(lbl, set()).update(shown)
        self._position_nodes_near(node_id, label_map)

        self.visnetwork_panel.nodes = list(self.visjs_nodes)
        self.visnetwork_panel.edges = list(self.visjs_edges)

    # ===== Edge context-menu actions =====

    def _on_edge_context_menu(self: _tool.OOLDGraphDetailTool, edge_id: str, action_id: str) -> None:
        """Handle a right-click context-menu action on an edge."""
        frm, lbl, to = edge_id.split("|", 2)  # edge IDs are built as "<from>|<label>|<to>"

        self._save_state()

        if self._visible_edge_keys is None:
            self._visible_edge_keys = self._snapshot_visible_edge_keys()

        source_to_added: dict[str, set[str]] = {}
        if action_id == "edge_hide":
            self._visible_edge_keys.discard((frm, to, lbl))
        elif action_id == "edge_hide_all":
            self._visible_edge_keys = {k for k in self._visible_edge_keys if k[2] != lbl}
        elif action_id == "edge_expand_all":
            source_to_added = self._expand_edge_label_for_all(lbl)
        else:  # edge_reveal_definition
            self._reveal_property_definition(frm, lbl)

        self._apply_visibility_filter_inplace()

        if source_to_added:
            for src_id, added_ids in source_to_added.items():
                self._position_nodes_near(src_id, {lbl: added_ids})

        self.visnetwork_panel.nodes = list(self.visjs_nodes)
        self.visnetwork_panel.edges = list(self.visjs_edges)

    def _reveal_property_definition(self: _tool.OOLDGraphDetailTool, entity_iri: str, pred_label: str) -> None:
        """Reveal the field node that defines the schema property behind an edge.

        Shows the connected chain: entity --HasSchemaType--> type_class --ExtendsSchema-->...
        --ExtendsSchema--> defining_class --definesProperty--> field_node.
        Only classes between the entity's type and the defining class are
        revealed, not ancestors beyond the defining class.
        """
        entity = self.entity_dict[entity_iri]  # offered on edges from entities only
        field_name = self._field_name_for_predicate(entity, pred_label)
        defining_schema = self._find_defining_schema(entity.schema, field_name) if field_name else None
        if defining_schema is None:  # the value is only mapped in @context, no schema defines it
            return

        if self._visible_node_ids is None:
            self._visible_node_ids = {n["id"] for n in self.visjs_nodes}
        vis_nodes = self._visible_node_ids
        vis_edges = self._visible_edge_keys
        assert vis_edges is not None  # the edge menu snapshots them before dispatching  # noqa: S101

        defining_nid = _cls_node_id(defining_schema)
        field_nid = f"{defining_nid}#field_{field_name}"

        vis_nodes.add(field_nid)
        vis_nodes.add(defining_nid)
        vis_edges.add((defining_nid, field_nid, "definesProperty"))

        type_cls_nid = _cls_node_id(entity.schema)
        vis_nodes.add(type_cls_nid)
        vis_edges.add((entity_iri, type_cls_nid, "HasSchemaType"))

        self._reveal_isa_chain_to(entity.schema, defining_schema, vis_nodes, vis_edges)

    def _reveal_isa_chain_to(
        self: _tool.OOLDGraphDetailTool,
        schema: dict,
        target: dict,
        vis_nodes: set[str],
        vis_edges: set[tuple],
    ) -> None:
        """Walk ExtendsSchema/SubClassOf chain from schema up to target, revealing each step."""
        target_nid = _cls_node_id(target)
        while _cls_node_id(schema) != target_nid:
            schema_id = schema.get("$id") or schema.get("iri") or ""
            isa_label = "SubClassOf" if schema_id in self._schema_alias_keys else "ExtendsSchema"
            # Target is an ancestor of schema, so one of the parents leads to it
            parent = next(p for p in self._resolved_parents(schema) if self._is_ancestor_of(target, p))
            vis_nodes.add(_cls_node_id(parent))
            vis_edges.add((_cls_node_id(schema), _cls_node_id(parent), isa_label))
            schema = parent

    def _expand_edge_label_for_all(self: _tool.OOLDGraphDetailTool, lbl: str) -> dict[str, set[str]]:
        """Reveal edges with *lbl* expanding outward from currently visible nodes.

        Adds edges where the FROM endpoint is already visible, revealing the TO
        endpoint if needed.  Edges between two already-visible nodes are also
        revealed.  Does NOT pull in hidden nodes that merely point TO a visible
        node (which would flood the graph from the backend).

        Returns a mapping ``{source_id: {added_node_ids}}`` for positioning.
        """
        visible = self._visible_node_ids or {n["id"] for n in self._full_visjs_nodes}
        vis_edges = self._visible_edge_keys
        assert vis_edges is not None  # "Expand All" is only offered while edges are filtered  # noqa: S101
        added_nodes: set[str] = set()
        source_to_added: dict[str, set[str]] = {}
        for e in self._full_visjs_edges:
            if e.get("label") != lbl:
                continue
            e_from, e_to = e.get("from", ""), e.get("to", "")
            if e_from in visible:
                vis_edges.add((e_from, e_to, lbl))
                if e_to not in visible:
                    added_nodes.add(e_to)
                    source_to_added.setdefault(e_from, set()).add(e_to)
        if self._visible_node_ids is not None:
            self._visible_node_ids.update(added_nodes)
        return source_to_added

    # ===== Sub-object list expansion =====

    def _expand_subobject_list(self: _tool.OOLDGraphDetailTool, entity_id: str, field_name: str) -> None:
        """Register and reveal all sub-objects in a list field that are not yet visible."""
        entity = self.entity_dict[entity_id]
        hidden = self._hidden_subobjects(entity, field_name)
        if not hidden:  # already expanded
            return

        self._save_state()
        # Before mutating, snapshot current edges if this is the first tracked expand
        if self._visible_edge_keys is None:
            self._visible_edge_keys = self._snapshot_visible_edge_keys()

        # hidden is only non-empty for fields with a resolvable sub-object type
        sub_type_name = self.introspector.get_type_name(self._field_inner_model_type(entity, field_name) or {})
        for sub_iri, sub_obj in hidden:
            if sub_iri not in self.entity_dict:
                # Sub-object was embedded but never registered --register it now
                sub_adapter = adapt_entity(sub_obj, self.schema_registry)
                self.entity_list.append(sub_adapter)
                self.entity_dict[sub_iri] = sub_adapter
                self._full_visjs_nodes.append({
                    "id": sub_iri,
                    "label": sub_obj.get("name", sub_iri),
                    "shape": "ellipse",
                    "entity_type": sub_type_name,
                    "color": self._get_color_for_type(sub_type_name),
                })
            if self._visible_node_ids is not None:
                self._visible_node_ids.add(sub_iri)

        self._full_sync_after_edit(replace_nodes=True)

    # ===== Hide / Delete =====

    def _hide_node(self: _tool.OOLDGraphDetailTool, node_id: str) -> None:
        """Remove a node (and its orphaned literal children) from the visible graph."""
        self._save_state()
        if self._visible_node_ids is None:
            self._visible_node_ids = {n["id"] for n in self._full_visjs_nodes}
        # Also hide literal nodes attached to this node
        literal_children = {
            e["to"]
            for e in self._full_visjs_edges
            if e.get("from") == node_id
            and any(n["id"] == e["to"] and n.get("node_kind") == "literal" for n in self._full_visjs_nodes)
        }
        self._visible_node_ids.discard(node_id)
        self._visible_node_ids -= literal_children
        self._apply_visibility_filter_inplace()
        self.visnetwork_panel.nodes = list(self.visjs_nodes)
        self.visnetwork_panel.edges = list(self.visjs_edges)
