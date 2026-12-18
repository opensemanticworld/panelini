"""Graph building: visibility from expansion policies, RDF and class-hierarchy edges, sync, Query tab."""

from __future__ import annotations

import json
import uuid
from collections.abc import Callable
from typing import Any

from oold.model import LinkedBaseModel
from rdflib import Graph as RDFGraph
from rdflib.namespace import RDF
from rdflib.term import Literal as RDFLiteral

# Imported as a module: the class does not exist yet while oold_graph_tool.py imports this mixin.
import panelini.panels.oold_graph_tool.oold_graph_tool as _tool
from panelini.panels.oold_graph_tool.config import (
    ExpansionStep,
    MultiExpansionPolicy,
    SingleNodeExpansionPolicy,
)
from panelini.panels.oold_graph_tool.entity_adapter import (
    EntityAdapter,
    is_schema_dict,
)
from panelini.panels.oold_graph_tool.oold_schema_utils import (
    MISSING,
    build_context_from_schema,
)
from panelini.panels.oold_graph_tool.utils import (
    _ATTR_VAL_NODE_COLOR,
    _CLS_NODE_COLOR,
    _FIELD_NODE_COLOR,
    _HAS_TYPE_EDGE_COLOR,
    _ISA_EDGE_COLOR,
    _SKIP_FIELDS,
    _cls_node_id,
    _truncate,
)


class GraphMixin:
    """Graph building: visibility from expansion policies, RDF and class-hierarchy edges, sync, Query tab. Mixed into ``OOLDGraphDetailTool``."""

    # ===== Expansion policy =====

    def _compute_initial_visibility(self: _tool.OOLDGraphDetailTool) -> tuple[set[str] | None, set[tuple] | None]:
        """Return the initial visible node IDs and edge keys based on expansion_policy.

        Returns (None, None) when no policy is set (means: show everything).
        Otherwise returns (node_ids, edge_keys) where edge_keys contains only
        edges actually traversed by the BFS --other edges between visible nodes
        are hidden until the user explicitly expands them.
        """
        if self.expansion_policy is None:
            return None, None
        if isinstance(self.expansion_policy, MultiExpansionPolicy):
            ids: set[str] = set()
            edges: set[tuple] = set()
            for p in self.expansion_policy.expansion_policies:
                p_ids, p_edges = self._apply_single_policy(p)
                ids |= p_ids
                edges |= p_edges
            return ids, edges
        return self._apply_single_policy(self.expansion_policy)

    def _apply_single_policy(
        self: _tool.OOLDGraphDetailTool,
        policy: SingleNodeExpansionPolicy,
    ) -> tuple[set[str], set[tuple]]:
        """BFS expansion from a root node along the configured relation steps.

        Returns (visible_node_ids, traversed_edge_keys).
        """
        root_id = self._resolve_root_id(policy.root_node)
        full_node_ids = {n["id"] for n in self._full_visjs_nodes}
        if root_id not in full_node_ids:
            return set(), set()

        visible: set[str] = {root_id}
        traversed_edges: set[tuple] = set()

        for step in policy.expansion_steps:
            current = set(visible)
            iterations = 0
            while current:
                if step.iter_limit is not None and iterations >= step.iter_limit:
                    break
                found: set[str] = set()
                step_edges: set[tuple] = set()
                for nid in current:
                    neighbors, edges = self._get_neighbors_via_relations(nid, step.relations)
                    found |= neighbors
                    step_edges |= edges
                new_nodes = found - visible
                visible |= new_nodes
                traversed_edges |= step_edges
                current = new_nodes
                iterations += 1

        return visible, traversed_edges

    def _get_neighbors_via_relations(
        self: _tool.OOLDGraphDetailTool, node_id: str, relations: list[str]
    ) -> tuple[set[str], set[tuple]]:
        """Return ``(node_ids, edge_keys)`` reachable from node_id via any of the given relations.

        Relations prefixed with '-' are traversed in reverse (incoming edges).
        Works on _full_visjs_edges so it covers instance-level AND class-hierarchy edges
        without any label-specific special-casing.
        """
        result: set[str] = set()
        edges: set[tuple] = set()
        for relation in relations:
            inverse = relation.startswith("-")
            label = relation[1:] if inverse else relation
            for edge in self._full_visjs_edges:
                frm, to = edge.get("from", ""), edge.get("to", "")
                if edge.get("label") == label and (to if inverse else frm) == node_id:
                    result.add(frm if inverse else to)
                    edges.add((frm, to, label))
        return result, edges

    def _build_iri_maps(self: _tool.OOLDGraphDetailTool) -> None:
        """Build bidirectional maps between compact and expanded IRIs.

        After JSON-LD parsing, compact IRIs like ``pers:Alice`` are expanded
        to full URIs like ``https://example.com/people/Alice`` in the RDF
        graph.  Entity nodes use compact IRIs as IDs, so we need these maps
        to match RDF subjects/objects back to entity node IDs.
        """
        self._iri_compact_map: dict[str, str] = {}
        self._iri_expand_map: dict[str, str] = {}
        prefix_cache: dict[str, str | None] = {}
        for entity in self.entity_list:
            compact = entity.get_iri()
            if compact.startswith(("http://", "https://", "urn:")):
                self._iri_compact_map[compact] = compact
                self._iri_expand_map[compact] = compact
                continue
            ctx = build_context_from_schema(entity.schema, self.schema_registry)
            self._register_curie(compact, ctx, prefix_cache)

        for schema in (self.entity_types or {}).values():
            sid = schema.get("$id") or schema.get("iri")
            if not sid or not isinstance(sid, str):
                continue
            ctx = build_context_from_schema(schema, self.schema_registry)
            self._register_curie(sid, ctx, prefix_cache)

    def _build_rdf_edges(self: _tool.OOLDGraphDetailTool, source_ids: set[str]) -> None:
        """Append RDF-derived edges (and literal nodes) to self.visjs_nodes / self.visjs_edges.

        For each triple (s, p, o) where s is in source_ids:
        - rdf:type triples: create HasRdfType edge if object matches a class node.
        - Literal o: create an orange literal node (ID = <entity_iri>#<field_name>) + add edge.
        - URIRef o in source_ids or matching a known class node ID: add edge.
        - Other external URI: skip (would clutter the graph).
        """
        class_node_ids: set[str] = {_cls_node_id(cls) for cls in (self.entity_types or {}).values()}
        compact_map = self._iri_compact_map
        expand_map = self._iri_expand_map
        expanded_source = set(source_ids)
        for sid in source_ids:
            exp = expand_map.get(sid)
            if exp:
                expanded_source.add(exp)
        lit_counter: dict[str, int] = {}
        for s, p, o in self.rdf_graph:
            s_str = str(s)
            if s_str not in expanded_source:
                continue
            s_compact = compact_map.get(s_str, s_str)
            if p == RDF.type:
                o_str = str(o)
                o_compact = compact_map.get(o_str, o_str)
                if o_compact in class_node_ids or o_str in class_node_ids:
                    self.visjs_edges.append({
                        "from": s_compact,
                        "to": o_compact,
                        "label": "HasRdfType",
                        "arrows": "to",
                        "color": _HAS_TYPE_EDGE_COLOR,
                    })
                continue
            pred_label = str(p).split("/")[-1].split("#")[-1]
            if isinstance(o, RDFLiteral):
                base_lit_id = self._literal_node_id(s_compact, pred_label)
                idx = lit_counter.get(base_lit_id, 0)
                lit_counter[base_lit_id] = idx + 1
                lit_id = base_lit_id if idx == 0 else f"{base_lit_id}_{idx}"
                # Literal nodes are rebuilt on every pass and the counter keeps their IDs unique
                self.visjs_nodes.append({
                    "id": lit_id,
                    "label": _truncate(str(o)),
                    "color": _ATTR_VAL_NODE_COLOR,
                    "shape": "ellipse",
                    "node_kind": "literal",
                })
                self.visjs_edges.append({
                    "from": s_compact,
                    "to": lit_id,
                    "label": pred_label,
                    "arrows": "to",
                })
            else:
                o_str = str(o)
                o_compact = compact_map.get(o_str, o_str)
                if (
                    o_compact in source_ids
                    or o_str in source_ids
                    or o_compact in class_node_ids
                    or o_str in class_node_ids
                ):
                    self.visjs_edges.append({
                        "from": s_compact,
                        "to": o_compact,
                        "label": pred_label,
                        "arrows": "to",
                    })
            # else: external URI reference --skip

    # ===== Expansion context-menu helpers =====

    def _snapshot_visible_edge_keys(self: _tool.OOLDGraphDetailTool) -> set[tuple]:
        """Return (from, to, label) keys for all edges currently between visible nodes."""
        ids = {n["id"] for n in self._full_visjs_nodes} if self._visible_node_ids is None else self._visible_node_ids
        return {
            (e.get("from", ""), e.get("to", ""), e.get("label", ""))
            for e in self._full_visjs_edges
            if e.get("from") in ids and e.get("to") in ids
        }

    def _apply_visibility_filter_inplace(self: _tool.OOLDGraphDetailTool) -> None:
        """Filter _full_visjs_nodes/_full_visjs_edges into visjs_nodes/visjs_edges.

        When _visible_node_ids is None, all nodes are shown (no filtering).
        Populates callback_name_dict on visible nodes that have hidden outgoing edges.
        """
        if self._visible_node_ids is None:
            self.visjs_nodes = [dict(n) for n in self._full_visjs_nodes]
            candidate_edges = self._full_visjs_edges
        else:
            self.visjs_nodes = [dict(n) for n in self._full_visjs_nodes if n["id"] in self._visible_node_ids]
            visible_ids = {n["id"] for n in self.visjs_nodes}
            candidate_edges = [
                e for e in self._full_visjs_edges if e.get("from") in visible_ids and e.get("to") in visible_ids
            ]
        if self._visible_edge_keys is None:
            self.visjs_edges = [dict(e) for e in candidate_edges]
        else:
            self.visjs_edges = [
                dict(e)
                for e in candidate_edges
                if (e.get("from", ""), e.get("to", ""), e.get("label", "")) in self._visible_edge_keys
            ]

        _structural_labels = {
            "ExtendsSchema",
            "SubClassOf",
            "definesProperty",
            "HasSchemaType",
            "HasRdfType",
            "HasRange",
        }
        for edge in self.visjs_edges:
            frm, to, lbl = edge.get("from", ""), edge.get("to", ""), edge.get("label", "")
            edge["id"] = f"{frm}|{lbl}|{to}"
            edge_cb: dict[str, str] = {}
            if self._visible_edge_keys is not None:  # in show-all mode every edge is already shown
                edge_cb["edge_expand_all"] = f"Expand All: {lbl}"
            edge_cb["edge_hide"] = "Hide"
            edge_cb["edge_hide_all"] = f"Hide All: {lbl}"
            if lbl not in _structural_labels and frm in self.entity_dict:
                edge_cb["edge_reveal_definition"] = "Reveal Definition"
            edge["callback_name_dict"] = edge_cb

        for node in self.visjs_nodes:
            if node.get("node_kind") == "literal":
                node["callback_name_dict"] = {"edit_value": "Edit Value", "hide": "Hide", "delete": "Delete"}
            else:
                cb = self._expand_dict_for_node(node["id"])
                cb["hide"] = "Hide"
                cb["delete"] = "Delete"
                node["callback_name_dict"] = cb

        if any(self.property_mappings.values()):
            self._apply_all_mappings()

    # ===== Synchronization =====

    def _rebuild_rdf_graph(self: _tool.OOLDGraphDetailTool) -> None:
        """Rebuild RDF graph from all entities in entity_list."""
        self.rdf_graph = RDFGraph()
        for entity in self.entity_list:
            self.rdf_graph.parse(data=json.dumps(entity.to_jsonld()), format="json-ld")
        self._build_iri_maps()

    def _rebuild_visjs_edges(self: _tool.OOLDGraphDetailTool) -> None:
        """Rebuild all edges (RDF + class hierarchy). Updates _full_visjs_* and applies filter.

        Uses _full_visjs_nodes as the working node set so that _build_class_graph()
        sees the complete node inventory (entity + class nodes).
        After building, stores the result in _full_visjs_edges/_full_visjs_nodes,
        then applies the visibility filter to produce visjs_nodes/visjs_edges.
        """
        # Work on the full node set so _build_class_graph() idempotency checks are correct.
        # Drop stale literal nodes --they are rebuilt fresh from the current RDF.
        self.visjs_nodes = [n for n in self._full_visjs_nodes if n.get("node_kind") != "literal"]
        self.visjs_edges = []

        all_entity_ids = set(self.entity_dict.keys())
        self._build_rdf_edges(all_entity_ids)

        # Add class hierarchy (ExtendsSchema / SubClassOf / definesProperty / HasSchemaType)
        self._build_class_graph()

        # Persist full graph (class nodes may have been added by _build_class_graph)
        self._full_visjs_nodes = [dict(n) for n in self.visjs_nodes]
        self._full_visjs_edges = [dict(e) for e in self.visjs_edges]

        # Apply visibility filter
        self._apply_visibility_filter_inplace()

    def _build_class_graph(self: _tool.OOLDGraphDetailTool) -> None:  # noqa: C901
        """Add class-hierarchy nodes and edges for all types in entity_types.

        Uses OO-LD schema introspection (allOf/$ref, properties, @context)
        instead of Python class introspection.

        Always emits all nodes/edges --no visibility filtering.
        Safe to call multiple times --every node/edge is only added if absent.
        """
        if not self.entity_types:
            return

        existing_node_ids = {n["id"] for n in self.visjs_nodes}

        def _ensure_node(schema: dict, color: str = _CLS_NODE_COLOR) -> str:
            nid = _cls_node_id(schema)
            if nid not in existing_node_ids:
                self.visjs_nodes.append({
                    "id": nid,
                    "label": self.introspector.get_type_name(schema),
                    "color": color,
                    "shape": "ellipse",
                    "node_kind": "class",
                })
                existing_node_ids.add(nid)
            return nid

        existing_edges: set[tuple] = {(e.get("from"), e.get("to"), e.get("label")) for e in self.visjs_edges}

        def _add_edge(from_id: str, to_id: str, label: str, **kwargs: Any) -> None:
            key = (from_id, to_id, label)
            if key not in existing_edges:
                self.visjs_edges.append({"from": from_id, "to": to_id, "label": label, "arrows": "to", **kwargs})
                existing_edges.add(key)

        for schema in self.entity_types.values():
            cls_nid = _ensure_node(schema)

            # ExtendsSchema / SubClassOf edges via allOf $ref
            schema_id = schema.get("$id") or schema.get("iri") or ""
            isa_label = "SubClassOf" if schema_id in self._schema_alias_keys else "ExtendsSchema"
            for ref in self.introspector.get_parent_schema_refs(schema):
                parent = self.introspector.resolve_ref(ref)
                if parent is not None:
                    parent_nid = _ensure_node(parent)
                    _add_edge(cls_nid, parent_nid, isa_label, color=_ISA_EDGE_COLOR)

            # definesProperty edges (own fields only)
            own_field_names = self.introspector.get_own_properties(schema)
            all_props = self.introspector.get_properties(schema)
            for field_name in own_field_names:
                prop_info = all_props[field_name]
                field_nid = f"{cls_nid}#field_{field_name}"
                if field_nid not in existing_node_ids:
                    self.visjs_nodes.append({
                        "id": field_nid,
                        "label": field_name,
                        "color": _FIELD_NODE_COLOR,
                        "shape": "ellipse",
                        "node_kind": "field",
                    })
                    existing_node_ids.add(field_nid)
                _add_edge(cls_nid, field_nid, "definesProperty")

                # HasRange
                target_ref = prop_info.ref or prop_info.range
                target_schema = self.introspector.resolve_ref(target_ref) if target_ref else None
                if target_schema is not None:
                    ann_nid = _ensure_node(target_schema)
                else:
                    ann_nid = f"{field_nid}#type"
                    if ann_nid not in existing_node_ids:
                        base_type, is_list, _ = self.introspector.classify_property(prop_info)
                        type_label = f"list[{base_type}]" if is_list else base_type
                        self.visjs_nodes.append({
                            "id": ann_nid,
                            "label": type_label,
                            "color": _ATTR_VAL_NODE_COLOR,
                            "shape": "ellipse",
                            "node_kind": "type",
                        })
                        existing_node_ids.add(ann_nid)
                _add_edge(field_nid, ann_nid, "HasRange", color=_ISA_EDGE_COLOR)

                # default value node
                if not prop_info.required and prop_info.default is not MISSING:
                    default_nid = f"{field_nid}#default"
                    if default_nid not in existing_node_ids:
                        default_label = json.dumps(prop_info.default, default=str)
                        self.visjs_nodes.append({
                            "id": default_nid,
                            "label": _truncate(default_label),
                            "color": _ATTR_VAL_NODE_COLOR,
                            "shape": "ellipse",
                            "node_kind": "default",
                        })
                        existing_node_ids.add(default_nid)
                    _add_edge(field_nid, default_nid, "default")

                # description node
                if prop_info.description:
                    desc_nid = f"{field_nid}#description"
                    if desc_nid not in existing_node_ids:
                        self.visjs_nodes.append({
                            "id": desc_nid,
                            "label": _truncate(prop_info.description),
                            "color": _ATTR_VAL_NODE_COLOR,
                            "shape": "ellipse",
                            "node_kind": "description",
                        })
                        existing_node_ids.add(desc_nid)
                    _add_edge(field_nid, desc_nid, "description")

                # constraint nodes
                constraint_map = {
                    "minimum": "ge",
                    "maximum": "le",
                    "exclusiveMinimum": "gt",
                    "exclusiveMaximum": "lt",
                    "minLength": "min_length",
                    "maxLength": "max_length",
                    "multipleOf": "multiple_of",
                }
                for json_key, attr_label in constraint_map.items():
                    val = prop_info.constraints.get(json_key)
                    if val is not None:
                        constraint_nid = f"{field_nid}#constraint_{attr_label}"
                        if constraint_nid not in existing_node_ids:
                            self.visjs_nodes.append({
                                "id": constraint_nid,
                                "label": str(val),
                                "color": _ATTR_VAL_NODE_COLOR,
                                "shape": "ellipse",
                                "node_kind": "constraint",
                            })
                            existing_node_ids.add(constraint_nid)
                        _add_edge(field_nid, constraint_nid, attr_label)

        # HasSchemaType edges from all instances to their class
        for entity in self.entity_list:
            type_name = entity.type_name
            if type_name not in self.entity_types:
                continue
            # Every entity has a node and every type got a class node above
            _add_edge(
                entity.get_iri(),
                _cls_node_id(self.entity_types[type_name]),
                "HasSchemaType",
                color=_HAS_TYPE_EDGE_COLOR,
            )

    def _sync_entity_to_visjs(self: _tool.OOLDGraphDetailTool, entity: EntityAdapter) -> None:
        """Sync a single entity's data to its corresponding visjs node.

        Updates node label if entity.name changed.  Both the filtered
        (``visjs_nodes``) and full (``_full_visjs_nodes``) lists are
        updated so that later visibility rebuilds preserve the change.

        Args:
            entity: The updated entity
        """
        iri = entity.get_iri()
        for node_list in (self._full_visjs_nodes, self.visjs_nodes):
            for node in node_list:
                if node["id"] == iri:
                    node["label"] = entity.name
                    break

    def _link_embedded_subobjects(self: _tool.OOLDGraphDetailTool) -> None:
        """Make registered sub-object entities and the values embedded in their parents one and the same dict.

        The parent's embedded value is the source of truth: when a parent was edited (its form replaces the
        embedded dicts), the registered sub-object takes over the new content, keeping its own dict so edits
        of the sub-object node reach the parent in place.
        """
        for entity in list(self.entity_list):
            self._link_subobjects_of(entity)

    def _link_subobjects_of(self: _tool.OOLDGraphDetailTool, entity: EntityAdapter) -> None:
        for field_name, prop_info in self.introspector.get_properties(entity.schema).items():
            value = entity.get(field_name)
            if field_name in _SKIP_FIELDS or prop_info.range or not prop_info.ref or not value:
                continue  # only embedded sub-objects
            items = value if isinstance(value, list) else [value]
            for index, item in enumerate(items):
                sub = self.entity_dict.get(item.get("id") or item.get("@id", "")) if isinstance(item, dict) else None
                if sub is None or sub is entity:
                    continue
                if sub.data is not item:
                    sub.data.clear()
                    sub.data.update(item)
                    if isinstance(value, list):
                        value[index] = sub.data
                    else:
                        entity.set(field_name, sub.data)
                self._link_subobjects_of(sub)

    def _full_sync_after_edit(
        self: _tool.OOLDGraphDetailTool,
        replace_nodes: bool = False,
        reveal_edge: Callable[[tuple], bool] | None = None,
    ) -> None:
        """Perform full sync of all data structures after entity edit.

        Ensures consistency between LinkedBaseModel instances, RDF graph,
        and visualization (nodes and edges).

        Args:
            replace_nodes: When True, replace the entire node list (removes stale nodes
                such as old literal nodes). When False, use update_nodes to preserve
                positions for entity edits where no nodes are added/removed.
            reveal_edge: Optional filter on the ``(from, to, label)`` keys of new edges between
                visible nodes. Only edges it accepts are revealed; by default all of them are.
        """
        # Values (and entities) changed: rediscover the mappable properties next time the tab is shown
        self._available_properties = None
        self._link_embedded_subobjects()

        # Snapshot edge keys before rebuild so we can detect genuinely new edges
        old_edge_keys: set[tuple] | None = None
        if self._visible_edge_keys is not None:
            old_edge_keys = {(e.get("from", ""), e.get("to", ""), e.get("label", "")) for e in self._full_visjs_edges}

        # Rebuild RDF graph
        self._rebuild_rdf_graph()

        # Rebuild edges
        self._rebuild_visjs_edges()

        # Auto-reveal edges that are new since the snapshot and have both endpoints visible
        vis_edges = self._visible_edge_keys
        if old_edge_keys is not None and vis_edges is not None:
            visible = self._visible_node_ids or {n["id"] for n in self._full_visjs_nodes}
            for e in self._full_visjs_edges:
                key = (e.get("from", ""), e.get("to", ""), e.get("label", ""))
                if (
                    key not in old_edge_keys
                    and e.get("from") in visible
                    and e.get("to") in visible
                    and (reveal_edge is None or reveal_edge(key))
                ):
                    vis_edges.add(key)
            self._apply_visibility_filter_inplace()

        # Sync node labels
        for entity in self.entity_list:
            self._sync_entity_to_visjs(entity)

        # Reapply active mappings if any are set
        if any(self.property_mappings.values()):
            print("Reapplying active visualization mappings after edit...")
            self._apply_all_mappings()

        # Remove any literal nodes that no longer exist after the rebuild
        current_node_ids = {n["id"] for n in self.visjs_nodes}
        stale_literal_ids = [
            n["id"]
            for n in self.visnetwork_panel.nodes
            if n.get("node_kind") == "literal" and n["id"] not in current_node_ids
        ]
        if stale_literal_ids:
            self.visnetwork_panel.remove_nodes(stale_literal_ids)

        # Update visnetwork --replace_nodes removes stale non-literal nodes; update_nodes preserves positions
        if replace_nodes:
            self.visnetwork_panel.nodes = list(self.visjs_nodes)
        else:
            self.visnetwork_panel.update_nodes(self.visjs_nodes)
        self.visnetwork_panel.edges = list(self.visjs_edges)

        # Refresh tables if displayed
        self._refresh_oold_tabulators()

    # ===== Query Tab =====

    def _get_all_edge_labels(self: _tool.OOLDGraphDetailTool) -> list[str]:
        """Return sorted unique edge labels from the full graph."""
        return sorted({e["label"] for e in self._full_visjs_edges})  # every edge is a labelled relation

    def _build_query_schema(self: _tool.OOLDGraphDetailTool) -> dict:
        """Build a JSON Schema for the multi-policy query editor."""
        labels = self._get_all_edge_labels()
        relation_enum = []
        for lbl in labels:
            relation_enum.append(lbl)
            relation_enum.append(f"-{lbl}")
        step_schema = {
            "type": "object",
            "title": "Step",
            "properties": {
                "relations": {
                    "type": "array",
                    "title": "Relations",
                    "items": {
                        "type": "string",
                        "enum": relation_enum if relation_enum else ["(no relations)"],
                    },
                    "description": "Edge labels to follow (prefix - for inverse/incoming)",
                },
                "iter_limit": {
                    "type": "integer",
                    "title": "Depth Limit",
                    "default": 1,
                    "minimum": 1,
                    "description": "Max BFS depth per step",
                },
            },
            "required": ["relations"],
        }
        return {
            "type": "object",
            "title": "Query",
            "properties": {
                "policies": {
                    "type": "array",
                    "format": "tabs",
                    "title": "Policies",
                    "items": {
                        "type": "object",
                        "title": "Policy",
                        "properties": {
                            "root_node": {
                                "type": "string",
                                "title": "Root Node",
                                "description": "Name or ID of the root node",
                            },
                            "steps": {
                                "type": "array",
                                "title": "Steps",
                                "items": step_schema,
                                "default": [{"relations": [], "iter_limit": 1}],
                            },
                        },
                        "required": ["root_node", "steps"],
                    },
                },
            },
        }

    def _init_query_tab(self: _tool.OOLDGraphDetailTool) -> None:
        """Initialize query tab schema and pre-populate from current policy."""
        schema = self._build_query_schema()
        empty_policy = {"root_node": "", "steps": [{"relations": [], "iter_limit": 1}]}
        startval = {"policies": [empty_policy]}

        policies = self._extract_policies_from_expansion()
        if policies:
            policy_vals = []
            for p in policies:
                root_label = self._node_display_name(self._resolve_root_id(p.root_node))
                steps_val = []
                for step in p.expansion_steps:
                    steps_val.append({
                        "relations": list(step.relations),
                        "iter_limit": step.iter_limit if step.iter_limit is not None else 1,
                    })
                policy_vals.append({
                    "root_node": root_label,
                    "steps": steps_val if steps_val else [{"relations": [], "iter_limit": 1}],
                })
            startval = {"policies": policy_vals}

        self._query_editor.set_schema(schema, startval=startval)
        self._update_query_status()

    def _node_display_name(self: _tool.OOLDGraphDetailTool, node_id: str) -> str:
        """Return the display label for a node ID, or the ID itself."""
        for n in self._full_visjs_nodes:
            if n.get("id") == node_id:
                return n.get("label", node_id)
        return node_id

    def _resolve_query_root(self: _tool.OOLDGraphDetailTool, root_str: str) -> str | None:
        """Resolve a user-typed root node string to a node ID.

        Matches by exact ID, exact label (case-insensitive), or 'label (id)' format.
        """
        root_str = root_str.strip()
        node_ids = {n["id"] for n in self._full_visjs_nodes}
        if root_str in node_ids:
            return root_str
        by_label = next((n["id"] for n in self._full_visjs_nodes if n["label"].lower() == root_str.lower()), None)
        if by_label is not None:
            return by_label
        candidate = root_str[root_str.rfind("(") + 1 :].rstrip(")")  # "label (id)"
        return candidate if candidate in node_ids else None

    def _extract_policies_from_expansion(self: _tool.OOLDGraphDetailTool) -> list[SingleNodeExpansionPolicy]:
        """Extract the list of SingleNodeExpansionPolicy from the current expansion_policy."""
        if isinstance(self.expansion_policy, MultiExpansionPolicy):
            return list(self.expansion_policy.expansion_policies)
        if isinstance(self.expansion_policy, SingleNodeExpansionPolicy):
            return [self.expansion_policy]
        return []

    @staticmethod
    def _resolve_root_id(root: Any) -> str:
        """Node ID of a policy's root_node: a class/schema, an entity (dict or model), or an ID string."""
        if isinstance(root, type) or (isinstance(root, dict) and is_schema_dict(root)):
            return _cls_node_id(root)
        if isinstance(root, dict):
            return root.get("id") or root.get("@id", "")
        if isinstance(root, LinkedBaseModel):
            return str(root.get_iri())
        return str(root)

    def _on_query_apply(self: _tool.OOLDGraphDetailTool, event: Any) -> None:
        """Apply the query expansion policy built from the UI.

        Stateless: the result is computed from the full graph only, so it never depends on a
        previous apply / show-all cycle. If every policy fails, the current view is kept.
        """
        editor_val = self._query_editor.get_value()
        policies_data = editor_val.get("policies", [])
        if not policies_data:
            self._query_status.object = "**Error:** Add at least one policy."
            return

        all_nodes: set[str] = set()
        all_edges: set[tuple] = set()
        errors: list[str] = []

        for i, p_data in enumerate(policies_data):
            root_str = p_data.get("root_node", "")
            root_id = self._resolve_query_root(root_str)
            if not root_id:
                errors.append(f"Policy {i + 1}: root '{root_str}' not found")
                continue

            steps_data = p_data.get("steps", [])
            expansion_steps = []
            for s in steps_data:
                rels = s.get("relations", [])
                if not rels:
                    continue
                limit = s.get("iter_limit", 1)
                expansion_steps.append(
                    ExpansionStep(
                        uuid=str(uuid.uuid4()),
                        name=f"step_{len(expansion_steps)}",
                        relations=rels,
                        iter_limit=limit,
                    )
                )
            if not expansion_steps:
                errors.append(f"Policy {i + 1}: no steps with relations")
                continue

            policy = SingleNodeExpansionPolicy(
                uuid=str(uuid.uuid4()),
                name=f"query_{root_id}",
                root_node=root_id,
                expansion_steps=expansion_steps,
            )
            vis_nodes, vis_edges = self._apply_single_policy(policy)
            all_nodes |= vis_nodes
            all_edges |= vis_edges

        if not all_nodes:  # every policy failed (a valid policy always shows its root)
            self._query_status.object = "**Error:** No matching nodes found.\n\n" + "\n".join(f"- {e}" for e in errors)
            return

        self._visible_node_ids = all_nodes
        self._visible_edge_keys = all_edges
        self._apply_visibility_filter_inplace()
        self.visnetwork_panel.nodes = self.visjs_nodes
        self.visnetwork_panel.edges = self.visjs_edges
        self._update_query_status(errors)

    def _on_query_show_all(self: _tool.OOLDGraphDetailTool, event: Any) -> None:
        """Reset visibility to show all nodes and edges."""
        self._visible_node_ids = None
        self._visible_edge_keys = None
        self._apply_visibility_filter_inplace()
        self.visnetwork_panel.nodes = self.visjs_nodes
        self.visnetwork_panel.edges = self.visjs_edges
        self._update_query_status()

    def _update_query_status(self: _tool.OOLDGraphDetailTool, errors: list[str] | None = None) -> None:
        """Update the query status markdown with current visibility counts."""
        total_nodes = len(self._full_visjs_nodes)
        total_edges = len(self._full_visjs_edges)
        shown_nodes = len(self.visjs_nodes)
        shown_edges = len(self.visjs_edges)
        if self._visible_node_ids is None and self._visible_edge_keys is None:
            msg = f"Showing all **{total_nodes}** nodes and **{total_edges}** edges"
        else:
            msg = (
                f"Showing **{shown_nodes}**/{total_nodes} nodes and **{shown_edges}**/{total_edges} edges *(filtered)*"
            )
        if errors:
            msg += "\n\n" + "\n".join(f"- {e}" for e in errors)
        self._query_status.object = msg
