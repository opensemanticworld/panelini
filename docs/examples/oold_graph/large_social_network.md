# Large social network: explore 1000 people

```{image} /_static/media/oold_graph_tool/large_social_network_json_feature.webp
:alt: One person and their friends out of a network of 1000 people
:class: docs-media
```

**Source:** [`examples/panels/oold_graph/large_social_network_json.py`](https://github.com/opensemanticworld/panelini/blob/main/examples/panels/oold_graph/large_social_network_json.py)
**Test:** [`tests/panels/oold_graph_tool/examples/test_oold_examples_media.py`](https://github.com/opensemanticworld/panelini/blob/main/tests/panels/oold_graph_tool/examples/test_oold_examples_media.py)

A generated family and friendship network: 1000 people over six generations, each with a father, a mother (`HasFather`, `HasMother`) and friends within their generation (`IsFriendsWith`).

The tool holds all 1000 entities, but the expansion policy shows only one person and their friends. From there, you explore with the right-click menu: *Expand: HasFather* or *HasMother* walks up the family tree, and *Expand: -HasMother* shows a person's children. The *Query* tab lets you replace the starting point and steps.

## The code

```python
persons = [make_entity(name, "https://example.com/Person", generation=gen, has_father=..., ...) for ...]
root_person = generations[2][0]

config = OOLDGraphConfig(
    uuid=str(uuid.uuid4()),
    name="Large Social Network (1000 persons)",
    entity_list=persons,  # everything the tool knows
    entity_types=[ENTITY_SCHEMA, PERSON_SCHEMA],
    # ... but the graph starts with a single person and their direct friends.
    expansion_policy=SingleNodeExpansionPolicy(
        uuid=str(uuid.uuid4()),
        name="Single person + friends",
        root_node=root_person,
        expansion_steps=[
            ExpansionStep(uuid=str(uuid.uuid4()), name="friends",
                          relations=["IsFriendsWith"], iter_limit=1),
        ],
    ),
)
pn.serve(OOLDGraphDetailTool(config=config))
```

## Run it live

This example runs entirely in your browser via Pyodide. The first load downloads packages and builds the RDF graph of 1000 people, so give it a few seconds.

```{raw} html
<iframe class="pf-live" src="../../_static/portfolio/apps/oold_graph/large_social_network_json.html" title="Large social network" loading="lazy"></iframe>
<p><a href="../../_static/portfolio/apps/oold_graph/large_social_network_json.html" target="_blank" rel="noopener">Open fullscreen</a></p>
```

## See also

- {doc}`../../panels/oold_graph_tool`
- {doc}`social_network`
