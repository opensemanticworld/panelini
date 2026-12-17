# Physics playground

```{image} /_static/media/visnetwork/physics_parameters_feature.png
:alt: a recipe graph next to widgets for every vis-network physics option
:class: docs-media
```

**Source:** [`examples/panels/visnetwork/physics_parameters.py`](https://github.com/opensemanticworld/panelini/blob/main/examples/panels/visnetwork/physics_parameters.py)
**Test:** [`tests/panels/visnetwork/examples/test_physics_parameters.py`](https://github.com/opensemanticworld/panelini/blob/main/tests/panels/visnetwork/examples/test_physics_parameters.py)

An interactive playground for the vis-network physics settings. The graph re-creates the kind of graph the OO-LD graph tool shows (class, entity and literal nodes as ellipses joined by labelled edges), and every physics option - solver, solver parameters, simulation and stabilization settings, edge smoothing - is a Panel widget. Changes are pushed live through `VisNetwork.options`.

Use it to find settings under which a graph comes to rest within a few seconds. The *Options* tab shows the exact dict that is currently applied, so you can copy it into `VisNetwork(options=...)`. The widgets start at the component's own defaults (`barnesHut`, `springLength` 120, `damping` 0.2).

## The code

```python
vis = VisNetwork(nodes=nodes, edges=edges, options={}, height=750, sizing_mode="stretch_width")

def apply_options(*_):
    options = build_options()  # assembled from the widget values
    vis.options = options
    options_view.object = options

for widget in all_widgets:
    widget.param.watch(apply_options, "value")

pn.serve(pn.Row(controls, vis))
```

## Run it live

This example runs entirely in your browser via Pyodide. The first load downloads packages, so give it a few seconds.

```{raw} html
<iframe class="pf-live" src="../../_static/portfolio/apps/visnetwork/physics_parameters.html" title="Physics playground" loading="lazy"></iframe>
<p><a href="../../_static/portfolio/apps/visnetwork/physics_parameters.html" target="_blank" rel="noopener">Open fullscreen</a></p>
```

## See also

- {doc}`../../panels/visnetwork`
- {doc}`rotating_circles`
