<template>
  <div ref="jsoneditor" id="jsoneditor" class="bootstrap-wrapper">
    <h2>{{title}}</h2>

  </div>
</template>

<script>
// Import JSONEditor and make it available globally
import { JSONEditor } from "@json-editor/json-editor";
window.JSONFormEditor = JSONEditor;

// ---------------------------------------------------------------------------
// Compact mode array editor.
// Only active when the editor was created with ``options.compact``; otherwise
// every method falls straight through to the stock json-editor behaviour.
//  - every row gets a fixed action group: up, down, insert-below, delete
//    (inapplicable actions are disabled instead of hidden, so rows line up)
//  - "delete all" moves into the array header, away from the row actions
//  - the global "+" only shows (as a placeholder) while the array is empty
// ---------------------------------------------------------------------------
const BaseArrayEditor = JSONEditor.defaults.editors.array;

class CompactArrayEditor extends BaseArrayEditor {
  _isCompact() {
    return !!(this.jsoneditor && this.jsoneditor.options.compact);
  }

  addControls() {
    super.addControls();
    if (!this._isCompact()) return;
    this.addControls_compactPart();
  }

  // Shared with the compact table editor.
  addControls_compactPart() {
    // Delete-all: into the header line, labelled, right-aligned.
    if (this.remove_all_rows_button && this.title) {
      this.header_actions = document.createElement('span');
      this.header_actions.classList.add('je-array-header-actions');
      this._addButtonText(this.remove_all_rows_button, 'Delete all');
      this.header_actions.appendChild(this.remove_all_rows_button);
      this.title.appendChild(this.header_actions);
    }
    // Add: stays below the rows, acts as the "first element" placeholder.
    if (this.add_row_button) {
      this._addButtonText(this.add_row_button, 'Add ' + this.getItemTitle());
    }
    if (this.controls) this.controls.classList.add('je-array-footer');
  }

  _addButtonText(button, text) {
    if (button.querySelector('.je-btn-text')) return;
    const span = document.createElement('span');
    span.classList.add('je-btn-text');
    span.textContent = text;
    button.appendChild(span);
  }

  addRow(value, initial) {
    const row = super.addRow(value, initial);
    if (this._isCompact()) this._buildRowActions(row, this.rows.length - 1);
    return row;
  }

  _buildRowActions(row, i) {
    if (row.je_row_actions) return;
    const actions = document.createElement('span');
    actions.classList.add('btn-group', 'je-row-actions');

    if (!this.hide_move_buttons && !row.moveup_button) {
      // json-editor never creates "move up" for the first row; add an inert one
      row.moveup_button = this._createMoveUpButton(i, null);
    }
    if (!this.hide_add_button) {
      row.insert_button = this._createInsertBelowButton(i);
    }
    [row.moveup_button, row.movedown_button, row.copy_button, row.insert_button, row.delete_button]
      .filter(Boolean)
      .forEach(btn => actions.appendChild(btn));

    // Objects/arrays: actions top-right on their header line. Scalars: next to the value.
    const isContainer = !!row.title && (row.schema.type === 'object' || row.schema.type === 'array');
    row.container.classList.add(isContainer ? 'je-row-actions-top' : 'je-row-actions-inline');
    row.container.appendChild(actions);
    row.je_row_actions = actions;
  }

  // "Insert below" clicks the (hidden) stock add-row button, so the new element gets
  // the same defaults as json-editor's own "add", then moves it to index i + 1 and
  // focuses its first input.
  _createInsertBelowButton(i) {
    const button = this.getButton('', 'add', 'button_add_row_title', [this.getItemTitle()]);
    button.classList.add('json-editor-btntype-insert');
    button.setAttribute('title', 'Insert ' + this.getItemTitle() + ' below');
    button.addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      if (button.disabled || !this.add_row_button) return;
      const before = this.rows.length;
      // Reuse the stock "add" logic (defaults, row cache, events), then move the
      // appended row up to just below row i.
      this.add_row_button.click();
      if (this.rows.length === before) return;
      const rows = this.getValue();
      const target = i + 1;
      if (target < rows.length - 1) {
        rows.splice(target, 0, rows.pop());
        this.setValue(rows);
        this.onChange(true);
      }
      const input = this.rows[target] && this.rows[target].container.querySelector('input, select, textarea');
      if (input) input.focus();
    });
    return button;
  }

  refreshValue(force) {
    super.refreshValue(force);
    if (this._isCompact()) this._refreshCompactButtons();
  }

  enable() {
    super.enable();
    if (this._isCompact()) this._refreshCompactButtons();
  }

  _refreshCompactButtons() {
    if (!this.rows || !this.controls) return;
    const enabled = this.isEnabled();
    const n = this.rows.length;
    const atMin = !!(this.schema.minItems && this.schema.minItems >= n);
    const atMax = !!(this.getMax() && this.getMax() <= n);
    const set = (btn, active) => {
      if (!btn) return;
      btn.style.display = '';
      btn.disabled = !(enabled && active);
    };

    this.rows.forEach((row, i) => {
      set(row.moveup_button, i > 0);
      set(row.movedown_button, i < n - 1);
      set(row.insert_button, !atMax);
      set(row.delete_button, !atMin);
    });

    // Placeholder "+ Add" only while empty; "Delete all" only when there is something to delete.
    const showAdd = n === 0 && !this.hide_add_button && !atMax;
    if (this.add_row_button) {
      this.add_row_button.style.display = showAdd ? '' : 'none';
      this.add_row_button.disabled = !enabled;
    }
    this.controls.style.display = showAdd && !this.collapsed ? '' : 'none';
    if (this.remove_all_rows_button) {
      const showDel = n > 0 && !atMin && !this.hide_delete_all_rows_buttons;
      this.remove_all_rows_button.style.display = showDel ? '' : 'none';
      this.remove_all_rows_button.disabled = !enabled;
    }
    if (this.delete_last_row_button) this.delete_last_row_button.style.display = 'none';
  }
}

JSONEditor.defaults.editors.array = CompactArrayEditor;

// Compact mode table editor ("format": "table"): the same row actions as the list
// editor (up, down, copy, insert-below, delete), placed in the row's last cell.
const BaseTableEditor = JSONEditor.defaults.editors.table;

class CompactTableEditor extends BaseTableEditor {
  _isCompact() {
    return !!(this.jsoneditor && this.jsoneditor.options.compact);
  }

  addControls() {
    super.addControls();
    if (!this._isCompact()) return;
    if (this.table) this.table.classList.add('je-compact-table');
    CompactArrayEditor.prototype.addControls_compactPart.call(this);
  }

  addRow(value) {
    const row = super.addRow(value);
    if (this._isCompact()) this._buildTableRowActions(row, this.rows.length - 1);
    return row;
  }

  _buildTableRowActions(row, i) {
    const holder = row.table_controls;
    if (!holder || row.je_row_actions) return;
    if (!this.hide_move_buttons && !row.moveup_button) {
      // The stock table also has no "move up" on the first row; add an inert one.
      row.moveup_button = this._createMoveUpButton(i, holder);
    }
    if (!this.hide_add_button) row.insert_button = this._createInsertBelowButton(i);
    holder.classList.add('je-row-actions');
    [row.moveup_button, row.movedown_button, row.copy_button, row.insert_button, row.delete_button]
      .filter(Boolean)
      .forEach(btn => holder.appendChild(btn));
    row.je_row_actions = holder;
  }

  refreshRowButtons() {
    super.refreshRowButtons();
    if (!this._isCompact()) return;
    // Keep the actions column: disabled buttons instead of a column that comes and goes.
    this.rows.forEach(row => { if (row.controls_cell) row.controls_cell.style.display = ''; });
    this._refreshCompactButtons();
  }

  enable() {
    super.enable();
    if (this._isCompact()) this._refreshCompactButtons();
  }
}
['_addButtonText', '_createInsertBelowButton', '_refreshCompactButtons'].forEach(name => {
  CompactTableEditor.prototype[name] = CompactArrayEditor.prototype[name];
});

JSONEditor.defaults.editors.table = CompactTableEditor;

// Compact mode object editor: the anonymous "properties" icon gets a quiet outlined
// style and a tooltip that explains it ("Select properties (n of m shown)").
const BaseObjectEditor = JSONEditor.defaults.editors.object;

class CompactObjectEditor extends BaseObjectEditor {
  refreshAddProperties() {
    super.refreshAddProperties();
    this._updatePropertiesButton();
  }

  postBuild() {
    super.postBuild();
    this._updatePropertiesButton();
  }

  setValue(value, initial) {
    super.setValue(value, initial);
    this._updatePropertiesButton();
  }

  // Both modes: with "format": "categories", json-editor rebuilds the tab bar on
  // every value change and then activates the first tab, so checking a box in the
  // third tab jumped back to "Basic". Keep the tab that was active.
  layoutEditors() {
    const isCategories = this.format === 'categories' && this.tabs_holder;
    const active = isCategories ? this.tabs_holder.querySelector('.nav-link.active, .active > .nav-link') : null;
    const activeText = active ? active.textContent.trim() : null;
    super.layoutEditors();
    if (!activeText || !this.tabs_holder) return;
    const again = [...this.tabs_holder.querySelectorAll('.nav-link')]
      .find(link => link.textContent.trim() === activeText);
    if (again && !again.classList.contains('active')) again.click();
  }

  _updatePropertiesButton() {
    const button = this.addproperty_button;
    if (!button || !(this.jsoneditor && this.jsoneditor.options.compact)) return;
    const keys = Object.keys(this.cached_editors || {});
    const shown = keys.filter(k => this.editors && k in this.editors).length;
    const tip = keys.length
      ? `Select properties (${shown} of ${keys.length} shown)`
      : 'Select properties';
    button.setAttribute('title', tip);
    button.setAttribute('aria-label', tip);
    button.classList.add('je-fields-button');
  }
}

JSONEditor.defaults.editors.object = CompactObjectEditor;

// ---------------------------------------------------------------------------
// Free-form objects (both modes): an object schema without declared properties
// (e.g. a JSON-LD "@context") is edited as an object whose keys are free. Under
// ``no_additional_properties`` the object editor would refuse its keys and drop the
// existing ones, so such objects are marked to allow additional properties. Their
// values have no schema; see the "any value" variants of the type switcher below.
// ---------------------------------------------------------------------------

function isFreeformObjectSchema(schema) {
  if (!schema || schema.type !== 'object') return false;
  const hasProps = schema.properties && Object.keys(schema.properties).length > 0;
  const hasPattern = schema.patternProperties && Object.keys(schema.patternProperties).length > 0;
  const typedAdditional = schema.additionalProperties && typeof schema.additionalProperties === 'object';
  return !hasProps && !hasPattern && !typedAdditional && schema.additionalProperties !== false;
}

// Returns a copy of the schema in which every free-form object explicitly allows
// additional properties. Data-valued keywords (default, const, ..., and the JSON-LD
// "@context" of an OO-LD schema) are copied as they are. Keywords holding a map of
// named sub-schemas are walked entry by entry, whatever the names are (a property
// may well be called "@context").
const NON_SCHEMA_KEYS = new Set(['default', 'const', 'enum', 'examples', 'startval', '@context']);
const SCHEMA_MAP_KEYS = new Set([
  'properties', 'patternProperties', 'definitions', '$defs', 'dependentSchemas',
]);

function markFreeformObjects(node) {
  if (Array.isArray(node)) return node.map(markFreeformObjects);
  if (!node || typeof node !== 'object') return node;
  const out = {};
  for (const [key, val] of Object.entries(node)) {
    if (NON_SCHEMA_KEYS.has(key)) {
      out[key] = val;
    } else if (SCHEMA_MAP_KEYS.has(key) && val && typeof val === 'object' && !Array.isArray(val)) {
      out[key] = Object.fromEntries(Object.entries(val).map(([name, sub]) => [name, markFreeformObjects(sub)]));
    } else {
      out[key] = markFreeformObjects(val);
    }
  }
  if (isFreeformObjectSchema(out) && out.additionalProperties === undefined) {
    out.additionalProperties = true;
  }
  return out;
}

// ---------------------------------------------------------------------------
// Compact mode type switcher (anyOf/oneOf with several types). The choice changes
// the field's shape rather than a value, so it is a small control next to the field
// name (like the "select properties" button). The row acts as the header of the
// chosen variant: an object variant's own properties button moves into it.
// ---------------------------------------------------------------------------
const BaseMultipleEditor = JSONEditor.defaults.editors.multiple;

// A value without a schema (e.g. a key of a free-form object) offers every type.
// Its object and array variants are free-form too, so a nested object is shown as
// an object (not as text) and its keys are kept: without this the bare
// ``{type: 'object'}`` variant fails validation under ``no_additional_properties``
// and the switcher falls back to showing the object as a string.
const ANY_VALUE_VARIANTS = {
  object: { type: 'object', additionalProperties: true },
  array: { type: 'array', items: {} },
};

function isUntypedSchema(schema) {
  return !schema.oneOf && !schema.anyOf && !schema.if && (!schema.type || schema.type === 'any');
}

class CompactMultipleEditor extends BaseMultipleEditor {
  preBuild() {
    const untyped = isUntypedSchema(this.schema);
    super.preBuild();
    if (!untyped) return;
    this.types = this.types.map(type => ANY_VALUE_VARIANTS[type] || type);
    this.display_text = this.getDisplayText(this.types);
  }

  build() {
    super.build();
    if (!(this.jsoneditor && this.jsoneditor.options.compact) || !this.switcher) return;
    const row = document.createElement('div');
    row.classList.add('form-group', 'je-switcher-row');
    const label = document.createElement('label');
    label.classList.add('form-label');
    label.textContent = this.getTitle();
    label.setAttribute('for', this.switcher.getAttribute('id'));
    row.appendChild(label);
    row.appendChild(this.switcher);
    this.switcher.setAttribute('title', 'Choose the kind of value');
    this.variant_controls_slot = document.createElement('span');
    this.variant_controls_slot.classList.add('je-switcher-variant-controls');
    row.appendChild(this.variant_controls_slot);
    if (this.schema.description) {
      const desc = document.createElement('small');
      desc.classList.add('form-text', 'd-block');
      desc.textContent = this.translateProperty(this.schema.description);
      row.appendChild(desc);
    }
    if (this.header && this.header.parentNode) this.header.parentNode.removeChild(this.header);
    this.container.insertBefore(row, this.editor_holder);
    this.container.classList.add('je-switcher-container');
    this.switcher_row = row;
    this._syncVariantControls();
  }

  switchEditor(i) {
    super.switchEditor(i);
    if (this.switcher_row) this._syncVariantControls();
  }

  // Show the chosen variant's header controls (e.g. "select properties") in the
  // switcher row; controls of the other variants go back to their own editor.
  _syncVariantControls() {
    (this.editors || []).forEach((editor, type) => {
      const controls = editor && editor.controls;
      if (!controls || !(editor.addproperty_button)) return;
      if (type === this.type) {
        if (controls.parentNode !== this.variant_controls_slot) {
          editor.je_controls_home = controls.parentNode;
          this.variant_controls_slot.appendChild(controls);
        }
      } else if (editor.je_controls_home && controls.parentNode === this.variant_controls_slot) {
        editor.je_controls_home.appendChild(controls);
      }
    });
  }
}

JSONEditor.defaults.editors.multiple = CompactMultipleEditor;

export default {
  name: 'dm-json-form3',
  components: {},

  props: {
    options: {
      type: Object,
    },
    schema: {
      type: Object,
    },
    data: {
      type: Object,
    },
    enabled: {
      type: Boolean,
      default: true
    },
    ready: {
      type: Boolean,
      default: false
    },
    title: {
      type: String,
      default: ""
    },
  },

  methods: {
    init() {
      console.debug("init: ", this.$el);
      this.editor.on('ready', () => {
        // Now the api methods will be available
        console.debug("JSONEditor is ready");
        this._ensureDescriptions();
        this.$emit('ready', true)
      });

      this.editor.on('change' , () => {
        let value = this.editor.getValue();
        // handle empty value of schema is empty
        if (value === "") value = null;
        this.$emit('change' , value)
      })
    },
    setValue(val) {
      console.debug("setValue: ", val);
      if (this.editor) {
        // The value we just committed echoes back here; re-applying it would rewrite the
        // input the user is still typing into (dropping characters such as a trailing ".").
        if (JSON.stringify(this.editor.getValue()) === JSON.stringify(val)) return;
        this.editor.setValue(val);
      } else {
        console.warn("Editor not initialized yet, skipping data update")
      }
    },
    setOptions(options) {
      console.debug("setOptions: ", options);
      if (this.editor) {
        this.editor.destroy();
      }
      this._options = {...this._options, ...options}
      this._applyCompactClass();
      this.editor = new JSONEditor(this.$el, this._prepareOptions(this._options));
      this.$emit('ready', false)
      this.init();
    },
    _prepareOptions(options) {
      // Free-form objects must accept their keys; otherwise the validator rejects them
      // under ``no_additional_properties`` (see markFreeformObjects).
      if (!options || !options.schema) return options;
      return { ...options, schema: markFreeformObjects(options.schema) };
    },
    _applyCompactClass() {
      if (this._options && this._options.compact) {
        this.$el.classList.add('je-compact');
      } else {
        this.$el.classList.remove('je-compact');
      }
    },
    _ensureDescriptions() {
      if (!this._options || !this._options.compact) return;
      this.$el.querySelectorAll('.form-group').forEach(group => {
        if (group.querySelector('.form-text')) return;
        const label = group.querySelector('.form-label, label');
        const key = label ? label.textContent.trim() : '?';
        const desc = document.createElement('small');
        desc.classList.add('form-text', 'd-block');
        desc.textContent = 'No description available for “' + key + '”';
        group.appendChild(desc);
      });
    },
    setSchema(schema) {
      console.debug("setSchema: ", schema);
      var startval = null;
      if (this.editor) {
        // keep the current value if the editor is already initialized
        startval = this.editor.getValue();
        this.editor.destroy();
      }
      this._options = {...this._options, schema: schema, startval: startval};
      this.editor = new JSONEditor(this.$el, this._prepareOptions(this._options));
      this.$emit('ready', false)
      this.init();
    },
  },

  mounted() {
    // default options
    this._options = {...{
      "theme": "bootstrap5",
      "iconlib": "spectre",
      "object_background": "", // prevent forced bg-light class
      "remove_button_labels": true,
      "ajax": true,
      "ajax_cache_responses": false,
      "disable_collapse": false,
      "disable_edit_json": true,
      "disable_properties": false,
      "use_default_values": true,
      "required_by_default": false,
      "display_required_only": true,
      "show_opt_in": false,
      "show_errors": "always",
      "disable_array_reorder": false,
      "disable_array_delete_all_rows": false,
      "disable_array_delete_last_row": false,
      "keep_oneof_values": false,
      "no_additional_properties": true,
      "case_sensitive_property_search": false,
      //"form_name_root": "this.jsonschema.getSchema().id",
      //"user_language": "this.config.lang"
    }, ...this.options}

    this._applyCompactClass();

    console.debug("Options: ", this._options)
    this.editor = new JSONEditor(this.$el, this._prepareOptions(this._options));
    console.debug("Editor: ", this.editor)

    this.init();

    // json-editor only validates and commits text/number inputs on the native `change` event,
    // i.e. on blur. Validation messages that vanish at that moment shift the layout while the
    // pointer is pressed on a button below ("Apply"), so the click is lost, and the button
    // can see a stale value. Commit shortly after the user stops typing instead.
    let commitTimer = null;
    this.$el.addEventListener('input', (event) => {
      const target = event.target;
      if (!event.isTrusted || !target || !target.matches) return;
      if (!target.matches('textarea, input:not([type=checkbox]):not([type=radio]):not([type=file]):not([type=range])')) return;
      clearTimeout(commitTimer);
      commitTimer = setTimeout(() => target.dispatchEvent(new Event('change', { bubbles: true })), 150);
    });

  },

  emits: ['onChange', 'onReady'],
};
</script>
