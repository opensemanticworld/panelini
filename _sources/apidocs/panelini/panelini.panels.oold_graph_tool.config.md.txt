# {py:mod}`panelini.panels.oold_graph_tool.config`

```{py:module} panelini.panels.oold_graph_tool.config
```

```{autodoc2-docstring} panelini.panels.oold_graph_tool.config
:allowtitles:
```

## Module Contents

### Classes

````{list-table}
:class: autosummary longtable
:align: left

* - {py:obj}`Entity <panelini.panels.oold_graph_tool.config.Entity>`
  -
* - {py:obj}`ExpansionStep <panelini.panels.oold_graph_tool.config.ExpansionStep>`
  -
* - {py:obj}`SingleNodeExpansionPolicy <panelini.panels.oold_graph_tool.config.SingleNodeExpansionPolicy>`
  -
* - {py:obj}`MultiExpansionPolicy <panelini.panels.oold_graph_tool.config.MultiExpansionPolicy>`
  -
* - {py:obj}`OOLDGraphConfig <panelini.panels.oold_graph_tool.config.OOLDGraphConfig>`
  -
* - {py:obj}`EdgeLabelConfig <panelini.panels.oold_graph_tool.config.EdgeLabelConfig>`
  - ```{autodoc2-docstring} panelini.panels.oold_graph_tool.config.EdgeLabelConfig
    :summary:
    ```
````

### API

`````{py:class} Entity(*a, **kw)
:canonical: panelini.panels.oold_graph_tool.config.Entity

Bases: {py:obj}`oold.model.LinkedBaseModel`

````{py:attribute} model_config
:canonical: panelini.panels.oold_graph_tool.config.Entity.model_config
:value: >
   'ConfigDict(...)'

```{autodoc2-docstring} panelini.panels.oold_graph_tool.config.Entity.model_config
```

````

````{py:attribute} type
:canonical: panelini.panels.oold_graph_tool.config.Entity.type
:type: str | None
:value: >
   'Field(...)'

```{autodoc2-docstring} panelini.panels.oold_graph_tool.config.Entity.type
```

````

````{py:attribute} uuid
:canonical: panelini.panels.oold_graph_tool.config.Entity.uuid
:type: str
:value: >
   'Field(...)'

```{autodoc2-docstring} panelini.panels.oold_graph_tool.config.Entity.uuid
```

````

````{py:attribute} id
:canonical: panelini.panels.oold_graph_tool.config.Entity.id
:type: str
:value: >
   'Field(...)'

```{autodoc2-docstring} panelini.panels.oold_graph_tool.config.Entity.id
```

````

````{py:attribute} name
:canonical: panelini.panels.oold_graph_tool.config.Entity.name
:type: str
:value: >
   None

```{autodoc2-docstring} panelini.panels.oold_graph_tool.config.Entity.name
```

````

````{py:attribute} initialized_from
:canonical: panelini.panels.oold_graph_tool.config.Entity.initialized_from
:type: str | None
:value: >
   'Field(...)'

```{autodoc2-docstring} panelini.panels.oold_graph_tool.config.Entity.initialized_from
```

````

````{py:method} get_iri()
:canonical: panelini.panels.oold_graph_tool.config.Entity.get_iri

````

````{py:method} set_id_from_iri()
:canonical: panelini.panels.oold_graph_tool.config.Entity.set_id_from_iri

```{autodoc2-docstring} panelini.panels.oold_graph_tool.config.Entity.set_id_from_iri
```

````

`````

`````{py:class} ExpansionStep(*a, **kw)
:canonical: panelini.panels.oold_graph_tool.config.ExpansionStep

Bases: {py:obj}`panelini.panels.oold_graph_tool.config.Entity`

````{py:attribute} relations
:canonical: panelini.panels.oold_graph_tool.config.ExpansionStep.relations
:type: list[str]
:value: >
   'Field(...)'

```{autodoc2-docstring} panelini.panels.oold_graph_tool.config.ExpansionStep.relations
```

````

````{py:attribute} iter_limit
:canonical: panelini.panels.oold_graph_tool.config.ExpansionStep.iter_limit
:type: int | None
:value: >
   'Field(...)'

```{autodoc2-docstring} panelini.panels.oold_graph_tool.config.ExpansionStep.iter_limit
```

````

`````

`````{py:class} SingleNodeExpansionPolicy(*a, **kw)
:canonical: panelini.panels.oold_graph_tool.config.SingleNodeExpansionPolicy

Bases: {py:obj}`panelini.panels.oold_graph_tool.config.Entity`

````{py:attribute} model_config
:canonical: panelini.panels.oold_graph_tool.config.SingleNodeExpansionPolicy.model_config
:value: >
   'ConfigDict(...)'

```{autodoc2-docstring} panelini.panels.oold_graph_tool.config.SingleNodeExpansionPolicy.model_config
```

````

````{py:attribute} root_node
:canonical: panelini.panels.oold_graph_tool.config.SingleNodeExpansionPolicy.root_node
:type: typing.Any
:value: >
   'Field(...)'

```{autodoc2-docstring} panelini.panels.oold_graph_tool.config.SingleNodeExpansionPolicy.root_node
```

````

````{py:attribute} expansion_steps
:canonical: panelini.panels.oold_graph_tool.config.SingleNodeExpansionPolicy.expansion_steps
:type: list[panelini.panels.oold_graph_tool.config.ExpansionStep]
:value: >
   'Field(...)'

```{autodoc2-docstring} panelini.panels.oold_graph_tool.config.SingleNodeExpansionPolicy.expansion_steps
```

````

`````

`````{py:class} MultiExpansionPolicy(*a, **kw)
:canonical: panelini.panels.oold_graph_tool.config.MultiExpansionPolicy

Bases: {py:obj}`panelini.panels.oold_graph_tool.config.Entity`

````{py:attribute} expansion_policies
:canonical: panelini.panels.oold_graph_tool.config.MultiExpansionPolicy.expansion_policies
:type: list[panelini.panels.oold_graph_tool.config.SingleNodeExpansionPolicy]
:value: >
   'Field(...)'

```{autodoc2-docstring} panelini.panels.oold_graph_tool.config.MultiExpansionPolicy.expansion_policies
```

````

`````

`````{py:class} OOLDGraphConfig(*a, **kw)
:canonical: panelini.panels.oold_graph_tool.config.OOLDGraphConfig

Bases: {py:obj}`panelini.panels.oold_graph_tool.config.Entity`

````{py:attribute} model_config
:canonical: panelini.panels.oold_graph_tool.config.OOLDGraphConfig.model_config
:value: >
   'ConfigDict(...)'

```{autodoc2-docstring} panelini.panels.oold_graph_tool.config.OOLDGraphConfig.model_config
```

````

````{py:attribute} entity_list
:canonical: panelini.panels.oold_graph_tool.config.OOLDGraphConfig.entity_list
:type: list[typing.Any]
:value: >
   None

```{autodoc2-docstring} panelini.panels.oold_graph_tool.config.OOLDGraphConfig.entity_list
```

````

````{py:attribute} entity_types
:canonical: panelini.panels.oold_graph_tool.config.OOLDGraphConfig.entity_types
:type: list[typing.Any] | None
:value: >
   None

```{autodoc2-docstring} panelini.panels.oold_graph_tool.config.OOLDGraphConfig.entity_types
```

````

````{py:attribute} schema_aliases
:canonical: panelini.panels.oold_graph_tool.config.OOLDGraphConfig.schema_aliases
:type: dict[str, str] | None
:value: >
   None

```{autodoc2-docstring} panelini.panels.oold_graph_tool.config.OOLDGraphConfig.schema_aliases
```

````

````{py:attribute} type_colors
:canonical: panelini.panels.oold_graph_tool.config.OOLDGraphConfig.type_colors
:type: dict[str, str] | None
:value: >
   None

```{autodoc2-docstring} panelini.panels.oold_graph_tool.config.OOLDGraphConfig.type_colors
```

````

````{py:attribute} expansion_policy
:canonical: panelini.panels.oold_graph_tool.config.OOLDGraphConfig.expansion_policy
:type: panelini.panels.oold_graph_tool.config.SingleNodeExpansionPolicy | panelini.panels.oold_graph_tool.config.MultiExpansionPolicy | None
:value: >
   'Field(...)'

```{autodoc2-docstring} panelini.panels.oold_graph_tool.config.OOLDGraphConfig.expansion_policy
```

````

`````

`````{py:class} EdgeLabelConfig(*args, **kwds)
:canonical: panelini.panels.oold_graph_tool.config.EdgeLabelConfig

Bases: {py:obj}`enum.Enum`

```{autodoc2-docstring} panelini.panels.oold_graph_tool.config.EdgeLabelConfig
```

```{rubric} Initialization
```

```{autodoc2-docstring} panelini.panels.oold_graph_tool.config.EdgeLabelConfig.__init__
```

````{py:attribute} RDF
:canonical: panelini.panels.oold_graph_tool.config.EdgeLabelConfig.RDF
:value: >
   'rdf'

```{autodoc2-docstring} panelini.panels.oold_graph_tool.config.EdgeLabelConfig.RDF
```

````

````{py:attribute} JSON_KEYS
:canonical: panelini.panels.oold_graph_tool.config.EdgeLabelConfig.JSON_KEYS
:value: >
   'json_keys'

```{autodoc2-docstring} panelini.panels.oold_graph_tool.config.EdgeLabelConfig.JSON_KEYS
```

````

`````
