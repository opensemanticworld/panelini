# Social network

```{image} /_static/media/oold_graph_tool/social_network_json_feature.webp
:alt: People linked by knows and hobbies edges in the OO-LD graph tool
:class: docs-media
```

**Source:** [`examples/panels/oold_graph/social_network_json.py`](https://github.com/opensemanticworld/panelini/blob/main/examples/panels/oold_graph/social_network_json.py) (plain JSON), [`social_network.py`](https://github.com/opensemanticworld/panelini/blob/main/examples/panels/oold_graph/social_network.py) (pydantic models)
**Test:** [`tests/panels/oold_graph_tool/examples/test_social_network_json.py`](https://github.com/opensemanticworld/panelini/blob/main/tests/panels/oold_graph_tool/examples/test_social_network_json.py)

People with hobbies and professions. A `Person` references other entities by IRI: `knows` other persons, `hobbies` and `profession` from a fixed list of choices (an `enum` of IRIs). Each reference property becomes an edge in the graph.

The graph starts at Alice and follows `knows` and `hobbies` for up to five steps. Right-click a node to expand more relations, for example the professions. Click a person to edit it in the form, or select several people to compare them in a table. In the *Visualization Config* tab you can map `age` or `body_weight` to node color or size.

## The code

```python
PERSON_SCHEMA = {
    "$id": "Person.json",
    "title": "Person",
    "type": "object",
    "@context": [
        ENTITY_IRI,
        {
            "knows": {"@id": "schema:knows", "@type": "@id", "@container": "@set"},
            "hobbies": {"@id": "ex:hobbies", "@type": "@id"},
            "age": {"@id": "ex:HasAge"},
        },
    ],
    "allOf": [{"$ref": ENTITY_IRI}],
    "properties": {
        "knows": {"type": "array", "items": {"type": "string"}, "x-oold-range": "Person.json"},
        "hobbies": {"type": "array", "items": {"type": "string"},
                    "enum": [sports["id"], music["id"], art["id"]]},
        "age": {"type": "integer"},
    },
}

bob = make_entity("Bob", "Person.json", hobbies=[art["id"]], knows=[alice["id"]])

config = OOLDGraphConfig(
    uuid=str(uuid.uuid4()),
    name="Social Network (JSON)",
    entity_list=[alice, bob, ..., sports, music, art],
    entity_types=[ENTITY_SCHEMA, PERSON_SCHEMA, HOBBY_SCHEMA, PROFESSION_SCHEMA],
    expansion_policy=SingleNodeExpansionPolicy(
        uuid=str(uuid.uuid4()),
        name="Alice policy",
        root_node=alice,
        expansion_steps=[
            ExpansionStep(uuid=str(uuid.uuid4()), name="step1",
                          relations=["knows", "hobbies"], iter_limit=5)
        ],
    ),
)
pn.serve(OOLDGraphDetailTool(config=config))
```

## Run it live

This example runs entirely in your browser via Pyodide. The first load downloads packages, so give it a few seconds.

```{raw} html
<iframe class="pf-live" src="../../_static/portfolio/apps/oold_graph/social_network_json.html" title="Social network (JSON)" loading="lazy"></iframe>
<p><a href="../../_static/portfolio/apps/oold_graph/social_network_json.html" target="_blank" rel="noopener">Open fullscreen</a> · <a href="../../_static/portfolio/apps/oold_graph/social_network.html" target="_blank" rel="noopener">Open the pydantic variant</a></p>
```

## See also

- {doc}`../../panels/oold_graph_tool`
- {doc}`large_social_network`
