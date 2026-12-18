"""Example: compact JsonEditor next to the default style, with a width slider."""

import panel as pn
import param

from panelini.panels.jsoneditor import JsonEditor

pn.extension()

# A schema with the shapes the compact style handles: plain values, objects in a list,
# a list bounded by minItems/maxItems, and an empty list. All further features are
# shown in jsoneditor_compact_features.py (the "All features" section of the docs page).
SCHEMA = {
    "title": "Recipe",
    "type": "object",
    "properties": {
        "name": {"type": "string", "title": "Name", "description": "Recipe name"},
        "tags": {"type": "array", "title": "Tags", "items": {"type": "string", "title": "Tag"}},
        "steps": {
            "type": "array",
            "title": "Steps",
            "items": {
                "type": "object",
                "title": "Step",
                "properties": {
                    "text": {"type": "string", "title": "Text"},
                    "minutes": {"type": "integer", "title": "Minutes"},
                },
            },
        },
        "servings": {
            "type": "array",
            "title": "Servings (1-3)",
            "minItems": 1,
            "maxItems": 3,
            "items": {"type": "string", "title": "Serving"},
        },
        "notes": {"type": "array", "title": "Notes", "items": {"type": "string", "title": "Note"}},
    },
}

INSTANCE = {
    "name": "Cake",
    "tags": ["sweet", "baked", "easy"],
    "steps": [{"text": "Mix", "minutes": 5}, {"text": "Bake", "minutes": 40}],
    "servings": ["4 slices"],
    "notes": [],
}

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
value_view = pn.pane.JSON(compact_editor.param.value, depth=-1, width=280)

width_slider = pn.widgets.IntSlider(label="Editor width (px)", start=200, end=1000, step=10, value=460, width=400)


def _set_width(event: param.parameterized.Event) -> None:
    compact_editor.width = event.new
    default_editor.width = event.new


width_slider.param.watch(_set_width, "value")

app = pn.Column(
    width_slider,
    pn.Row(
        pn.Column("### Compact", compact_editor),
        pn.Column("### Default", default_editor),
        pn.Column("### Value (compact editor)", value_view),
    ),
)

if pn.state.served:
    app.servable()

if __name__ == "__main__":
    pn.serve(app)
