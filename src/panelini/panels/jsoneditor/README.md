# JSON Editor Panel

`JsonEditor` renders a form from a JSON Schema and keeps its `value` in sync with
Python. It wraps [json-editor/json-editor](https://github.com/json-editor/json-editor)
(Bootstrap 5 theme, Spectre icons) in a Vue component and ships it as a Panel
`AnyWidgetComponent`.

```python
from panelini.panels.jsoneditor import JsonEditor

editor = JsonEditor(options={"schema": schema}, value=instance)  # normal mode
dense = JsonEditor(options={"schema": schema}, value=instance, compact=True)  # dense mode
```

Examples (both modes side by side, with a width slider):

- `examples/panels/jsoneditor/jsoneditor_compact.py`: plain values, objects and lists.
- `examples/panels/jsoneditor/jsoneditor_compact_features.py`: alternative shapes
  (`anyOf`), free-form objects, and the `table`, `tabs`, `categories`, `grid` and
  `checkbox` layouts.

## Normal mode vs. dense mode

| | Normal mode (default) | Dense mode (`compact=True`) |
|---|---|---|
| Intended for | A form that is the main content of a page | Side panels, inspectors, detail views next to a graph or table |
| Label and value | Label above the field | Label and value on one line (28 % / 68 %) |
| Descriptions | Always shown below the field | Hidden, shown as a tooltip on hover or focus |
| Objects and lists | Bordered cards with padding | Flat sections separated by a hairline |
| Collapse toggle | Filled grey button | Quiet chevron, no background |
| List row actions | Delete, move up, move down; buttons that do not apply are hidden | Fixed group of move up, move down, insert below, delete; buttons that do not apply are disabled |
| Adding to a list | Global "+" button per list | "Insert below" on every row; a placeholder only while the list is empty |
| Delete all / delete last | Global buttons per list | "Delete all" in the list header; "delete last" removed |
| Object properties menu | Labelled "Properties" button | Icon-only button with a tooltip ("Select properties (n of m shown)") |
| Alternative shapes (`anyOf` / `oneOf`) | Full-width dropdown below the title | Small outlined choice next to the field name; the chosen shape's fields in the value column |
| Tables (`"format": "table"`) | Large buttons, columns sized by content | One line per item, the same row actions as other lists, in the shared gutter |
| Tabs (`"format": "tabs"`, `"categories"`) | Solid pills / tabs; side tabs stack in narrow windows | Small, lightly tinted tabs; side tabs stay beside their pane |
| Grids (`"format": "grid"`) | Columns follow the browser window width | Columns follow the editor width |

Both modes take the same schema, options and value. `compact` only changes the
presentation and the list controls, never the data. It can be toggled at runtime; the
flag is passed to the browser through `options["compact"]` and survives `set_schema`.

The dense look is CSS in `_COMPACT_CSS` (`jsoneditor.py`), scoped to
`.bootstrap-wrapper.je-compact`. The behaviour changes are small subclasses of
json-editor's array, table, object and multiple (`anyOf` / `oneOf`) editors in
`vue/src/jsoneditor.vue`. They check `options.compact` and fall through to the stock
behaviour otherwise.

Two fixes apply to **both** modes, because they repair json-editor behaviour rather than
change the presentation:

- **Free-form objects** (an `object` without declared properties, e.g. a JSON-LD
  `@context`) are edited as JSON text. The stock object editor cannot add keys to them
  under `no_additional_properties` and drops the existing ones.
- **Categories keep the open tab.** json-editor rebuilds the tab bar of a
  `"format": "categories"` object on every value change and then opens the first tab.

## Dense mode: design considerations

The rules below describe *what* the dense mode does and *why*, independent of
json-editor. They are meant as a specification for porting the dense mode to another
form library (e.g. JSON Forms, react-jsonschema-form, a custom renderer). The
"json-editor implementation" notes at the end of each part say how it is done here.

### 1. Layout and density

- **One line per field.** Label and value share a row: label column 28 %, value column
  68 % of the row. Labels are truncated with an ellipsis instead of wrapping, so a
  long label never changes the row height.
- **Fixed row rhythm.** Inputs are 24 px high with small padding; base font 13 px,
  labels and headers 12-13 px, the root title 16 px bold. Vertical spacing between
  rows is 2-3 px.
- **Flat nesting.** Objects and lists are not boxed. A nested section is a header line
  plus a 1 px top border; indentation is a few pixels. Deep schemas stay readable
  without eating horizontal space.
- **Descriptions on demand.** Field descriptions are hidden and appear as a small
  tooltip when the field is hovered or focused. Fields without a description get a
  placeholder ("No description available for ...") so every field behaves the same.
- **Reflow with the container.** The editor fills the width it is given and reflows
  when that width changes after the first render.

*json-editor implementation:* CSS on `.form-group` (flex row), `.form-label`,
`.form-control`, `.card`, `.je-indented-panel`; descriptions are `.form-text`
positioned absolutely and shown on `:hover` / `:focus-within`;
`_ensureDescriptions()` in the Vue component adds the placeholders. Panel sizes the
ESM container (`div.json-editor`) only once at render time, so it is forced to
`width: 100%; height: 100%`.

### 2. List rows: a fixed action column

- **Same actions on every row, in the same order:** move up, move down, insert below,
  delete (plus copy, if enabled). The order groups "move" actions and "edit" actions,
  with a slightly larger gap (3 px) between the two groups.
- **Disable, don't hide.** An action that does not apply is shown greyed out
  (opacity 0.2) instead of being removed: move up on the first row, move down on the
  last row, insert below once `maxItems` is reached, delete while the list is at
  `minItems`. Hiding them made buttons jump between rows and the columns no longer
  lined up.
- **A shared right-hand gutter.** Whenever the form contains list rows, *every* field
  (also non-list fields and fields inside nested objects) stops at the same right
  edge, and the row actions sit in the gutter to the right of it (76 px). All value
  fields therefore end at the same x position. Forms without lists keep the full width.
- **Placement.** For scalar items the actions are vertically centred next to the value.
  For object/array items they are right-aligned on the item's header line.
- **Quiet until needed.** Row actions are small grey icon buttons (18 x 20 px, no
  border, transparent background) at 45 % opacity. They become fully visible while the
  row is hovered or has keyboard focus. On hover a button gets a light background;
  "insert" turns green and "delete" turns red to signal intent.

*json-editor implementation:* `CompactArrayEditor.addRow()` collects the row's buttons
into one `.je-row-actions` group and adds the missing ones (json-editor never creates
"move up" for the first row; "insert below" is new). `_refreshCompactButtons()` runs
after every `refreshValue()` / `enable()` and sets `disabled` from the row index and
`minItems` / `maxItems`. The gutter is `padding-right` on `.form-group`, applied via
`.je-compact:has(.je-row-actions)`.

### 3. Adding elements: insert below instead of a global "+"

- **Insert where you are.** Every row has "insert below", which adds a new element
  directly after that row and moves the cursor into it. The list-level "+" button is
  removed; "insert below" on the last row appends.
- **New elements get the schema defaults**, exactly as the library's own "add" would
  produce them.
- **Empty lists** show a single full-width dashed placeholder "+ Add *item title*"
  where the first element will appear. It disappears as soon as the list has an
  element.

*json-editor implementation:* "insert below" clicks the (hidden) stock add-row button
to reuse its default/caching logic, then moves the appended value to index `i + 1`
with `setValue()` and focuses the first input of the new row.

### 4. Removing elements

- **Per-row delete** is the primary way to remove elements.
- **"Delete all"** sits in the list's header line, right-aligned and visually separated
  from the row actions, so it cannot be hit by accident while working on rows. It is
  as faint as the row bins (grey, no border, 45 % opacity) and only shows full
  strength while the list header is hovered; on hover of the button itself it turns
  red. It carries a small text label so it is not confused with a row's bin. It is
  hidden while the list is empty or at `minItems`.
- **"Delete last"** is removed: it duplicates the bin on the last row.

*json-editor implementation:* `CompactArrayEditor.addControls()` moves
`remove_all_rows_button` into the array title; `delete_last_row_button` is hidden.

### 5. Headers, toggles and menus

- **Collapse toggles are quiet chevrons** (18 px, no background, grey) with a light
  hover background, like the tree views of VS Code or GitHub. Filled buttons drew more
  attention than the content.
- **The object properties menu** (show/hide optional properties) is an icon-only,
  outlined button. Its purpose is explained by a tooltip that includes a count,
  "Select properties (2 of 5 shown)", so users can tell that hidden properties exist
  without a text label taking up header space. The same text is set as `aria-label`.

*json-editor implementation:* CSS on `.json-editor-btn-collapse`;
`CompactObjectEditor._updatePropertiesButton()` sets the tooltip after
`refreshAddProperties()`, `postBuild()` and `setValue()` (the count is taken from the
editor's active properties, because the checkboxes are not yet updated at that point).

### 6. Alternative shapes (`anyOf` / `oneOf`)

- **The choice is about keys, not values.** Picking "Book" instead of "Website" changes
  which fields exist, like the properties menu does. So it is styled like that menu: a
  small outlined control right after the field name, not a full-width input in the value
  column. The option texts stay readable (11 px).
- **One line, like any field.** Field name, choice, and (for object shapes) the
  properties menu of the chosen shape share one line. The field name is bold like a
  section header, because the field holds a structure.
- **The chosen shape's fields follow in the value column**, aligned with the rest of the
  form. The shape's own title is not repeated.
- **Free-form objects are edited as JSON text** (monospace textarea). Invalid JSON shows
  "Invalid JSON: ..." under the field and keeps the last valid value.

*json-editor implementation:* `CompactMultipleEditor.build()` builds the
`.je-switcher-row` (label, switcher, slot for the variant's controls, description);
`_syncVariantControls()` moves the chosen variant's properties menu into the slot on
every `switchEditor()`. `markFreeformObjects()` marks free-form objects with
`additionalProperties: true` before the schema reaches json-editor, and a resolver maps
them to `FreeformObjectEditor` (a textarea based on the string editor).

### 7. Tables, tabs and grids

- **Tables** (`"format": "table"`) span the full width; the last column is the shared
  76 px action gutter, with the same row actions, disabled states, "Delete all" and
  empty-list placeholder as any other list. Cell inputs fill their columns, without the
  label column of a normal field (the column header is the label).
- **Tabs are navigation, not data.** Pills and tabs are small (12 px); the active one is
  tinted, not filled. A tab pane has no collapse chevron of its own (choosing the tab
  already shows or hides it). Side tabs (`"format": "tabs"`) always stay beside their
  pane, the tab list taking its labels' width (max. 35 %).
- **Layout follows the editor, not the window.** Bootstrap's `col-md-*` react to the
  browser window, which says nothing about the width of a side panel. In dense mode,
  grid fields (`"format": "grid"`, `options.grid_columns`) stack while the editor is
  narrow and share a line from 560 px editor width on.
- **Checkbox lists** (`"format": "checkbox"`) use the label column like any field; the
  options wrap inline in the value column.

*json-editor implementation:* `CompactTableEditor` reuses the list editor's methods
(`addControls_compactPart`, `_createInsertBelowButton`, `_refreshCompactButtons`) and
puts the action group into the row's controls cell. The editor root is a CSS size
container (`container-type: inline-size`); an `@container (min-width: 560px)` block
sets the `col-md-*` widths, widest first, because json-editor may leave both
`col-md-12` and the configured `col-md-6` on a field.
`CompactObjectEditor.layoutEditors()` re-opens the previously active categories tab.

### 8. Accessibility and consistency

- Disabled actions use the native `disabled` state, so they are skipped by keyboard
  navigation and announced as unavailable.
- Faint actions become fully visible on `:focus-within` as well as on hover, so
  keyboard users see them.
- Icon-only buttons always have a `title` (tooltip) and, where the text matters, an
  `aria-label`.
- The dense mode never changes the data, the schema handling or the events; it is a
  presentation layer that can be switched on and off.

## Rebuilding the bundle

The Vue sources are in `vue/src/`; the bundle Panel loads is `vue/dist/`. After
changing the Vue or JavaScript sources:

```bash
npm --prefix src/panelini/panels/jsoneditor/vue install   # first time only
npm --prefix src/panelini/panels/jsoneditor/vue run build
```

Changes to `_COMPACT_CSS` in `jsoneditor.py` need no rebuild.
