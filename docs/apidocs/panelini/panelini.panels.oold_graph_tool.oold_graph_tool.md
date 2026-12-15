# {py:mod}`panelini.panels.oold_graph_tool.oold_graph_tool`

```{py:module} panelini.panels.oold_graph_tool.oold_graph_tool
```

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_graph_tool
:allowtitles:
```

## Module Contents

### Classes

````{list-table}
:class: autosummary longtable
:align: left

* - {py:obj}`Entity <panelini.panels.oold_graph_tool.oold_graph_tool.Entity>`
  -
* - {py:obj}`ExpansionStep <panelini.panels.oold_graph_tool.oold_graph_tool.ExpansionStep>`
  -
* - {py:obj}`SingleNodeExpansionPolicy <panelini.panels.oold_graph_tool.oold_graph_tool.SingleNodeExpansionPolicy>`
  -
* - {py:obj}`MultiExpansionPolicy <panelini.panels.oold_graph_tool.oold_graph_tool.MultiExpansionPolicy>`
  -
* - {py:obj}`OOLDGraphConfig <panelini.panels.oold_graph_tool.oold_graph_tool.OOLDGraphConfig>`
  -
* - {py:obj}`EdgeLabelConfig <panelini.panels.oold_graph_tool.oold_graph_tool.EdgeLabelConfig>`
  - ```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_graph_tool.EdgeLabelConfig
    :summary:
    ```
* - {py:obj}`OOLDGraphDetailTool <panelini.panels.oold_graph_tool.oold_graph_tool.OOLDGraphDetailTool>`
  -
````

### Functions

````{list-table}
:class: autosummary longtable
:align: left

* - {py:obj}`numeric_to_color <panelini.panels.oold_graph_tool.oold_graph_tool.numeric_to_color>`
  - ```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_graph_tool.numeric_to_color
    :summary:
    ```
````

### API

````{py:function} numeric_to_color(value: float, min_val: float, max_val: float, colormap_name: str = 'viridis') -> str
:canonical: panelini.panels.oold_graph_tool.oold_graph_tool.numeric_to_color

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_graph_tool.numeric_to_color
```
````

`````{py:class} Entity(*a, **kw)
:canonical: panelini.panels.oold_graph_tool.oold_graph_tool.Entity

Bases: {py:obj}`oold.model.LinkedBaseModel`

````{py:attribute} model_config
:canonical: panelini.panels.oold_graph_tool.oold_graph_tool.Entity.model_config
:value: >
   'ConfigDict(...)'

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_graph_tool.Entity.model_config
```

````

````{py:attribute} type
:canonical: panelini.panels.oold_graph_tool.oold_graph_tool.Entity.type
:type: typing.Optional[str]
:value: >
   'Field(...)'

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_graph_tool.Entity.type
```

````

````{py:attribute} uuid
:canonical: panelini.panels.oold_graph_tool.oold_graph_tool.Entity.uuid
:type: str
:value: >
   'Field(...)'

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_graph_tool.Entity.uuid
```

````

````{py:attribute} id
:canonical: panelini.panels.oold_graph_tool.oold_graph_tool.Entity.id
:type: str
:value: >
   'Field(...)'

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_graph_tool.Entity.id
```

````

````{py:attribute} name
:canonical: panelini.panels.oold_graph_tool.oold_graph_tool.Entity.name
:type: str
:value: >
   None

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_graph_tool.Entity.name
```

````

````{py:attribute} initialized_from
:canonical: panelini.panels.oold_graph_tool.oold_graph_tool.Entity.initialized_from
:type: typing.Optional[str]
:value: >
   'Field(...)'

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_graph_tool.Entity.initialized_from
```

````

````{py:method} get_iri()
:canonical: panelini.panels.oold_graph_tool.oold_graph_tool.Entity.get_iri

````

````{py:method} set_id_from_iri()
:canonical: panelini.panels.oold_graph_tool.oold_graph_tool.Entity.set_id_from_iri

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_graph_tool.Entity.set_id_from_iri
```

````

`````

`````{py:class} ExpansionStep(*a, **kw)
:canonical: panelini.panels.oold_graph_tool.oold_graph_tool.ExpansionStep

Bases: {py:obj}`panelini.panels.oold_graph_tool.oold_graph_tool.Entity`

````{py:attribute} relations
:canonical: panelini.panels.oold_graph_tool.oold_graph_tool.ExpansionStep.relations
:type: list[str]
:value: >
   'Field(...)'

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_graph_tool.ExpansionStep.relations
```

````

````{py:attribute} iter_limit
:canonical: panelini.panels.oold_graph_tool.oold_graph_tool.ExpansionStep.iter_limit
:type: typing.Optional[int]
:value: >
   'Field(...)'

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_graph_tool.ExpansionStep.iter_limit
```

````

`````

`````{py:class} SingleNodeExpansionPolicy(*a, **kw)
:canonical: panelini.panels.oold_graph_tool.oold_graph_tool.SingleNodeExpansionPolicy

Bases: {py:obj}`panelini.panels.oold_graph_tool.oold_graph_tool.Entity`

````{py:attribute} model_config
:canonical: panelini.panels.oold_graph_tool.oold_graph_tool.SingleNodeExpansionPolicy.model_config
:value: >
   'ConfigDict(...)'

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_graph_tool.SingleNodeExpansionPolicy.model_config
```

````

````{py:attribute} root_node
:canonical: panelini.panels.oold_graph_tool.oold_graph_tool.SingleNodeExpansionPolicy.root_node
:type: typing.Any
:value: >
   'Field(...)'

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_graph_tool.SingleNodeExpansionPolicy.root_node
```

````

````{py:attribute} expansion_steps
:canonical: panelini.panels.oold_graph_tool.oold_graph_tool.SingleNodeExpansionPolicy.expansion_steps
:type: list[panelini.panels.oold_graph_tool.oold_graph_tool.ExpansionStep]
:value: >
   'Field(...)'

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_graph_tool.SingleNodeExpansionPolicy.expansion_steps
```

````

`````

`````{py:class} MultiExpansionPolicy(*a, **kw)
:canonical: panelini.panels.oold_graph_tool.oold_graph_tool.MultiExpansionPolicy

Bases: {py:obj}`panelini.panels.oold_graph_tool.oold_graph_tool.Entity`

````{py:attribute} expansion_policies
:canonical: panelini.panels.oold_graph_tool.oold_graph_tool.MultiExpansionPolicy.expansion_policies
:type: list[panelini.panels.oold_graph_tool.oold_graph_tool.SingleNodeExpansionPolicy]
:value: >
   'Field(...)'

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_graph_tool.MultiExpansionPolicy.expansion_policies
```

````

`````

`````{py:class} OOLDGraphConfig(*a, **kw)
:canonical: panelini.panels.oold_graph_tool.oold_graph_tool.OOLDGraphConfig

Bases: {py:obj}`panelini.panels.oold_graph_tool.oold_graph_tool.Entity`

````{py:attribute} model_config
:canonical: panelini.panels.oold_graph_tool.oold_graph_tool.OOLDGraphConfig.model_config
:value: >
   'ConfigDict(...)'

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_graph_tool.OOLDGraphConfig.model_config
```

````

````{py:attribute} entity_list
:canonical: panelini.panels.oold_graph_tool.oold_graph_tool.OOLDGraphConfig.entity_list
:type: list[typing.Any]
:value: >
   None

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_graph_tool.OOLDGraphConfig.entity_list
```

````

````{py:attribute} entity_types
:canonical: panelini.panels.oold_graph_tool.oold_graph_tool.OOLDGraphConfig.entity_types
:type: typing.Optional[list[typing.Any]]
:value: >
   None

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_graph_tool.OOLDGraphConfig.entity_types
```

````

````{py:attribute} schema_aliases
:canonical: panelini.panels.oold_graph_tool.oold_graph_tool.OOLDGraphConfig.schema_aliases
:type: typing.Optional[dict[str, str]]
:value: >
   None

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_graph_tool.OOLDGraphConfig.schema_aliases
```

````

````{py:attribute} type_colors
:canonical: panelini.panels.oold_graph_tool.oold_graph_tool.OOLDGraphConfig.type_colors
:type: typing.Optional[dict[str, str]]
:value: >
   None

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_graph_tool.OOLDGraphConfig.type_colors
```

````

````{py:attribute} expansion_policy
:canonical: panelini.panels.oold_graph_tool.oold_graph_tool.OOLDGraphConfig.expansion_policy
:type: typing.Optional[typing.Union[panelini.panels.oold_graph_tool.oold_graph_tool.SingleNodeExpansionPolicy, panelini.panels.oold_graph_tool.oold_graph_tool.MultiExpansionPolicy]]
:value: >
   'Field(...)'

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_graph_tool.OOLDGraphConfig.expansion_policy
```

````

`````

`````{py:class} EdgeLabelConfig(*args, **kwds)
:canonical: panelini.panels.oold_graph_tool.oold_graph_tool.EdgeLabelConfig

Bases: {py:obj}`enum.Enum`

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_graph_tool.EdgeLabelConfig
```

```{rubric} Initialization
```

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_graph_tool.EdgeLabelConfig.__init__
```

````{py:attribute} RDF
:canonical: panelini.panels.oold_graph_tool.oold_graph_tool.EdgeLabelConfig.RDF
:value: >
   'rdf'

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_graph_tool.EdgeLabelConfig.RDF
```

````

````{py:attribute} JSON_KEYS
:canonical: panelini.panels.oold_graph_tool.oold_graph_tool.EdgeLabelConfig.JSON_KEYS
:value: >
   'json_keys'

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_graph_tool.EdgeLabelConfig.JSON_KEYS
```

````

`````

`````{py:class} OOLDGraphDetailTool(config: panelini.panels.oold_graph_tool.oold_graph_tool.OOLDGraphConfig, **kwargs)
:canonical: panelini.panels.oold_graph_tool.oold_graph_tool.OOLDGraphDetailTool

Bases: {py:obj}`panelini.panels.visnetwork.GraphDetailTool`

````{py:method} build_panel() -> None
:canonical: panelini.panels.oold_graph_tool.oold_graph_tool.OOLDGraphDetailTool.build_panel

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_graph_tool.OOLDGraphDetailTool.build_panel
```

````

````{py:method} click_callback(event: dict[str, typing.Any]) -> None
:canonical: panelini.panels.oold_graph_tool.oold_graph_tool.OOLDGraphDetailTool.click_callback

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_graph_tool.OOLDGraphDetailTool.click_callback
```

````

````{py:method} undo() -> None
:canonical: panelini.panels.oold_graph_tool.oold_graph_tool.OOLDGraphDetailTool.undo

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_graph_tool.OOLDGraphDetailTool.undo
```

````

````{py:method} redo() -> None
:canonical: panelini.panels.oold_graph_tool.oold_graph_tool.OOLDGraphDetailTool.redo

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_graph_tool.OOLDGraphDetailTool.redo
```

````

````{py:method} show_node_details(node_id: typing.Any) -> None
:canonical: panelini.panels.oold_graph_tool.oold_graph_tool.OOLDGraphDetailTool.show_node_details

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_graph_tool.OOLDGraphDetailTool.show_node_details
```

````

````{py:method} show_multi_node_editor(node_ids: list[typing.Any]) -> None
:canonical: panelini.panels.oold_graph_tool.oold_graph_tool.OOLDGraphDetailTool.show_multi_node_editor

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_graph_tool.OOLDGraphDetailTool.show_multi_node_editor
```

````

````{py:method} on_single_node_apply_changes(event: typing.Any) -> None
:canonical: panelini.panels.oold_graph_tool.oold_graph_tool.OOLDGraphDetailTool.on_single_node_apply_changes

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_graph_tool.OOLDGraphDetailTool.on_single_node_apply_changes
```

````

````{py:method} on_multi_node_apply_changes(event: typing.Any) -> None
:canonical: panelini.panels.oold_graph_tool.oold_graph_tool.OOLDGraphDetailTool.on_multi_node_apply_changes

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_graph_tool.OOLDGraphDetailTool.on_multi_node_apply_changes
```

````

````{py:method} on_nodes_duplicated(duplicated_nodes: list[dict[str, typing.Any]]) -> None
:canonical: panelini.panels.oold_graph_tool.oold_graph_tool.OOLDGraphDetailTool.on_nodes_duplicated

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_graph_tool.OOLDGraphDetailTool.on_nodes_duplicated
```

````

````{py:method} on_edge_created(edge_data: dict[str, typing.Any]) -> None
:canonical: panelini.panels.oold_graph_tool.oold_graph_tool.OOLDGraphDetailTool.on_edge_created

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_graph_tool.OOLDGraphDetailTool.on_edge_created
```

````

````{py:method} show_visualization_config() -> None
:canonical: panelini.panels.oold_graph_tool.oold_graph_tool.OOLDGraphDetailTool.show_visualization_config

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_graph_tool.OOLDGraphDetailTool.show_visualization_config
```

````

````{py:method} on_oold_tabulator_cell_edit(event: typing.Any) -> None
:canonical: panelini.panels.oold_graph_tool.oold_graph_tool.OOLDGraphDetailTool.on_oold_tabulator_cell_edit

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_graph_tool.OOLDGraphDetailTool.on_oold_tabulator_cell_edit
```

````

````{py:method} on_oold_set_all_cell_edit(event: typing.Any) -> None
:canonical: panelini.panels.oold_graph_tool.oold_graph_tool.OOLDGraphDetailTool.on_oold_set_all_cell_edit

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_graph_tool.OOLDGraphDetailTool.on_oold_set_all_cell_edit
```

````

````{py:method} on_new_entity_save(event: typing.Any) -> None
:canonical: panelini.panels.oold_graph_tool.oold_graph_tool.OOLDGraphDetailTool.on_new_entity_save

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_graph_tool.OOLDGraphDetailTool.on_new_entity_save
```

````

````{py:method} on_new_entity_cancel(event: typing.Any) -> None
:canonical: panelini.panels.oold_graph_tool.oold_graph_tool.OOLDGraphDetailTool.on_new_entity_cancel

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_graph_tool.OOLDGraphDetailTool.on_new_entity_cancel
```

````

`````
