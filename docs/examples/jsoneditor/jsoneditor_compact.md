# Dense JSON editor

```{image} /_static/media/jsoneditor/jsoneditor_compact_feature.png
:alt: dense JsonEditor next to the default style, with a width slider
:class: docs-media
```

**Source:** [`examples/panels/jsoneditor/jsoneditor_compact.py`](https://github.com/opensemanticworld/panelini/blob/main/examples/panels/jsoneditor/jsoneditor_compact.py)
**Test:** [`tests/panels/jsoneditor/examples/test_jsoneditor_compact.py`](https://github.com/opensemanticworld/panelini/blob/main/tests/panels/jsoneditor/examples/test_jsoneditor_compact.py)

`JsonEditor(compact=True)` switches the form to a dense layout for side panels and other tight spaces: label and value share one line, descriptions become hover tooltips, and collapse toggles are plain chevrons. The same schema is rendered in the default style next to it for comparison. Drag the slider to see how both layouts reflow with the width.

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
<iframe class="pf-live" src="../../_static/portfolio/apps/jsoneditor/jsoneditor_compact.html" title="Dense JSON editor" loading="lazy"></iframe>
<p><a href="../../_static/portfolio/apps/jsoneditor/jsoneditor_compact.html" target="_blank" rel="noopener">Open fullscreen</a></p>
```

## See also

- {doc}`jsoneditor_compact_features`: the compact layout with alternative shapes, tables, tabs, categories, grids and checkbox lists
- {doc}`../../panels/jsoneditor`
