# Rotating circles

```{image} /_static/media/visnetwork/rotating_circles_feature.png
:alt: five fixed nodes on a ring linked to five free nodes
:class: docs-media
```

**Source:** [`examples/panels/visnetwork/rotating_circles.py`](https://github.com/opensemanticworld/panelini/blob/main/examples/panels/visnetwork/rotating_circles.py)
**Test:** [`tests/panels/visnetwork/examples/test_rotating_circles.py`](https://github.com/opensemanticworld/panelini/blob/main/tests/panels/visnetwork/examples/test_rotating_circles.py)

Five nodes are pinned at fixed coordinates equally spaced on a circle, and each is linked to one free node whose position the physics engine works out. The ring closes on itself, so the five fixed nodes form a pentagon with five satellites hanging off it.

A periodic callback continuously recomputes the ring angle from a velocity slider and pushes new positions to `visnetwork_panel.nodes`, so the whole ring spins. Five nodes are pinned to the ring; the remaining five are laid out by the physics engine and get dragged along. Drag the sliders to change the angular velocity and the ring radius.

## The code

```python
import numpy as np

from panelini.panels.visnetwork import VisNetwork

r = 100  # radius of the ring
phi_0 = 0  # base angle

# Angular offsets for the 5 ring nodes, equally spaced
phi_1 = 2 * np.pi / 5
phi_2 = 2 * 2 * np.pi / 5
phi_3 = 3 * 2 * np.pi / 5
phi_4 = 4 * 2 * np.pi / 5

# Nodes 1-5 are fixed on the ring; nodes 6-10 are free
nodes = [
    {"id": 1, "label": "Node 1", "color": "#e04141",
     "x": r * np.cos(phi_0), "y": r * np.sin(phi_0), "fixed": True},
    # ... nodes 2-5 at phi_0 + phi_1 .. phi_4 ...
    {"id": 6, "label": "Node 6", "color": "#e04141"},
    # ... nodes 7-10 ...
]

# A ring of 5 edges, plus one spoke from each ring node to a free node
edges = [
    {"from": 1, "to": 2}, {"from": 2, "to": 3}, {"from": 3, "to": 4},
    {"from": 4, "to": 5}, {"from": 5, "to": 1},
    {"from": 1, "to": 6}, {"from": 2, "to": 7}, {"from": 3, "to": 8},
    {"from": 4, "to": 9}, {"from": 5, "to": 10},
]

def create_app() -> pn.Column:
    """Build the graph and sliders and start the rotation for the current session."""
    visnetwork_panel = VisNetwork(nodes=nodes, edges=edges, sizing_mode="stretch_both")
    vel_slider = pn.widgets.FloatSlider(label="Velocity", start=-20, end=20, value=1)
    radius_slider = pn.widgets.FloatSlider(label="Radius", start=0, end=500, value=r)
    anim = {"phi": phi_0, "t": time.time()}

    def rotate() -> None:
        """Advance the ring by one frame and push the new positions to the graph."""
        now = time.time()
        anim["phi"] += vel_slider.value * (now - anim["t"])
        anim["t"] = now
        ring = [
            {**node, "x": radius_slider.value * np.cos(anim["phi"] + offset),
             "y": radius_slider.value * np.sin(anim["phi"] + offset)}
            for node, offset in zip(nodes[:5], _offsets, strict=True)
        ]
        visnetwork_panel.nodes = ring + nodes[5:]

    def start_rotation() -> None:
        pn.state.add_periodic_callback(rotate, period=50)

    pn.state.onload(start_rotation)
    return pn.Column(visnetwork_panel, vel_slider, radius_slider)


app = create_app()  # `panel serve` and Pyodide run the module inside the session

if pn.state.served:
    app.servable()

if __name__ == "__main__":
    pn.serve(create_app)  # `python rotating_circles.py`: one app per browser session
```

The animation is a periodic callback rather than a blocking `while` loop, so it works under `panel serve` and in the browser alike - a blocking loop would freeze the single-threaded WASM runtime. The callback has to be started inside a session: registered at import time, outside any session and event loop, Panel accepts it but never runs it. That is why `python rotating_circles.py` serves the `create_app` factory, which builds the graph and starts the rotation once per browser session.

## Run it live

This example runs entirely in your browser via Pyodide. The first load downloads packages, so give it a few seconds.

```{raw} html
<iframe class="pf-live" src="../../_static/portfolio/apps/visnetwork/rotating_circles.html" title="Rotating circles" loading="lazy"></iframe>
<p><a href="../../_static/portfolio/apps/visnetwork/rotating_circles.html" target="_blank" rel="noopener">Open fullscreen</a></p>
```

## See also
- {doc}`../../panels/visnetwork`
