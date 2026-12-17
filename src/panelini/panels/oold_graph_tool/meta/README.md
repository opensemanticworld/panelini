# Meta-schemas

Unmodified copies of the official meta-schemas. The OO-LD graph tool validates class
schemas against them in its Text tab. Monaco never fetches schemas, so every file is
registered in the editor's schema store under its `$id` (`utils.py`,
`_load_meta_store`). The OO-LD files are also registered under their
`https://oo-ld.org/latest/meta/` URI. The registered copies leave out
`$dynamicAnchor`/`$dynamicRef`, which Monaco doesn't support; the OO-LD base restates
that recursion statically, so validation is unchanged.

| Files | Source | Version |
| --- | --- | --- |
| `oold-meta-schema.json`, `oold-meta-schema-base.json`, `oold-ui-meta-schema.json` | <https://oo-ld.org/1.0.1/meta/> | OO-LD 1.0.1 |
| `json-schema-2020-12/*.json` | <https://json-schema.org/draft/2020-12/> (`schema` and `meta/*`) | JSON Schema 2020-12 |

To update, download the files again and change `_OOLD_META_VERSIONED` in
`utils.py` to the new OO-LD version.
