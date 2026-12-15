"""Example: every layout feature of the dense (compact) JsonEditor, next to the default style.

Each field's description names the feature it shows (in the dense style, plain values
show it as a hover tooltip, lists and objects under their header). The simpler starting point is jsoneditor_compact.py.
"""

import panel as pn
import param

from panelini.panels.jsoneditor import JsonEditor

pn.extension()

SCHEMA = {
    "title": "Recipe",
    "type": "object",
    "properties": {
        # Plain values and lists (as in jsoneditor_compact.py)
        "name": {"type": "string", "title": "Name", "description": "A plain value: label and value on one line"},
        "steps": {
            "type": "array",
            "title": "Steps",
            "description": "A list of objects: row actions on each item's header line",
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
            "description": "minItems/maxItems: delete and insert are disabled at the limits",
            "minItems": 1,
            "maxItems": 3,
            "items": {"type": "string", "title": "Serving"},
        },
        # Alternative shapes (anyOf/oneOf): the choice sits next to the field name
        "source": {
            "title": "Source",
            "description": "anyOf: a website, a book, or anything else (free-form, edited as JSON)",
            "anyOf": [
                {"type": "string", "title": "Website", "format": "uri"},
                {
                    "type": "object",
                    "title": "Book",
                    "properties": {
                        "book": {"type": "string", "title": "Book title"},
                        "page": {"type": "integer", "title": "Page"},
                    },
                    "required": ["book"],
                },
                {"type": "object", "title": "Other"},
            ],
        },
        # List layouts
        "ingredients": {
            "type": "array",
            "title": "Ingredients",
            "description": 'format "table": one line per item, columns from the item properties',
            "format": "table",
            "items": {
                "type": "object",
                "title": "Ingredient",
                "properties": {
                    "amount": {"type": "number", "title": "Amount"},
                    "unit": {"type": "string", "title": "Unit", "enum": ["g", "ml", "pcs", "tsp"]},
                    "item": {"type": "string", "title": "Item"},
                },
            },
        },
        "variations": {
            "type": "array",
            "title": "Variations",
            "description": 'format "tabs": one tab per item, named by headerTemplate',
            "format": "tabs",
            "items": {
                "type": "object",
                "title": "Variation",
                "headerTemplate": "{{ self.name }}",
                "properties": {
                    "name": {"type": "string", "title": "Name"},
                    "change": {"type": "string", "title": "Change"},
                },
            },
        },
        # Object layouts
        "details": {
            "type": "object",
            "title": "Details",
            "description": 'format "categories": plain values in "Basic", objects and lists in their own tabs',
            "format": "categories",
            "properties": {
                "difficulty": {"type": "string", "title": "Difficulty", "enum": ["easy", "medium", "hard"]},
                "nutrition": {
                    "type": "object",
                    "title": "Nutrition",
                    "description": 'format "grid": two fields per line once the editor is 560px wide',
                    "format": "grid",
                    "properties": {
                        "kcal": {"type": "integer", "title": "kcal", "options": {"grid_columns": 6}},
                        "protein": {"type": "number", "title": "Protein (g)", "options": {"grid_columns": 6}},
                        "fat": {"type": "number", "title": "Fat (g)", "options": {"grid_columns": 6}},
                        "carbs": {"type": "number", "title": "Carbs (g)", "options": {"grid_columns": 6}},
                    },
                },
                "equipment": {
                    "type": "array",
                    "title": "Equipment",
                    "description": 'format "checkbox": a multi-select list of enum values',
                    "format": "checkbox",
                    "uniqueItems": True,
                    "items": {"type": "string", "enum": ["oven", "mixer", "scale", "whisk"]},
                },
            },
        },
    },
}

INSTANCE = {
    "name": "Cake",
    "steps": [{"text": "Mix", "minutes": 5}, {"text": "Bake", "minutes": 40}],
    "servings": ["4 slices"],
    "source": {"book": "Baking Basics", "page": 42},
    "ingredients": [
        {"amount": 200, "unit": "g", "item": "flour"},
        {"amount": 3, "unit": "pcs", "item": "eggs"},
    ],
    "variations": [{"name": "Vegan", "change": "Use flax eggs"}, {"name": "Chocolate", "change": "Add cocoa"}],
    "details": {
        "difficulty": "easy",
        "nutrition": {"kcal": 350, "protein": 6, "fat": 14, "carbs": 48},
        "equipment": ["oven", "mixer"],
    },
}

compact_editor = JsonEditor(
    value=dict(INSTANCE),
    options={"schema": SCHEMA, "startval": dict(INSTANCE)},
    compact=True,
    width=460,
    height=720,
)
default_editor = JsonEditor(
    value=dict(INSTANCE),
    options={"schema": SCHEMA, "startval": dict(INSTANCE)},
    width=460,
    height=720,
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
