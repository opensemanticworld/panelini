# {py:mod}`panelini.panels.oold_graph_tool.oold_schema_utils`

```{py:module} panelini.panels.oold_graph_tool.oold_schema_utils
```

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_schema_utils
:allowtitles:
```

## Module Contents

### Classes

````{list-table}
:class: autosummary longtable
:align: left

* - {py:obj}`PropertyInfo <panelini.panels.oold_graph_tool.oold_schema_utils.PropertyInfo>`
  - ```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_schema_utils.PropertyInfo
    :summary:
    ```
* - {py:obj}`OOLDSchemaIntrospector <panelini.panels.oold_graph_tool.oold_schema_utils.OOLDSchemaIntrospector>`
  - ```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_schema_utils.OOLDSchemaIntrospector
    :summary:
    ```
````

### Functions

````{list-table}
:class: autosummary longtable
:align: left

* - {py:obj}`build_context_from_schema <panelini.panels.oold_graph_tool.oold_schema_utils.build_context_from_schema>`
  - ```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_schema_utils.build_context_from_schema
    :summary:
    ```
````

### Data

````{list-table}
:class: autosummary longtable
:align: left

* - {py:obj}`MISSING <panelini.panels.oold_graph_tool.oold_schema_utils.MISSING>`
  - ```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_schema_utils.MISSING
    :summary:
    ```
````

### API

````{py:data} MISSING
:canonical: panelini.panels.oold_graph_tool.oold_schema_utils.MISSING
:value: >
   '_Missing(...)'

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_schema_utils.MISSING
```

````

`````{py:class} PropertyInfo
:canonical: panelini.panels.oold_graph_tool.oold_schema_utils.PropertyInfo

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_schema_utils.PropertyInfo
```

````{py:attribute} name
:canonical: panelini.panels.oold_graph_tool.oold_schema_utils.PropertyInfo.name
:type: str
:value: >
   None

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_schema_utils.PropertyInfo.name
```

````

````{py:attribute} json_type
:canonical: panelini.panels.oold_graph_tool.oold_schema_utils.PropertyInfo.json_type
:type: str
:value: >
   'string'

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_schema_utils.PropertyInfo.json_type
```

````

````{py:attribute} description
:canonical: panelini.panels.oold_graph_tool.oold_schema_utils.PropertyInfo.description
:type: str | None
:value: >
   None

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_schema_utils.PropertyInfo.description
```

````

````{py:attribute} default
:canonical: panelini.panels.oold_graph_tool.oold_schema_utils.PropertyInfo.default
:type: typing.Any
:value: >
   None

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_schema_utils.PropertyInfo.default
```

````

````{py:attribute} required
:canonical: panelini.panels.oold_graph_tool.oold_schema_utils.PropertyInfo.required
:type: bool
:value: >
   False

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_schema_utils.PropertyInfo.required
```

````

````{py:attribute} ref
:canonical: panelini.panels.oold_graph_tool.oold_schema_utils.PropertyInfo.ref
:type: str | None
:value: >
   None

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_schema_utils.PropertyInfo.ref
```

````

````{py:attribute} range
:canonical: panelini.panels.oold_graph_tool.oold_schema_utils.PropertyInfo.range
:type: str | None
:value: >
   None

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_schema_utils.PropertyInfo.range
```

````

````{py:attribute} items
:canonical: panelini.panels.oold_graph_tool.oold_schema_utils.PropertyInfo.items
:type: dict | None
:value: >
   None

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_schema_utils.PropertyInfo.items
```

````

````{py:attribute} enum_values
:canonical: panelini.panels.oold_graph_tool.oold_schema_utils.PropertyInfo.enum_values
:type: list | None
:value: >
   None

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_schema_utils.PropertyInfo.enum_values
```

````

````{py:attribute} constraints
:canonical: panelini.panels.oold_graph_tool.oold_schema_utils.PropertyInfo.constraints
:type: dict
:value: >
   'field(...)'

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_schema_utils.PropertyInfo.constraints
```

````

````{py:attribute} raw_schema
:canonical: panelini.panels.oold_graph_tool.oold_schema_utils.PropertyInfo.raw_schema
:type: dict
:value: >
   'field(...)'

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_schema_utils.PropertyInfo.raw_schema
```

````

`````

`````{py:class} OOLDSchemaIntrospector(registry: dict[str, dict] | None = None)
:canonical: panelini.panels.oold_graph_tool.oold_schema_utils.OOLDSchemaIntrospector

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_schema_utils.OOLDSchemaIntrospector
```

```{rubric} Initialization
```

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_schema_utils.OOLDSchemaIntrospector.__init__
```

````{py:method} get_schema_iri(schema: dict) -> str | None
:canonical: panelini.panels.oold_graph_tool.oold_schema_utils.OOLDSchemaIntrospector.get_schema_iri
:staticmethod:

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_schema_utils.OOLDSchemaIntrospector.get_schema_iri
```

````

````{py:method} get_type_name(schema: dict) -> str
:canonical: panelini.panels.oold_graph_tool.oold_schema_utils.OOLDSchemaIntrospector.get_type_name
:staticmethod:

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_schema_utils.OOLDSchemaIntrospector.get_type_name
```

````

````{py:method} get_parent_schema_refs(schema: dict) -> list[str]
:canonical: panelini.panels.oold_graph_tool.oold_schema_utils.OOLDSchemaIntrospector.get_parent_schema_refs
:staticmethod:

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_schema_utils.OOLDSchemaIntrospector.get_parent_schema_refs
```

````

````{py:method} get_properties(schema: dict) -> dict[str, panelini.panels.oold_graph_tool.oold_schema_utils.PropertyInfo]
:canonical: panelini.panels.oold_graph_tool.oold_schema_utils.OOLDSchemaIntrospector.get_properties

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_schema_utils.OOLDSchemaIntrospector.get_properties
```

````

````{py:method} get_own_properties(schema: dict) -> set[str]
:canonical: panelini.panels.oold_graph_tool.oold_schema_utils.OOLDSchemaIntrospector.get_own_properties

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_schema_utils.OOLDSchemaIntrospector.get_own_properties
```

````

````{py:method} classify_property(prop_info: panelini.panels.oold_graph_tool.oold_schema_utils.PropertyInfo) -> tuple[str, bool, bool]
:canonical: panelini.panels.oold_graph_tool.oold_schema_utils.OOLDSchemaIntrospector.classify_property

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_schema_utils.OOLDSchemaIntrospector.classify_property
```

````

````{py:method} is_object_ref(prop_info: panelini.panels.oold_graph_tool.oold_schema_utils.PropertyInfo) -> bool
:canonical: panelini.panels.oold_graph_tool.oold_schema_utils.OOLDSchemaIntrospector.is_object_ref

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_schema_utils.OOLDSchemaIntrospector.is_object_ref
```

````

````{py:method} resolve_ref(ref: str) -> dict | None
:canonical: panelini.panels.oold_graph_tool.oold_schema_utils.OOLDSchemaIntrospector.resolve_ref

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_schema_utils.OOLDSchemaIntrospector.resolve_ref
```

````

````{py:method} is_iri_field(schema: dict, field_name: str) -> bool
:canonical: panelini.panels.oold_graph_tool.oold_schema_utils.OOLDSchemaIntrospector.is_iri_field

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_schema_utils.OOLDSchemaIntrospector.is_iri_field
```

````

````{py:method} field_name_for_predicate(schema: dict, pred_label: str) -> str | None
:canonical: panelini.panels.oold_graph_tool.oold_schema_utils.OOLDSchemaIntrospector.field_name_for_predicate

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_schema_utils.OOLDSchemaIntrospector.field_name_for_predicate
```

````

`````

````{py:function} build_context_from_schema(schema: dict, registry: dict[str, dict], _seen: set[str] | None = None) -> list | dict
:canonical: panelini.panels.oold_graph_tool.oold_schema_utils.build_context_from_schema

```{autodoc2-docstring} panelini.panels.oold_graph_tool.oold_schema_utils.build_context_from_schema
```
````
