"""The Text tab validates class schemas against the bundled OO-LD meta-schemas."""

import copy
import json

import panel as pn
from playwright.sync_api import Page

from panelini.panels.oold_graph_tool.oold_graph_tool import OOLDGraphDetailTool
from panelini.panels.oold_graph_tool.utils import _META_DIR as META_DIR
from panelini.panels.oold_graph_tool.utils import _OOLD_META_SCHEMA, _OOLD_META_STORE
from panelini.testing import free_port, stop_server, vn_wait, wait_for_port, wait_until
from tests.panels.oold_graph_tool.conftest import CIRCLE_SCHEMA

OOLD_FILES = ("oold-meta-schema.json", "oold-meta-schema-base.json", "oold-ui-meta-schema.json")
CIRCLE: str = str(CIRCLE_SCHEMA["$id"])


def _refs(node):
    """Every $ref in a schema (absolute URIs and fragments alike)."""
    if isinstance(node, dict):
        for key, value in node.items():
            if key == "$ref" and isinstance(value, str):
                yield value
            else:
                yield from _refs(value)
    elif isinstance(node, list):
        for value in node:
            yield from _refs(value)


def test_store_holds_every_oold_file_under_both_uris():
    for name in OOLD_FILES:
        versioned = _OOLD_META_STORE[f"https://oo-ld.org/1.0.1/meta/{name}"]
        assert _OOLD_META_STORE[f"https://oo-ld.org/latest/meta/{name}"] is versioned
    assert _OOLD_META_SCHEMA is _OOLD_META_STORE["https://oo-ld.org/latest/meta/oold-meta-schema.json"]


def test_every_absolute_ref_resolves_in_the_store():
    """Monaco never fetches: whatever a meta-schema refers to has to be in the store."""
    absolute = {ref.split("#")[0] for schema in _OOLD_META_STORE.values() for ref in _refs(schema)}
    absolute = {ref for ref in absolute if ref.startswith("https://")}
    assert absolute, "the meta-schemas refer to each other"
    assert absolute <= set(_OOLD_META_STORE)


def _keys(node):
    if isinstance(node, dict):
        for key, value in node.items():
            yield key
            yield from _keys(value)
    elif isinstance(node, list):
        for value in node:
            yield from _keys(value)


def test_registered_copies_drop_the_dynamic_keywords_monaco_cannot_handle():
    """The files keep them (the OO-LD base restates the recursion statically)."""
    registered = set(_keys(list(_OOLD_META_STORE.values())))
    assert not registered & {"$dynamicRef", "$dynamicAnchor"}
    on_disk = json.loads((META_DIR / "json-schema-2020-12" / "applicator.json").read_text(encoding="utf-8"))
    assert "$dynamicRef" in set(_keys(on_disk))


def test_class_text_tab_gets_the_meta_schema(json_physics):
    tool = json_physics["tool"]
    tool.show_node_details(CIRCLE)
    editor = tool.current_text_editor
    assert editor.json_schema is _OOLD_META_SCHEMA
    assert editor.schema_store is _OOLD_META_STORE
    assert json.loads(editor.value)["$id"] == CIRCLE


def _markers(page: Page) -> list[str]:
    return page.evaluate("() => window.monaco.editor.getModelMarkers({}).map(m => m.message)")


def test_invalid_oold_keyword_is_flagged_and_valid_class_is_clean(page: Page, json_physics):
    tool: OOLDGraphDetailTool = json_physics["tool"]
    port = free_port()
    server = pn.serve(tool, port=port, threaded=True, show=False)  # ty: ignore[invalid-argument-type]
    try:
        wait_for_port(port)
        page.goto(f"http://localhost:{port}")
        vn_wait(page, timeout=20000)
        tool.show_node_details(CIRCLE)
        page.get_by_text("Text", exact=True).first.click()
        page.locator(".view-lines").first.wait_for()

        # A valid class: nothing to report, not even an unresolved reference
        page.wait_for_timeout(2000)
        assert _markers(page) == []

        # x-oold-instance-rdf-type must be an array (OO-LD base meta-schema)
        circle = tool._get_class_for_node_id(CIRCLE)
        assert circle is not None
        invalid = copy.deepcopy(circle)
        invalid["x-oold-instance-rdf-type"] = 5
        tool.current_text_editor.value = json.dumps(invalid, indent=2)
        wait_until(lambda: len(_markers(page)) == 1, timeout=10)

        # A core JSON Schema keyword is checked too (2020-12 meta-schema)
        invalid["x-oold-instance-rdf-type"] = [CIRCLE]
        invalid["type"] = 7
        tool.current_text_editor.value = json.dumps(invalid, indent=2)
        wait_until(lambda: len(_markers(page)) >= 1, timeout=10)
    finally:
        stop_server(server)
