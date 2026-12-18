importScripts("https://cdn.jsdelivr.net/pyodide/v0.29.3/full/pyodide.js");

function sendPatch(patch, buffers, msg_id) {
  self.postMessage({
    type: 'patch',
    patch: patch,
    buffers: buffers
  })
}

async function startApplication() {
  console.log("Loading pyodide...");
  self.postMessage({type: 'status', msg: 'Loading pyodide'})
  self.pyodide = await loadPyodide();
  self.pyodide.globals.set("sendPatch", sendPatch);
  console.log("Loaded pyodide!");
  const data_archives = [];
  for (const archive of data_archives) {
    let zipResponse = await fetch(archive);
    let zipBinary = await zipResponse.arrayBuffer();
    self.postMessage({type: 'status', msg: `Unpacking ${archive}`})
    self.pyodide.unpackArchive(zipBinary, "zip");
  }
  await self.pyodide.loadPackage("micropip");
  self.postMessage({type: 'status', msg: `Installing environment`})
  try {
    await self.pyodide.runPythonAsync(`
      import micropip
      await micropip.install(['bokeh==3.9.2', 'https://cdn.holoviz.org/panel/1.9.3/dist/wheels/panel-1.9.3-py3-none-any.whl', 'pyodide-http', 'numpy', 'pydantic', 'rdflib', 'pyld', 'jsondiff', 'pyyaml', 'requests', 'matplotlib', 'pandas', '${new URL('../../wheels/panelini-1.5.0-py3-none-any.whl', self.location.href).href}'], constraints=['panel-material-ui<0.17']);
      await micropip.install(['oold==0.14.2'], deps=False);
    `);
  } catch(e) {
    console.log(e)
    self.postMessage({
      type: 'status',
      msg: `Error while installing packages`
    });
  }
  console.log("Environment loaded!");
  self.postMessage({type: 'status', msg: 'Executing code'})
  try {
    const [docs_json, render_items, root_ids] = await self.pyodide.runPythonAsync(`\nimport asyncio\n\nfrom panel.io.pyodide import init_doc, write_doc\n\ninit_doc()\n\n# portfolio-sig: 9a29aab610a8f4fc\n# AUTO-GENERATED for the Pyodide portfolio - do not edit.\n# panelini is installed by the converter's env bootstrap (a relative-URL wheel whose\n# unused \`\`watchfiles\`\` dependency was stripped so micropip can resolve it).\nimport base64\nimport os\nimport types\nimport panel as pn\nfrom panelini import Panelini\n\n# Force panelini's terminal mirror to its WASM-safe console view for the *build-time*\n# render too (panel convert snapshots on the host, where xterm.js would otherwise be\n# embedded and then throw in the browser before the worker hydrates).\nos.environ.setdefault("PANELINI_TERMINAL_MODE", "console")\n\n# The AI examples import LangChain and talk to a provider. LangChain cannot be\n# installed under Pyodide (langchain-core needs uuid-utils and zstandard, native\n# extensions with no pure-Python wheel), and provider credentials must never ship in a\n# public page. Registering the stand-ins here - before the example source is executed\n# below - makes the example's own \`\`import langchain...\`\` lines resolve to them, so the\n# example file itself stays untouched and still uses the real stack everywhere else.\n# Replies are canned; the pages say so.\nif False:\n    from panelini.ai_testing import install as __pf_install_ai_stub\n\n    __pf_install_ai_stub()\n\npn.extension("tabulator", "jsoneditor", "plotly")\n\n# In WASM, panel.io exposes only \`\`serve\`\` (from panel.io.pyodide); the tornado-backed\n# \`\`panel.io.server\`\` submodule is never imported. Provide a patchable stand-in so the\n# interceptors below - and any inlined \`\`pn.io.server.serve(...)\`\` example calls -\n# resolve instead of raising \`\`AttributeError\`\`.\nif not hasattr(pn.io, "server"):\n    pn.io.server = types.SimpleNamespace(serve=getattr(pn, "serve", None))\n\n__pf_orig = {\n    "pn_serve": getattr(pn, "serve", None),\n    "io_serve": getattr(pn.io.server, "serve", None),\n    "viewable": pn.viewable.Viewable.servable,\n    "panelini": Panelini.servable,\n}\n__pf_captured = []\n\n\nclass __PfStop(Exception):\n    pass\n\n\ndef __pf_rec_self(self, *a, **k):\n    __pf_captured.append(self)\n    raise __PfStop\n\n\ndef __pf_rec_serve(panels, *a, **k):\n    __pf_captured.append(panels)\n    raise __PfStop\n\n\nPanelini.servable = __pf_rec_self\npn.viewable.Viewable.servable = __pf_rec_self\npn.serve = __pf_rec_serve\npn.io.server.serve = __pf_rec_serve\n\n__pf_src = base64.b64decode("aW1wb3J0IHV1aWQKZnJvbSB0eXBpbmcgaW1wb3J0IE9wdGlvbmFsCgppbXBvcnQgcGFuZWwgYXMgcG4KZnJvbSBvb2xkLm1vZGVsIGltcG9ydCBMaW5rZWRCYXNlTW9kZWwgICMgbm9xYTogRjQwMSAocmUtZXhwb3J0ZWQgZm9yIGNsYXJpdHkpCmZyb20gcHlkYW50aWMgaW1wb3J0IENvbmZpZ0RpY3QsIEZpZWxkCgpmcm9tIHBhbmVsaW5pLnBhbmVscy5vb2xkX2dyYXBoX3Rvb2wub29sZF9ncmFwaF90b29sIGltcG9ydCAoCiAgICBFbnRpdHksCiAgICBFeHBhbnNpb25TdGVwLAogICAgT09MREdyYXBoQ29uZmlnLAogICAgT09MREdyYXBoRGV0YWlsVG9vbCwKICAgIFNpbmdsZU5vZGVFeHBhbnNpb25Qb2xpY3ksCikKCnBuLmV4dGVuc2lvbigidGFidWxhdG9yIikKcG4uZXh0ZW5zaW9uKCJqc29uZWRpdG9yIikKCgpjbGFzcyBJbmdyZWRpZW50Q29udGVudChFbnRpdHkpOgogICAgIiIiQSBzaW1wbGUgSW5ncmVkaWVudCBzY2hlbWEuIiIiCgogICAgbW9kZWxfY29uZmlnID0gQ29uZmlnRGljdCgKICAgICAgICBqc29uX3NjaGVtYV9leHRyYT17CiAgICAgICAgICAgICJAY29udGV4dCI6IFsKICAgICAgICAgICAgICAgICJodHRwczovL2V4YW1wbGUuY29tLzE5NzY5NTBlLTY4YmQtNDNhMC1hZjgwLWMwZjlhMjI5MzA0NSIsCiAgICAgICAgICAgICAgICB7InBsYW5uZWRfbWFzc19ncmFtcyI6ICJleDpIYXNQbGFubmVkTWFzcyJ9LAogICAgICAgICAgICAgICAgeyJhY3R1YWxfbWFzc19ncmFtcyI6ICJleDpIYXNBY3R1YWxNYXNzIn0sCiAgICAgICAgICAgIF0sCiAgICAgICAgICAgICJpcmkiOiAiaHR0cHM6Ly9leGFtcGxlLmNvbS9JbmdyZWRpZW50Q29udGVudCIsCiAgICAgICAgICAgICJkZWZhdWx0UHJvcGVydGllcyI6IFsicGxhbm5lZF9tYXNzX2dyYW1zIiwgImFjdHVhbF9tYXNzX2dyYW1zIl0sCiAgICAgICAgfQogICAgKQogICAgcGxhbm5lZF9tYXNzX2dyYW1zOiBPcHRpb25hbFtmbG9hdF0gPSBGaWVsZChkZWZhdWx0PU5vbmUsIGRlc2NyaXB0aW9uPSJUaGUgcGxhbm5lZCBtYXNzIG9mIHRoZSBpbmdyZWRpZW50IGluIGdyYW1zIikKICAgIGFjdHVhbF9tYXNzX2dyYW1zOiBPcHRpb25hbFtmbG9hdF0gPSBGaWVsZChkZWZhdWx0PU5vbmUsIGRlc2NyaXB0aW9uPSJUaGUgYWN0dWFsIG1hc3Mgb2YgdGhlIGluZ3JlZGllbnQgaW4gZ3JhbXMiKQogICAgdHlwZTogT3B0aW9uYWxbc3RyXSA9ICJodHRwczovL2V4YW1wbGUuY29tL0luZ3JlZGllbnRDb250ZW50IgoKCmNsYXNzIENvb2tpbmdQcm9jZXNzRG9jdW1lbnRhdGlvbihFbnRpdHkpOgogICAgIiIiQSBzaW1wbGUgSG9iYnkgc2NoZW1hLiIiIgoKICAgIG1vZGVsX2NvbmZpZyA9IENvbmZpZ0RpY3QoCiAgICAgICAganNvbl9zY2hlbWFfZXh0cmE9ewogICAgICAgICAgICAiQGNvbnRleHQiOiBbCiAgICAgICAgICAgICAgICAiaHR0cHM6Ly9leGFtcGxlLmNvbS8xOTc2OTUwZS02OGJkLTQzYTAtYWY4MC1jMGY5YTIyOTMwNDUiLAogICAgICAgICAgICAgICAgeyJpbmdyZWRpZW50cyI6IHsiQGlkIjogImV4Okhhc0luZ3JlZGllbnQifX0sCiAgICAgICAgICAgIF0sCiAgICAgICAgICAgICJpcmkiOiAiaHR0cHM6Ly9leGFtcGxlLmNvbS9SZWNpcHkiLAogICAgICAgICAgICAiZGVmYXVsdFByb3BlcnRpZXMiOiBbInR5cGUiLCAibmFtZSJdLAogICAgICAgIH0KICAgICkKICAgIGluZ3JlZGllbnRzOiBsaXN0W0luZ3JlZGllbnRDb250ZW50XSA9IEZpZWxkKGRlZmF1bHQ9W10sIGRlc2NyaXB0aW9uPSJUaGUgaW5ncmVkaWVudHMgbGlzdCIpCiAgICB0eXBlOiBPcHRpb25hbFtzdHJdID0gImh0dHBzOi8vZXhhbXBsZS5jb20vUmVjaXB5IgoKCm15X2Nha2VfZG9jID0gQ29va2luZ1Byb2Nlc3NEb2N1bWVudGF0aW9uKAogICAgdXVpZD1zdHIodXVpZC51dWlkNCgpKSwKICAgIG5hbWU9Ik15IGNha2UgcmVjaXBlIiwKICAgIGluZ3JlZGllbnRzPVsKICAgICAgICBJbmdyZWRpZW50Q29udGVudChuYW1lPSJzdWdhciIsIHBsYW5uZWRfbWFzc19ncmFtcz01MCwgdXVpZD1zdHIodXVpZC51dWlkNCgpKSksCiAgICAgICAgSW5ncmVkaWVudENvbnRlbnQobmFtZT0iZmxvdXIiLCBwbGFubmVkX21hc3NfZ3JhbXM9MjAwLCB1dWlkPXN0cih1dWlkLnV1aWQ0KCkpKSwKICAgICAgICBJbmdyZWRpZW50Q29udGVudChuYW1lPSJudXRzIiwgcGxhbm5lZF9tYXNzX2dyYW1zPTEwMCwgdXVpZD1zdHIodXVpZC51dWlkNCgpKSksCiAgICBdLAopCgplbnRpdHlfbGlzdCA9IFtteV9jYWtlX2RvY10KZW50aXR5X3R5cGVzID0gW0VudGl0eSwgQ29va2luZ1Byb2Nlc3NEb2N1bWVudGF0aW9uLCBJbmdyZWRpZW50Q29udGVudF0KCmNvbmZpZyA9IE9PTERHcmFwaENvbmZpZygKICAgIHV1aWQ9c3RyKHV1aWQudXVpZDQoKSksCiAgICBuYW1lPSJQaHlzaWNzIE9udG9sb2d5IiwKICAgIGVudGl0eV9saXN0PWVudGl0eV9saXN0LAogICAgZW50aXR5X3R5cGVzPWVudGl0eV90eXBlcywKICAgIGV4cGFuc2lvbl9wb2xpY3k9U2luZ2xlTm9kZUV4cGFuc2lvblBvbGljeSgKICAgICAgICB1dWlkPXN0cih1dWlkLnV1aWQ0KCkpLAogICAgICAgIG5hbWU9IlJlY2lweSBwb2xpY3kiLAogICAgICAgIHJvb3Rfbm9kZT1FbnRpdHksCiAgICAgICAgZXhwYW5zaW9uX3N0ZXBzPVsKICAgICAgICAgICAgRXhwYW5zaW9uU3RlcCgKICAgICAgICAgICAgICAgIHV1aWQ9c3RyKHV1aWQudXVpZDQoKSksIG5hbWU9InN0ZXAxIiwgcmVsYXRpb25zPVsiLUhhc1NjaGVtYVR5cGUiLCAiLUV4dGVuZHNTY2hlbWEiXSwgaXRlcl9saW1pdD0xMAogICAgICAgICAgICApCiAgICAgICAgXSwKICAgICksCikKZ3JhcGhfZGV0YWlsX3BhbmVsID0gT09MREdyYXBoRGV0YWlsVG9vbChjb25maWc9Y29uZmlnKQoKaWYgX19uYW1lX18gPT0gIl9fbWFpbl9fIjoKICAgIHBuLnNlcnZlKGdyYXBoX2RldGFpbF9wYW5lbCwgdGhyZWFkZWQ9VHJ1ZSkgICMgdHk6IGlnbm9yZVtpbnZhbGlkLWFyZ3VtZW50LXR5cGVdCg==").decode("utf-8")\ntry:\n    exec(compile(__pf_src, "recipy.py", "exec"), globals())\nexcept __PfStop:\n    pass\nexcept Exception:\n    import traceback\n    traceback.print_exc()\n\nPanelini.servable = __pf_orig["panelini"]\npn.viewable.Viewable.servable = __pf_orig["viewable"]\nif __pf_orig["pn_serve"] is not None:\n    pn.serve = __pf_orig["pn_serve"]\nif __pf_orig["io_serve"] is not None:\n    pn.io.server.serve = __pf_orig["io_serve"]\n\n\ndef __pf_flat(items):\n    out = []\n    for it in items:\n        if isinstance(it, dict):\n            out.extend(it.values())\n        elif isinstance(it, (list, tuple)):\n            out.extend(it)\n        else:\n            out.append(it)\n    return out\n\n\ndef __pf_is_view(o):\n    # Anything Panel can render: a Viewable/Viewer, or a duck-typed object exposing\n    # \`\`__panel__\`\` (e.g. a plain class like GraphDetailTool that defines __panel__).\n    return isinstance(o, (Panelini, pn.viewable.Viewable, pn.viewable.Viewer)) or hasattr(o, "__panel__")\n\n\n__pf_view = None\nfor __pf_it in __pf_flat(__pf_captured):\n    if isinstance(__pf_it, Panelini):\n        __pf_view = __pf_it\n        break\nif __pf_view is None:\n    for __pf_it in __pf_flat(__pf_captured):\n        if __pf_is_view(__pf_it):\n            __pf_view = __pf_it\n            break\nif __pf_view is None and __pf_is_view(globals().get("app")):\n    __pf_view = globals().get("app")\n\nif isinstance(__pf_view, Panelini):\n    # Collapse the left sidebar when it is empty so the embedded demo uses the full\n    # iframe width (the toggle button stays, so it can still be opened). Judged on the\n    # left sidebar alone: a demo can fill only the right one and still waste the left.\n    if not __pf_view.sidebar:\n        __pf_view.sidebar_visible = False\n    __pf_orig["panelini"](__pf_view)\nelif __pf_view is not None:\n    # pn.panel() turns Viewables, Viewers, and \`\`__panel__\`\` objects into a servable.\n    pn.panel(__pf_view).servable()\nelse:\n    pn.pane.Markdown("# Could not render this example").servable()\n\n\nawait write_doc()`)
    self.postMessage({
      type: 'render',
      docs_json: docs_json,
      render_items: render_items,
      root_ids: root_ids
    })
  } catch(e) {
    const traceback = `${e}`
    const tblines = traceback.split('\n')
    self.postMessage({
      type: 'status',
      msg: tblines[tblines.length-2]
    });
    throw e
  }
}

self.onmessage = async (event) => {
  const msg = event.data
  if (msg.type === 'rendered') {
    self.pyodide.runPythonAsync(`
    from panel.io.state import state
    from panel.io.pyodide import _link_docs_worker

    _link_docs_worker(state.curdoc, sendPatch, setter='js')
    `)
  } else if (msg.type === 'patch') {
    self.pyodide.globals.set('patch', msg.patch)
    self.pyodide.runPythonAsync(`
    from panel.io.pyodide import _convert_json_patch
    state.curdoc.apply_json_patch(_convert_json_patch(patch), setter='js')
    `)
    self.postMessage({type: 'idle'})
  } else if (msg.type === 'location') {
    self.pyodide.globals.set('location', msg.location)
    self.pyodide.runPythonAsync(`
    import json
    from panel.io.state import state
    from panel.util import edit_readonly
    if state.location:
        loc_data = json.loads(location)
        with edit_readonly(state.location):
            state.location.param.update({
                k: v for k, v in loc_data.items() if k in state.location.param
            })
    `)
  }
}

startApplication()