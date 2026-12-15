# Dense JSON editor: all features

```{image} /_static/media/jsoneditor/jsoneditor_compact_features_feature.png
:alt: dense JsonEditor with an anyOf field, a table, tabs and categories, next to the default style
:class: docs-media
```

**Source:** [`examples/panels/jsoneditor/jsoneditor_compact_features.py`](https://github.com/opensemanticworld/panelini/blob/main/examples/panels/jsoneditor/jsoneditor_compact_features.py)
**Test:** [`tests/panels/jsoneditor/examples/test_jsoneditor_compact_features.py`](https://github.com/opensemanticworld/panelini/blob/main/tests/panels/jsoneditor/examples/test_jsoneditor_compact_features.py)

This example goes beyond {doc}`jsoneditor_compact` and shows how `JsonEditor(compact=True)` renders the other shapes and layouts json-editor offers. Each field's description names the feature it shows: in the dense style, plain values show it as a hover tooltip, lists and objects under their header. The default style is rendered next to it for comparison, and the slider changes the width of both.

| Field | Schema | Dense rendering |
|---|---|---|
| Source | `anyOf` | The choice (Website / Book / Other) is a small control next to the field name, because it changes the field's shape rather than a value. The chosen shape's fields follow in the value column. An object without declared properties ("Other") is edited as JSON text. |
| Ingredients | `"format": "table"` | One line per item with column headers. The row actions are the same as in other lists and sit in the same right-hand column. |
| Variations | `"format": "tabs"` | One small tab per item, named by `headerTemplate`. The tab list stays beside the item whatever the window width. |
| Details | `"format": "categories"` | Plain values in a "Basic" tab, objects and lists in their own tabs. The open tab stays open while you edit. |
| Nutrition | `"format": "grid"` | Fields share a line according to `options.grid_columns` once the editor is at least 560px wide, and stack below that. |
| Equipment | `"format": "checkbox"` | A multi-select list of enum values, with the options inline in the value column. |

## The code

```python
import panel as pn

from panelini.panels.jsoneditor import JsonEditor

pn.extension()

SCHEMA = {
    "title": "Recipe",
    "type": "object",
    "properties": {
        "source": {
            "title": "Source",
            "anyOf": [
                {"type": "string", "title": "Website", "format": "uri"},
                {"type": "object", "title": "Book", "properties": {"book": {"type": "string"}}},
                {"type": "object", "title": "Other"},
            ],
        },
        "ingredients": {"type": "array", "format": "table", "items": {"type": "object", "properties": {...}}},
        "variations": {"type": "array", "format": "tabs", "items": {"headerTemplate": "{{ self.name }}", ...}},
        "details": {
            "type": "object",
            "format": "categories",
            "properties": {
                "difficulty": {"type": "string", "enum": ["easy", "medium", "hard"]},
                "nutrition": {"type": "object", "format": "grid", "properties": {...}},
                "equipment": {"type": "array", "format": "checkbox", "uniqueItems": True, "items": {...}},
            },
        },
    },
}

compact_editor = JsonEditor(options={"schema": SCHEMA}, compact=True, width=460, height=720)
```

## Run it live

This example runs entirely in your browser via Pyodide. The first load downloads packages, so give it a few seconds.

```{raw} html
<iframe class="pf-live" src="../../_static/portfolio/apps/jsoneditor/jsoneditor_compact_features.html" title="Dense JSON editor: all features" loading="lazy"></iframe>
<p><a href="../../_static/portfolio/apps/jsoneditor/jsoneditor_compact_features.html" target="_blank" rel="noopener">Open fullscreen</a></p>
```

## See also

- {doc}`jsoneditor_compact`: the simple starting point
- {doc}`../../panels/jsoneditor`
