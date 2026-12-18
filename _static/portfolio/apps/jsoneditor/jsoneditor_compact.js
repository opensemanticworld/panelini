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
      await micropip.install(['bokeh==3.9.2', 'https://cdn.holoviz.org/panel/1.9.3/dist/wheels/panel-1.9.3-py3-none-any.whl', 'pyodide-http', 'numpy', 'pydantic', '${new URL('../../wheels/panelini-1.5.0-py3-none-any.whl', self.location.href).href}'], constraints=['panel-material-ui<0.17']);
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
    const [docs_json, render_items, root_ids] = await self.pyodide.runPythonAsync(`\nimport asyncio\n\nfrom panel.io.pyodide import init_doc, write_doc\n\ninit_doc()\n\n# portfolio-sig: 58dc0f87f6da41f4\n# AUTO-GENERATED for the Pyodide portfolio - do not edit.\n# panelini is installed by the converter's env bootstrap (a relative-URL wheel whose\n# unused \`\`watchfiles\`\` dependency was stripped so micropip can resolve it).\nimport base64\nimport os\nimport types\nimport panel as pn\nfrom panelini import Panelini\n\n# Force panelini's terminal mirror to its WASM-safe console view for the *build-time*\n# render too (panel convert snapshots on the host, where xterm.js would otherwise be\n# embedded and then throw in the browser before the worker hydrates).\nos.environ.setdefault("PANELINI_TERMINAL_MODE", "console")\n\n# The AI examples import LangChain and talk to a provider. LangChain cannot be\n# installed under Pyodide (langchain-core needs uuid-utils and zstandard, native\n# extensions with no pure-Python wheel), and provider credentials must never ship in a\n# public page. Registering the stand-ins here - before the example source is executed\n# below - makes the example's own \`\`import langchain...\`\` lines resolve to them, so the\n# example file itself stays untouched and still uses the real stack everywhere else.\n# Replies are canned; the pages say so.\nif False:\n    from panelini.ai_testing import install as __pf_install_ai_stub\n\n    __pf_install_ai_stub()\n\npn.extension("tabulator", "jsoneditor", "plotly")\n\n# In WASM, panel.io exposes only \`\`serve\`\` (from panel.io.pyodide); the tornado-backed\n# \`\`panel.io.server\`\` submodule is never imported. Provide a patchable stand-in so the\n# interceptors below - and any inlined \`\`pn.io.server.serve(...)\`\` example calls -\n# resolve instead of raising \`\`AttributeError\`\`.\nif not hasattr(pn.io, "server"):\n    pn.io.server = types.SimpleNamespace(serve=getattr(pn, "serve", None))\n\n__pf_orig = {\n    "pn_serve": getattr(pn, "serve", None),\n    "io_serve": getattr(pn.io.server, "serve", None),\n    "viewable": pn.viewable.Viewable.servable,\n    "panelini": Panelini.servable,\n}\n__pf_captured = []\n\n\nclass __PfStop(Exception):\n    pass\n\n\ndef __pf_rec_self(self, *a, **k):\n    __pf_captured.append(self)\n    raise __PfStop\n\n\ndef __pf_rec_serve(panels, *a, **k):\n    __pf_captured.append(panels)\n    raise __PfStop\n\n\nPanelini.servable = __pf_rec_self\npn.viewable.Viewable.servable = __pf_rec_self\npn.serve = __pf_rec_serve\npn.io.server.serve = __pf_rec_serve\n\n__pf_src = base64.b64decode("IiIiRXhhbXBsZTogY29tcGFjdCBKc29uRWRpdG9yIG5leHQgdG8gdGhlIGRlZmF1bHQgc3R5bGUsIHdpdGggYSB3aWR0aCBzbGlkZXIuIiIiCgppbXBvcnQgcGFuZWwgYXMgcG4KaW1wb3J0IHBhcmFtCgpmcm9tIHBhbmVsaW5pLnBhbmVscy5qc29uZWRpdG9yIGltcG9ydCBKc29uRWRpdG9yCgpwbi5leHRlbnNpb24oKQoKIyBBIHNjaGVtYSB3aXRoIHRoZSBzaGFwZXMgdGhlIGNvbXBhY3Qgc3R5bGUgaGFuZGxlczogcGxhaW4gdmFsdWVzLCBvYmplY3RzIGluIGEgbGlzdCwKIyBhIGxpc3QgYm91bmRlZCBieSBtaW5JdGVtcy9tYXhJdGVtcywgYW5kIGFuIGVtcHR5IGxpc3QuIEFsbCBmdXJ0aGVyIGZlYXR1cmVzIGFyZQojIHNob3duIGluIGpzb25lZGl0b3JfY29tcGFjdF9mZWF0dXJlcy5weSAodGhlICJBbGwgZmVhdHVyZXMiIHNlY3Rpb24gb2YgdGhlIGRvY3MgcGFnZSkuClNDSEVNQSA9IHsKICAgICJ0aXRsZSI6ICJSZWNpcGUiLAogICAgInR5cGUiOiAib2JqZWN0IiwKICAgICJwcm9wZXJ0aWVzIjogewogICAgICAgICJuYW1lIjogeyJ0eXBlIjogInN0cmluZyIsICJ0aXRsZSI6ICJOYW1lIiwgImRlc2NyaXB0aW9uIjogIlJlY2lwZSBuYW1lIn0sCiAgICAgICAgInRhZ3MiOiB7InR5cGUiOiAiYXJyYXkiLCAidGl0bGUiOiAiVGFncyIsICJpdGVtcyI6IHsidHlwZSI6ICJzdHJpbmciLCAidGl0bGUiOiAiVGFnIn19LAogICAgICAgICJzdGVwcyI6IHsKICAgICAgICAgICAgInR5cGUiOiAiYXJyYXkiLAogICAgICAgICAgICAidGl0bGUiOiAiU3RlcHMiLAogICAgICAgICAgICAiaXRlbXMiOiB7CiAgICAgICAgICAgICAgICAidHlwZSI6ICJvYmplY3QiLAogICAgICAgICAgICAgICAgInRpdGxlIjogIlN0ZXAiLAogICAgICAgICAgICAgICAgInByb3BlcnRpZXMiOiB7CiAgICAgICAgICAgICAgICAgICAgInRleHQiOiB7InR5cGUiOiAic3RyaW5nIiwgInRpdGxlIjogIlRleHQifSwKICAgICAgICAgICAgICAgICAgICAibWludXRlcyI6IHsidHlwZSI6ICJpbnRlZ2VyIiwgInRpdGxlIjogIk1pbnV0ZXMifSwKICAgICAgICAgICAgICAgIH0sCiAgICAgICAgICAgIH0sCiAgICAgICAgfSwKICAgICAgICAic2VydmluZ3MiOiB7CiAgICAgICAgICAgICJ0eXBlIjogImFycmF5IiwKICAgICAgICAgICAgInRpdGxlIjogIlNlcnZpbmdzICgxLTMpIiwKICAgICAgICAgICAgIm1pbkl0ZW1zIjogMSwKICAgICAgICAgICAgIm1heEl0ZW1zIjogMywKICAgICAgICAgICAgIml0ZW1zIjogeyJ0eXBlIjogInN0cmluZyIsICJ0aXRsZSI6ICJTZXJ2aW5nIn0sCiAgICAgICAgfSwKICAgICAgICAibm90ZXMiOiB7InR5cGUiOiAiYXJyYXkiLCAidGl0bGUiOiAiTm90ZXMiLCAiaXRlbXMiOiB7InR5cGUiOiAic3RyaW5nIiwgInRpdGxlIjogIk5vdGUifX0sCiAgICB9LAp9CgpJTlNUQU5DRSA9IHsKICAgICJuYW1lIjogIkNha2UiLAogICAgInRhZ3MiOiBbInN3ZWV0IiwgImJha2VkIiwgImVhc3kiXSwKICAgICJzdGVwcyI6IFt7InRleHQiOiAiTWl4IiwgIm1pbnV0ZXMiOiA1fSwgeyJ0ZXh0IjogIkJha2UiLCAibWludXRlcyI6IDQwfV0sCiAgICAic2VydmluZ3MiOiBbIjQgc2xpY2VzIl0sCiAgICAibm90ZXMiOiBbXSwKfQoKY29tcGFjdF9lZGl0b3IgPSBKc29uRWRpdG9yKAogICAgdmFsdWU9ZGljdChJTlNUQU5DRSksCiAgICBvcHRpb25zPXsic2NoZW1hIjogU0NIRU1BLCAic3RhcnR2YWwiOiBkaWN0KElOU1RBTkNFKX0sCiAgICBjb21wYWN0PVRydWUsCiAgICB3aWR0aD00NjAsCiAgICBoZWlnaHQ9NjQwLAopCmRlZmF1bHRfZWRpdG9yID0gSnNvbkVkaXRvcigKICAgIHZhbHVlPWRpY3QoSU5TVEFOQ0UpLAogICAgb3B0aW9ucz17InNjaGVtYSI6IFNDSEVNQSwgInN0YXJ0dmFsIjogZGljdChJTlNUQU5DRSl9LAogICAgd2lkdGg9NDYwLAogICAgaGVpZ2h0PTY0MCwKKQp2YWx1ZV92aWV3ID0gcG4ucGFuZS5KU09OKGNvbXBhY3RfZWRpdG9yLnBhcmFtLnZhbHVlLCBkZXB0aD0tMSwgd2lkdGg9MjgwKQoKd2lkdGhfc2xpZGVyID0gcG4ud2lkZ2V0cy5JbnRTbGlkZXIobGFiZWw9IkVkaXRvciB3aWR0aCAocHgpIiwgc3RhcnQ9MjAwLCBlbmQ9MTAwMCwgc3RlcD0xMCwgdmFsdWU9NDYwLCB3aWR0aD00MDApCgoKZGVmIF9zZXRfd2lkdGgoZXZlbnQ6IHBhcmFtLnBhcmFtZXRlcml6ZWQuRXZlbnQpIC0+IE5vbmU6CiAgICBjb21wYWN0X2VkaXRvci53aWR0aCA9IGV2ZW50Lm5ldwogICAgZGVmYXVsdF9lZGl0b3Iud2lkdGggPSBldmVudC5uZXcKCgp3aWR0aF9zbGlkZXIucGFyYW0ud2F0Y2goX3NldF93aWR0aCwgInZhbHVlIikKCmFwcCA9IHBuLkNvbHVtbigKICAgIHdpZHRoX3NsaWRlciwKICAgIHBuLlJvdygKICAgICAgICBwbi5Db2x1bW4oIiMjIyBDb21wYWN0IiwgY29tcGFjdF9lZGl0b3IpLAogICAgICAgIHBuLkNvbHVtbigiIyMjIERlZmF1bHQiLCBkZWZhdWx0X2VkaXRvciksCiAgICAgICAgcG4uQ29sdW1uKCIjIyMgVmFsdWUgKGNvbXBhY3QgZWRpdG9yKSIsIHZhbHVlX3ZpZXcpLAogICAgKSwKKQoKaWYgcG4uc3RhdGUuc2VydmVkOgogICAgYXBwLnNlcnZhYmxlKCkKCmlmIF9fbmFtZV9fID09ICJfX21haW5fXyI6CiAgICBwbi5zZXJ2ZShhcHApCg==").decode("utf-8")\ntry:\n    exec(compile(__pf_src, "jsoneditor_compact.py", "exec"), globals())\nexcept __PfStop:\n    pass\nexcept Exception:\n    import traceback\n    traceback.print_exc()\n\nPanelini.servable = __pf_orig["panelini"]\npn.viewable.Viewable.servable = __pf_orig["viewable"]\nif __pf_orig["pn_serve"] is not None:\n    pn.serve = __pf_orig["pn_serve"]\nif __pf_orig["io_serve"] is not None:\n    pn.io.server.serve = __pf_orig["io_serve"]\n\n\ndef __pf_flat(items):\n    out = []\n    for it in items:\n        if isinstance(it, dict):\n            out.extend(it.values())\n        elif isinstance(it, (list, tuple)):\n            out.extend(it)\n        else:\n            out.append(it)\n    return out\n\n\ndef __pf_is_view(o):\n    # Anything Panel can render: a Viewable/Viewer, or a duck-typed object exposing\n    # \`\`__panel__\`\` (e.g. a plain class like GraphDetailTool that defines __panel__).\n    return isinstance(o, (Panelini, pn.viewable.Viewable, pn.viewable.Viewer)) or hasattr(o, "__panel__")\n\n\n__pf_view = None\nfor __pf_it in __pf_flat(__pf_captured):\n    if isinstance(__pf_it, Panelini):\n        __pf_view = __pf_it\n        break\nif __pf_view is None:\n    for __pf_it in __pf_flat(__pf_captured):\n        if __pf_is_view(__pf_it):\n            __pf_view = __pf_it\n            break\nif __pf_view is None and __pf_is_view(globals().get("app")):\n    __pf_view = globals().get("app")\n\nif isinstance(__pf_view, Panelini):\n    # Collapse the left sidebar when it is empty so the embedded demo uses the full\n    # iframe width (the toggle button stays, so it can still be opened). Judged on the\n    # left sidebar alone: a demo can fill only the right one and still waste the left.\n    if not __pf_view.sidebar:\n        __pf_view.sidebar_visible = False\n    __pf_orig["panelini"](__pf_view)\nelif __pf_view is not None:\n    # pn.panel() turns Viewables, Viewers, and \`\`__panel__\`\` objects into a servable.\n    pn.panel(__pf_view).servable()\nelse:\n    pn.pane.Markdown("# Could not render this example").servable()\n\n\nawait write_doc()`)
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