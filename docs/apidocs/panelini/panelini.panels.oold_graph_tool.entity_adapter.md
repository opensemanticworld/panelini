# {py:mod}`panelini.panels.oold_graph_tool.entity_adapter`

```{py:module} panelini.panels.oold_graph_tool.entity_adapter
```

```{autodoc2-docstring} panelini.panels.oold_graph_tool.entity_adapter
:allowtitles:
```

## Module Contents

### Classes

````{list-table}
:class: autosummary longtable
:align: left

* - {py:obj}`EntityAdapter <panelini.panels.oold_graph_tool.entity_adapter.EntityAdapter>`
  - ```{autodoc2-docstring} panelini.panels.oold_graph_tool.entity_adapter.EntityAdapter
    :summary:
    ```
````

### Functions

````{list-table}
:class: autosummary longtable
:align: left

* - {py:obj}`is_schema_dict <panelini.panels.oold_graph_tool.entity_adapter.is_schema_dict>`
  - ```{autodoc2-docstring} panelini.panels.oold_graph_tool.entity_adapter.is_schema_dict
    :summary:
    ```
* - {py:obj}`adapt_type <panelini.panels.oold_graph_tool.entity_adapter.adapt_type>`
  - ```{autodoc2-docstring} panelini.panels.oold_graph_tool.entity_adapter.adapt_type
    :summary:
    ```
* - {py:obj}`adapt_entity <panelini.panels.oold_graph_tool.entity_adapter.adapt_entity>`
  - ```{autodoc2-docstring} panelini.panels.oold_graph_tool.entity_adapter.adapt_entity
    :summary:
    ```
* - {py:obj}`register_pydantic_hierarchy <panelini.panels.oold_graph_tool.entity_adapter.register_pydantic_hierarchy>`
  - ```{autodoc2-docstring} panelini.panels.oold_graph_tool.entity_adapter.register_pydantic_hierarchy
    :summary:
    ```
````

### API

`````{py:class} EntityAdapter(data: dict, schema: dict, type_name: str, schema_registry: dict[str, dict] | None = None)
:canonical: panelini.panels.oold_graph_tool.entity_adapter.EntityAdapter

```{autodoc2-docstring} panelini.panels.oold_graph_tool.entity_adapter.EntityAdapter
```

```{rubric} Initialization
```

```{autodoc2-docstring} panelini.panels.oold_graph_tool.entity_adapter.EntityAdapter.__init__
```

````{py:method} get_iri() -> str
:canonical: panelini.panels.oold_graph_tool.entity_adapter.EntityAdapter.get_iri

```{autodoc2-docstring} panelini.panels.oold_graph_tool.entity_adapter.EntityAdapter.get_iri
```

````

````{py:property} data
:canonical: panelini.panels.oold_graph_tool.entity_adapter.EntityAdapter.data
:type: dict

```{autodoc2-docstring} panelini.panels.oold_graph_tool.entity_adapter.EntityAdapter.data
```

````

````{py:method} get(key: str, default: typing.Any = None) -> typing.Any
:canonical: panelini.panels.oold_graph_tool.entity_adapter.EntityAdapter.get

```{autodoc2-docstring} panelini.panels.oold_graph_tool.entity_adapter.EntityAdapter.get
```

````

````{py:method} set(key: str, value: typing.Any) -> None
:canonical: panelini.panels.oold_graph_tool.entity_adapter.EntityAdapter.set

```{autodoc2-docstring} panelini.panels.oold_graph_tool.entity_adapter.EntityAdapter.set
```

````

````{py:method} to_jsonld() -> dict
:canonical: panelini.panels.oold_graph_tool.entity_adapter.EntityAdapter.to_jsonld

```{autodoc2-docstring} panelini.panels.oold_graph_tool.entity_adapter.EntityAdapter.to_jsonld
```

````

````{py:method} deep_copy() -> panelini.panels.oold_graph_tool.entity_adapter.EntityAdapter
:canonical: panelini.panels.oold_graph_tool.entity_adapter.EntityAdapter.deep_copy

```{autodoc2-docstring} panelini.panels.oold_graph_tool.entity_adapter.EntityAdapter.deep_copy
```

````

````{py:method} to_json_str(**kwargs: typing.Any) -> str
:canonical: panelini.panels.oold_graph_tool.entity_adapter.EntityAdapter.to_json_str

```{autodoc2-docstring} panelini.panels.oold_graph_tool.entity_adapter.EntityAdapter.to_json_str
```

````

````{py:property} name
:canonical: panelini.panels.oold_graph_tool.entity_adapter.EntityAdapter.name
:type: str

```{autodoc2-docstring} panelini.panels.oold_graph_tool.entity_adapter.EntityAdapter.name
```

````

````{py:property} type_name
:canonical: panelini.panels.oold_graph_tool.entity_adapter.EntityAdapter.type_name
:type: str

```{autodoc2-docstring} panelini.panels.oold_graph_tool.entity_adapter.EntityAdapter.type_name
```

````

````{py:property} schema
:canonical: panelini.panels.oold_graph_tool.entity_adapter.EntityAdapter.schema
:type: dict

```{autodoc2-docstring} panelini.panels.oold_graph_tool.entity_adapter.EntityAdapter.schema
```

````

`````

````{py:function} is_schema_dict(d: dict) -> bool
:canonical: panelini.panels.oold_graph_tool.entity_adapter.is_schema_dict

```{autodoc2-docstring} panelini.panels.oold_graph_tool.entity_adapter.is_schema_dict
```
````

````{py:function} adapt_type(type_input: typing.Any, name: str | None = None) -> tuple[str, dict]
:canonical: panelini.panels.oold_graph_tool.entity_adapter.adapt_type

```{autodoc2-docstring} panelini.panels.oold_graph_tool.entity_adapter.adapt_type
```
````

````{py:function} adapt_entity(item: typing.Any, schema_registry: dict[str, dict]) -> panelini.panels.oold_graph_tool.entity_adapter.EntityAdapter
:canonical: panelini.panels.oold_graph_tool.entity_adapter.adapt_entity

```{autodoc2-docstring} panelini.panels.oold_graph_tool.entity_adapter.adapt_entity
```
````

````{py:function} register_pydantic_hierarchy(cls: type, registry: dict[str, dict]) -> None
:canonical: panelini.panels.oold_graph_tool.entity_adapter.register_pydantic_hierarchy

```{autodoc2-docstring} panelini.panels.oold_graph_tool.entity_adapter.register_pydantic_hierarchy
```
````
