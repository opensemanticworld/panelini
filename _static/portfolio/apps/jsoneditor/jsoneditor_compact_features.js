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
    const [docs_json, render_items, root_ids] = await self.pyodide.runPythonAsync(`\nimport asyncio\n\nfrom panel.io.pyodide import init_doc, write_doc\n\ninit_doc()\n\n# portfolio-sig: cfa2a9a76c228f6a\n# AUTO-GENERATED for the Pyodide portfolio - do not edit.\n# panelini is installed by the converter's env bootstrap (a relative-URL wheel whose\n# unused \`\`watchfiles\`\` dependency was stripped so micropip can resolve it).\nimport base64\nimport os\nimport types\nimport panel as pn\nfrom panelini import Panelini\n\n# Force panelini's terminal mirror to its WASM-safe console view for the *build-time*\n# render too (panel convert snapshots on the host, where xterm.js would otherwise be\n# embedded and then throw in the browser before the worker hydrates).\nos.environ.setdefault("PANELINI_TERMINAL_MODE", "console")\n\n# The AI examples import LangChain and talk to a provider. LangChain cannot be\n# installed under Pyodide (langchain-core needs uuid-utils and zstandard, native\n# extensions with no pure-Python wheel), and provider credentials must never ship in a\n# public page. Registering the stand-ins here - before the example source is executed\n# below - makes the example's own \`\`import langchain...\`\` lines resolve to them, so the\n# example file itself stays untouched and still uses the real stack everywhere else.\n# Replies are canned; the pages say so.\nif False:\n    from panelini.ai_testing import install as __pf_install_ai_stub\n\n    __pf_install_ai_stub()\n\npn.extension("tabulator", "jsoneditor", "plotly")\n\n# In WASM, panel.io exposes only \`\`serve\`\` (from panel.io.pyodide); the tornado-backed\n# \`\`panel.io.server\`\` submodule is never imported. Provide a patchable stand-in so the\n# interceptors below - and any inlined \`\`pn.io.server.serve(...)\`\` example calls -\n# resolve instead of raising \`\`AttributeError\`\`.\nif not hasattr(pn.io, "server"):\n    pn.io.server = types.SimpleNamespace(serve=getattr(pn, "serve", None))\n\n__pf_orig = {\n    "pn_serve": getattr(pn, "serve", None),\n    "io_serve": getattr(pn.io.server, "serve", None),\n    "viewable": pn.viewable.Viewable.servable,\n    "panelini": Panelini.servable,\n}\n__pf_captured = []\n\n\nclass __PfStop(Exception):\n    pass\n\n\ndef __pf_rec_self(self, *a, **k):\n    __pf_captured.append(self)\n    raise __PfStop\n\n\ndef __pf_rec_serve(panels, *a, **k):\n    __pf_captured.append(panels)\n    raise __PfStop\n\n\nPanelini.servable = __pf_rec_self\npn.viewable.Viewable.servable = __pf_rec_self\npn.serve = __pf_rec_serve\npn.io.server.serve = __pf_rec_serve\n\n__pf_src = base64.b64decode("IiIiRXhhbXBsZTogZXZlcnkgbGF5b3V0IGZlYXR1cmUgb2YgdGhlIGNvbXBhY3QgSnNvbkVkaXRvciwgbmV4dCB0byB0aGUgZGVmYXVsdCBzdHlsZS4KCkVhY2ggZmllbGQncyBkZXNjcmlwdGlvbiBuYW1lcyB0aGUgZmVhdHVyZSBpdCBzaG93cyAoaW4gdGhlIGNvbXBhY3Qgc3R5bGUsIHBsYWluIHZhbHVlcwpzaG93IGl0IGFzIGEgaG92ZXIgdG9vbHRpcCwgbGlzdHMgYW5kIG9iamVjdHMgdW5kZXIgdGhlaXIgaGVhZGVyKS4gVGhlIHNpbXBsZXIgc3RhcnRpbmcgcG9pbnQgaXMganNvbmVkaXRvcl9jb21wYWN0LnB5LgoiIiIKCmltcG9ydCBwYW5lbCBhcyBwbgppbXBvcnQgcGFyYW0KCmZyb20gcGFuZWxpbmkucGFuZWxzLmpzb25lZGl0b3IgaW1wb3J0IEpzb25FZGl0b3IKCnBuLmV4dGVuc2lvbigpCgpTQ0hFTUEgPSB7CiAgICAidGl0bGUiOiAiUmVjaXBlIiwKICAgICJ0eXBlIjogIm9iamVjdCIsCiAgICAicHJvcGVydGllcyI6IHsKICAgICAgICAjIFBsYWluIHZhbHVlcyBhbmQgbGlzdHMgKGFzIGluIGpzb25lZGl0b3JfY29tcGFjdC5weSkKICAgICAgICAibmFtZSI6IHsidHlwZSI6ICJzdHJpbmciLCAidGl0bGUiOiAiTmFtZSIsICJkZXNjcmlwdGlvbiI6ICJBIHBsYWluIHZhbHVlOiBsYWJlbCBhbmQgdmFsdWUgb24gb25lIGxpbmUifSwKICAgICAgICAic3RlcHMiOiB7CiAgICAgICAgICAgICJ0eXBlIjogImFycmF5IiwKICAgICAgICAgICAgInRpdGxlIjogIlN0ZXBzIiwKICAgICAgICAgICAgImRlc2NyaXB0aW9uIjogIkEgbGlzdCBvZiBvYmplY3RzOiByb3cgYWN0aW9ucyBvbiBlYWNoIGl0ZW0ncyBoZWFkZXIgbGluZSIsCiAgICAgICAgICAgICJpdGVtcyI6IHsKICAgICAgICAgICAgICAgICJ0eXBlIjogIm9iamVjdCIsCiAgICAgICAgICAgICAgICAidGl0bGUiOiAiU3RlcCIsCiAgICAgICAgICAgICAgICAicHJvcGVydGllcyI6IHsKICAgICAgICAgICAgICAgICAgICAidGV4dCI6IHsidHlwZSI6ICJzdHJpbmciLCAidGl0bGUiOiAiVGV4dCJ9LAogICAgICAgICAgICAgICAgICAgICJtaW51dGVzIjogeyJ0eXBlIjogImludGVnZXIiLCAidGl0bGUiOiAiTWludXRlcyJ9LAogICAgICAgICAgICAgICAgfSwKICAgICAgICAgICAgfSwKICAgICAgICB9LAogICAgICAgICJzZXJ2aW5ncyI6IHsKICAgICAgICAgICAgInR5cGUiOiAiYXJyYXkiLAogICAgICAgICAgICAidGl0bGUiOiAiU2VydmluZ3MgKDEtMykiLAogICAgICAgICAgICAiZGVzY3JpcHRpb24iOiAibWluSXRlbXMvbWF4SXRlbXM6IGRlbGV0ZSBhbmQgaW5zZXJ0IGFyZSBkaXNhYmxlZCBhdCB0aGUgbGltaXRzIiwKICAgICAgICAgICAgIm1pbkl0ZW1zIjogMSwKICAgICAgICAgICAgIm1heEl0ZW1zIjogMywKICAgICAgICAgICAgIml0ZW1zIjogeyJ0eXBlIjogInN0cmluZyIsICJ0aXRsZSI6ICJTZXJ2aW5nIn0sCiAgICAgICAgfSwKICAgICAgICAjIEFsdGVybmF0aXZlIHNoYXBlcyAoYW55T2Yvb25lT2YpOiB0aGUgY2hvaWNlIHNpdHMgbmV4dCB0byB0aGUgZmllbGQgbmFtZQogICAgICAgICJzb3VyY2UiOiB7CiAgICAgICAgICAgICJ0aXRsZSI6ICJTb3VyY2UiLAogICAgICAgICAgICAiZGVzY3JpcHRpb24iOiAiYW55T2Y6IGEgd2Vic2l0ZSwgYSBib29rLCBvciBhbnl0aGluZyBlbHNlIChhIGZyZWUtZm9ybSBvYmplY3QpIiwKICAgICAgICAgICAgImFueU9mIjogWwogICAgICAgICAgICAgICAgeyJ0eXBlIjogInN0cmluZyIsICJ0aXRsZSI6ICJXZWJzaXRlIiwgImZvcm1hdCI6ICJ1cmkifSwKICAgICAgICAgICAgICAgIHsKICAgICAgICAgICAgICAgICAgICAidHlwZSI6ICJvYmplY3QiLAogICAgICAgICAgICAgICAgICAgICJ0aXRsZSI6ICJCb29rIiwKICAgICAgICAgICAgICAgICAgICAicHJvcGVydGllcyI6IHsKICAgICAgICAgICAgICAgICAgICAgICAgImJvb2siOiB7InR5cGUiOiAic3RyaW5nIiwgInRpdGxlIjogIkJvb2sgdGl0bGUifSwKICAgICAgICAgICAgICAgICAgICAgICAgInBhZ2UiOiB7InR5cGUiOiAiaW50ZWdlciIsICJ0aXRsZSI6ICJQYWdlIn0sCiAgICAgICAgICAgICAgICAgICAgfSwKICAgICAgICAgICAgICAgICAgICAicmVxdWlyZWQiOiBbImJvb2siXSwKICAgICAgICAgICAgICAgIH0sCiAgICAgICAgICAgICAgICB7InR5cGUiOiAib2JqZWN0IiwgInRpdGxlIjogIk90aGVyIn0sCiAgICAgICAgICAgIF0sCiAgICAgICAgfSwKICAgICAgICAjIExpc3QgbGF5b3V0cwogICAgICAgICJpbmdyZWRpZW50cyI6IHsKICAgICAgICAgICAgInR5cGUiOiAiYXJyYXkiLAogICAgICAgICAgICAidGl0bGUiOiAiSW5ncmVkaWVudHMiLAogICAgICAgICAgICAiZGVzY3JpcHRpb24iOiAnZm9ybWF0ICJ0YWJsZSI6IG9uZSBsaW5lIHBlciBpdGVtLCBjb2x1bW5zIGZyb20gdGhlIGl0ZW0gcHJvcGVydGllcycsCiAgICAgICAgICAgICJmb3JtYXQiOiAidGFibGUiLAogICAgICAgICAgICAiaXRlbXMiOiB7CiAgICAgICAgICAgICAgICAidHlwZSI6ICJvYmplY3QiLAogICAgICAgICAgICAgICAgInRpdGxlIjogIkluZ3JlZGllbnQiLAogICAgICAgICAgICAgICAgInByb3BlcnRpZXMiOiB7CiAgICAgICAgICAgICAgICAgICAgImFtb3VudCI6IHsidHlwZSI6ICJudW1iZXIiLCAidGl0bGUiOiAiQW1vdW50In0sCiAgICAgICAgICAgICAgICAgICAgInVuaXQiOiB7InR5cGUiOiAic3RyaW5nIiwgInRpdGxlIjogIlVuaXQiLCAiZW51bSI6IFsiZyIsICJtbCIsICJwY3MiLCAidHNwIl19LAogICAgICAgICAgICAgICAgICAgICJpdGVtIjogeyJ0eXBlIjogInN0cmluZyIsICJ0aXRsZSI6ICJJdGVtIn0sCiAgICAgICAgICAgICAgICB9LAogICAgICAgICAgICB9LAogICAgICAgIH0sCiAgICAgICAgInZhcmlhdGlvbnMiOiB7CiAgICAgICAgICAgICJ0eXBlIjogImFycmF5IiwKICAgICAgICAgICAgInRpdGxlIjogIlZhcmlhdGlvbnMiLAogICAgICAgICAgICAiZGVzY3JpcHRpb24iOiAnZm9ybWF0ICJ0YWJzIjogb25lIHRhYiBwZXIgaXRlbSwgbmFtZWQgYnkgaGVhZGVyVGVtcGxhdGUnLAogICAgICAgICAgICAiZm9ybWF0IjogInRhYnMiLAogICAgICAgICAgICAiaXRlbXMiOiB7CiAgICAgICAgICAgICAgICAidHlwZSI6ICJvYmplY3QiLAogICAgICAgICAgICAgICAgInRpdGxlIjogIlZhcmlhdGlvbiIsCiAgICAgICAgICAgICAgICAiaGVhZGVyVGVtcGxhdGUiOiAie3sgc2VsZi5uYW1lIH19IiwKICAgICAgICAgICAgICAgICJwcm9wZXJ0aWVzIjogewogICAgICAgICAgICAgICAgICAgICJuYW1lIjogeyJ0eXBlIjogInN0cmluZyIsICJ0aXRsZSI6ICJOYW1lIn0sCiAgICAgICAgICAgICAgICAgICAgImNoYW5nZSI6IHsidHlwZSI6ICJzdHJpbmciLCAidGl0bGUiOiAiQ2hhbmdlIn0sCiAgICAgICAgICAgICAgICB9LAogICAgICAgICAgICB9LAogICAgICAgIH0sCiAgICAgICAgIyBPYmplY3QgbGF5b3V0cwogICAgICAgICJkZXRhaWxzIjogewogICAgICAgICAgICAidHlwZSI6ICJvYmplY3QiLAogICAgICAgICAgICAidGl0bGUiOiAiRGV0YWlscyIsCiAgICAgICAgICAgICJkZXNjcmlwdGlvbiI6ICdmb3JtYXQgImNhdGVnb3JpZXMiOiBwbGFpbiB2YWx1ZXMgaW4gIkJhc2ljIiwgb2JqZWN0cyBhbmQgbGlzdHMgaW4gdGhlaXIgb3duIHRhYnMnLAogICAgICAgICAgICAiZm9ybWF0IjogImNhdGVnb3JpZXMiLAogICAgICAgICAgICAicHJvcGVydGllcyI6IHsKICAgICAgICAgICAgICAgICJkaWZmaWN1bHR5IjogeyJ0eXBlIjogInN0cmluZyIsICJ0aXRsZSI6ICJEaWZmaWN1bHR5IiwgImVudW0iOiBbImVhc3kiLCAibWVkaXVtIiwgImhhcmQiXX0sCiAgICAgICAgICAgICAgICAibnV0cml0aW9uIjogewogICAgICAgICAgICAgICAgICAgICJ0eXBlIjogIm9iamVjdCIsCiAgICAgICAgICAgICAgICAgICAgInRpdGxlIjogIk51dHJpdGlvbiIsCiAgICAgICAgICAgICAgICAgICAgImRlc2NyaXB0aW9uIjogJ2Zvcm1hdCAiZ3JpZCI6IHR3byBmaWVsZHMgcGVyIGxpbmUgb25jZSB0aGUgZWRpdG9yIGlzIDU2MHB4IHdpZGUnLAogICAgICAgICAgICAgICAgICAgICJmb3JtYXQiOiAiZ3JpZCIsCiAgICAgICAgICAgICAgICAgICAgInByb3BlcnRpZXMiOiB7CiAgICAgICAgICAgICAgICAgICAgICAgICJrY2FsIjogeyJ0eXBlIjogImludGVnZXIiLCAidGl0bGUiOiAia2NhbCIsICJvcHRpb25zIjogeyJncmlkX2NvbHVtbnMiOiA2fX0sCiAgICAgICAgICAgICAgICAgICAgICAgICJwcm90ZWluIjogeyJ0eXBlIjogIm51bWJlciIsICJ0aXRsZSI6ICJQcm90ZWluIChnKSIsICJvcHRpb25zIjogeyJncmlkX2NvbHVtbnMiOiA2fX0sCiAgICAgICAgICAgICAgICAgICAgICAgICJmYXQiOiB7InR5cGUiOiAibnVtYmVyIiwgInRpdGxlIjogIkZhdCAoZykiLCAib3B0aW9ucyI6IHsiZ3JpZF9jb2x1bW5zIjogNn19LAogICAgICAgICAgICAgICAgICAgICAgICAiY2FyYnMiOiB7InR5cGUiOiAibnVtYmVyIiwgInRpdGxlIjogIkNhcmJzIChnKSIsICJvcHRpb25zIjogeyJncmlkX2NvbHVtbnMiOiA2fX0sCiAgICAgICAgICAgICAgICAgICAgfSwKICAgICAgICAgICAgICAgIH0sCiAgICAgICAgICAgICAgICAiZXF1aXBtZW50IjogewogICAgICAgICAgICAgICAgICAgICJ0eXBlIjogImFycmF5IiwKICAgICAgICAgICAgICAgICAgICAidGl0bGUiOiAiRXF1aXBtZW50IiwKICAgICAgICAgICAgICAgICAgICAiZGVzY3JpcHRpb24iOiAnZm9ybWF0ICJjaGVja2JveCI6IGEgbXVsdGktc2VsZWN0IGxpc3Qgb2YgZW51bSB2YWx1ZXMnLAogICAgICAgICAgICAgICAgICAgICJmb3JtYXQiOiAiY2hlY2tib3giLAogICAgICAgICAgICAgICAgICAgICJ1bmlxdWVJdGVtcyI6IFRydWUsCiAgICAgICAgICAgICAgICAgICAgIml0ZW1zIjogeyJ0eXBlIjogInN0cmluZyIsICJlbnVtIjogWyJvdmVuIiwgIm1peGVyIiwgInNjYWxlIiwgIndoaXNrIl19LAogICAgICAgICAgICAgICAgfSwKICAgICAgICAgICAgfSwKICAgICAgICB9LAogICAgfSwKfQoKSU5TVEFOQ0UgPSB7CiAgICAibmFtZSI6ICJDYWtlIiwKICAgICJzdGVwcyI6IFt7InRleHQiOiAiTWl4IiwgIm1pbnV0ZXMiOiA1fSwgeyJ0ZXh0IjogIkJha2UiLCAibWludXRlcyI6IDQwfV0sCiAgICAic2VydmluZ3MiOiBbIjQgc2xpY2VzIl0sCiAgICAic291cmNlIjogeyJib29rIjogIkJha2luZyBCYXNpY3MiLCAicGFnZSI6IDQyfSwKICAgICJpbmdyZWRpZW50cyI6IFsKICAgICAgICB7ImFtb3VudCI6IDIwMCwgInVuaXQiOiAiZyIsICJpdGVtIjogImZsb3VyIn0sCiAgICAgICAgeyJhbW91bnQiOiAzLCAidW5pdCI6ICJwY3MiLCAiaXRlbSI6ICJlZ2dzIn0sCiAgICBdLAogICAgInZhcmlhdGlvbnMiOiBbeyJuYW1lIjogIlZlZ2FuIiwgImNoYW5nZSI6ICJVc2UgZmxheCBlZ2dzIn0sIHsibmFtZSI6ICJDaG9jb2xhdGUiLCAiY2hhbmdlIjogIkFkZCBjb2NvYSJ9XSwKICAgICJkZXRhaWxzIjogewogICAgICAgICJkaWZmaWN1bHR5IjogImVhc3kiLAogICAgICAgICJudXRyaXRpb24iOiB7ImtjYWwiOiAzNTAsICJwcm90ZWluIjogNiwgImZhdCI6IDE0LCAiY2FyYnMiOiA0OH0sCiAgICAgICAgImVxdWlwbWVudCI6IFsib3ZlbiIsICJtaXhlciJdLAogICAgfSwKfQoKY29tcGFjdF9lZGl0b3IgPSBKc29uRWRpdG9yKAogICAgdmFsdWU9ZGljdChJTlNUQU5DRSksCiAgICBvcHRpb25zPXsic2NoZW1hIjogU0NIRU1BLCAic3RhcnR2YWwiOiBkaWN0KElOU1RBTkNFKX0sCiAgICBjb21wYWN0PVRydWUsCiAgICB3aWR0aD00NjAsCiAgICBoZWlnaHQ9NzIwLAopCmRlZmF1bHRfZWRpdG9yID0gSnNvbkVkaXRvcigKICAgIHZhbHVlPWRpY3QoSU5TVEFOQ0UpLAogICAgb3B0aW9ucz17InNjaGVtYSI6IFNDSEVNQSwgInN0YXJ0dmFsIjogZGljdChJTlNUQU5DRSl9LAogICAgd2lkdGg9NDYwLAogICAgaGVpZ2h0PTcyMCwKKQp2YWx1ZV92aWV3ID0gcG4ucGFuZS5KU09OKGNvbXBhY3RfZWRpdG9yLnBhcmFtLnZhbHVlLCBkZXB0aD0tMSwgd2lkdGg9MjgwKQoKd2lkdGhfc2xpZGVyID0gcG4ud2lkZ2V0cy5JbnRTbGlkZXIobGFiZWw9IkVkaXRvciB3aWR0aCAocHgpIiwgc3RhcnQ9MjAwLCBlbmQ9MTAwMCwgc3RlcD0xMCwgdmFsdWU9NDYwLCB3aWR0aD00MDApCgoKZGVmIF9zZXRfd2lkdGgoZXZlbnQ6IHBhcmFtLnBhcmFtZXRlcml6ZWQuRXZlbnQpIC0+IE5vbmU6CiAgICBjb21wYWN0X2VkaXRvci53aWR0aCA9IGV2ZW50Lm5ldwogICAgZGVmYXVsdF9lZGl0b3Iud2lkdGggPSBldmVudC5uZXcKCgp3aWR0aF9zbGlkZXIucGFyYW0ud2F0Y2goX3NldF93aWR0aCwgInZhbHVlIikKCmFwcCA9IHBuLkNvbHVtbigKICAgIHdpZHRoX3NsaWRlciwKICAgIHBuLlJvdygKICAgICAgICBwbi5Db2x1bW4oIiMjIyBDb21wYWN0IiwgY29tcGFjdF9lZGl0b3IpLAogICAgICAgIHBuLkNvbHVtbigiIyMjIERlZmF1bHQiLCBkZWZhdWx0X2VkaXRvciksCiAgICAgICAgcG4uQ29sdW1uKCIjIyMgVmFsdWUgKGNvbXBhY3QgZWRpdG9yKSIsIHZhbHVlX3ZpZXcpLAogICAgKSwKKQoKaWYgcG4uc3RhdGUuc2VydmVkOgogICAgYXBwLnNlcnZhYmxlKCkKCmlmIF9fbmFtZV9fID09ICJfX21haW5fXyI6CiAgICBwbi5zZXJ2ZShhcHApCg==").decode("utf-8")\ntry:\n    exec(compile(__pf_src, "jsoneditor_compact_features.py", "exec"), globals())\nexcept __PfStop:\n    pass\nexcept Exception:\n    import traceback\n    traceback.print_exc()\n\nPanelini.servable = __pf_orig["panelini"]\npn.viewable.Viewable.servable = __pf_orig["viewable"]\nif __pf_orig["pn_serve"] is not None:\n    pn.serve = __pf_orig["pn_serve"]\nif __pf_orig["io_serve"] is not None:\n    pn.io.server.serve = __pf_orig["io_serve"]\n\n\ndef __pf_flat(items):\n    out = []\n    for it in items:\n        if isinstance(it, dict):\n            out.extend(it.values())\n        elif isinstance(it, (list, tuple)):\n            out.extend(it)\n        else:\n            out.append(it)\n    return out\n\n\ndef __pf_is_view(o):\n    # Anything Panel can render: a Viewable/Viewer, or a duck-typed object exposing\n    # \`\`__panel__\`\` (e.g. a plain class like GraphDetailTool that defines __panel__).\n    return isinstance(o, (Panelini, pn.viewable.Viewable, pn.viewable.Viewer)) or hasattr(o, "__panel__")\n\n\n__pf_view = None\nfor __pf_it in __pf_flat(__pf_captured):\n    if isinstance(__pf_it, Panelini):\n        __pf_view = __pf_it\n        break\nif __pf_view is None:\n    for __pf_it in __pf_flat(__pf_captured):\n        if __pf_is_view(__pf_it):\n            __pf_view = __pf_it\n            break\nif __pf_view is None and __pf_is_view(globals().get("app")):\n    __pf_view = globals().get("app")\n\nif isinstance(__pf_view, Panelini):\n    # Collapse the left sidebar when it is empty so the embedded demo uses the full\n    # iframe width (the toggle button stays, so it can still be opened). Judged on the\n    # left sidebar alone: a demo can fill only the right one and still waste the left.\n    if not __pf_view.sidebar:\n        __pf_view.sidebar_visible = False\n    __pf_orig["panelini"](__pf_view)\nelif __pf_view is not None:\n    # pn.panel() turns Viewables, Viewers, and \`\`__panel__\`\` objects into a servable.\n    pn.panel(__pf_view).servable()\nelse:\n    pn.pane.Markdown("# Could not render this example").servable()\n\n\nawait write_doc()`)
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