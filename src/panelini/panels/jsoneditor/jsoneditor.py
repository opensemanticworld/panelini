"""Entrypoint of jsoneditor panel."""

import json
from pathlib import Path
from typing import Any, ClassVar, cast

import panel as pn
import param  # type: ignore[import-untyped]
from panel.custom import AnyWidgetComponent

pn.extension()

bundled_assets_dir = Path(__file__).parent / "vue" / "dist"

_COMPACT_CSS = """\
/* === Full-width layout === */
/* Panel sizes the ESM container (div.json-editor) only once at render time; make it
   follow the component's frame so later width/height changes resize the editor. */
.json-editor {
    width: 100% !important;
    height: 100% !important;
}
.bootstrap-wrapper {
    width: 100%;
    box-sizing: border-box;
}

/* === Compact mode === */
.bootstrap-wrapper.je-compact {
    font-size: 13px;
    line-height: 1.35;
    overflow-y: auto;
    overflow-x: hidden;
    /* Room for the description tooltip (absolutely positioned below the focused field):
       without it the tooltip is clipped by the scroll container and adds a scrollbar. */
    padding-bottom: 24px;
}

/* The "select properties" modal is absolutely positioned below its button and would be
   clipped by the scroll container (hidden behind the buttons underneath): while it is
   open, make the wrapper tall enough to contain it. */
.bootstrap-wrapper.je-compact:has(.je-modal:not([style*="display: none"])) {
    min-height: 380px;
}

/* Inline label + input on one row, fixed proportions */
.bootstrap-wrapper.je-compact .form-group {
    position: relative;
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0;
    margin-bottom: 3px;
    padding-right: 0;
}
.bootstrap-wrapper.je-compact .form-label,
.bootstrap-wrapper.je-compact .form-group > label {
    flex: 0 0 28%;
    max-width: 28%;
    margin-right: 3px;
    margin-bottom: 0;
    font-size: 12px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}
.bootstrap-wrapper.je-compact .form-control,
.bootstrap-wrapper.je-compact .form-select {
    flex: 0 0 68%;
    width: 68%;
    max-width: 68%;
    margin-left: auto;
    padding: 1px 4px;
    font-size: 13px;
    min-height: unset;
    height: 24px;
    text-align: left;
    box-sizing: border-box;
}

/* Validation messages wrap onto their own line, under the value column */
.bootstrap-wrapper.je-compact .form-group > .invalid-feedback {
    flex: 0 0 100%;
    margin: 1px 0 0 calc(28% + 3px);
    font-size: 11px;
}

/* Description: hidden by default, tooltip on hover */
.bootstrap-wrapper.je-compact .form-text {
    display: none !important;
    position: absolute;
    left: 0;
    top: 100%;
    z-index: 100;
    max-width: 300px;
    padding: 4px 8px;
    font-size: 11px;
    line-height: 1.3;
    color: #333;
    background: #fefefe;
    border: 1px solid #ccc;
    border-radius: 4px;
    box-shadow: 0 2px 6px rgba(0,0,0,.15);
    pointer-events: none;
    white-space: normal;
}
.bootstrap-wrapper.je-compact .form-group:hover > .form-text,
.bootstrap-wrapper.je-compact .form-group:focus-within > .form-text {
    display: block !important;
}

/* Tighter rows */
.bootstrap-wrapper.je-compact .row > div:not([style*="display: none;"]) {
    margin-bottom: 2px;
}

/* Labels outside .form-group (fallback) */
.bootstrap-wrapper.je-compact label:not(.form-label):not(.form-check-label) {
    margin-bottom: 0;
    font-size: 12px;
}

/* Cards: subtle separator, minimal padding */
.bootstrap-wrapper.je-compact .card {
    border: none;
    border-top: 1px solid #e0e0e0;
    border-radius: 0;
    margin-bottom: 0;
}
.bootstrap-wrapper.je-compact .card-body {
    padding: 1px 4px;
}
.bootstrap-wrapper.je-compact .card-header {
    padding: 1px 4px;
    background: transparent;
}
.bootstrap-wrapper.je-compact .card-title {
    margin-bottom: 1px;
    font-size: 13px;
    font-weight: 600;
}

/* Indented panels */
.bootstrap-wrapper.je-compact .je-indented-panel {
    padding: 1px 4px;
    margin: 0 4px;
}

/* Child editor holders */
.bootstrap-wrapper.je-compact .je-child-editor-holder {
    margin-bottom: 1px;
}

/* Array item rows: same spacing as form-groups */
.bootstrap-wrapper.je-compact .card.card-body {
    padding: 1px 4px;
    margin-top: 2px !important;
    margin-bottom: 2px !important;
    margin-left: 0 !important;
    margin-right: 0 !important;
    padding-top: 4px;
}

/* Root title: larger and bold */
.bootstrap-wrapper.je-compact .level-0 {
    font-size: 16px !important;
    font-weight: 700 !important;
    margin-bottom: 4px;
}

/* Nested section headers */
.bootstrap-wrapper.je-compact h2,
.bootstrap-wrapper.je-compact h3,
.bootstrap-wrapper.je-compact .h2,
.bootstrap-wrapper.je-compact .h3 {
    font-size: 13px;
    font-weight: 600;
    margin-bottom: 3px;
}
.bootstrap-wrapper.je-compact h4,
.bootstrap-wrapper.je-compact .h4 {
    font-size: 13px;
    margin-bottom: 2px;
}

/* Buttons */
.bootstrap-wrapper.je-compact .btn {
    padding: 1px 6px;
    font-size: 12px;
    line-height: 1.5;
}
.bootstrap-wrapper.je-compact .btn-group {
    margin-left: 4px !important;
    margin-bottom: 0 !important;
}

/* --- Array rows: fixed action group (up, down, insert below, delete) --- */
/* Scalar rows: actions sit right next to the value field */
/* When the form has list rows, every field stops at the same right-hand gutter
   (the action column), so all value fields end at the same x position. */
.bootstrap-wrapper.je-compact:has(.je-row-actions) .form-group {
    padding-right: 76px;
}
.bootstrap-wrapper.je-compact:has(.je-row-actions) .card,
.bootstrap-wrapper.je-compact:has(.je-row-actions) .card-body,
.bootstrap-wrapper.je-compact:has(.je-row-actions) .je-indented-panel {
    padding-right: 0 !important;
    margin-right: 0 !important;
}
.bootstrap-wrapper.je-compact .je-row-actions-inline {
    position: relative;
}
.bootstrap-wrapper.je-compact .je-row-actions-inline > .je-row-actions {
    position: absolute;
    right: 0;
    top: 50%;
    transform: translateY(-50%);
}
/* Object/array rows: actions right-aligned on the item header line */
.bootstrap-wrapper.je-compact .je-row-actions-top {
    position: relative;
}
.bootstrap-wrapper.je-compact .je-row-actions-top > .je-row-actions {
    position: absolute;
    right: 0;
    top: 0;
}
.bootstrap-wrapper.je-compact .je-row-actions {
    display: inline-flex;
    gap: 0;
    margin: 0 !important;
    font-size: 12px;
    font-weight: normal;
}
/* Quiet icon buttons: grey glyph, light hover, coloured intent on hover */
.bootstrap-wrapper.je-compact .je-row-actions > .btn {
    width: 18px;
    height: 20px;
    padding: 0;
    font-size: 10px;
    line-height: 20px;
    text-align: center;
    overflow: hidden;
    margin: 0 !important;
    color: #5f6b76;
    background: transparent;
    border: 1px solid transparent;
    border-radius: 4px;
}
.bootstrap-wrapper.je-compact .je-row-actions > .btn > span {
    display: none;
}
.bootstrap-wrapper.je-compact .je-row-actions > .btn:hover:not(:disabled) {
    background: #e9ecef;
    border-color: #dee2e6;
    color: #212529;
}
.bootstrap-wrapper.je-compact .je-row-actions > .json-editor-btntype-insert:hover:not(:disabled) {
    color: #198754;
}
.bootstrap-wrapper.je-compact .je-row-actions > .json-editor-btntype-delete:hover:not(:disabled) {
    color: #dc3545;
}
.bootstrap-wrapper.je-compact .je-row-actions > .btn:disabled {
    opacity: 0.2;
    cursor: default;
}
/* Small gap between "move" and "edit" actions */
.bootstrap-wrapper.je-compact .je-row-actions > .movedown {
    margin-right: 3px !important;
}
/* Quiet until the row is hovered or focused (like VS Code's settings lists) */
.bootstrap-wrapper.je-compact .je-row-actions > .btn:not(:disabled) {
    opacity: 0.45;
    transition: opacity 0.12s;
}
.bootstrap-wrapper.je-compact .je-row-actions-inline:hover > .je-row-actions > .btn:not(:disabled),
.bootstrap-wrapper.je-compact .je-row-actions-inline:focus-within > .je-row-actions > .btn:not(:disabled),
.bootstrap-wrapper.je-compact .je-row-actions-top:hover > .je-row-actions > .btn:not(:disabled),
.bootstrap-wrapper.je-compact .je-row-actions-top:focus-within > .je-row-actions > .btn:not(:disabled) {
    opacity: 1;
}

/* --- Tables ("format": "table"): one line per item, actions in the gutter column --- */
.bootstrap-wrapper.je-compact table.je-compact-table {
    width: 100%;
    margin: 0 0 2px 0;
    table-layout: auto;
}
.bootstrap-wrapper.je-compact table.je-compact-table th {
    padding: 0 3px 1px 3px;
    font-size: 12px;
    font-weight: 600;
    color: #5f6b76;
    border-bottom: 1px solid #dee2e6;
}
.bootstrap-wrapper.je-compact table.je-compact-table td {
    padding: 1px 3px;
    vertical-align: middle;
    border: none;
}
/* Cell editors: just the input, full cell width (no label column, no gutter) */
.bootstrap-wrapper.je-compact table.je-compact-table td .form-group {
    padding-right: 0 !important;
    margin: 0 !important;
}
.bootstrap-wrapper.je-compact table.je-compact-table td .form-group > .form-label {
    display: none;
}
.bootstrap-wrapper.je-compact table.je-compact-table td .form-control,
.bootstrap-wrapper.je-compact table.je-compact-table td .form-select {
    flex: 1 1 auto;
    width: 100% !important;
    max-width: none;
    min-width: 3em;
    margin-left: 0;
}
.bootstrap-wrapper.je-compact table.je-compact-table td .form-select {
    min-width: 4.5em;
    padding-right: 20px;
    background-position: right 4px center;
}
/* Last column = the action gutter of the other lists (76px), actions right-aligned */
.bootstrap-wrapper.je-compact table.je-compact-table th:last-child,
.bootstrap-wrapper.je-compact table.je-compact-table td:last-child {
    width: 76px;
    padding-right: 0;
    text-align: right;
    white-space: nowrap;
}
.bootstrap-wrapper.je-compact table.je-compact-table tr:hover .je-row-actions > .btn:not(:disabled),
.bootstrap-wrapper.je-compact table.je-compact-table tr:focus-within .je-row-actions > .btn:not(:disabled) {
    opacity: 1;
}

/* --- Tabs (list "format": "tabs"/"tabs-top", object "format": "categories") --- */
/* Navigation, not data: small and light, the active tab only tinted */
.bootstrap-wrapper.je-compact .row:has(> [class*="col-"] > .nav) {
    --bs-gutter-x: 8px;
    flex-wrap: nowrap;
    margin-top: 2px;
}
/* Side tabs stay beside their pane whatever the window width (Bootstrap's col-md-*
   follows the window, not the editor): the list takes its labels' width, max 35% */
.bootstrap-wrapper.je-compact .row:has(> [class*="col-"] > .nav) > [class*="col-"]:has(> .nav) {
    flex: 0 0 auto;
    width: auto;
    max-width: 35%;
}
.bootstrap-wrapper.je-compact .row:has(> [class*="col-"] > .nav) > [class*="col-"]:not(:has(> .nav)) {
    flex: 1 1 0;
    width: auto;
    min-width: 0;
}
.bootstrap-wrapper.je-compact .nav-pills .nav-link {
    padding: 1px 8px;
    font-size: 12px;
    color: #495057;
    border-radius: 4px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}
.bootstrap-wrapper.je-compact .nav-pills .nav-link:hover {
    background: #f1f3f5;
}
.bootstrap-wrapper.je-compact .nav-pills .nav-link.active {
    color: #0a58ca;
    background: #e7f1ff;
    font-weight: 600;
}
.bootstrap-wrapper.je-compact .nav-tabs {
    margin-top: 2px;
}
/* Categories: the tab bar is the card header; Bootstrap's negative margins assume
   normal card padding, so reset them, and drop the card frame (one line is enough) */
.bootstrap-wrapper.je-compact .card:has(> .card-header > .card-header-tabs) {
    border: none;
    margin-top: 2px;
}
.bootstrap-wrapper.je-compact .card-header:has(> .card-header-tabs) {
    padding: 0;
    border-bottom: 1px solid #dee2e6;
}
.bootstrap-wrapper.je-compact .card-header-tabs {
    margin: 0 !important;
}
.bootstrap-wrapper.je-compact .card-header:has(> .card-header-tabs) + .card-body {
    padding: 3px 0 0 0;
}
.bootstrap-wrapper.je-compact .nav-tabs .nav-link {
    padding: 1px 10px;
    font-size: 12px;
    color: #495057;
}
.bootstrap-wrapper.je-compact .nav-tabs .nav-link.active {
    color: #212529;
    font-weight: 600;
}
/* A tab pane is shown by choosing its tab: no collapse chevron of its own */
.bootstrap-wrapper.je-compact .tab-pane > .je-object__title > .json-editor-btn-collapse,
.bootstrap-wrapper.je-compact .tab-pane > .card-title > .json-editor-btn-collapse {
    display: none !important;
}

/* --- Array header: "Delete all", separated from the rows --- */
.bootstrap-wrapper.je-compact [data-schematype="array"] > .card-title {
    display: flex !important;
    align-items: center;
    width: 100%;
}
.bootstrap-wrapper.je-compact .je-array-header-actions {
    margin-left: auto;
    padding-left: 12px;
}
.bootstrap-wrapper.je-compact .je-array-header-actions > .json-editor-btntype-deleteall {
    padding: 0 4px;
    font-size: 11px;
    font-weight: normal;
    line-height: 18px;
    color: #5f6b76;
    background: transparent;
    border: 1px solid transparent;
    border-radius: 4px;
    opacity: 0.45;
    transition: opacity 0.12s;
}
/* Quiet like the row bins: full strength only while the list header is hovered */
.bootstrap-wrapper.je-compact [data-schematype="array"] > .card-title:hover .json-editor-btntype-deleteall,
.bootstrap-wrapper.je-compact .json-editor-btntype-deleteall:focus-visible {
    opacity: 1;
}
.bootstrap-wrapper.je-compact .je-array-header-actions > .json-editor-btntype-deleteall:hover:not(:disabled) {
    color: #dc3545;
    background: #fbe9eb;
    border-color: #f1aeb5;
}
.bootstrap-wrapper.je-compact .je-btn-text {
    margin-left: 4px;
}

/* --- Empty array: dashed placeholder where the first element would appear --- */
.bootstrap-wrapper.je-compact .je-array-footer {
    display: block;
    margin: 2px 0 !important;
}
.bootstrap-wrapper.je-compact .je-array-footer > .json-editor-btntype-add {
    width: 100%;
    padding: 2px 6px;
    font-size: 12px;
    text-align: left;
    color: #5f6b76;
    background: transparent;
    border: 1px dashed #adb5bd;
    border-radius: 4px;
}
.bootstrap-wrapper.je-compact .je-array-footer > .json-editor-btntype-add:hover:not(:disabled) {
    color: #198754;
    border-color: #198754;
    background: #f3faf6;
}

/* Delete-last is redundant with the per-row bin */
.bootstrap-wrapper.je-compact .json-editor-btntype-deletelast {
    display: none !important;
}
/* Holders emptied by moving the row buttons */
.bootstrap-wrapper.je-compact .btn-group:empty {
    display: none;
}

/* --- Fields with several possible types (anyOf/oneOf): one line like any field --- */
/* The type choice changes the field's shape (its keys), not a value: it is shown as a
   small outlined control next to the field name, like the "select properties" button,
   and the chosen variant's inputs follow below in the value column. */
.bootstrap-wrapper.je-compact .je-switcher-row {
    align-items: center;
    margin-bottom: 1px;
}
/* Field name styled like a section header (lists, objects): the field holds a shape. */
.bootstrap-wrapper.je-compact .je-switcher-row > .form-label {
    flex: 0 1 auto;
    max-width: 28%;
    font-size: 13px;
    font-weight: 600;
}
.bootstrap-wrapper.je-compact .je-switcher-row > select.je-switcher {
    flex: 0 0 auto;
    width: auto;
    max-width: 50%;
    height: 18px;
    margin: 0 0 0 4px;
    padding: 0 18px 0 6px;
    font-size: 11px;
    font-style: normal;
    line-height: 16px;
    color: #495057;
    background-color: transparent;
    background-position: right 4px center;
    background-size: 10px 8px;
    border: 1px solid #ced4da;
    border-radius: 4px;
    box-shadow: none;
    cursor: pointer;
}
.bootstrap-wrapper.je-compact .je-switcher-variant-controls {
    display: inline-flex;
    margin-left: 4px;
}
.bootstrap-wrapper.je-compact .je-switcher-variant-controls > .btn-group {
    margin: 0 !important;
}
/* An object variant's own (now empty) header line and its divider are not needed */
.bootstrap-wrapper.je-compact .je-switcher-container > div > [data-schemapath] > .je-object__title {
    display: none !important;
}
.bootstrap-wrapper.je-compact .je-switcher-container > div > [data-schemapath] > .card {
    border-top: none;
}
.bootstrap-wrapper.je-compact .je-switcher-row > select.je-switcher:hover {
    color: #0d6efd;
    background-color: #f1f6ff;
    border-color: #0d6efd;
}

/* The chosen variant's own label repeats the field name: keep its space, hide the text */
.bootstrap-wrapper.je-compact .je-switcher-container > div > [data-schemapath] > .form-group > .form-label {
    position: static !important;
    flex: 0 0 28% !important;
    width: auto !important;
    max-width: 28% !important;
    height: auto !important;
    margin: 0 3px 0 0 !important;
    padding: 0 !important;
    overflow: hidden !important;
    clip: auto !important;
    white-space: nowrap !important;
    visibility: hidden;
}

/* The switcher row is the header: the chosen list/object variant's own description
   (repeated from the parent) and collapse toggle are redundant there */
.bootstrap-wrapper.je-compact .je-switcher-container > div > [data-schemapath] > p,
.bootstrap-wrapper.je-compact .je-switcher-container > div > [data-schemapath] > .card-title > .json-editor-btn-collapse {
    display: none;
}
.bootstrap-wrapper.je-compact .je-switcher-container > div > [data-schemapath] > .card-title {
    min-height: 0;
    border: none;
}

/* Tables */
.bootstrap-wrapper.je-compact .je-table {
    margin-bottom: 2px;
}
.bootstrap-wrapper.je-compact table td,
.bootstrap-wrapper.je-compact table th {
    padding: 2px 6px;
}

/* Collapse toggle: quiet chevron, no filled background (like a tree view) */
.bootstrap-wrapper.je-compact .json-editor-btn-collapse {
    width: 18px;
    height: 18px;
    margin: 0 2px 0 0;
    padding: 0;
    font-size: 9px;
    line-height: 18px;
    color: #6c757d;
    background: transparent;
    border: 1px solid transparent;
    border-radius: 4px;
}
.bootstrap-wrapper.je-compact .json-editor-btn-collapse:hover {
    color: #212529;
    background: #e9ecef;
}

/* Object properties menu button: small, icon only, outlined (tooltip explains it) */
.bootstrap-wrapper.je-compact .je-fields-button {
    width: 22px;
    height: 18px;
    padding: 0;
    font-size: 10px;
    font-weight: normal;
    line-height: 16px;
    color: #495057;
    background: transparent;
    border: 1px solid #ced4da;
    border-radius: 4px;
}
.bootstrap-wrapper.je-compact .je-fields-button:hover {
    color: #0d6efd;
    background: #f1f6ff;
    border-color: #0d6efd;
}

/* Header button holder (select properties, etc.) */
.bootstrap-wrapper.je-compact .je-header-button-holder {
    margin-left: 4px;
    font-size: 11px;
}

/* Font sizes inside .je-ready */
.bootstrap-wrapper.je-compact .je-ready .h2,
.bootstrap-wrapper.je-compact .je-ready .h3,
.bootstrap-wrapper.je-compact .je-ready .form-label,
.bootstrap-wrapper.je-compact .je-ready thead {
    font-size: 12px;
}

/* --- Multi-select lists ("format": "checkbox"): label column + options inline --- */
.bootstrap-wrapper.je-compact .form-group > b {
    flex: 0 0 28%;
    max-width: 28%;
    margin-right: 3px;
    font-size: 12px;
    font-weight: normal;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
.bootstrap-wrapper.je-compact .form-group > b + div {
    display: flex;
    flex: 1 1 0;
    flex-wrap: wrap;
    gap: 0 12px;
    min-width: 0;
}
.bootstrap-wrapper.je-compact .form-group > b + div > .form-check {
    min-height: 0;
    margin: 0;
    font-size: 13px;
}

/* A categories tab already shows/hides its object: no collapse chevron of its own */
.bootstrap-wrapper.je-compact .tab-pane > div > .row > .je-object__container
    > .je-object__title > .json-editor-btn-collapse {
    display: none !important;
}

/* --- Grid layouts ("format": "grid"): columns follow the editor width ---
   Bootstrap's col-md-* follow the window, which says nothing about a panel's width.
   In compact mode the editor is a size container: fields stack while it is narrow
   and take their grid_columns share from 560px editor width on. */
.bootstrap-wrapper.je-compact {
    container-type: inline-size;
}
.bootstrap-wrapper.je-compact .row > [class*="col-md-"] {
    flex: 0 0 auto;
    width: 100%;
}
"""

# Widest first: json-editor may leave a field with both "col-md-12" and its configured
# "col-md-6" (it adds the grid class without removing the default), so the narrower,
# explicitly configured size has to win.
_COMPACT_CSS += (
    "@container (min-width: 560px) {\n"
    + "".join(
        f"    .bootstrap-wrapper.je-compact .row > .col-md-{n} {{ width: {n / 12 * 100:.4f}%; }}\n"
        for n in range(12, 0, -1)
    )
    + "}\n"
)


class JsonEditor(AnyWidgetComponent):
    """A JSON-SCHEMA based form editor using
    https://github.com/json-editor/json-editor"""

    _esm = (bundled_assets_dir / "jsoneditor_vue.mjs").read_text(encoding="utf-8")

    _stylesheets: ClassVar = [
        # includes bootstrap and spectre
        (bundled_assets_dir / "jsoneditor_vue.css").read_text(encoding="utf-8"),
        _COMPACT_CSS,
    ]

    value = param.Dict()
    options = param.Dict(
        default={
            # "theme": "bootstrap4",
            # "iconlib": 'fontawesome5',
            # "iconlib": "spectre",
            "schema": {
                "required": ["testxy"],
                "properties": {"testxy": {"type": "string"}},
            },
        }
    )
    ready = param.Boolean(default=False, doc="Indicates if the JSONEditor is ready.")
    compact = param.Boolean(default=False, doc="Use the compact visual style (for side panels and other tight spaces).")

    encoder = param.ClassSelector(
        class_=json.JSONEncoder,
        is_instance=False,
        doc="""
    Custom JSONEncoder class used to serialize objects to JSON string.""",
    )

    def __init__(self, **params: Any) -> None:
        super().__init__(**params)
        self._inject_compact_flag()

    def _inject_compact_flag(self) -> None:
        """Make the options' compact flag (read by the JS side) follow the ``compact`` parameter."""
        if self.compact and not self.options.get("compact"):
            self.options = {**self.options, "compact": True}
        elif not self.compact and self.options.get("compact"):
            opts = {**self.options}
            opts.pop("compact", None)
            self.options = opts

    @param.depends("compact", watch=True)
    def _on_compact_changed(self) -> None:
        self._inject_compact_flag()

    def get_value(self) -> dict:
        json_str = json.dumps(self.value, cls=self.encoder)
        return cast(dict, json.loads(json_str))

    def set_value(self, value: dict) -> None:
        """Set the value of the JSON editor."""
        self.value = value

    def set_schema(self, schema: dict, startval: dict | None = None, keep_value: bool = False) -> None:
        """Set the schema of the JSON editor.

        Args:
            schema: The new JSON schema.
            startval: Initial value to set with the new schema. If provided, this
                      takes precedence over keep_value.
            keep_value: If True and startval is None, keep the current value.
                        Defaults to False.
        """
        # override options param to trigger change event
        new_options = {**self.options, "schema": schema}
        if self.compact:
            new_options["compact"] = True
        if startval is not None:
            new_options["startval"] = startval
        elif keep_value:
            new_options["startval"] = self.get_value()
        else:
            new_options["startval"] = None
        self.options = new_options
        # Sync Python-side value so it's readable without a JS runtime
        if startval is not None:
            self.value = startval
