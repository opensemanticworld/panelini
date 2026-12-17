# OO-LD Graph Tool

```{image} /_static/media/oold_graph_tool/oold_subclass_feature.webp
:alt: Creating a subclass, a property and an instance in the OO-LD graph tool
:class: docs-media
```

An interactive graph for [OO-LD](https://github.com/OO-LD/oold-schema) data: entities, their classes (JSON schemas with a JSON-LD `@context`) and the class hierarchy in one view. You can explore, edit and extend data and schemas from the graph without switching tools.

## Installation

```bash
uv add panelini[oold-graph]    # or: pip install panelini[oold-graph]
```

## Quick Start

```python
import uuid

import panel as pn

from panelini.panels.oold_graph_tool import OOLDGraphConfig, OOLDGraphDetailTool

pn.extension("tabulator", "jsoneditor")

THING = {
    "$id": "https://example.com/thing",
    "title": "Thing",
    "type": "object",
    "@context": {"name": "https://schema.org/name"},
    "properties": {"name": {"type": "string"}},
}
lamp = {"id": "https://example.com/lamp", "type": THING["$id"], "name": "Lamp"}

tool = OOLDGraphDetailTool(
    config=OOLDGraphConfig(uuid=str(uuid.uuid4()), name="My graph", entity_list=[lamp], entity_types=[THING])
)
pn.serve(tool)
```

`entity_list` takes plain JSON dicts, OO-LD pydantic model instances, or bare classes and schemas (shown as class nodes). `entity_types` lists the schemas the entities refer to. Both can be mixed.

## What you can do in the graph

- **Explore** - right-click a node to expand its relations (all, or one property at a time, also incoming), hide nodes and edges, or reveal the class that defines a property. *Expand: All* also unfolds list properties with embedded sub-objects (such as the ingredients of a recipe), and "Expand: definesProperty" on a class shows only the properties the class defines itself, not the inherited ones. Hiding an edge also hides a node that would be left without any edge. An `expansion_policy` decides what is shown at the start.
- **Act on several elements** - Ctrl+click to select several nodes (or edges) and right-click one of them: the menu offers everything any selected element offers, and the action runs on every selected element it applies to, as one undo step. Actions that open a form for a single element (create, edit value) are only offered for a single element. Deleting several nodes asks for one confirmation that lists all affected references.
- **Edit** - click a node to edit it in the OO-LD Form or as JSON in the Text tab. Selecting several entities shows a comparison table and a "set all" row; selecting several property nodes shows the same tables for the property definitions (union of their keys). The *Reveal Changes* checkbox next to the apply buttons (on by default) shows the changed values in the graph, down to the literal nodes. Embedded sub-objects stay in sync: editing a recipe updates its ingredient nodes and vice versa.
- **Create** - from a class node: new instances, new properties and new subclasses. From an entity: values for its empty properties and embedded sub-objects. Draw an edge to set a reference property, or Ctrl+drag to copy entities - the copy shows the same relations as its origin and nothing else.
- **Delete** - entities, classes (instances move to the parent class) and values, with a confirmation listing the references that get cleared.
- **Visualize** - map properties to node color, size, shape and position in the Visualization Config tab.
- **Query** - combine expansion policies in the Query tab to show exactly the part of the graph you need.

Every change - including edits of schemas and property definitions - can be undone and redone (`Ctrl+Z` / `Ctrl+Y`).

Nodes are drawn as borderless ellipses in light colors with horizontal labels, and the layout uses the tuned physics defaults of {doc}`VisNetwork <visnetwork>`, so graphs come to rest within a few seconds.

## Examples

Each example runs live in the browser:

- {doc}`../examples/oold_graph/physics_ontology` - extend a class hierarchy from the graph
- {doc}`../examples/oold_graph/social_network` - entities linked by IRI references
- {doc}`../examples/oold_graph/recipe` - sub-objects stored inside an entity
- {doc}`../examples/oold_graph/large_social_network` - explore 1000 entities step by step
