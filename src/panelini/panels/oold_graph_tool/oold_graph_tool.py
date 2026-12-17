"""OO-LD graph tool: ``OOLDGraphDetailTool`` and its configuration models.

The tool's features live in mixins next to this module (``_graph``, ``_context_menu``,
``_creation``, ``_deletion``, ``_editing``, ``_visual_mappings``); this module holds the
state, the panel layout and undo/redo.
"""

import contextlib
import copy
import json
import math
import uuid
from collections.abc import Iterator
from typing import Any, Optional

import panel as pn
from rdflib import Graph as RDFGraph

from panelini.panels.jsoneditor import JsonEditor
from panelini.panels.monacoeditor import MonacoEditor
from panelini.panels.oold_graph_tool._context_menu import ContextMenuMixin
from panelini.panels.oold_graph_tool._creation import CreationMixin
from panelini.panels.oold_graph_tool._deletion import DeletionMixin
from panelini.panels.oold_graph_tool._editing import EditingMixin
from panelini.panels.oold_graph_tool._graph import GraphMixin
from panelini.panels.oold_graph_tool._visual_mappings import VisualMappingsMixin
from panelini.panels.oold_graph_tool.config import (
    EdgeLabelConfig,
    Entity,
    ExpansionStep,
    MultiExpansionPolicy,
    OOLDGraphConfig,
    SingleNodeExpansionPolicy,
)
from panelini.panels.oold_graph_tool.entity_adapter import (
    EntityAdapter,
    adapt_entity,
    adapt_type,
    is_schema_dict,
    register_pydantic_hierarchy,
)
from panelini.panels.oold_graph_tool.oold_schema_utils import (
    OOLDSchemaIntrospector,
)
from panelini.panels.oold_graph_tool.utils import (
    _DEFAULT_VIS_OPTIONS,
    _OOLD_META_STORE,
    _cls_node_id,
    lighten_color,
    numeric_to_color,
    plain_copy,
)
from panelini.panels.visnetwork import GraphDetailTool, VisNetwork

pn.extension("tabulator")  # For tables
pn.extension("jsoneditor")  # For viewing/editing node details (parent class)

__all__ = [
    "EdgeLabelConfig",
    "Entity",
    "ExpansionStep",
    "MultiExpansionPolicy",
    "OOLDGraphConfig",
    "OOLDGraphDetailTool",
    "SingleNodeExpansionPolicy",
    "numeric_to_color",
]


class OOLDGraphDetailTool(
    EditingMixin,
    GraphMixin,
    ContextMenuMixin,
    CreationMixin,
    DeletionMixin,
    VisualMappingsMixin,
    GraphDetailTool,
):
    def __init__(  # noqa: C901
        self,
        config: OOLDGraphConfig,
        **kwargs,
    ):
        """Initialize the OOLDGraphDetailTool.

        Args:
            entity_list: list of LinkedBaseModel entities to visualize
            edge_label_config: Configuration for edge labels (RDF predicates or JSON keys)
            entity_types: Dict mapping type names to classes for creating new entities
            type_colors: Optional dict mapping entity type names to hex color strings.
                        If not provided or incomplete, colors are auto-generated for unknown types.
            **kwargs: Additional arguments passed to GraphDetailTool
        """
        # Extract fields from config
        entity_list = config.entity_list
        entity_types = config.entity_types
        type_colors = config.type_colors
        self.expansion_policy = config.expansion_policy

        # ── Build schema registry and convert entity_types ──────────────
        self.schema_registry: dict[str, dict] = {}

        # Convert explicit entity_types (pydantic classes or schema dicts)
        converted_types: dict[str, dict] = {}
        _pydantic_classes: list[type] = []
        if entity_types is not None:
            for type_input in entity_types:
                if isinstance(type_input, type) and hasattr(type_input, "export_schema"):
                    _pydantic_classes.append(type_input)
                type_name, schema = adapt_type(type_input)
                converted_types[type_name] = schema
                self.schema_registry[type_name] = schema
                iri = schema.get("$id") or schema.get("iri")
                if iri:
                    self.schema_registry[iri] = schema

        # ── Apply schema_aliases overrides ────────────────────────────────
        self._schema_alias_keys: set[str] = set()
        if config.schema_aliases:
            self._schema_alias_keys = set(config.schema_aliases.keys())
            for alias, target_name in config.schema_aliases.items():
                target = self.schema_registry.get(target_name)
                if target:
                    self.schema_registry[alias] = target

        # ── Split entity_list into instances and bare classes/schemas ────
        _schema_extras: dict[str, dict] = {}
        _instances: list = []
        for item in entity_list:
            if isinstance(item, type) and hasattr(item, "export_schema"):
                _pydantic_classes.append(item)
                tname, tschema = adapt_type(item)
                _schema_extras[tname] = tschema
                self.schema_registry[tname] = tschema
                iri = tschema.get("$id") or tschema.get("iri")
                if iri:
                    self.schema_registry[iri] = tschema
            elif isinstance(item, dict) and is_schema_dict(item):
                tname, tschema = adapt_type(item)
                _schema_extras[tname] = tschema
                self.schema_registry[tname] = tschema
                iri = tschema.get("$id") or tschema.get("iri")
                if iri:
                    self.schema_registry[iri] = tschema
            else:
                _instances.append(item)

        # Collect pydantic classes from instances
        for item in _instances:
            if hasattr(item, "export_schema") and isinstance(item, type) is False:
                _pydantic_classes.append(type(item))

        # Enrich all pydantic schemas with $id and allOf AFTER all schemas
        # are in the registry (so enrichments aren't overwritten by adapt_type)
        for cls in _pydantic_classes:
            register_pydantic_hierarchy(cls, self.schema_registry)

        # Convert instances to EntityAdapter
        self.entity_list: list[EntityAdapter] = [adapt_entity(item, self.schema_registry) for item in _instances]
        for adapter in self.entity_list:
            if not adapter.get_iri():  # entities need an IRI to become graph nodes and RDF subjects
                adapter.set("id", f"urn:uuid:{adapter.get('uuid') or uuid.uuid4()}")
        self.entity_dict: dict[str, EntityAdapter] = {adapter.get_iri(): adapter for adapter in self.entity_list}

        # Color scheme for different entity types (optional, generated on the fly if not provided)
        self.type_colors = type_colors if type_colors is not None else {}
        self._color_index = 0  # For generating distinct colors
        self._predefined_colors = [
            lighten_color(c)
            for c in [
                "#4A90E2",  # Blue
                "#50C878",  # Emerald green
                "#FF6B6B",  # Coral red
                "#9B59B6",  # Purple
                "#F39C12",  # Orange
                "#1ABC9C",  # Turquoise
                "#E74C3C",  # Red
                "#3498DB",  # Light blue
                "#2ECC71",  # Green
                "#E67E22",  # Dark orange
                "#95A5A6",  # Gray
                "#34495E",  # Dark blue-gray
            ]
        ]

        # Store entity_types as dict[str, dict] (schema dicts)
        self.entity_types: dict[str, dict] = dict(converted_types) if converted_types else {}
        for entity in self.entity_list:
            if entity.type_name not in self.entity_types and entity.schema:
                self.entity_types[entity.type_name] = entity.schema
        for name, schema in _schema_extras.items():
            self.entity_types.setdefault(name, schema)

        self.introspector = OOLDSchemaIntrospector(self.schema_registry)

        # Undo/Redo stacks for tracking history
        self.undo_stack = []
        self.redo_stack = []
        self.max_history = 50  # Maximum number of undo states to keep

        # Property mapping state
        self.property_mappings = {"color": None, "size": None, "x": None, "y": None, "shape": None}
        self._available_properties: Optional[set[str]] = None  # Cache
        self._property_types = {}  # Cache: {prop_name: "numeric"|"categorical"|"string"}
        self._mapping_dropdowns: dict[str, pn.widgets.Select] = {}  # UI widgets
        self._mapping_options: dict[str, dict[str, Optional[str]]] = {}  # dropdown label -> property

        self.rdf_graph = RDFGraph()

        for element in self.entity_list:
            print(f"Parsing entity {element} with IRI {element.get_iri()} into RDF graph")
            jsonld_doc = element.to_jsonld()
            self.rdf_graph.parse(data=json.dumps(jsonld_doc), format="json-ld")

        self._build_iri_maps()

        # One node per entity; edges follow from the RDF graph
        self.visjs_nodes: list[dict[str, Any]] = [self._entity_node(e) for e in self.entity_dict.values()]
        self.visjs_edges: list[dict[str, Any]] = []

        ## add all edges between the nodes based on the relations in the OO-LD objects
        available_ids = {node["id"] for node in self.visjs_nodes}
        self._build_rdf_edges(available_ids)

        # Add class hierarchy (ExtendsSchema / SubClassOf / definesProperty / HasSchemaType)
        self._build_class_graph()

        # Store the complete (fully-expanded) graph for expand-menu computation
        self._full_visjs_nodes: list[dict] = [dict(n) for n in self.visjs_nodes]
        self._full_visjs_edges: list[dict] = [dict(e) for e in self.visjs_edges]

        # Compute visibility after _full_visjs_edges is built so policy BFS can
        # traverse any edge label (ExtendsSchema, HasSchemaType, knows, ...) generically.
        # _visible_edge_keys restricts which edges are shown --only those
        # traversed by the BFS, not all edges between visible nodes.
        vis_nodes, vis_edges = self._compute_initial_visibility()
        self._visible_node_ids: Optional[set[str]] = vis_nodes
        self._visible_edge_keys: Optional[set[tuple]] = vis_edges

        # Apply visibility filter (no-op when _visible_node_ids is None)
        self._apply_visibility_filter_inplace()

        # Editor state: which node each form/tab currently edits (None = nothing selected yet)
        self._detail_tab_initialized = False
        self._oold_form_kind: Optional[str] = None
        self._text_tab_node_id: Optional[str] = None
        self._text_tab_node_kind: Optional[str] = None
        self._current_single_node_id = ""  # entity shown in the OO-LD Form
        self._new_entity_node_id: Optional[str] = None
        self._pending_node_positions: dict[Any, dict] = {}  # placed-but-unsaved nodes -> position
        self.oold_comparison_tabulator: Optional[pn.widgets.Tabulator] = None
        self.oold_set_all_tabulator: Optional[pn.widgets.Tabulator] = None
        self._show_in_graph = {"individual": True, "all": True}  # "Reveal Changes" checkboxes
        self._batch_depth = 0  # > 0 while inside _undo_batch()
        self._batch_saved = False
        self._multi_kind = "entity"  # what the multi-node tables show: "entity" or "field" definitions

        # Create OO-LD tab columns BEFORE super().__init__ (which calls build_panel)
        self.oold_detail_col = pn.Column(sizing_mode="stretch_both")
        self.text_col = pn.Column(sizing_mode="stretch_width")
        self.viz_config_col = pn.Column(sizing_mode="stretch_width")
        self.query_col = pn.Column(sizing_mode="stretch_both")

        super().__init__(nodes=self.visjs_nodes, edges=self.visjs_edges)

        # Populate visualization config tab (the query tab is populated in build_panel)
        self._populate_viz_config_tab()

    def build_panel(self) -> None:
        """Override to add nodes_duplicated_callback to VisNetwork."""
        # Call parent to set up buttons and structure
        super().build_panel()

        # -- Persistent widgets for OO-LD Form tab (reused across node clicks) --
        self.oold_detail_col.clear()
        self.text_col.clear()

        self._oold_header = pn.pane.Markdown("")
        self.current_node_oold_editor = JsonEditor(
            value={},
            options={"schema": {"type": "object", "properties": {}}, "startval": {}},
            compact=True,
            sizing_mode="stretch_both",
            styles={"flex": "1 1 auto", "min-height": "0", "overflow-y": "auto"},
        )
        self._oold_apply_btn = pn.widgets.Button(label="Apply Changes", color="primary", width=150)
        self._oold_apply_btn.on_click(self._on_oold_form_apply)
        self._oold_jump_btn = pn.widgets.Button(
            label="Jump to Defining Schema", color="default", width=200, visible=False
        )
        # Only visible while a property node is shown, which sets the target
        self._oold_jump_btn.on_click(lambda _: self.show_node_details(self._oold_jump_target))
        self._oold_jump_target: Optional[str] = None
        self._oold_btn_row = pn.Row(
            self._oold_apply_btn,
            self._oold_jump_btn,
            styles={"flex": "0 0 auto", "margin-top": "auto"},
        )
        self.oold_detail_col.extend([self._oold_header, self.current_node_oold_editor, self._oold_btn_row])

        # -- Persistent widgets for Text tab --
        self.current_text_editor = MonacoEditor(
            value="{}",
            language="json",
            height=600,
            schema_store=_OOLD_META_STORE,  # resolves the meta-schema's refs (and a class's own $schema)
        )
        self.text_apply_button = pn.widgets.Button(label="Apply Changes", color="primary", width=150)
        self.text_apply_button.on_click(self._on_text_apply)
        self.text_col.extend([self.current_text_editor, self.text_apply_button])

        # Re-append OO-LD tabs (parent build_panel recreates detail_tabs)
        self.detail_tabs.append(("OO-LD Form", self.oold_detail_col))
        self.detail_tabs.append(("Text", self.text_col))
        self.detail_tabs.append(("Visualization Config", self.viz_config_col))

        # -- Query tab widgets --
        self._query_editor = JsonEditor(
            value={},
            options={"schema": {"type": "object", "properties": {}}, "startval": {}},
            compact=True,
            sizing_mode="stretch_both",
            styles={"flex": "1 1 auto", "min-height": "0", "overflow-y": "auto"},
        )
        self._query_apply_btn = pn.widgets.Button(
            label="Apply Query",
            color="primary",
            width=150,
        )
        self._query_apply_btn.on_click(self._on_query_apply)
        self._query_show_all_btn = pn.widgets.Button(
            label="Show All",
            color="warning",
            width=150,
        )
        self._query_show_all_btn.on_click(self._on_query_show_all)
        self._query_status = pn.pane.Markdown("")
        self._query_btn_row = pn.Row(
            self._query_apply_btn,
            self._query_show_all_btn,
            styles={"flex": "0 0 auto", "margin-top": "auto"},
        )
        self.query_col.extend([
            pn.pane.Markdown("### Graph Query"),
            self._query_editor,
            self._query_btn_row,
            self._query_status,
        ])
        self.detail_tabs.append(("Query", self.query_col))
        self._init_query_tab()

        # Add undo/redo buttons to edit row
        self.undo_button = pn.widgets.Button(label="↶ Undo (Ctrl+Z)", color="default", width=150)
        self.undo_button.on_click(lambda event: self.undo())

        self.redo_button = pn.widgets.Button(label="↷ Redo (Ctrl+Y)", color="default", width=150)
        self.redo_button.on_click(lambda event: self.redo())

        # Add undo/redo buttons to edit row
        self.edit_row.append(self.undo_button)
        self.edit_row.append(self.redo_button)

        # Recreate VisNetwork with duplication, edge creation, and context-menu callbacks
        self.visnetwork_panel = VisNetwork(
            nodes=self.nodes,
            edges=self.edges,
            options=copy.deepcopy(_DEFAULT_VIS_OPTIONS),
            network_event_callback=self.network_event_callback,
            nodes_duplicated_callback=self.on_nodes_duplicated,
            node_created_callback=self._on_node_created,
            edge_created_callback=self.on_edge_created,
            context_menu_callback=self._on_context_menu_item,
        )

        # Update the graph column to use the new visnetwork_panel
        self.graph_col.clear()
        self.graph_col.extend([self.edit_row, self.visnetwork_panel])

        # Add keyboard event handling for undo/redo
        self._setup_keyboard_handlers()

    def click_callback(self, event: dict[str, Any]) -> None:
        """Override to detect background clicks for visualization config.

        Args:
            event: Event data containing clicked node IDs
        """
        node_ids = event.get("nodes", [])

        if not node_ids:
            # Background click - show visualization config
            self.show_visualization_config()
        else:
            # Node click(s) - call parent behavior
            super().click_callback(event)

    def _get_color_for_type(self, entity_type_name: str) -> str:
        """Get the color for a given entity type.

        If the type doesn't have a color yet, generates one from a predefined palette.

        Args:
            entity_type_name: Name of the entity type

        Returns:
            Hex color string
        """
        if entity_type_name not in self.type_colors:
            # Generate a new color for this type
            color = self._predefined_colors[self._color_index % len(self._predefined_colors)]
            self.type_colors[entity_type_name] = color
            self._color_index += 1
            print(f"Assigned color {color} to type '{entity_type_name}'")

        return self.type_colors[entity_type_name]

    def _setup_keyboard_handlers(self) -> None:
        """Setup keyboard event handlers for undo/redo."""
        # Use Panel's jslink or JavaScript callbacks for keyboard events
        # We'll add this via the panel's _panel property
        # Note: This will be handled via the HTML pane in the panel
        # For now, we'll add buttons in the UI as the primary interface

    # ===== Undo/Redo Functionality =====

    @contextlib.contextmanager
    def _undo_batch(self) -> Iterator[None]:
        """Make all ``_save_state`` calls inside the block a single undo step."""
        if not self._batch_depth:
            self._batch_saved = False
        self._batch_depth += 1
        try:
            yield
        finally:
            self._batch_depth -= 1

    def _save_state(self) -> None:
        """Push the current state onto the undo stack and clear the redo stack.

        Inside ``_undo_batch`` only the first call pushes, so a batch is one undo step.
        """
        if self._batch_depth:
            if self._batch_saved:
                return
            self._batch_saved = True
        self.undo_stack.append(self._current_state_snapshot())
        if len(self.undo_stack) > self.max_history:
            self.undo_stack.pop(0)
        self.redo_stack.clear()

    def _current_state_snapshot(self) -> dict:
        """Return a snapshot of entities, schemas, visibility and visualization mappings."""
        # One call keeps the registry and the entity types pointing at the same schema dicts
        schema_registry, entity_types = plain_copy((self.schema_registry, self.entity_types))
        return {
            "schema_registry": schema_registry,
            "entity_types": entity_types,
            "entities": [e.deep_copy() for e in self.entity_list],
            "visible_node_ids": (set(self._visible_node_ids) if self._visible_node_ids is not None else None),
            "visible_edge_keys": (set(self._visible_edge_keys) if self._visible_edge_keys is not None else None),
            "property_mappings": dict(self.property_mappings),
        }

    def _restore_state(self, state: dict) -> None:
        """Restore entities, visibility and visualization mappings from a snapshot."""
        self._visible_node_ids = state["visible_node_ids"]
        raw_ek = state["visible_edge_keys"]
        self._visible_edge_keys = set(raw_ek) if raw_ek is not None else None
        self.property_mappings = dict(state["property_mappings"])
        self._restore_schemas(state)
        self.entity_list = [e.deep_copy() for e in state["entities"]]
        self._bind_entities_to_schemas()
        self.entity_dict = {e.get_iri(): e for e in self.entity_list}
        self._link_embedded_subobjects()
        self._rebuild_visualization()
        self._populate_viz_config_tab()  # dropdowns + info follow the restored mappings
        self._refresh_multi_field_editor()

    def _restore_schemas(self, state: dict) -> None:
        """Put the snapshotted schemas back. The dicts are updated in place: entities and the
        introspector hold references to the registry."""
        self.schema_registry.clear()
        self.schema_registry.update(state["schema_registry"])
        self.entity_types.clear()
        self.entity_types.update(state["entity_types"])
        self.introspector = OOLDSchemaIntrospector(self.schema_registry)

    def _bind_entities_to_schemas(self) -> None:
        """Point every entity at the (restored) schema dict of its class."""
        by_class_id = {_cls_node_id(schema): schema for schema in self.schema_registry.values()}
        for entity in self.entity_list:
            entity._schema = by_class_id.get(_cls_node_id(entity.schema), entity.schema)

    def _entity_node(self, entity: "EntityAdapter") -> dict[str, Any]:
        """Default vis.js node for an entity (colored by type; entity_type is used for duplication)."""
        return {
            "id": entity.get_iri(),
            "label": entity.name,
            "shape": "ellipse",
            "entity_type": entity.type_name,
            "color": self._get_color_for_type(entity.type_name),
        }

    def _rebuild_visualization(self) -> None:
        """Rebuild entire visualization from entity_list.

        Recreates nodes, RDF graph, and edges from scratch.
        Builds the full graph first, then applies the visibility filter.
        """
        # Build ALL entity nodes (no visibility filter yet)
        self.visjs_nodes = []
        self.visjs_edges = []

        for entity in self.entity_list:
            self.visjs_nodes.append(self._entity_node(entity))

        # Temporarily seed _full_visjs_nodes with entity nodes so that
        # _rebuild_visjs_edges() (which uses _full_visjs_nodes) can build
        # the class hierarchy correctly.
        self._full_visjs_nodes = [dict(n) for n in self.visjs_nodes]

        # Rebuild RDF graph and all edges (includes class hierarchy + full-graph storage)
        self._rebuild_rdf_graph()
        self._rebuild_visjs_edges()

        # Apply active mappings to all nodes (if mappings exist)
        if any(self.property_mappings.values()):
            self._apply_all_mappings()

        # Update visnetwork
        self.visnetwork_panel.nodes = list(self.visjs_nodes)
        self.visnetwork_panel.edges = list(self.visjs_edges)

    def undo(self) -> None:
        """Undo the last change."""
        if not self.undo_stack:
            return
        self.redo_stack.append(self._current_state_snapshot())
        self._restore_state(self.undo_stack.pop())

    def redo(self) -> None:
        """Redo the last undone change."""
        if not self.redo_stack:
            return
        self.undo_stack.append(self._current_state_snapshot())
        self._restore_state(self.redo_stack.pop())

    def _update_schema_in_registries(self, node_id: str, new_schema: dict) -> None:
        """Replace all registry entries whose class node ID matches *node_id*."""
        for key, schema in list(self.entity_types.items()):
            if _cls_node_id(schema) == node_id:
                self.entity_types[key] = new_schema
        for key, schema in list(self.schema_registry.items()):
            if _cls_node_id(schema) == node_id:
                self.schema_registry[key] = new_schema
        new_id = new_schema.get("$id") or new_schema.get("iri")
        if new_id:
            self.schema_registry[new_id] = new_schema
        new_title = new_schema.get("title")
        if new_title:
            self.schema_registry[new_title] = new_schema
            self.entity_types[new_title] = new_schema

    # ===== RDF → visjs edge building =====

    def _literal_node_id(self, entity_iri: str, pred_label: str) -> str:
        """Return a stable, path-scoped ID for a literal node: <entity_iri>#<field_name>."""
        field_name = self._field_name_for_predicate(self.entity_dict[entity_iri], pred_label)
        if field_name:
            return f"{entity_iri}#{field_name}"
        return f"{entity_iri}#literal_{pred_label}"

    @staticmethod
    def _resolve_prefix_ns(ctx: dict | list | None, prefix: str) -> str | None:
        """Look up a namespace prefix in a resolved JSON-LD context."""
        ctx_dicts: list[dict] = []
        if isinstance(ctx, dict):
            ctx_dicts = [ctx]
        elif isinstance(ctx, list):
            ctx_dicts = [c for c in ctx if isinstance(c, dict)]
        for cd in ctx_dicts:
            val = cd.get(prefix)
            if isinstance(val, str):
                return val
            if isinstance(val, dict) and "@id" in val:
                return val["@id"]
        return None

    def _register_curie(
        self,
        compact: str,
        ctx: dict | list | None,
        prefix_cache: dict[str, str | None],
    ) -> None:
        """Expand a single CURIE and store it in the bidirectional IRI maps."""
        if compact.startswith(("http://", "https://", "urn:")) or ":" not in compact:
            return
        prefix, local = compact.split(":", 1)
        if prefix not in prefix_cache:
            prefix_cache[prefix] = self._resolve_prefix_ns(ctx, prefix)
        ns = prefix_cache[prefix]
        if ns:
            expanded = ns + local
            self._iri_expand_map[compact] = expanded
            self._iri_compact_map[expanded] = compact

    def _is_iri_field(self, entity: "EntityAdapter", field_name: str) -> bool:
        """Return True if field_name is declared as @type:@id (URI reference) in the JSON-LD context."""
        return self.introspector.is_iri_field(entity.schema, field_name)

    def _get_class_for_node_id(self, node_id: str) -> dict | None:
        """Return the entity type schema dict whose class node IRI matches node_id, or None."""
        for schema in (self.entity_types or {}).values():
            if _cls_node_id(schema) == node_id:
                return schema
        return None

    def _resolved_parents(self, schema: dict) -> list[dict]:
        """Parent schemas (allOf/$ref) that resolve in the registry; external references are skipped."""
        parents = (self.introspector.resolve_ref(ref) for ref in self.introspector.get_parent_schema_refs(schema))
        return [p for p in parents if p is not None]

    def _is_ancestor_of(self, candidate: dict, target: dict) -> bool:
        """Return True if candidate is target or an ancestor of target (compared by class node ID)."""
        if _cls_node_id(candidate) == _cls_node_id(target):
            return True
        return any(self._is_ancestor_of(candidate, parent) for parent in self._resolved_parents(target))

    def _find_defining_schema(self, schema: dict, field_name: str) -> dict | None:
        """Find the schema in the inheritance chain that directly defines field_name."""
        if field_name in self.introspector.get_own_properties(schema):
            return schema
        for parent in self._resolved_parents(schema):
            found = self._find_defining_schema(parent, field_name)
            if found is not None:
                return found
        return None

    def _get_node_position(self, node_id: str) -> tuple[float, float] | None:
        """Return (x, y) of *node_id* from the last JS-synced positions, or *None*."""
        node = next((n for n in self.visnetwork_panel.nodes if n.get("id") == node_id), {})
        x, y = node.get("x"), node.get("y")
        return (float(x), float(y)) if x is not None and y is not None else None

    def _position_nodes_near(self, source_id: str, label_to_added: dict[str, set[str]]) -> None:
        """Set x/y on newly added nodes so they appear near *source_id*.

        Each node is placed at distance 100 from the source.  The angle is
        determined by hashing the edge label so that the same property always
        fans out in the same direction.  Multiple nodes sharing a label are
        spread evenly around the base angle.
        """
        pos = self._get_node_position(source_id)
        if pos is None:
            return
        src_x, src_y = pos
        distance = 100
        spread = 0.3  # radians between nodes sharing a label

        targets: dict[str, tuple[float, float]] = {}
        for lbl, node_ids in label_to_added.items():
            base_angle = (hash(lbl) % 360) * math.pi / 180
            nodes = sorted(node_ids)
            for i, nid in enumerate(nodes):
                if nid in targets:
                    continue
                angle = base_angle + (i - (len(nodes) - 1) / 2) * spread
                targets[nid] = (
                    src_x + distance * math.cos(angle),
                    src_y + distance * math.sin(angle),
                )

        for n in self.visjs_nodes:
            xy = targets.get(n.get("id"))
            if xy is not None:
                n["x"], n["y"] = xy

    def _parent_of_literal(self, node_id: str) -> tuple[str, str] | None:
        """Return (entity_iri, field_name) for a literal node ID, or None if not parseable."""
        if "#" not in node_id:
            return None
        entity_iri, rest = node_id.rsplit("#", 1)
        field_name = rest[len("literal_") :] if rest.startswith("literal_") else rest
        # Strip list-element suffix (e.g. "hobbies_1" -> "hobbies")
        if "_" in field_name and field_name.rsplit("_", 1)[-1].isdigit():
            field_name = field_name.rsplit("_", 1)[0]
        if entity_iri in self.entity_dict and field_name in self.introspector.get_properties(
            self.entity_dict[entity_iri].schema
        ):
            return entity_iri, field_name
        return None

    # ===== Literal value editing =====

    def _field_name_for_predicate(self, entity: "EntityAdapter", pred_label: str) -> Optional[str]:
        """Map an RDF predicate label back to the schema property name on an entity.

        Checks direct name match first, then scans the JSON-LD @context chain.
        """
        return self.introspector.field_name_for_predicate(entity.schema, pred_label)

    def _clear_detail_col(self, _event: Any = None) -> None:
        """Clear the detail column (used as a cancel-button callback)."""
        self.oold_detail_col.clear()
