# OO-LD Graph Tool

User guide and examples: *Panels → OO-LD Graph Tool* and *Examples → OO-LD Graph* in
the docs. This file collects the motivation and design principles.

## Motivation

* Interact with data + metadata across multiple abstraction levels without losing context
  * without the strict necessity to switch between different tools (e.g. graph editor, schema editor, data editor)
    * Graph tool as most general visualization of relations (Graph > Hierarchical Tree, Table, Form, etc.)
  * with the possibility to easily include specialized, highly specific visualization tools (detail view)
    * x/y plots for tabular data
    * image, video, audio preview for media data
    * JSON editor for semi-dense views ("Zoom-In-View", single object, many properties)
    * Table editor for comparison (many objects, few properties)
    * Data creation helpers (e.g. for device interfaces, to remove annoying manual data handling)

* OO-LD as unified model for data and metadata (and thus also for the graph itself)
  * context definition possible on schema/class level (no enforced re-definition for repeating datasets)
  * JSON for cross-framework compatibility
  * JSON Schema for standardized syntax and validation

## Design Principles

* Left → Right: Abstract → Specific
  * left sidebar (to do):
    * (idea) Multiple graph views (like slides in PowerPoint?)
    * (idea) Query builder (to fetch data to memory)
  * center: (typically) graph view
  * right sidebar: detail view

* Left click: fast, often repeating actions
  * select (to view), drag, pan
  * shortcut actions: increase productivity for power users
    * Ctrl + drag: duplicate selected nodes
    * R + mouse move, rubber mode: hide multiple nodes/edges (or rather right-click + hide?)

* Right click: complex actions
  * open context menu
    * for nodes:
      * explore (expand edges)
      * edit (values, relations)
      * hide
      * delete (from memory, from backend)
    * for edges:
      * delete

* Copying in the graph tool means a deep copy.
  * Object-like properties are copied as well.
  * String-like references still point to the same object.

* Storable, re-loadable, shareable state
  * The graph state should be an OO-LD object itself.

## Wish List

* Entity creation and modification
  * Relations between entities (first implementation working)
  * Updating/editing values ✔️
  * Adding values (as suggested by the schema) ✔️ (double-check for complex values, e.g. arrays, nested objects)
  * Creating entities (from class nodes ✔️)

* Class / schema creation and modification
  * Subclassing within the graph (right click, create subclass) ✔️
