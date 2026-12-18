# Compact JSON editor

```{image} /_static/media/jsoneditor/jsoneditor_compact_feature.png
:alt: compact JsonEditor next to the default style, with a width slider
:class: docs-media
```

**Source:** [`examples/panels/jsoneditor/jsoneditor_compact.py`](https://github.com/opensemanticworld/panelini/blob/main/examples/panels/jsoneditor/jsoneditor_compact.py)
**Test:** [`tests/panels/jsoneditor/examples/test_jsoneditor_compact.py`](https://github.com/opensemanticworld/panelini/blob/main/tests/panels/jsoneditor/examples/test_jsoneditor_compact.py)

`JsonEditor(compact=True)` switches the form to a compact layout for side panels and other tight spaces: label and value share one line, descriptions become hover tooltips, and collapse toggles are plain chevrons. The same schema is rendered in the default style next to it for comparison. Drag the slider to see how both layouts reflow with the width.

Values are committed shortly after you stop typing (not only when a field loses focus), validation messages stay visible, and the editor keeps room below the last field so description tooltips and the *select properties* list are not cut off.

Lists get a fixed set of row actions in a right-hand column, so all value fields end at the same position:

- **▲ ▼** move the row. They are always shown and greyed out where they do not apply (first and last row).
- **+** inserts a new element directly below the row. It is disabled once `maxItems` is reached.
- **🗑** deletes the row. It is disabled while the list is at `minItems`.
- **Delete all** sits in the list header, away from the row actions.
- An empty list shows a single **+ Add ...** placeholder where the first element will appear.

The row actions stay faint until the row is hovered or focused. The **☰** button next to an object title opens the property selector; its tooltip shows how many of the object's properties are currently shown.

## The code

```python
import panel as pn
import param

from panelini.panels.jsoneditor import JsonEditor

pn.extension()

SCHEMA = {
    "title": "Recipe",
    "type": "object",
    "properties": {
        "name": {"type": "string", "title": "Name", "description": "Recipe name"},
        "tags": {"type": "array", "title": "Tags", "items": {"type": "string", "title": "Tag"}},
        # ... objects in a list, a list bounded by minItems/maxItems, an empty list
    },
}
INSTANCE = {"name": "Cake", "tags": ["sweet", "baked", "easy"]}

compact_editor = JsonEditor(
    value=dict(INSTANCE),
    options={"schema": SCHEMA, "startval": dict(INSTANCE)},
    compact=True,
    width=460,
    height=640,
)
default_editor = JsonEditor(
    value=dict(INSTANCE),
    options={"schema": SCHEMA, "startval": dict(INSTANCE)},
    width=460,
    height=640,
)

width_slider = pn.widgets.IntSlider(label="Editor width (px)", start=200, end=1000, step=10, value=460)


def _set_width(event: param.parameterized.Event) -> None:
    compact_editor.width = event.new
    default_editor.width = event.new


width_slider.param.watch(_set_width, "value")

app = pn.Column(width_slider, pn.Row(compact_editor, default_editor))
```

## Run it live

This example runs entirely in your browser via Pyodide. The first load downloads packages, so give it a few seconds.

```{raw} html
<iframe class="pf-live" src="../../_static/portfolio/apps/jsoneditor/jsoneditor_compact.html" title="Compact JSON editor" loading="lazy"></iframe>
<p><a href="../../_static/portfolio/apps/jsoneditor/jsoneditor_compact.html" target="_blank" rel="noopener">Open fullscreen</a></p>
```

## All features

**Source:** [`examples/panels/jsoneditor/jsoneditor_compact_features.py`](https://github.com/opensemanticworld/panelini/blob/main/examples/panels/jsoneditor/jsoneditor_compact_features.py)
**Test:** [`tests/panels/jsoneditor/examples/test_jsoneditor_compact_features.py`](https://github.com/opensemanticworld/panelini/blob/main/tests/panels/jsoneditor/examples/test_jsoneditor_compact_features.py)

A second example shows how the compact layout renders the other shapes and layouts json-editor offers. Each field's description names the feature it shows.

| Field | Schema | Compact rendering |
|---|---|---|
| Source | `anyOf` | The choice (Website / Book / Other) is a small control next to the field name, because it changes the field's shape rather than a value. The chosen shape's fields follow in the value column. An object without declared properties ("Other") is edited as an object: the properties menu adds keys, each with its own type choice. |
| Ingredients | `"format": "table"` | One line per item with column headers. The row actions are the same as in other lists and sit in the same right-hand column. |
| Variations | `"format": "tabs"` | One small tab per item, named by `headerTemplate`. The tab list stays beside the item whatever the window width. |
| Details | `"format": "categories"` | Plain values in a "Basic" tab, objects and lists in their own tabs. The open tab stays open while you edit. |
| Nutrition | `"format": "grid"` | Fields share a line according to `options.grid_columns` once the editor is at least 560px wide, and stack below that. |
| Equipment | `"format": "checkbox"` | A multi-select list of enum values, with the options inline in the value column. |

```{raw} html
<iframe class="pf-live" src="../../_static/portfolio/apps/jsoneditor/jsoneditor_compact_features.html" title="Compact JSON editor: all features" loading="lazy"></iframe>
<p><a href="../../_static/portfolio/apps/jsoneditor/jsoneditor_compact_features.html" target="_blank" rel="noopener">Open fullscreen</a></p>
```

## See also

- {doc}`../../panels/jsoneditor`
