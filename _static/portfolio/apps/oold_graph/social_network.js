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
    const [docs_json, render_items, root_ids] = await self.pyodide.runPythonAsync(`\nimport asyncio\n\nfrom panel.io.pyodide import init_doc, write_doc\n\ninit_doc()\n\n# portfolio-sig: cdca85f49437ba4e\n# AUTO-GENERATED for the Pyodide portfolio - do not edit.\n# panelini is installed by the converter's env bootstrap (a relative-URL wheel whose\n# unused \`\`watchfiles\`\` dependency was stripped so micropip can resolve it).\nimport base64\nimport os\nimport types\nimport panel as pn\nfrom panelini import Panelini\n\n# Force panelini's terminal mirror to its WASM-safe console view for the *build-time*\n# render too (panel convert snapshots on the host, where xterm.js would otherwise be\n# embedded and then throw in the browser before the worker hydrates).\nos.environ.setdefault("PANELINI_TERMINAL_MODE", "console")\n\n# The AI examples import LangChain and talk to a provider. LangChain cannot be\n# installed under Pyodide (langchain-core needs uuid-utils and zstandard, native\n# extensions with no pure-Python wheel), and provider credentials must never ship in a\n# public page. Registering the stand-ins here - before the example source is executed\n# below - makes the example's own \`\`import langchain...\`\` lines resolve to them, so the\n# example file itself stays untouched and still uses the real stack everywhere else.\n# Replies are canned; the pages say so.\nif False:\n    from panelini.ai_testing import install as __pf_install_ai_stub\n\n    __pf_install_ai_stub()\n\npn.extension("tabulator", "jsoneditor", "plotly")\n\n# In WASM, panel.io exposes only \`\`serve\`\` (from panel.io.pyodide); the tornado-backed\n# \`\`panel.io.server\`\` submodule is never imported. Provide a patchable stand-in so the\n# interceptors below - and any inlined \`\`pn.io.server.serve(...)\`\` example calls -\n# resolve instead of raising \`\`AttributeError\`\`.\nif not hasattr(pn.io, "server"):\n    pn.io.server = types.SimpleNamespace(serve=getattr(pn, "serve", None))\n\n__pf_orig = {\n    "pn_serve": getattr(pn, "serve", None),\n    "io_serve": getattr(pn.io.server, "serve", None),\n    "viewable": pn.viewable.Viewable.servable,\n    "panelini": Panelini.servable,\n}\n__pf_captured = []\n\n\nclass __PfStop(Exception):\n    pass\n\n\ndef __pf_rec_self(self, *a, **k):\n    __pf_captured.append(self)\n    raise __PfStop\n\n\ndef __pf_rec_serve(panels, *a, **k):\n    __pf_captured.append(panels)\n    raise __PfStop\n\n\nPanelini.servable = __pf_rec_self\npn.viewable.Viewable.servable = __pf_rec_self\npn.serve = __pf_rec_serve\npn.io.server.serve = __pf_rec_serve\n\n__pf_src = base64.b64decode("IiIiU29jaWFsLW5ldHdvcmsgZXhhbXBsZSBmb3IgT09MREdyYXBoRGV0YWlsVG9vbC4KClNob3dzIGEgc21hbGwgZ3JhcGggb2YgUGVyc29uLCBIb2JieSBhbmQgUHJvZmVzc2lvbiBlbnRpdGllcyBjb25uZWN0ZWQgdmlhCmtub3dzIC8gaG9iYmllcyAvIHByb2Zlc3Npb24gcmVsYXRpb25zaGlwcy4gIFRoZSBjbGFzcyBoaWVyYXJjaHkgKFBlcnNvbiBJc0EKRW50aXR5LCBldGMuKSBhbmQgZmllbGQgZGVmaW5pdGlvbnMgYXJlIHNob3duIGFsb25nc2lkZSB0aGUgaW5zdGFuY2UgZGF0YS4KIiIiCgppbXBvcnQgdXVpZApmcm9tIGVudW0gaW1wb3J0IEVudW0KZnJvbSB0eXBpbmcgaW1wb3J0IE9wdGlvbmFsCgppbXBvcnQgcGFuZWwgYXMgcG4KZnJvbSBvb2xkLm1vZGVsIGltcG9ydCBMaW5rZWRCYXNlTW9kZWwgICMgbm9xYTogRjQwMSAocmUtZXhwb3J0ZWQgZm9yIGNsYXJpdHkpCmZyb20gcHlkYW50aWMgaW1wb3J0IENvbmZpZ0RpY3QsIEZpZWxkCgpmcm9tIHBhbmVsaW5pLnBhbmVscy5vb2xkX2dyYXBoX3Rvb2wub29sZF9ncmFwaF90b29sIGltcG9ydCAoCiAgICBFbnRpdHksCiAgICBFeHBhbnNpb25TdGVwLAogICAgT09MREdyYXBoQ29uZmlnLAogICAgT09MREdyYXBoRGV0YWlsVG9vbCwKICAgIFNpbmdsZU5vZGVFeHBhbnNpb25Qb2xpY3ksCikKCnBuLmV4dGVuc2lvbigidGFidWxhdG9yIikKcG4uZXh0ZW5zaW9uKCJqc29uZWRpdG9yIikKCgojIOKUgOKUgCBTY2hlbWEgZGVmaW5pdGlvbnMg4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSACgoKY2xhc3MgSG9iYnkoRW50aXR5KToKICAgICIiIkEgc2ltcGxlIEhvYmJ5IHNjaGVtYS4iIiIKCiAgICBtb2RlbF9jb25maWcgPSBDb25maWdEaWN0KAogICAgICAgIGpzb25fc2NoZW1hX2V4dHJhPXsKICAgICAgICAgICAgIkBjb250ZXh0IjogWwogICAgICAgICAgICAgICAgImh0dHBzOi8vZXhhbXBsZS5jb20vMTk3Njk1MGUtNjhiZC00M2EwLWFmODAtYzBmOWEyMjkzMDQ1IiwKICAgICAgICAgICAgICAgIHsibmFtZSI6IHsiQGlkIjogImV4Om5hbWUifX0sCiAgICAgICAgICAgIF0sCiAgICAgICAgICAgICJpcmkiOiAiaHR0cHM6Ly9leGFtcGxlLmNvbS9ob2JieV9pZCIsCiAgICAgICAgICAgICJkZWZhdWx0UHJvcGVydGllcyI6IFsidHlwZSIsICJuYW1lIl0sCiAgICAgICAgfQogICAgKQogICAgdHlwZTogc3RyID0gImh0dHBzOi8vZXhhbXBsZS5jb20vaG9iYnlfaWQiCgoKY2xhc3MgUHJvZmVzc2lvbihFbnRpdHkpOgogICAgIiIiQSBzaW1wbGUgUHJvZmVzc2lvbiBzY2hlbWEuIiIiCgogICAgbW9kZWxfY29uZmlnID0gQ29uZmlnRGljdCgKICAgICAgICBqc29uX3NjaGVtYV9leHRyYT17CiAgICAgICAgICAgICJAY29udGV4dCI6IFsKICAgICAgICAgICAgICAgICJodHRwczovL2V4YW1wbGUuY29tLzE5NzY5NTBlLTY4YmQtNDNhMC1hZjgwLWMwZjlhMjI5MzA0NSIsCiAgICAgICAgICAgICAgICB7Im5hbWUiOiB7IkBpZCI6ICJleDpuYW1lIn19LAogICAgICAgICAgICBdLAogICAgICAgICAgICAiaXJpIjogImh0dHBzOi8vZXhhbXBsZS5jb20vcHJvZmVzc2lvbl9pZCIsCiAgICAgICAgICAgICJkZWZhdWx0UHJvcGVydGllcyI6IFsidHlwZSIsICJuYW1lIl0sCiAgICAgICAgfQogICAgKQogICAgdHlwZTogc3RyID0gImh0dHBzOi8vZXhhbXBsZS5jb20vcHJvZmVzc2lvbl9pZCIKCgojIOKUgOKUgCBIb2JieSBpbnN0YW5jZXMgJiBlbnVtIOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgAoKc3BvcnRzID0gSG9iYnkodXVpZD1zdHIodXVpZC51dWlkNCgpKSwgbmFtZT0iU3BvcnRzIikKbXVzaWMgPSBIb2JieSh1dWlkPXN0cih1dWlkLnV1aWQ0KCkpLCBuYW1lPSJNdXNpYyIpCmFydCA9IEhvYmJ5KHV1aWQ9c3RyKHV1aWQudXVpZDQoKSksIG5hbWU9IkFydCIpCgoKY2xhc3MgSG9iYnlFbnVtKHN0ciwgRW51bSk6CiAgICAiIiJIb2JiaWVzIGFzIGFuIGVudW0gb2YgSVJJcy4iIiIKCiAgICBTUE9SVFMgPSBzcG9ydHMuaWQKICAgIE1VU0lDID0gbXVzaWMuaWQKICAgIEFSVCA9IGFydC5pZAoKCiMg4pSA4pSAIFByb2Zlc3Npb24gaW5zdGFuY2VzICYgZW51bSDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIDilIAKCmVuZ2luZWVyID0gUHJvZmVzc2lvbih1dWlkPXN0cih1dWlkLnV1aWQ0KCkpLCBuYW1lPSJFbmdpbmVlciIpCnRlYWNoZXIgPSBQcm9mZXNzaW9uKHV1aWQ9c3RyKHV1aWQudXVpZDQoKSksIG5hbWU9IlRlYWNoZXIiKQpkb2N0b3IgPSBQcm9mZXNzaW9uKHV1aWQ9c3RyKHV1aWQudXVpZDQoKSksIG5hbWU9IkRvY3RvciIpCmFydGlzdCA9IFByb2Zlc3Npb24odXVpZD1zdHIodXVpZC51dWlkNCgpKSwgbmFtZT0iQXJ0aXN0IikKc2NpZW50aXN0ID0gUHJvZmVzc2lvbih1dWlkPXN0cih1dWlkLnV1aWQ0KCkpLCBuYW1lPSJTY2llbnRpc3QiKQoKCmNsYXNzIFByb2Zlc3Npb25FbnVtKHN0ciwgRW51bSk6CiAgICAiIiJQcm9mZXNzaW9ucyBhcyBhbiBlbnVtIG9mIElSSXMuIiIiCgogICAgRU5HSU5FRVIgPSBlbmdpbmVlci5pZAogICAgVEVBQ0hFUiA9IHRlYWNoZXIuaWQKICAgIERPQ1RPUiA9IGRvY3Rvci5pZAogICAgQVJUSVNUID0gYXJ0aXN0LmlkCiAgICBTQ0lFTlRJU1QgPSBzY2llbnRpc3QuaWQKCgpjbGFzcyBCaXJ0aGRheShFbnRpdHkpOgogICAgIiIiQSBzaW1wbGUgQmlydGhkYXkgc2NoZW1hLiIiIgoKICAgIG1vZGVsX2NvbmZpZyA9IENvbmZpZ0RpY3QoCiAgICAgICAganNvbl9zY2hlbWFfZXh0cmE9ewogICAgICAgICAgICAiQGNvbnRleHQiOiBbCiAgICAgICAgICAgICAgICAiaHR0cHM6Ly9leGFtcGxlLmNvbS8xOTc2OTUwZS02OGJkLTQzYTAtYWY4MC1jMGY5YTIyOTMwNDUiLAogICAgICAgICAgICAgICAgeyJkYXRlIjogeyJAaWQiOiAiZXg6ZGF0ZSJ9fSwKICAgICAgICAgICAgXSwKICAgICAgICAgICAgImlyaSI6ICJodHRwczovL2V4YW1wbGUuY29tL2JpcnRoZGF5X2lkIiwKICAgICAgICAgICAgImRlZmF1bHRQcm9wZXJ0aWVzIjogWyJ0eXBlIiwgImRhdGUiXSwKICAgICAgICB9CiAgICApCiAgICB0eXBlOiBzdHIgPSAiaHR0cHM6Ly9leGFtcGxlLmNvbS9iaXJ0aGRheV9pZCIKCgojIOKUgOKUgCBQZXJzb24gc2NoZW1hIOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgAoKCmNsYXNzIFBlcnNvbihFbnRpdHkpOgogICAgIiIiQSBzaW1wbGUgUGVyc29uIHNjaGVtYS4iIiIKCiAgICBtb2RlbF9jb25maWcgPSBDb25maWdEaWN0KAogICAgICAgIGpzb25fc2NoZW1hX2V4dHJhPXsKICAgICAgICAgICAgIkBjb250ZXh0IjogWwogICAgICAgICAgICAgICAgImh0dHBzOi8vZXhhbXBsZS5jb20vMTk3Njk1MGUtNjhiZC00M2EwLWFmODAtYzBmOWEyMjkzMDQ1IiwKICAgICAgICAgICAgICAgIHsKICAgICAgICAgICAgICAgICAgICAiaG9iYmllcyI6IHsiQGlkIjogImV4OmhvYmJpZXMiLCAiQHR5cGUiOiAiQGlkIn0sCiAgICAgICAgICAgICAgICAgICAgInByb2Zlc3Npb24iOiB7IkBpZCI6ICJleDpwcm9mZXNzaW9uIiwgIkB0eXBlIjogIkBpZCJ9LAogICAgICAgICAgICAgICAgICAgICJrbm93cyI6IHsiQGlkIjogInNjaGVtYTprbm93cyIsICJAdHlwZSI6ICJAaWQiLCAiQGNvbnRhaW5lciI6ICJAc2V0In0sCiAgICAgICAgICAgICAgICAgICAgImFnZSI6IHsiQGlkIjogImV4Okhhc0FnZSJ9LAogICAgICAgICAgICAgICAgICAgICJib2R5X3dlaWdodCI6IHsiQGlkIjogImV4Okhhc0JvZHlXZWlnaHQifSwKICAgICAgICAgICAgICAgIH0sCiAgICAgICAgICAgIF0sCiAgICAgICAgICAgICJpcmkiOiAiUGVyc29uLmpzb24iLAogICAgICAgICAgICAiZGVmYXVsdFByb3BlcnRpZXMiOiBbInR5cGUiLCAibmFtZSIsICJob2JiaWVzIiwgInByb2Zlc3Npb24iXSwKICAgICAgICB9CiAgICApCiAgICB0eXBlOiBPcHRpb25hbFtzdHJdID0gImV4OlBlcnNvbi5qc29uIgogICAgaG9iYmllczogT3B0aW9uYWxbbGlzdFtIb2JieUVudW1dXSA9IE5vbmUKICAgICIiIkludGVyZXN0cyBvZiB0aGUgcGVyc29uLiIiIgogICAgcHJvZmVzc2lvbjogT3B0aW9uYWxbUHJvZmVzc2lvbkVudW1dID0gRmllbGQoTm9uZSwgZGVzY3JpcHRpb249IlByb2Zlc3Npb24gb2YgdGhlIHBlcnNvbiIpCiAgICBrbm93czogT3B0aW9uYWxbbGlzdFsiUGVyc29uIl1dID0gRmllbGQoTm9uZSwganNvbl9zY2hlbWFfZXh0cmE9eyJyYW5nZSI6ICJQZXJzb24uanNvbiJ9KQogICAgYWdlOiBPcHRpb25hbFtpbnRdID0gRmllbGQoTm9uZSwgZGVzY3JpcHRpb249IkFnZSBvZiB0aGUgcGVyc29uIikKICAgIGJvZHlfd2VpZ2h0OiBPcHRpb25hbFtmbG9hdF0gPSBGaWVsZChOb25lLCBkZXNjcmlwdGlvbj0iQm9keSB3ZWlnaHQgaW4ga2ciKQoKClBlcnNvbi5tb2RlbF9yZWJ1aWxkKCkKCiMg4pSA4pSAIFBlcnNvbiBpbnN0YW5jZXMg4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSA4pSACgphbGljZSA9IFBlcnNvbigKICAgIHV1aWQ9c3RyKHV1aWQudXVpZDQoKSksCiAgICBuYW1lPSJBbGljZSIsCiAgICBob2JiaWVzPVtIb2JieUVudW0uU1BPUlRTLCBIb2JieUVudW0uTVVTSUNdLAogICAgcHJvZmVzc2lvbj1Qcm9mZXNzaW9uRW51bS5FTkdJTkVFUiwKICAgIGFnZT00MSwKICAgICMgYm9keV93ZWlnaHQ9NjguNSwKKQpib2IgPSBQZXJzb24oCiAgICB1dWlkPXN0cih1dWlkLnV1aWQ0KCkpLAogICAgbmFtZT0iQm9iIiwKICAgIGhvYmJpZXM9W0hvYmJ5RW51bS5BUlRdLAogICAgcHJvZmVzc2lvbj1Qcm9mZXNzaW9uRW51bS5BUlRJU1QsCiAgICBrbm93cz1bYWxpY2VdLAogICAgIyBhZ2U9MzUsCiAgICBib2R5X3dlaWdodD04Mi4zLAopCmNoYXJsaWUgPSBQZXJzb24oCiAgICB1dWlkPXN0cih1dWlkLnV1aWQ0KCkpLAogICAgbmFtZT0iQ2hhcmxpZSIsCiAgICBob2JiaWVzPVtIb2JieUVudW0uU1BPUlRTXSwKICAgIHByb2Zlc3Npb249UHJvZmVzc2lvbkVudW0uVEVBQ0hFUiwKICAgIGtub3dzPVthbGljZSwgYm9iXSwKICAgIGFnZT0yOCwKICAgICMgIGJvZHlfd2VpZ2h0PTc1LjAsCikKZGF2aWQgPSBQZXJzb24oCiAgICB1dWlkPXN0cih1dWlkLnV1aWQ0KCkpLAogICAgbmFtZT0iRGF2aWQiLAogICAgaG9iYmllcz1bSG9iYnlFbnVtLk1VU0lDXSwKICAgIHByb2Zlc3Npb249UHJvZmVzc2lvbkVudW0uU0NJRU5USVNULAogICAga25vd3M9W2NoYXJsaWVdLAogICAgYWdlPTIyLAogICAgYm9keV93ZWlnaHQ9NzAuMiwKKQpldmUgPSBQZXJzb24oCiAgICB1dWlkPXN0cih1dWlkLnV1aWQ0KCkpLAogICAgbmFtZT0iRXZlIiwKICAgIGhvYmJpZXM9W0hvYmJ5RW51bS5BUlQsIEhvYmJ5RW51bS5NVVNJQ10sCiAgICBwcm9mZXNzaW9uPVByb2Zlc3Npb25FbnVtLkRPQ1RPUiwKICAgIGtub3dzPVtkYXZpZCwgYWxpY2UsIGJvYl0sCiAgICBhZ2U9MzAsCiAgICBib2R5X3dlaWdodD02My44LAopCmFsaWNlLmtub3dzID0gW2JvYi5nZXRfaXJpKCksIGNoYXJsaWUuZ2V0X2lyaSgpLCBldmUuZ2V0X2lyaSgpXQoKIyDilIDilIAgQnVpbGQgYW5kIHNlcnZlIOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgOKUgAoKZW50aXR5X2xpc3QgPSBbCiAgICBhbGljZSwKICAgIGJvYiwKICAgIGNoYXJsaWUsCiAgICBkYXZpZCwKICAgIGV2ZSwKICAgIHNwb3J0cywKICAgIG11c2ljLAogICAgYXJ0LAogICAgZW5naW5lZXIsCiAgICB0ZWFjaGVyLAogICAgZG9jdG9yLAogICAgYXJ0aXN0LAogICAgc2NpZW50aXN0LAogICAgQmlydGhkYXksCl0KCmVudGl0eV90eXBlcyA9IFtQZXJzb24sIEhvYmJ5LCBQcm9mZXNzaW9uLCBFbnRpdHldCgoKY29uZmlnID0gT09MREdyYXBoQ29uZmlnKAogICAgdXVpZD1zdHIodXVpZC51dWlkNCgpKSwKICAgIG5hbWU9IlNvY2lhbCBOZXR3b3JrIiwKICAgIGVudGl0eV9saXN0PWVudGl0eV9saXN0LAogICAgZW50aXR5X3R5cGVzPWVudGl0eV90eXBlcywKICAgICMgVW5jb21tZW50IHRvIHN0YXJ0IHdpdGggb25seSBBbGljZSB2aXNpYmxlIGFuZCBleHBhbmQgbWFudWFsbHk6CiAgICBleHBhbnNpb25fcG9saWN5PVNpbmdsZU5vZGVFeHBhbnNpb25Qb2xpY3koCiAgICAgICAgdXVpZD1zdHIodXVpZC51dWlkNCgpKSwKICAgICAgICBuYW1lPSJBbGljZSBwb2xpY3kiLAogICAgICAgIHJvb3Rfbm9kZT1hbGljZSwKICAgICAgICBleHBhbnNpb25fc3RlcHM9WwogICAgICAgICAgICBFeHBhbnNpb25TdGVwKHV1aWQ9c3RyKHV1aWQudXVpZDQoKSksIG5hbWU9InN0ZXAxIiwgcmVsYXRpb25zPVsia25vd3MiLCAiaG9iYmllcyJdLCBpdGVyX2xpbWl0PTUpCiAgICAgICAgXSwKICAgICksCikKZ3JhcGhfZGV0YWlsX3BhbmVsID0gT09MREdyYXBoRGV0YWlsVG9vbChjb25maWc9Y29uZmlnKQoKaWYgX19uYW1lX18gPT0gIl9fbWFpbl9fIjoKICAgIHBuLnNlcnZlKGdyYXBoX2RldGFpbF9wYW5lbCwgdGhyZWFkZWQ9VHJ1ZSkgICMgdHk6IGlnbm9yZVtpbnZhbGlkLWFyZ3VtZW50LXR5cGVdCg==").decode("utf-8")\ntry:\n    exec(compile(__pf_src, "social_network.py", "exec"), globals())\nexcept __PfStop:\n    pass\nexcept Exception:\n    import traceback\n    traceback.print_exc()\n\nPanelini.servable = __pf_orig["panelini"]\npn.viewable.Viewable.servable = __pf_orig["viewable"]\nif __pf_orig["pn_serve"] is not None:\n    pn.serve = __pf_orig["pn_serve"]\nif __pf_orig["io_serve"] is not None:\n    pn.io.server.serve = __pf_orig["io_serve"]\n\n\ndef __pf_flat(items):\n    out = []\n    for it in items:\n        if isinstance(it, dict):\n            out.extend(it.values())\n        elif isinstance(it, (list, tuple)):\n            out.extend(it)\n        else:\n            out.append(it)\n    return out\n\n\ndef __pf_is_view(o):\n    # Anything Panel can render: a Viewable/Viewer, or a duck-typed object exposing\n    # \`\`__panel__\`\` (e.g. a plain class like GraphDetailTool that defines __panel__).\n    return isinstance(o, (Panelini, pn.viewable.Viewable, pn.viewable.Viewer)) or hasattr(o, "__panel__")\n\n\n__pf_view = None\nfor __pf_it in __pf_flat(__pf_captured):\n    if isinstance(__pf_it, Panelini):\n        __pf_view = __pf_it\n        break\nif __pf_view is None:\n    for __pf_it in __pf_flat(__pf_captured):\n        if __pf_is_view(__pf_it):\n            __pf_view = __pf_it\n            break\nif __pf_view is None and __pf_is_view(globals().get("app")):\n    __pf_view = globals().get("app")\n\nif isinstance(__pf_view, Panelini):\n    # Collapse the left sidebar when it is empty so the embedded demo uses the full\n    # iframe width (the toggle button stays, so it can still be opened). Judged on the\n    # left sidebar alone: a demo can fill only the right one and still waste the left.\n    if not __pf_view.sidebar:\n        __pf_view.sidebar_visible = False\n    __pf_orig["panelini"](__pf_view)\nelif __pf_view is not None:\n    # pn.panel() turns Viewables, Viewers, and \`\`__panel__\`\` objects into a servable.\n    pn.panel(__pf_view).servable()\nelse:\n    pn.pane.Markdown("# Could not render this example").servable()\n\n\nawait write_doc()`)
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