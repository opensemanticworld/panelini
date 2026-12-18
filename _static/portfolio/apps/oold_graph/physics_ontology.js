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
    const [docs_json, render_items, root_ids] = await self.pyodide.runPythonAsync(`\nimport asyncio\n\nfrom panel.io.pyodide import init_doc, write_doc\n\ninit_doc()\n\n# portfolio-sig: 77aad61ac8f47cf6\n# AUTO-GENERATED for the Pyodide portfolio - do not edit.\n# panelini is installed by the converter's env bootstrap (a relative-URL wheel whose\n# unused \`\`watchfiles\`\` dependency was stripped so micropip can resolve it).\nimport base64\nimport os\nimport types\nimport panel as pn\nfrom panelini import Panelini\n\n# Force panelini's terminal mirror to its WASM-safe console view for the *build-time*\n# render too (panel convert snapshots on the host, where xterm.js would otherwise be\n# embedded and then throw in the browser before the worker hydrates).\nos.environ.setdefault("PANELINI_TERMINAL_MODE", "console")\n\n# The AI examples import LangChain and talk to a provider. LangChain cannot be\n# installed under Pyodide (langchain-core needs uuid-utils and zstandard, native\n# extensions with no pure-Python wheel), and provider credentials must never ship in a\n# public page. Registering the stand-ins here - before the example source is executed\n# below - makes the example's own \`\`import langchain...\`\` lines resolve to them, so the\n# example file itself stays untouched and still uses the real stack everywhere else.\n# Replies are canned; the pages say so.\nif False:\n    from panelini.ai_testing import install as __pf_install_ai_stub\n\n    __pf_install_ai_stub()\n\npn.extension("tabulator", "jsoneditor", "plotly")\n\n# In WASM, panel.io exposes only \`\`serve\`\` (from panel.io.pyodide); the tornado-backed\n# \`\`panel.io.server\`\` submodule is never imported. Provide a patchable stand-in so the\n# interceptors below - and any inlined \`\`pn.io.server.serve(...)\`\` example calls -\n# resolve instead of raising \`\`AttributeError\`\`.\nif not hasattr(pn.io, "server"):\n    pn.io.server = types.SimpleNamespace(serve=getattr(pn, "serve", None))\n\n__pf_orig = {\n    "pn_serve": getattr(pn, "serve", None),\n    "io_serve": getattr(pn.io.server, "serve", None),\n    "viewable": pn.viewable.Viewable.servable,\n    "panelini": Panelini.servable,\n}\n__pf_captured = []\n\n\nclass __PfStop(Exception):\n    pass\n\n\ndef __pf_rec_self(self, *a, **k):\n    __pf_captured.append(self)\n    raise __PfStop\n\n\ndef __pf_rec_serve(panels, *a, **k):\n    __pf_captured.append(panels)\n    raise __PfStop\n\n\nPanelini.servable = __pf_rec_self\npn.viewable.Viewable.servable = __pf_rec_self\npn.serve = __pf_rec_serve\npn.io.server.serve = __pf_rec_serve\n\n__pf_src = base64.b64decode("IiIiUGh5c2ljcyAvIEdlb21ldHJ5IG9udG9sb2d5IGV4YW1wbGUgZm9yIE9PTERHcmFwaERldGFpbFRvb2wuCgpQb3J0cyB0aGUgR2VvbWV0cnkgKyBQaHlzaWNzIGNsYXNzIGhpZXJhcmNoeSBmcm9tCmV4YW1wbGVzL3BhbmVscy92aXNuZXR3b3JrL3B5dGhvbl9jbGFzc192aXN1YWxpemF0aW9uLnB5LCBidXQgdXNlcwpMaW5rZWRCYXNlTW9kZWwgKEVudGl0eSkgYXMgdGhlIGJhc2Ugc28gdGhhdCBPT0xER3JhcGhEZXRhaWxUb29sIGNhbgpyZW5kZXIgYm90aCB0aGUgKmluc3RhbmNlKiBncmFwaCAodmlhIEpTT04tTEQg4oaSIFJERikgYW5kIHRoZSBuZXcKKmNsYXNzLWhpZXJhcmNoeSogb3ZlcmxheSAoSXNBIC8gZGVmaW5lc1Byb3BlcnR5IC8gSGFzVHlwZSkuCgpDbGFzc2VzCi0tLS0tLS0KR2VvbWV0cnkKICDilJzilIDilIAgQ2lyY2xlCiAg4pSU4pSA4pSAIFJlY3RhbmdsZQpQaHlzaWNhbE9iamVjdCAgICAgKGhhcyBhIHNoYXBlOiBHZW9tZXRyeSkKTW9tZW50T2ZJbmVydGlhClBhcmFsbGVsQXhpc1RoZW9yZW0KCkluc3RhbmNlcwotLS0tLS0tLS0KdW5pdF9jaXJjbGUgICAgLSBDaXJjbGUgd2l0aCByPTAuMwp1bml0X3JlY3QgICAgICAtIFJlY3RhbmdsZSAxeDEKYV9jaXJjbGUgICAgICAgICAgIC0gUGh5c2ljYWxPYmplY3Qgd3JhcHBpbmcgYSBDaXJjbGUgc2hhcGUKYmxvY2sgICAgICAgICAgLSBQaHlzaWNhbE9iamVjdCB3cmFwcGluZyBhIFJlY3RhbmdsZSBzaGFwZQpkaXNrX2luZXJ0aWEgICAtIE1vbWVudE9mSW5lcnRpYSBmb3IgdGhlIGFfY2lyY2xlCmJsb2NrX3BhdCAgICAgIC0gUGFyYWxsZWxBeGlzVGhlb3JlbSBmb3IgdGhlIGJsb2NrCiIiIgoKaW1wb3J0IHV1aWQKCmltcG9ydCBwYW5lbCBhcyBwbgpmcm9tIHB5ZGFudGljIGltcG9ydCBDb25maWdEaWN0LCBGaWVsZAoKZnJvbSBwYW5lbGluaS5wYW5lbHMub29sZF9ncmFwaF90b29sLm9vbGRfZ3JhcGhfdG9vbCBpbXBvcnQgKAogICAgRW50aXR5LAogICAgRXhwYW5zaW9uU3RlcCwKICAgIE9PTERHcmFwaENvbmZpZywKICAgIE9PTERHcmFwaERldGFpbFRvb2wsCiAgICBTaW5nbGVOb2RlRXhwYW5zaW9uUG9saWN5LAopCgpwbi5leHRlbnNpb24oInRhYnVsYXRvciIpCnBuLmV4dGVuc2lvbigianNvbmVkaXRvciIpCgoKIyDilIDilIAgU2NoZW1hIGRlZmluaXRpb25zIOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgAoKCmNsYXNzIEdlb21ldHJ5KEVudGl0eSk6CiAgICAiIiJCYXNlIGNsYXNzIGZvciBnZW9tZXRyaWMgc2hhcGVzLiIiIgoKICAgIG1vZGVsX2NvbmZpZyA9IENvbmZpZ0RpY3QoCiAgICAgICAganNvbl9zY2hlbWFfZXh0cmE9ewogICAgICAgICAgICAiQGNvbnRleHQiOiBbCiAgICAgICAgICAgICAgICAiaHR0cHM6Ly9leGFtcGxlLmNvbS8xOTc2OTUwZS02OGJkLTQzYTAtYWY4MC1jMGY5YTIyOTMwNDUiLAogICAgICAgICAgICAgICAgewogICAgICAgICAgICAgICAgICAgICJkaW1lbnNpb25zIjogeyJAaWQiOiAiZXg6aGFzRGltZW5zaW9ucyJ9LAogICAgICAgICAgICAgICAgfSwKICAgICAgICAgICAgXSwKICAgICAgICAgICAgImlyaSI6ICJodHRwczovL2V4YW1wbGUuY29tL2dlb21ldHJ5IiwKICAgICAgICAgICAgImRlZmF1bHRQcm9wZXJ0aWVzIjogWyJ0eXBlIiwgIm5hbWUiLCAiZGltZW5zaW9ucyJdLAogICAgICAgIH0KICAgICkKICAgIHR5cGU6IHN0ciA9ICJodHRwczovL2V4YW1wbGUuY29tL2dlb21ldHJ5IgogICAgZGltZW5zaW9uczogaW50ID0gRmllbGQoZGVmYXVsdD0yLCBkZXNjcmlwdGlvbj0iTnVtYmVyIG9mIHNwYXRpYWwgZGltZW5zaW9ucyIpCgoKY2xhc3MgQ2lyY2xlKEdlb21ldHJ5KToKICAgICIiIkEgY2lyY2xlIGRlZmluZWQgYnkgaXRzIHJhZGl1cy4iIiIKCiAgICBtb2RlbF9jb25maWcgPSBDb25maWdEaWN0KAogICAgICAgIGpzb25fc2NoZW1hX2V4dHJhPXsKICAgICAgICAgICAgIkBjb250ZXh0IjogWwogICAgICAgICAgICAgICAgImh0dHBzOi8vZXhhbXBsZS5jb20vMTk3Njk1MGUtNjhiZC00M2EwLWFmODAtYzBmOWEyMjkzMDQ1IiwKICAgICAgICAgICAgICAgIHsKICAgICAgICAgICAgICAgICAgICAiZGltZW5zaW9ucyI6IHsiQGlkIjogImV4Omhhc0RpbWVuc2lvbnMifSwKICAgICAgICAgICAgICAgICAgICAicmFkaXVzIjogeyJAaWQiOiAiZXg6aGFzUmFkaXVzIn0sCiAgICAgICAgICAgICAgICB9LAogICAgICAgICAgICBdLAogICAgICAgICAgICAiaXJpIjogImh0dHBzOi8vZXhhbXBsZS5jb20vY2lyY2xlIiwKICAgICAgICAgICAgImRlZmF1bHRQcm9wZXJ0aWVzIjogWyJ0eXBlIiwgIm5hbWUiLCAicmFkaXVzIl0sCiAgICAgICAgfQogICAgKQogICAgdHlwZTogc3RyID0gImh0dHBzOi8vZXhhbXBsZS5jb20vY2lyY2xlIgogICAgcmFkaXVzOiBmbG9hdCA9IEZpZWxkKGRlZmF1bHQ9MS4wLCBkZXNjcmlwdGlvbj0iUmFkaXVzIGluIG1ldHJlcyIsIGdlPTApCgoKY2xhc3MgUmVjdGFuZ2xlKEdlb21ldHJ5KToKICAgICIiIkEgcmVjdGFuZ2xlIGRlZmluZWQgYnkgd2lkdGggYW5kIGhlaWdodC4iIiIKCiAgICBtb2RlbF9jb25maWcgPSBDb25maWdEaWN0KAogICAgICAgIGpzb25fc2NoZW1hX2V4dHJhPXsKICAgICAgICAgICAgIkBjb250ZXh0IjogWwogICAgICAgICAgICAgICAgImh0dHBzOi8vZXhhbXBsZS5jb20vMTk3Njk1MGUtNjhiZC00M2EwLWFmODAtYzBmOWEyMjkzMDQ1IiwKICAgICAgICAgICAgICAgIHsKICAgICAgICAgICAgICAgICAgICAiZGltZW5zaW9ucyI6IHsiQGlkIjogImV4Omhhc0RpbWVuc2lvbnMifSwKICAgICAgICAgICAgICAgICAgICAid2lkdGgiOiB7IkBpZCI6ICJleDpoYXNXaWR0aCJ9LAogICAgICAgICAgICAgICAgICAgICJoZWlnaHQiOiB7IkBpZCI6ICJleDpoYXNIZWlnaHQifSwKICAgICAgICAgICAgICAgIH0sCiAgICAgICAgICAgIF0sCiAgICAgICAgICAgICJpcmkiOiAiaHR0cHM6Ly9leGFtcGxlLmNvbS9yZWN0YW5nbGUiLAogICAgICAgICAgICAiZGVmYXVsdFByb3BlcnRpZXMiOiBbInR5cGUiLCAibmFtZSIsICJ3aWR0aCIsICJoZWlnaHQiXSwKICAgICAgICB9CiAgICApCiAgICB0eXBlOiBzdHIgPSAiaHR0cHM6Ly9leGFtcGxlLmNvbS9yZWN0YW5nbGUiCiAgICB3aWR0aDogZmxvYXQgPSBGaWVsZChkZWZhdWx0PTEuMCwgZGVzY3JpcHRpb249IldpZHRoIGluIG1ldHJlcyIsIGdlPTApCiAgICBoZWlnaHQ6IGZsb2F0ID0gRmllbGQoZGVmYXVsdD0xLjAsIGRlc2NyaXB0aW9uPSJIZWlnaHQgaW4gbWV0cmVzIiwgZ2U9MCkKCgpjbGFzcyBQaHlzaWNhbE9iamVjdChFbnRpdHkpOgogICAgIiIiQSBwaHlzaWNhbCBvYmplY3Qgd2l0aCBtYXNzLiIiIgoKICAgIG1vZGVsX2NvbmZpZyA9IENvbmZpZ0RpY3QoCiAgICAgICAganNvbl9zY2hlbWFfZXh0cmE9ewogICAgICAgICAgICAiQGNvbnRleHQiOiBbCiAgICAgICAgICAgICAgICAiaHR0cHM6Ly9leGFtcGxlLmNvbS8xOTc2OTUwZS02OGJkLTQzYTAtYWY4MC1jMGY5YTIyOTMwNDUiLAogICAgICAgICAgICAgICAgewogICAgICAgICAgICAgICAgICAgICJtYXNzIjogeyJAaWQiOiAiZXg6aGFzTWFzcyJ9LAogICAgICAgICAgICAgICAgfSwKICAgICAgICAgICAgXSwKICAgICAgICAgICAgImlyaSI6ICJodHRwczovL2V4YW1wbGUuY29tL3BoeXNpY2FsX29iamVjdCIsCiAgICAgICAgICAgICJkZWZhdWx0UHJvcGVydGllcyI6IFsidHlwZSIsICJuYW1lIiwgIm1hc3MiXSwKICAgICAgICB9CiAgICApCiAgICB0eXBlOiBzdHIgPSAiaHR0cHM6Ly9leGFtcGxlLmNvbS9waHlzaWNhbF9vYmplY3QiCiAgICBtYXNzOiBmbG9hdCA9IEZpZWxkKGRlZmF1bHQ9MS4wLCBkZXNjcmlwdGlvbj0iTWFzcyBpbiBraWxvZ3JhbXMiLCBnZT0wKQoKCmNsYXNzIE1vbWVudE9mSW5lcnRpYShFbnRpdHkpOgogICAgIiIiUm90YXRpb25hbCBpbmVydGlhIG9mIGEgcmlnaWQgYm9keSBhYm91dCBhIGdpdmVuIGF4aXMuIiIiCgogICAgbW9kZWxfY29uZmlnID0gQ29uZmlnRGljdCgKICAgICAgICBqc29uX3NjaGVtYV9leHRyYT17CiAgICAgICAgICAgICJAY29udGV4dCI6IFsKICAgICAgICAgICAgICAgICJodHRwczovL2V4YW1wbGUuY29tLzE5NzY5NTBlLTY4YmQtNDNhMC1hZjgwLWMwZjlhMjI5MzA0NSIsCiAgICAgICAgICAgICAgICB7CiAgICAgICAgICAgICAgICAgICAgImZvcm11bGEiOiB7IkBpZCI6ICJleDpoYXNGb3JtdWxhIn0sCiAgICAgICAgICAgICAgICAgICAgImdlb21ldHJ5IjogeyJAaWQiOiAiZXg6cmVmZXJzVG9HZW9tZXRyeSIsICJAdHlwZSI6ICJAaWQifSwKICAgICAgICAgICAgICAgIH0sCiAgICAgICAgICAgIF0sCiAgICAgICAgICAgICJpcmkiOiAiaHR0cHM6Ly9leGFtcGxlLmNvbS9tb21lbnRfb2ZfaW5lcnRpYSIsCiAgICAgICAgICAgICJkZWZhdWx0UHJvcGVydGllcyI6IFsidHlwZSIsICJuYW1lIiwgImZvcm11bGEiLCAiZ2VvbWV0cnkiXSwKICAgICAgICB9CiAgICApCiAgICB0eXBlOiBzdHIgPSAiaHR0cHM6Ly9leGFtcGxlLmNvbS9tb21lbnRfb2ZfaW5lcnRpYSIKICAgIGZvcm11bGE6IHN0ciA9IEZpZWxkKGRlZmF1bHQ9IiIsIGRlc2NyaXB0aW9uPSJNYXRoZW1hdGljYWwgZm9ybXVsYSwgZS5nLiBJID0gbSpyXjIvMiIpCiAgICBnZW9tZXRyeTogc3RyID0gRmllbGQoZGVmYXVsdD0iIiwgZGVzY3JpcHRpb249Ik5hbWUgb2YgdGhlIHBoeXNpY2FsIG9iamVjdCIpCgoKY2xhc3MgUGFyYWxsZWxBeGlzVGhlb3JlbShFbnRpdHkpOgogICAgIiIiU3RlaW5lcidzIHRoZW9yZW06IEkgPSBJX2NtICsgbSpkXjIuIiIiCgogICAgbW9kZWxfY29uZmlnID0gQ29uZmlnRGljdCgKICAgICAgICBqc29uX3NjaGVtYV9leHRyYT17CiAgICAgICAgICAgICJAY29udGV4dCI6IFsKICAgICAgICAgICAgICAgICJodHRwczovL2V4YW1wbGUuY29tLzE5NzY5NTBlLTY4YmQtNDNhMC1hZjgwLWMwZjlhMjI5MzA0NSIsCiAgICAgICAgICAgICAgICB7CiAgICAgICAgICAgICAgICAgICAgImdlb21ldHJ5IjogeyJAaWQiOiAiZXg6cmVmZXJzVG9PYmplY3QifSwKICAgICAgICAgICAgICAgICAgICAiZGlzdGFuY2UiOiB7IkBpZCI6ICJleDpoYXNEaXN0YW5jZSJ9LAogICAgICAgICAgICAgICAgfSwKICAgICAgICAgICAgXSwKICAgICAgICAgICAgImlyaSI6ICJodHRwczovL2V4YW1wbGUuY29tL3BhcmFsbGVsX2F4aXNfdGhlb3JlbSIsCiAgICAgICAgICAgICJkZWZhdWx0UHJvcGVydGllcyI6IFsidHlwZSIsICJuYW1lIiwgImdlb21ldHJ5IiwgImRpc3RhbmNlIl0sCiAgICAgICAgfQogICAgKQogICAgdHlwZTogc3RyID0gImh0dHBzOi8vZXhhbXBsZS5jb20vcGFyYWxsZWxfYXhpc190aGVvcmVtIgogICAgb2JqZWN0X25hbWU6IHN0ciA9IEZpZWxkKGRlZmF1bHQ9IiIsIGRlc2NyaXB0aW9uPSJOYW1lIG9mIHRoZSBwaHlzaWNhbCBvYmplY3QiKQogICAgZGlzdGFuY2U6IGZsb2F0ID0gRmllbGQoZGVmYXVsdD0wLjAsIGRlc2NyaXB0aW9uPSJEaXN0YW5jZSBiZXR3ZWVuIHBhcmFsbGVsIGF4ZXMgaW4gbWV0cmVzIiwgZ2U9MCkKCgojIOKUgOKUgCBJbnN0YW5jZXMg4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSACgp1bml0X2NpcmNsZSA9IENpcmNsZSh1dWlkPXN0cih1dWlkLnV1aWQ0KCkpLCBuYW1lPSJVbml0IENpcmNsZSIsIHJhZGl1cz0xLjApCnVuaXRfcmVjdCA9IFJlY3RhbmdsZSh1dWlkPXN0cih1dWlkLnV1aWQ0KCkpLCBuYW1lPSJVbml0IFJlY3RhbmdsZSIsIHdpZHRoPTEuMCwgaGVpZ2h0PTEuMCkKCmFfY2lyY2xlID0gQ2lyY2xlKHV1aWQ9c3RyKHV1aWQudXVpZDQoKSksIG5hbWU9IkRpc2sgKHI9MC4zKSIsIHJhZGl1cz0wLjMpCmJsb2NrID0gUmVjdGFuZ2xlKHV1aWQ9c3RyKHV1aWQudXVpZDQoKSksIG5hbWU9IkJsb2NrICgwLjR4MC4yKSIsIHdpZHRoPTAuNCwgaGVpZ2h0PTAuMikKCmRpc2tfb2JqID0gUGh5c2ljYWxPYmplY3QodXVpZD1zdHIodXVpZC51dWlkNCgpKSwgbmFtZT0iRGlzayIsIG1hc3M9Mi41KQpibG9ja19vYmogPSBQaHlzaWNhbE9iamVjdCh1dWlkPXN0cih1dWlkLnV1aWQ0KCkpLCBuYW1lPSJCbG9jayIsIG1hc3M9NS4wKQoKZGlza19pbmVydGlhID0gTW9tZW50T2ZJbmVydGlhKAogICAgdXVpZD1zdHIodXVpZC51dWlkNCgpKSwKICAgIG5hbWU9IkRpc2sgSW5lcnRpYSIsCiAgICBmb3JtdWxhPSJJID0gbSpyXjIgLyAyIiwKICAgIGdlb21ldHJ5PUNpcmNsZS5tb2RlbF9jb25maWdbImpzb25fc2NoZW1hX2V4dHJhIl1bImlyaSJdLCAgIyB0eTogaWdub3JlW25vdC1zdWJzY3JpcHRhYmxlXQopCgpibG9ja19wYXQgPSBQYXJhbGxlbEF4aXNUaGVvcmVtKAogICAgdXVpZD1zdHIodXVpZC51dWlkNCgpKSwKICAgIG5hbWU9IkJsb2NrIFBBVCIsCiAgICBvYmplY3RfbmFtZT0iQmxvY2siLAogICAgZGlzdGFuY2U9MC4xNSwKKQoKIyDilIDilIAgQnVpbGQgYW5kIHNlcnZlIOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgAoKZW50aXR5X2xpc3QgPSBbCiAgICB1bml0X2NpcmNsZSwKICAgIHVuaXRfcmVjdCwKICAgIGFfY2lyY2xlLAogICAgYmxvY2ssCiAgICBkaXNrX29iaiwKICAgIGJsb2NrX29iaiwKICAgIGRpc2tfaW5lcnRpYSwKICAgIGJsb2NrX3BhdCwKXQoKZW50aXR5X3R5cGVzID0gW0dlb21ldHJ5LCBDaXJjbGUsIFJlY3RhbmdsZSwgUGh5c2ljYWxPYmplY3QsIE1vbWVudE9mSW5lcnRpYSwgUGFyYWxsZWxBeGlzVGhlb3JlbSwgRW50aXR5XQoKY29uZmlnID0gT09MREdyYXBoQ29uZmlnKAogICAgdXVpZD1zdHIodXVpZC51dWlkNCgpKSwKICAgIG5hbWU9IlBoeXNpY3MgT250b2xvZ3kiLAogICAgZW50aXR5X2xpc3Q9ZW50aXR5X2xpc3QsCiAgICBlbnRpdHlfdHlwZXM9ZW50aXR5X3R5cGVzLAogICAgZXhwYW5zaW9uX3BvbGljeT1TaW5nbGVOb2RlRXhwYW5zaW9uUG9saWN5KAogICAgICAgIHV1aWQ9c3RyKHV1aWQudXVpZDQoKSksCiAgICAgICAgbmFtZT0iQWxpY2UgcG9saWN5IiwKICAgICAgICByb290X25vZGU9RW50aXR5LAogICAgICAgIGV4cGFuc2lvbl9zdGVwcz1bCiAgICAgICAgICAgIEV4cGFuc2lvblN0ZXAoCiAgICAgICAgICAgICAgICB1dWlkPXN0cih1dWlkLnV1aWQ0KCkpLCBuYW1lPSJzdGVwMSIsIHJlbGF0aW9ucz1bIi1IYXNTY2hlbWFUeXBlIiwgIi1FeHRlbmRzU2NoZW1hIl0sIGl0ZXJfbGltaXQ9MTAKICAgICAgICAgICAgKQogICAgICAgIF0sCiAgICApLAopCmdyYXBoX2RldGFpbF9wYW5lbCA9IE9PTERHcmFwaERldGFpbFRvb2woY29uZmlnPWNvbmZpZykKCmlmIF9fbmFtZV9fID09ICJfX21haW5fXyI6CiAgICBwbi5zZXJ2ZShncmFwaF9kZXRhaWxfcGFuZWwsIHRocmVhZGVkPVRydWUpICAjIHR5OiBpZ25vcmVbaW52YWxpZC1hcmd1bWVudC10eXBlXQo=").decode("utf-8")\ntry:\n    exec(compile(__pf_src, "physics_ontology.py", "exec"), globals())\nexcept __PfStop:\n    pass\nexcept Exception:\n    import traceback\n    traceback.print_exc()\n\nPanelini.servable = __pf_orig["panelini"]\npn.viewable.Viewable.servable = __pf_orig["viewable"]\nif __pf_orig["pn_serve"] is not None:\n    pn.serve = __pf_orig["pn_serve"]\nif __pf_orig["io_serve"] is not None:\n    pn.io.server.serve = __pf_orig["io_serve"]\n\n\ndef __pf_flat(items):\n    out = []\n    for it in items:\n        if isinstance(it, dict):\n            out.extend(it.values())\n        elif isinstance(it, (list, tuple)):\n            out.extend(it)\n        else:\n            out.append(it)\n    return out\n\n\ndef __pf_is_view(o):\n    # Anything Panel can render: a Viewable/Viewer, or a duck-typed object exposing\n    # \`\`__panel__\`\` (e.g. a plain class like GraphDetailTool that defines __panel__).\n    return isinstance(o, (Panelini, pn.viewable.Viewable, pn.viewable.Viewer)) or hasattr(o, "__panel__")\n\n\n__pf_view = None\nfor __pf_it in __pf_flat(__pf_captured):\n    if isinstance(__pf_it, Panelini):\n        __pf_view = __pf_it\n        break\nif __pf_view is None:\n    for __pf_it in __pf_flat(__pf_captured):\n        if __pf_is_view(__pf_it):\n            __pf_view = __pf_it\n            break\nif __pf_view is None and __pf_is_view(globals().get("app")):\n    __pf_view = globals().get("app")\n\nif isinstance(__pf_view, Panelini):\n    # Collapse the left sidebar when it is empty so the embedded demo uses the full\n    # iframe width (the toggle button stays, so it can still be opened). Judged on the\n    # left sidebar alone: a demo can fill only the right one and still waste the left.\n    if not __pf_view.sidebar:\n        __pf_view.sidebar_visible = False\n    __pf_orig["panelini"](__pf_view)\nelif __pf_view is not None:\n    # pn.panel() turns Viewables, Viewers, and \`\`__panel__\`\` objects into a servable.\n    pn.panel(__pf_view).servable()\nelse:\n    pn.pane.Markdown("# Could not render this example").servable()\n\n\nawait write_doc()`)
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