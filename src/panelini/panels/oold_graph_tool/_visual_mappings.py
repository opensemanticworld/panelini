"""Visualization Config tab: map properties to node color, shape, size and position."""

from __future__ import annotations

from enum import Enum
from typing import Any, Callable

import panel as pn

# Imported as a module: the class does not exist yet while oold_graph_tool.py imports this mixin.
import panelini.panels.oold_graph_tool.oold_graph_tool as _tool
from panelini.panels.oold_graph_tool.utils import (
    lighten_color,
    numeric_to_color,
)


class VisualMappingsMixin:
    """Visualization Config tab: map properties to node color, shape, size and position. Mixed into ``OOLDGraphDetailTool``."""

    # ===== Visualization Configuration =====

    def _populate_viz_config_tab(self: _tool.OOLDGraphDetailTool) -> None:
        """Populate the visualization configuration tab with UI controls."""
        # Discover properties if not cached
        self._discover_available_properties()

        # Clear and rebuild UI
        self.viz_config_col.clear()

        self.viz_config_col.append(pn.pane.Markdown("### Visualization Configuration"))
        self.viz_config_col.append(
            pn.pane.Markdown(
                "Map entity properties to visual properties, then click 'Apply Mappings' to update the visualization."
            )
        )

        # Create mapping controls
        mapping_controls = self._create_mapping_controls()
        self.viz_config_col.append(mapping_controls)

        # Button row with Apply and Reset
        button_row = pn.Row()

        apply_button = pn.widgets.Button(label="Apply Mappings", color="primary", width=200)
        apply_button.on_click(self._on_apply_mappings)

        reset_button = pn.widgets.Button(label="Reset All Mappings", color="warning", width=200)
        reset_button.on_click(self._on_reset_mappings)

        button_row.append(apply_button)
        button_row.append(reset_button)
        self.viz_config_col.append(button_row)

        # Info section showing current mappings
        self.viz_config_col.append(self._add_mapping_info_section())

    def show_visualization_config(self: _tool.OOLDGraphDetailTool) -> None:
        """Show visualization configuration UI in the viz config tab."""
        # Populate the tab (will refresh if already populated)
        self._populate_viz_config_tab()

        # Switch to viz config tab (index 3)
        self.detail_tabs.active = 3

    def _discover_available_properties(self: _tool.OOLDGraphDetailTool) -> None:
        """Discover all properties from entity_list and classify their types."""
        if self._available_properties is not None:
            return  # Already cached

        all_properties = set()
        type_samples: dict[str, list] = {}  # {prop_name: [sample_values]}
        prop_infos: dict[str, Any] = {}  # PropertyInfo from the first entity that has the field

        for entity in self.entity_list:
            for prop_name, prop_info in self.introspector.get_properties(entity.schema).items():
                if prop_name in ["id", "type", "__iris__", "uuid"]:  # internal fields
                    continue
                all_properties.add(prop_name)
                prop_infos.setdefault(prop_name, prop_info)
                value = entity.data.get(prop_name)
                type_samples.setdefault(prop_name, []).extend([] if value is None else [value])

        # Classify types
        for prop_name in all_properties:
            if not type_samples[prop_name]:
                self._property_types[prop_name] = "unknown"
                continue
            prop_info = prop_infos[prop_name]

            base_type, is_list, is_optional = self.introspector.classify_property(prop_info)

            # Skip lists and complex types
            if is_list:
                continue

            # Classify
            if base_type in ("integer", "number"):
                self._property_types[prop_name] = "numeric"
            elif base_type == "boolean" or prop_info.enum_values:
                self._property_types[prop_name] = "categorical"
            else:
                self._property_types[prop_name] = "string"

        # Add special pseudo-property for entity type
        all_properties.add("entity_type")
        self._property_types["entity_type"] = "categorical"

        self._available_properties = {
            prop
            for prop in all_properties
            if prop in self._property_types  # Only include classified properties
        }

    def _create_mapping_controls(self: _tool.OOLDGraphDetailTool) -> pn.Column:
        """Create dropdown controls for each visual property mapping."""
        controls = pn.Column()

        # Build property options with type labels
        prop_options = {"(None)": None}  # Default option to clear mapping
        for prop_name in sorted(self._available_properties or ()):
            prop_type = self._property_types.get(prop_name, "unknown")
            label = f"{prop_name} ({prop_type})"
            prop_options[label] = prop_name

        # Define visual properties with recommended types
        visual_props = {
            "color": ["categorical", "string", "numeric"],  # numeric for gradient coloring
            "size": ["numeric"],
            "x": ["numeric"],
            "y": ["numeric"],
            "shape": ["categorical", "string"],
        }

        for visual_prop, recommended_types in visual_props.items():
            # Filter to recommended types (but show all if none match)
            recommended_options = {
                label: prop
                for label, prop in prop_options.items()
                if prop is None or self._property_types.get(prop) in recommended_types
            }

            if len(recommended_options) == 1:  # Only "(None)"
                recommended_options = prop_options  # Show all

            # Current mapping
            current_mapping = self.property_mappings.get(visual_prop)
            # "(None)" maps to None; a restored mapping to a property no longer offered shows "(None)" too
            current_value = next(
                (label for label, prop in recommended_options.items() if prop == current_mapping), "(None)"
            )

            # Create dropdown
            dropdown = pn.widgets.Select(
                label=f"{visual_prop.title()} Property",
                options=list(recommended_options.keys()),
                value=current_value,
                width=400,
            )

            # Store dropdown reference
            self._mapping_dropdowns[visual_prop] = dropdown

            # Don't auto-apply on change - wait for button click; keep the label -> property map
            self._mapping_options[visual_prop] = recommended_options

            controls.append(dropdown)

        return controls

    def _on_apply_mappings(self: _tool.OOLDGraphDetailTool, event: Any) -> None:
        """Apply the current mapping selections from dropdowns.

        Args:
            event: Button click event
        """
        self._save_state()

        # Dropdown labels ("age (numeric)") map back to property names
        for visual_prop, dropdown in self._mapping_dropdowns.items():
            self.property_mappings[visual_prop] = self._mapping_options[visual_prop][dropdown.value]

        self._apply_all_mappings()
        # update_nodes for proper reactivity
        self.visnetwork_panel.update_nodes(self.visjs_nodes)
        self.viz_config_col[-1] = self._add_mapping_info_section()

    def _apply_all_mappings(self: _tool.OOLDGraphDetailTool) -> None:
        """Apply all active property mappings to the visible entity nodes."""
        active = {visual: prop for visual, prop in self.property_mappings.items() if prop}
        builders: dict[str, Callable[[str], Callable]] = {
            "size": self._build_size_transformer,
            "color": self._build_color_mapper,
            "x": self._build_position_transformer,
            "y": self._build_position_transformer,
            "shape": self._build_shape_mapper,
        }
        transformers = {visual: builders[visual](prop) for visual, prop in active.items()}

        for node in self.visjs_nodes:
            entity = self.entity_dict.get(node["id"])
            if entity is None:  # class, field and literal nodes keep their default look
                continue
            # "entity_type" is a pseudo-property for the entity's type name
            values = {
                visual: entity.type_name if prop == "entity_type" else entity.data.get(prop)
                for visual, prop in active.items()
            }

            if "size" in transformers and isinstance(values["size"], (int, float)):
                node["size"] = transformers["size"](values["size"])
                node["shape"] = "dot"  # ellipses ignore size; a shape mapping below overrides this
            if "color" in transformers:
                node["color"] = transformers["color"](values["color"])
            positioned = False
            for axis in ("x", "y"):
                if axis not in transformers:
                    continue
                if isinstance(values[axis], (int, float)):
                    node[axis] = transformers[axis](values[axis])
                    positioned = True
                else:
                    node.pop(axis, None)
            if "x" in transformers or "y" in transformers:
                node["fixed"] = positioned  # nodes without a mapped position move freely
            if "shape" in transformers:
                node["shape"] = transformers["shape"](values["shape"])

    @staticmethod
    def _category_key(value: Any) -> str | None:
        """Normalize a value for categorical mappings: Enum members by value, lists by their first item."""
        if isinstance(value, Enum):  # pydantic entities keep Enum members in their data
            value = value.value
        if isinstance(value, list):
            value = value[0] if value else None
        return None if value is None else str(value)

    def _numeric_values(self: _tool.OOLDGraphDetailTool, prop_name: str) -> list[float]:
        """All numeric values of ``prop_name`` across entities (missing and non-numeric values skipped)."""
        return [v for e in self.entity_list if isinstance(v := e.data.get(prop_name), (int, float))]

    def _linear_scale(
        self: _tool.OOLDGraphDetailTool, prop_name: str, lo: float, hi: float, default: float
    ) -> Callable[[float], float]:
        """Map the value range of ``prop_name`` linearly onto [lo, hi]; ``default`` if there is no range."""
        values = self._numeric_values(prop_name)
        min_val, max_val = min(values, default=0), max(values, default=0)
        if min_val == max_val:
            return lambda _value: default
        return lambda value: lo + (value - min_val) / (max_val - min_val) * (hi - lo)

    def _assign_categories(self: _tool.OOLDGraphDetailTool, prop_name: str, palette: list[str]) -> dict[str, str]:
        """Assign palette entries (cycling) to the sorted distinct values of ``prop_name``."""
        keys = sorted({k for e in self.entity_list if (k := self._category_key(e.data.get(prop_name))) is not None})
        return {key: palette[i % len(palette)] for i, key in enumerate(keys)}

    def _build_size_transformer(self: _tool.OOLDGraphDetailTool, prop_name: str) -> Callable:
        """Build transformer for property -> node size (10-50 px)."""
        return self._linear_scale(prop_name, 10, 50, default=25)

    def _build_position_transformer(self: _tool.OOLDGraphDetailTool, prop_name: str) -> Callable:
        """Build transformer for property -> x/y position (-200 to 200)."""
        return self._linear_scale(prop_name, -200, 200, default=0)

    def _build_color_mapper(self: _tool.OOLDGraphDetailTool, prop_name: str) -> Callable:
        """Build mapper for property -> color (type colors, a viridis gradient, or discrete colors)."""
        if prop_name == "entity_type":  # the value is the entity's type name
            return lambda value: self._get_color_for_type(value)
        if self._property_types.get(prop_name) == "numeric":
            values = self._numeric_values(prop_name)
            min_val, max_val = min(values, default=0), max(values, default=0)
            return lambda value: lighten_color(numeric_to_color(value, min_val, max_val, colormap_name="viridis"))

        value_to_color = self._assign_categories(prop_name, self._predefined_colors)
        default_color = self._get_color_for_type("Entity")
        return lambda value: value_to_color.get(self._category_key(value) or "", default_color)

    def _build_shape_mapper(self: _tool.OOLDGraphDetailTool, prop_name: str) -> Callable:
        """Build mapper for property -> vis.js shape (one shape per type or distinct value)."""
        # Available shapes in vis.js - ordered for visual distinction
        shapes = ["ellipse", "box", "diamond", "star", "triangle", "triangleDown", "square", "hexagon"]
        if prop_name == "entity_type":
            type_names = sorted({entity.type_name for entity in self.entity_list})
            type_to_shape = {name: shapes[i % len(shapes)] for i, name in enumerate(type_names)}
            return lambda value: type_to_shape[value]

        value_to_shape = self._assign_categories(prop_name, shapes)
        return lambda value: value_to_shape.get(self._category_key(value) or "", "ellipse")

    def _on_reset_mappings(self: _tool.OOLDGraphDetailTool, event: Any) -> None:
        """Reset all mappings to defaults.

        Args:
            event: Button click event
        """
        # Save state for undo
        self._save_state()

        # Clear all mappings
        for visual_prop in self.property_mappings:
            self.property_mappings[visual_prop] = None

        # Reset dropdowns
        for dropdown in self._mapping_dropdowns.values():
            dropdown.value = "(None)"

        # Revert to default visual properties
        for node in self.visjs_nodes:
            node_iri = node.get("id")
            entity = self.entity_dict.get(node_iri)

            if entity:
                entity_type_name = entity.type_name
                # Restore defaults
                node["color"] = self._get_color_for_type(entity_type_name)
                node["shape"] = "ellipse"
                node.pop("size", None)
                node.pop("x", None)
                node.pop("y", None)
                node["fixed"] = False

        # Update visualization using update_nodes for proper reactivity
        self.visnetwork_panel.update_nodes(self.visjs_nodes)

        self.viz_config_col[-1] = self._add_mapping_info_section()  # the Reset button lives in this tab

        print("All mappings reset to defaults")

    def _add_mapping_info_section(self: _tool.OOLDGraphDetailTool) -> pn.Column:
        """Create info section showing active mappings."""
        info = pn.Column()

        info.append(pn.pane.Markdown("### Active Mappings"))

        active_mappings = [
            f"- **{visual_prop.title()}**: {source_prop or '(None)'}"
            for visual_prop, source_prop in self.property_mappings.items()
        ]

        if any(self.property_mappings.values()):
            info.append(pn.pane.Markdown("\n".join(active_mappings)))
        else:
            info.append(pn.pane.Markdown("*No active mappings - using default visualization*"))

        return info
