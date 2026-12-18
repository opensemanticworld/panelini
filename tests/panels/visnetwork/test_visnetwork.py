"""Test cases for the Panelini visnetwork panel."""

from panelini.panels.visnetwork import VisNetwork


def test_visnetwork_creation():
    """Test that a VisNetwork panel can be created."""
    network = VisNetwork()
    assert isinstance(network, VisNetwork)


def test_visnetwork_with_nodes_and_edges():
    """Test that VisNetwork can be initialized with nodes and edges."""
    nodes = [
        {"id": 1, "label": "Node 1"},
        {"id": 2, "label": "Node 2"},
    ]
    edges = [
        {"from": 1, "to": 2},
    ]
    network = VisNetwork(nodes=nodes, edges=edges)
    assert network.nodes == nodes
    assert network.edges == edges


def test_remove_nodes():
    """remove_nodes drops the nodes from the model and tells the browser about each one."""
    network = VisNetwork(nodes=[{"id": 1}, {"id": 2}, {"id": 3}], edges=[{"from": 1, "to": 2}])
    actions: list[dict] = []
    network.param.watch(lambda event: actions.append(event.new), "_graph_action")

    network.remove_nodes([1, 3])

    assert network.nodes == [{"id": 2}]
    assert [(a["action"], a["payload"]) for a in actions] == [("removeNode", {"id": 1}), ("removeNode", {"id": 3})]


def _network() -> VisNetwork:
    return VisNetwork(
        nodes=[{"id": 1, "label": "A"}, {"id": 2, "label": "B"}, {"id": 3, "label": "C"}],
        edges=[{"id": "e12", "from": 1, "to": 2}, {"from": 2, "to": 3}, {"from": 3, "to": 1}],
    )


def test_batch_update_keeps_python_state_in_sync():
    network = _network()
    actions: list[dict] = []
    network.param.watch(lambda event: actions.append(event.new), "_graph_action")

    network.batch_update([
        {"action": "addNode", "payload": {"id": 4, "label": "D"}},
        {"action": "addEdge", "payload": {"from": 4, "to": 1}},
        {"action": "updateNode", "payload": {"id": 2, "color": "red"}},
        {"action": "updateEdge", "payload": {"from": 2, "to": 3, "label": "knows"}},
        {"action": "removeNode", "payload": 3},
        {"action": "removeEdge", "payload": "e12"},
        {"action": "removeEdge", "payload": {"from": 3, "to": 1}},
    ])

    # The browser gets one atomic batch; Python mirrors the result
    assert [a["action"] for a in actions] == ["batch"]
    assert network.nodes == [{"id": 1, "label": "A"}, {"id": 2, "label": "B", "color": "red"}, {"id": 4, "label": "D"}]
    assert network.edges == [{"from": 2, "to": 3, "label": "knows"}, {"from": 4, "to": 1}]


def test_merge_nodes_redirects_edges_and_drops_self_loops():
    network = _network()

    network.merge_nodes(source_id=3, target_id=1)

    assert [n["id"] for n in network.nodes] == [1, 2]
    assert network.get_node(1) == {"id": 1, "label": "C"}  # source properties win
    # 2->3 becomes 2->1; 3->1 would be a self-loop and is dropped
    assert network.edges == [{"id": "e12", "from": 1, "to": 2}, {"from": 2, "to": 1}]


def test_merge_nodes_can_keep_target_properties():
    network = _network()
    network.merge_nodes(source_id=3, target_id=1, merge_properties=False)
    assert network.get_node(1) == {"id": 1, "label": "A"}


def test_update_node_state_sets_the_border():
    network = VisNetwork(nodes=[{"id": 1, "color": {"background": "#fff"}}, {"id": 2}])

    network.update_node_state([1, 2], "modified")
    assert network.get_node(1) == {
        "id": 1,
        "nodeState": "modified",
        "borderWidth": 3,
        "color": {"background": "#fff", "border": "#ffcc00"},
    }

    network.update_node_state([2], "stored")
    assert network.get_node(2)["color"] == {"border": "#333333"}  # ty: ignore[not-subscriptable]
    assert network.get_node(2)["borderWidth"] == 2  # ty: ignore[not-subscriptable]


def test_edge_lookup_and_update_by_id_or_endpoints():
    network = _network()

    network.update_edge({"id": "e12", "label": "first"})
    network.update_edge({"from": 2, "to": 3, "dashes": True})

    assert network.get_edge(edge_id="e12")["label"] == "first"  # ty: ignore[not-subscriptable]
    assert network.get_edge(from_id=2, to_id=3)["dashes"] is True  # ty: ignore[not-subscriptable]
    assert network.get_edge(from_id=1, to_id=3) is None
    assert network.get_node(99) is None


def test_clear_empties_the_graph():
    network = _network()
    network.clear()
    assert (network.nodes, network.edges) == ([], [])


def test_context_menu_event_reports_the_selection_it_applies_to():
    calls = []
    network = VisNetwork(context_menu_callback=lambda *args: calls.append((*args, list(network.context_menu_targets))))

    network._handle_context_menu_event({"element_type": "node", "element_id": "a", "action_id": "hide"})
    network._handle_context_menu_event({
        "element_type": "node",
        "element_id": "a",
        "element_ids": ["a", "b"],
        "action_id": "hide",
    })

    assert calls == [("node", "a", "hide", ["a"]), ("node", "a", "hide", ["a", "b"])]
