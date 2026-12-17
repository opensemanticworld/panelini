"""Helpers of the OO-LD graph tool: meta-schemas, node ids, colours and label limits."""

import json
from collections.abc import Mapping
from pathlib import Path
from typing import Any

import matplotlib.colors as mcolors
import matplotlib.pyplot as plt

# ── OO-LD meta-schema (for Monaco validation of class/schema nodes) ───────────
# Copies of the official meta-schemas (see meta/README.md): the OO-LD entry point refs
# the OO-LD base, which refs the OO-LD UI keywords and the JSON Schema 2020-12
# meta-schema. Monaco never fetches, so every file is registered in the Text tab's
# schema store under its own $id; the OO-LD files also under their "latest" URI, which
# schemas written by this tool ($schema of a new subclass) refer to.
_META_DIR = Path(__file__).parent / "meta"
_OOLD_META_VERSIONED = "https://oo-ld.org/1.0.1/meta/"
_OOLD_META_LATEST = "https://oo-ld.org/latest/meta/"


# Monaco's validator does not support $dynamicAnchor/$dynamicRef and says so with a
# warning on every validated document. The OO-LD base meta-schema restates that
# recursion statically for such validators, so the registered copies drop the two
# keywords; validation stays the same and the files on disk stay as published.
_UNSUPPORTED_KEYWORDS = frozenset({"$dynamicAnchor", "$dynamicRef"})


def _without_unsupported_keywords(node: Any) -> Any:
    if isinstance(node, dict):
        return {k: _without_unsupported_keywords(v) for k, v in node.items() if k not in _UNSUPPORTED_KEYWORDS}
    if isinstance(node, list):
        return [_without_unsupported_keywords(v) for v in node]
    return node


def _load_meta_store() -> dict[str, dict]:
    store: dict[str, dict] = {}
    for path in sorted(_META_DIR.rglob("*.json")):
        schema = _without_unsupported_keywords(json.loads(path.read_text(encoding="utf-8")))
        store[schema["$id"]] = schema
        for prefix in (_OOLD_META_VERSIONED, _OOLD_META_LATEST):
            if schema["$id"].startswith(prefix):
                name = schema["$id"].removeprefix(prefix)
                store[_OOLD_META_VERSIONED + name] = store[_OOLD_META_LATEST + name] = schema
    return store


_OOLD_META_STORE: dict[str, dict] = _load_meta_store()
_OOLD_META_SCHEMA: dict = _OOLD_META_STORE[_OOLD_META_LATEST + "oold-meta-schema.json"]

_NODE_LIGHTEN = 0.18  # share of white mixed into node background colours for label legibility


def plain_copy(value: Any, memo: dict[int, Any] | None = None) -> Any:
    """Deep copy of JSON-like data as plain dicts/lists, keeping shared sub-objects shared.

    ``copy.deepcopy`` is no good for schemas that came out of a widget: values read back from the
    browser are Bokeh ``PropertyValueDict``/``PropertyValueList`` objects that reference the document
    and its event loop, which cannot be copied.
    """
    memo = {} if memo is None else memo
    if id(value) in memo:
        return memo[id(value)]
    if isinstance(value, Mapping):
        copied_dict: dict = {}
        memo[id(value)] = copied_dict
        copied_dict.update({k: plain_copy(v, memo) for k, v in value.items()})
        return copied_dict
    if isinstance(value, (list, tuple)):
        copied_list: list = []
        memo[id(value)] = copied_list
        copied_list.extend(plain_copy(v, memo) for v in value)
        return copied_list
    return value


def lighten_color(hex_color: str, amount: float = _NODE_LIGHTEN) -> str:
    """Mix a ``#rrggbb`` colour with white; ``amount`` 0 keeps it, 1 gives white."""
    h = hex_color.lstrip("#")
    if len(h) != 6:
        return hex_color
    try:
        channels = [int(h[i : i + 2], 16) for i in (0, 2, 4)]
    except ValueError:
        return hex_color
    return "#" + "".join(f"{round(c + (255 - c) * amount):02x}" for c in channels)


# ── Class-graph colour palette (shared with _build_class_graph) ────────────────
_CLS_NODE_COLOR = lighten_color("#9B59B6")  # purple  --LinkedBaseModel subclass
_FIELD_NODE_COLOR = lighten_color("#BDC3C7")  # silver  --field descriptor
_ATTR_VAL_NODE_COLOR = lighten_color("#F39C12")  # orange  --default / description / constraint values
_ISA_EDGE_COLOR = "#e74c3c"  # red     --ExtendsSchema / SubClassOf / HasRange
_HAS_TYPE_EDGE_COLOR = "#888888"  # gray    --HasSchemaType / HasRdfType

# ── Default vis-network options for the OO-LD graph tool ───────────────────────
# VisNetwork merges ``options`` shallowly per top-level key, so ``nodes`` repeats the
# component's node defaults (size, font, shadow) next to the overrides: ellipses that only
# get a border while selected.
_DEFAULT_VIS_OPTIONS: dict = {
    "nodes": {
        "shape": "ellipse",
        "size": 20,
        "font": {"size": 14, "strokeWidth": 0, "strokeColor": "transparent"},
        "borderWidth": 0,
        "borderWidthSelected": 2,
        "shadow": True,
    },
    # Edge labels stay horizontal instead of rotating along the edge. ``edges`` repeats the
    # component's edge defaults for the same shallow-merge reason as ``nodes``.
    "edges": {
        "color": {"inherit": "to"},
        "arrows": "to",
        "font": {"size": 14, "align": "horizontal", "strokeWidth": 3, "strokeColor": "#ffffff"},
        "smooth": {"type": "dynamic"},
    },
}

_PRIMITIVES_OOLD = (str, int, float, bool, type(None), dict, list, tuple, set)
_MAX_LABEL = 80
_SKIP_FIELDS = {"type", "uuid", "id", "initialized_from"}  # fields excluded from "Create:" menu


def _truncate(s: str) -> str:
    s = str(s)
    return s[:_MAX_LABEL] + "..." if len(s) > _MAX_LABEL else s


def _cls_node_id(cls_or_schema: Any) -> str:
    """Stable visjs node ID for a class or schema dict.

    Accepts either a pydantic class or an OO-LD schema dict.
    Returns the IRI ($id/iri) if declared, else 'class:<Name>'.
    """
    if isinstance(cls_or_schema, dict):
        iri = cls_or_schema.get("$id") or cls_or_schema.get("iri")
        if iri:
            return str(iri)
        title = cls_or_schema.get("title", "Unknown")
        return f"class:{title}"
    # oold models require json_schema_extra to be a dict (if set)
    iri = (cls_or_schema.model_config.get("json_schema_extra") or {}).get("iri")
    return str(iri) if iri else f"class:{cls_or_schema.__name__}"


def _infer_je_schema(val: Any) -> dict:
    """Infer a json-editor-compatible schema for a single value.

    Used to build schemas for the field-edit form so that json-editor
    treats JSON Schema keywords in the *value* as plain data.
    """
    if val is None:
        return {"anyOf": [{"type": "string"}, {"type": "null"}]}
    if isinstance(val, bool):
        return {"type": "boolean"}
    if isinstance(val, int):
        return {"type": "integer"}
    if isinstance(val, float):
        return {"type": "number"}
    if isinstance(val, str):
        return {"type": "string"}
    if isinstance(val, list):
        if val and isinstance(val[0], dict):
            return {
                "type": "array",
                "format": "table",
                "items": {
                    "type": "object",
                    "additionalProperties": True,
                },
            }
        return {"type": "array", "items": {"type": "string"}}
    # The only JSON type left: object
    sub = {k: _infer_je_schema(v) for k, v in val.items()}
    return {"type": "object", "properties": sub, "additionalProperties": True}


def numeric_to_color(value: float, min_val: float, max_val: float, colormap_name: str = "viridis") -> str:
    """Convert a numeric value to a color using a matplotlib colormap.

    Args:
        value: The numeric value to convert
        min_val: Minimum value in the range
        max_val: Maximum value in the range
        colormap_name: Name of the matplotlib colormap to use
                      (e.g., 'viridis', 'plasma', 'coolwarm', 'RdYlGn')

    Returns:
        Hex color string (e.g., '#1f77b4')
    """
    if value is None or not isinstance(value, (int, float)):
        return "#808080"  # Gray for None/invalid values

    # Handle edge case where min == max
    if min_val == max_val:
        normalized = 0.5
    else:
        # Normalize value to [0, 1]
        normalized = (value - min_val) / (max_val - min_val)
        # Clamp to [0, 1] in case value is outside range
        normalized = max(0.0, min(1.0, normalized))

    # Get colormap and convert to hex
    cmap = plt.get_cmap(colormap_name)
    rgba = cmap(normalized)
    hex_color = mcolors.to_hex(rgba)

    return hex_color
