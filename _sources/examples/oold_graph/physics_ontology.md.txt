# Physics ontology: extend it from the graph

```{image} /_static/media/oold_graph_tool/oold_subclass_feature.webp
:alt: Creating the subclass Ring, its property inner_radius and the instance Washer in the OO-LD graph tool
:class: docs-media
```

**Source:** [`examples/panels/oold_graph/physics_ontology_json.py`](https://github.com/opensemanticworld/panelini/blob/main/examples/panels/oold_graph/physics_ontology_json.py) (plain JSON), [`physics_ontology.py`](https://github.com/opensemanticworld/panelini/blob/main/examples/panels/oold_graph/physics_ontology.py) (pydantic models)
**Test:** [`tests/panels/oold_graph_tool/examples/test_oold_subclass_media.py`](https://github.com/opensemanticworld/panelini/blob/main/tests/panels/oold_graph_tool/examples/test_oold_subclass_media.py)

A small class hierarchy of geometry and physics concepts (`Geometry`, `Circle`, `Rectangle`, `PhysicalObject`, ...) with a few instances. The graph starts at the `Entity` base class and shows the hierarchy (`ExtendsSchema`) and the instances of each class (`HasSchemaType`).

The clip extends the ontology without leaving the graph, all from the right-click menu:

1. **Subclass** - on `Circle`, *Create New Subclass* adds the class `Ring`.
2. **Property** - on `Ring`, *Create New Property* adds `inner_radius`, a number mapped to `ex:hasInnerRadius`.
3. **Instance** - on `Ring`, *Create a: Ring* creates `Washer`; the form's property menu (☰) shows `inner_radius`.
4. **Value** - on `Washer`, *Expand: hasInnerRadius* shows the value. Only `Ring` and its instances have the property.

Every step can be undone with `Ctrl+Z`.

## The code

Classes are OO-LD JSON schemas: inheritance via `allOf`, the RDF mapping via `@context`.

```python
CIRCLE_SCHEMA = {
    "$id": "https://example.com/circle",
    "title": "Circle",
    "type": "object",
    "@context": [ENTITY_IRI, {"radius": {"@id": "ex:hasRadius"}}],
    "allOf": [{"$ref": "https://example.com/geometry"}],
    "properties": {"radius": {"type": "number", "default": 1.0, "minimum": 0}},
}

unit_circle = make_entity("Unit Circle", "https://example.com/circle", radius=1.0)

config = OOLDGraphConfig(
    uuid=str(uuid.uuid4()),
    name="Physics Ontology (JSON)",
    entity_list=[unit_circle, ...],
    entity_types=[ENTITY_SCHEMA, GEOMETRY_SCHEMA, CIRCLE_SCHEMA, ...],
    # Start at the Entity class and follow subclasses and instances.
    expansion_policy=SingleNodeExpansionPolicy(
        uuid=str(uuid.uuid4()),
        name="Entity root policy",
        root_node=Entity,
        expansion_steps=[
            ExpansionStep(uuid=str(uuid.uuid4()), name="step1",
                          relations=["-HasSchemaType", "-ExtendsSchema"], iter_limit=10)
        ],
    ),
)
pn.serve(OOLDGraphDetailTool(config=config))
```

The pydantic variant defines the same classes as `Entity` subclasses, with the `@context` and IRI in `model_config`.

## Run it live

This example runs entirely in your browser via Pyodide. The first load downloads packages, so give it a few seconds. Try the steps above: right-click a class node to start.

```{raw} html
<iframe class="pf-live" src="../../_static/portfolio/apps/oold_graph/physics_ontology_json.html" title="Physics ontology (JSON)" loading="lazy"></iframe>
<p><a href="../../_static/portfolio/apps/oold_graph/physics_ontology_json.html" target="_blank" rel="noopener">Open fullscreen</a> · <a href="../../_static/portfolio/apps/oold_graph/physics_ontology.html" target="_blank" rel="noopener">Open the pydantic variant</a></p>
```

## See also

- {doc}`../../panels/oold_graph_tool`
- {doc}`social_network`
