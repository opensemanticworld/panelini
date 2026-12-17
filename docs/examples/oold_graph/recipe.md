# Recipe with embedded ingredients

```{image} /_static/media/oold_graph_tool/recipy_json_feature.webp
:alt: A recipe, its class and the ingredient class in the OO-LD graph tool
:class: docs-media
```

**Source:** [`examples/panels/oold_graph/recipy_json.py`](https://github.com/opensemanticworld/panelini/blob/main/examples/panels/oold_graph/recipy_json.py) (plain JSON), [`recipy.py`](https://github.com/opensemanticworld/panelini/blob/main/examples/panels/oold_graph/recipy.py) (pydantic models)
**Test:** [`tests/panels/oold_graph_tool/examples/test_recipy_json.py`](https://github.com/opensemanticworld/panelini/blob/main/tests/panels/oold_graph_tool/examples/test_recipy_json.py)

A cooking recipe whose ingredients are sub-objects stored inside the recipe. The `ingredients` property is an array of `IngredientContent` objects (`$ref` in `items`), and a property-scoped `@context` maps their fields to RDF (`ex:HasIngredient`, `ex:HasPlannedMass`).

The graph starts with the classes and the recipe. Right-click *My cake recipe* and choose *Expand: ingredients* (or *Expand: All*) to show the ingredients as nodes, then click one to edit its planned or actual mass. *Create: ingredients* adds a new ingredient to the recipe.

The recipe stays the single source of truth for its ingredients: add an actual mass in the recipe's OO-LD Form and the ingredient nodes show it, edit an ingredient node and the recipe changes. When you Ctrl+drag the recipe to copy it, the copy gets its own ingredients and shows them only if the original's ingredients are expanded.

## The code

```python
COOKING_PROCESS_SCHEMA = {
    "$id": "https://example.com/Recipy",
    "title": "CookingProcessDocumentation",
    "type": "object",
    "@context": [
        ENTITY_IRI,
        # Ingredients are interpreted with the IngredientContent context.
        {"ingredients": {"@id": "ex:HasIngredient", "@context": "https://example.com/IngredientContent"}},
    ],
    "allOf": [{"$ref": ENTITY_IRI}],
    "properties": {
        "ingredients": {"type": "array", "items": {"$ref": "https://example.com/IngredientContent"}},
    },
}

sugar = make_entity("sugar", "https://example.com/IngredientContent", planned_mass_grams=50)
flour = make_entity("flour", "https://example.com/IngredientContent", planned_mass_grams=200)
my_cake = make_entity("My cake recipe", "https://example.com/Recipy", ingredients=[sugar, flour])

config = OOLDGraphConfig(
    uuid=str(uuid.uuid4()),
    name="Recipe (JSON)",
    entity_list=[my_cake],
    entity_types=[ENTITY_SCHEMA, COOKING_PROCESS_SCHEMA, INGREDIENT_CONTENT_SCHEMA],
    expansion_policy=...,  # start at the Entity class
)
pn.serve(OOLDGraphDetailTool(config=config))
```

## Run it live

This example runs entirely in your browser via Pyodide. The first load downloads packages, so give it a few seconds.

```{raw} html
<iframe class="pf-live" src="../../_static/portfolio/apps/oold_graph/recipy_json.html" title="Recipe (JSON)" loading="lazy"></iframe>
<p><a href="../../_static/portfolio/apps/oold_graph/recipy_json.html" target="_blank" rel="noopener">Open fullscreen</a> · <a href="../../_static/portfolio/apps/oold_graph/recipy.html" target="_blank" rel="noopener">Open the pydantic variant</a></p>
```

## See also

- {doc}`../../panels/oold_graph_tool`
- {doc}`physics_ontology`
