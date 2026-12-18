# JSON Editor Panel

`JsonEditor` renders a form from a JSON Schema and keeps its `value` in sync with
Python. It wraps [json-editor](https://github.com/json-editor/json-editor) (Bootstrap 5
theme, Spectre icons) in a Vue component.

```python
from panelini.panels.jsoneditor import JsonEditor

editor = JsonEditor(options={"schema": schema}, value=instance)
compact = JsonEditor(options={"schema": schema}, value=instance, compact=True)
```

## Compact mode

`compact=True` is for side panels, inspectors and detail views next to a graph or
table. It only changes the presentation and the list controls, never the data, and
can be toggled at runtime.

| | Normal (default) | Compact |
| --- | --- | --- |
| Label and value | Label above the field | One line (label 28 %, value 68 %) |
| Descriptions | Below the field | Tooltip on hover or focus |
| Objects and lists | Bordered cards | Flat sections with a hairline |
| List row actions | Shown where they apply | Fixed column: up, down, insert below, delete; disabled where they don't apply |
| Delete all / delete last | Buttons per list | "Delete all" in the list header; no "delete last" |
| `anyOf` / `oneOf` | Full-width dropdown | Small choice next to the field name |
| Grids | Follow the window width | Follow the editor width |

## Fixes in both modes

- **Free-form objects** (an `object` without declared properties, e.g. a JSON-LD
  `@context`) are shown as objects: each key is a field, and the properties menu adds
  keys.
- **Categories keep the open tab** while you edit (json-editor jumps back to the
  first tab otherwise).

## Examples

- `examples/panels/jsoneditor/jsoneditor_compact.py`: plain values, objects and lists,
  both modes side by side with a width slider.
- `examples/panels/jsoneditor/jsoneditor_compact_features.py`: `anyOf`, free-form
  objects, and the `table`, `tabs`, `categories`, `grid` and `checkbox` layouts.

Both run live in the docs: *Examples → JSON Editor → Compact JSON editor*.

## Code layout

- Compact CSS: `_COMPACT_CSS` in `jsoneditor.py`, scoped to `.bootstrap-wrapper.je-compact`.
  Changes need no rebuild.
- Behaviour: subclasses of json-editor's array, table, object and multiple editors in
  `vue/src/jsoneditor.vue`. Their comments explain each change.

After changing `vue/src/`, rebuild the bundle Panel loads (`vue/dist/`):

```bash
npm --prefix src/panelini/panels/jsoneditor/vue install   # first time only
npm --prefix src/panelini/panels/jsoneditor/vue run build
```
