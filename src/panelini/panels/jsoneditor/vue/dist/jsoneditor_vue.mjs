/**
* @vue/shared v3.5.13
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
/*! #__NO_SIDE_EFFECTS__ */
// @__NO_SIDE_EFFECTS__
function ua(l) {
  const u = /* @__PURE__ */ Object.create(null);
  for (const f of l.split(",")) u[f] = 1;
  return (f) => f in u;
}
const ce = {}, ui = [], un = () => {
}, Xp = () => !1, xo = (l) => l.charCodeAt(0) === 111 && l.charCodeAt(1) === 110 && // uppercase letter
(l.charCodeAt(2) > 122 || l.charCodeAt(2) < 97), ha = (l) => l.startsWith("onUpdate:"), Pe = Object.assign, da = (l, u) => {
  const f = l.indexOf(u);
  f > -1 && l.splice(f, 1);
}, tf = Object.prototype.hasOwnProperty, Zt = (l, u) => tf.call(l, u), Dt = Array.isArray, hi = (l) => Oo(l) === "[object Map]", Oc = (l) => Oo(l) === "[object Set]", Ht = (l) => typeof l == "function", me = (l) => typeof l == "string", Wn = (l) => typeof l == "symbol", de = (l) => l !== null && typeof l == "object", Cc = (l) => (de(l) || Ht(l)) && Ht(l.then) && Ht(l.catch), Ec = Object.prototype.toString, Oo = (l) => Ec.call(l), ef = (l) => Oo(l).slice(8, -1), Sc = (l) => Oo(l) === "[object Object]", pa = (l) => me(l) && l !== "NaN" && l[0] !== "-" && "" + parseInt(l, 10) === l, Li = /* @__PURE__ */ ua(
  // the leading comma is intentional so empty string "" is also included
  ",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"
), Co = (l) => {
  const u = /* @__PURE__ */ Object.create(null);
  return (f) => u[f] || (u[f] = l(f));
}, nf = /-(\w)/g, Jn = Co(
  (l) => l.replace(nf, (u, f) => f ? f.toUpperCase() : "")
), rf = /\B([A-Z])/g, wr = Co(
  (l) => l.replace(rf, "-$1").toLowerCase()
), Pc = Co((l) => l.charAt(0).toUpperCase() + l.slice(1)), Hs = Co(
  (l) => l ? `on${Pc(l)}` : ""
), vr = (l, u) => !Object.is(l, u), zs = (l, ...u) => {
  for (let f = 0; f < l.length; f++)
    l[f](...u);
}, Tc = (l, u, f, g = !1) => {
  Object.defineProperty(l, u, {
    configurable: !0,
    enumerable: !1,
    writable: g,
    value: f
  });
}, of = (l) => {
  const u = parseFloat(l);
  return isNaN(u) ? l : u;
};
let Ql;
const Eo = () => Ql || (Ql = typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {});
function fa(l) {
  if (Dt(l)) {
    const u = {};
    for (let f = 0; f < l.length; f++) {
      const g = l[f], w = me(g) ? cf(g) : fa(g);
      if (w)
        for (const C in w)
          u[C] = w[C];
    }
    return u;
  } else if (me(l) || de(l))
    return l;
}
const sf = /;(?![^(]*\))/g, af = /:([^]+)/, lf = /\/\*[^]*?\*\//g;
function cf(l) {
  const u = {};
  return l.replace(lf, "").split(sf).forEach((f) => {
    if (f) {
      const g = f.split(af);
      g.length > 1 && (u[g[0].trim()] = g[1].trim());
    }
  }), u;
}
function ya(l) {
  let u = "";
  if (me(l))
    u = l;
  else if (Dt(l))
    for (let f = 0; f < l.length; f++) {
      const g = ya(l[f]);
      g && (u += g + " ");
    }
  else if (de(l))
    for (const f in l)
      l[f] && (u += f + " ");
  return u.trim();
}
const uf = "itemscope,allowfullscreen,formnovalidate,ismap,nomodule,novalidate,readonly", hf = /* @__PURE__ */ ua(uf);
function Lc(l) {
  return !!l || l === "";
}
const Ac = (l) => !!(l && l.__v_isRef === !0), Rc = (l) => me(l) ? l : l == null ? "" : Dt(l) || de(l) && (l.toString === Ec || !Ht(l.toString)) ? Ac(l) ? Rc(l.value) : JSON.stringify(l, Ic, 2) : String(l), Ic = (l, u) => Ac(u) ? Ic(l, u.value) : hi(u) ? {
  [`Map(${u.size})`]: [...u.entries()].reduce(
    (f, [g, w], C) => (f[qs(g, C) + " =>"] = w, f),
    {}
  )
} : Oc(u) ? {
  [`Set(${u.size})`]: [...u.values()].map((f) => qs(f))
} : Wn(u) ? qs(u) : de(u) && !Dt(u) && !Sc(u) ? String(u) : u, qs = (l, u = "") => {
  var f;
  return (
    // Symbol.description in es2019+ so we need to cast here to pass
    // the lib: es2016 check
    Wn(l) ? `Symbol(${(f = l.description) != null ? f : u})` : l
  );
};
/**
* @vue/reactivity v3.5.13
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let Re;
class df {
  constructor(u = !1) {
    this.detached = u, this._active = !0, this.effects = [], this.cleanups = [], this._isPaused = !1, this.parent = Re, !u && Re && (this.index = (Re.scopes || (Re.scopes = [])).push(
      this
    ) - 1);
  }
  get active() {
    return this._active;
  }
  pause() {
    if (this._active) {
      this._isPaused = !0;
      let u, f;
      if (this.scopes)
        for (u = 0, f = this.scopes.length; u < f; u++)
          this.scopes[u].pause();
      for (u = 0, f = this.effects.length; u < f; u++)
        this.effects[u].pause();
    }
  }
  /**
   * Resumes the effect scope, including all child scopes and effects.
   */
  resume() {
    if (this._active && this._isPaused) {
      this._isPaused = !1;
      let u, f;
      if (this.scopes)
        for (u = 0, f = this.scopes.length; u < f; u++)
          this.scopes[u].resume();
      for (u = 0, f = this.effects.length; u < f; u++)
        this.effects[u].resume();
    }
  }
  run(u) {
    if (this._active) {
      const f = Re;
      try {
        return Re = this, u();
      } finally {
        Re = f;
      }
    }
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  on() {
    Re = this;
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  off() {
    Re = this.parent;
  }
  stop(u) {
    if (this._active) {
      this._active = !1;
      let f, g;
      for (f = 0, g = this.effects.length; f < g; f++)
        this.effects[f].stop();
      for (this.effects.length = 0, f = 0, g = this.cleanups.length; f < g; f++)
        this.cleanups[f]();
      if (this.cleanups.length = 0, this.scopes) {
        for (f = 0, g = this.scopes.length; f < g; f++)
          this.scopes[f].stop(!0);
        this.scopes.length = 0;
      }
      if (!this.detached && this.parent && !u) {
        const w = this.parent.scopes.pop();
        w && w !== this && (this.parent.scopes[this.index] = w, w.index = this.index);
      }
      this.parent = void 0;
    }
  }
}
function pf() {
  return Re;
}
let le;
const Us = /* @__PURE__ */ new WeakSet();
class Bc {
  constructor(u) {
    this.fn = u, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, Re && Re.active && Re.effects.push(this);
  }
  pause() {
    this.flags |= 64;
  }
  resume() {
    this.flags & 64 && (this.flags &= -65, Us.has(this) && (Us.delete(this), this.trigger()));
  }
  /**
   * @internal
   */
  notify() {
    this.flags & 2 && !(this.flags & 32) || this.flags & 8 || Fc(this);
  }
  run() {
    if (!(this.flags & 1))
      return this.fn();
    this.flags |= 2, Xl(this), Dc(this);
    const u = le, f = We;
    le = this, We = !0;
    try {
      return this.fn();
    } finally {
      Mc(this), le = u, We = f, this.flags &= -3;
    }
  }
  stop() {
    if (this.flags & 1) {
      for (let u = this.deps; u; u = u.nextDep)
        va(u);
      this.deps = this.depsTail = void 0, Xl(this), this.onStop && this.onStop(), this.flags &= -2;
    }
  }
  trigger() {
    this.flags & 64 ? Us.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
  }
  /**
   * @internal
   */
  runIfDirty() {
    Xs(this) && this.run();
  }
  get dirty() {
    return Xs(this);
  }
}
let Nc = 0, Ai, Ri;
function Fc(l, u = !1) {
  if (l.flags |= 8, u) {
    l.next = Ri, Ri = l;
    return;
  }
  l.next = Ai, Ai = l;
}
function ma() {
  Nc++;
}
function ba() {
  if (--Nc > 0)
    return;
  if (Ri) {
    let u = Ri;
    for (Ri = void 0; u; ) {
      const f = u.next;
      u.next = void 0, u.flags &= -9, u = f;
    }
  }
  let l;
  for (; Ai; ) {
    let u = Ai;
    for (Ai = void 0; u; ) {
      const f = u.next;
      if (u.next = void 0, u.flags &= -9, u.flags & 1)
        try {
          u.trigger();
        } catch (g) {
          l || (l = g);
        }
      u = f;
    }
  }
  if (l) throw l;
}
function Dc(l) {
  for (let u = l.deps; u; u = u.nextDep)
    u.version = -1, u.prevActiveLink = u.dep.activeLink, u.dep.activeLink = u;
}
function Mc(l) {
  let u, f = l.depsTail, g = f;
  for (; g; ) {
    const w = g.prevDep;
    g.version === -1 ? (g === f && (f = w), va(g), ff(g)) : u = g, g.dep.activeLink = g.prevActiveLink, g.prevActiveLink = void 0, g = w;
  }
  l.deps = u, l.depsTail = f;
}
function Xs(l) {
  for (let u = l.deps; u; u = u.nextDep)
    if (u.dep.version !== u.version || u.dep.computed && (Vc(u.dep.computed) || u.dep.version !== u.version))
      return !0;
  return !!l._dirty;
}
function Vc(l) {
  if (l.flags & 4 && !(l.flags & 16) || (l.flags &= -17, l.globalVersion === Di))
    return;
  l.globalVersion = Di;
  const u = l.dep;
  if (l.flags |= 2, u.version > 0 && !l.isSSR && l.deps && !Xs(l)) {
    l.flags &= -3;
    return;
  }
  const f = le, g = We;
  le = l, We = !0;
  try {
    Dc(l);
    const w = l.fn(l._value);
    (u.version === 0 || vr(w, l._value)) && (l._value = w, u.version++);
  } catch (w) {
    throw u.version++, w;
  } finally {
    le = f, We = g, Mc(l), l.flags &= -3;
  }
}
function va(l, u = !1) {
  const { dep: f, prevSub: g, nextSub: w } = l;
  if (g && (g.nextSub = w, l.prevSub = void 0), w && (w.prevSub = g, l.nextSub = void 0), f.subs === l && (f.subs = g, !g && f.computed)) {
    f.computed.flags &= -5;
    for (let C = f.computed.deps; C; C = C.nextDep)
      va(C, !0);
  }
  !u && !--f.sc && f.map && f.map.delete(f.key);
}
function ff(l) {
  const { prevDep: u, nextDep: f } = l;
  u && (u.nextDep = f, l.prevDep = void 0), f && (f.prevDep = u, l.nextDep = void 0);
}
let We = !0;
const Hc = [];
function Kn() {
  Hc.push(We), We = !1;
}
function Yn() {
  const l = Hc.pop();
  We = l === void 0 ? !0 : l;
}
function Xl(l) {
  const { cleanup: u } = l;
  if (l.cleanup = void 0, u) {
    const f = le;
    le = void 0;
    try {
      u();
    } finally {
      le = f;
    }
  }
}
let Di = 0;
class yf {
  constructor(u, f) {
    this.sub = u, this.dep = f, this.version = f.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
  }
}
class zc {
  constructor(u) {
    this.computed = u, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0;
  }
  track(u) {
    if (!le || !We || le === this.computed)
      return;
    let f = this.activeLink;
    if (f === void 0 || f.sub !== le)
      f = this.activeLink = new yf(le, this), le.deps ? (f.prevDep = le.depsTail, le.depsTail.nextDep = f, le.depsTail = f) : le.deps = le.depsTail = f, qc(f);
    else if (f.version === -1 && (f.version = this.version, f.nextDep)) {
      const g = f.nextDep;
      g.prevDep = f.prevDep, f.prevDep && (f.prevDep.nextDep = g), f.prevDep = le.depsTail, f.nextDep = void 0, le.depsTail.nextDep = f, le.depsTail = f, le.deps === f && (le.deps = g);
    }
    return f;
  }
  trigger(u) {
    this.version++, Di++, this.notify(u);
  }
  notify(u) {
    ma();
    try {
      for (let f = this.subs; f; f = f.prevSub)
        f.sub.notify() && f.sub.dep.notify();
    } finally {
      ba();
    }
  }
}
function qc(l) {
  if (l.dep.sc++, l.sub.flags & 4) {
    const u = l.dep.computed;
    if (u && !l.dep.subs) {
      u.flags |= 20;
      for (let g = u.deps; g; g = g.nextDep)
        qc(g);
    }
    const f = l.dep.subs;
    f !== l && (l.prevSub = f, f && (f.nextSub = l)), l.dep.subs = l;
  }
}
const ta = /* @__PURE__ */ new WeakMap(), gr = Symbol(
  ""
), ea = Symbol(
  ""
), Mi = Symbol(
  ""
);
function _e(l, u, f) {
  if (We && le) {
    let g = ta.get(l);
    g || ta.set(l, g = /* @__PURE__ */ new Map());
    let w = g.get(f);
    w || (g.set(f, w = new zc()), w.map = g, w.key = f), w.track();
  }
}
function kn(l, u, f, g, w, C) {
  const d = ta.get(l);
  if (!d) {
    Di++;
    return;
  }
  const _ = (a) => {
    a && a.trigger();
  };
  if (ma(), u === "clear")
    d.forEach(_);
  else {
    const a = Dt(l), p = a && pa(f);
    if (a && f === "length") {
      const y = Number(g);
      d.forEach((m, v) => {
        (v === "length" || v === Mi || !Wn(v) && v >= y) && _(m);
      });
    } else
      switch ((f !== void 0 || d.has(void 0)) && _(d.get(f)), p && _(d.get(Mi)), u) {
        case "add":
          a ? p && _(d.get("length")) : (_(d.get(gr)), hi(l) && _(d.get(ea)));
          break;
        case "delete":
          a || (_(d.get(gr)), hi(l) && _(d.get(ea)));
          break;
        case "set":
          hi(l) && _(d.get(gr));
          break;
      }
  }
  ba();
}
function li(l) {
  const u = ie(l);
  return u === l ? u : (_e(u, "iterate", Mi), hn(l) ? u : u.map(Ie));
}
function ga(l) {
  return _e(l = ie(l), "iterate", Mi), l;
}
const mf = {
  __proto__: null,
  [Symbol.iterator]() {
    return $s(this, Symbol.iterator, Ie);
  },
  concat(...l) {
    return li(this).concat(
      ...l.map((u) => Dt(u) ? li(u) : u)
    );
  },
  entries() {
    return $s(this, "entries", (l) => (l[1] = Ie(l[1]), l));
  },
  every(l, u) {
    return _n(this, "every", l, u, void 0, arguments);
  },
  filter(l, u) {
    return _n(this, "filter", l, u, (f) => f.map(Ie), arguments);
  },
  find(l, u) {
    return _n(this, "find", l, u, Ie, arguments);
  },
  findIndex(l, u) {
    return _n(this, "findIndex", l, u, void 0, arguments);
  },
  findLast(l, u) {
    return _n(this, "findLast", l, u, Ie, arguments);
  },
  findLastIndex(l, u) {
    return _n(this, "findLastIndex", l, u, void 0, arguments);
  },
  // flat, flatMap could benefit from ARRAY_ITERATE but are not straight-forward to implement
  forEach(l, u) {
    return _n(this, "forEach", l, u, void 0, arguments);
  },
  includes(...l) {
    return Gs(this, "includes", l);
  },
  indexOf(...l) {
    return Gs(this, "indexOf", l);
  },
  join(l) {
    return li(this).join(l);
  },
  // keys() iterator only reads `length`, no optimisation required
  lastIndexOf(...l) {
    return Gs(this, "lastIndexOf", l);
  },
  map(l, u) {
    return _n(this, "map", l, u, void 0, arguments);
  },
  pop() {
    return Si(this, "pop");
  },
  push(...l) {
    return Si(this, "push", l);
  },
  reduce(l, ...u) {
    return tc(this, "reduce", l, u);
  },
  reduceRight(l, ...u) {
    return tc(this, "reduceRight", l, u);
  },
  shift() {
    return Si(this, "shift");
  },
  // slice could use ARRAY_ITERATE but also seems to beg for range tracking
  some(l, u) {
    return _n(this, "some", l, u, void 0, arguments);
  },
  splice(...l) {
    return Si(this, "splice", l);
  },
  toReversed() {
    return li(this).toReversed();
  },
  toSorted(l) {
    return li(this).toSorted(l);
  },
  toSpliced(...l) {
    return li(this).toSpliced(...l);
  },
  unshift(...l) {
    return Si(this, "unshift", l);
  },
  values() {
    return $s(this, "values", Ie);
  }
};
function $s(l, u, f) {
  const g = ga(l), w = g[u]();
  return g !== l && !hn(l) && (w._next = w.next, w.next = () => {
    const C = w._next();
    return C.value && (C.value = f(C.value)), C;
  }), w;
}
const bf = Array.prototype;
function _n(l, u, f, g, w, C) {
  const d = ga(l), _ = d !== l && !hn(l), a = d[u];
  if (a !== bf[u]) {
    const m = a.apply(l, C);
    return _ ? Ie(m) : m;
  }
  let p = f;
  d !== l && (_ ? p = function(m, v) {
    return f.call(this, Ie(m), v, l);
  } : f.length > 2 && (p = function(m, v) {
    return f.call(this, m, v, l);
  }));
  const y = a.call(d, p, g);
  return _ && w ? w(y) : y;
}
function tc(l, u, f, g) {
  const w = ga(l);
  let C = f;
  return w !== l && (hn(l) ? f.length > 3 && (C = function(d, _, a) {
    return f.call(this, d, _, a, l);
  }) : C = function(d, _, a) {
    return f.call(this, d, Ie(_), a, l);
  }), w[u](C, ...g);
}
function Gs(l, u, f) {
  const g = ie(l);
  _e(g, "iterate", Mi);
  const w = g[u](...f);
  return (w === -1 || w === !1) && ka(f[0]) ? (f[0] = ie(f[0]), g[u](...f)) : w;
}
function Si(l, u, f = []) {
  Kn(), ma();
  const g = ie(l)[u].apply(l, f);
  return ba(), Yn(), g;
}
const vf = /* @__PURE__ */ ua("__proto__,__v_isRef,__isVue"), Uc = new Set(
  /* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((l) => l !== "arguments" && l !== "caller").map((l) => Symbol[l]).filter(Wn)
);
function gf(l) {
  Wn(l) || (l = String(l));
  const u = ie(this);
  return _e(u, "has", l), u.hasOwnProperty(l);
}
class $c {
  constructor(u = !1, f = !1) {
    this._isReadonly = u, this._isShallow = f;
  }
  get(u, f, g) {
    if (f === "__v_skip") return u.__v_skip;
    const w = this._isReadonly, C = this._isShallow;
    if (f === "__v_isReactive")
      return !w;
    if (f === "__v_isReadonly")
      return w;
    if (f === "__v_isShallow")
      return C;
    if (f === "__v_raw")
      return g === (w ? C ? Pf : Kc : C ? Wc : Jc).get(u) || // receiver is not the reactive proxy, but has the same prototype
      // this means the receiver is a user proxy of the reactive proxy
      Object.getPrototypeOf(u) === Object.getPrototypeOf(g) ? u : void 0;
    const d = Dt(u);
    if (!w) {
      let a;
      if (d && (a = mf[f]))
        return a;
      if (f === "hasOwnProperty")
        return gf;
    }
    const _ = Reflect.get(
      u,
      f,
      // if this is a proxy wrapping a ref, return methods using the raw ref
      // as receiver so that we don't have to call `toRaw` on the ref in all
      // its class methods
      Ee(u) ? u : g
    );
    return (Wn(f) ? Uc.has(f) : vf(f)) || (w || _e(u, "get", f), C) ? _ : Ee(_) ? d && pa(f) ? _ : _.value : de(_) ? w ? Yc(_) : wa(_) : _;
  }
}
class Gc extends $c {
  constructor(u = !1) {
    super(!1, u);
  }
  set(u, f, g, w) {
    let C = u[f];
    if (!this._isShallow) {
      const a = fi(C);
      if (!hn(g) && !fi(g) && (C = ie(C), g = ie(g)), !Dt(u) && Ee(C) && !Ee(g))
        return a ? !1 : (C.value = g, !0);
    }
    const d = Dt(u) && pa(f) ? Number(f) < u.length : Zt(u, f), _ = Reflect.set(
      u,
      f,
      g,
      Ee(u) ? u : w
    );
    return u === ie(w) && (d ? vr(g, C) && kn(u, "set", f, g) : kn(u, "add", f, g)), _;
  }
  deleteProperty(u, f) {
    const g = Zt(u, f);
    u[f];
    const w = Reflect.deleteProperty(u, f);
    return w && g && kn(u, "delete", f, void 0), w;
  }
  has(u, f) {
    const g = Reflect.has(u, f);
    return (!Wn(f) || !Uc.has(f)) && _e(u, "has", f), g;
  }
  ownKeys(u) {
    return _e(
      u,
      "iterate",
      Dt(u) ? "length" : gr
    ), Reflect.ownKeys(u);
  }
}
class _f extends $c {
  constructor(u = !1) {
    super(!0, u);
  }
  set(u, f) {
    return !0;
  }
  deleteProperty(u, f) {
    return !0;
  }
}
const wf = /* @__PURE__ */ new Gc(), jf = /* @__PURE__ */ new _f(), kf = /* @__PURE__ */ new Gc(!0);
const na = (l) => l, uo = (l) => Reflect.getPrototypeOf(l);
function xf(l, u, f) {
  return function(...g) {
    const w = this.__v_raw, C = ie(w), d = hi(C), _ = l === "entries" || l === Symbol.iterator && d, a = l === "keys" && d, p = w[l](...g), y = f ? na : u ? ra : Ie;
    return !u && _e(
      C,
      "iterate",
      a ? ea : gr
    ), {
      // iterator protocol
      next() {
        const { value: m, done: v } = p.next();
        return v ? { value: m, done: v } : {
          value: _ ? [y(m[0]), y(m[1])] : y(m),
          done: v
        };
      },
      // iterable protocol
      [Symbol.iterator]() {
        return this;
      }
    };
  };
}
function ho(l) {
  return function(...u) {
    return l === "delete" ? !1 : l === "clear" ? void 0 : this;
  };
}
function Of(l, u) {
  const f = {
    get(w) {
      const C = this.__v_raw, d = ie(C), _ = ie(w);
      l || (vr(w, _) && _e(d, "get", w), _e(d, "get", _));
      const { has: a } = uo(d), p = u ? na : l ? ra : Ie;
      if (a.call(d, w))
        return p(C.get(w));
      if (a.call(d, _))
        return p(C.get(_));
      C !== d && C.get(w);
    },
    get size() {
      const w = this.__v_raw;
      return !l && _e(ie(w), "iterate", gr), Reflect.get(w, "size", w);
    },
    has(w) {
      const C = this.__v_raw, d = ie(C), _ = ie(w);
      return l || (vr(w, _) && _e(d, "has", w), _e(d, "has", _)), w === _ ? C.has(w) : C.has(w) || C.has(_);
    },
    forEach(w, C) {
      const d = this, _ = d.__v_raw, a = ie(_), p = u ? na : l ? ra : Ie;
      return !l && _e(a, "iterate", gr), _.forEach((y, m) => w.call(C, p(y), p(m), d));
    }
  };
  return Pe(
    f,
    l ? {
      add: ho("add"),
      set: ho("set"),
      delete: ho("delete"),
      clear: ho("clear")
    } : {
      add(w) {
        !u && !hn(w) && !fi(w) && (w = ie(w));
        const C = ie(this);
        return uo(C).has.call(C, w) || (C.add(w), kn(C, "add", w, w)), this;
      },
      set(w, C) {
        !u && !hn(C) && !fi(C) && (C = ie(C));
        const d = ie(this), { has: _, get: a } = uo(d);
        let p = _.call(d, w);
        p || (w = ie(w), p = _.call(d, w));
        const y = a.call(d, w);
        return d.set(w, C), p ? vr(C, y) && kn(d, "set", w, C) : kn(d, "add", w, C), this;
      },
      delete(w) {
        const C = ie(this), { has: d, get: _ } = uo(C);
        let a = d.call(C, w);
        a || (w = ie(w), a = d.call(C, w)), _ && _.call(C, w);
        const p = C.delete(w);
        return a && kn(C, "delete", w, void 0), p;
      },
      clear() {
        const w = ie(this), C = w.size !== 0, d = w.clear();
        return C && kn(
          w,
          "clear",
          void 0,
          void 0
        ), d;
      }
    }
  ), [
    "keys",
    "values",
    "entries",
    Symbol.iterator
  ].forEach((w) => {
    f[w] = xf(w, l, u);
  }), f;
}
function _a(l, u) {
  const f = Of(l, u);
  return (g, w, C) => w === "__v_isReactive" ? !l : w === "__v_isReadonly" ? l : w === "__v_raw" ? g : Reflect.get(
    Zt(f, w) && w in g ? f : g,
    w,
    C
  );
}
const Cf = {
  get: /* @__PURE__ */ _a(!1, !1)
}, Ef = {
  get: /* @__PURE__ */ _a(!1, !0)
}, Sf = {
  get: /* @__PURE__ */ _a(!0, !1)
};
const Jc = /* @__PURE__ */ new WeakMap(), Wc = /* @__PURE__ */ new WeakMap(), Kc = /* @__PURE__ */ new WeakMap(), Pf = /* @__PURE__ */ new WeakMap();
function Tf(l) {
  switch (l) {
    case "Object":
    case "Array":
      return 1;
    case "Map":
    case "Set":
    case "WeakMap":
    case "WeakSet":
      return 2;
    default:
      return 0;
  }
}
function Lf(l) {
  return l.__v_skip || !Object.isExtensible(l) ? 0 : Tf(ef(l));
}
function wa(l) {
  return fi(l) ? l : ja(
    l,
    !1,
    wf,
    Cf,
    Jc
  );
}
function Af(l) {
  return ja(
    l,
    !1,
    kf,
    Ef,
    Wc
  );
}
function Yc(l) {
  return ja(
    l,
    !0,
    jf,
    Sf,
    Kc
  );
}
function ja(l, u, f, g, w) {
  if (!de(l) || l.__v_raw && !(u && l.__v_isReactive))
    return l;
  const C = w.get(l);
  if (C)
    return C;
  const d = Lf(l);
  if (d === 0)
    return l;
  const _ = new Proxy(
    l,
    d === 2 ? g : f
  );
  return w.set(l, _), _;
}
function Ii(l) {
  return fi(l) ? Ii(l.__v_raw) : !!(l && l.__v_isReactive);
}
function fi(l) {
  return !!(l && l.__v_isReadonly);
}
function hn(l) {
  return !!(l && l.__v_isShallow);
}
function ka(l) {
  return l ? !!l.__v_raw : !1;
}
function ie(l) {
  const u = l && l.__v_raw;
  return u ? ie(u) : l;
}
function Rf(l) {
  return !Zt(l, "__v_skip") && Object.isExtensible(l) && Tc(l, "__v_skip", !0), l;
}
const Ie = (l) => de(l) ? wa(l) : l, ra = (l) => de(l) ? Yc(l) : l;
function Ee(l) {
  return l ? l.__v_isRef === !0 : !1;
}
function If(l) {
  return Ee(l) ? l.value : l;
}
const Bf = {
  get: (l, u, f) => u === "__v_raw" ? l : If(Reflect.get(l, u, f)),
  set: (l, u, f, g) => {
    const w = l[u];
    return Ee(w) && !Ee(f) ? (w.value = f, !0) : Reflect.set(l, u, f, g);
  }
};
function Zc(l) {
  return Ii(l) ? l : new Proxy(l, Bf);
}
class Nf {
  constructor(u, f, g) {
    this.fn = u, this.setter = f, this._value = void 0, this.dep = new zc(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = Di - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !f, this.isSSR = g;
  }
  /**
   * @internal
   */
  notify() {
    if (this.flags |= 16, !(this.flags & 8) && // avoid infinite self recursion
    le !== this)
      return Fc(this, !0), !0;
  }
  get value() {
    const u = this.dep.track();
    return Vc(this), u && (u.version = this.dep.version), this._value;
  }
  set value(u) {
    this.setter && this.setter(u);
  }
}
function Ff(l, u, f = !1) {
  let g, w;
  return Ht(l) ? g = l : (g = l.get, w = l.set), new Nf(g, w, f);
}
const po = {}, vo = /* @__PURE__ */ new WeakMap();
let br;
function Df(l, u = !1, f = br) {
  if (f) {
    let g = vo.get(f);
    g || vo.set(f, g = []), g.push(l);
  }
}
function Mf(l, u, f = ce) {
  const { immediate: g, deep: w, once: C, scheduler: d, augmentJob: _, call: a } = f, p = (L) => w ? L : hn(L) || w === !1 || w === 0 ? Gn(L, 1) : Gn(L);
  let y, m, v, j, O = !1, x = !1;
  if (Ee(l) ? (m = () => l.value, O = hn(l)) : Ii(l) ? (m = () => p(l), O = !0) : Dt(l) ? (x = !0, O = l.some((L) => Ii(L) || hn(L)), m = () => l.map((L) => {
    if (Ee(L))
      return L.value;
    if (Ii(L))
      return p(L);
    if (Ht(L))
      return a ? a(L, 2) : L();
  })) : Ht(l) ? u ? m = a ? () => a(l, 2) : l : m = () => {
    if (v) {
      Kn();
      try {
        v();
      } finally {
        Yn();
      }
    }
    const L = br;
    br = y;
    try {
      return a ? a(l, 3, [j]) : l(j);
    } finally {
      br = L;
    }
  } : m = un, u && w) {
    const L = m, D = w === !0 ? 1 / 0 : w;
    m = () => Gn(L(), D);
  }
  const S = pf(), P = () => {
    y.stop(), S && S.active && da(S.effects, y);
  };
  if (C && u) {
    const L = u;
    u = (...D) => {
      L(...D), P();
    };
  }
  let A = x ? new Array(l.length).fill(po) : po;
  const R = (L) => {
    if (!(!(y.flags & 1) || !y.dirty && !L))
      if (u) {
        const D = y.run();
        if (w || O || (x ? D.some((N, V) => vr(N, A[V])) : vr(D, A))) {
          v && v();
          const N = br;
          br = y;
          try {
            const V = [
              D,
              // pass undefined as the old value when it's changed for the first time
              A === po ? void 0 : x && A[0] === po ? [] : A,
              j
            ];
            a ? a(u, 3, V) : (
              // @ts-expect-error
              u(...V)
            ), A = D;
          } finally {
            br = N;
          }
        }
      } else
        y.run();
  };
  return _ && _(R), y = new Bc(m), y.scheduler = d ? () => d(R, !1) : R, j = (L) => Df(L, !1, y), v = y.onStop = () => {
    const L = vo.get(y);
    if (L) {
      if (a)
        a(L, 4);
      else
        for (const D of L) D();
      vo.delete(y);
    }
  }, u ? g ? R(!0) : A = y.run() : d ? d(R.bind(null, !0), !0) : y.run(), P.pause = y.pause.bind(y), P.resume = y.resume.bind(y), P.stop = P, P;
}
function Gn(l, u = 1 / 0, f) {
  if (u <= 0 || !de(l) || l.__v_skip || (f = f || /* @__PURE__ */ new Set(), f.has(l)))
    return l;
  if (f.add(l), u--, Ee(l))
    Gn(l.value, u, f);
  else if (Dt(l))
    for (let g = 0; g < l.length; g++)
      Gn(l[g], u, f);
  else if (Oc(l) || hi(l))
    l.forEach((g) => {
      Gn(g, u, f);
    });
  else if (Sc(l)) {
    for (const g in l)
      Gn(l[g], u, f);
    for (const g of Object.getOwnPropertySymbols(l))
      Object.prototype.propertyIsEnumerable.call(l, g) && Gn(l[g], u, f);
  }
  return l;
}
/**
* @vue/runtime-core v3.5.13
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
function Ui(l, u, f, g) {
  try {
    return g ? l(...g) : l();
  } catch (w) {
    So(w, u, f);
  }
}
function dn(l, u, f, g) {
  if (Ht(l)) {
    const w = Ui(l, u, f, g);
    return w && Cc(w) && w.catch((C) => {
      So(C, u, f);
    }), w;
  }
  if (Dt(l)) {
    const w = [];
    for (let C = 0; C < l.length; C++)
      w.push(dn(l[C], u, f, g));
    return w;
  }
}
function So(l, u, f, g = !0) {
  const w = u ? u.vnode : null, { errorHandler: C, throwUnhandledErrorInProduction: d } = u && u.appContext.config || ce;
  if (u) {
    let _ = u.parent;
    const a = u.proxy, p = `https://vuejs.org/error-reference/#runtime-${f}`;
    for (; _; ) {
      const y = _.ec;
      if (y) {
        for (let m = 0; m < y.length; m++)
          if (y[m](l, a, p) === !1)
            return;
      }
      _ = _.parent;
    }
    if (C) {
      Kn(), Ui(C, null, 10, [
        l,
        a,
        p
      ]), Yn();
      return;
    }
  }
  Vf(l, f, w, g, d);
}
function Vf(l, u, f, g = !0, w = !1) {
  if (w)
    throw l;
  console.error(l);
}
const Oe = [];
let an = -1;
const di = [];
let Un = null, ci = 0;
const Qc = /* @__PURE__ */ Promise.resolve();
let go = null;
function Hf(l) {
  const u = go || Qc;
  return l ? u.then(this ? l.bind(this) : l) : u;
}
function zf(l) {
  let u = an + 1, f = Oe.length;
  for (; u < f; ) {
    const g = u + f >>> 1, w = Oe[g], C = Vi(w);
    C < l || C === l && w.flags & 2 ? u = g + 1 : f = g;
  }
  return u;
}
function xa(l) {
  if (!(l.flags & 1)) {
    const u = Vi(l), f = Oe[Oe.length - 1];
    !f || // fast path when the job id is larger than the tail
    !(l.flags & 2) && u >= Vi(f) ? Oe.push(l) : Oe.splice(zf(u), 0, l), l.flags |= 1, Xc();
  }
}
function Xc() {
  go || (go = Qc.then(eu));
}
function qf(l) {
  Dt(l) ? di.push(...l) : Un && l.id === -1 ? Un.splice(ci + 1, 0, l) : l.flags & 1 || (di.push(l), l.flags |= 1), Xc();
}
function ec(l, u, f = an + 1) {
  for (; f < Oe.length; f++) {
    const g = Oe[f];
    if (g && g.flags & 2) {
      if (l && g.id !== l.uid)
        continue;
      Oe.splice(f, 1), f--, g.flags & 4 && (g.flags &= -2), g(), g.flags & 4 || (g.flags &= -2);
    }
  }
}
function tu(l) {
  if (di.length) {
    const u = [...new Set(di)].sort(
      (f, g) => Vi(f) - Vi(g)
    );
    if (di.length = 0, Un) {
      Un.push(...u);
      return;
    }
    for (Un = u, ci = 0; ci < Un.length; ci++) {
      const f = Un[ci];
      f.flags & 4 && (f.flags &= -2), f.flags & 8 || f(), f.flags &= -2;
    }
    Un = null, ci = 0;
  }
}
const Vi = (l) => l.id == null ? l.flags & 2 ? -1 : 1 / 0 : l.id;
function eu(l) {
  try {
    for (an = 0; an < Oe.length; an++) {
      const u = Oe[an];
      u && !(u.flags & 8) && (u.flags & 4 && (u.flags &= -2), Ui(
        u,
        u.i,
        u.i ? 15 : 14
      ), u.flags & 4 || (u.flags &= -2));
    }
  } finally {
    for (; an < Oe.length; an++) {
      const u = Oe[an];
      u && (u.flags &= -2);
    }
    an = -1, Oe.length = 0, tu(), go = null, (Oe.length || di.length) && eu();
  }
}
let cn = null, nu = null;
function _o(l) {
  const u = cn;
  return cn = l, nu = l && l.type.__scopeId || null, u;
}
function Uf(l, u = cn, f) {
  if (!u || l._n)
    return l;
  const g = (...w) => {
    g._d && uc(-1);
    const C = _o(u);
    let d;
    try {
      d = l(...w);
    } finally {
      _o(C), g._d && uc(1);
    }
    return d;
  };
  return g._n = !0, g._c = !0, g._d = !0, g;
}
function yr(l, u, f, g) {
  const w = l.dirs, C = u && u.dirs;
  for (let d = 0; d < w.length; d++) {
    const _ = w[d];
    C && (_.oldValue = C[d].value);
    let a = _.dir[g];
    a && (Kn(), dn(a, f, 8, [
      l.el,
      _,
      l,
      u
    ]), Yn());
  }
}
const $f = Symbol("_vte"), Gf = (l) => l.__isTeleport;
function Oa(l, u) {
  l.shapeFlag & 6 && l.component ? (l.transition = u, Oa(l.component.subTree, u)) : l.shapeFlag & 128 ? (l.ssContent.transition = u.clone(l.ssContent), l.ssFallback.transition = u.clone(l.ssFallback)) : l.transition = u;
}
function ru(l) {
  l.ids = [l.ids[0] + l.ids[2]++ + "-", 0, 0];
}
function wo(l, u, f, g, w = !1) {
  if (Dt(l)) {
    l.forEach(
      (O, x) => wo(
        O,
        u && (Dt(u) ? u[x] : u),
        f,
        g,
        w
      )
    );
    return;
  }
  if (Bi(g) && !w) {
    g.shapeFlag & 512 && g.type.__asyncResolved && g.component.subTree.component && wo(l, u, f, g.component.subTree);
    return;
  }
  const C = g.shapeFlag & 4 ? Pa(g.component) : g.el, d = w ? null : C, { i: _, r: a } = l, p = u && u.r, y = _.refs === ce ? _.refs = {} : _.refs, m = _.setupState, v = ie(m), j = m === ce ? () => !1 : (O) => Zt(v, O);
  if (p != null && p !== a && (me(p) ? (y[p] = null, j(p) && (m[p] = null)) : Ee(p) && (p.value = null)), Ht(a))
    Ui(a, _, 12, [d, y]);
  else {
    const O = me(a), x = Ee(a);
    if (O || x) {
      const S = () => {
        if (l.f) {
          const P = O ? j(a) ? m[a] : y[a] : a.value;
          w ? Dt(P) && da(P, C) : Dt(P) ? P.includes(C) || P.push(C) : O ? (y[a] = [C], j(a) && (m[a] = y[a])) : (a.value = [C], l.k && (y[l.k] = a.value));
        } else O ? (y[a] = d, j(a) && (m[a] = d)) : x && (a.value = d, l.k && (y[l.k] = d));
      };
      d ? (S.id = -1, Ae(S, f)) : S();
    }
  }
}
Eo().requestIdleCallback;
Eo().cancelIdleCallback;
const Bi = (l) => !!l.type.__asyncLoader, iu = (l) => l.type.__isKeepAlive;
function Jf(l, u) {
  ou(l, "a", u);
}
function Wf(l, u) {
  ou(l, "da", u);
}
function ou(l, u, f = Ce) {
  const g = l.__wdc || (l.__wdc = () => {
    let w = f;
    for (; w; ) {
      if (w.isDeactivated)
        return;
      w = w.parent;
    }
    return l();
  });
  if (Po(u, g, f), f) {
    let w = f.parent;
    for (; w && w.parent; )
      iu(w.parent.vnode) && Kf(g, u, f, w), w = w.parent;
  }
}
function Kf(l, u, f, g) {
  const w = Po(
    u,
    l,
    g,
    !0
    /* prepend */
  );
  su(() => {
    da(g[u], w);
  }, f);
}
function Po(l, u, f = Ce, g = !1) {
  if (f) {
    const w = f[l] || (f[l] = []), C = u.__weh || (u.__weh = (...d) => {
      Kn();
      const _ = $i(f), a = dn(u, f, l, d);
      return _(), Yn(), a;
    });
    return g ? w.unshift(C) : w.push(C), C;
  }
}
const xn = (l) => (u, f = Ce) => {
  (!qi || l === "sp") && Po(l, (...g) => u(...g), f);
}, Yf = xn("bm"), Zf = xn("m"), Qf = xn(
  "bu"
), Xf = xn("u"), ty = xn(
  "bum"
), su = xn("um"), ey = xn(
  "sp"
), ny = xn("rtg"), ry = xn("rtc");
function iy(l, u = Ce) {
  Po("ec", l, u);
}
const oy = Symbol.for("v-ndc"), ia = (l) => l ? Eu(l) ? Pa(l) : ia(l.parent) : null, Ni = (
  // Move PURE marker to new line to workaround compiler discarding it
  // due to type annotation
  /* @__PURE__ */ Pe(/* @__PURE__ */ Object.create(null), {
    $: (l) => l,
    $el: (l) => l.vnode.el,
    $data: (l) => l.data,
    $props: (l) => l.props,
    $attrs: (l) => l.attrs,
    $slots: (l) => l.slots,
    $refs: (l) => l.refs,
    $parent: (l) => ia(l.parent),
    $root: (l) => ia(l.root),
    $host: (l) => l.ce,
    $emit: (l) => l.emit,
    $options: (l) => lu(l),
    $forceUpdate: (l) => l.f || (l.f = () => {
      xa(l.update);
    }),
    $nextTick: (l) => l.n || (l.n = Hf.bind(l.proxy)),
    $watch: (l) => Ey.bind(l)
  })
), Js = (l, u) => l !== ce && !l.__isScriptSetup && Zt(l, u), sy = {
  get({ _: l }, u) {
    if (u === "__v_skip")
      return !0;
    const { ctx: f, setupState: g, data: w, props: C, accessCache: d, type: _, appContext: a } = l;
    let p;
    if (u[0] !== "$") {
      const j = d[u];
      if (j !== void 0)
        switch (j) {
          case 1:
            return g[u];
          case 2:
            return w[u];
          case 4:
            return f[u];
          case 3:
            return C[u];
        }
      else {
        if (Js(g, u))
          return d[u] = 1, g[u];
        if (w !== ce && Zt(w, u))
          return d[u] = 2, w[u];
        if (
          // only cache other properties when instance has declared (thus stable)
          // props
          (p = l.propsOptions[0]) && Zt(p, u)
        )
          return d[u] = 3, C[u];
        if (f !== ce && Zt(f, u))
          return d[u] = 4, f[u];
        oa && (d[u] = 0);
      }
    }
    const y = Ni[u];
    let m, v;
    if (y)
      return u === "$attrs" && _e(l.attrs, "get", ""), y(l);
    if (
      // css module (injected by vue-loader)
      (m = _.__cssModules) && (m = m[u])
    )
      return m;
    if (f !== ce && Zt(f, u))
      return d[u] = 4, f[u];
    if (
      // global properties
      v = a.config.globalProperties, Zt(v, u)
    )
      return v[u];
  },
  set({ _: l }, u, f) {
    const { data: g, setupState: w, ctx: C } = l;
    return Js(w, u) ? (w[u] = f, !0) : g !== ce && Zt(g, u) ? (g[u] = f, !0) : Zt(l.props, u) || u[0] === "$" && u.slice(1) in l ? !1 : (C[u] = f, !0);
  },
  has({
    _: { data: l, setupState: u, accessCache: f, ctx: g, appContext: w, propsOptions: C }
  }, d) {
    let _;
    return !!f[d] || l !== ce && Zt(l, d) || Js(u, d) || (_ = C[0]) && Zt(_, d) || Zt(g, d) || Zt(Ni, d) || Zt(w.config.globalProperties, d);
  },
  defineProperty(l, u, f) {
    return f.get != null ? l._.accessCache[u] = 0 : Zt(f, "value") && this.set(l, u, f.value, null), Reflect.defineProperty(l, u, f);
  }
};
function nc(l) {
  return Dt(l) ? l.reduce(
    (u, f) => (u[f] = null, u),
    {}
  ) : l;
}
let oa = !0;
function ay(l) {
  const u = lu(l), f = l.proxy, g = l.ctx;
  oa = !1, u.beforeCreate && rc(u.beforeCreate, l, "bc");
  const {
    // state
    data: w,
    computed: C,
    methods: d,
    watch: _,
    provide: a,
    inject: p,
    // lifecycle
    created: y,
    beforeMount: m,
    mounted: v,
    beforeUpdate: j,
    updated: O,
    activated: x,
    deactivated: S,
    beforeDestroy: P,
    beforeUnmount: A,
    destroyed: R,
    unmounted: L,
    render: D,
    renderTracked: N,
    renderTriggered: V,
    errorCaptured: M,
    serverPrefetch: F,
    // public API
    expose: U,
    inheritAttrs: q,
    // assets
    components: Y,
    directives: K,
    filters: tt
  } = u;
  if (p && ly(p, g, null), d)
    for (const rt in d) {
      const lt = d[rt];
      Ht(lt) && (g[rt] = lt.bind(f));
    }
  if (w) {
    const rt = w.call(f, f);
    de(rt) && (l.data = wa(rt));
  }
  if (oa = !0, C)
    for (const rt in C) {
      const lt = C[rt], bt = Ht(lt) ? lt.bind(f, f) : Ht(lt.get) ? lt.get.bind(f, f) : un, Ct = !Ht(lt) && Ht(lt.set) ? lt.set.bind(f) : un, St = Zy({
        get: bt,
        set: Ct
      });
      Object.defineProperty(g, rt, {
        enumerable: !0,
        configurable: !0,
        get: () => St.value,
        set: (Pt) => St.value = Pt
      });
    }
  if (_)
    for (const rt in _)
      au(_[rt], g, f, rt);
  if (a) {
    const rt = Ht(a) ? a.call(f) : a;
    Reflect.ownKeys(rt).forEach((lt) => {
      fy(lt, rt[lt]);
    });
  }
  y && rc(y, l, "c");
  function nt(rt, lt) {
    Dt(lt) ? lt.forEach((bt) => rt(bt.bind(f))) : lt && rt(lt.bind(f));
  }
  if (nt(Yf, m), nt(Zf, v), nt(Qf, j), nt(Xf, O), nt(Jf, x), nt(Wf, S), nt(iy, M), nt(ry, N), nt(ny, V), nt(ty, A), nt(su, L), nt(ey, F), Dt(U))
    if (U.length) {
      const rt = l.exposed || (l.exposed = {});
      U.forEach((lt) => {
        Object.defineProperty(rt, lt, {
          get: () => f[lt],
          set: (bt) => f[lt] = bt
        });
      });
    } else l.exposed || (l.exposed = {});
  D && l.render === un && (l.render = D), q != null && (l.inheritAttrs = q), Y && (l.components = Y), K && (l.directives = K), F && ru(l);
}
function ly(l, u, f = un) {
  Dt(l) && (l = sa(l));
  for (const g in l) {
    const w = l[g];
    let C;
    de(w) ? "default" in w ? C = fo(
      w.from || g,
      w.default,
      !0
    ) : C = fo(w.from || g) : C = fo(w), Ee(C) ? Object.defineProperty(u, g, {
      enumerable: !0,
      configurable: !0,
      get: () => C.value,
      set: (d) => C.value = d
    }) : u[g] = C;
  }
}
function rc(l, u, f) {
  dn(
    Dt(l) ? l.map((g) => g.bind(u.proxy)) : l.bind(u.proxy),
    u,
    f
  );
}
function au(l, u, f, g) {
  let w = g.includes(".") ? ju(f, g) : () => f[g];
  if (me(l)) {
    const C = u[l];
    Ht(C) && Ks(w, C);
  } else if (Ht(l))
    Ks(w, l.bind(f));
  else if (de(l))
    if (Dt(l))
      l.forEach((C) => au(C, u, f, g));
    else {
      const C = Ht(l.handler) ? l.handler.bind(f) : u[l.handler];
      Ht(C) && Ks(w, C, l);
    }
}
function lu(l) {
  const u = l.type, { mixins: f, extends: g } = u, {
    mixins: w,
    optionsCache: C,
    config: { optionMergeStrategies: d }
  } = l.appContext, _ = C.get(u);
  let a;
  return _ ? a = _ : !w.length && !f && !g ? a = u : (a = {}, w.length && w.forEach(
    (p) => jo(a, p, d, !0)
  ), jo(a, u, d)), de(u) && C.set(u, a), a;
}
function jo(l, u, f, g = !1) {
  const { mixins: w, extends: C } = u;
  C && jo(l, C, f, !0), w && w.forEach(
    (d) => jo(l, d, f, !0)
  );
  for (const d in u)
    if (!(g && d === "expose")) {
      const _ = cy[d] || f && f[d];
      l[d] = _ ? _(l[d], u[d]) : u[d];
    }
  return l;
}
const cy = {
  data: ic,
  props: oc,
  emits: oc,
  // objects
  methods: Ti,
  computed: Ti,
  // lifecycle
  beforeCreate: xe,
  created: xe,
  beforeMount: xe,
  mounted: xe,
  beforeUpdate: xe,
  updated: xe,
  beforeDestroy: xe,
  beforeUnmount: xe,
  destroyed: xe,
  unmounted: xe,
  activated: xe,
  deactivated: xe,
  errorCaptured: xe,
  serverPrefetch: xe,
  // assets
  components: Ti,
  directives: Ti,
  // watch
  watch: hy,
  // provide / inject
  provide: ic,
  inject: uy
};
function ic(l, u) {
  return u ? l ? function() {
    return Pe(
      Ht(l) ? l.call(this, this) : l,
      Ht(u) ? u.call(this, this) : u
    );
  } : u : l;
}
function uy(l, u) {
  return Ti(sa(l), sa(u));
}
function sa(l) {
  if (Dt(l)) {
    const u = {};
    for (let f = 0; f < l.length; f++)
      u[l[f]] = l[f];
    return u;
  }
  return l;
}
function xe(l, u) {
  return l ? [...new Set([].concat(l, u))] : u;
}
function Ti(l, u) {
  return l ? Pe(/* @__PURE__ */ Object.create(null), l, u) : u;
}
function oc(l, u) {
  return l ? Dt(l) && Dt(u) ? [.../* @__PURE__ */ new Set([...l, ...u])] : Pe(
    /* @__PURE__ */ Object.create(null),
    nc(l),
    nc(u ?? {})
  ) : u;
}
function hy(l, u) {
  if (!l) return u;
  if (!u) return l;
  const f = Pe(/* @__PURE__ */ Object.create(null), l);
  for (const g in u)
    f[g] = xe(l[g], u[g]);
  return f;
}
function cu() {
  return {
    app: null,
    config: {
      isNativeTag: Xp,
      performance: !1,
      globalProperties: {},
      optionMergeStrategies: {},
      errorHandler: void 0,
      warnHandler: void 0,
      compilerOptions: {}
    },
    mixins: [],
    components: {},
    directives: {},
    provides: /* @__PURE__ */ Object.create(null),
    optionsCache: /* @__PURE__ */ new WeakMap(),
    propsCache: /* @__PURE__ */ new WeakMap(),
    emitsCache: /* @__PURE__ */ new WeakMap()
  };
}
let dy = 0;
function py(l, u) {
  return function(g, w = null) {
    Ht(g) || (g = Pe({}, g)), w != null && !de(w) && (w = null);
    const C = cu(), d = /* @__PURE__ */ new WeakSet(), _ = [];
    let a = !1;
    const p = C.app = {
      _uid: dy++,
      _component: g,
      _props: w,
      _container: null,
      _context: C,
      _instance: null,
      version: Qy,
      get config() {
        return C.config;
      },
      set config(y) {
      },
      use(y, ...m) {
        return d.has(y) || (y && Ht(y.install) ? (d.add(y), y.install(p, ...m)) : Ht(y) && (d.add(y), y(p, ...m))), p;
      },
      mixin(y) {
        return C.mixins.includes(y) || C.mixins.push(y), p;
      },
      component(y, m) {
        return m ? (C.components[y] = m, p) : C.components[y];
      },
      directive(y, m) {
        return m ? (C.directives[y] = m, p) : C.directives[y];
      },
      mount(y, m, v) {
        if (!a) {
          const j = p._ceVNode || _r(g, w);
          return j.appContext = C, v === !0 ? v = "svg" : v === !1 && (v = void 0), l(j, y, v), a = !0, p._container = y, y.__vue_app__ = p, Pa(j.component);
        }
      },
      onUnmount(y) {
        _.push(y);
      },
      unmount() {
        a && (dn(
          _,
          p._instance,
          16
        ), l(null, p._container), delete p._container.__vue_app__);
      },
      provide(y, m) {
        return C.provides[y] = m, p;
      },
      runWithContext(y) {
        const m = pi;
        pi = p;
        try {
          return y();
        } finally {
          pi = m;
        }
      }
    };
    return p;
  };
}
let pi = null;
function fy(l, u) {
  if (Ce) {
    let f = Ce.provides;
    const g = Ce.parent && Ce.parent.provides;
    g === f && (f = Ce.provides = Object.create(g)), f[l] = u;
  }
}
function fo(l, u, f = !1) {
  const g = Ce || cn;
  if (g || pi) {
    const w = pi ? pi._context.provides : g ? g.parent == null ? g.vnode.appContext && g.vnode.appContext.provides : g.parent.provides : void 0;
    if (w && l in w)
      return w[l];
    if (arguments.length > 1)
      return f && Ht(u) ? u.call(g && g.proxy) : u;
  }
}
const uu = {}, hu = () => Object.create(uu), du = (l) => Object.getPrototypeOf(l) === uu;
function yy(l, u, f, g = !1) {
  const w = {}, C = hu();
  l.propsDefaults = /* @__PURE__ */ Object.create(null), pu(l, u, w, C);
  for (const d in l.propsOptions[0])
    d in w || (w[d] = void 0);
  f ? l.props = g ? w : Af(w) : l.type.props ? l.props = w : l.props = C, l.attrs = C;
}
function my(l, u, f, g) {
  const {
    props: w,
    attrs: C,
    vnode: { patchFlag: d }
  } = l, _ = ie(w), [a] = l.propsOptions;
  let p = !1;
  if (
    // always force full diff in dev
    // - #1942 if hmr is enabled with sfc component
    // - vite#872 non-sfc component used by sfc component
    (g || d > 0) && !(d & 16)
  ) {
    if (d & 8) {
      const y = l.vnode.dynamicProps;
      for (let m = 0; m < y.length; m++) {
        let v = y[m];
        if (To(l.emitsOptions, v))
          continue;
        const j = u[v];
        if (a)
          if (Zt(C, v))
            j !== C[v] && (C[v] = j, p = !0);
          else {
            const O = Jn(v);
            w[O] = aa(
              a,
              _,
              O,
              j,
              l,
              !1
            );
          }
        else
          j !== C[v] && (C[v] = j, p = !0);
      }
    }
  } else {
    pu(l, u, w, C) && (p = !0);
    let y;
    for (const m in _)
      (!u || // for camelCase
      !Zt(u, m) && // it's possible the original props was passed in as kebab-case
      // and converted to camelCase (#955)
      ((y = wr(m)) === m || !Zt(u, y))) && (a ? f && // for camelCase
      (f[m] !== void 0 || // for kebab-case
      f[y] !== void 0) && (w[m] = aa(
        a,
        _,
        m,
        void 0,
        l,
        !0
      )) : delete w[m]);
    if (C !== _)
      for (const m in C)
        (!u || !Zt(u, m)) && (delete C[m], p = !0);
  }
  p && kn(l.attrs, "set", "");
}
function pu(l, u, f, g) {
  const [w, C] = l.propsOptions;
  let d = !1, _;
  if (u)
    for (let a in u) {
      if (Li(a))
        continue;
      const p = u[a];
      let y;
      w && Zt(w, y = Jn(a)) ? !C || !C.includes(y) ? f[y] = p : (_ || (_ = {}))[y] = p : To(l.emitsOptions, a) || (!(a in g) || p !== g[a]) && (g[a] = p, d = !0);
    }
  if (C) {
    const a = ie(f), p = _ || ce;
    for (let y = 0; y < C.length; y++) {
      const m = C[y];
      f[m] = aa(
        w,
        a,
        m,
        p[m],
        l,
        !Zt(p, m)
      );
    }
  }
  return d;
}
function aa(l, u, f, g, w, C) {
  const d = l[f];
  if (d != null) {
    const _ = Zt(d, "default");
    if (_ && g === void 0) {
      const a = d.default;
      if (d.type !== Function && !d.skipFactory && Ht(a)) {
        const { propsDefaults: p } = w;
        if (f in p)
          g = p[f];
        else {
          const y = $i(w);
          g = p[f] = a.call(
            null,
            u
          ), y();
        }
      } else
        g = a;
      w.ce && w.ce._setProp(f, g);
    }
    d[
      0
      /* shouldCast */
    ] && (C && !_ ? g = !1 : d[
      1
      /* shouldCastTrue */
    ] && (g === "" || g === wr(f)) && (g = !0));
  }
  return g;
}
const by = /* @__PURE__ */ new WeakMap();
function fu(l, u, f = !1) {
  const g = f ? by : u.propsCache, w = g.get(l);
  if (w)
    return w;
  const C = l.props, d = {}, _ = [];
  let a = !1;
  if (!Ht(l)) {
    const y = (m) => {
      a = !0;
      const [v, j] = fu(m, u, !0);
      Pe(d, v), j && _.push(...j);
    };
    !f && u.mixins.length && u.mixins.forEach(y), l.extends && y(l.extends), l.mixins && l.mixins.forEach(y);
  }
  if (!C && !a)
    return de(l) && g.set(l, ui), ui;
  if (Dt(C))
    for (let y = 0; y < C.length; y++) {
      const m = Jn(C[y]);
      sc(m) && (d[m] = ce);
    }
  else if (C)
    for (const y in C) {
      const m = Jn(y);
      if (sc(m)) {
        const v = C[y], j = d[m] = Dt(v) || Ht(v) ? { type: v } : Pe({}, v), O = j.type;
        let x = !1, S = !0;
        if (Dt(O))
          for (let P = 0; P < O.length; ++P) {
            const A = O[P], R = Ht(A) && A.name;
            if (R === "Boolean") {
              x = !0;
              break;
            } else R === "String" && (S = !1);
          }
        else
          x = Ht(O) && O.name === "Boolean";
        j[
          0
          /* shouldCast */
        ] = x, j[
          1
          /* shouldCastTrue */
        ] = S, (x || Zt(j, "default")) && _.push(m);
      }
    }
  const p = [d, _];
  return de(l) && g.set(l, p), p;
}
function sc(l) {
  return l[0] !== "$" && !Li(l);
}
const yu = (l) => l[0] === "_" || l === "$stable", Ca = (l) => Dt(l) ? l.map(ln) : [ln(l)], vy = (l, u, f) => {
  if (u._n)
    return u;
  const g = Uf((...w) => Ca(u(...w)), f);
  return g._c = !1, g;
}, mu = (l, u, f) => {
  const g = l._ctx;
  for (const w in l) {
    if (yu(w)) continue;
    const C = l[w];
    if (Ht(C))
      u[w] = vy(w, C, g);
    else if (C != null) {
      const d = Ca(C);
      u[w] = () => d;
    }
  }
}, bu = (l, u) => {
  const f = Ca(u);
  l.slots.default = () => f;
}, vu = (l, u, f) => {
  for (const g in u)
    (f || g !== "_") && (l[g] = u[g]);
}, gy = (l, u, f) => {
  const g = l.slots = hu();
  if (l.vnode.shapeFlag & 32) {
    const w = u._;
    w ? (vu(g, u, f), f && Tc(g, "_", w, !0)) : mu(u, g);
  } else u && bu(l, u);
}, _y = (l, u, f) => {
  const { vnode: g, slots: w } = l;
  let C = !0, d = ce;
  if (g.shapeFlag & 32) {
    const _ = u._;
    _ ? f && _ === 1 ? C = !1 : vu(w, u, f) : (C = !u.$stable, mu(u, w)), d = u;
  } else u && (bu(l, u), d = { default: 1 });
  if (C)
    for (const _ in w)
      !yu(_) && d[_] == null && delete w[_];
}, Ae = Iy;
function wy(l) {
  return jy(l);
}
function jy(l, u) {
  const f = Eo();
  f.__VUE__ = !0;
  const {
    insert: g,
    remove: w,
    patchProp: C,
    createElement: d,
    createText: _,
    createComment: a,
    setText: p,
    setElementText: y,
    parentNode: m,
    nextSibling: v,
    setScopeId: j = un,
    insertStaticContent: O
  } = l, x = (T, B, G, Z = null, et = null, it = null, ht = void 0, ft = null, ut = !!B.dynamicChildren) => {
    if (T === B)
      return;
    T && !Pi(T, B) && (Z = Qt(T), Pt(T, et, it, !0), T = null), B.patchFlag === -2 && (ut = !1, B.dynamicChildren = null);
    const { type: st, ref: wt, shapeFlag: yt } = B;
    switch (st) {
      case Lo:
        S(T, B, G, Z);
        break;
      case Hi:
        P(T, B, G, Z);
        break;
      case Ys:
        T == null && A(B, G, Z, ht);
        break;
      case jn:
        Y(
          T,
          B,
          G,
          Z,
          et,
          it,
          ht,
          ft,
          ut
        );
        break;
      default:
        yt & 1 ? D(
          T,
          B,
          G,
          Z,
          et,
          it,
          ht,
          ft,
          ut
        ) : yt & 6 ? K(
          T,
          B,
          G,
          Z,
          et,
          it,
          ht,
          ft,
          ut
        ) : (yt & 64 || yt & 128) && st.process(
          T,
          B,
          G,
          Z,
          et,
          it,
          ht,
          ft,
          ut,
          Lt
        );
    }
    wt != null && et && wo(wt, T && T.ref, it, B || T, !B);
  }, S = (T, B, G, Z) => {
    if (T == null)
      g(
        B.el = _(B.children),
        G,
        Z
      );
    else {
      const et = B.el = T.el;
      B.children !== T.children && p(et, B.children);
    }
  }, P = (T, B, G, Z) => {
    T == null ? g(
      B.el = a(B.children || ""),
      G,
      Z
    ) : B.el = T.el;
  }, A = (T, B, G, Z) => {
    [T.el, T.anchor] = O(
      T.children,
      B,
      G,
      Z,
      T.el,
      T.anchor
    );
  }, R = ({ el: T, anchor: B }, G, Z) => {
    let et;
    for (; T && T !== B; )
      et = v(T), g(T, G, Z), T = et;
    g(B, G, Z);
  }, L = ({ el: T, anchor: B }) => {
    let G;
    for (; T && T !== B; )
      G = v(T), w(T), T = G;
    w(B);
  }, D = (T, B, G, Z, et, it, ht, ft, ut) => {
    B.type === "svg" ? ht = "svg" : B.type === "math" && (ht = "mathml"), T == null ? N(
      B,
      G,
      Z,
      et,
      it,
      ht,
      ft,
      ut
    ) : F(
      T,
      B,
      et,
      it,
      ht,
      ft,
      ut
    );
  }, N = (T, B, G, Z, et, it, ht, ft) => {
    let ut, st;
    const { props: wt, shapeFlag: yt, transition: _t, dirs: Q } = T;
    if (ut = T.el = d(
      T.type,
      it,
      wt && wt.is,
      wt
    ), yt & 8 ? y(ut, T.children) : yt & 16 && M(
      T.children,
      ut,
      null,
      Z,
      et,
      Ws(T, it),
      ht,
      ft
    ), Q && yr(T, null, Z, "created"), V(ut, T, T.scopeId, ht, Z), wt) {
      for (const mt in wt)
        mt !== "value" && !Li(mt) && C(ut, mt, null, wt[mt], it, Z);
      "value" in wt && C(ut, "value", null, wt.value, it), (st = wt.onVnodeBeforeMount) && sn(st, Z, T);
    }
    Q && yr(T, null, Z, "beforeMount");
    const ct = ky(et, _t);
    ct && _t.beforeEnter(ut), g(ut, B, G), ((st = wt && wt.onVnodeMounted) || ct || Q) && Ae(() => {
      st && sn(st, Z, T), ct && _t.enter(ut), Q && yr(T, null, Z, "mounted");
    }, et);
  }, V = (T, B, G, Z, et) => {
    if (G && j(T, G), Z)
      for (let it = 0; it < Z.length; it++)
        j(T, Z[it]);
    if (et) {
      let it = et.subTree;
      if (B === it || xu(it.type) && (it.ssContent === B || it.ssFallback === B)) {
        const ht = et.vnode;
        V(
          T,
          ht,
          ht.scopeId,
          ht.slotScopeIds,
          et.parent
        );
      }
    }
  }, M = (T, B, G, Z, et, it, ht, ft, ut = 0) => {
    for (let st = ut; st < T.length; st++) {
      const wt = T[st] = ft ? $n(T[st]) : ln(T[st]);
      x(
        null,
        wt,
        B,
        G,
        Z,
        et,
        it,
        ht,
        ft
      );
    }
  }, F = (T, B, G, Z, et, it, ht) => {
    const ft = B.el = T.el;
    let { patchFlag: ut, dynamicChildren: st, dirs: wt } = B;
    ut |= T.patchFlag & 16;
    const yt = T.props || ce, _t = B.props || ce;
    let Q;
    if (G && mr(G, !1), (Q = _t.onVnodeBeforeUpdate) && sn(Q, G, B, T), wt && yr(B, T, G, "beforeUpdate"), G && mr(G, !0), (yt.innerHTML && _t.innerHTML == null || yt.textContent && _t.textContent == null) && y(ft, ""), st ? U(
      T.dynamicChildren,
      st,
      ft,
      G,
      Z,
      Ws(B, et),
      it
    ) : ht || lt(
      T,
      B,
      ft,
      null,
      G,
      Z,
      Ws(B, et),
      it,
      !1
    ), ut > 0) {
      if (ut & 16)
        q(ft, yt, _t, G, et);
      else if (ut & 2 && yt.class !== _t.class && C(ft, "class", null, _t.class, et), ut & 4 && C(ft, "style", yt.style, _t.style, et), ut & 8) {
        const ct = B.dynamicProps;
        for (let mt = 0; mt < ct.length; mt++) {
          const Ot = ct[mt], Bt = yt[Ot], Kt = _t[Ot];
          (Kt !== Bt || Ot === "value") && C(ft, Ot, Bt, Kt, et, G);
        }
      }
      ut & 1 && T.children !== B.children && y(ft, B.children);
    } else !ht && st == null && q(ft, yt, _t, G, et);
    ((Q = _t.onVnodeUpdated) || wt) && Ae(() => {
      Q && sn(Q, G, B, T), wt && yr(B, T, G, "updated");
    }, Z);
  }, U = (T, B, G, Z, et, it, ht) => {
    for (let ft = 0; ft < B.length; ft++) {
      const ut = T[ft], st = B[ft], wt = (
        // oldVNode may be an errored async setup() component inside Suspense
        // which will not have a mounted element
        ut.el && // - In the case of a Fragment, we need to provide the actual parent
        // of the Fragment itself so it can move its children.
        (ut.type === jn || // - In the case of different nodes, there is going to be a replacement
        // which also requires the correct parent container
        !Pi(ut, st) || // - In the case of a component, it could contain anything.
        ut.shapeFlag & 70) ? m(ut.el) : (
          // In other cases, the parent container is not actually used so we
          // just pass the block element here to avoid a DOM parentNode call.
          G
        )
      );
      x(
        ut,
        st,
        wt,
        null,
        Z,
        et,
        it,
        ht,
        !0
      );
    }
  }, q = (T, B, G, Z, et) => {
    if (B !== G) {
      if (B !== ce)
        for (const it in B)
          !Li(it) && !(it in G) && C(
            T,
            it,
            B[it],
            null,
            et,
            Z
          );
      for (const it in G) {
        if (Li(it)) continue;
        const ht = G[it], ft = B[it];
        ht !== ft && it !== "value" && C(T, it, ft, ht, et, Z);
      }
      "value" in G && C(T, "value", B.value, G.value, et);
    }
  }, Y = (T, B, G, Z, et, it, ht, ft, ut) => {
    const st = B.el = T ? T.el : _(""), wt = B.anchor = T ? T.anchor : _("");
    let { patchFlag: yt, dynamicChildren: _t, slotScopeIds: Q } = B;
    Q && (ft = ft ? ft.concat(Q) : Q), T == null ? (g(st, G, Z), g(wt, G, Z), M(
      // #10007
      // such fragment like `<></>` will be compiled into
      // a fragment which doesn't have a children.
      // In this case fallback to an empty array
      B.children || [],
      G,
      wt,
      et,
      it,
      ht,
      ft,
      ut
    )) : yt > 0 && yt & 64 && _t && // #2715 the previous fragment could've been a BAILed one as a result
    // of renderSlot() with no valid children
    T.dynamicChildren ? (U(
      T.dynamicChildren,
      _t,
      G,
      et,
      it,
      ht,
      ft
    ), // #2080 if the stable fragment has a key, it's a <template v-for> that may
    //  get moved around. Make sure all root level vnodes inherit el.
    // #2134 or if it's a component root, it may also get moved around
    // as the component is being moved.
    (B.key != null || et && B === et.subTree) && gu(
      T,
      B,
      !0
      /* shallow */
    )) : lt(
      T,
      B,
      G,
      wt,
      et,
      it,
      ht,
      ft,
      ut
    );
  }, K = (T, B, G, Z, et, it, ht, ft, ut) => {
    B.slotScopeIds = ft, T == null ? B.shapeFlag & 512 ? et.ctx.activate(
      B,
      G,
      Z,
      ht,
      ut
    ) : tt(
      B,
      G,
      Z,
      et,
      it,
      ht,
      ut
    ) : at(T, B, ut);
  }, tt = (T, B, G, Z, et, it, ht) => {
    const ft = T.component = $y(
      T,
      Z,
      et
    );
    if (iu(T) && (ft.ctx.renderer = Lt), Gy(ft, !1, ht), ft.asyncDep) {
      if (et && et.registerDep(ft, nt, ht), !T.el) {
        const ut = ft.subTree = _r(Hi);
        P(null, ut, B, G);
      }
    } else
      nt(
        ft,
        T,
        B,
        G,
        et,
        it,
        ht
      );
  }, at = (T, B, G) => {
    const Z = B.component = T.component;
    if (Ay(T, B, G))
      if (Z.asyncDep && !Z.asyncResolved) {
        rt(Z, B, G);
        return;
      } else
        Z.next = B, Z.update();
    else
      B.el = T.el, Z.vnode = B;
  }, nt = (T, B, G, Z, et, it, ht) => {
    const ft = () => {
      if (T.isMounted) {
        let { next: yt, bu: _t, u: Q, parent: ct, vnode: mt } = T;
        {
          const Xt = _u(T);
          if (Xt) {
            yt && (yt.el = mt.el, rt(T, yt, ht)), Xt.asyncDep.then(() => {
              T.isUnmounted || ft();
            });
            return;
          }
        }
        let Ot = yt, Bt;
        mr(T, !1), yt ? (yt.el = mt.el, rt(T, yt, ht)) : yt = mt, _t && zs(_t), (Bt = yt.props && yt.props.onVnodeBeforeUpdate) && sn(Bt, ct, yt, mt), mr(T, !0);
        const Kt = lc(T), ne = T.subTree;
        T.subTree = Kt, x(
          ne,
          Kt,
          // parent may have changed if it's in a teleport
          m(ne.el),
          // anchor may have changed if it's in a fragment
          Qt(ne),
          T,
          et,
          it
        ), yt.el = Kt.el, Ot === null && Ry(T, Kt.el), Q && Ae(Q, et), (Bt = yt.props && yt.props.onVnodeUpdated) && Ae(
          () => sn(Bt, ct, yt, mt),
          et
        );
      } else {
        let yt;
        const { el: _t, props: Q } = B, { bm: ct, m: mt, parent: Ot, root: Bt, type: Kt } = T, ne = Bi(B);
        mr(T, !1), ct && zs(ct), !ne && (yt = Q && Q.onVnodeBeforeMount) && sn(yt, Ot, B), mr(T, !0);
        {
          Bt.ce && Bt.ce._injectChildStyle(Kt);
          const Xt = T.subTree = lc(T);
          x(
            null,
            Xt,
            G,
            Z,
            T,
            et,
            it
          ), B.el = Xt.el;
        }
        if (mt && Ae(mt, et), !ne && (yt = Q && Q.onVnodeMounted)) {
          const Xt = B;
          Ae(
            () => sn(yt, Ot, Xt),
            et
          );
        }
        (B.shapeFlag & 256 || Ot && Bi(Ot.vnode) && Ot.vnode.shapeFlag & 256) && T.a && Ae(T.a, et), T.isMounted = !0, B = G = Z = null;
      }
    };
    T.scope.on();
    const ut = T.effect = new Bc(ft);
    T.scope.off();
    const st = T.update = ut.run.bind(ut), wt = T.job = ut.runIfDirty.bind(ut);
    wt.i = T, wt.id = T.uid, ut.scheduler = () => xa(wt), mr(T, !0), st();
  }, rt = (T, B, G) => {
    B.component = T;
    const Z = T.vnode.props;
    T.vnode = B, T.next = null, my(T, B.props, Z, G), _y(T, B.children, G), Kn(), ec(T), Yn();
  }, lt = (T, B, G, Z, et, it, ht, ft, ut = !1) => {
    const st = T && T.children, wt = T ? T.shapeFlag : 0, yt = B.children, { patchFlag: _t, shapeFlag: Q } = B;
    if (_t > 0) {
      if (_t & 128) {
        Ct(
          st,
          yt,
          G,
          Z,
          et,
          it,
          ht,
          ft,
          ut
        );
        return;
      } else if (_t & 256) {
        bt(
          st,
          yt,
          G,
          Z,
          et,
          it,
          ht,
          ft,
          ut
        );
        return;
      }
    }
    Q & 8 ? (wt & 16 && Gt(st, et, it), yt !== st && y(G, yt)) : wt & 16 ? Q & 16 ? Ct(
      st,
      yt,
      G,
      Z,
      et,
      it,
      ht,
      ft,
      ut
    ) : Gt(st, et, it, !0) : (wt & 8 && y(G, ""), Q & 16 && M(
      yt,
      G,
      Z,
      et,
      it,
      ht,
      ft,
      ut
    ));
  }, bt = (T, B, G, Z, et, it, ht, ft, ut) => {
    T = T || ui, B = B || ui;
    const st = T.length, wt = B.length, yt = Math.min(st, wt);
    let _t;
    for (_t = 0; _t < yt; _t++) {
      const Q = B[_t] = ut ? $n(B[_t]) : ln(B[_t]);
      x(
        T[_t],
        Q,
        G,
        null,
        et,
        it,
        ht,
        ft,
        ut
      );
    }
    st > wt ? Gt(
      T,
      et,
      it,
      !0,
      !1,
      yt
    ) : M(
      B,
      G,
      Z,
      et,
      it,
      ht,
      ft,
      ut,
      yt
    );
  }, Ct = (T, B, G, Z, et, it, ht, ft, ut) => {
    let st = 0;
    const wt = B.length;
    let yt = T.length - 1, _t = wt - 1;
    for (; st <= yt && st <= _t; ) {
      const Q = T[st], ct = B[st] = ut ? $n(B[st]) : ln(B[st]);
      if (Pi(Q, ct))
        x(
          Q,
          ct,
          G,
          null,
          et,
          it,
          ht,
          ft,
          ut
        );
      else
        break;
      st++;
    }
    for (; st <= yt && st <= _t; ) {
      const Q = T[yt], ct = B[_t] = ut ? $n(B[_t]) : ln(B[_t]);
      if (Pi(Q, ct))
        x(
          Q,
          ct,
          G,
          null,
          et,
          it,
          ht,
          ft,
          ut
        );
      else
        break;
      yt--, _t--;
    }
    if (st > yt) {
      if (st <= _t) {
        const Q = _t + 1, ct = Q < wt ? B[Q].el : Z;
        for (; st <= _t; )
          x(
            null,
            B[st] = ut ? $n(B[st]) : ln(B[st]),
            G,
            ct,
            et,
            it,
            ht,
            ft,
            ut
          ), st++;
      }
    } else if (st > _t)
      for (; st <= yt; )
        Pt(T[st], et, it, !0), st++;
    else {
      const Q = st, ct = st, mt = /* @__PURE__ */ new Map();
      for (st = ct; st <= _t; st++) {
        const te = B[st] = ut ? $n(B[st]) : ln(B[st]);
        te.key != null && mt.set(te.key, st);
      }
      let Ot, Bt = 0;
      const Kt = _t - ct + 1;
      let ne = !1, Xt = 0;
      const re = new Array(Kt);
      for (st = 0; st < Kt; st++) re[st] = 0;
      for (st = Q; st <= yt; st++) {
        const te = T[st];
        if (Bt >= Kt) {
          Pt(te, et, it, !0);
          continue;
        }
        let ee;
        if (te.key != null)
          ee = mt.get(te.key);
        else
          for (Ot = ct; Ot <= _t; Ot++)
            if (re[Ot - ct] === 0 && Pi(te, B[Ot])) {
              ee = Ot;
              break;
            }
        ee === void 0 ? Pt(te, et, it, !0) : (re[ee - ct] = st + 1, ee >= Xt ? Xt = ee : ne = !0, x(
          te,
          B[ee],
          G,
          null,
          et,
          it,
          ht,
          ft,
          ut
        ), Bt++);
      }
      const pe = ne ? xy(re) : ui;
      for (Ot = pe.length - 1, st = Kt - 1; st >= 0; st--) {
        const te = ct + st, ee = B[te], Zn = te + 1 < wt ? B[te + 1].el : Z;
        re[st] === 0 ? x(
          null,
          ee,
          G,
          Zn,
          et,
          it,
          ht,
          ft,
          ut
        ) : ne && (Ot < 0 || st !== pe[Ot] ? St(ee, G, Zn, 2) : Ot--);
      }
    }
  }, St = (T, B, G, Z, et = null) => {
    const { el: it, type: ht, transition: ft, children: ut, shapeFlag: st } = T;
    if (st & 6) {
      St(T.component.subTree, B, G, Z);
      return;
    }
    if (st & 128) {
      T.suspense.move(B, G, Z);
      return;
    }
    if (st & 64) {
      ht.move(T, B, G, Lt);
      return;
    }
    if (ht === jn) {
      g(it, B, G);
      for (let yt = 0; yt < ut.length; yt++)
        St(ut[yt], B, G, Z);
      g(T.anchor, B, G);
      return;
    }
    if (ht === Ys) {
      R(T, B, G);
      return;
    }
    if (Z !== 2 && st & 1 && ft)
      if (Z === 0)
        ft.beforeEnter(it), g(it, B, G), Ae(() => ft.enter(it), et);
      else {
        const { leave: yt, delayLeave: _t, afterLeave: Q } = ft, ct = () => g(it, B, G), mt = () => {
          yt(it, () => {
            ct(), Q && Q();
          });
        };
        _t ? _t(it, ct, mt) : mt();
      }
    else
      g(it, B, G);
  }, Pt = (T, B, G, Z = !1, et = !1) => {
    const {
      type: it,
      props: ht,
      ref: ft,
      children: ut,
      dynamicChildren: st,
      shapeFlag: wt,
      patchFlag: yt,
      dirs: _t,
      cacheIndex: Q
    } = T;
    if (yt === -2 && (et = !1), ft != null && wo(ft, null, G, T, !0), Q != null && (B.renderCache[Q] = void 0), wt & 256) {
      B.ctx.deactivate(T);
      return;
    }
    const ct = wt & 1 && _t, mt = !Bi(T);
    let Ot;
    if (mt && (Ot = ht && ht.onVnodeBeforeUnmount) && sn(Ot, B, T), wt & 6)
      Et(T.component, G, Z);
    else {
      if (wt & 128) {
        T.suspense.unmount(G, Z);
        return;
      }
      ct && yr(T, null, B, "beforeUnmount"), wt & 64 ? T.type.remove(
        T,
        B,
        G,
        Lt,
        Z
      ) : st && // #5154
      // when v-once is used inside a block, setBlockTracking(-1) marks the
      // parent block with hasOnce: true
      // so that it doesn't take the fast path during unmount - otherwise
      // components nested in v-once are never unmounted.
      !st.hasOnce && // #1153: fast path should not be taken for non-stable (v-for) fragments
      (it !== jn || yt > 0 && yt & 64) ? Gt(
        st,
        B,
        G,
        !1,
        !0
      ) : (it === jn && yt & 384 || !et && wt & 16) && Gt(ut, B, G), Z && pt(T);
    }
    (mt && (Ot = ht && ht.onVnodeUnmounted) || ct) && Ae(() => {
      Ot && sn(Ot, B, T), ct && yr(T, null, B, "unmounted");
    }, G);
  }, pt = (T) => {
    const { type: B, el: G, anchor: Z, transition: et } = T;
    if (B === jn) {
      Tt(G, Z);
      return;
    }
    if (B === Ys) {
      L(T);
      return;
    }
    const it = () => {
      w(G), et && !et.persisted && et.afterLeave && et.afterLeave();
    };
    if (T.shapeFlag & 1 && et && !et.persisted) {
      const { leave: ht, delayLeave: ft } = et, ut = () => ht(G, it);
      ft ? ft(T.el, it, ut) : ut();
    } else
      it();
  }, Tt = (T, B) => {
    let G;
    for (; T !== B; )
      G = v(T), w(T), T = G;
    w(B);
  }, Et = (T, B, G) => {
    const { bum: Z, scope: et, job: it, subTree: ht, um: ft, m: ut, a: st } = T;
    ac(ut), ac(st), Z && zs(Z), et.stop(), it && (it.flags |= 8, Pt(ht, T, B, G)), ft && Ae(ft, B), Ae(() => {
      T.isUnmounted = !0;
    }, B), B && B.pendingBranch && !B.isUnmounted && T.asyncDep && !T.asyncResolved && T.suspenseId === B.pendingId && (B.deps--, B.deps === 0 && B.resolve());
  }, Gt = (T, B, G, Z = !1, et = !1, it = 0) => {
    for (let ht = it; ht < T.length; ht++)
      Pt(T[ht], B, G, Z, et);
  }, Qt = (T) => {
    if (T.shapeFlag & 6)
      return Qt(T.component.subTree);
    if (T.shapeFlag & 128)
      return T.suspense.next();
    const B = v(T.anchor || T.el), G = B && B[$f];
    return G ? v(G) : B;
  };
  let Yt = !1;
  const Mt = (T, B, G) => {
    T == null ? B._vnode && Pt(B._vnode, null, null, !0) : x(
      B._vnode || null,
      T,
      B,
      null,
      null,
      null,
      G
    ), B._vnode = T, Yt || (Yt = !0, ec(), tu(), Yt = !1);
  }, Lt = {
    p: x,
    um: Pt,
    m: St,
    r: pt,
    mt: tt,
    mc: M,
    pc: lt,
    pbc: U,
    n: Qt,
    o: l
  };
  return {
    render: Mt,
    hydrate: void 0,
    createApp: py(Mt)
  };
}
function Ws({ type: l, props: u }, f) {
  return f === "svg" && l === "foreignObject" || f === "mathml" && l === "annotation-xml" && u && u.encoding && u.encoding.includes("html") ? void 0 : f;
}
function mr({ effect: l, job: u }, f) {
  f ? (l.flags |= 32, u.flags |= 4) : (l.flags &= -33, u.flags &= -5);
}
function ky(l, u) {
  return (!l || l && !l.pendingBranch) && u && !u.persisted;
}
function gu(l, u, f = !1) {
  const g = l.children, w = u.children;
  if (Dt(g) && Dt(w))
    for (let C = 0; C < g.length; C++) {
      const d = g[C];
      let _ = w[C];
      _.shapeFlag & 1 && !_.dynamicChildren && ((_.patchFlag <= 0 || _.patchFlag === 32) && (_ = w[C] = $n(w[C]), _.el = d.el), !f && _.patchFlag !== -2 && gu(d, _)), _.type === Lo && (_.el = d.el);
    }
}
function xy(l) {
  const u = l.slice(), f = [0];
  let g, w, C, d, _;
  const a = l.length;
  for (g = 0; g < a; g++) {
    const p = l[g];
    if (p !== 0) {
      if (w = f[f.length - 1], l[w] < p) {
        u[g] = w, f.push(g);
        continue;
      }
      for (C = 0, d = f.length - 1; C < d; )
        _ = C + d >> 1, l[f[_]] < p ? C = _ + 1 : d = _;
      p < l[f[C]] && (C > 0 && (u[g] = f[C - 1]), f[C] = g);
    }
  }
  for (C = f.length, d = f[C - 1]; C-- > 0; )
    f[C] = d, d = u[d];
  return f;
}
function _u(l) {
  const u = l.subTree.component;
  if (u)
    return u.asyncDep && !u.asyncResolved ? u : _u(u);
}
function ac(l) {
  if (l)
    for (let u = 0; u < l.length; u++)
      l[u].flags |= 8;
}
const Oy = Symbol.for("v-scx"), Cy = () => fo(Oy);
function Ks(l, u, f) {
  return wu(l, u, f);
}
function wu(l, u, f = ce) {
  const { immediate: g, deep: w, flush: C, once: d } = f, _ = Pe({}, f), a = u && g || !u && C !== "post";
  let p;
  if (qi) {
    if (C === "sync") {
      const j = Cy();
      p = j.__watcherHandles || (j.__watcherHandles = []);
    } else if (!a) {
      const j = () => {
      };
      return j.stop = un, j.resume = un, j.pause = un, j;
    }
  }
  const y = Ce;
  _.call = (j, O, x) => dn(j, y, O, x);
  let m = !1;
  C === "post" ? _.scheduler = (j) => {
    Ae(j, y && y.suspense);
  } : C !== "sync" && (m = !0, _.scheduler = (j, O) => {
    O ? j() : xa(j);
  }), _.augmentJob = (j) => {
    u && (j.flags |= 4), m && (j.flags |= 2, y && (j.id = y.uid, j.i = y));
  };
  const v = Mf(l, u, _);
  return qi && (p ? p.push(v) : a && v()), v;
}
function Ey(l, u, f) {
  const g = this.proxy, w = me(l) ? l.includes(".") ? ju(g, l) : () => g[l] : l.bind(g, g);
  let C;
  Ht(u) ? C = u : (C = u.handler, f = u);
  const d = $i(this), _ = wu(w, C.bind(g), f);
  return d(), _;
}
function ju(l, u) {
  const f = u.split(".");
  return () => {
    let g = l;
    for (let w = 0; w < f.length && g; w++)
      g = g[f[w]];
    return g;
  };
}
const Sy = (l, u) => u === "modelValue" || u === "model-value" ? l.modelModifiers : l[`${u}Modifiers`] || l[`${Jn(u)}Modifiers`] || l[`${wr(u)}Modifiers`];
function Py(l, u, ...f) {
  if (l.isUnmounted) return;
  const g = l.vnode.props || ce;
  let w = f;
  const C = u.startsWith("update:"), d = C && Sy(g, u.slice(7));
  d && (d.trim && (w = f.map((y) => me(y) ? y.trim() : y)), d.number && (w = f.map(of)));
  let _, a = g[_ = Hs(u)] || // also try camelCase event handler (#2249)
  g[_ = Hs(Jn(u))];
  !a && C && (a = g[_ = Hs(wr(u))]), a && dn(
    a,
    l,
    6,
    w
  );
  const p = g[_ + "Once"];
  if (p) {
    if (!l.emitted)
      l.emitted = {};
    else if (l.emitted[_])
      return;
    l.emitted[_] = !0, dn(
      p,
      l,
      6,
      w
    );
  }
}
function ku(l, u, f = !1) {
  const g = u.emitsCache, w = g.get(l);
  if (w !== void 0)
    return w;
  const C = l.emits;
  let d = {}, _ = !1;
  if (!Ht(l)) {
    const a = (p) => {
      const y = ku(p, u, !0);
      y && (_ = !0, Pe(d, y));
    };
    !f && u.mixins.length && u.mixins.forEach(a), l.extends && a(l.extends), l.mixins && l.mixins.forEach(a);
  }
  return !C && !_ ? (de(l) && g.set(l, null), null) : (Dt(C) ? C.forEach((a) => d[a] = null) : Pe(d, C), de(l) && g.set(l, d), d);
}
function To(l, u) {
  return !l || !xo(u) ? !1 : (u = u.slice(2).replace(/Once$/, ""), Zt(l, u[0].toLowerCase() + u.slice(1)) || Zt(l, wr(u)) || Zt(l, u));
}
function lc(l) {
  const {
    type: u,
    vnode: f,
    proxy: g,
    withProxy: w,
    propsOptions: [C],
    slots: d,
    attrs: _,
    emit: a,
    render: p,
    renderCache: y,
    props: m,
    data: v,
    setupState: j,
    ctx: O,
    inheritAttrs: x
  } = l, S = _o(l);
  let P, A;
  try {
    if (f.shapeFlag & 4) {
      const L = w || g, D = L;
      P = ln(
        p.call(
          D,
          L,
          y,
          m,
          j,
          v,
          O
        )
      ), A = _;
    } else {
      const L = u;
      P = ln(
        L.length > 1 ? L(
          m,
          { attrs: _, slots: d, emit: a }
        ) : L(
          m,
          null
        )
      ), A = u.props ? _ : Ty(_);
    }
  } catch (L) {
    Fi.length = 0, So(L, l, 1), P = _r(Hi);
  }
  let R = P;
  if (A && x !== !1) {
    const L = Object.keys(A), { shapeFlag: D } = R;
    L.length && D & 7 && (C && L.some(ha) && (A = Ly(
      A,
      C
    )), R = yi(R, A, !1, !0));
  }
  return f.dirs && (R = yi(R, null, !1, !0), R.dirs = R.dirs ? R.dirs.concat(f.dirs) : f.dirs), f.transition && Oa(R, f.transition), P = R, _o(S), P;
}
const Ty = (l) => {
  let u;
  for (const f in l)
    (f === "class" || f === "style" || xo(f)) && ((u || (u = {}))[f] = l[f]);
  return u;
}, Ly = (l, u) => {
  const f = {};
  for (const g in l)
    (!ha(g) || !(g.slice(9) in u)) && (f[g] = l[g]);
  return f;
};
function Ay(l, u, f) {
  const { props: g, children: w, component: C } = l, { props: d, children: _, patchFlag: a } = u, p = C.emitsOptions;
  if (u.dirs || u.transition)
    return !0;
  if (f && a >= 0) {
    if (a & 1024)
      return !0;
    if (a & 16)
      return g ? cc(g, d, p) : !!d;
    if (a & 8) {
      const y = u.dynamicProps;
      for (let m = 0; m < y.length; m++) {
        const v = y[m];
        if (d[v] !== g[v] && !To(p, v))
          return !0;
      }
    }
  } else
    return (w || _) && (!_ || !_.$stable) ? !0 : g === d ? !1 : g ? d ? cc(g, d, p) : !0 : !!d;
  return !1;
}
function cc(l, u, f) {
  const g = Object.keys(u);
  if (g.length !== Object.keys(l).length)
    return !0;
  for (let w = 0; w < g.length; w++) {
    const C = g[w];
    if (u[C] !== l[C] && !To(f, C))
      return !0;
  }
  return !1;
}
function Ry({ vnode: l, parent: u }, f) {
  for (; u; ) {
    const g = u.subTree;
    if (g.suspense && g.suspense.activeBranch === l && (g.el = l.el), g === l)
      (l = u.vnode).el = f, u = u.parent;
    else
      break;
  }
}
const xu = (l) => l.__isSuspense;
function Iy(l, u) {
  u && u.pendingBranch ? Dt(l) ? u.effects.push(...l) : u.effects.push(l) : qf(l);
}
const jn = Symbol.for("v-fgt"), Lo = Symbol.for("v-txt"), Hi = Symbol.for("v-cmt"), Ys = Symbol.for("v-stc"), Fi = [];
let Be = null;
function By(l = !1) {
  Fi.push(Be = l ? null : []);
}
function Ny() {
  Fi.pop(), Be = Fi[Fi.length - 1] || null;
}
let zi = 1;
function uc(l, u = !1) {
  zi += l, l < 0 && Be && u && (Be.hasOnce = !0);
}
function Fy(l) {
  return l.dynamicChildren = zi > 0 ? Be || ui : null, Ny(), zi > 0 && Be && Be.push(l), l;
}
function Dy(l, u, f, g, w, C) {
  return Fy(
    Ea(
      l,
      u,
      f,
      g,
      w,
      C,
      !0
    )
  );
}
function Ou(l) {
  return l ? l.__v_isVNode === !0 : !1;
}
function Pi(l, u) {
  return l.type === u.type && l.key === u.key;
}
const Cu = ({ key: l }) => l ?? null, yo = ({
  ref: l,
  ref_key: u,
  ref_for: f
}) => (typeof l == "number" && (l = "" + l), l != null ? me(l) || Ee(l) || Ht(l) ? { i: cn, r: l, k: u, f: !!f } : l : null);
function Ea(l, u = null, f = null, g = 0, w = null, C = l === jn ? 0 : 1, d = !1, _ = !1) {
  const a = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: l,
    props: u,
    key: u && Cu(u),
    ref: u && yo(u),
    scopeId: nu,
    slotScopeIds: null,
    children: f,
    component: null,
    suspense: null,
    ssContent: null,
    ssFallback: null,
    dirs: null,
    transition: null,
    el: null,
    anchor: null,
    target: null,
    targetStart: null,
    targetAnchor: null,
    staticCount: 0,
    shapeFlag: C,
    patchFlag: g,
    dynamicProps: w,
    dynamicChildren: null,
    appContext: null,
    ctx: cn
  };
  return _ ? (Sa(a, f), C & 128 && l.normalize(a)) : f && (a.shapeFlag |= me(f) ? 8 : 16), zi > 0 && // avoid a block node from tracking itself
  !d && // has current parent block
  Be && // presence of a patch flag indicates this node needs patching on updates.
  // component nodes also should always be patched, because even if the
  // component doesn't need to update, it needs to persist the instance on to
  // the next vnode so that it can be properly unmounted later.
  (a.patchFlag > 0 || C & 6) && // the EVENTS flag is only for hydration and if it is the only flag, the
  // vnode should not be considered dynamic due to handler caching.
  a.patchFlag !== 32 && Be.push(a), a;
}
const _r = My;
function My(l, u = null, f = null, g = 0, w = null, C = !1) {
  if ((!l || l === oy) && (l = Hi), Ou(l)) {
    const _ = yi(
      l,
      u,
      !0
      /* mergeRef: true */
    );
    return f && Sa(_, f), zi > 0 && !C && Be && (_.shapeFlag & 6 ? Be[Be.indexOf(l)] = _ : Be.push(_)), _.patchFlag = -2, _;
  }
  if (Yy(l) && (l = l.__vccOpts), u) {
    u = Vy(u);
    let { class: _, style: a } = u;
    _ && !me(_) && (u.class = ya(_)), de(a) && (ka(a) && !Dt(a) && (a = Pe({}, a)), u.style = fa(a));
  }
  const d = me(l) ? 1 : xu(l) ? 128 : Gf(l) ? 64 : de(l) ? 4 : Ht(l) ? 2 : 0;
  return Ea(
    l,
    u,
    f,
    g,
    w,
    d,
    C,
    !0
  );
}
function Vy(l) {
  return l ? ka(l) || du(l) ? Pe({}, l) : l : null;
}
function yi(l, u, f = !1, g = !1) {
  const { props: w, ref: C, patchFlag: d, children: _, transition: a } = l, p = u ? zy(w || {}, u) : w, y = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: l.type,
    props: p,
    key: p && Cu(p),
    ref: u && u.ref ? (
      // #2078 in the case of <component :is="vnode" ref="extra"/>
      // if the vnode itself already has a ref, cloneVNode will need to merge
      // the refs so the single vnode can be set on multiple refs
      f && C ? Dt(C) ? C.concat(yo(u)) : [C, yo(u)] : yo(u)
    ) : C,
    scopeId: l.scopeId,
    slotScopeIds: l.slotScopeIds,
    children: _,
    target: l.target,
    targetStart: l.targetStart,
    targetAnchor: l.targetAnchor,
    staticCount: l.staticCount,
    shapeFlag: l.shapeFlag,
    // if the vnode is cloned with extra props, we can no longer assume its
    // existing patch flag to be reliable and need to add the FULL_PROPS flag.
    // note: preserve flag for fragments since they use the flag for children
    // fast paths only.
    patchFlag: u && l.type !== jn ? d === -1 ? 16 : d | 16 : d,
    dynamicProps: l.dynamicProps,
    dynamicChildren: l.dynamicChildren,
    appContext: l.appContext,
    dirs: l.dirs,
    transition: a,
    // These should technically only be non-null on mounted VNodes. However,
    // they *should* be copied for kept-alive vnodes. So we just always copy
    // them since them being non-null during a mount doesn't affect the logic as
    // they will simply be overwritten.
    component: l.component,
    suspense: l.suspense,
    ssContent: l.ssContent && yi(l.ssContent),
    ssFallback: l.ssFallback && yi(l.ssFallback),
    el: l.el,
    anchor: l.anchor,
    ctx: l.ctx,
    ce: l.ce
  };
  return a && g && Oa(
    y,
    a.clone(y)
  ), y;
}
function Hy(l = " ", u = 0) {
  return _r(Lo, null, l, u);
}
function ln(l) {
  return l == null || typeof l == "boolean" ? _r(Hi) : Dt(l) ? _r(
    jn,
    null,
    // #3666, avoid reference pollution when reusing vnode
    l.slice()
  ) : Ou(l) ? $n(l) : _r(Lo, null, String(l));
}
function $n(l) {
  return l.el === null && l.patchFlag !== -1 || l.memo ? l : yi(l);
}
function Sa(l, u) {
  let f = 0;
  const { shapeFlag: g } = l;
  if (u == null)
    u = null;
  else if (Dt(u))
    f = 16;
  else if (typeof u == "object")
    if (g & 65) {
      const w = u.default;
      w && (w._c && (w._d = !1), Sa(l, w()), w._c && (w._d = !0));
      return;
    } else {
      f = 32;
      const w = u._;
      !w && !du(u) ? u._ctx = cn : w === 3 && cn && (cn.slots._ === 1 ? u._ = 1 : (u._ = 2, l.patchFlag |= 1024));
    }
  else Ht(u) ? (u = { default: u, _ctx: cn }, f = 32) : (u = String(u), g & 64 ? (f = 16, u = [Hy(u)]) : f = 8);
  l.children = u, l.shapeFlag |= f;
}
function zy(...l) {
  const u = {};
  for (let f = 0; f < l.length; f++) {
    const g = l[f];
    for (const w in g)
      if (w === "class")
        u.class !== g.class && (u.class = ya([u.class, g.class]));
      else if (w === "style")
        u.style = fa([u.style, g.style]);
      else if (xo(w)) {
        const C = u[w], d = g[w];
        d && C !== d && !(Dt(C) && C.includes(d)) && (u[w] = C ? [].concat(C, d) : d);
      } else w !== "" && (u[w] = g[w]);
  }
  return u;
}
function sn(l, u, f, g = null) {
  dn(l, u, 7, [
    f,
    g
  ]);
}
const qy = cu();
let Uy = 0;
function $y(l, u, f) {
  const g = l.type, w = (u ? u.appContext : l.appContext) || qy, C = {
    uid: Uy++,
    vnode: l,
    type: g,
    parent: u,
    appContext: w,
    root: null,
    // to be immediately set
    next: null,
    subTree: null,
    // will be set synchronously right after creation
    effect: null,
    update: null,
    // will be set synchronously right after creation
    job: null,
    scope: new df(
      !0
      /* detached */
    ),
    render: null,
    proxy: null,
    exposed: null,
    exposeProxy: null,
    withProxy: null,
    provides: u ? u.provides : Object.create(w.provides),
    ids: u ? u.ids : ["", 0, 0],
    accessCache: null,
    renderCache: [],
    // local resolved assets
    components: null,
    directives: null,
    // resolved props and emits options
    propsOptions: fu(g, w),
    emitsOptions: ku(g, w),
    // emit
    emit: null,
    // to be set immediately
    emitted: null,
    // props default value
    propsDefaults: ce,
    // inheritAttrs
    inheritAttrs: g.inheritAttrs,
    // state
    ctx: ce,
    data: ce,
    props: ce,
    attrs: ce,
    slots: ce,
    refs: ce,
    setupState: ce,
    setupContext: null,
    // suspense related
    suspense: f,
    suspenseId: f ? f.pendingId : 0,
    asyncDep: null,
    asyncResolved: !1,
    // lifecycle hooks
    // not using enums here because it results in computed properties
    isMounted: !1,
    isUnmounted: !1,
    isDeactivated: !1,
    bc: null,
    c: null,
    bm: null,
    m: null,
    bu: null,
    u: null,
    um: null,
    bum: null,
    da: null,
    a: null,
    rtg: null,
    rtc: null,
    ec: null,
    sp: null
  };
  return C.ctx = { _: C }, C.root = u ? u.root : C, C.emit = Py.bind(null, C), l.ce && l.ce(C), C;
}
let Ce = null, ko, la;
{
  const l = Eo(), u = (f, g) => {
    let w;
    return (w = l[f]) || (w = l[f] = []), w.push(g), (C) => {
      w.length > 1 ? w.forEach((d) => d(C)) : w[0](C);
    };
  };
  ko = u(
    "__VUE_INSTANCE_SETTERS__",
    (f) => Ce = f
  ), la = u(
    "__VUE_SSR_SETTERS__",
    (f) => qi = f
  );
}
const $i = (l) => {
  const u = Ce;
  return ko(l), l.scope.on(), () => {
    l.scope.off(), ko(u);
  };
}, hc = () => {
  Ce && Ce.scope.off(), ko(null);
};
function Eu(l) {
  return l.vnode.shapeFlag & 4;
}
let qi = !1;
function Gy(l, u = !1, f = !1) {
  u && la(u);
  const { props: g, children: w } = l.vnode, C = Eu(l);
  yy(l, g, C, u), gy(l, w, f);
  const d = C ? Jy(l, u) : void 0;
  return u && la(!1), d;
}
function Jy(l, u) {
  const f = l.type;
  l.accessCache = /* @__PURE__ */ Object.create(null), l.proxy = new Proxy(l.ctx, sy);
  const { setup: g } = f;
  if (g) {
    Kn();
    const w = l.setupContext = g.length > 1 ? Ky(l) : null, C = $i(l), d = Ui(
      g,
      l,
      0,
      [
        l.props,
        w
      ]
    ), _ = Cc(d);
    if (Yn(), C(), (_ || l.sp) && !Bi(l) && ru(l), _) {
      if (d.then(hc, hc), u)
        return d.then((a) => {
          dc(l, a);
        }).catch((a) => {
          So(a, l, 0);
        });
      l.asyncDep = d;
    } else
      dc(l, d);
  } else
    Su(l);
}
function dc(l, u, f) {
  Ht(u) ? l.type.__ssrInlineRender ? l.ssrRender = u : l.render = u : de(u) && (l.setupState = Zc(u)), Su(l);
}
function Su(l, u, f) {
  const g = l.type;
  l.render || (l.render = g.render || un);
  {
    const w = $i(l);
    Kn();
    try {
      ay(l);
    } finally {
      Yn(), w();
    }
  }
}
const Wy = {
  get(l, u) {
    return _e(l, "get", ""), l[u];
  }
};
function Ky(l) {
  const u = (f) => {
    l.exposed = f || {};
  };
  return {
    attrs: new Proxy(l.attrs, Wy),
    slots: l.slots,
    emit: l.emit,
    expose: u
  };
}
function Pa(l) {
  return l.exposed ? l.exposeProxy || (l.exposeProxy = new Proxy(Zc(Rf(l.exposed)), {
    get(u, f) {
      if (f in u)
        return u[f];
      if (f in Ni)
        return Ni[f](l);
    },
    has(u, f) {
      return f in u || f in Ni;
    }
  })) : l.proxy;
}
function Yy(l) {
  return Ht(l) && "__vccOpts" in l;
}
const Zy = (l, u) => Ff(l, u, qi), Qy = "3.5.13";
/**
* @vue/runtime-dom v3.5.13
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let ca;
const pc = typeof window < "u" && window.trustedTypes;
if (pc)
  try {
    ca = /* @__PURE__ */ pc.createPolicy("vue", {
      createHTML: (l) => l
    });
  } catch {
  }
const Pu = ca ? (l) => ca.createHTML(l) : (l) => l, Xy = "http://www.w3.org/2000/svg", tm = "http://www.w3.org/1998/Math/MathML", wn = typeof document < "u" ? document : null, fc = wn && /* @__PURE__ */ wn.createElement("template"), em = {
  insert: (l, u, f) => {
    u.insertBefore(l, f || null);
  },
  remove: (l) => {
    const u = l.parentNode;
    u && u.removeChild(l);
  },
  createElement: (l, u, f, g) => {
    const w = u === "svg" ? wn.createElementNS(Xy, l) : u === "mathml" ? wn.createElementNS(tm, l) : f ? wn.createElement(l, { is: f }) : wn.createElement(l);
    return l === "select" && g && g.multiple != null && w.setAttribute("multiple", g.multiple), w;
  },
  createText: (l) => wn.createTextNode(l),
  createComment: (l) => wn.createComment(l),
  setText: (l, u) => {
    l.nodeValue = u;
  },
  setElementText: (l, u) => {
    l.textContent = u;
  },
  parentNode: (l) => l.parentNode,
  nextSibling: (l) => l.nextSibling,
  querySelector: (l) => wn.querySelector(l),
  setScopeId(l, u) {
    l.setAttribute(u, "");
  },
  // __UNSAFE__
  // Reason: innerHTML.
  // Static content here can only come from compiled templates.
  // As long as the user only uses trusted templates, this is safe.
  insertStaticContent(l, u, f, g, w, C) {
    const d = f ? f.previousSibling : u.lastChild;
    if (w && (w === C || w.nextSibling))
      for (; u.insertBefore(w.cloneNode(!0), f), !(w === C || !(w = w.nextSibling)); )
        ;
    else {
      fc.innerHTML = Pu(
        g === "svg" ? `<svg>${l}</svg>` : g === "mathml" ? `<math>${l}</math>` : l
      );
      const _ = fc.content;
      if (g === "svg" || g === "mathml") {
        const a = _.firstChild;
        for (; a.firstChild; )
          _.appendChild(a.firstChild);
        _.removeChild(a);
      }
      u.insertBefore(_, f);
    }
    return [
      // first
      d ? d.nextSibling : u.firstChild,
      // last
      f ? f.previousSibling : u.lastChild
    ];
  }
}, nm = Symbol("_vtc");
function rm(l, u, f) {
  const g = l[nm];
  g && (u = (u ? [u, ...g] : [...g]).join(" ")), u == null ? l.removeAttribute("class") : f ? l.setAttribute("class", u) : l.className = u;
}
const yc = Symbol("_vod"), im = Symbol("_vsh"), om = Symbol(""), sm = /(^|;)\s*display\s*:/;
function am(l, u, f) {
  const g = l.style, w = me(f);
  let C = !1;
  if (f && !w) {
    if (u)
      if (me(u))
        for (const d of u.split(";")) {
          const _ = d.slice(0, d.indexOf(":")).trim();
          f[_] == null && mo(g, _, "");
        }
      else
        for (const d in u)
          f[d] == null && mo(g, d, "");
    for (const d in f)
      d === "display" && (C = !0), mo(g, d, f[d]);
  } else if (w) {
    if (u !== f) {
      const d = g[om];
      d && (f += ";" + d), g.cssText = f, C = sm.test(f);
    }
  } else u && l.removeAttribute("style");
  yc in l && (l[yc] = C ? g.display : "", l[im] && (g.display = "none"));
}
const mc = /\s*!important$/;
function mo(l, u, f) {
  if (Dt(f))
    f.forEach((g) => mo(l, u, g));
  else if (f == null && (f = ""), u.startsWith("--"))
    l.setProperty(u, f);
  else {
    const g = lm(l, u);
    mc.test(f) ? l.setProperty(
      wr(g),
      f.replace(mc, ""),
      "important"
    ) : l[g] = f;
  }
}
const bc = ["Webkit", "Moz", "ms"], Zs = {};
function lm(l, u) {
  const f = Zs[u];
  if (f)
    return f;
  let g = Jn(u);
  if (g !== "filter" && g in l)
    return Zs[u] = g;
  g = Pc(g);
  for (let w = 0; w < bc.length; w++) {
    const C = bc[w] + g;
    if (C in l)
      return Zs[u] = C;
  }
  return u;
}
const vc = "http://www.w3.org/1999/xlink";
function gc(l, u, f, g, w, C = hf(u)) {
  g && u.startsWith("xlink:") ? f == null ? l.removeAttributeNS(vc, u.slice(6, u.length)) : l.setAttributeNS(vc, u, f) : f == null || C && !Lc(f) ? l.removeAttribute(u) : l.setAttribute(
    u,
    C ? "" : Wn(f) ? String(f) : f
  );
}
function _c(l, u, f, g, w) {
  if (u === "innerHTML" || u === "textContent") {
    f != null && (l[u] = u === "innerHTML" ? Pu(f) : f);
    return;
  }
  const C = l.tagName;
  if (u === "value" && C !== "PROGRESS" && // custom elements may use _value internally
  !C.includes("-")) {
    const _ = C === "OPTION" ? l.getAttribute("value") || "" : l.value, a = f == null ? (
      // #11647: value should be set as empty string for null and undefined,
      // but <input type="checkbox"> should be set as 'on'.
      l.type === "checkbox" ? "on" : ""
    ) : String(f);
    (_ !== a || !("_value" in l)) && (l.value = a), f == null && l.removeAttribute(u), l._value = f;
    return;
  }
  let d = !1;
  if (f === "" || f == null) {
    const _ = typeof l[u];
    _ === "boolean" ? f = Lc(f) : f == null && _ === "string" ? (f = "", d = !0) : _ === "number" && (f = 0, d = !0);
  }
  try {
    l[u] = f;
  } catch {
  }
  d && l.removeAttribute(w || u);
}
function cm(l, u, f, g) {
  l.addEventListener(u, f, g);
}
function um(l, u, f, g) {
  l.removeEventListener(u, f, g);
}
const wc = Symbol("_vei");
function hm(l, u, f, g, w = null) {
  const C = l[wc] || (l[wc] = {}), d = C[u];
  if (g && d)
    d.value = g;
  else {
    const [_, a] = dm(u);
    if (g) {
      const p = C[u] = ym(
        g,
        w
      );
      cm(l, _, p, a);
    } else d && (um(l, _, d, a), C[u] = void 0);
  }
}
const jc = /(?:Once|Passive|Capture)$/;
function dm(l) {
  let u;
  if (jc.test(l)) {
    u = {};
    let g;
    for (; g = l.match(jc); )
      l = l.slice(0, l.length - g[0].length), u[g[0].toLowerCase()] = !0;
  }
  return [l[2] === ":" ? l.slice(3) : wr(l.slice(2)), u];
}
let Qs = 0;
const pm = /* @__PURE__ */ Promise.resolve(), fm = () => Qs || (pm.then(() => Qs = 0), Qs = Date.now());
function ym(l, u) {
  const f = (g) => {
    if (!g._vts)
      g._vts = Date.now();
    else if (g._vts <= f.attached)
      return;
    dn(
      mm(g, f.value),
      u,
      5,
      [g]
    );
  };
  return f.value = l, f.attached = fm(), f;
}
function mm(l, u) {
  if (Dt(u)) {
    const f = l.stopImmediatePropagation;
    return l.stopImmediatePropagation = () => {
      f.call(l), l._stopped = !0;
    }, u.map(
      (g) => (w) => !w._stopped && g && g(w)
    );
  } else
    return u;
}
const kc = (l) => l.charCodeAt(0) === 111 && l.charCodeAt(1) === 110 && // lowercase letter
l.charCodeAt(2) > 96 && l.charCodeAt(2) < 123, bm = (l, u, f, g, w, C) => {
  const d = w === "svg";
  u === "class" ? rm(l, g, d) : u === "style" ? am(l, f, g) : xo(u) ? ha(u) || hm(l, u, f, g, C) : (u[0] === "." ? (u = u.slice(1), !0) : u[0] === "^" ? (u = u.slice(1), !1) : vm(l, u, g, d)) ? (_c(l, u, g), !l.tagName.includes("-") && (u === "value" || u === "checked" || u === "selected") && gc(l, u, g, d, C, u !== "value")) : /* #11081 force set props for possible async custom element */ l._isVueCE && (/[A-Z]/.test(u) || !me(g)) ? _c(l, Jn(u), g, C, u) : (u === "true-value" ? l._trueValue = g : u === "false-value" && (l._falseValue = g), gc(l, u, g, d));
};
function vm(l, u, f, g) {
  if (g)
    return !!(u === "innerHTML" || u === "textContent" || u in l && kc(u) && Ht(f));
  if (u === "spellcheck" || u === "draggable" || u === "translate" || u === "form" || u === "list" && l.tagName === "INPUT" || u === "type" && l.tagName === "TEXTAREA")
    return !1;
  if (u === "width" || u === "height") {
    const w = l.tagName;
    if (w === "IMG" || w === "VIDEO" || w === "CANVAS" || w === "SOURCE")
      return !1;
  }
  return kc(u) && me(f) ? !1 : u in l;
}
const gm = /* @__PURE__ */ Pe({ patchProp: bm }, em);
let xc;
function _m() {
  return xc || (xc = wy(gm));
}
const wm = (...l) => {
  const u = _m().createApp(...l), { mount: f } = u;
  return u.mount = (g) => {
    const w = km(g);
    if (!w) return;
    const C = u._component;
    !Ht(C) && !C.render && !C.template && (C.template = w.innerHTML), w.nodeType === 1 && (w.textContent = "");
    const d = f(w, !1, jm(w));
    return w instanceof Element && (w.removeAttribute("v-cloak"), w.setAttribute("data-v-app", "")), d;
  }, u;
};
function jm(l) {
  if (l instanceof SVGElement)
    return "svg";
  if (typeof MathMLElement == "function" && l instanceof MathMLElement)
    return "mathml";
}
function km(l) {
  return me(l) ? document.querySelector(l) : l;
}
var Tu = { exports: {} };
/*! For license information please see jsoneditor.js.LICENSE.txt */
(function(l, u) {
  (function(f, g) {
    l.exports = g();
  })(self, () => (() => {
    var f = { 9306: (d, _, a) => {
      var p = a(4901), y = a(6823), m = TypeError;
      d.exports = function(v) {
        if (p(v)) return v;
        throw new m(y(v) + " is not a function");
      };
    }, 5548: (d, _, a) => {
      var p = a(3517), y = a(6823), m = TypeError;
      d.exports = function(v) {
        if (p(v)) return v;
        throw new m(y(v) + " is not a constructor");
      };
    }, 3506: (d, _, a) => {
      var p = a(3925), y = String, m = TypeError;
      d.exports = function(v) {
        if (p(v)) return v;
        throw new m("Can't set " + y(v) + " as a prototype");
      };
    }, 6469: (d, _, a) => {
      var p = a(8227), y = a(2360), m = a(4913).f, v = p("unscopables"), j = Array.prototype;
      j[v] === void 0 && m(j, v, { configurable: !0, value: y(null) }), d.exports = function(O) {
        j[v][O] = !0;
      };
    }, 7829: (d, _, a) => {
      var p = a(8183).charAt;
      d.exports = function(y, m, v) {
        return m + (v ? p(y, m).length : 1);
      };
    }, 679: (d, _, a) => {
      var p = a(1625), y = TypeError;
      d.exports = function(m, v) {
        if (p(v, m)) return m;
        throw new y("Incorrect invocation");
      };
    }, 8551: (d, _, a) => {
      var p = a(34), y = String, m = TypeError;
      d.exports = function(v) {
        if (p(v)) return v;
        throw new m(y(v) + " is not an object");
      };
    }, 235: (d, _, a) => {
      var p = a(9213).forEach, y = a(4598)("forEach");
      d.exports = y ? [].forEach : function(m) {
        return p(this, m, arguments.length > 1 ? arguments[1] : void 0);
      };
    }, 7916: (d, _, a) => {
      var p = a(6080), y = a(9565), m = a(8981), v = a(6319), j = a(4209), O = a(3517), x = a(6198), S = a(4659), P = a(81), A = a(851), R = Array;
      d.exports = function(L) {
        var D = m(L), N = O(this), V = arguments.length, M = V > 1 ? arguments[1] : void 0, F = M !== void 0;
        F && (M = p(M, V > 2 ? arguments[2] : void 0));
        var U, q, Y, K, tt, at, nt = A(D), rt = 0;
        if (!nt || this === R && j(nt)) for (U = x(D), q = N ? new this(U) : R(U); U > rt; rt++) at = F ? M(D[rt], rt) : D[rt], S(q, rt, at);
        else for (q = N ? new this() : [], tt = (K = P(D, nt)).next; !(Y = y(tt, K)).done; rt++) at = F ? v(K, M, [Y.value, rt], !0) : Y.value, S(q, rt, at);
        return q.length = rt, q;
      };
    }, 9617: (d, _, a) => {
      var p = a(5397), y = a(5610), m = a(6198), v = function(j) {
        return function(O, x, S) {
          var P = p(O), A = m(P);
          if (A === 0) return !j && -1;
          var R, L = y(S, A);
          if (j && x != x) {
            for (; A > L; ) if ((R = P[L++]) != R) return !0;
          } else for (; A > L; L++) if ((j || L in P) && P[L] === x) return j || L || 0;
          return !j && -1;
        };
      };
      d.exports = { includes: v(!0), indexOf: v(!1) };
    }, 9213: (d, _, a) => {
      var p = a(6080), y = a(9504), m = a(7055), v = a(8981), j = a(6198), O = a(1469), x = y([].push), S = function(P) {
        var A = P === 1, R = P === 2, L = P === 3, D = P === 4, N = P === 6, V = P === 7, M = P === 5 || N;
        return function(F, U, q, Y) {
          for (var K, tt, at = v(F), nt = m(at), rt = j(nt), lt = p(U, q), bt = 0, Ct = Y || O, St = A ? Ct(F, rt) : R || V ? Ct(F, 0) : void 0; rt > bt; bt++) if ((M || bt in nt) && (tt = lt(K = nt[bt], bt, at), P)) if (A) St[bt] = tt;
          else if (tt) switch (P) {
            case 3:
              return !0;
            case 5:
              return K;
            case 6:
              return bt;
            case 2:
              x(St, K);
          }
          else switch (P) {
            case 4:
              return !1;
            case 7:
              x(St, K);
          }
          return N ? -1 : L || D ? D : St;
        };
      };
      d.exports = { forEach: S(0), map: S(1), filter: S(2), some: S(3), every: S(4), find: S(5), findIndex: S(6), filterReject: S(7) };
    }, 597: (d, _, a) => {
      var p = a(9039), y = a(8227), m = a(7388), v = y("species");
      d.exports = function(j) {
        return m >= 51 || !p(function() {
          var O = [];
          return (O.constructor = {})[v] = function() {
            return { foo: 1 };
          }, O[j](Boolean).foo !== 1;
        });
      };
    }, 4598: (d, _, a) => {
      var p = a(9039);
      d.exports = function(y, m) {
        var v = [][y];
        return !!v && p(function() {
          v.call(null, m || function() {
            return 1;
          }, 1);
        });
      };
    }, 926: (d, _, a) => {
      var p = a(9306), y = a(8981), m = a(7055), v = a(6198), j = TypeError, O = "Reduce of empty array with no initial value", x = function(S) {
        return function(P, A, R, L) {
          var D = y(P), N = m(D), V = v(D);
          if (p(A), V === 0 && R < 2) throw new j(O);
          var M = S ? V - 1 : 0, F = S ? -1 : 1;
          if (R < 2) for (; ; ) {
            if (M in N) {
              L = N[M], M += F;
              break;
            }
            if (M += F, S ? M < 0 : V <= M) throw new j(O);
          }
          for (; S ? M >= 0 : V > M; M += F) M in N && (L = A(L, N[M], M, D));
          return L;
        };
      };
      d.exports = { left: x(!1), right: x(!0) };
    }, 4527: (d, _, a) => {
      var p = a(3724), y = a(4376), m = TypeError, v = Object.getOwnPropertyDescriptor, j = p && !function() {
        if (this !== void 0) return !0;
        try {
          Object.defineProperty([], "length", { writable: !1 }).length = 1;
        } catch (O) {
          return O instanceof TypeError;
        }
      }();
      d.exports = j ? function(O, x) {
        if (y(O) && !v(O, "length").writable) throw new m("Cannot set read only .length");
        return O.length = x;
      } : function(O, x) {
        return O.length = x;
      };
    }, 7680: (d, _, a) => {
      var p = a(9504);
      d.exports = p([].slice);
    }, 4488: (d, _, a) => {
      var p = a(7680), y = Math.floor, m = function(v, j) {
        var O = v.length;
        if (O < 8) for (var x, S, P = 1; P < O; ) {
          for (S = P, x = v[P]; S && j(v[S - 1], x) > 0; ) v[S] = v[--S];
          S !== P++ && (v[S] = x);
        }
        else for (var A = y(O / 2), R = m(p(v, 0, A), j), L = m(p(v, A), j), D = R.length, N = L.length, V = 0, M = 0; V < D || M < N; ) v[V + M] = V < D && M < N ? j(R[V], L[M]) <= 0 ? R[V++] : L[M++] : V < D ? R[V++] : L[M++];
        return v;
      };
      d.exports = m;
    }, 7433: (d, _, a) => {
      var p = a(4376), y = a(3517), m = a(34), v = a(8227)("species"), j = Array;
      d.exports = function(O) {
        var x;
        return p(O) && (x = O.constructor, (y(x) && (x === j || p(x.prototype)) || m(x) && (x = x[v]) === null) && (x = void 0)), x === void 0 ? j : x;
      };
    }, 1469: (d, _, a) => {
      var p = a(7433);
      d.exports = function(y, m) {
        return new (p(y))(m === 0 ? 0 : m);
      };
    }, 6319: (d, _, a) => {
      var p = a(8551), y = a(9539);
      d.exports = function(m, v, j, O) {
        try {
          return O ? v(p(j)[0], j[1]) : v(j);
        } catch (x) {
          y(m, "throw", x);
        }
      };
    }, 4428: (d, _, a) => {
      var p = a(8227)("iterator"), y = !1;
      try {
        var m = 0, v = { next: function() {
          return { done: !!m++ };
        }, return: function() {
          y = !0;
        } };
        v[p] = function() {
          return this;
        }, Array.from(v, function() {
          throw 2;
        });
      } catch {
      }
      d.exports = function(j, O) {
        try {
          if (!O && !y) return !1;
        } catch {
          return !1;
        }
        var x = !1;
        try {
          var S = {};
          S[p] = function() {
            return { next: function() {
              return { done: x = !0 };
            } };
          }, j(S);
        } catch {
        }
        return x;
      };
    }, 4576: (d, _, a) => {
      var p = a(9504), y = p({}.toString), m = p("".slice);
      d.exports = function(v) {
        return m(y(v), 8, -1);
      };
    }, 6955: (d, _, a) => {
      var p = a(2140), y = a(4901), m = a(4576), v = a(8227)("toStringTag"), j = Object, O = m(/* @__PURE__ */ function() {
        return arguments;
      }()) === "Arguments";
      d.exports = p ? m : function(x) {
        var S, P, A;
        return x === void 0 ? "Undefined" : x === null ? "Null" : typeof (P = function(R, L) {
          try {
            return R[L];
          } catch {
          }
        }(S = j(x), v)) == "string" ? P : O ? m(S) : (A = m(S)) === "Object" && y(S.callee) ? "Arguments" : A;
      };
    }, 7740: (d, _, a) => {
      var p = a(9297), y = a(5031), m = a(7347), v = a(4913);
      d.exports = function(j, O, x) {
        for (var S = y(O), P = v.f, A = m.f, R = 0; R < S.length; R++) {
          var L = S[R];
          p(j, L) || x && p(x, L) || P(j, L, A(O, L));
        }
      };
    }, 1436: (d, _, a) => {
      var p = a(8227)("match");
      d.exports = function(y) {
        var m = /./;
        try {
          "/./"[y](m);
        } catch {
          try {
            return m[p] = !1, "/./"[y](m);
          } catch {
          }
        }
        return !1;
      };
    }, 2211: (d, _, a) => {
      var p = a(9039);
      d.exports = !p(function() {
        function y() {
        }
        return y.prototype.constructor = null, Object.getPrototypeOf(new y()) !== y.prototype;
      });
    }, 2529: (d) => {
      d.exports = function(_, a) {
        return { value: _, done: a };
      };
    }, 6699: (d, _, a) => {
      var p = a(3724), y = a(4913), m = a(6980);
      d.exports = p ? function(v, j, O) {
        return y.f(v, j, m(1, O));
      } : function(v, j, O) {
        return v[j] = O, v;
      };
    }, 6980: (d) => {
      d.exports = function(_, a) {
        return { enumerable: !(1 & _), configurable: !(2 & _), writable: !(4 & _), value: a };
      };
    }, 4659: (d, _, a) => {
      var p = a(3724), y = a(4913), m = a(6980);
      d.exports = function(v, j, O) {
        p ? y.f(v, j, m(0, O)) : v[j] = O;
      };
    }, 380: (d, _, a) => {
      var p = a(9504), y = a(9039), m = a(533).start, v = RangeError, j = isFinite, O = Math.abs, x = Date.prototype, S = x.toISOString, P = p(x.getTime), A = p(x.getUTCDate), R = p(x.getUTCFullYear), L = p(x.getUTCHours), D = p(x.getUTCMilliseconds), N = p(x.getUTCMinutes), V = p(x.getUTCMonth), M = p(x.getUTCSeconds);
      d.exports = y(function() {
        return S.call(/* @__PURE__ */ new Date(-50000000000001)) !== "0385-07-25T07:06:39.999Z";
      }) || !y(function() {
        S.call(/* @__PURE__ */ new Date(NaN));
      }) ? function() {
        if (!j(P(this))) throw new v("Invalid time value");
        var F = this, U = R(F), q = D(F), Y = U < 0 ? "-" : U > 9999 ? "+" : "";
        return Y + m(O(U), Y ? 6 : 4, 0) + "-" + m(V(F) + 1, 2, 0) + "-" + m(A(F), 2, 0) + "T" + m(L(F), 2, 0) + ":" + m(N(F), 2, 0) + ":" + m(M(F), 2, 0) + "." + m(q, 3, 0) + "Z";
      } : S;
    }, 3640: (d, _, a) => {
      var p = a(8551), y = a(4270), m = TypeError;
      d.exports = function(v) {
        if (p(this), v === "string" || v === "default") v = "string";
        else if (v !== "number") throw new m("Incorrect hint");
        return y(this, v);
      };
    }, 2106: (d, _, a) => {
      var p = a(283), y = a(4913);
      d.exports = function(m, v, j) {
        return j.get && p(j.get, v, { getter: !0 }), j.set && p(j.set, v, { setter: !0 }), y.f(m, v, j);
      };
    }, 6840: (d, _, a) => {
      var p = a(4901), y = a(4913), m = a(283), v = a(9433);
      d.exports = function(j, O, x, S) {
        S || (S = {});
        var P = S.enumerable, A = S.name !== void 0 ? S.name : O;
        if (p(x) && m(x, A, S), S.global) P ? j[O] = x : v(O, x);
        else {
          try {
            S.unsafe ? j[O] && (P = !0) : delete j[O];
          } catch {
          }
          P ? j[O] = x : y.f(j, O, { value: x, enumerable: !1, configurable: !S.nonConfigurable, writable: !S.nonWritable });
        }
        return j;
      };
    }, 9433: (d, _, a) => {
      var p = a(4475), y = Object.defineProperty;
      d.exports = function(m, v) {
        try {
          y(p, m, { value: v, configurable: !0, writable: !0 });
        } catch {
          p[m] = v;
        }
        return v;
      };
    }, 4606: (d, _, a) => {
      var p = a(6823), y = TypeError;
      d.exports = function(m, v) {
        if (!delete m[v]) throw new y("Cannot delete property " + p(v) + " of " + p(m));
      };
    }, 3724: (d, _, a) => {
      var p = a(9039);
      d.exports = !p(function() {
        return Object.defineProperty({}, 1, { get: function() {
          return 7;
        } })[1] !== 7;
      });
    }, 4055: (d, _, a) => {
      var p = a(4475), y = a(34), m = p.document, v = y(m) && y(m.createElement);
      d.exports = function(j) {
        return v ? m.createElement(j) : {};
      };
    }, 6837: (d) => {
      var _ = TypeError;
      d.exports = function(a) {
        if (a > 9007199254740991) throw _("Maximum allowed index exceeded");
        return a;
      };
    }, 7400: (d) => {
      d.exports = { CSSRuleList: 0, CSSStyleDeclaration: 0, CSSValueList: 0, ClientRectList: 0, DOMRectList: 0, DOMStringList: 0, DOMTokenList: 1, DataTransferItemList: 0, FileList: 0, HTMLAllCollection: 0, HTMLCollection: 0, HTMLFormElement: 0, HTMLSelectElement: 0, MediaList: 0, MimeTypeArray: 0, NamedNodeMap: 0, NodeList: 1, PaintRequestList: 0, Plugin: 0, PluginArray: 0, SVGLengthList: 0, SVGNumberList: 0, SVGPathSegList: 0, SVGPointList: 0, SVGStringList: 0, SVGTransformList: 0, SourceBufferList: 0, StyleSheetList: 0, TextTrackCueList: 0, TextTrackList: 0, TouchList: 0 };
    }, 9296: (d, _, a) => {
      var p = a(4055)("span").classList, y = p && p.constructor && p.constructor.prototype;
      d.exports = y === Object.prototype ? void 0 : y;
    }, 8834: (d, _, a) => {
      var p = a(9392).match(/firefox\/(\d+)/i);
      d.exports = !!p && +p[1];
    }, 7290: (d, _, a) => {
      var p = a(516), y = a(9088);
      d.exports = !p && !y && typeof window == "object" && typeof document == "object";
    }, 6763: (d) => {
      d.exports = typeof Bun == "function" && Bun && typeof Bun.version == "string";
    }, 516: (d) => {
      d.exports = typeof Deno == "object" && Deno && typeof Deno.version == "object";
    }, 3202: (d, _, a) => {
      var p = a(9392);
      d.exports = /MSIE|Trident/.test(p);
    }, 28: (d, _, a) => {
      var p = a(9392);
      d.exports = /ipad|iphone|ipod/i.test(p) && typeof Pebble < "u";
    }, 8119: (d, _, a) => {
      var p = a(9392);
      d.exports = /(?:ipad|iphone|ipod).*applewebkit/i.test(p);
    }, 9088: (d, _, a) => {
      var p = a(4475), y = a(4576);
      d.exports = y(p.process) === "process";
    }, 6765: (d, _, a) => {
      var p = a(9392);
      d.exports = /web0s(?!.*chrome)/i.test(p);
    }, 9392: (d) => {
      d.exports = typeof navigator < "u" && String(navigator.userAgent) || "";
    }, 7388: (d, _, a) => {
      var p, y, m = a(4475), v = a(9392), j = m.process, O = m.Deno, x = j && j.versions || O && O.version, S = x && x.v8;
      S && (y = (p = S.split("."))[0] > 0 && p[0] < 4 ? 1 : +(p[0] + p[1])), !y && v && (!(p = v.match(/Edge\/(\d+)/)) || p[1] >= 74) && (p = v.match(/Chrome\/(\d+)/)) && (y = +p[1]), d.exports = y;
    }, 9160: (d, _, a) => {
      var p = a(9392).match(/AppleWebKit\/(\d+)\./);
      d.exports = !!p && +p[1];
    }, 8727: (d) => {
      d.exports = ["constructor", "hasOwnProperty", "isPrototypeOf", "propertyIsEnumerable", "toLocaleString", "toString", "valueOf"];
    }, 6518: (d, _, a) => {
      var p = a(4475), y = a(7347).f, m = a(6699), v = a(6840), j = a(9433), O = a(7740), x = a(2796);
      d.exports = function(S, P) {
        var A, R, L, D, N, V = S.target, M = S.global, F = S.stat;
        if (A = M ? p : F ? p[V] || j(V, {}) : p[V] && p[V].prototype) for (R in P) {
          if (D = P[R], L = S.dontCallGetSet ? (N = y(A, R)) && N.value : A[R], !x(M ? R : V + (F ? "." : "#") + R, S.forced) && L !== void 0) {
            if (typeof D == typeof L) continue;
            O(D, L);
          }
          (S.sham || L && L.sham) && m(D, "sham", !0), v(A, R, D, S);
        }
      };
    }, 9039: (d) => {
      d.exports = function(_) {
        try {
          return !!_();
        } catch {
          return !0;
        }
      };
    }, 9228: (d, _, a) => {
      a(7495);
      var p = a(9565), y = a(6840), m = a(7323), v = a(9039), j = a(8227), O = a(6699), x = j("species"), S = RegExp.prototype;
      d.exports = function(P, A, R, L) {
        var D = j(P), N = !v(function() {
          var U = {};
          return U[D] = function() {
            return 7;
          }, ""[P](U) !== 7;
        }), V = N && !v(function() {
          var U = !1, q = /a/;
          return P === "split" && ((q = {}).constructor = {}, q.constructor[x] = function() {
            return q;
          }, q.flags = "", q[D] = /./[D]), q.exec = function() {
            return U = !0, null;
          }, q[D](""), !U;
        });
        if (!N || !V || R) {
          var M = /./[D], F = A(D, ""[P], function(U, q, Y, K, tt) {
            var at = q.exec;
            return at === m || at === S.exec ? N && !tt ? { done: !0, value: p(M, q, Y, K) } : { done: !0, value: p(U, Y, q, K) } : { done: !1 };
          });
          y(String.prototype, P, F[0]), y(S, D, F[1]);
        }
        L && O(S[D], "sham", !0);
      };
    }, 8745: (d, _, a) => {
      var p = a(616), y = Function.prototype, m = y.apply, v = y.call;
      d.exports = typeof Reflect == "object" && Reflect.apply || (p ? v.bind(m) : function() {
        return v.apply(m, arguments);
      });
    }, 6080: (d, _, a) => {
      var p = a(7476), y = a(9306), m = a(616), v = p(p.bind);
      d.exports = function(j, O) {
        return y(j), O === void 0 ? j : m ? v(j, O) : function() {
          return j.apply(O, arguments);
        };
      };
    }, 616: (d, _, a) => {
      var p = a(9039);
      d.exports = !p(function() {
        var y = (function() {
        }).bind();
        return typeof y != "function" || y.hasOwnProperty("prototype");
      });
    }, 566: (d, _, a) => {
      var p = a(9504), y = a(9306), m = a(34), v = a(9297), j = a(7680), O = a(616), x = Function, S = p([].concat), P = p([].join), A = {};
      d.exports = O ? x.bind : function(R) {
        var L = y(this), D = L.prototype, N = j(arguments, 1), V = function() {
          var M = S(N, j(arguments));
          return this instanceof V ? function(F, U, q) {
            if (!v(A, U)) {
              for (var Y = [], K = 0; K < U; K++) Y[K] = "a[" + K + "]";
              A[U] = x("C,a", "return new C(" + P(Y, ",") + ")");
            }
            return A[U](F, q);
          }(L, M.length, M) : L.apply(R, M);
        };
        return m(D) && (V.prototype = D), V;
      };
    }, 9565: (d, _, a) => {
      var p = a(616), y = Function.prototype.call;
      d.exports = p ? y.bind(y) : function() {
        return y.apply(y, arguments);
      };
    }, 350: (d, _, a) => {
      var p = a(3724), y = a(9297), m = Function.prototype, v = p && Object.getOwnPropertyDescriptor, j = y(m, "name"), O = j && (function() {
      }).name === "something", x = j && (!p || p && v(m, "name").configurable);
      d.exports = { EXISTS: j, PROPER: O, CONFIGURABLE: x };
    }, 6706: (d, _, a) => {
      var p = a(9504), y = a(9306);
      d.exports = function(m, v, j) {
        try {
          return p(y(Object.getOwnPropertyDescriptor(m, v)[j]));
        } catch {
        }
      };
    }, 7476: (d, _, a) => {
      var p = a(4576), y = a(9504);
      d.exports = function(m) {
        if (p(m) === "Function") return y(m);
      };
    }, 9504: (d, _, a) => {
      var p = a(616), y = Function.prototype, m = y.call, v = p && y.bind.bind(m, m);
      d.exports = p ? v : function(j) {
        return function() {
          return m.apply(j, arguments);
        };
      };
    }, 7751: (d, _, a) => {
      var p = a(4475), y = a(4901);
      d.exports = function(m, v) {
        return arguments.length < 2 ? (j = p[m], y(j) ? j : void 0) : p[m] && p[m][v];
        var j;
      };
    }, 851: (d, _, a) => {
      var p = a(6955), y = a(5966), m = a(4117), v = a(6269), j = a(8227)("iterator");
      d.exports = function(O) {
        if (!m(O)) return y(O, j) || y(O, "@@iterator") || v[p(O)];
      };
    }, 81: (d, _, a) => {
      var p = a(9565), y = a(9306), m = a(8551), v = a(6823), j = a(851), O = TypeError;
      d.exports = function(x, S) {
        var P = arguments.length < 2 ? j(x) : S;
        if (y(P)) return m(p(P, x));
        throw new O(v(x) + " is not iterable");
      };
    }, 6933: (d, _, a) => {
      var p = a(9504), y = a(4376), m = a(4901), v = a(4576), j = a(655), O = p([].push);
      d.exports = function(x) {
        if (m(x)) return x;
        if (y(x)) {
          for (var S = x.length, P = [], A = 0; A < S; A++) {
            var R = x[A];
            typeof R == "string" ? O(P, R) : typeof R != "number" && v(R) !== "Number" && v(R) !== "String" || O(P, j(R));
          }
          var L = P.length, D = !0;
          return function(N, V) {
            if (D) return D = !1, V;
            if (y(this)) return V;
            for (var M = 0; M < L; M++) if (P[M] === N) return V;
          };
        }
      };
    }, 5966: (d, _, a) => {
      var p = a(9306), y = a(4117);
      d.exports = function(m, v) {
        var j = m[v];
        return y(j) ? void 0 : p(j);
      };
    }, 2478: (d, _, a) => {
      var p = a(9504), y = a(8981), m = Math.floor, v = p("".charAt), j = p("".replace), O = p("".slice), x = /\$([$&'`]|\d{1,2}|<[^>]*>)/g, S = /\$([$&'`]|\d{1,2})/g;
      d.exports = function(P, A, R, L, D, N) {
        var V = R + P.length, M = L.length, F = S;
        return D !== void 0 && (D = y(D), F = x), j(N, F, function(U, q) {
          var Y;
          switch (v(q, 0)) {
            case "$":
              return "$";
            case "&":
              return P;
            case "`":
              return O(A, 0, R);
            case "'":
              return O(A, V);
            case "<":
              Y = D[O(q, 1, -1)];
              break;
            default:
              var K = +q;
              if (K === 0) return U;
              if (K > M) {
                var tt = m(K / 10);
                return tt === 0 ? U : tt <= M ? L[tt - 1] === void 0 ? v(q, 1) : L[tt - 1] + v(q, 1) : U;
              }
              Y = L[K - 1];
          }
          return Y === void 0 ? "" : Y;
        });
      };
    }, 4475: function(d, _, a) {
      var p = function(y) {
        return y && y.Math === Math && y;
      };
      d.exports = p(typeof globalThis == "object" && globalThis) || p(typeof window == "object" && window) || p(typeof self == "object" && self) || p(typeof a.g == "object" && a.g) || p(typeof this == "object" && this) || /* @__PURE__ */ function() {
        return this;
      }() || Function("return this")();
    }, 9297: (d, _, a) => {
      var p = a(9504), y = a(8981), m = p({}.hasOwnProperty);
      d.exports = Object.hasOwn || function(v, j) {
        return m(y(v), j);
      };
    }, 421: (d) => {
      d.exports = {};
    }, 3138: (d) => {
      d.exports = function(_, a) {
        try {
          arguments.length === 1 ? console.error(_) : console.error(_, a);
        } catch {
        }
      };
    }, 397: (d, _, a) => {
      var p = a(7751);
      d.exports = p("document", "documentElement");
    }, 5917: (d, _, a) => {
      var p = a(3724), y = a(9039), m = a(4055);
      d.exports = !p && !y(function() {
        return Object.defineProperty(m("div"), "a", { get: function() {
          return 7;
        } }).a !== 7;
      });
    }, 7055: (d, _, a) => {
      var p = a(9504), y = a(9039), m = a(4576), v = Object, j = p("".split);
      d.exports = y(function() {
        return !v("z").propertyIsEnumerable(0);
      }) ? function(O) {
        return m(O) === "String" ? j(O, "") : v(O);
      } : v;
    }, 3167: (d, _, a) => {
      var p = a(4901), y = a(34), m = a(2967);
      d.exports = function(v, j, O) {
        var x, S;
        return m && p(x = j.constructor) && x !== O && y(S = x.prototype) && S !== O.prototype && m(v, S), v;
      };
    }, 3706: (d, _, a) => {
      var p = a(9504), y = a(4901), m = a(7629), v = p(Function.toString);
      y(m.inspectSource) || (m.inspectSource = function(j) {
        return v(j);
      }), d.exports = m.inspectSource;
    }, 1181: (d, _, a) => {
      var p, y, m, v = a(8622), j = a(4475), O = a(34), x = a(6699), S = a(9297), P = a(7629), A = a(6119), R = a(421), L = "Object already initialized", D = j.TypeError, N = j.WeakMap;
      if (v || P.state) {
        var V = P.state || (P.state = new N());
        V.get = V.get, V.has = V.has, V.set = V.set, p = function(F, U) {
          if (V.has(F)) throw new D(L);
          return U.facade = F, V.set(F, U), U;
        }, y = function(F) {
          return V.get(F) || {};
        }, m = function(F) {
          return V.has(F);
        };
      } else {
        var M = A("state");
        R[M] = !0, p = function(F, U) {
          if (S(F, M)) throw new D(L);
          return U.facade = F, x(F, M, U), U;
        }, y = function(F) {
          return S(F, M) ? F[M] : {};
        }, m = function(F) {
          return S(F, M);
        };
      }
      d.exports = { set: p, get: y, has: m, enforce: function(F) {
        return m(F) ? y(F) : p(F, {});
      }, getterFor: function(F) {
        return function(U) {
          var q;
          if (!O(U) || (q = y(U)).type !== F) throw new D("Incompatible receiver, " + F + " required");
          return q;
        };
      } };
    }, 4209: (d, _, a) => {
      var p = a(8227), y = a(6269), m = p("iterator"), v = Array.prototype;
      d.exports = function(j) {
        return j !== void 0 && (y.Array === j || v[m] === j);
      };
    }, 4376: (d, _, a) => {
      var p = a(4576);
      d.exports = Array.isArray || function(y) {
        return p(y) === "Array";
      };
    }, 4901: (d) => {
      var _ = typeof document == "object" && document.all;
      d.exports = _ === void 0 && _ !== void 0 ? function(a) {
        return typeof a == "function" || a === _;
      } : function(a) {
        return typeof a == "function";
      };
    }, 3517: (d, _, a) => {
      var p = a(9504), y = a(9039), m = a(4901), v = a(6955), j = a(7751), O = a(3706), x = function() {
      }, S = j("Reflect", "construct"), P = /^\s*(?:class|function)\b/, A = p(P.exec), R = !P.test(x), L = function(N) {
        if (!m(N)) return !1;
        try {
          return S(x, [], N), !0;
        } catch {
          return !1;
        }
      }, D = function(N) {
        if (!m(N)) return !1;
        switch (v(N)) {
          case "AsyncFunction":
          case "GeneratorFunction":
          case "AsyncGeneratorFunction":
            return !1;
        }
        try {
          return R || !!A(P, O(N));
        } catch {
          return !0;
        }
      };
      D.sham = !0, d.exports = !S || y(function() {
        var N;
        return L(L.call) || !L(Object) || !L(function() {
          N = !0;
        }) || N;
      }) ? D : L;
    }, 6575: (d, _, a) => {
      var p = a(9297);
      d.exports = function(y) {
        return y !== void 0 && (p(y, "value") || p(y, "writable"));
      };
    }, 2796: (d, _, a) => {
      var p = a(9039), y = a(4901), m = /#|\.prototype\./, v = function(P, A) {
        var R = O[j(P)];
        return R === S || R !== x && (y(A) ? p(A) : !!A);
      }, j = v.normalize = function(P) {
        return String(P).replace(m, ".").toLowerCase();
      }, O = v.data = {}, x = v.NATIVE = "N", S = v.POLYFILL = "P";
      d.exports = v;
    }, 4117: (d) => {
      d.exports = function(_) {
        return _ == null;
      };
    }, 34: (d, _, a) => {
      var p = a(4901);
      d.exports = function(y) {
        return typeof y == "object" ? y !== null : p(y);
      };
    }, 3925: (d, _, a) => {
      var p = a(34);
      d.exports = function(y) {
        return p(y) || y === null;
      };
    }, 6395: (d) => {
      d.exports = !1;
    }, 788: (d, _, a) => {
      var p = a(34), y = a(4576), m = a(8227)("match");
      d.exports = function(v) {
        var j;
        return p(v) && ((j = v[m]) !== void 0 ? !!j : y(v) === "RegExp");
      };
    }, 757: (d, _, a) => {
      var p = a(7751), y = a(4901), m = a(1625), v = a(7040), j = Object;
      d.exports = v ? function(O) {
        return typeof O == "symbol";
      } : function(O) {
        var x = p("Symbol");
        return y(x) && m(x.prototype, j(O));
      };
    }, 2652: (d, _, a) => {
      var p = a(6080), y = a(9565), m = a(8551), v = a(6823), j = a(4209), O = a(6198), x = a(1625), S = a(81), P = a(851), A = a(9539), R = TypeError, L = function(N, V) {
        this.stopped = N, this.result = V;
      }, D = L.prototype;
      d.exports = function(N, V, M) {
        var F, U, q, Y, K, tt, at, nt = M && M.that, rt = !(!M || !M.AS_ENTRIES), lt = !(!M || !M.IS_RECORD), bt = !(!M || !M.IS_ITERATOR), Ct = !(!M || !M.INTERRUPTED), St = p(V, nt), Pt = function(Tt) {
          return F && A(F, "normal", Tt), new L(!0, Tt);
        }, pt = function(Tt) {
          return rt ? (m(Tt), Ct ? St(Tt[0], Tt[1], Pt) : St(Tt[0], Tt[1])) : Ct ? St(Tt, Pt) : St(Tt);
        };
        if (lt) F = N.iterator;
        else if (bt) F = N;
        else {
          if (!(U = P(N))) throw new R(v(N) + " is not iterable");
          if (j(U)) {
            for (q = 0, Y = O(N); Y > q; q++) if ((K = pt(N[q])) && x(D, K)) return K;
            return new L(!1);
          }
          F = S(N, U);
        }
        for (tt = lt ? N.next : F.next; !(at = y(tt, F)).done; ) {
          try {
            K = pt(at.value);
          } catch (Tt) {
            A(F, "throw", Tt);
          }
          if (typeof K == "object" && K && x(D, K)) return K;
        }
        return new L(!1);
      };
    }, 9539: (d, _, a) => {
      var p = a(9565), y = a(8551), m = a(5966);
      d.exports = function(v, j, O) {
        var x, S;
        y(v);
        try {
          if (!(x = m(v, "return"))) {
            if (j === "throw") throw O;
            return O;
          }
          x = p(x, v);
        } catch (P) {
          S = !0, x = P;
        }
        if (j === "throw") throw O;
        if (S) throw x;
        return y(x), O;
      };
    }, 3994: (d, _, a) => {
      var p = a(7657).IteratorPrototype, y = a(2360), m = a(6980), v = a(687), j = a(6269), O = function() {
        return this;
      };
      d.exports = function(x, S, P, A) {
        var R = S + " Iterator";
        return x.prototype = y(p, { next: m(+!A, P) }), v(x, R, !1, !0), j[R] = O, x;
      };
    }, 1088: (d, _, a) => {
      var p = a(6518), y = a(9565), m = a(6395), v = a(350), j = a(4901), O = a(3994), x = a(2787), S = a(2967), P = a(687), A = a(6699), R = a(6840), L = a(8227), D = a(6269), N = a(7657), V = v.PROPER, M = v.CONFIGURABLE, F = N.IteratorPrototype, U = N.BUGGY_SAFARI_ITERATORS, q = L("iterator"), Y = "keys", K = "values", tt = "entries", at = function() {
        return this;
      };
      d.exports = function(nt, rt, lt, bt, Ct, St, Pt) {
        O(lt, rt, bt);
        var pt, Tt, Et, Gt = function(B) {
          if (B === Ct && Wt) return Wt;
          if (!U && B && B in Mt) return Mt[B];
          switch (B) {
            case Y:
            case K:
            case tt:
              return function() {
                return new lt(this, B);
              };
          }
          return function() {
            return new lt(this);
          };
        }, Qt = rt + " Iterator", Yt = !1, Mt = nt.prototype, Lt = Mt[q] || Mt["@@iterator"] || Ct && Mt[Ct], Wt = !U && Lt || Gt(Ct), T = rt === "Array" && Mt.entries || Lt;
        if (T && (pt = x(T.call(new nt()))) !== Object.prototype && pt.next && (m || x(pt) === F || (S ? S(pt, F) : j(pt[q]) || R(pt, q, at)), P(pt, Qt, !0, !0), m && (D[Qt] = at)), V && Ct === K && Lt && Lt.name !== K && (!m && M ? A(Mt, "name", K) : (Yt = !0, Wt = function() {
          return y(Lt, this);
        })), Ct) if (Tt = { values: Gt(K), keys: St ? Wt : Gt(Y), entries: Gt(tt) }, Pt) for (Et in Tt) (U || Yt || !(Et in Mt)) && R(Mt, Et, Tt[Et]);
        else p({ target: rt, proto: !0, forced: U || Yt }, Tt);
        return m && !Pt || Mt[q] === Wt || R(Mt, q, Wt, { name: Ct }), D[rt] = Wt, Tt;
      };
    }, 7657: (d, _, a) => {
      var p, y, m, v = a(9039), j = a(4901), O = a(34), x = a(2360), S = a(2787), P = a(6840), A = a(8227), R = a(6395), L = A("iterator"), D = !1;
      [].keys && ("next" in (m = [].keys()) ? (y = S(S(m))) !== Object.prototype && (p = y) : D = !0), !O(p) || v(function() {
        var N = {};
        return p[L].call(N) !== N;
      }) ? p = {} : R && (p = x(p)), j(p[L]) || P(p, L, function() {
        return this;
      }), d.exports = { IteratorPrototype: p, BUGGY_SAFARI_ITERATORS: D };
    }, 6269: (d) => {
      d.exports = {};
    }, 6198: (d, _, a) => {
      var p = a(8014);
      d.exports = function(y) {
        return p(y.length);
      };
    }, 283: (d, _, a) => {
      var p = a(9504), y = a(9039), m = a(4901), v = a(9297), j = a(3724), O = a(350).CONFIGURABLE, x = a(3706), S = a(1181), P = S.enforce, A = S.get, R = String, L = Object.defineProperty, D = p("".slice), N = p("".replace), V = p([].join), M = j && !y(function() {
        return L(function() {
        }, "length", { value: 8 }).length !== 8;
      }), F = String(String).split("String"), U = d.exports = function(q, Y, K) {
        D(R(Y), 0, 7) === "Symbol(" && (Y = "[" + N(R(Y), /^Symbol\(([^)]*)\).*$/, "$1") + "]"), K && K.getter && (Y = "get " + Y), K && K.setter && (Y = "set " + Y), (!v(q, "name") || O && q.name !== Y) && (j ? L(q, "name", { value: Y, configurable: !0 }) : q.name = Y), M && K && v(K, "arity") && q.length !== K.arity && L(q, "length", { value: K.arity });
        try {
          K && v(K, "constructor") && K.constructor ? j && L(q, "prototype", { writable: !1 }) : q.prototype && (q.prototype = void 0);
        } catch {
        }
        var tt = P(q);
        return v(tt, "source") || (tt.source = V(F, typeof Y == "string" ? Y : "")), q;
      };
      Function.prototype.toString = U(function() {
        return m(this) && A(this).source || x(this);
      }, "toString");
    }, 741: (d) => {
      var _ = Math.ceil, a = Math.floor;
      d.exports = Math.trunc || function(p) {
        var y = +p;
        return (y > 0 ? a : _)(y);
      };
    }, 1955: (d, _, a) => {
      var p, y, m, v, j, O = a(4475), x = a(3389), S = a(6080), P = a(9225).set, A = a(8265), R = a(8119), L = a(28), D = a(6765), N = a(9088), V = O.MutationObserver || O.WebKitMutationObserver, M = O.document, F = O.process, U = O.Promise, q = x("queueMicrotask");
      if (!q) {
        var Y = new A(), K = function() {
          var tt, at;
          for (N && (tt = F.domain) && tt.exit(); at = Y.get(); ) try {
            at();
          } catch (nt) {
            throw Y.head && p(), nt;
          }
          tt && tt.enter();
        };
        R || N || D || !V || !M ? !L && U && U.resolve ? ((v = U.resolve(void 0)).constructor = U, j = S(v.then, v), p = function() {
          j(K);
        }) : N ? p = function() {
          F.nextTick(K);
        } : (P = S(P, O), p = function() {
          P(K);
        }) : (y = !0, m = M.createTextNode(""), new V(K).observe(m, { characterData: !0 }), p = function() {
          m.data = y = !y;
        }), q = function(tt) {
          Y.head || p(), Y.add(tt);
        };
      }
      d.exports = q;
    }, 6043: (d, _, a) => {
      var p = a(9306), y = TypeError, m = function(v) {
        var j, O;
        this.promise = new v(function(x, S) {
          if (j !== void 0 || O !== void 0) throw new y("Bad Promise constructor");
          j = x, O = S;
        }), this.resolve = p(j), this.reject = p(O);
      };
      d.exports.f = function(v) {
        return new m(v);
      };
    }, 5749: (d, _, a) => {
      var p = a(788), y = TypeError;
      d.exports = function(m) {
        if (p(m)) throw new y("The method doesn't accept regular expressions");
        return m;
      };
    }, 3904: (d, _, a) => {
      var p = a(4475), y = a(9039), m = a(9504), v = a(655), j = a(3802).trim, O = a(7452), x = m("".charAt), S = p.parseFloat, P = p.Symbol, A = P && P.iterator, R = 1 / S(O + "-0") != -1 / 0 || A && !y(function() {
        S(Object(A));
      });
      d.exports = R ? function(L) {
        var D = j(v(L)), N = S(D);
        return N === 0 && x(D, 0) === "-" ? -0 : N;
      } : S;
    }, 2703: (d, _, a) => {
      var p = a(4475), y = a(9039), m = a(9504), v = a(655), j = a(3802).trim, O = a(7452), x = p.parseInt, S = p.Symbol, P = S && S.iterator, A = /^[+-]?0x/i, R = m(A.exec), L = x(O + "08") !== 8 || x(O + "0x16") !== 22 || P && !y(function() {
        x(Object(P));
      });
      d.exports = L ? function(D, N) {
        var V = j(v(D));
        return x(V, N >>> 0 || (R(A, V) ? 16 : 10));
      } : x;
    }, 4213: (d, _, a) => {
      var p = a(3724), y = a(9504), m = a(9565), v = a(9039), j = a(1072), O = a(3717), x = a(8773), S = a(8981), P = a(7055), A = Object.assign, R = Object.defineProperty, L = y([].concat);
      d.exports = !A || v(function() {
        if (p && A({ b: 1 }, A(R({}, "a", { enumerable: !0, get: function() {
          R(this, "b", { value: 3, enumerable: !1 });
        } }), { b: 2 })).b !== 1) return !0;
        var D = {}, N = {}, V = Symbol("assign detection"), M = "abcdefghijklmnopqrst";
        return D[V] = 7, M.split("").forEach(function(F) {
          N[F] = F;
        }), A({}, D)[V] !== 7 || j(A({}, N)).join("") !== M;
      }) ? function(D, N) {
        for (var V = S(D), M = arguments.length, F = 1, U = O.f, q = x.f; M > F; ) for (var Y, K = P(arguments[F++]), tt = U ? L(j(K), U(K)) : j(K), at = tt.length, nt = 0; at > nt; ) Y = tt[nt++], p && !m(q, K, Y) || (V[Y] = K[Y]);
        return V;
      } : A;
    }, 2360: (d, _, a) => {
      var p, y = a(8551), m = a(6801), v = a(8727), j = a(421), O = a(397), x = a(4055), S = a(6119), P = "prototype", A = "script", R = S("IE_PROTO"), L = function() {
      }, D = function(M) {
        return "<" + A + ">" + M + "</" + A + ">";
      }, N = function(M) {
        M.write(D("")), M.close();
        var F = M.parentWindow.Object;
        return M = null, F;
      }, V = function() {
        try {
          p = new ActiveXObject("htmlfile");
        } catch {
        }
        var M, F, U;
        V = typeof document < "u" ? document.domain && p ? N(p) : (F = x("iframe"), U = "java" + A + ":", F.style.display = "none", O.appendChild(F), F.src = String(U), (M = F.contentWindow.document).open(), M.write(D("document.F=Object")), M.close(), M.F) : N(p);
        for (var q = v.length; q--; ) delete V[P][v[q]];
        return V();
      };
      j[R] = !0, d.exports = Object.create || function(M, F) {
        var U;
        return M !== null ? (L[P] = y(M), U = new L(), L[P] = null, U[R] = M) : U = V(), F === void 0 ? U : m.f(U, F);
      };
    }, 6801: (d, _, a) => {
      var p = a(3724), y = a(8686), m = a(4913), v = a(8551), j = a(5397), O = a(1072);
      _.f = p && !y ? Object.defineProperties : function(x, S) {
        v(x);
        for (var P, A = j(S), R = O(S), L = R.length, D = 0; L > D; ) m.f(x, P = R[D++], A[P]);
        return x;
      };
    }, 4913: (d, _, a) => {
      var p = a(3724), y = a(5917), m = a(8686), v = a(8551), j = a(6969), O = TypeError, x = Object.defineProperty, S = Object.getOwnPropertyDescriptor, P = "enumerable", A = "configurable", R = "writable";
      _.f = p ? m ? function(L, D, N) {
        if (v(L), D = j(D), v(N), typeof L == "function" && D === "prototype" && "value" in N && R in N && !N[R]) {
          var V = S(L, D);
          V && V[R] && (L[D] = N.value, N = { configurable: A in N ? N[A] : V[A], enumerable: P in N ? N[P] : V[P], writable: !1 });
        }
        return x(L, D, N);
      } : x : function(L, D, N) {
        if (v(L), D = j(D), v(N), y) try {
          return x(L, D, N);
        } catch {
        }
        if ("get" in N || "set" in N) throw new O("Accessors not supported");
        return "value" in N && (L[D] = N.value), L;
      };
    }, 7347: (d, _, a) => {
      var p = a(3724), y = a(9565), m = a(8773), v = a(6980), j = a(5397), O = a(6969), x = a(9297), S = a(5917), P = Object.getOwnPropertyDescriptor;
      _.f = p ? P : function(A, R) {
        if (A = j(A), R = O(R), S) try {
          return P(A, R);
        } catch {
        }
        if (x(A, R)) return v(!y(m.f, A, R), A[R]);
      };
    }, 298: (d, _, a) => {
      var p = a(4576), y = a(5397), m = a(8480).f, v = a(7680), j = typeof window == "object" && window && Object.getOwnPropertyNames ? Object.getOwnPropertyNames(window) : [];
      d.exports.f = function(O) {
        return j && p(O) === "Window" ? function(x) {
          try {
            return m(x);
          } catch {
            return v(j);
          }
        }(O) : m(y(O));
      };
    }, 8480: (d, _, a) => {
      var p = a(1828), y = a(8727).concat("length", "prototype");
      _.f = Object.getOwnPropertyNames || function(m) {
        return p(m, y);
      };
    }, 3717: (d, _) => {
      _.f = Object.getOwnPropertySymbols;
    }, 2787: (d, _, a) => {
      var p = a(9297), y = a(4901), m = a(8981), v = a(6119), j = a(2211), O = v("IE_PROTO"), x = Object, S = x.prototype;
      d.exports = j ? x.getPrototypeOf : function(P) {
        var A = m(P);
        if (p(A, O)) return A[O];
        var R = A.constructor;
        return y(R) && A instanceof R ? R.prototype : A instanceof x ? S : null;
      };
    }, 1625: (d, _, a) => {
      var p = a(9504);
      d.exports = p({}.isPrototypeOf);
    }, 1828: (d, _, a) => {
      var p = a(9504), y = a(9297), m = a(5397), v = a(9617).indexOf, j = a(421), O = p([].push);
      d.exports = function(x, S) {
        var P, A = m(x), R = 0, L = [];
        for (P in A) !y(j, P) && y(A, P) && O(L, P);
        for (; S.length > R; ) y(A, P = S[R++]) && (~v(L, P) || O(L, P));
        return L;
      };
    }, 1072: (d, _, a) => {
      var p = a(1828), y = a(8727);
      d.exports = Object.keys || function(m) {
        return p(m, y);
      };
    }, 8773: (d, _) => {
      var a = {}.propertyIsEnumerable, p = Object.getOwnPropertyDescriptor, y = p && !a.call({ 1: 2 }, 1);
      _.f = y ? function(m) {
        var v = p(this, m);
        return !!v && v.enumerable;
      } : a;
    }, 2967: (d, _, a) => {
      var p = a(6706), y = a(34), m = a(7750), v = a(3506);
      d.exports = Object.setPrototypeOf || ("__proto__" in {} ? function() {
        var j, O = !1, x = {};
        try {
          (j = p(Object.prototype, "__proto__", "set"))(x, []), O = x instanceof Array;
        } catch {
        }
        return function(S, P) {
          return m(S), v(P), y(S) && (O ? j(S, P) : S.__proto__ = P), S;
        };
      }() : void 0);
    }, 2357: (d, _, a) => {
      var p = a(3724), y = a(9039), m = a(9504), v = a(2787), j = a(1072), O = a(5397), x = m(a(8773).f), S = m([].push), P = p && y(function() {
        var R = /* @__PURE__ */ Object.create(null);
        return R[2] = 2, !x(R, 2);
      }), A = function(R) {
        return function(L) {
          for (var D, N = O(L), V = j(N), M = P && v(N) === null, F = V.length, U = 0, q = []; F > U; ) D = V[U++], p && !(M ? D in N : x(N, D)) || S(q, R ? [D, N[D]] : N[D]);
          return q;
        };
      };
      d.exports = { entries: A(!0), values: A(!1) };
    }, 3179: (d, _, a) => {
      var p = a(2140), y = a(6955);
      d.exports = p ? {}.toString : function() {
        return "[object " + y(this) + "]";
      };
    }, 4270: (d, _, a) => {
      var p = a(9565), y = a(4901), m = a(34), v = TypeError;
      d.exports = function(j, O) {
        var x, S;
        if (O === "string" && y(x = j.toString) && !m(S = p(x, j)) || y(x = j.valueOf) && !m(S = p(x, j)) || O !== "string" && y(x = j.toString) && !m(S = p(x, j))) return S;
        throw new v("Can't convert object to primitive value");
      };
    }, 5031: (d, _, a) => {
      var p = a(7751), y = a(9504), m = a(8480), v = a(3717), j = a(8551), O = y([].concat);
      d.exports = p("Reflect", "ownKeys") || function(x) {
        var S = m.f(j(x)), P = v.f;
        return P ? O(S, P(x)) : S;
      };
    }, 9167: (d, _, a) => {
      var p = a(4475);
      d.exports = p;
    }, 1103: (d) => {
      d.exports = function(_) {
        try {
          return { error: !1, value: _() };
        } catch (a) {
          return { error: !0, value: a };
        }
      };
    }, 916: (d, _, a) => {
      var p = a(4475), y = a(550), m = a(4901), v = a(2796), j = a(3706), O = a(8227), x = a(7290), S = a(516), P = a(6395), A = a(7388), R = y && y.prototype, L = O("species"), D = !1, N = m(p.PromiseRejectionEvent), V = v("Promise", function() {
        var M = j(y), F = M !== String(y);
        if (!F && A === 66 || P && (!R.catch || !R.finally)) return !0;
        if (!A || A < 51 || !/native code/.test(M)) {
          var U = new y(function(Y) {
            Y(1);
          }), q = function(Y) {
            Y(function() {
            }, function() {
            });
          };
          if ((U.constructor = {})[L] = q, !(D = U.then(function() {
          }) instanceof q)) return !0;
        }
        return !F && (x || S) && !N;
      });
      d.exports = { CONSTRUCTOR: V, REJECTION_EVENT: N, SUBCLASSING: D };
    }, 550: (d, _, a) => {
      var p = a(4475);
      d.exports = p.Promise;
    }, 3438: (d, _, a) => {
      var p = a(8551), y = a(34), m = a(6043);
      d.exports = function(v, j) {
        if (p(v), y(j) && j.constructor === v) return j;
        var O = m.f(v);
        return (0, O.resolve)(j), O.promise;
      };
    }, 537: (d, _, a) => {
      var p = a(550), y = a(4428), m = a(916).CONSTRUCTOR;
      d.exports = m || !y(function(v) {
        p.all(v).then(void 0, function() {
        });
      });
    }, 1056: (d, _, a) => {
      var p = a(4913).f;
      d.exports = function(y, m, v) {
        v in y || p(y, v, { configurable: !0, get: function() {
          return m[v];
        }, set: function(j) {
          m[v] = j;
        } });
      };
    }, 8265: (d) => {
      var _ = function() {
        this.head = null, this.tail = null;
      };
      _.prototype = { add: function(a) {
        var p = { item: a, next: null }, y = this.tail;
        y ? y.next = p : this.head = p, this.tail = p;
      }, get: function() {
        var a = this.head;
        if (a) return (this.head = a.next) === null && (this.tail = null), a.item;
      } }, d.exports = _;
    }, 6682: (d, _, a) => {
      var p = a(9565), y = a(8551), m = a(4901), v = a(4576), j = a(7323), O = TypeError;
      d.exports = function(x, S) {
        var P = x.exec;
        if (m(P)) {
          var A = p(P, x, S);
          return A !== null && y(A), A;
        }
        if (v(x) === "RegExp") return p(j, x, S);
        throw new O("RegExp#exec called on incompatible receiver");
      };
    }, 7323: (d, _, a) => {
      var p, y, m = a(9565), v = a(9504), j = a(655), O = a(7979), x = a(8429), S = a(5745), P = a(2360), A = a(1181).get, R = a(3635), L = a(8814), D = S("native-string-replace", String.prototype.replace), N = RegExp.prototype.exec, V = N, M = v("".charAt), F = v("".indexOf), U = v("".replace), q = v("".slice), Y = (y = /b*/g, m(N, p = /a/, "a"), m(N, y, "a"), p.lastIndex !== 0 || y.lastIndex !== 0), K = x.BROKEN_CARET, tt = /()??/.exec("")[1] !== void 0;
      (Y || tt || K || R || L) && (V = function(at) {
        var nt, rt, lt, bt, Ct, St, Pt, pt = this, Tt = A(pt), Et = j(at), Gt = Tt.raw;
        if (Gt) return Gt.lastIndex = pt.lastIndex, nt = m(V, Gt, Et), pt.lastIndex = Gt.lastIndex, nt;
        var Qt = Tt.groups, Yt = K && pt.sticky, Mt = m(O, pt), Lt = pt.source, Wt = 0, T = Et;
        if (Yt && (Mt = U(Mt, "y", ""), F(Mt, "g") === -1 && (Mt += "g"), T = q(Et, pt.lastIndex), pt.lastIndex > 0 && (!pt.multiline || pt.multiline && M(Et, pt.lastIndex - 1) !== `
`) && (Lt = "(?: " + Lt + ")", T = " " + T, Wt++), rt = new RegExp("^(?:" + Lt + ")", Mt)), tt && (rt = new RegExp("^" + Lt + "$(?!\\s)", Mt)), Y && (lt = pt.lastIndex), bt = m(N, Yt ? rt : pt, T), Yt ? bt ? (bt.input = q(bt.input, Wt), bt[0] = q(bt[0], Wt), bt.index = pt.lastIndex, pt.lastIndex += bt[0].length) : pt.lastIndex = 0 : Y && bt && (pt.lastIndex = pt.global ? bt.index + bt[0].length : lt), tt && bt && bt.length > 1 && m(D, bt[0], rt, function() {
          for (Ct = 1; Ct < arguments.length - 2; Ct++) arguments[Ct] === void 0 && (bt[Ct] = void 0);
        }), bt && Qt) for (bt.groups = St = P(null), Ct = 0; Ct < Qt.length; Ct++) St[(Pt = Qt[Ct])[0]] = bt[Pt[1]];
        return bt;
      }), d.exports = V;
    }, 7979: (d, _, a) => {
      var p = a(8551);
      d.exports = function() {
        var y = p(this), m = "";
        return y.hasIndices && (m += "d"), y.global && (m += "g"), y.ignoreCase && (m += "i"), y.multiline && (m += "m"), y.dotAll && (m += "s"), y.unicode && (m += "u"), y.unicodeSets && (m += "v"), y.sticky && (m += "y"), m;
      };
    }, 1034: (d, _, a) => {
      var p = a(9565), y = a(9297), m = a(1625), v = a(7979), j = RegExp.prototype;
      d.exports = function(O) {
        var x = O.flags;
        return x !== void 0 || "flags" in j || y(O, "flags") || !m(j, O) ? x : p(v, O);
      };
    }, 8429: (d, _, a) => {
      var p = a(9039), y = a(4475).RegExp, m = p(function() {
        var O = y("a", "y");
        return O.lastIndex = 2, O.exec("abcd") !== null;
      }), v = m || p(function() {
        return !y("a", "y").sticky;
      }), j = m || p(function() {
        var O = y("^r", "gy");
        return O.lastIndex = 2, O.exec("str") !== null;
      });
      d.exports = { BROKEN_CARET: j, MISSED_STICKY: v, UNSUPPORTED_Y: m };
    }, 3635: (d, _, a) => {
      var p = a(9039), y = a(4475).RegExp;
      d.exports = p(function() {
        var m = y(".", "s");
        return !(m.dotAll && m.test(`
`) && m.flags === "s");
      });
    }, 8814: (d, _, a) => {
      var p = a(9039), y = a(4475).RegExp;
      d.exports = p(function() {
        var m = y("(?<a>b)", "g");
        return m.exec("b").groups.a !== "b" || "b".replace(m, "$<a>c") !== "bc";
      });
    }, 7750: (d, _, a) => {
      var p = a(4117), y = TypeError;
      d.exports = function(m) {
        if (p(m)) throw new y("Can't call method on " + m);
        return m;
      };
    }, 3389: (d, _, a) => {
      var p = a(4475), y = a(3724), m = Object.getOwnPropertyDescriptor;
      d.exports = function(v) {
        if (!y) return p[v];
        var j = m(p, v);
        return j && j.value;
      };
    }, 9472: (d, _, a) => {
      var p, y = a(4475), m = a(8745), v = a(4901), j = a(6763), O = a(9392), x = a(7680), S = a(2812), P = y.Function, A = /MSIE .\./.test(O) || j && ((p = y.Bun.version.split(".")).length < 3 || p[0] === "0" && (p[1] < 3 || p[1] === "3" && p[2] === "0"));
      d.exports = function(R, L) {
        var D = L ? 2 : 1;
        return A ? function(N, V) {
          var M = S(arguments.length, 1) > D, F = v(N) ? N : P(N), U = M ? x(arguments, D) : [], q = M ? function() {
            m(F, this, U);
          } : F;
          return L ? R(q, V) : R(q);
        } : R;
      };
    }, 7633: (d, _, a) => {
      var p = a(7751), y = a(2106), m = a(8227), v = a(3724), j = m("species");
      d.exports = function(O) {
        var x = p(O);
        v && x && !x[j] && y(x, j, { configurable: !0, get: function() {
          return this;
        } });
      };
    }, 687: (d, _, a) => {
      var p = a(4913).f, y = a(9297), m = a(8227)("toStringTag");
      d.exports = function(v, j, O) {
        v && !O && (v = v.prototype), v && !y(v, m) && p(v, m, { configurable: !0, value: j });
      };
    }, 6119: (d, _, a) => {
      var p = a(5745), y = a(3392), m = p("keys");
      d.exports = function(v) {
        return m[v] || (m[v] = y(v));
      };
    }, 7629: (d, _, a) => {
      var p = a(6395), y = a(4475), m = a(9433), v = "__core-js_shared__", j = d.exports = y[v] || m(v, {});
      (j.versions || (j.versions = [])).push({ version: "3.36.1", mode: p ? "pure" : "global", copyright: "© 2014-2024 Denis Pushkarev (zloirock.ru)", license: "https://github.com/zloirock/core-js/blob/v3.36.1/LICENSE", source: "https://github.com/zloirock/core-js" });
    }, 5745: (d, _, a) => {
      var p = a(7629);
      d.exports = function(y, m) {
        return p[y] || (p[y] = m || {});
      };
    }, 2293: (d, _, a) => {
      var p = a(8551), y = a(5548), m = a(4117), v = a(8227)("species");
      d.exports = function(j, O) {
        var x, S = p(j).constructor;
        return S === void 0 || m(x = p(S)[v]) ? O : y(x);
      };
    }, 8183: (d, _, a) => {
      var p = a(9504), y = a(1291), m = a(655), v = a(7750), j = p("".charAt), O = p("".charCodeAt), x = p("".slice), S = function(P) {
        return function(A, R) {
          var L, D, N = m(v(A)), V = y(R), M = N.length;
          return V < 0 || V >= M ? P ? "" : void 0 : (L = O(N, V)) < 55296 || L > 56319 || V + 1 === M || (D = O(N, V + 1)) < 56320 || D > 57343 ? P ? j(N, V) : L : P ? x(N, V, V + 2) : D - 56320 + (L - 55296 << 10) + 65536;
        };
      };
      d.exports = { codeAt: S(!1), charAt: S(!0) };
    }, 533: (d, _, a) => {
      var p = a(9504), y = a(8014), m = a(655), v = a(2333), j = a(7750), O = p(v), x = p("".slice), S = Math.ceil, P = function(A) {
        return function(R, L, D) {
          var N, V, M = m(j(R)), F = y(L), U = M.length, q = D === void 0 ? " " : m(D);
          return F <= U || q === "" ? M : ((V = O(q, S((N = F - U) / q.length))).length > N && (V = x(V, 0, N)), A ? M + V : V + M);
        };
      };
      d.exports = { start: P(!1), end: P(!0) };
    }, 2333: (d, _, a) => {
      var p = a(1291), y = a(655), m = a(7750), v = RangeError;
      d.exports = function(j) {
        var O = y(m(this)), x = "", S = p(j);
        if (S < 0 || S === 1 / 0) throw new v("Wrong number of repetitions");
        for (; S > 0; (S >>>= 1) && (O += O)) 1 & S && (x += O);
        return x;
      };
    }, 706: (d, _, a) => {
      var p = a(350).PROPER, y = a(9039), m = a(7452);
      d.exports = function(v) {
        return y(function() {
          return !!m[v]() || "​᠎"[v]() !== "​᠎" || p && m[v].name !== v;
        });
      };
    }, 3802: (d, _, a) => {
      var p = a(9504), y = a(7750), m = a(655), v = a(7452), j = p("".replace), O = RegExp("^[" + v + "]+"), x = RegExp("(^|[^" + v + "])[" + v + "]+$"), S = function(P) {
        return function(A) {
          var R = m(y(A));
          return 1 & P && (R = j(R, O, "")), 2 & P && (R = j(R, x, "$1")), R;
        };
      };
      d.exports = { start: S(1), end: S(2), trim: S(3) };
    }, 4495: (d, _, a) => {
      var p = a(7388), y = a(9039), m = a(4475).String;
      d.exports = !!Object.getOwnPropertySymbols && !y(function() {
        var v = Symbol("symbol detection");
        return !m(v) || !(Object(v) instanceof Symbol) || !Symbol.sham && p && p < 41;
      });
    }, 8242: (d, _, a) => {
      var p = a(9565), y = a(7751), m = a(8227), v = a(6840);
      d.exports = function() {
        var j = y("Symbol"), O = j && j.prototype, x = O && O.valueOf, S = m("toPrimitive");
        O && !O[S] && v(O, S, function(P) {
          return p(x, this);
        }, { arity: 1 });
      };
    }, 1296: (d, _, a) => {
      var p = a(4495);
      d.exports = p && !!Symbol.for && !!Symbol.keyFor;
    }, 9225: (d, _, a) => {
      var p, y, m, v, j = a(4475), O = a(8745), x = a(6080), S = a(4901), P = a(9297), A = a(9039), R = a(397), L = a(7680), D = a(4055), N = a(2812), V = a(8119), M = a(9088), F = j.setImmediate, U = j.clearImmediate, q = j.process, Y = j.Dispatch, K = j.Function, tt = j.MessageChannel, at = j.String, nt = 0, rt = {}, lt = "onreadystatechange";
      A(function() {
        p = j.location;
      });
      var bt = function(pt) {
        if (P(rt, pt)) {
          var Tt = rt[pt];
          delete rt[pt], Tt();
        }
      }, Ct = function(pt) {
        return function() {
          bt(pt);
        };
      }, St = function(pt) {
        bt(pt.data);
      }, Pt = function(pt) {
        j.postMessage(at(pt), p.protocol + "//" + p.host);
      };
      F && U || (F = function(pt) {
        N(arguments.length, 1);
        var Tt = S(pt) ? pt : K(pt), Et = L(arguments, 1);
        return rt[++nt] = function() {
          O(Tt, void 0, Et);
        }, y(nt), nt;
      }, U = function(pt) {
        delete rt[pt];
      }, M ? y = function(pt) {
        q.nextTick(Ct(pt));
      } : Y && Y.now ? y = function(pt) {
        Y.now(Ct(pt));
      } : tt && !V ? (v = (m = new tt()).port2, m.port1.onmessage = St, y = x(v.postMessage, v)) : j.addEventListener && S(j.postMessage) && !j.importScripts && p && p.protocol !== "file:" && !A(Pt) ? (y = Pt, j.addEventListener("message", St, !1)) : y = lt in D("script") ? function(pt) {
        R.appendChild(D("script"))[lt] = function() {
          R.removeChild(this), bt(pt);
        };
      } : function(pt) {
        setTimeout(Ct(pt), 0);
      }), d.exports = { set: F, clear: U };
    }, 1240: (d, _, a) => {
      var p = a(9504);
      d.exports = p(1 .valueOf);
    }, 5610: (d, _, a) => {
      var p = a(1291), y = Math.max, m = Math.min;
      d.exports = function(v, j) {
        var O = p(v);
        return O < 0 ? y(O + j, 0) : m(O, j);
      };
    }, 5397: (d, _, a) => {
      var p = a(7055), y = a(7750);
      d.exports = function(m) {
        return p(y(m));
      };
    }, 1291: (d, _, a) => {
      var p = a(741);
      d.exports = function(y) {
        var m = +y;
        return m != m || m === 0 ? 0 : p(m);
      };
    }, 8014: (d, _, a) => {
      var p = a(1291), y = Math.min;
      d.exports = function(m) {
        var v = p(m);
        return v > 0 ? y(v, 9007199254740991) : 0;
      };
    }, 8981: (d, _, a) => {
      var p = a(7750), y = Object;
      d.exports = function(m) {
        return y(p(m));
      };
    }, 2777: (d, _, a) => {
      var p = a(9565), y = a(34), m = a(757), v = a(5966), j = a(4270), O = a(8227), x = TypeError, S = O("toPrimitive");
      d.exports = function(P, A) {
        if (!y(P) || m(P)) return P;
        var R, L = v(P, S);
        if (L) {
          if (A === void 0 && (A = "default"), R = p(L, P, A), !y(R) || m(R)) return R;
          throw new x("Can't convert object to primitive value");
        }
        return A === void 0 && (A = "number"), j(P, A);
      };
    }, 6969: (d, _, a) => {
      var p = a(2777), y = a(757);
      d.exports = function(m) {
        var v = p(m, "string");
        return y(v) ? v : v + "";
      };
    }, 2140: (d, _, a) => {
      var p = {};
      p[a(8227)("toStringTag")] = "z", d.exports = String(p) === "[object z]";
    }, 655: (d, _, a) => {
      var p = a(6955), y = String;
      d.exports = function(m) {
        if (p(m) === "Symbol") throw new TypeError("Cannot convert a Symbol value to a string");
        return y(m);
      };
    }, 6823: (d) => {
      var _ = String;
      d.exports = function(a) {
        try {
          return _(a);
        } catch {
          return "Object";
        }
      };
    }, 3392: (d, _, a) => {
      var p = a(9504), y = 0, m = Math.random(), v = p(1 .toString);
      d.exports = function(j) {
        return "Symbol(" + (j === void 0 ? "" : j) + ")_" + v(++y + m, 36);
      };
    }, 7040: (d, _, a) => {
      var p = a(4495);
      d.exports = p && !Symbol.sham && typeof Symbol.iterator == "symbol";
    }, 8686: (d, _, a) => {
      var p = a(3724), y = a(9039);
      d.exports = p && y(function() {
        return Object.defineProperty(function() {
        }, "prototype", { value: 42, writable: !1 }).prototype !== 42;
      });
    }, 2812: (d) => {
      var _ = TypeError;
      d.exports = function(a, p) {
        if (a < p) throw new _("Not enough arguments");
        return a;
      };
    }, 8622: (d, _, a) => {
      var p = a(4475), y = a(4901), m = p.WeakMap;
      d.exports = y(m) && /native code/.test(String(m));
    }, 511: (d, _, a) => {
      var p = a(9167), y = a(9297), m = a(1951), v = a(4913).f;
      d.exports = function(j) {
        var O = p.Symbol || (p.Symbol = {});
        y(O, j) || v(O, j, { value: m.f(j) });
      };
    }, 1951: (d, _, a) => {
      var p = a(8227);
      _.f = p;
    }, 8227: (d, _, a) => {
      var p = a(4475), y = a(5745), m = a(9297), v = a(3392), j = a(4495), O = a(7040), x = p.Symbol, S = y("wks"), P = O ? x.for || x : x && x.withoutSetter || v;
      d.exports = function(A) {
        return m(S, A) || (S[A] = j && m(x, A) ? x[A] : P("Symbol." + A)), S[A];
      };
    }, 7452: (d) => {
      d.exports = `	
\v\f\r                　\u2028\u2029\uFEFF`;
    }, 8706: (d, _, a) => {
      var p = a(6518), y = a(9039), m = a(4376), v = a(34), j = a(8981), O = a(6198), x = a(6837), S = a(4659), P = a(1469), A = a(597), R = a(8227), L = a(7388), D = R("isConcatSpreadable"), N = L >= 51 || !y(function() {
        var M = [];
        return M[D] = !1, M.concat()[0] !== M;
      }), V = function(M) {
        if (!v(M)) return !1;
        var F = M[D];
        return F !== void 0 ? !!F : m(M);
      };
      p({ target: "Array", proto: !0, arity: 1, forced: !N || !A("concat") }, { concat: function(M) {
        var F, U, q, Y, K, tt = j(this), at = P(tt, 0), nt = 0;
        for (F = -1, q = arguments.length; F < q; F++) if (V(K = F === -1 ? tt : arguments[F])) for (Y = O(K), x(nt + Y), U = 0; U < Y; U++, nt++) U in K && S(at, nt, K[U]);
        else x(nt + 1), S(at, nt++, K);
        return at.length = nt, at;
      } });
    }, 8431: (d, _, a) => {
      var p = a(6518), y = a(9213).every;
      p({ target: "Array", proto: !0, forced: !a(4598)("every") }, { every: function(m) {
        return y(this, m, arguments.length > 1 ? arguments[1] : void 0);
      } });
    }, 2008: (d, _, a) => {
      var p = a(6518), y = a(9213).filter;
      p({ target: "Array", proto: !0, forced: !a(597)("filter") }, { filter: function(m) {
        return y(this, m, arguments.length > 1 ? arguments[1] : void 0);
      } });
    }, 113: (d, _, a) => {
      var p = a(6518), y = a(9213).find, m = a(6469), v = "find", j = !0;
      v in [] && Array(1)[v](function() {
        j = !1;
      }), p({ target: "Array", proto: !0, forced: j }, { find: function(O) {
        return y(this, O, arguments.length > 1 ? arguments[1] : void 0);
      } }), m(v);
    }, 1629: (d, _, a) => {
      var p = a(6518), y = a(235);
      p({ target: "Array", proto: !0, forced: [].forEach !== y }, { forEach: y });
    }, 3418: (d, _, a) => {
      var p = a(6518), y = a(7916);
      p({ target: "Array", stat: !0, forced: !a(4428)(function(m) {
        Array.from(m);
      }) }, { from: y });
    }, 4423: (d, _, a) => {
      var p = a(6518), y = a(9617).includes, m = a(9039), v = a(6469);
      p({ target: "Array", proto: !0, forced: m(function() {
        return !Array(1).includes();
      }) }, { includes: function(j) {
        return y(this, j, arguments.length > 1 ? arguments[1] : void 0);
      } }), v("includes");
    }, 5276: (d, _, a) => {
      var p = a(6518), y = a(7476), m = a(9617).indexOf, v = a(4598), j = y([].indexOf), O = !!j && 1 / j([1], 1, -0) < 0;
      p({ target: "Array", proto: !0, forced: O || !v("indexOf") }, { indexOf: function(x) {
        var S = arguments.length > 1 ? arguments[1] : void 0;
        return O ? j(this, x, S) || 0 : m(this, x, S);
      } });
    }, 4346: (d, _, a) => {
      a(6518)({ target: "Array", stat: !0 }, { isArray: a(4376) });
    }, 3792: (d, _, a) => {
      var p = a(5397), y = a(6469), m = a(6269), v = a(1181), j = a(4913).f, O = a(1088), x = a(2529), S = a(6395), P = a(3724), A = "Array Iterator", R = v.set, L = v.getterFor(A);
      d.exports = O(Array, "Array", function(N, V) {
        R(this, { type: A, target: p(N), index: 0, kind: V });
      }, function() {
        var N = L(this), V = N.target, M = N.index++;
        if (!V || M >= V.length) return N.target = void 0, x(void 0, !0);
        switch (N.kind) {
          case "keys":
            return x(M, !1);
          case "values":
            return x(V[M], !1);
        }
        return x([M, V[M]], !1);
      }, "values");
      var D = m.Arguments = m.Array;
      if (y("keys"), y("values"), y("entries"), !S && P && D.name !== "values") try {
        j(D, "name", { value: "values" });
      } catch {
      }
    }, 8598: (d, _, a) => {
      var p = a(6518), y = a(9504), m = a(7055), v = a(5397), j = a(4598), O = y([].join);
      p({ target: "Array", proto: !0, forced: m !== Object || !j("join", ",") }, { join: function(x) {
        return O(v(this), x === void 0 ? "," : x);
      } });
    }, 2062: (d, _, a) => {
      var p = a(6518), y = a(9213).map;
      p({ target: "Array", proto: !0, forced: !a(597)("map") }, { map: function(m) {
        return y(this, m, arguments.length > 1 ? arguments[1] : void 0);
      } });
    }, 2712: (d, _, a) => {
      var p = a(6518), y = a(926).left, m = a(4598), v = a(7388);
      p({ target: "Array", proto: !0, forced: !a(9088) && v > 79 && v < 83 || !m("reduce") }, { reduce: function(j) {
        var O = arguments.length;
        return y(this, j, O, O > 1 ? arguments[1] : void 0);
      } });
    }, 4490: (d, _, a) => {
      var p = a(6518), y = a(9504), m = a(4376), v = y([].reverse), j = [1, 2];
      p({ target: "Array", proto: !0, forced: String(j) === String(j.reverse()) }, { reverse: function() {
        return m(this) && (this.length = this.length), v(this);
      } });
    }, 4782: (d, _, a) => {
      var p = a(6518), y = a(4376), m = a(3517), v = a(34), j = a(5610), O = a(6198), x = a(5397), S = a(4659), P = a(8227), A = a(597), R = a(7680), L = A("slice"), D = P("species"), N = Array, V = Math.max;
      p({ target: "Array", proto: !0, forced: !L }, { slice: function(M, F) {
        var U, q, Y, K = x(this), tt = O(K), at = j(M, tt), nt = j(F === void 0 ? tt : F, tt);
        if (y(K) && (U = K.constructor, (m(U) && (U === N || y(U.prototype)) || v(U) && (U = U[D]) === null) && (U = void 0), U === N || U === void 0)) return R(K, at, nt);
        for (q = new (U === void 0 ? N : U)(V(nt - at, 0)), Y = 0; at < nt; at++, Y++) at in K && S(q, Y, K[at]);
        return q.length = Y, q;
      } });
    }, 5086: (d, _, a) => {
      var p = a(6518), y = a(9213).some;
      p({ target: "Array", proto: !0, forced: !a(4598)("some") }, { some: function(m) {
        return y(this, m, arguments.length > 1 ? arguments[1] : void 0);
      } });
    }, 6910: (d, _, a) => {
      var p = a(6518), y = a(9504), m = a(9306), v = a(8981), j = a(6198), O = a(4606), x = a(655), S = a(9039), P = a(4488), A = a(4598), R = a(8834), L = a(3202), D = a(7388), N = a(9160), V = [], M = y(V.sort), F = y(V.push), U = S(function() {
        V.sort(void 0);
      }), q = S(function() {
        V.sort(null);
      }), Y = A("sort"), K = !S(function() {
        if (D) return D < 70;
        if (!(R && R > 3)) {
          if (L) return !0;
          if (N) return N < 603;
          var tt, at, nt, rt, lt = "";
          for (tt = 65; tt < 76; tt++) {
            switch (at = String.fromCharCode(tt), tt) {
              case 66:
              case 69:
              case 70:
              case 72:
                nt = 3;
                break;
              case 68:
              case 71:
                nt = 4;
                break;
              default:
                nt = 2;
            }
            for (rt = 0; rt < 47; rt++) V.push({ k: at + rt, v: nt });
          }
          for (V.sort(function(bt, Ct) {
            return Ct.v - bt.v;
          }), rt = 0; rt < V.length; rt++) at = V[rt].k.charAt(0), lt.charAt(lt.length - 1) !== at && (lt += at);
          return lt !== "DGBEFHACIJK";
        }
      });
      p({ target: "Array", proto: !0, forced: U || !q || !Y || !K }, { sort: function(tt) {
        tt !== void 0 && m(tt);
        var at = v(this);
        if (K) return tt === void 0 ? M(at) : M(at, tt);
        var nt, rt, lt = [], bt = j(at);
        for (rt = 0; rt < bt; rt++) rt in at && F(lt, at[rt]);
        for (P(lt, /* @__PURE__ */ function(Ct) {
          return function(St, Pt) {
            return Pt === void 0 ? -1 : St === void 0 ? 1 : Ct !== void 0 ? +Ct(St, Pt) || 0 : x(St) > x(Pt) ? 1 : -1;
          };
        }(tt)), nt = j(lt), rt = 0; rt < nt; ) at[rt] = lt[rt++];
        for (; rt < bt; ) O(at, rt++);
        return at;
      } });
    }, 4554: (d, _, a) => {
      var p = a(6518), y = a(8981), m = a(5610), v = a(1291), j = a(6198), O = a(4527), x = a(6837), S = a(1469), P = a(4659), A = a(4606), R = a(597)("splice"), L = Math.max, D = Math.min;
      p({ target: "Array", proto: !0, forced: !R }, { splice: function(N, V) {
        var M, F, U, q, Y, K, tt = y(this), at = j(tt), nt = m(N, at), rt = arguments.length;
        for (rt === 0 ? M = F = 0 : rt === 1 ? (M = 0, F = at - nt) : (M = rt - 2, F = D(L(v(V), 0), at - nt)), x(at + M - F), U = S(tt, F), q = 0; q < F; q++) (Y = nt + q) in tt && P(U, q, tt[Y]);
        if (U.length = F, M < F) {
          for (q = nt; q < at - F; q++) K = q + M, (Y = q + F) in tt ? tt[K] = tt[Y] : A(tt, K);
          for (q = at; q > at - F + M; q--) A(tt, q - 1);
        } else if (M > F) for (q = at - F; q > nt; q--) K = q + M - 1, (Y = q + F - 1) in tt ? tt[K] = tt[Y] : A(tt, K);
        for (q = 0; q < M; q++) tt[q + nt] = arguments[q + 2];
        return O(tt, at - F + M), U;
      } });
    }, 1688: (d, _, a) => {
      var p = a(6518), y = a(380);
      p({ target: "Date", proto: !0, forced: Date.prototype.toISOString !== y }, { toISOString: y });
    }, 739: (d, _, a) => {
      var p = a(6518), y = a(9039), m = a(8981), v = a(2777);
      p({ target: "Date", proto: !0, arity: 1, forced: y(function() {
        return (/* @__PURE__ */ new Date(NaN)).toJSON() !== null || Date.prototype.toJSON.call({ toISOString: function() {
          return 1;
        } }) !== 1;
      }) }, { toJSON: function(j) {
        var O = m(this), x = v(O, "number");
        return typeof x != "number" || isFinite(x) ? O.toISOString() : null;
      } });
    }, 9572: (d, _, a) => {
      var p = a(9297), y = a(6840), m = a(3640), v = a(8227)("toPrimitive"), j = Date.prototype;
      p(j, v) || y(j, v, m);
    }, 3288: (d, _, a) => {
      var p = a(9504), y = a(6840), m = Date.prototype, v = "Invalid Date", j = "toString", O = p(m[j]), x = p(m.getTime);
      String(/* @__PURE__ */ new Date(NaN)) !== v && y(m, j, function() {
        var S = x(this);
        return S == S ? O(this) : v;
      });
    }, 4170: (d, _, a) => {
      var p = a(6518), y = a(566);
      p({ target: "Function", proto: !0, forced: Function.bind !== y }, { bind: y });
    }, 2010: (d, _, a) => {
      var p = a(3724), y = a(350).EXISTS, m = a(9504), v = a(2106), j = Function.prototype, O = m(j.toString), x = /function\b(?:\s|\/\*[\S\s]*?\*\/|\/\/[^\n\r]*[\n\r]+)*([^\s(/]*)/, S = m(x.exec);
      p && !y && v(j, "name", { configurable: !0, get: function() {
        try {
          return S(x, O(this))[1];
        } catch {
          return "";
        }
      } });
    }, 3110: (d, _, a) => {
      var p = a(6518), y = a(7751), m = a(8745), v = a(9565), j = a(9504), O = a(9039), x = a(4901), S = a(757), P = a(7680), A = a(6933), R = a(4495), L = String, D = y("JSON", "stringify"), N = j(/./.exec), V = j("".charAt), M = j("".charCodeAt), F = j("".replace), U = j(1 .toString), q = /[\uD800-\uDFFF]/g, Y = /^[\uD800-\uDBFF]$/, K = /^[\uDC00-\uDFFF]$/, tt = !R || O(function() {
        var lt = y("Symbol")("stringify detection");
        return D([lt]) !== "[null]" || D({ a: lt }) !== "{}" || D(Object(lt)) !== "{}";
      }), at = O(function() {
        return D("\uDF06\uD834") !== '"\\udf06\\ud834"' || D("\uDEAD") !== '"\\udead"';
      }), nt = function(lt, bt) {
        var Ct = P(arguments), St = A(bt);
        if (x(St) || lt !== void 0 && !S(lt)) return Ct[1] = function(Pt, pt) {
          if (x(St) && (pt = v(St, this, L(Pt), pt)), !S(pt)) return pt;
        }, m(D, null, Ct);
      }, rt = function(lt, bt, Ct) {
        var St = V(Ct, bt - 1), Pt = V(Ct, bt + 1);
        return N(Y, lt) && !N(K, Pt) || N(K, lt) && !N(Y, St) ? "\\u" + U(M(lt, 0), 16) : lt;
      };
      D && p({ target: "JSON", stat: !0, arity: 3, forced: tt || at }, { stringify: function(lt, bt, Ct) {
        var St = P(arguments), Pt = m(tt ? nt : D, null, St);
        return at && typeof Pt == "string" ? F(Pt, q, rt) : Pt;
      } });
    }, 4731: (d, _, a) => {
      var p = a(4475);
      a(687)(p.JSON, "JSON", !0);
    }, 479: (d, _, a) => {
      a(687)(Math, "Math", !0);
    }, 2892: (d, _, a) => {
      var p = a(6518), y = a(6395), m = a(3724), v = a(4475), j = a(9167), O = a(9504), x = a(2796), S = a(9297), P = a(3167), A = a(1625), R = a(757), L = a(2777), D = a(9039), N = a(8480).f, V = a(7347).f, M = a(4913).f, F = a(1240), U = a(3802).trim, q = "Number", Y = v[q], K = j[q], tt = Y.prototype, at = v.TypeError, nt = O("".slice), rt = O("".charCodeAt), lt = x(q, !Y(" 0o1") || !Y("0b1") || Y("+0x1")), bt = function(St) {
        var Pt, pt = arguments.length < 1 ? 0 : Y(function(Tt) {
          var Et = L(Tt, "number");
          return typeof Et == "bigint" ? Et : function(Gt) {
            var Qt, Yt, Mt, Lt, Wt, T, B, G, Z = L(Gt, "number");
            if (R(Z)) throw new at("Cannot convert a Symbol value to a number");
            if (typeof Z == "string" && Z.length > 2) {
              if (Z = U(Z), (Qt = rt(Z, 0)) === 43 || Qt === 45) {
                if ((Yt = rt(Z, 2)) === 88 || Yt === 120) return NaN;
              } else if (Qt === 48) {
                switch (rt(Z, 1)) {
                  case 66:
                  case 98:
                    Mt = 2, Lt = 49;
                    break;
                  case 79:
                  case 111:
                    Mt = 8, Lt = 55;
                    break;
                  default:
                    return +Z;
                }
                for (T = (Wt = nt(Z, 2)).length, B = 0; B < T; B++) if ((G = rt(Wt, B)) < 48 || G > Lt) return NaN;
                return parseInt(Wt, Mt);
              }
            }
            return +Z;
          }(Et);
        }(St));
        return A(tt, Pt = this) && D(function() {
          F(Pt);
        }) ? P(Object(pt), this, bt) : pt;
      };
      bt.prototype = tt, lt && !y && (tt.constructor = bt), p({ global: !0, constructor: !0, wrap: !0, forced: lt }, { Number: bt });
      var Ct = function(St, Pt) {
        for (var pt, Tt = m ? N(Pt) : "MAX_VALUE,MIN_VALUE,NaN,NEGATIVE_INFINITY,POSITIVE_INFINITY,EPSILON,MAX_SAFE_INTEGER,MIN_SAFE_INTEGER,isFinite,isInteger,isNaN,isSafeInteger,parseFloat,parseInt,fromString,range".split(","), Et = 0; Tt.length > Et; Et++) S(Pt, pt = Tt[Et]) && !S(St, pt) && M(St, pt, V(Pt, pt));
      };
      y && K && Ct(j[q], K), (lt || y) && Ct(j[q], Y);
    }, 9868: (d, _, a) => {
      var p = a(6518), y = a(9504), m = a(1291), v = a(1240), j = a(2333), O = a(9039), x = RangeError, S = String, P = Math.floor, A = y(j), R = y("".slice), L = y(1 .toFixed), D = function(F, U, q) {
        return U === 0 ? q : U % 2 == 1 ? D(F, U - 1, q * F) : D(F * F, U / 2, q);
      }, N = function(F, U, q) {
        for (var Y = -1, K = q; ++Y < 6; ) K += U * F[Y], F[Y] = K % 1e7, K = P(K / 1e7);
      }, V = function(F, U) {
        for (var q = 6, Y = 0; --q >= 0; ) Y += F[q], F[q] = P(Y / U), Y = Y % U * 1e7;
      }, M = function(F) {
        for (var U = 6, q = ""; --U >= 0; ) if (q !== "" || U === 0 || F[U] !== 0) {
          var Y = S(F[U]);
          q = q === "" ? Y : q + A("0", 7 - Y.length) + Y;
        }
        return q;
      };
      p({ target: "Number", proto: !0, forced: O(function() {
        return L(8e-5, 3) !== "0.000" || L(0.9, 0) !== "1" || L(1.255, 2) !== "1.25" || L(1000000000000000100, 0) !== "1000000000000000128";
      }) || !O(function() {
        L({});
      }) }, { toFixed: function(F) {
        var U, q, Y, K, tt = v(this), at = m(F), nt = [0, 0, 0, 0, 0, 0], rt = "", lt = "0";
        if (at < 0 || at > 20) throw new x("Incorrect fraction digits");
        if (tt != tt) return "NaN";
        if (tt <= -1e21 || tt >= 1e21) return S(tt);
        if (tt < 0 && (rt = "-", tt = -tt), tt > 1e-21) if (q = (U = function(bt) {
          for (var Ct = 0, St = bt; St >= 4096; ) Ct += 12, St /= 4096;
          for (; St >= 2; ) Ct += 1, St /= 2;
          return Ct;
        }(tt * D(2, 69, 1)) - 69) < 0 ? tt * D(2, -U, 1) : tt / D(2, U, 1), q *= 4503599627370496, (U = 52 - U) > 0) {
          for (N(nt, 0, q), Y = at; Y >= 7; ) N(nt, 1e7, 0), Y -= 7;
          for (N(nt, D(10, Y, 1), 0), Y = U - 1; Y >= 23; ) V(nt, 8388608), Y -= 23;
          V(nt, 1 << Y), N(nt, 1, 1), V(nt, 2), lt = M(nt);
        } else N(nt, 0, q), N(nt, 1 << -U, 0), lt = M(nt) + A("0", at);
        return at > 0 ? rt + ((K = lt.length) <= at ? "0." + A("0", at - K) + lt : R(lt, 0, K - at) + "." + R(lt, K - at)) : rt + lt;
      } });
    }, 9085: (d, _, a) => {
      var p = a(6518), y = a(4213);
      p({ target: "Object", stat: !0, arity: 2, forced: Object.assign !== y }, { assign: y });
    }, 9904: (d, _, a) => {
      a(6518)({ target: "Object", stat: !0, sham: !a(3724) }, { create: a(2360) });
    }, 7945: (d, _, a) => {
      var p = a(6518), y = a(3724), m = a(6801).f;
      p({ target: "Object", stat: !0, forced: Object.defineProperties !== m, sham: !y }, { defineProperties: m });
    }, 4185: (d, _, a) => {
      var p = a(6518), y = a(3724), m = a(4913).f;
      p({ target: "Object", stat: !0, forced: Object.defineProperty !== m, sham: !y }, { defineProperty: m });
    }, 5506: (d, _, a) => {
      var p = a(6518), y = a(2357).entries;
      p({ target: "Object", stat: !0 }, { entries: function(m) {
        return y(m);
      } });
    }, 3851: (d, _, a) => {
      var p = a(6518), y = a(9039), m = a(5397), v = a(7347).f, j = a(3724);
      p({ target: "Object", stat: !0, forced: !j || y(function() {
        v(1);
      }), sham: !j }, { getOwnPropertyDescriptor: function(O, x) {
        return v(m(O), x);
      } });
    }, 1278: (d, _, a) => {
      var p = a(6518), y = a(3724), m = a(5031), v = a(5397), j = a(7347), O = a(4659);
      p({ target: "Object", stat: !0, sham: !y }, { getOwnPropertyDescriptors: function(x) {
        for (var S, P, A = v(x), R = j.f, L = m(A), D = {}, N = 0; L.length > N; ) (P = R(A, S = L[N++])) !== void 0 && O(D, S, P);
        return D;
      } });
    }, 9773: (d, _, a) => {
      var p = a(6518), y = a(4495), m = a(9039), v = a(3717), j = a(8981);
      p({ target: "Object", stat: !0, forced: !y || m(function() {
        v.f(1);
      }) }, { getOwnPropertySymbols: function(O) {
        var x = v.f;
        return x ? x(j(O)) : [];
      } });
    }, 875: (d, _, a) => {
      var p = a(6518), y = a(9039), m = a(8981), v = a(2787), j = a(2211);
      p({ target: "Object", stat: !0, forced: y(function() {
        v(1);
      }), sham: !j }, { getPrototypeOf: function(O) {
        return v(m(O));
      } });
    }, 9432: (d, _, a) => {
      var p = a(6518), y = a(8981), m = a(1072);
      p({ target: "Object", stat: !0, forced: a(9039)(function() {
        m(1);
      }) }, { keys: function(v) {
        return m(y(v));
      } });
    }, 287: (d, _, a) => {
      a(6518)({ target: "Object", stat: !0 }, { setPrototypeOf: a(2967) });
    }, 6099: (d, _, a) => {
      var p = a(2140), y = a(6840), m = a(3179);
      p || y(Object.prototype, "toString", m, { unsafe: !0 });
    }, 6034: (d, _, a) => {
      var p = a(6518), y = a(2357).values;
      p({ target: "Object", stat: !0 }, { values: function(m) {
        return y(m);
      } });
    }, 8459: (d, _, a) => {
      var p = a(6518), y = a(3904);
      p({ global: !0, forced: parseFloat !== y }, { parseFloat: y });
    }, 8940: (d, _, a) => {
      var p = a(6518), y = a(2703);
      p({ global: !0, forced: parseInt !== y }, { parseInt: y });
    }, 6499: (d, _, a) => {
      var p = a(6518), y = a(9565), m = a(9306), v = a(6043), j = a(1103), O = a(2652);
      p({ target: "Promise", stat: !0, forced: a(537) }, { all: function(x) {
        var S = this, P = v.f(S), A = P.resolve, R = P.reject, L = j(function() {
          var D = m(S.resolve), N = [], V = 0, M = 1;
          O(x, function(F) {
            var U = V++, q = !1;
            M++, y(D, S, F).then(function(Y) {
              q || (q = !0, N[U] = Y, --M || A(N));
            }, R);
          }), --M || A(N);
        });
        return L.error && R(L.value), P.promise;
      } });
    }, 2003: (d, _, a) => {
      var p = a(6518), y = a(6395), m = a(916).CONSTRUCTOR, v = a(550), j = a(7751), O = a(4901), x = a(6840), S = v && v.prototype;
      if (p({ target: "Promise", proto: !0, forced: m, real: !0 }, { catch: function(A) {
        return this.then(void 0, A);
      } }), !y && O(v)) {
        var P = j("Promise").prototype.catch;
        S.catch !== P && x(S, "catch", P, { unsafe: !0 });
      }
    }, 436: (d, _, a) => {
      var p, y, m, v = a(6518), j = a(6395), O = a(9088), x = a(4475), S = a(9565), P = a(6840), A = a(2967), R = a(687), L = a(7633), D = a(9306), N = a(4901), V = a(34), M = a(679), F = a(2293), U = a(9225).set, q = a(1955), Y = a(3138), K = a(1103), tt = a(8265), at = a(1181), nt = a(550), rt = a(916), lt = a(6043), bt = "Promise", Ct = rt.CONSTRUCTOR, St = rt.REJECTION_EVENT, Pt = rt.SUBCLASSING, pt = at.getterFor(bt), Tt = at.set, Et = nt && nt.prototype, Gt = nt, Qt = Et, Yt = x.TypeError, Mt = x.document, Lt = x.process, Wt = lt.f, T = Wt, B = !!(Mt && Mt.createEvent && x.dispatchEvent), G = "unhandledrejection", Z = function(Q) {
        var ct;
        return !(!V(Q) || !N(ct = Q.then)) && ct;
      }, et = function(Q, ct) {
        var mt, Ot, Bt, Kt = ct.value, ne = ct.state === 1, Xt = ne ? Q.ok : Q.fail, re = Q.resolve, pe = Q.reject, te = Q.domain;
        try {
          Xt ? (ne || (ct.rejection === 2 && st(ct), ct.rejection = 1), Xt === !0 ? mt = Kt : (te && te.enter(), mt = Xt(Kt), te && (te.exit(), Bt = !0)), mt === Q.promise ? pe(new Yt("Promise-chain cycle")) : (Ot = Z(mt)) ? S(Ot, mt, re, pe) : re(mt)) : pe(Kt);
        } catch (ee) {
          te && !Bt && te.exit(), pe(ee);
        }
      }, it = function(Q, ct) {
        Q.notified || (Q.notified = !0, q(function() {
          for (var mt, Ot = Q.reactions; mt = Ot.get(); ) et(mt, Q);
          Q.notified = !1, ct && !Q.rejection && ft(Q);
        }));
      }, ht = function(Q, ct, mt) {
        var Ot, Bt;
        B ? ((Ot = Mt.createEvent("Event")).promise = ct, Ot.reason = mt, Ot.initEvent(Q, !1, !0), x.dispatchEvent(Ot)) : Ot = { promise: ct, reason: mt }, !St && (Bt = x["on" + Q]) ? Bt(Ot) : Q === G && Y("Unhandled promise rejection", mt);
      }, ft = function(Q) {
        S(U, x, function() {
          var ct, mt = Q.facade, Ot = Q.value;
          if (ut(Q) && (ct = K(function() {
            O ? Lt.emit("unhandledRejection", Ot, mt) : ht(G, mt, Ot);
          }), Q.rejection = O || ut(Q) ? 2 : 1, ct.error)) throw ct.value;
        });
      }, ut = function(Q) {
        return Q.rejection !== 1 && !Q.parent;
      }, st = function(Q) {
        S(U, x, function() {
          var ct = Q.facade;
          O ? Lt.emit("rejectionHandled", ct) : ht("rejectionhandled", ct, Q.value);
        });
      }, wt = function(Q, ct, mt) {
        return function(Ot) {
          Q(ct, Ot, mt);
        };
      }, yt = function(Q, ct, mt) {
        Q.done || (Q.done = !0, mt && (Q = mt), Q.value = ct, Q.state = 2, it(Q, !0));
      }, _t = function(Q, ct, mt) {
        if (!Q.done) {
          Q.done = !0, mt && (Q = mt);
          try {
            if (Q.facade === ct) throw new Yt("Promise can't be resolved itself");
            var Ot = Z(ct);
            Ot ? q(function() {
              var Bt = { done: !1 };
              try {
                S(Ot, ct, wt(_t, Bt, Q), wt(yt, Bt, Q));
              } catch (Kt) {
                yt(Bt, Kt, Q);
              }
            }) : (Q.value = ct, Q.state = 1, it(Q, !1));
          } catch (Bt) {
            yt({ done: !1 }, Bt, Q);
          }
        }
      };
      if (Ct && (Qt = (Gt = function(Q) {
        M(this, Qt), D(Q), S(p, this);
        var ct = pt(this);
        try {
          Q(wt(_t, ct), wt(yt, ct));
        } catch (mt) {
          yt(ct, mt);
        }
      }).prototype, (p = function(Q) {
        Tt(this, { type: bt, done: !1, notified: !1, parent: !1, reactions: new tt(), rejection: !1, state: 0, value: void 0 });
      }).prototype = P(Qt, "then", function(Q, ct) {
        var mt = pt(this), Ot = Wt(F(this, Gt));
        return mt.parent = !0, Ot.ok = !N(Q) || Q, Ot.fail = N(ct) && ct, Ot.domain = O ? Lt.domain : void 0, mt.state === 0 ? mt.reactions.add(Ot) : q(function() {
          et(Ot, mt);
        }), Ot.promise;
      }), y = function() {
        var Q = new p(), ct = pt(Q);
        this.promise = Q, this.resolve = wt(_t, ct), this.reject = wt(yt, ct);
      }, lt.f = Wt = function(Q) {
        return Q === Gt || Q === void 0 ? new y(Q) : T(Q);
      }, !j && N(nt) && Et !== Object.prototype)) {
        m = Et.then, Pt || P(Et, "then", function(Q, ct) {
          var mt = this;
          return new Gt(function(Ot, Bt) {
            S(m, mt, Ot, Bt);
          }).then(Q, ct);
        }, { unsafe: !0 });
        try {
          delete Et.constructor;
        } catch {
        }
        A && A(Et, Qt);
      }
      v({ global: !0, constructor: !0, wrap: !0, forced: Ct }, { Promise: Gt }), R(Gt, bt, !1, !0), L(bt);
    }, 3362: (d, _, a) => {
      a(436), a(6499), a(2003), a(7743), a(1481), a(280);
    }, 7743: (d, _, a) => {
      var p = a(6518), y = a(9565), m = a(9306), v = a(6043), j = a(1103), O = a(2652);
      p({ target: "Promise", stat: !0, forced: a(537) }, { race: function(x) {
        var S = this, P = v.f(S), A = P.reject, R = j(function() {
          var L = m(S.resolve);
          O(x, function(D) {
            y(L, S, D).then(P.resolve, A);
          });
        });
        return R.error && A(R.value), P.promise;
      } });
    }, 1481: (d, _, a) => {
      var p = a(6518), y = a(6043);
      p({ target: "Promise", stat: !0, forced: a(916).CONSTRUCTOR }, { reject: function(m) {
        var v = y.f(this);
        return (0, v.reject)(m), v.promise;
      } });
    }, 280: (d, _, a) => {
      var p = a(6518), y = a(7751), m = a(6395), v = a(550), j = a(916).CONSTRUCTOR, O = a(3438), x = y("Promise"), S = m && !j;
      p({ target: "Promise", stat: !0, forced: m || j }, { resolve: function(P) {
        return O(S && this === x ? v : this, P);
      } });
    }, 825: (d, _, a) => {
      var p = a(6518), y = a(7751), m = a(8745), v = a(566), j = a(5548), O = a(8551), x = a(34), S = a(2360), P = a(9039), A = y("Reflect", "construct"), R = Object.prototype, L = [].push, D = P(function() {
        function M() {
        }
        return !(A(function() {
        }, [], M) instanceof M);
      }), N = !P(function() {
        A(function() {
        });
      }), V = D || N;
      p({ target: "Reflect", stat: !0, forced: V, sham: V }, { construct: function(M, F) {
        j(M), O(F);
        var U = arguments.length < 3 ? M : j(arguments[2]);
        if (N && !D) return A(M, F, U);
        if (M === U) {
          switch (F.length) {
            case 0:
              return new M();
            case 1:
              return new M(F[0]);
            case 2:
              return new M(F[0], F[1]);
            case 3:
              return new M(F[0], F[1], F[2]);
            case 4:
              return new M(F[0], F[1], F[2], F[3]);
          }
          var q = [null];
          return m(L, q, F), new (m(v, M, q))();
        }
        var Y = U.prototype, K = S(x(Y) ? Y : R), tt = m(M, K, F);
        return x(tt) ? tt : K;
      } });
    }, 888: (d, _, a) => {
      var p = a(6518), y = a(9565), m = a(34), v = a(8551), j = a(6575), O = a(7347), x = a(2787);
      p({ target: "Reflect", stat: !0 }, { get: function S(P, A) {
        var R, L, D = arguments.length < 3 ? P : arguments[2];
        return v(P) === D ? P[A] : (R = O.f(P, A)) ? j(R) ? R.value : R.get === void 0 ? void 0 : y(R.get, D) : m(L = x(P)) ? S(L, A, D) : void 0;
      } });
    }, 4864: (d, _, a) => {
      var p = a(3724), y = a(4475), m = a(9504), v = a(2796), j = a(3167), O = a(6699), x = a(2360), S = a(8480).f, P = a(1625), A = a(788), R = a(655), L = a(1034), D = a(8429), N = a(1056), V = a(6840), M = a(9039), F = a(9297), U = a(1181).enforce, q = a(7633), Y = a(8227), K = a(3635), tt = a(8814), at = Y("match"), nt = y.RegExp, rt = nt.prototype, lt = y.SyntaxError, bt = m(rt.exec), Ct = m("".charAt), St = m("".replace), Pt = m("".indexOf), pt = m("".slice), Tt = /^\?<[^\s\d!#%&*+<=>@^][^\s!#%&*+<=>@^]*>/, Et = /a/g, Gt = /a/g, Qt = new nt(Et) !== Et, Yt = D.MISSED_STICKY, Mt = D.UNSUPPORTED_Y;
      if (v("RegExp", p && (!Qt || Yt || K || tt || M(function() {
        return Gt[at] = !1, nt(Et) !== Et || nt(Gt) === Gt || String(nt(Et, "i")) !== "/a/i";
      })))) {
        for (var Lt = function(B, G) {
          var Z, et, it, ht, ft, ut, st = P(rt, this), wt = A(B), yt = G === void 0, _t = [], Q = B;
          if (!st && wt && yt && B.constructor === Lt) return B;
          if ((wt || P(rt, B)) && (B = B.source, yt && (G = L(Q))), B = B === void 0 ? "" : R(B), G = G === void 0 ? "" : R(G), Q = B, K && "dotAll" in Et && (et = !!G && Pt(G, "s") > -1) && (G = St(G, /s/g, "")), Z = G, Yt && "sticky" in Et && (it = !!G && Pt(G, "y") > -1) && Mt && (G = St(G, /y/g, "")), tt && (ht = function(ct) {
            for (var mt, Ot = ct.length, Bt = 0, Kt = "", ne = [], Xt = x(null), re = !1, pe = !1, te = 0, ee = ""; Bt <= Ot; Bt++) {
              if ((mt = Ct(ct, Bt)) === "\\") mt += Ct(ct, ++Bt);
              else if (mt === "]") re = !1;
              else if (!re) switch (!0) {
                case mt === "[":
                  re = !0;
                  break;
                case mt === "(":
                  bt(Tt, pt(ct, Bt + 1)) && (Bt += 2, pe = !0), Kt += mt, te++;
                  continue;
                case (mt === ">" && pe):
                  if (ee === "" || F(Xt, ee)) throw new lt("Invalid capture group name");
                  Xt[ee] = !0, ne[ne.length] = [ee, te], pe = !1, ee = "";
                  continue;
              }
              pe ? ee += mt : Kt += mt;
            }
            return [Kt, ne];
          }(B), B = ht[0], _t = ht[1]), ft = j(nt(B, G), st ? this : rt, Lt), (et || it || _t.length) && (ut = U(ft), et && (ut.dotAll = !0, ut.raw = Lt(function(ct) {
            for (var mt, Ot = ct.length, Bt = 0, Kt = "", ne = !1; Bt <= Ot; Bt++) (mt = Ct(ct, Bt)) !== "\\" ? ne || mt !== "." ? (mt === "[" ? ne = !0 : mt === "]" && (ne = !1), Kt += mt) : Kt += "[\\s\\S]" : Kt += mt + Ct(ct, ++Bt);
            return Kt;
          }(B), Z)), it && (ut.sticky = !0), _t.length && (ut.groups = _t)), B !== Q) try {
            O(ft, "source", Q === "" ? "(?:)" : Q);
          } catch {
          }
          return ft;
        }, Wt = S(nt), T = 0; Wt.length > T; ) N(Lt, nt, Wt[T++]);
        rt.constructor = Lt, Lt.prototype = rt, V(y, "RegExp", Lt, { constructor: !0 });
      }
      q("RegExp");
    }, 7495: (d, _, a) => {
      var p = a(6518), y = a(7323);
      p({ target: "RegExp", proto: !0, forced: /./.exec !== y }, { exec: y });
    }, 8781: (d, _, a) => {
      var p = a(350).PROPER, y = a(6840), m = a(8551), v = a(655), j = a(9039), O = a(1034), x = "toString", S = RegExp.prototype, P = S[x], A = j(function() {
        return P.call({ source: "a", flags: "b" }) !== "/a/b";
      }), R = p && P.name !== x;
      (A || R) && y(S, x, function() {
        var L = m(this);
        return "/" + v(L.source) + "/" + v(O(L));
      }, { unsafe: !0 });
    }, 1699: (d, _, a) => {
      var p = a(6518), y = a(9504), m = a(5749), v = a(7750), j = a(655), O = a(1436), x = y("".indexOf);
      p({ target: "String", proto: !0, forced: !O("includes") }, { includes: function(S) {
        return !!~x(j(v(this)), j(m(S)), arguments.length > 1 ? arguments[1] : void 0);
      } });
    }, 7764: (d, _, a) => {
      var p = a(8183).charAt, y = a(655), m = a(1181), v = a(1088), j = a(2529), O = "String Iterator", x = m.set, S = m.getterFor(O);
      v(String, "String", function(P) {
        x(this, { type: O, string: y(P), index: 0 });
      }, function() {
        var P, A = S(this), R = A.string, L = A.index;
        return L >= R.length ? j(void 0, !0) : (P = p(R, L), A.index += P.length, j(P, !1));
      });
    }, 1761: (d, _, a) => {
      var p = a(9565), y = a(9228), m = a(8551), v = a(4117), j = a(8014), O = a(655), x = a(7750), S = a(5966), P = a(7829), A = a(6682);
      y("match", function(R, L, D) {
        return [function(N) {
          var V = x(this), M = v(N) ? void 0 : S(N, R);
          return M ? p(M, N, V) : new RegExp(N)[R](O(V));
        }, function(N) {
          var V = m(this), M = O(N), F = D(L, V, M);
          if (F.done) return F.value;
          if (!V.global) return A(V, M);
          var U = V.unicode;
          V.lastIndex = 0;
          for (var q, Y = [], K = 0; (q = A(V, M)) !== null; ) {
            var tt = O(q[0]);
            Y[K] = tt, tt === "" && (V.lastIndex = P(M, j(V.lastIndex), U)), K++;
          }
          return K === 0 ? null : Y;
        }];
      });
    }, 5440: (d, _, a) => {
      var p = a(8745), y = a(9565), m = a(9504), v = a(9228), j = a(9039), O = a(8551), x = a(4901), S = a(4117), P = a(1291), A = a(8014), R = a(655), L = a(7750), D = a(7829), N = a(5966), V = a(2478), M = a(6682), F = a(8227)("replace"), U = Math.max, q = Math.min, Y = m([].concat), K = m([].push), tt = m("".indexOf), at = m("".slice), nt = "a".replace(/./, "$0") === "$0", rt = !!/./[F] && /./[F]("a", "$0") === "";
      v("replace", function(lt, bt, Ct) {
        var St = rt ? "$" : "$0";
        return [function(Pt, pt) {
          var Tt = L(this), Et = S(Pt) ? void 0 : N(Pt, F);
          return Et ? y(Et, Pt, Tt, pt) : y(bt, R(Tt), Pt, pt);
        }, function(Pt, pt) {
          var Tt = O(this), Et = R(Pt);
          if (typeof pt == "string" && tt(pt, St) === -1 && tt(pt, "$<") === -1) {
            var Gt = Ct(bt, Tt, Et, pt);
            if (Gt.done) return Gt.value;
          }
          var Qt = x(pt);
          Qt || (pt = R(pt));
          var Yt, Mt = Tt.global;
          Mt && (Yt = Tt.unicode, Tt.lastIndex = 0);
          for (var Lt, Wt = []; (Lt = M(Tt, Et)) !== null && (K(Wt, Lt), Mt); ) R(Lt[0]) === "" && (Tt.lastIndex = D(Et, A(Tt.lastIndex), Yt));
          for (var T, B = "", G = 0, Z = 0; Z < Wt.length; Z++) {
            for (var et, it = R((Lt = Wt[Z])[0]), ht = U(q(P(Lt.index), Et.length), 0), ft = [], ut = 1; ut < Lt.length; ut++) K(ft, (T = Lt[ut]) === void 0 ? T : String(T));
            var st = Lt.groups;
            if (Qt) {
              var wt = Y([it], ft, ht, Et);
              st !== void 0 && K(wt, st), et = R(p(pt, void 0, wt));
            } else et = V(it, Et, ht, ft, st, pt);
            ht >= G && (B += at(Et, G, ht) + et, G = ht + it.length);
          }
          return B + at(Et, G);
        }];
      }, !!j(function() {
        var lt = /./;
        return lt.exec = function() {
          var bt = [];
          return bt.groups = { a: "7" }, bt;
        }, "".replace(lt, "$<a>") !== "7";
      }) || !nt || rt);
    }, 1392: (d, _, a) => {
      var p, y = a(6518), m = a(7476), v = a(7347).f, j = a(8014), O = a(655), x = a(5749), S = a(7750), P = a(1436), A = a(6395), R = m("".slice), L = Math.min, D = P("startsWith");
      y({ target: "String", proto: !0, forced: !(!A && !D && (p = v(String.prototype, "startsWith"), p && !p.writable) || D) }, { startsWith: function(N) {
        var V = O(S(this));
        x(N);
        var M = j(L(arguments.length > 1 ? arguments[1] : void 0, V.length)), F = O(N);
        return R(V, M, M + F.length) === F;
      } });
    }, 2762: (d, _, a) => {
      var p = a(6518), y = a(3802).trim;
      p({ target: "String", proto: !0, forced: a(706)("trim") }, { trim: function() {
        return y(this);
      } });
    }, 6412: (d, _, a) => {
      a(511)("asyncIterator");
    }, 6761: (d, _, a) => {
      var p = a(6518), y = a(4475), m = a(9565), v = a(9504), j = a(6395), O = a(3724), x = a(4495), S = a(9039), P = a(9297), A = a(1625), R = a(8551), L = a(5397), D = a(6969), N = a(655), V = a(6980), M = a(2360), F = a(1072), U = a(8480), q = a(298), Y = a(3717), K = a(7347), tt = a(4913), at = a(6801), nt = a(8773), rt = a(6840), lt = a(2106), bt = a(5745), Ct = a(6119), St = a(421), Pt = a(3392), pt = a(8227), Tt = a(1951), Et = a(511), Gt = a(8242), Qt = a(687), Yt = a(1181), Mt = a(9213).forEach, Lt = Ct("hidden"), Wt = "Symbol", T = "prototype", B = Yt.set, G = Yt.getterFor(Wt), Z = Object[T], et = y.Symbol, it = et && et[T], ht = y.RangeError, ft = y.TypeError, ut = y.QObject, st = K.f, wt = tt.f, yt = q.f, _t = nt.f, Q = v([].push), ct = bt("symbols"), mt = bt("op-symbols"), Ot = bt("wks"), Bt = !ut || !ut[T] || !ut[T].findChild, Kt = function(Nt, zt, Ft) {
        var qt = st(Z, zt);
        qt && delete Z[zt], wt(Nt, zt, Ft), qt && Nt !== Z && wt(Z, zt, qt);
      }, ne = O && S(function() {
        return M(wt({}, "a", { get: function() {
          return wt(this, "a", { value: 7 }).a;
        } })).a !== 7;
      }) ? Kt : wt, Xt = function(Nt, zt) {
        var Ft = ct[Nt] = M(it);
        return B(Ft, { type: Wt, tag: Nt, description: zt }), O || (Ft.description = zt), Ft;
      }, re = function(Nt, zt, Ft) {
        Nt === Z && re(mt, zt, Ft), R(Nt);
        var qt = D(zt);
        return R(Ft), P(ct, qt) ? (Ft.enumerable ? (P(Nt, Lt) && Nt[Lt][qt] && (Nt[Lt][qt] = !1), Ft = M(Ft, { enumerable: V(0, !1) })) : (P(Nt, Lt) || wt(Nt, Lt, V(1, M(null))), Nt[Lt][qt] = !0), ne(Nt, qt, Ft)) : wt(Nt, qt, Ft);
      }, pe = function(Nt, zt) {
        R(Nt);
        var Ft = L(zt), qt = F(Ft).concat(Gi(Ft));
        return Mt(qt, function(he) {
          O && !m(te, Ft, he) || re(Nt, he, Ft[he]);
        }), Nt;
      }, te = function(Nt) {
        var zt = D(Nt), Ft = m(_t, this, zt);
        return !(this === Z && P(ct, zt) && !P(mt, zt)) && (!(Ft || !P(this, zt) || !P(ct, zt) || P(this, Lt) && this[Lt][zt]) || Ft);
      }, ee = function(Nt, zt) {
        var Ft = L(Nt), qt = D(zt);
        if (Ft !== Z || !P(ct, qt) || P(mt, qt)) {
          var he = st(Ft, qt);
          return !he || !P(ct, qt) || P(Ft, Lt) && Ft[Lt][qt] || (he.enumerable = !0), he;
        }
      }, Zn = function(Nt) {
        var zt = yt(L(Nt)), Ft = [];
        return Mt(zt, function(qt) {
          P(ct, qt) || P(St, qt) || Q(Ft, qt);
        }), Ft;
      }, Gi = function(Nt) {
        var zt = Nt === Z, Ft = yt(zt ? mt : L(Nt)), qt = [];
        return Mt(Ft, function(he) {
          !P(ct, he) || zt && !P(Z, he) || Q(qt, ct[he]);
        }), qt;
      };
      x || (rt(it = (et = function() {
        if (A(it, this)) throw new ft("Symbol is not a constructor");
        var Nt = arguments.length && arguments[0] !== void 0 ? N(arguments[0]) : void 0, zt = Pt(Nt), Ft = function(qt) {
          var he = this === void 0 ? y : this;
          he === Z && m(Ft, mt, qt), P(he, Lt) && P(he[Lt], zt) && (he[Lt][zt] = !1);
          var Ji = V(1, qt);
          try {
            ne(he, zt, Ji);
          } catch (pn) {
            if (!(pn instanceof ht)) throw pn;
            Kt(he, zt, Ji);
          }
        };
        return O && Bt && ne(Z, zt, { configurable: !0, set: Ft }), Xt(zt, Nt);
      })[T], "toString", function() {
        return G(this).tag;
      }), rt(et, "withoutSetter", function(Nt) {
        return Xt(Pt(Nt), Nt);
      }), nt.f = te, tt.f = re, at.f = pe, K.f = ee, U.f = q.f = Zn, Y.f = Gi, Tt.f = function(Nt) {
        return Xt(pt(Nt), Nt);
      }, O && (lt(it, "description", { configurable: !0, get: function() {
        return G(this).description;
      } }), j || rt(Z, "propertyIsEnumerable", te, { unsafe: !0 }))), p({ global: !0, constructor: !0, wrap: !0, forced: !x, sham: !x }, { Symbol: et }), Mt(F(Ot), function(Nt) {
        Et(Nt);
      }), p({ target: Wt, stat: !0, forced: !x }, { useSetter: function() {
        Bt = !0;
      }, useSimple: function() {
        Bt = !1;
      } }), p({ target: "Object", stat: !0, forced: !x, sham: !O }, { create: function(Nt, zt) {
        return zt === void 0 ? M(Nt) : pe(M(Nt), zt);
      }, defineProperty: re, defineProperties: pe, getOwnPropertyDescriptor: ee }), p({ target: "Object", stat: !0, forced: !x }, { getOwnPropertyNames: Zn }), Gt(), Qt(et, Wt), St[Lt] = !0;
    }, 9463: (d, _, a) => {
      var p = a(6518), y = a(3724), m = a(4475), v = a(9504), j = a(9297), O = a(4901), x = a(1625), S = a(655), P = a(2106), A = a(7740), R = m.Symbol, L = R && R.prototype;
      if (y && O(R) && (!("description" in L) || R().description !== void 0)) {
        var D = {}, N = function() {
          var K = arguments.length < 1 || arguments[0] === void 0 ? void 0 : S(arguments[0]), tt = x(L, this) ? new R(K) : K === void 0 ? R() : R(K);
          return K === "" && (D[tt] = !0), tt;
        };
        A(N, R), N.prototype = L, L.constructor = N;
        var V = String(R("description detection")) === "Symbol(description detection)", M = v(L.valueOf), F = v(L.toString), U = /^Symbol\((.*)\)[^)]+$/, q = v("".replace), Y = v("".slice);
        P(L, "description", { configurable: !0, get: function() {
          var K = M(this);
          if (j(D, K)) return "";
          var tt = F(K), at = V ? Y(tt, 7, -1) : q(tt, U, "$1");
          return at === "" ? void 0 : at;
        } }), p({ global: !0, constructor: !0, forced: !0 }, { Symbol: N });
      }
    }, 1510: (d, _, a) => {
      var p = a(6518), y = a(7751), m = a(9297), v = a(655), j = a(5745), O = a(1296), x = j("string-to-symbol-registry"), S = j("symbol-to-string-registry");
      p({ target: "Symbol", stat: !0, forced: !O }, { for: function(P) {
        var A = v(P);
        if (m(x, A)) return x[A];
        var R = y("Symbol")(A);
        return x[A] = R, S[R] = A, R;
      } });
    }, 2259: (d, _, a) => {
      a(511)("iterator");
    }, 2675: (d, _, a) => {
      a(6761), a(1510), a(7812), a(3110), a(9773);
    }, 7812: (d, _, a) => {
      var p = a(6518), y = a(9297), m = a(757), v = a(6823), j = a(5745), O = a(1296), x = j("symbol-to-string-registry");
      p({ target: "Symbol", stat: !0, forced: !O }, { keyFor: function(S) {
        if (!m(S)) throw new TypeError(v(S) + " is not a symbol");
        if (y(x, S)) return x[S];
      } });
    }, 5700: (d, _, a) => {
      var p = a(511), y = a(8242);
      p("toPrimitive"), y();
    }, 8125: (d, _, a) => {
      var p = a(7751), y = a(511), m = a(687);
      y("toStringTag"), m(p("Symbol"), "Symbol");
    }, 3500: (d, _, a) => {
      var p = a(4475), y = a(7400), m = a(9296), v = a(235), j = a(6699), O = function(S) {
        if (S && S.forEach !== v) try {
          j(S, "forEach", v);
        } catch {
          S.forEach = v;
        }
      };
      for (var x in y) y[x] && O(p[x] && p[x].prototype);
      O(m);
    }, 2953: (d, _, a) => {
      var p = a(4475), y = a(7400), m = a(9296), v = a(3792), j = a(6699), O = a(687), x = a(8227)("iterator"), S = v.values, P = function(R, L) {
        if (R) {
          if (R[x] !== S) try {
            j(R, x, S);
          } catch {
            R[x] = S;
          }
          if (O(R, L, !0), y[L]) {
            for (var D in v) if (R[D] !== v[D]) try {
              j(R, D, v[D]);
            } catch {
              R[D] = v[D];
            }
          }
        }
      };
      for (var A in y) P(p[A] && p[A].prototype, A);
      P(m, "DOMTokenList");
    }, 5575: (d, _, a) => {
      var p = a(6518), y = a(4475), m = a(9472)(y.setInterval, !0);
      p({ global: !0, bind: !0, forced: y.setInterval !== m }, { setInterval: m });
    }, 4599: (d, _, a) => {
      var p = a(6518), y = a(4475), m = a(9472)(y.setTimeout, !0);
      p({ global: !0, bind: !0, forced: y.setTimeout !== m }, { setTimeout: m });
    }, 6031: (d, _, a) => {
      a(5575), a(4599);
    } }, g = {};
    function w(d) {
      var _ = g[d];
      if (_ !== void 0) return _.exports;
      var a = g[d] = { exports: {} };
      return f[d].call(a.exports, a, a.exports, w), a.exports;
    }
    w.d = (d, _) => {
      for (var a in _) w.o(_, a) && !w.o(d, a) && Object.defineProperty(d, a, { enumerable: !0, get: _[a] });
    }, w.g = function() {
      if (typeof globalThis == "object") return globalThis;
      try {
        return this || new Function("return this")();
      } catch {
        if (typeof window == "object") return window;
      }
    }(), w.o = (d, _) => Object.prototype.hasOwnProperty.call(d, _), w.r = (d) => {
      typeof Symbol < "u" && Symbol.toStringTag && Object.defineProperty(d, Symbol.toStringTag, { value: "Module" }), Object.defineProperty(d, "__esModule", { value: !0 });
    };
    var C = {};
    return (() => {
      w.r(C), w.d(C, { JSONEditor: () => gn }), w(2675), w(9463), w(6412), w(2259), w(5700), w(8125), w(8706), w(113), w(1629), w(3418), w(4346), w(3792), w(2712), w(4490), w(4782), w(739), w(9572), w(3288), w(2010), w(4731), w(479), w(2892), w(9085), w(9904), w(4185), w(875), w(9432), w(287), w(6099), w(6034), w(3362), w(7495), w(8781), w(7764), w(3500), w(2953), w(5506), w(4864), w(5440), w(4423);
      var d = ["actionscript", "batchfile", "c", "c++", "cpp", "coffee", "csharp", "css", "dart", "django", "ejs", "erlang", "golang", "groovy", "handlebars", "haskell", "haxe", "html", "ini", "jade", "java", "javascript", "json", "less", "lisp", "lua", "makefile", "matlab", "mysql", "objectivec", "pascal", "perl", "pgsql", "php", "python", "prql", "r", "ruby", "rust", "sass", "scala", "scss", "sh", "smarty", "sql", "sqlserver", "stylus", "svg", "typescript", "twig", "vbscript", "xml", "yaml", "zig"], _ = [function(o) {
        return o.type === "string" && o.format === "color" && "colorpicker";
      }, function(o) {
        return o.type === "string" && ["ip", "ipv4", "ipv6", "hostname"].includes(o.format) && "ip";
      }, function(o) {
        return o.type === "string" && d.includes(o.format) && "ace";
      }, function(o) {
        return o.type === "string" && ["xhtml", "bbcode"].includes(o.format) && "sceditor";
      }, function(o) {
        return o.type === "string" && o.format === "markdown" && "simplemde";
      }, function(o) {
        return o.type === "string" && o.format === "jodit" && "jodit";
      }, function(o) {
        return o.type === "string" && o.format === "autocomplete" && "autocomplete";
      }, function(o) {
        return o.type === "string" && o.format === "uuid" && "uuid";
      }, function(o) {
        return o.format === "info" && "info";
      }, function(o) {
        return o.format === "button" && "button";
      }, function(o) {
        if ((o.type === "integer" || o.type === "number") && o.format === "stepper") return "stepper";
      }, function(o) {
        if (o.links) {
          for (var n = 0; n < o.links.length; n++) if (o.links[n].rel && o.links[n].rel.toLowerCase() === "describedby") return "describedBy";
        }
      }, function(o) {
        return ["string", "integer"].includes(o.type) && ["starrating", "rating"].includes(o.format) && "starrating";
      }, function(o) {
        return ["string", "integer"].includes(o.type) && ["date", "time", "datetime-local"].includes(o.format) && "datetime";
      }, function(o) {
        var n, r;
        return (o.oneOf || o.anyOf) && ((n = (r = o.options) === null || r === void 0 ? void 0 : r.switcher) === null || n === void 0 || n) === !0 && "multiple";
      }, function(o) {
        return o.if && "multiple";
      }, function(o, n) {
        if (o.items && (o.items = n.expandSchema(o.items)), o.type === "array" && o.items && !Array.isArray(o.items) && ["string", "number", "integer"].includes(o.items.type)) {
          if (o.format === "choices") return "arrayChoices";
          if (o.uniqueItems) {
            if (o.format === "selectize") return "arraySelectize";
            if (o.format === "select2") return "arraySelect2";
            if (o.items.enum) return "multiselect";
          }
        }
      }, function(o) {
        if (o.enum) {
          if (o.type === "array" || o.type === "object") return "enum";
          if (o.type === "number" || o.type === "integer" || o.type === "string") return o.format === "radio" ? "radio" : o.format === "select2" ? "select2" : o.format === "selectize" ? "selectize" : o.format === "choices" ? "choices" : "select";
        }
      }, function(o) {
        if (o.enumSource) return o.format === "radio" ? "radio" : o.format === "select2" ? "select2" : o.format === "selectize" ? "selectize" : o.format === "choices" ? "choices" : "select";
      }, function(o) {
        return o.type === "array" && o.format === "table" && "table";
      }, function(o) {
        return o.type === "string" && o.format === "url" && window.FileReader && o.options && o.options.upload === Object(o.options.upload) && "upload";
      }, function(o) {
        return o.type === "string" && o.media && o.media.binaryEncoding === "base64" && "base64";
      }, function(o) {
        return o.type === "any" && "multiple";
      }, function(o) {
        if (o.type === "boolean") return o.format === "checkbox" || o.options && o.options.checkbox ? "checkbox" : o.format === "select2" ? "select2" : o.format === "selectize" ? "selectize" : o.format === "choices" ? "choices" : "select";
      }, function(o) {
        return o.type === "string" && o.format === "signature" && "signature";
      }, function(o) {
        return typeof o.type == "string" && ["string", "number", "integer", "boolean", "null", "array", "object"].includes(o.type) && o.type;
      }, function(o) {
        return !o.type && o.properties && "object";
      }, function(o) {
        return typeof o.type != "string" && "multiple";
      }, function(o) {
        return typeof o.type == "string" && "string";
      }];
      function a(o, n, r) {
        var s;
        return s = function(t, e) {
          if (p(t) != "object" || !t) return t;
          var i = t[Symbol.toPrimitive];
          if (i !== void 0) {
            var c = i.call(t, "string");
            if (p(c) != "object") return c;
            throw new TypeError("@@toPrimitive must return a primitive value.");
          }
          return String(t);
        }(n), (n = p(s) == "symbol" ? s : s + "") in o ? Object.defineProperty(o, n, { value: r, enumerable: !0, configurable: !0, writable: !0 }) : o[n] = r, o;
      }
      function p(o) {
        return p = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, p(o);
      }
      function y(o) {
        return !(o === null || p(o) !== "object" || o.nodeType || o === o.window || o.constructor && !x(o.constructor.prototype, "isPrototypeOf"));
      }
      function m(o) {
        return y(o) ? v({}, o) : Array.isArray(o) ? o.map(m) : o;
      }
      function v(o) {
        for (var n = arguments.length, r = new Array(n > 1 ? n - 1 : 0), s = 1; s < n; s++) r[s - 1] = arguments[s];
        return r.forEach(function(t) {
          t && Object.keys(t).forEach(function(e) {
            t[e] && y(t[e]) ? (x(o, e) || (o[e] = {}), v(o[e], t[e])) : Array.isArray(t[e]) ? o[e] = m(t[e]) : o[e] = t[e];
          });
        }), o;
      }
      function j(o, n) {
        var r = document.createEvent("HTMLEvents");
        r.initEvent(n, !0, !0), o.dispatchEvent(r);
      }
      function O(o) {
        return o && (o.toString() === "[object ShadowRoot]" ? o : O(o.parentNode));
      }
      function x(o, n) {
        return o && Object.prototype.hasOwnProperty.call(o, n);
      }
      w(4170), w(3851), w(825), w(888), w(8598), w(1699), w(1761), w(5276), w(5086), w(1392), w(2062), w(8459), w(8940);
      var S = /^\s*(-|\+)?(\d+|(\d*(\.\d*)))([eE][+-]?\d+)?\s*$/, P = /^\s*(-|\+)?(\d+)\s*$/;
      function A() {
        var o = (/* @__PURE__ */ new Date()).getTime();
        return typeof performance < "u" && typeof performance.now == "function" && (o += performance.now()), "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function(n) {
          var r = (o + 16 * Math.random()) % 16 | 0;
          return o = Math.floor(o / 16), (n === "x" ? r : 3 & r | 8).toString(16);
        });
      }
      function R(o) {
        return o && p(o) === "object" && !Array.isArray(o);
      }
      function L(o) {
        for (var n = arguments.length, r = new Array(n > 1 ? n - 1 : 0), s = 1; s < n; s++) r[s - 1] = arguments[s];
        if (!r.length) return o;
        var t = r.shift();
        if (R(o) && R(t)) for (var e in t) R(t[e]) ? (o[e] || Object.assign(o, a({}, e, {})), L(o[e], t[e])) : Object.assign(o, a({}, e, t[e]));
        return L.apply(void 0, [o].concat(r));
      }
      function D(o, n) {
        (n == null || n > o.length) && (n = o.length);
        for (var r = 0, s = new Array(n); r < n; r++) s[r] = o[r];
        return s;
      }
      function N(o) {
        return N = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, N(o);
      }
      function V(o, n) {
        for (var r = 0; r < n.length; r++) {
          var s = n[r];
          s.enumerable = s.enumerable || !1, s.configurable = !0, "value" in s && (s.writable = !0), Object.defineProperty(o, M(s.key), s);
        }
      }
      function M(o) {
        var n = function(r, s) {
          if (N(r) != "object" || !r) return r;
          var t = r[Symbol.toPrimitive];
          if (t !== void 0) {
            var e = t.call(r, "string");
            if (N(e) != "object") return e;
            throw new TypeError("@@toPrimitive must return a primitive value.");
          }
          return String(r);
        }(o);
        return N(n) == "symbol" ? n : n + "";
      }
      var F = function() {
        return o = function r(s, t) {
          var e, i;
          (function(c, h) {
            if (!(c instanceof h)) throw new TypeError("Cannot call a class as a function");
          })(this, r), this.defaults = t, this.jsoneditor = s.jsoneditor, this.theme = this.jsoneditor.theme, this.template_engine = this.jsoneditor.template, this.iconlib = this.jsoneditor.iconlib, this.translate = this.jsoneditor.translate || this.defaults.translate, this.translateProperty = this.jsoneditor.translateProperty || this.defaults.translateProperty, this.original_schema = s.schema, this.schema = this.jsoneditor.expandSchema(this.original_schema), this.active = !0, this.isUiOnly = !1, this.options = v({}, this.options || {}, this.schema.options || {}, s.schema.options || {}, s), this.enforceConstEnabled = (e = this.options.enforce_const) !== null && e !== void 0 ? e : this.jsoneditor.options.enforce_const, this.formname = this.jsoneditor.options.form_name_root || "root", s.path || this.schema.id || (this.schema.id = this.formname), this.path = s.path || this.formname, this.formname = s.formname || this.path.replace(/\.([^.]+)/g, "[$1]"), this.parent = s.parent, this.key = this.parent !== void 0 ? this.path.split(".").slice(this.parent.path.split(".").length).join(".") : this.path, this.link_watchers = [], this.watchLoop = !1, this.optInWidget = (i = this.options.opt_in_widget) !== null && i !== void 0 ? i : this.jsoneditor.options.opt_in_widget, s.container && this.setContainer(s.container), this.registerDependencies();
        }, n = [{ key: "onChildEditorChange", value: function(r, s) {
          this.onChange(!0, !1, s);
        } }, { key: "notify", value: function() {
          this.path && this.jsoneditor.notifyWatchers(this.path);
        } }, { key: "change", value: function(r) {
          this.parent ? this.parent.onChildEditorChange(this, r) : this.jsoneditor && this.jsoneditor.onChange(r);
        } }, { key: "onChange", value: function(r, s, t) {
          this.notify(), s || this.watch_listener && this.watch_listener(), r && this.change(t);
        } }, { key: "register", value: function() {
          if (this.jsoneditor.registerEditor(this), this.input && !this.label) {
            var r = this.getTitle() || this.formname;
            this.input.setAttribute("aria-label", r);
          }
          this.onChange();
        } }, { key: "unregister", value: function() {
          this.jsoneditor && this.jsoneditor.unregisterEditor(this);
        } }, { key: "getNumColumns", value: function() {
          return 12;
        } }, { key: "isActive", value: function() {
          return this.active;
        } }, { key: "activate", value: function() {
          this.active = !0, this.optInCheckbox.checked = !0, this.enable(), this.change();
        } }, { key: "deactivate", value: function() {
          this.isRequired() || (this.active = !1, this.optInCheckbox.checked = !1, this.disable(), this.change());
        } }, { key: "registerDependencies", value: function() {
          var r = this;
          this.dependenciesFulfilled = !0;
          var s = this.options.dependencies;
          s && Object.keys(s).forEach(function(t) {
            var e;
            t.startsWith(r.jsoneditor.root.path) ? e = t : ((e = r.path.split("."))[e.length - 1] = t, e = e.join(".")), r.jsoneditor.watch(e, function() {
              r.evaluateDependencies();
            });
          });
        } }, { key: "evaluateDependencies", value: function() {
          var r = this, s = this.container || this.control;
          if (s && this.jsoneditor !== null) {
            var t = this.options.dependencies;
            if (t) {
              var e = this.dependenciesFulfilled;
              this.dependenciesFulfilled = !0, Object.keys(t).forEach(function(c) {
                var h;
                c.startsWith(r.jsoneditor.root.path) ? h = c : ((h = r.path.split("."))[h.length - 1] = c, h = h.join("."));
                var b = t[c];
                r.checkDependency(h, b);
              }), this.dependenciesFulfilled !== e && this.notify();
              var i = this.dependenciesFulfilled ? "block" : "none";
              this.options.hidden && (i = "none"), s.tagName === "TD" ? Object.keys(s.childNodes).forEach(function(c) {
                return s.childNodes[c].style.display = i;
              }) : s.style.display = i;
            }
          }
        } }, { key: "checkDependency", value: function(r, s) {
          var t = this;
          if (this.path !== r && this.jsoneditor !== null) {
            var e = this.jsoneditor.getEditor(r), i = e ? e.getValue() : void 0;
            e && e.dependenciesFulfilled && i ? Array.isArray(s) ? this.dependenciesFulfilled = s.some(function(c) {
              if (JSON.stringify(i) === JSON.stringify(c)) return !0;
            }) : N(s) === "object" ? N(i) !== "object" ? this.dependenciesFulfilled = s === i : Object.keys(s).some(function(c) {
              return !!x(s, c) && (x(i, c) && s[c] === i[c] ? void 0 : (t.dependenciesFulfilled = !1, !0));
            }) : typeof s == "string" || typeof s == "number" ? this.dependenciesFulfilled = this.dependenciesFulfilled && i === s : typeof s == "boolean" && (this.dependenciesFulfilled = s ? this.dependenciesFulfilled && (i || i.length > 0) : this.dependenciesFulfilled && (!i || i.length === 0)) : this.dependenciesFulfilled = !1;
          }
        } }, { key: "setContainer", value: function(r) {
          this.container = r, this.setContainerAttributes(), this.schema.id && this.container.setAttribute("data-schemaid", this.schema.id), this.schema.type && typeof this.schema.type == "string" && this.container.setAttribute("data-schematype", this.schema.type), this.container.setAttribute("data-schemapath", this.path);
        } }, { key: "setOptInCheckbox", value: function() {
          var r, s = this;
          r = this.optInWidget === "switch" ? this.theme.getOptInSwitch(this.formname) : this.theme.getOptInCheckbox(this.formname), this.optInCheckbox = r.checkbox, this.optInContainer = r.container, this.optInCheckbox.addEventListener("click", function() {
            s.isActive() ? s.deactivate() : s.activate();
          });
          var t = this.jsoneditor.options.show_opt_in, e = this.parent.options.show_opt_in !== void 0, i = e && this.parent.options.show_opt_in === !0, c = e && this.parent.options.show_opt_in === !1;
          (i || !c && t || !e && t) && this.parent && this.parent.schema.type === "object" && !this.isRequired() && this.header && (this.header.insertBefore(this.optInContainer, this.header.firstChild), this.optInAppended = !0);
        } }, { key: "preBuild", value: function() {
        } }, { key: "build", value: function() {
        } }, { key: "postBuild", value: function() {
          this.setupWatchListeners(), this.addLinks(), this.register(), this.setValue(this.getDefault(), !0), this.updateHeaderText(), this.onWatchedFieldChange(), this.options.titleHidden && (this.theme.visuallyHidden(this.label), this.theme.visuallyHidden(this.header)), this.enforceConstEnabled && this.schema.const && this.disable();
        } }, { key: "setupWatchListeners", value: function() {
          var r = this;
          if (this.watched = {}, this.schema.vars && (this.schema.watch = this.schema.vars), this.watched_values = {}, this.watch_listener = function() {
            r.refreshWatchedFieldValues() && r.onWatchedFieldChange();
          }, x(this.schema, "watch")) {
            var s, t, e, i, c, h = this.container.getAttribute("data-schemapath");
            Object.keys(this.schema.watch).forEach(function(b) {
              if (s = r.schema.watch[b], Array.isArray(s)) {
                if (s.length < 2) return;
                t = [s[0]].concat(s[1].split("."));
              } else t = s.split("."), r.theme.closest(r.container, '[data-schemaid="'.concat(t[0], '"]')) || t.unshift("#");
              if ((e = t.shift()) === "#" && (e = r.jsoneditor.schema.id || r.jsoneditor.root.formname), !(i = r.theme.closest(r.container, '[data-schemaid="'.concat(e, '"]')))) throw new Error("Could not find ancestor node with id ".concat(e));
              c = "".concat(i.getAttribute("data-schemapath"), ".").concat(t.join(".")), h.startsWith(c) && (r.watchLoop = !0), r.jsoneditor.watch(c, r.watch_listener), r.watched[b] = c;
            });
          }
          this.schema.headerTemplate && (this.header_template = this.jsoneditor.compileTemplate(this.schema.headerTemplate, this.template_engine));
        } }, { key: "addLinks", value: function() {
          if (!this.no_link_holder && (this.link_holder = this.theme.getLinksHolder(), this.description !== void 0 ? this.description.parentNode.insertBefore(this.link_holder, this.description) : this.container.appendChild(this.link_holder), this.schema.links)) for (var r = 0; r < this.schema.links.length; r++) this.addLink(this.getLink(this.schema.links[r]));
        } }, { key: "onMove", value: function() {
        } }, { key: "getButton", value: function(r, s, t) {
          var e = arguments.length > 3 && arguments[3] !== void 0 ? arguments[3] : [], i = "json-editor-btn-".concat(s);
          s = this.iconlib ? this.iconlib.getIcon(s) : null, r = this.translate(r, e), t = this.translate(t, e), !s && t && (r = t, t = null);
          var c = this.theme.getButton(r, s, t);
          return c.classList.add(i), c;
        } }, { key: "setButtonText", value: function(r, s, t, e) {
          var i = arguments.length > 4 && arguments[4] !== void 0 ? arguments[4] : [];
          return t = this.iconlib ? this.iconlib.getIcon(t) : null, s = this.translate(s, i), e = this.translate(e, i), !t && e && (s = e, e = null), this.theme.setButtonText(r, s, t, e);
        } }, { key: "addLink", value: function(r) {
          this.link_holder && this.link_holder.appendChild(r);
        } }, { key: "getLink", value: function(r) {
          var s, t, e = (r.mediaType || "application/javascript").split("/")[0], i = this.jsoneditor.compileTemplate(r.href, this.template_engine), c = this.jsoneditor.compileTemplate(r.rel ? r.rel : r.href, this.template_engine), h = null;
          if (r.download && (h = r.download), h && h !== !0 && (h = this.jsoneditor.compileTemplate(h, this.template_engine)), e === "image") {
            s = this.theme.getBlockLinkHolder(), (t = document.createElement("a")).setAttribute("target", "_blank");
            var b = document.createElement("img");
            this.theme.createImageLink(s, t, b), this.link_watchers.push(function(E) {
              var I = i(E), $ = c(E);
              t.setAttribute("href", I), t.setAttribute("title", $ || I), b.setAttribute("src", I);
            });
          } else if (["audio", "video"].includes(e)) {
            s = this.theme.getBlockLinkHolder(), (t = this.theme.getBlockLink()).setAttribute("target", "_blank");
            var k = document.createElement(e);
            k.setAttribute("controls", "controls"), this.theme.createMediaLink(s, t, k), this.link_watchers.push(function(E) {
              var I = i(E), $ = c(E);
              t.setAttribute("href", I), t.textContent = $ || I, k.setAttribute("src", I);
            });
          } else t = s = this.theme.getBlockLink(), s.setAttribute("target", "_blank"), s.textContent = r.rel, s.style.display = "none", this.link_watchers.push(function(E) {
            var I = i(E), $ = c(E);
            I && (s.style.display = ""), s.setAttribute("href", I), s.textContent = $ || I;
          });
          return h && t && (h === !0 ? t.setAttribute("download", "") : this.link_watchers.push(function(E) {
            t.setAttribute("download", h(E));
          })), r.class && r.class.split(" ").forEach(function(E) {
            t.classList.add(E);
          }), s;
        } }, { key: "refreshWatchedFieldValues", value: function() {
          var r = this;
          if (this.watched_values) {
            var s = {}, t = !1;
            return this.watched && Object.keys(this.watched).forEach(function(e) {
              var i = r.jsoneditor.getEditor(r.watched[e]), c = i ? i.getValue() : null;
              r.watched_values[e] !== c && (t = !0), s[e] = c;
            }), s.self = this.getValue(), this.watched_values.self !== s.self && (t = !0), this.watched_values = s, t;
          }
        } }, { key: "getWatchedFieldValues", value: function() {
          return this.watched_values;
        } }, { key: "updateHeaderText", value: function() {
          if (this.header) {
            var r = this.getHeaderText();
            if (this.header.children.length) {
              for (var s = 0; s < this.header.childNodes.length; s++) if (this.header.childNodes[s].nodeType === 3) {
                this.header.childNodes[s].nodeValue = this.cleanText(r);
                break;
              }
            } else window.DOMPurify ? this.header.innerHTML = window.DOMPurify.sanitize(r) : this.header.textContent = this.cleanText(r);
          }
        } }, { key: "getHeaderText", value: function(r) {
          return this.header_text ? this.header_text : r ? this.translateProperty(this.schema.title) : this.getTitle();
        } }, { key: "getPathDepth", value: function() {
          return this.path.split(".").length;
        } }, { key: "cleanText", value: function(r) {
          var s = document.createElement("div");
          return s.innerHTML = r, s.textContent || s.innerText;
        } }, { key: "onWatchedFieldChange", value: function() {
          var r, s = this;
          if (this.header_template) {
            r = v(this.getWatchedFieldValues(), { key: this.key, i: this.key, i0: 1 * this.key, i1: 1 * this.key + 1, title: this.getTitle() }), this.editors && Object.keys(this.editors).length && (r.properties = {}, Object.keys(this.editors).forEach(function(i) {
              var c = s.editors[i];
              if (c.schema && c.schema.enum && c.schema.options && c.schema.options.enum_titles) {
                var h = c.schema.enum.indexOf(c.value), b = c.options.enum_titles[h];
                r.properties[i] = { enumTitle: b };
              }
            }));
            var t = this.header_template(r);
            t !== this.header_text && (this.header_text = t, this.updateHeaderText(), this.notify());
          }
          if (this.link_watchers.length) {
            r = this.getWatchedFieldValues();
            for (var e = 0; e < this.link_watchers.length; e++) this.link_watchers[e](r);
          }
        } }, { key: "setValue", value: function(r) {
          r = this.applyConstFilter(r), this.value = r;
        } }, { key: "applyConstFilter", value: function(r) {
          return this.enforceConstEnabled && this.schema.const !== void 0 && (r = this.schema.const), r;
        } }, { key: "getValue", value: function() {
          if (this.dependenciesFulfilled) return this.value;
        } }, { key: "refreshValue", value: function() {
        } }, { key: "getChildEditors", value: function() {
          return !1;
        } }, { key: "destroy", value: function() {
          var r = this;
          this.unregister(this), this.watched && Object.values(this.watched).forEach(function(s) {
            return r.jsoneditor.unwatch(s, r.watch_listener);
          }), this.watched = null, this.watched_values = null, this.watch_listener = null, this.header_text = null, this.header_template = null, this.value = null, this.container && this.container.parentNode && this.container.parentNode.removeChild(this.container), this.container = null, this.jsoneditor = null, this.schema = null, this.path = null, this.key = null, this.parent = null;
        } }, { key: "isDefaultRequired", value: function() {
          return this.isRequired() || !!this.jsoneditor.options.use_default_values;
        } }, { key: "getDefault", value: function() {
          if (this.enforceConstEnabled && this.schema.const) return this.schema.const;
          if (this.schema.default !== void 0) return this.schema.default;
          if (this.schema.enum !== void 0) return this.schema.enum[0];
          var r = this.schema.type || this.schema.oneOf;
          if (r && Array.isArray(r) && (r = r[0]), r && N(r) === "object" && (r = r.type), r && Array.isArray(r) && (r = r[0]), typeof r == "string") {
            if (r === "number") return this.isDefaultRequired() ? 0 : void 0;
            if (r === "boolean") return !this.isDefaultRequired() && void 0;
            if (r === "integer") return this.isDefaultRequired() ? 0 : void 0;
            if (r === "string") return this.isDefaultRequired() ? "" : void 0;
            if (r === "null") return null;
            if (r === "object") return {};
            if (r === "array") return [];
          }
        } }, { key: "getTitle", value: function() {
          return this.translateProperty(this.schema.title || this.key || this.formname);
        } }, { key: "enable", value: function() {
          this.disabled = !1;
        } }, { key: "disable", value: function() {
          this.disabled = !0;
        } }, { key: "isEnabled", value: function() {
          return !this.disabled;
        } }, { key: "isRequired", value: function() {
          return typeof this.schema.required == "boolean" ? this.schema.required : this.parent && this.parent.schema && Array.isArray(this.parent.schema.required) ? this.parent.schema.required.includes(this.key) : !!this.jsoneditor.options.required_by_default;
        } }, { key: "getDisplayText", value: function(r) {
          var s = [], t = {};
          r.forEach(function(i) {
            i.title && (t[i.title] = t[i.title] || 0, t[i.title]++), i.description && (t[i.description] = t[i.description] || 0, t[i.description]++), i.format && (t[i.format] = t[i.format] || 0, t[i.format]++), i.type && (t[i.type] = t[i.type] || 0, t[i.type]++);
          }), r.forEach(function(i) {
            var c;
            c = typeof i == "string" ? i : i.title && t[i.title] <= 1 ? i.title : i.format && t[i.format] <= 1 ? i.format : i.type && t[i.type] <= 1 ? i.type : i.description && t[i.description] <= 1 ? i.description : i.title ? i.title : i.format ? i.format : i.type ? i.type : i.description ? i.description : JSON.stringify(i).length < 500 ? JSON.stringify(i) : "type", s.push(c);
          });
          var e = {};
          return s.forEach(function(i, c) {
            e[i] = e[i] || 0, e[i]++, t[i] > 1 && (s[c] = "".concat(i, " ").concat(e[i]));
          }), s;
        } }, { key: "getValidId", value: function(r) {
          return (r = r === void 0 ? "" : r.toString()).replace(/\s+/g, "-");
        } }, { key: "setInputAttributes", value: function(r, s) {
          if (this.schema.options && this.schema.options.inputAttributes) {
            var t = this.schema.options.inputAttributes, e = ["name", "type"].concat(r), i = s || this.input;
            Object.keys(t).forEach(function(c) {
              e.includes(c.toLowerCase()) || i.setAttribute(c, t[c]);
            });
          }
        } }, { key: "setContainerAttributes", value: function() {
          var r = this;
          if (this.schema.options && this.schema.options.containerAttributes) {
            var s = this.schema.options.containerAttributes, t = ["data-schemapath", "data-schematype", "data-schemaid"];
            Object.keys(s).forEach(function(e) {
              t.includes(e.toLowerCase()) || r.container.setAttribute(e, s[e]);
            });
          }
        } }, { key: "expandCallbacks", value: function(r, s) {
          var t = this, e = this.defaults.callbacks[r];
          return Object.entries(s).forEach(function(i) {
            var c, h, b = (h = 2, function(I) {
              if (Array.isArray(I)) return I;
            }(c = i) || function(I, $) {
              var J = I == null ? null : typeof Symbol < "u" && I[Symbol.iterator] || I["@@iterator"];
              if (J != null) {
                var X, dt, jt, xt, It = [], Vt = !0, $t = !1;
                try {
                  if (jt = (J = J.call(I)).next, $ === 0) {
                    if (Object(J) !== J) return;
                    Vt = !1;
                  } else for (; !(Vt = (X = jt.call(J)).done) && (It.push(X.value), It.length !== $); Vt = !0) ;
                } catch (vt) {
                  $t = !0, dt = vt;
                } finally {
                  try {
                    if (!Vt && J.return != null && (xt = J.return(), Object(xt) !== xt)) return;
                  } finally {
                    if ($t) throw dt;
                  }
                }
                return It;
              }
            }(c, h) || function(I, $) {
              if (I) {
                if (typeof I == "string") return D(I, $);
                var J = Object.prototype.toString.call(I).slice(8, -1);
                return J === "Object" && I.constructor && (J = I.constructor.name), J === "Map" || J === "Set" ? Array.from(I) : J === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(J) ? D(I, $) : void 0;
              }
            }(c, h) || function() {
              throw new TypeError(`Invalid attempt to destructure non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`);
            }()), k = b[0], E = b[1];
            E === Object(E) ? s[k] = t.expandCallbacks(r, E) : typeof E == "string" && N(e) === "object" && typeof e[E] == "function" && (s[k] = e[E].bind(null, t));
          }), s;
        } }, { key: "showValidationErrors", value: function(r) {
        } }], n && V(o.prototype, n), Object.defineProperty(o, "prototype", { writable: !1 }), o;
        var o, n;
      }();
      function U(o) {
        return U = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, U(o);
      }
      function q(o, n) {
        for (var r = 0; r < n.length; r++) {
          var s = n[r];
          s.enumerable = s.enumerable || !1, s.configurable = !0, "value" in s && (s.writable = !0), Object.defineProperty(o, Y(s.key), s);
        }
      }
      function Y(o) {
        var n = function(r, s) {
          if (U(r) != "object" || !r) return r;
          var t = r[Symbol.toPrimitive];
          if (t !== void 0) {
            var e = t.call(r, "string");
            if (U(e) != "object") return e;
            throw new TypeError("@@toPrimitive must return a primitive value.");
          }
          return String(r);
        }(o);
        return U(n) == "symbol" ? n : n + "";
      }
      function K(o, n, r) {
        return n = nt(n), function(s, t) {
          if (t && (U(t) === "object" || typeof t == "function")) return t;
          if (t !== void 0) throw new TypeError("Derived constructors may only return object or undefined");
          return function(e) {
            if (e === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
          }(s);
        }(o, tt() ? Reflect.construct(n, r || [], nt(o).constructor) : n.apply(o, r));
      }
      function tt() {
        try {
          var o = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {
          }));
        } catch {
        }
        return (tt = function() {
          return !!o;
        })();
      }
      function at() {
        return at = typeof Reflect < "u" && Reflect.get ? Reflect.get.bind() : function(o, n, r) {
          var s = function(e, i) {
            for (; !Object.prototype.hasOwnProperty.call(e, i) && (e = nt(e)) !== null; ) ;
            return e;
          }(o, n);
          if (s) {
            var t = Object.getOwnPropertyDescriptor(s, n);
            return t.get ? t.get.call(arguments.length < 3 ? o : r) : t.value;
          }
        }, at.apply(this, arguments);
      }
      function nt(o) {
        return nt = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(n) {
          return n.__proto__ || Object.getPrototypeOf(n);
        }, nt(o);
      }
      function rt(o, n) {
        return rt = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(r, s) {
          return r.__proto__ = s, r;
        }, rt(o, n);
      }
      var lt = function(o) {
        function n() {
          return function(t, e) {
            if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
          }(this, n), K(this, n, arguments);
        }
        return function(t, e) {
          if (typeof e != "function" && e !== null) throw new TypeError("Super expression must either be null or a function");
          t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && rt(t, e);
        }(n, o), r = n, (s = [{ key: "register", value: function() {
          at(nt(n.prototype), "register", this).call(this), this.input && this.jsoneditor.options.use_name_attributes && this.input.setAttribute("name", this.formname);
        } }, { key: "unregister", value: function() {
          at(nt(n.prototype), "unregister", this).call(this), this.input && (this.input.removeAttribute("name"), this.input.removeAttribute("aria-label"));
        } }, { key: "setValue", value: function(t, e, i) {
          if (t = this.applyConstFilter(t), (!this.template || i) && (this.shouldBeUnset() || t != null ? U(t) === "object" ? t = JSON.stringify(t) : this.shouldBeUnset() || typeof t == "string" || (t = "".concat(t)) : t = "", t !== this.serialized)) {
            var c = this.sanitize(t);
            if (this.input.value !== c) {
              if (this.setValueToInputField(c), this.format === "range") {
                var h = this.control.querySelector("output");
                h && (h.value = c);
              }
              var b = i || this.getValue() !== t;
              return this.refreshValue(), e ? this.is_dirty = !1 : this.jsoneditor.options.show_errors === "change" && (this.is_dirty = !0), this.adjust_height && this.adjust_height(this.input), b && this.onChange(!0, i), { changed: b, value: c };
            }
          }
        } }, { key: "setValueToInputField", value: function(t) {
          this.input.value = t === void 0 ? "" : t;
        } }, { key: "getNumColumns", value: function() {
          var t, e = Math.ceil(Math.max(this.getTitle().length, this.schema.maxLength || 0, this.schema.minLength || 0) / 5);
          return t = this.input_type === "textarea" ? 6 : ["text", "email"].includes(this.input_type) ? 4 : 2, Math.min(12, Math.max(e, t));
        } }, { key: "build", value: function() {
          var t, e = this;
          if (this.options.compact || (this.header = this.label = this.theme.getFormInputLabel(this.getTitle(), this.isRequired())), this.schema.description && (this.description = this.theme.getFormInputDescription(this.translateProperty(this.schema.description))), this.options.infoText && (this.infoButton = this.theme.getInfoButton(this.translateProperty(this.options.infoText))), this.format = this.schema.format, !this.format && this.schema.media && this.schema.media.type && (this.format = this.schema.media.type.replace(/(^(application|text)\/(x-)?(script\.)?)|(-source$)/g, "")), !this.format && this.options.default_format && (this.format = this.options.default_format), this.options.format && (this.format = this.options.format), this.format) if (this.format === "textarea") this.input_type = "textarea", this.input = this.theme.getTextareaInput();
          else if (this.format === "range") {
            this.input_type = "range";
            var i = this.schema.minimum || 0, c = this.schema.maximum || Math.max(100, i + 1), h = 1;
            this.schema.multipleOf && (i % this.schema.multipleOf && (i = Math.ceil(i / this.schema.multipleOf) * this.schema.multipleOf), c % this.schema.multipleOf && (c = Math.floor(c / this.schema.multipleOf) * this.schema.multipleOf), h = this.schema.multipleOf), this.input = this.theme.getRangeInput(i, c, h, this.description, this.formname), this.input.setAttribute("id", this.formname);
          } else this.input_type = "text", ["button", "checkbox", "color", "date", "datetime-local", "email", "file", "hidden", "image", "month", "number", "password", "radio", "reset", "search", "submit", "tel", "text", "time", "url", "week"].includes(this.format) && (this.input_type = this.format), this.input = this.theme.getFormInputField(this.input_type);
          else this.input_type = "text", this.input = this.theme.getFormInputField(this.input_type);
          this.schema.maxLength !== void 0 && this.input.setAttribute("maxlength", this.schema.maxLength), this.schema.pattern !== void 0 ? this.input.setAttribute("pattern", this.schema.pattern) : this.schema.minLength !== void 0 && this.input.setAttribute("pattern", ".{".concat(this.schema.minLength, ",}")), this.options.compact ? this.container.classList.add("compact") : this.options.input_width && (this.input.style.width = this.options.input_width), (this.schema.readOnly || this.schema.readonly || this.schema.template) && (this.disable(!0), this.input.setAttribute("readonly", "true")), this.setInputAttributes(["maxlength", "pattern", "readonly", "min", "max", "step"]), this.input.addEventListener("change", function($) {
            if ($.preventDefault(), $.stopPropagation(), e.schema.template) $.currentTarget.value = e.value;
            else {
              var J = $.currentTarget.value, X = e.sanitize(J);
              J !== X && ($.currentTarget.value = X), e.is_dirty = !0, e.refreshValue(), e.onChange(!0);
            }
          }), this.options.input_height && (this.input.style.height = this.options.input_height), this.options.expand_height && (this.adjust_height = function($) {
            if ($) {
              var J, X = $.offsetHeight;
              if ($.offsetHeight < $.scrollHeight) for (J = 0; $.offsetHeight < $.scrollHeight + 3 && !(J > 100); ) J++, X++, $.style.height = "".concat(X, "px");
              else {
                for (J = 0; $.offsetHeight >= $.scrollHeight + 3 && !(J > 100); ) J++, X--, $.style.height = "".concat(X, "px");
                $.style.height = "".concat(X + 1, "px");
              }
            }
          }, this.input.addEventListener("keyup", function($) {
            e.adjust_height($.currentTarget);
          }), this.input.addEventListener("change", function($) {
            e.adjust_height($.currentTarget);
          }), this.adjust_height());
          var b = (t = this.options.prompt_paste_max_length_reached) !== null && t !== void 0 ? t : this.jsoneditor.options.prompt_paste_max_length_reached, k = this.schema.maxLength !== void 0;
          b && k && this.input.addEventListener("paste", function($) {
            ($.clipboardData || window.clipboardData).getData("text").length + e.input.value.length > e.schema.maxLength && alert(e.translate("paste_max_length_reached", [e.schema.maxLength]));
          }), this.format && this.input.setAttribute("data-schemaformat", this.format);
          var E = this.input;
          if (this.format === "range" && (E = this.theme.getRangeControl(this.input, this.theme.getRangeOutput(this.input, this.schema.default || Math.max(this.schema.minimum || 0, 0)))), this.control = this.theme.getFormControl(this.label, E, this.description, this.infoButton, this.formname), this.container.appendChild(this.control), window.requestAnimationFrame(function() {
            e.input.parentNode && e.afterInputReady(), e.adjust_height && e.adjust_height(e.input), e.format === "range" && (e.control.querySelector("output").value = e.input.value);
          }), this.schema.template) {
            var I = this.expandCallbacks("template", { template: this.schema.template });
            typeof I.template == "function" ? this.template = I.template : this.template = this.jsoneditor.compileTemplate(this.schema.template, this.template_engine), this.refreshValue();
          } else this.refreshValue();
        } }, { key: "setupCleave", value: function(t) {
          var e = this.expandCallbacks("cleave", v({}, this.defaults.options.cleave || {}, this.options.cleave || {}));
          U(e) === "object" && Object.keys(e).length > 0 && (this.cleave_instance = new window.Cleave(t, e));
        } }, { key: "setupImask", value: function(t) {
          var e = this.expandCallbacks("imask", v({}, this.defaults.options.imask || {}, this.options.imask || {}));
          U(e) === "object" && Object.keys(e).length > 0 && (this.imask_instance = window.IMask(t, this.ajustIMaskOptions(e)));
        } }, { key: "ajustIMaskOptions", value: function(t) {
          var e = this;
          return Object.keys(t).forEach(function(i) {
            if (t[i] === Object(t[i])) t[i] = e.ajustIMaskOptions(t[i]);
            else if (i === "mask") if (t[i].substr(0, 6) === "regex:") {
              var c = t[i].match(/^regex:\/(.*)\/([gimsuy]*)$/);
              if (c !== null) try {
                t[i] = new RegExp(c[1], c[2]);
              } catch {
              }
            } else t[i] = e.getGlobalPropertyFromString(t[i]);
          }), t;
        } }, { key: "getGlobalPropertyFromString", value: function(t) {
          if (t.includes(".")) {
            var e = t.split("."), i = e[0], c = e[1];
            if (window[i] !== void 0 && window[i][c] !== void 0) return window[i][c];
          } else if (window[t] !== void 0) return window[t];
          return t;
        } }, { key: "shouldBeUnset", value: function() {
          return !this.jsoneditor.options.use_default_values && !this.is_dirty;
        } }, { key: "getValue", value: function() {
          var t = !(!this.input || !this.input.value);
          if (!this.shouldBeUnset() || t) return this.imask_instance && this.dependenciesFulfilled && this.options.imask.returnUnmasked ? this.imask_instance.unmaskedValue : at(nt(n.prototype), "getValue", this).call(this);
        } }, { key: "enable", value: function() {
          this.always_disabled || (this.input.disabled = !1, at(nt(n.prototype), "enable", this).call(this));
        } }, { key: "disable", value: function(t) {
          t && (this.always_disabled = !0), this.input.disabled = !0, at(nt(n.prototype), "disable", this).call(this);
        } }, { key: "afterInputReady", value: function() {
          this.theme.afterInputReady(this.input), window.Cleave && !this.cleave_instance ? this.setupCleave(this.input) : window.IMask && !this.imask_instance && this.setupImask(this.input);
        } }, { key: "refreshValue", value: function() {
          this.input && (this.value = this.input.value, typeof this.value == "string" || this.shouldBeUnset() || (this.value = ""), this.serialized = this.value);
        } }, { key: "destroy", value: function() {
          this.cleave_instance && this.cleave_instance.destroy(), this.imask_instance && this.imask_instance.destroy(), this.template = null, this.input && this.input.parentNode && this.input.parentNode.removeChild(this.input), this.label && this.label.parentNode && this.label.parentNode.removeChild(this.label), this.description && this.description.parentNode && this.description.parentNode.removeChild(this.description), at(nt(n.prototype), "destroy", this).call(this);
        } }, { key: "sanitize", value: function(t) {
          return t;
        } }, { key: "onWatchedFieldChange", value: function() {
          var t;
          this.template && (t = this.getWatchedFieldValues(), this.setValue(this.template(t), !1, !0)), at(nt(n.prototype), "onWatchedFieldChange", this).call(this);
        } }, { key: "showValidationErrors", value: function(t) {
          var e = this;
          if (this.jsoneditor.options.show_errors !== "always") {
            if (!this.is_dirty && this.previous_error_setting === this.jsoneditor.options.show_errors) return;
          }
          this.previous_error_setting = this.jsoneditor.options.show_errors;
          var i = t.reduce(function(c, h) {
            return h.path === e.path && c.push(h.message), c;
          }, []);
          i.length ? this.theme.addInputError(this.input, "".concat(i.join(". "), ".")) : this.theme.removeInputError(this.input);
        } }]) && q(r.prototype, s), Object.defineProperty(r, "prototype", { writable: !1 }), r;
        var r, s;
      }(F);
      function bt(o) {
        return bt = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, bt(o);
      }
      function Ct(o, n) {
        for (var r = 0; r < n.length; r++) {
          var s = n[r];
          s.enumerable = s.enumerable || !1, s.configurable = !0, "value" in s && (s.writable = !0), Object.defineProperty(o, St(s.key), s);
        }
      }
      function St(o) {
        var n = function(r, s) {
          if (bt(r) != "object" || !r) return r;
          var t = r[Symbol.toPrimitive];
          if (t !== void 0) {
            var e = t.call(r, "string");
            if (bt(e) != "object") return e;
            throw new TypeError("@@toPrimitive must return a primitive value.");
          }
          return String(r);
        }(o);
        return bt(n) == "symbol" ? n : n + "";
      }
      function Pt(o, n, r) {
        return n = Et(n), function(s, t) {
          if (t && (bt(t) === "object" || typeof t == "function")) return t;
          if (t !== void 0) throw new TypeError("Derived constructors may only return object or undefined");
          return function(e) {
            if (e === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
          }(s);
        }(o, pt() ? Reflect.construct(n, r || [], Et(o).constructor) : n.apply(o, r));
      }
      function pt() {
        try {
          var o = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {
          }));
        } catch {
        }
        return (pt = function() {
          return !!o;
        })();
      }
      function Tt() {
        return Tt = typeof Reflect < "u" && Reflect.get ? Reflect.get.bind() : function(o, n, r) {
          var s = function(e, i) {
            for (; !Object.prototype.hasOwnProperty.call(e, i) && (e = Et(e)) !== null; ) ;
            return e;
          }(o, n);
          if (s) {
            var t = Object.getOwnPropertyDescriptor(s, n);
            return t.get ? t.get.call(arguments.length < 3 ? o : r) : t.value;
          }
        }, Tt.apply(this, arguments);
      }
      function Et(o) {
        return Et = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(n) {
          return n.__proto__ || Object.getPrototypeOf(n);
        }, Et(o);
      }
      function Gt(o, n) {
        return Gt = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(r, s) {
          return r.__proto__ = s, r;
        }, Gt(o, n);
      }
      var Qt = function(o) {
        function n() {
          return function(t, e) {
            if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
          }(this, n), Pt(this, n, arguments);
        }
        return function(t, e) {
          if (typeof e != "function" && e !== null) throw new TypeError("Super expression must either be null or a function");
          t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && Gt(t, e);
        }(n, o), r = n, (s = [{ key: "setValue", value: function(t, e, i) {
          t = this.applyConstFilter(t);
          var c = Tt(Et(n.prototype), "setValue", this).call(this, t, e, i);
          c !== void 0 && c.changed && this.ace_editor_instance && (this.ace_editor_instance.setValue(c.value), this.ace_editor_instance.session.getSelection().clearSelection(), this.ace_editor_instance.resize());
        } }, { key: "build", value: function() {
          this.options.format = "textarea", Tt(Et(n.prototype), "build", this).call(this), this.input_type = this.schema.format, this.input.setAttribute("data-schemaformat", this.input_type);
        } }, { key: "afterInputReady", value: function() {
          var t, e = this;
          if (window.ace) {
            var i = this.input_type;
            i !== "cpp" && i !== "c++" && i !== "c" || (i = "c_cpp"), t = this.expandCallbacks("ace", v({}, { selectionStyle: "text", minLines: 30, maxLines: 30 }, this.defaults.options.ace || {}, this.options.ace || {}, { mode: "ace/mode/".concat(i) })), this.ace_container = document.createElement("div"), this.ace_container.style.width = "100%", this.ace_container.style.position = "relative", this.input.parentNode.insertBefore(this.ace_container, this.input), this.input.style.display = "none", this.ace_editor_instance = window.ace.edit(this.ace_container, t), this.ace_editor_instance.setValue(this.getValue()), this.ace_editor_instance.session.getSelection().clearSelection(), this.ace_editor_instance.resize(), (this.schema.readOnly || this.schema.readonly || this.schema.template) && this.ace_editor_instance.setReadOnly(!0), this.ace_editor_instance.on("change", function() {
              e.input.value = e.ace_editor_instance.getValue(), e.refreshValue(), e.is_dirty = !0, e.onChange(!0);
            }), this.theme.afterInputReady(this.input);
          } else Tt(Et(n.prototype), "afterInputReady", this).call(this);
        } }, { key: "getNumColumns", value: function() {
          return 6;
        } }, { key: "enable", value: function() {
          !this.always_disabled && this.ace_editor_instance && this.ace_editor_instance.setReadOnly(!1), Tt(Et(n.prototype), "enable", this).call(this);
        } }, { key: "disable", value: function(t) {
          this.ace_editor_instance && this.ace_editor_instance.setReadOnly(!0), Tt(Et(n.prototype), "disable", this).call(this, t);
        } }, { key: "destroy", value: function() {
          this.ace_editor_instance && (this.ace_editor_instance.destroy(), this.ace_editor_instance = null), Tt(Et(n.prototype), "destroy", this).call(this);
        } }]) && Ct(r.prototype, s), Object.defineProperty(r, "prototype", { writable: !1 }), r;
        var r, s;
      }(lt);
      function Yt(o) {
        return Yt = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, Yt(o);
      }
      function Mt(o, n) {
        for (var r = 0; r < n.length; r++) {
          var s = n[r];
          s.enumerable = s.enumerable || !1, s.configurable = !0, "value" in s && (s.writable = !0), Object.defineProperty(o, Lt(s.key), s);
        }
      }
      function Lt(o) {
        var n = function(r, s) {
          if (Yt(r) != "object" || !r) return r;
          var t = r[Symbol.toPrimitive];
          if (t !== void 0) {
            var e = t.call(r, "string");
            if (Yt(e) != "object") return e;
            throw new TypeError("@@toPrimitive must return a primitive value.");
          }
          return String(r);
        }(o);
        return Yt(n) == "symbol" ? n : n + "";
      }
      function Wt(o, n, r) {
        return n = G(n), function(s, t) {
          if (t && (Yt(t) === "object" || typeof t == "function")) return t;
          if (t !== void 0) throw new TypeError("Derived constructors may only return object or undefined");
          return function(e) {
            if (e === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
          }(s);
        }(o, T() ? Reflect.construct(n, r || [], G(o).constructor) : n.apply(o, r));
      }
      function T() {
        try {
          var o = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {
          }));
        } catch {
        }
        return (T = function() {
          return !!o;
        })();
      }
      function B() {
        return B = typeof Reflect < "u" && Reflect.get ? Reflect.get.bind() : function(o, n, r) {
          var s = function(e, i) {
            for (; !Object.prototype.hasOwnProperty.call(e, i) && (e = G(e)) !== null; ) ;
            return e;
          }(o, n);
          if (s) {
            var t = Object.getOwnPropertyDescriptor(s, n);
            return t.get ? t.get.call(arguments.length < 3 ? o : r) : t.value;
          }
        }, B.apply(this, arguments);
      }
      function G(o) {
        return G = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(n) {
          return n.__proto__ || Object.getPrototypeOf(n);
        }, G(o);
      }
      function Z(o, n) {
        return Z = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(r, s) {
          return r.__proto__ = s, r;
        }, Z(o, n);
      }
      w(2008), w(4554);
      var et = function(o) {
        function n() {
          return function(t, e) {
            if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
          }(this, n), Wt(this, n, arguments);
        }
        return function(t, e) {
          if (typeof e != "function" && e !== null) throw new TypeError("Super expression must either be null or a function");
          t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && Z(t, e);
        }(n, o), r = n, s = [{ key: "askConfirmation", value: function() {
          return this.jsoneditor.options.prompt_before_delete !== !0 || window.confirm(this.translate("button_delete_node_warning")) !== !1;
        } }, { key: "register", value: function() {
          B(G(n.prototype), "register", this).call(this), this.rows && this.rows.forEach(function(t) {
            return t.register();
          });
        } }, { key: "unregister", value: function() {
          B(G(n.prototype), "unregister", this).call(this), this.rows && this.rows.forEach(function(t) {
            return t.unregister();
          });
        } }, { key: "getNumColumns", value: function() {
          var t = this.getItemInfo(0);
          return this.tabs_holder && this.schema.format !== "tabs-top" ? Math.max(Math.min(12, t.width + 2), 4) : t.width;
        } }, { key: "enable", value: function() {
          var t = this;
          this.always_disabled || (this.setAvailability(this, !1), this.rows && this.rows.forEach(function(e) {
            e.enable(), t.setAvailability(e, !1);
          }), B(G(n.prototype), "enable", this).call(this));
        } }, { key: "disable", value: function(t) {
          var e = this;
          t && (this.always_disabled = !0), this.setAvailability(this, !0), this.rows && this.rows.forEach(function(i) {
            i.disable(t), e.setAvailability(i, !0);
          }), B(G(n.prototype), "disable", this).call(this);
        } }, { key: "setAvailability", value: function(t, e) {
          t.add_row_button && (t.add_row_button.disabled = e), t.remove_all_rows_button && (t.remove_all_rows_button.disabled = e), t.delete_last_row_button && (t.delete_last_row_button.disabled = e), t.copy_button && (t.copy_button.disabled = e), t.delete_button && (t.delete_button.disabled = e), t.moveup_button && (t.moveup_button.disabled = e), t.movedown_button && (t.movedown_button.disabled = e);
        } }, { key: "preBuild", value: function() {
          B(G(n.prototype), "preBuild", this).call(this), this.rows = [], this.row_cache = [], this.hide_delete_buttons = this.options.disable_array_delete || this.jsoneditor.options.disable_array_delete, this.hide_delete_all_rows_buttons = this.hide_delete_buttons || this.options.disable_array_delete_all_rows || this.jsoneditor.options.disable_array_delete_all_rows, this.hide_delete_last_row_buttons = this.hide_delete_buttons || this.options.disable_array_delete_last_row || this.jsoneditor.options.disable_array_delete_last_row, this.hide_move_buttons = this.options.disable_array_reorder || this.jsoneditor.options.disable_array_reorder, this.hide_add_button = this.options.disable_array_add || this.jsoneditor.options.disable_array_add, this.show_copy_button = this.options.enable_array_copy || this.jsoneditor.options.enable_array_copy, this.array_controls_top = this.options.array_controls_top || this.jsoneditor.options.array_controls_top;
        } }, { key: "build", value: function() {
          this.options.compact ? (this.title = this.theme.getHeader("", this.getPathDepth()), this.container.appendChild(this.title), this.panel = this.theme.getIndentedPanel(), this.container.appendChild(this.panel), this.title_controls = this.theme.getHeaderButtonHolder(), this.title.appendChild(this.title_controls), this.controls = this.theme.getHeaderButtonHolder(), this.title.appendChild(this.controls), this.row_holder = document.createElement("div"), this.panel.appendChild(this.row_holder)) : (this.header = document.createElement("span"), this.header.textContent = this.getTitle(), this.title = this.theme.getHeader(this.header, this.getPathDepth()), this.container.appendChild(this.title), this.options.infoText && (this.infoButton = this.theme.getInfoButton(this.translateProperty(this.options.infoText)), this.container.appendChild(this.infoButton)), this.title_controls = this.theme.getHeaderButtonHolder(), this.title.appendChild(this.title_controls), this.schema.description && (this.description = this.theme.getDescription(this.translateProperty(this.schema.description)), this.container.appendChild(this.description)), this.error_holder = document.createElement("div"), this.container.appendChild(this.error_holder), this.schema.format === "tabs-top" ? (this.controls = this.theme.getHeaderButtonHolder(), this.title.appendChild(this.controls), this.tabs_holder = this.theme.getTopTabHolder(this.getValidId(this.getItemTitle())), this.container.appendChild(this.tabs_holder), this.row_holder = this.theme.getTopTabContentHolder(this.tabs_holder), this.active_tab = null) : this.schema.format === "tabs" ? (this.controls = this.theme.getHeaderButtonHolder(), this.title.appendChild(this.controls), this.tabs_holder = this.theme.getTabHolder(this.getValidId(this.getItemTitle())), this.container.appendChild(this.tabs_holder), this.row_holder = this.theme.getTabContentHolder(this.tabs_holder), this.active_tab = null) : (this.panel = this.theme.getIndentedPanel(), this.container.appendChild(this.panel), this.row_holder = document.createElement("div"), this.panel.appendChild(this.row_holder), this.controls = this.theme.getButtonHolder(), this.array_controls_top ? this.title.appendChild(this.controls) : this.panel.appendChild(this.controls))), this.addControls();
        } }, { key: "postBuild", value: function() {
          B(G(n.prototype), "postBuild", this).call(this), (this.schema.readOnly || this.schema.readonly) && this.disable();
        } }, { key: "onChildEditorChange", value: function(t, e) {
          this.refreshValue(), this.refreshTabs(!0), this.is_dirty = !0, B(G(n.prototype), "onChildEditorChange", this).call(this, t, e);
        } }, { key: "getItemTitle", value: function() {
          if (!this.item_title) if (this.schema.items && !Array.isArray(this.schema.items)) {
            var t = this.jsoneditor.expandRefs(this.schema.items);
            this.item_title = this.translateProperty(t.title) || this.translate("default_array_item_title");
          } else this.item_title = this.translate("default_array_item_title");
          return this.cleanText(this.item_title);
        } }, { key: "getItemSchema", value: function(t) {
          return Array.isArray(this.schema.items) ? t >= this.schema.items.length ? this.schema.additionalItems === !0 ? {} : this.schema.additionalItems ? v({}, this.schema.additionalItems) : void 0 : v({}, this.schema.items[t]) : this.schema.items ? v({}, this.schema.items) : {};
        } }, { key: "getItemInfo", value: function(t) {
          var e = this.getItemSchema(t);
          this.item_info = this.item_info || {};
          var i = JSON.stringify(e);
          return this.item_info[i] !== void 0 || (e = this.jsoneditor.expandRefs(e), this.item_info[i] = { title: this.translateProperty(e.title) || this.translate("default_array_item_title"), default: e.default, width: 12, child_editors: e.properties || e.items }), this.item_info[i];
        } }, { key: "getElementEditor", value: function(t) {
          var e = this.getItemInfo(t), i = this.getItemSchema(t);
          (i = this.jsoneditor.expandRefs(i)).title = "".concat(e.title, " ").concat(t + 1);
          var c, h = this.jsoneditor.getEditorClass(i);
          this.tabs_holder ? (c = this.schema.format === "tabs-top" ? this.theme.getTopTabContent() : this.theme.getTabContent()).id = "".concat(this.path, ".").concat(t) : c = e.child_editors ? this.theme.getChildEditorHolder() : this.theme.getIndentedPanel(), this.row_holder.appendChild(c);
          var b = this.jsoneditor.createEditor(h, { jsoneditor: this.jsoneditor, schema: i, container: c, path: "".concat(this.path, ".").concat(t), parent: this, required: !0 });
          return b.preBuild(), b.build(), b.postBuild(), b.title_controls || (b.array_controls = this.theme.getButtonHolder(), c.appendChild(b.array_controls)), b;
        } }, { key: "checkParent", value: function(t) {
          return t && t.parentNode;
        } }, { key: "destroy", value: function() {
          this.empty(!0), this.checkParent(this.title) && this.title.parentNode.removeChild(this.title), this.checkParent(this.description) && this.description.parentNode.removeChild(this.description), this.checkParent(this.row_holder) && this.row_holder.parentNode.removeChild(this.row_holder), this.checkParent(this.controls) && this.controls.parentNode.removeChild(this.controls), this.checkParent(this.panel) && this.panel.parentNode.removeChild(this.panel), this.rows = this.row_cache = this.title = this.description = this.row_holder = this.panel = this.controls = null, B(G(n.prototype), "destroy", this).call(this);
        } }, { key: "empty", value: function(t) {
          var e = this;
          if (this.rows !== null) {
            if (this.rows.forEach(function(c, h) {
              t && (e.checkParent(c.tab) && c.tab.parentNode.removeChild(c.tab), e.destroyRow(c, !0), e.row_cache[h] = null), e.rows[h] = null;
            }), t) for (var i = this.rows.length; i < this.row_cache.length; i++) this.destroyRow(this.row_cache[i], !0), this.row_cache[i] = null;
            this.rows = [], t && (this.row_cache = []);
          }
        } }, { key: "destroyRow", value: function(t, e) {
          var i = t.container;
          e ? (t.destroy(), i.parentNode && i.parentNode.removeChild(i), this.checkParent(t.tab) && t.tab.parentNode.removeChild(t.tab)) : (t.tab && (t.tab.style.display = "none"), i.style.display = "none", t.unregister());
        } }, { key: "getMax", value: function() {
          return Array.isArray(this.schema.items) && this.schema.additionalItems === !1 ? Math.min(this.schema.items.length, this.schema.maxItems || 1 / 0) : this.schema.maxItems || 1 / 0;
        } }, { key: "refreshTabs", value: function(t) {
          var e = this;
          this.rows.forEach(function(i) {
            i.tab && (t ? i.tab_text.textContent = i.getHeaderText() : i.tab === e.active_tab ? e.theme.markTabActive(i) : e.theme.markTabInactive(i));
          });
        } }, { key: "ensureArraySize", value: function(t) {
          if (Array.isArray(t) || (t = [t]), this.schema.minItems) for (; t.length < this.schema.minItems; ) t.push(this.getItemInfo(t.length).default);
          return this.getMax() && t.length > this.getMax() && (t = t.slice(0, this.getMax())), t;
        } }, { key: "setValue", value: function() {
          var t = this, e = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : [], i = arguments.length > 1 ? arguments[1] : void 0;
          if (e = this.applyConstFilter(e), e = this.ensureArraySize(e), JSON.stringify(e) !== this.serialized) {
            e.forEach(function(k, E) {
              if (t.rows[E]) t.rows[E].setValue(k, i);
              else if (t.row_cache[E]) t.rows[E] = t.row_cache[E], t.rows[E].setValue(k, i), t.rows[E].container.style.display = "", t.rows[E].tab && (t.rows[E].tab.style.display = ""), t.rows[E].register(), t.jsoneditor.trigger("addRow", t.rows[E]);
              else {
                var I = t.addRow(k, i);
                t.jsoneditor.trigger("addRow", I);
              }
            });
            for (var c = e.length; c < this.rows.length; c++) this.destroyRow(this.rows[c]), this.rows[c] = null;
            this.rows = this.rows.slice(0, e.length);
            var h = this.rows.find(function(k) {
              return k.tab === t.active_tab;
            }), b = h !== void 0 ? h.tab : null;
            !b && this.rows.length && (b = this.rows[0].tab), this.active_tab = b, this.refreshValue(i), this.refreshTabs(!0), this.refreshTabs(), this.onChange();
          } else i && this.refreshValue(i);
        } }, { key: "setButtonState", value: function(t, e) {
          switch (this.options.button_state_mode || this.jsoneditor.options.button_state_mode) {
            case 1:
            default:
              t.style.display = e ? "" : "none";
              break;
            case 2:
              t.disabled = !e;
          }
        } }, { key: "setupButtons", value: function(t) {
          var e = [];
          if (this.value.length) if (this.value.length === 1) {
            this.setButtonState(this.remove_all_rows_button, !1);
            var i = !(t || this.hide_delete_last_row_buttons);
            this.setButtonState(this.delete_last_row_button, i), e.push(i);
          } else {
            var c = !(t || this.hide_delete_last_row_buttons);
            this.setButtonState(this.delete_last_row_button, c), e.push(c);
            var h = !(t || this.hide_delete_all_rows_buttons);
            this.setButtonState(this.remove_all_rows_button, h), e.push(h);
          }
          else this.setButtonState(this.delete_last_row_button, !1), this.setButtonState(this.remove_all_rows_button, !1);
          var b = !(this.getMax() && this.getMax() <= this.rows.length || this.hide_add_button);
          return this.setButtonState(this.add_row_button, b), e.push(b), e.some(function(k) {
            return k;
          });
        } }, { key: "refreshValue", value: function(t) {
          var e = this, i = this.value ? this.value.length : 0;
          if (this.value = this.rows.map(function(h) {
            return h.getValue();
          }), i !== this.value.length || t) {
            var c = this.schema.minItems && this.schema.minItems >= this.rows.length;
            this.rows.forEach(function(h, b) {
              if (h.movedown_button) {
                var k = b !== e.rows.length - 1;
                e.setButtonState(h.movedown_button, k);
              }
              h.delete_button && e.setButtonState(h.delete_button, !c), e.value[b] = h.getValue();
            }), this.setupButtons(c) && !this.collapsed ? this.controls.style.display = "inline-block" : this.controls.style.display = "none";
          }
          this.serialized = JSON.stringify(this.value);
        } }, { key: "addRow", value: function(t, e) {
          var i = this, c = this.rows.length;
          this.rows[c] = this.getElementEditor(c), this.row_cache[c] = this.rows[c], this.tabs_holder ? (this.rows[c].tab_text = document.createElement("span"), this.rows[c].tab_text.textContent = this.rows[c].getHeaderText(), this.schema.format === "tabs-top" ? (this.rows[c].tab = this.theme.getTopTab(this.rows[c].tab_text, this.getValidId(this.rows[c].path)), this.theme.addTopTab(this.tabs_holder, this.rows[c].tab)) : (this.rows[c].tab = this.theme.getTab(this.rows[c].tab_text, this.getValidId(this.rows[c].path)), this.theme.addTab(this.tabs_holder, this.rows[c].tab)), this.rows[c].tab.addEventListener("click", function(b) {
            i.active_tab = i.rows[c].tab, i.refreshTabs(), b.preventDefault(), b.stopPropagation();
          }), this._supportDragDrop(this.rows[c].tab)) : this._supportDragDrop(this.rows[c].container, !0);
          var h = this.rows[c].title_controls || this.rows[c].array_controls;
          return this.hide_delete_buttons || (this.rows[c].delete_button = this._createDeleteButton(c, h)), this.show_copy_button && (this.rows[c].copy_button = this._createCopyButton(c, h)), c && !this.hide_move_buttons && (this.rows[c].moveup_button = this._createMoveUpButton(c, h)), this.hide_move_buttons || (this.rows[c].movedown_button = this._createMoveDownButton(c, h)), t !== void 0 && this.rows[c].setValue(t, e), this.refreshTabs(), this.rows[c];
        } }, { key: "_createDeleteButton", value: function(t, e) {
          var i = this, c = this.getButton(this.getItemTitle(), "delete", "button_delete_row_title", [this.getItemTitle()]);
          return c.classList.add("delete", "json-editor-btntype-delete"), c.setAttribute("data-i", t), c.addEventListener("click", function(h) {
            if (h.preventDefault(), h.stopPropagation(), !i.askConfirmation()) return !1;
            var b = 1 * h.currentTarget.getAttribute("data-i"), k = i.getValue().filter(function($, J) {
              return J !== b;
            }), E = null, I = i.rows[b].getValue();
            i.setValue(k), i.rows[b] ? E = i.rows[b].tab : i.rows[b - 1] && (E = i.rows[b - 1].tab), E && (i.active_tab = E, i.refreshTabs()), i.onChange(!0), i.jsoneditor.trigger("deleteRow", I);
          }), e && e.appendChild(c), c;
        } }, { key: "_createCopyButton", value: function(t, e) {
          var i = this, c = this.getButton(this.getItemTitle(), "copy", "button_copy_row_title", [this.getItemTitle()]), h = this.schema;
          return c.classList.add("copy", "json-editor-btntype-copy"), c.setAttribute("data-i", t), c.addEventListener("click", function(b) {
            var k = i.getValue();
            b.preventDefault(), b.stopPropagation();
            var E = 1 * b.currentTarget.getAttribute("data-i");
            k.forEach(function(I, $) {
              if ($ === E) {
                if (h.items.type === "string" && h.items.format === "uuid") I = A();
                else if (h.items.type === "object" && h.items.properties) for (var J = 0, X = Object.keys(I); J < X.length; J++) {
                  var dt = X[J];
                  h.items.properties && h.items.properties[dt] && h.items.properties[dt].format === "uuid" && (I[dt] = A());
                }
                k.push(I);
              }
            }), i.setValue(k), i.refreshValue(!0), i.onChange(!0), i.jsoneditor.trigger("copyRow", i.rows[E - 1]);
          }), e.appendChild(c), c;
        } }, { key: "_createMoveUpButton", value: function(t, e) {
          var i = this, c = this.getButton("", this.schema.format === "tabs-top" ? "moveleft" : "moveup", "button_move_up_title");
          return c.classList.add("moveup", "json-editor-btntype-move"), c.setAttribute("data-i", t), c.addEventListener("click", function(h) {
            h.preventDefault(), h.stopPropagation();
            var b = 1 * h.currentTarget.getAttribute("data-i");
            if (!(b <= 0)) {
              var k = i.getValue(), E = k[b - 1];
              k[b - 1] = k[b], k[b] = E, i.setValue(k), i.active_tab = i.rows[b - 1].tab, i.refreshTabs(), i.onChange(!0), i.jsoneditor.trigger("moveRow", i.rows[b - 1]);
            }
          }), e && e.appendChild(c), c;
        } }, { key: "_createMoveDownButton", value: function(t, e) {
          var i = this, c = this.getButton("", this.schema.format === "tabs-top" ? "moveright" : "movedown", "button_move_down_title");
          return c.classList.add("movedown", "json-editor-btntype-move"), c.setAttribute("data-i", t), c.addEventListener("click", function(h) {
            h.preventDefault(), h.stopPropagation();
            var b = 1 * h.currentTarget.getAttribute("data-i"), k = i.getValue();
            if (!(b >= k.length - 1)) {
              var E = k[b + 1];
              k[b + 1] = k[b], k[b] = E, i.setValue(k), i.active_tab = i.rows[b + 1].tab, i.refreshTabs(), i.onChange(!0), i.jsoneditor.trigger("moveRow", i.rows[b + 1]);
            }
          }), e && e.appendChild(c), c;
        } }, { key: "_supportDragDrop", value: function(t, e) {
          var i = this;
          it(t, function(c, h) {
            var b = i.getValue(), k = b[c];
            b.splice(c, 1), b.splice(h, 0, k), i.setValue(b), i.active_tab = i.rows[h].tab, i.refreshTabs(), i.onChange(!0), i.jsoneditor.trigger("moveRow", i.rows[h]);
          }, { useTrigger: e });
        } }, { key: "addControls", value: function() {
          this.collapsed = !1, this.toggle_button = this._createToggleButton(), this.options.collapsed && j(this.toggle_button, "click"), this.schema.options && this.schema.options.disable_collapse !== void 0 ? this.schema.options.disable_collapse && (this.toggle_button.style.display = "none") : this.jsoneditor.options.disable_collapse && (this.toggle_button.style.display = "none"), this.add_row_button = this._createAddRowButton(), this.delete_last_row_button = this._createDeleteLastRowButton(), this.remove_all_rows_button = this._createRemoveAllRowsButton(), this.tabs && (this.add_row_button.classList.add("je-array-control-btn"), this.delete_last_row_button.classList.add("je-array-control-btn"), this.remove_all_rows_button.classList.add("je-array-control-btn"));
        } }, { key: "_createToggleButton", value: function() {
          var t = this, e = this.getButton("", "collapse", "button_collapse");
          e.classList.add("json-editor-btntype-toggle"), this.title.insertBefore(e, this.title.childNodes[0]);
          var i = this.row_holder.style.display, c = this.controls.style.display;
          return e.addEventListener("click", function(h) {
            h.preventDefault(), h.stopPropagation(), t.panel && t.setButtonState(t.panel, t.collapsed), t.tabs_holder && t.setButtonState(t.tabs_holder, t.collapsed), t.collapsed ? (t.collapsed = !1, t.row_holder.style.display = i, t.controls.style.display = c, t.setButtonText(h.currentTarget, "", "collapse", "button_collapse")) : (t.collapsed = !0, t.row_holder.style.display = "none", t.controls.style.display = "none", t.setButtonText(h.currentTarget, "", "expand", "button_expand"));
          }), e;
        } }, { key: "_createAddRowButton", value: function() {
          var t = this, e = this.getButton(this.getItemTitle(), "add", "button_add_row_title", [this.getItemTitle()]);
          return e.classList.add("json-editor-btntype-add"), e.addEventListener("click", function(i) {
            i.preventDefault(), i.stopPropagation();
            var c, h = t.rows.length;
            t.row_cache[h] ? (c = t.rows[h] = t.row_cache[h], t.rows[h].setValue(t.rows[h].getDefault(), !0), typeof t.rows[h].deactivateNonRequiredProperties == "function" && t.rows[h].deactivateNonRequiredProperties(!0), t.rows[h].container.style.display = "", t.rows[h].tab && (t.rows[h].tab.style.display = ""), t.rows[h].register()) : c = t.addRow(), t.active_tab = t.rows[h].tab, t.refreshTabs(), t.refreshValue(), t.onChange(!0), t.jsoneditor.trigger("addRow", c);
          }), this.controls.appendChild(e), e;
        } }, { key: "_createDeleteLastRowButton", value: function() {
          var t = this, e = this.getButton("button_delete_last", "subtract", "button_delete_last_title", [this.getItemTitle()]);
          return e.classList.add("json-editor-btntype-deletelast"), e.addEventListener("click", function(i) {
            if (i.preventDefault(), i.stopPropagation(), !t.askConfirmation()) return !1;
            var c = t.getValue(), h = null, b = c.pop();
            t.setValue(c), t.rows[t.rows.length - 1] && (h = t.rows[t.rows.length - 1].tab), h && (t.active_tab = h, t.refreshTabs()), t.onChange(!0), t.jsoneditor.trigger("deleteRow", b);
          }), this.controls.appendChild(e), e;
        } }, { key: "_createRemoveAllRowsButton", value: function() {
          var t = this, e = this.getButton("button_delete_all", "delete", "button_delete_all_title");
          return e.classList.add("json-editor-btntype-deleteall"), e.addEventListener("click", function(i) {
            if (i.preventDefault(), i.stopPropagation(), !t.askConfirmation()) return !1;
            var c = t.getValue();
            t.empty(!0), t.setValue([]), t.onChange(!0), t.jsoneditor.trigger("deleteAllRows", c);
          }), this.controls.appendChild(e), e;
        } }, { key: "showValidationErrors", value: function(t) {
          var e = this, i = [], c = [];
          t.forEach(function(h) {
            h.path === e.path ? i.push(h) : c.push(h);
          }), this.error_holder && (i.length ? (this.error_holder.innerHTML = "", this.error_holder.style.display = "", i.forEach(function(h) {
            e.error_holder.appendChild(e.theme.getErrorMessage(h.message));
          })) : this.error_holder.style.display = "none"), this.rows.forEach(function(h) {
            return h.showValidationErrors(c);
          });
        } }], s && Mt(r.prototype, s), Object.defineProperty(r, "prototype", { writable: !1 }), r;
        var r, s;
      }(F);
      function it(o, n) {
        (arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : {}).useTrigger ? o.addEventListener("mousedown", function(r) {
          if (r.ctrlKey) {
            o.draggable = !0;
            var s = function t(e) {
              o.draggable = !1, document.removeEventListener("dragend", t), document.removeEventListener("mouseup", t);
            };
            document.addEventListener("dragend", s), document.addEventListener("mouseup", s);
          }
        }) : o.draggable = !0, o.addEventListener("dragstart", function(r) {
          window.curDrag = o;
        }), o.addEventListener("dragover", function(r) {
          window.curDrag === null || window.curDrag === o || window.curDrag.parentElement !== o.parentElement ? r.dataTransfer.dropEffect = "none" : r.dataTransfer.dropEffect = "move", r.preventDefault();
        }), o.addEventListener("drop", function(r) {
          if (r.preventDefault(), r.stopPropagation(), window.curDrag !== null && window.curDrag !== o && window.curDrag.parentElement === o.parentElement) {
            var s = function(i) {
              for (var c = 0, h = i.parentElement.firstElementChild; h !== i && h !== null; ) h = h.nextSibling, ++c;
              return c;
            }, t = s(window.curDrag), e = s(o);
            n(t, e, window.curDrag, o), window.curDrag = null;
          }
        });
      }
      function ht(o) {
        return ht = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, ht(o);
      }
      function ft(o, n) {
        for (var r = 0; r < n.length; r++) {
          var s = n[r];
          s.enumerable = s.enumerable || !1, s.configurable = !0, "value" in s && (s.writable = !0), Object.defineProperty(o, ut(s.key), s);
        }
      }
      function ut(o) {
        var n = function(r, s) {
          if (ht(r) != "object" || !r) return r;
          var t = r[Symbol.toPrimitive];
          if (t !== void 0) {
            var e = t.call(r, "string");
            if (ht(e) != "object") return e;
            throw new TypeError("@@toPrimitive must return a primitive value.");
          }
          return String(r);
        }(o);
        return ht(n) == "symbol" ? n : n + "";
      }
      function st(o, n, r) {
        return n = _t(n), function(s, t) {
          if (t && (ht(t) === "object" || typeof t == "function")) return t;
          if (t !== void 0) throw new TypeError("Derived constructors may only return object or undefined");
          return function(e) {
            if (e === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
          }(s);
        }(o, wt() ? Reflect.construct(n, r || [], _t(o).constructor) : n.apply(o, r));
      }
      function wt() {
        try {
          var o = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {
          }));
        } catch {
        }
        return (wt = function() {
          return !!o;
        })();
      }
      function yt() {
        return yt = typeof Reflect < "u" && Reflect.get ? Reflect.get.bind() : function(o, n, r) {
          var s = function(e, i) {
            for (; !Object.prototype.hasOwnProperty.call(e, i) && (e = _t(e)) !== null; ) ;
            return e;
          }(o, n);
          if (s) {
            var t = Object.getOwnPropertyDescriptor(s, n);
            return t.get ? t.get.call(arguments.length < 3 ? o : r) : t.value;
          }
        }, yt.apply(this, arguments);
      }
      function _t(o) {
        return _t = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(n) {
          return n.__proto__ || Object.getPrototypeOf(n);
        }, _t(o);
      }
      function Q(o, n) {
        return Q = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(r, s) {
          return r.__proto__ = s, r;
        }, Q(o, n);
      }
      et.rules = { ".json-editor-btntype-toggle": "margin:0%2010px%200%200", ".je-array-control-btn": "width:100%25;text-align:left;margin-bottom:3px" };
      var ct = function(o) {
        function n() {
          return function(t, e) {
            if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
          }(this, n), st(this, n, arguments);
        }
        return function(t, e) {
          if (typeof e != "function" && e !== null) throw new TypeError("Super expression must either be null or a function");
          t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && Q(t, e);
        }(n, o), r = n, (s = [{ key: "onInputChange", value: function() {
          this.value = this.input.value, this.onChange(!0);
        } }, { key: "register", value: function() {
          yt(_t(n.prototype), "register", this).call(this), this.input && this.jsoneditor.options.use_name_attributes && this.input.setAttribute("name", this.formname);
        } }, { key: "unregister", value: function() {
          yt(_t(n.prototype), "unregister", this).call(this), this.input && this.input.removeAttribute("name");
        } }, { key: "getNumColumns", value: function() {
          var t = this, e = this.getTitle().length;
          return Object.keys(this.select_values).forEach(function(i) {
            return e = Math.max(e, "".concat(t.select_values[i]).length + 4);
          }), Math.min(12, Math.max(e / 7, 2));
        } }, { key: "preBuild", value: function() {
          var t;
          yt(_t(n.prototype), "preBuild", this).call(this), this.select_options = {}, this.select_values = {}, this.option_titles = [], this.option_keys = [], this.option_enum = [];
          var e = this.jsoneditor.expandRefs(this.schema.items || {}), i = e.enum || [], c = e.options && e.options.enum || [], h = e.options && e.options.enum_titles || [];
          for (t = 0; t < i.length; t++) if (this.sanitize(i[t]) === i[t]) {
            var b = c[t] || {};
            "title" in b || (b.title = "".concat(h[t] || i[t])), this.option_keys.push("".concat(i[t])), this.option_enum.push(b), this.select_values["".concat(i[t])] = i[t];
          }
        } }, { key: "build", value: function() {
          var t, e = this;
          if (this.options.compact || (this.header = this.label = this.theme.getLabelLike(this.getTitle(), this.isRequired())), this.schema.description && (this.description = this.theme.getFormInputDescription(this.translateProperty(this.schema.description))), this.options.infoText && (this.infoButton = this.theme.getInfoButton(this.translateProperty(this.options.infoText))), this.options.compact && this.container.classList.add("compact"), !this.schema.format && this.option_keys.length < 8 || this.schema.format === "checkbox") {
            for (this.input_type = "checkboxes", this.inputs = {}, this.controls = {}, t = 0; t < this.option_keys.length; t++) {
              var i = this.formname + t.toString();
              this.inputs[this.option_keys[t]] = this.theme.getCheckbox(), this.inputs[this.option_keys[t]].id = i, this.select_options[this.option_keys[t]] = this.inputs[this.option_keys[t]];
              var c = this.theme.getCheckboxLabel(this.option_enum[t].title);
              if (c.htmlFor = i, this.option_enum[t].infoText) {
                var h = this.theme.getInfoButton(this.translateProperty(this.option_enum[t].infoText));
                c.appendChild(h);
              }
              this.controls["_" + this.option_keys[t]] = this.theme.getFormControl(c, this.inputs[this.option_keys[t]]);
            }
            this.control = this.theme.getMultiCheckboxHolder(this.controls, this.label, this.description, this.infoButton), this.inputs.controlgroup = this.inputs.controls = this.control;
          } else {
            for (this.options.compact || (this.header = this.label = this.theme.getFormInputLabel(this.getTitle(), this.isRequired())), this.input_type = "select", this.input = this.theme.getSelectInput(this.option_keys, !0), this.theme.setSelectOptions(this.input, this.option_keys, this.option_enum.map(function(b) {
              return b.title;
            })), this.input.setAttribute("multiple", "multiple"), this.input.size = Math.min(10, this.option_keys.length), t = 0; t < this.option_keys.length; t++) this.select_options[this.option_keys[t]] = this.input.children[t];
            this.control = this.theme.getFormControl(this.label, this.input, this.description, this.infoButton, this.formname);
          }
          (this.schema.readOnly || this.schema.readonly) && this.disable(!0), this.container.appendChild(this.control), this.multiselectChangeHandler = function(b) {
            var k = [];
            for (t = 0; t < e.option_keys.length; t++) e.select_options[e.option_keys[t]] && (e.select_options[e.option_keys[t]].selected || e.select_options[e.option_keys[t]].checked) && k.push(e.select_values[e.option_keys[t]]);
            e.updateValue(k), e.onChange(!0);
          }, this.control.addEventListener("change", this.multiselectChangeHandler, !1), window.requestAnimationFrame(function() {
            e.afterInputReady();
          });
        } }, { key: "postBuild", value: function() {
          yt(_t(n.prototype), "postBuild", this).call(this);
        } }, { key: "afterInputReady", value: function() {
          this.theme.afterInputReady(this.input || this.inputs);
        } }, { key: "setValue", value: function(t, e) {
          var i = this;
          t = (t = this.applyConstFilter(t)) || [], Array.isArray(t) || (t = [t]), t = t.map(function(c) {
            return "".concat(c);
          }), Object.keys(this.select_options).forEach(function(c) {
            i.select_options[c][i.input_type === "select" ? "selected" : "checked"] = t.includes(c);
          }), this.updateValue(t), this.onChange(!0);
        } }, { key: "removeValue", value: function(t) {
          t = [].concat(t), this.setValue(this.getValue().filter(function(e) {
            return !t.includes(e);
          }));
        } }, { key: "addValue", value: function(t) {
          this.setValue(this.getValue().concat(t));
        } }, { key: "updateValue", value: function(t) {
          for (var e = !1, i = [], c = 0; c < t.length; c++) if (this.select_options["".concat(t[c])]) {
            var h = this.sanitize(this.select_values[t[c]]);
            i.push(h), h !== t[c] && (e = !0);
          } else e = !0;
          return this.value = i, e;
        } }, { key: "sanitize", value: function(t) {
          return this.schema.items.type === "boolean" ? !!t : this.schema.items.type === "number" ? 1 * t || 0 : this.schema.items.type === "integer" ? Math.floor(1 * t || 0) : "".concat(t);
        } }, { key: "enable", value: function() {
          var t = this;
          this.always_disabled || (this.input ? this.input.disabled = !1 : this.inputs && Object.keys(this.inputs).forEach(function(e) {
            return t.inputs[e].disabled = !1;
          }), yt(_t(n.prototype), "enable", this).call(this));
        } }, { key: "disable", value: function(t) {
          var e = this;
          t && (this.always_disabled = !0), this.input ? this.input.disabled = !0 : this.inputs && Object.keys(this.inputs).forEach(function(i) {
            return e.inputs[i].disabled = !0;
          }), yt(_t(n.prototype), "disable", this).call(this);
        } }, { key: "destroy", value: function() {
          yt(_t(n.prototype), "destroy", this).call(this);
        } }, { key: "escapeRegExp", value: function(t) {
          return t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        } }, { key: "showValidationErrors", value: function(t) {
          var e = new RegExp("^".concat(this.escapeRegExp(this.path), "(\\.\\d+)?$")), i = t.reduce(function(c, h) {
            return h.path.match(e) && c.push(h.message), c;
          }, []);
          i.length ? this.theme.addInputError(this.input || this.inputs, "".concat(i.join(". "), ".")) : this.theme.removeInputError(this.input || this.inputs);
        } }]) && ft(r.prototype, s), Object.defineProperty(r, "prototype", { writable: !1 }), r;
        var r, s;
      }(F);
      function mt(o) {
        return mt = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, mt(o);
      }
      function Ot(o, n) {
        for (var r = 0; r < n.length; r++) {
          var s = n[r];
          s.enumerable = s.enumerable || !1, s.configurable = !0, "value" in s && (s.writable = !0), Object.defineProperty(o, Bt(s.key), s);
        }
      }
      function Bt(o) {
        var n = function(r, s) {
          if (mt(r) != "object" || !r) return r;
          var t = r[Symbol.toPrimitive];
          if (t !== void 0) {
            var e = t.call(r, "string");
            if (mt(e) != "object") return e;
            throw new TypeError("@@toPrimitive must return a primitive value.");
          }
          return String(r);
        }(o);
        return mt(n) == "symbol" ? n : n + "";
      }
      function Kt(o, n, r) {
        return n = re(n), function(s, t) {
          if (t && (mt(t) === "object" || typeof t == "function")) return t;
          if (t !== void 0) throw new TypeError("Derived constructors may only return object or undefined");
          return function(e) {
            if (e === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
          }(s);
        }(o, ne() ? Reflect.construct(n, r || [], re(o).constructor) : n.apply(o, r));
      }
      function ne() {
        try {
          var o = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {
          }));
        } catch {
        }
        return (ne = function() {
          return !!o;
        })();
      }
      function Xt() {
        return Xt = typeof Reflect < "u" && Reflect.get ? Reflect.get.bind() : function(o, n, r) {
          var s = function(e, i) {
            for (; !Object.prototype.hasOwnProperty.call(e, i) && (e = re(e)) !== null; ) ;
            return e;
          }(o, n);
          if (s) {
            var t = Object.getOwnPropertyDescriptor(s, n);
            return t.get ? t.get.call(arguments.length < 3 ? o : r) : t.value;
          }
        }, Xt.apply(this, arguments);
      }
      function re(o) {
        return re = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(n) {
          return n.__proto__ || Object.getPrototypeOf(n);
        }, re(o);
      }
      function pe(o, n) {
        return pe = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(r, s) {
          return r.__proto__ = s, r;
        }, pe(o, n);
      }
      var te = function(o) {
        function n() {
          return function(t, e) {
            if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
          }(this, n), Kt(this, n, arguments);
        }
        return function(t, e) {
          if (typeof e != "function" && e !== null) throw new TypeError("Super expression must either be null or a function");
          t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && pe(t, e);
        }(n, o), r = n, (s = [{ key: "setValue", value: function(t, e) {
          this.choices_instance ? (t = this.applyConstFilter(t), t = [].concat(t).map(function(i) {
            return "".concat(i);
          }), this.updateValue(t), this.choices_instance.removeActiveItems(), this.choices_instance.setChoiceByValue(this.value), this.onChange(!0)) : Xt(re(n.prototype), "setValue", this).call(this, t, e);
        } }, { key: "afterInputReady", value: function() {
          var t = this;
          if (window.Choices && !this.choices_instance) {
            var e = this.expandCallbacks("choices", v({}, { removeItems: !0, removeItemButton: !0 }, this.defaults.options.choices || {}, this.options.choices || {}, { addItems: !0, editItems: !1, duplicateItemsAllowed: !1 }));
            this.newEnumAllowed = !1, this.choices_instance = new window.Choices(this.input, e), this.control.removeEventListener("change", this.multiselectChangeHandler), this.multiselectChangeHandler = function(i) {
              var c = t.choices_instance.getValue(!0);
              t.updateValue(c), t.onChange(!0);
            }, this.control.addEventListener("change", this.multiselectChangeHandler, !1);
          }
          Xt(re(n.prototype), "afterInputReady", this).call(this);
        } }, { key: "updateValue", value: function(t) {
          t = [].concat(t);
          for (var e = !1, i = [], c = 0; c < t.length; c++)
            if (!(!this.select_values["".concat(t[c])] && (e = !0, !this.newEnumAllowed || !this.addNewOption(t[c])))) {
              var h = this.sanitize(this.select_values[t[c]]);
              i.push(h), h !== t[c] && (e = !0);
            }
          return this.value = i, e;
        } }, { key: "addNewOption", value: function(t) {
          return this.option_keys.push("".concat(t)), this.option_titles.push("".concat(t)), this.select_values["".concat(t)] = t, this.schema.items.enum.push(t), this.choices_instance.setChoices([{ value: "".concat(t), label: "".concat(t) }], "value", "label", !1), !0;
        } }, { key: "enable", value: function() {
          !this.always_disabled && this.choices_instance && this.choices_instance.enable(), Xt(re(n.prototype), "enable", this).call(this);
        } }, { key: "disable", value: function(t) {
          this.choices_instance && this.choices_instance.disable(), Xt(re(n.prototype), "disable", this).call(this, t);
        } }, { key: "destroy", value: function() {
          this.choices_instance && (this.choices_instance.destroy(), this.choices_instance = null), Xt(re(n.prototype), "destroy", this).call(this);
        } }]) && Ot(r.prototype, s), Object.defineProperty(r, "prototype", { writable: !1 }), r;
        var r, s;
      }(ct);
      function ee(o) {
        return ee = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, ee(o);
      }
      function Zn(o, n) {
        for (var r = 0; r < n.length; r++) {
          var s = n[r];
          s.enumerable = s.enumerable || !1, s.configurable = !0, "value" in s && (s.writable = !0), Object.defineProperty(o, Gi(s.key), s);
        }
      }
      function Gi(o) {
        var n = function(r, s) {
          if (ee(r) != "object" || !r) return r;
          var t = r[Symbol.toPrimitive];
          if (t !== void 0) {
            var e = t.call(r, "string");
            if (ee(e) != "object") return e;
            throw new TypeError("@@toPrimitive must return a primitive value.");
          }
          return String(r);
        }(o);
        return ee(n) == "symbol" ? n : n + "";
      }
      function Nt(o, n, r) {
        return n = qt(n), function(s, t) {
          if (t && (ee(t) === "object" || typeof t == "function")) return t;
          if (t !== void 0) throw new TypeError("Derived constructors may only return object or undefined");
          return function(e) {
            if (e === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
          }(s);
        }(o, zt() ? Reflect.construct(n, r || [], qt(o).constructor) : n.apply(o, r));
      }
      function zt() {
        try {
          var o = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {
          }));
        } catch {
        }
        return (zt = function() {
          return !!o;
        })();
      }
      function Ft() {
        return Ft = typeof Reflect < "u" && Reflect.get ? Reflect.get.bind() : function(o, n, r) {
          var s = function(e, i) {
            for (; !Object.prototype.hasOwnProperty.call(e, i) && (e = qt(e)) !== null; ) ;
            return e;
          }(o, n);
          if (s) {
            var t = Object.getOwnPropertyDescriptor(s, n);
            return t.get ? t.get.call(arguments.length < 3 ? o : r) : t.value;
          }
        }, Ft.apply(this, arguments);
      }
      function qt(o) {
        return qt = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(n) {
          return n.__proto__ || Object.getPrototypeOf(n);
        }, qt(o);
      }
      function he(o, n) {
        return he = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(r, s) {
          return r.__proto__ = s, r;
        }, he(o, n);
      }
      var Ji = function(o) {
        function n() {
          return function(t, e) {
            if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
          }(this, n), Nt(this, n, arguments);
        }
        return function(t, e) {
          if (typeof e != "function" && e !== null) throw new TypeError("Super expression must either be null or a function");
          t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && he(t, e);
        }(n, o), r = n, (s = [{ key: "setValue", value: function(t, e) {
          t = this.applyConstFilter(t), this.select2_instance ? (t = [].concat(t).map(function(i) {
            return "".concat(i);
          }), this.updateValue(t), this.select2v4 ? this.select2_instance.val(this.value).change() : this.select2_instance.select2("val", this.value), this.onChange(!0)) : Ft(qt(n.prototype), "setValue", this).call(this, t, e);
        } }, { key: "afterInputReady", value: function() {
          var t, e = this;
          window.jQuery && window.jQuery.fn && window.jQuery.fn.select2 && !this.select2_instance && (t = this.expandCallbacks("select2", v({}, { tags: !0, width: "100%" }, this.defaults.options.select2 || {}, this.options.select2 || {})), this.newEnumAllowed = t.tags = !!t.tags && this.schema.items && this.schema.items.type === "string", this.select2_instance = window.jQuery(this.input).select2(t), this.select2v4 = x(this.select2_instance.select2, "amd"), this.selectChangeHandler = function() {
            var i = e.select2v4 ? e.select2_instance.val() : e.select2_instance.select2("val");
            e.updateValue(i), e.onChange(!0);
          }, this.select2_instance.on("select2-blur", this.selectChangeHandler), this.select2_instance.on("change", this.selectChangeHandler)), Ft(qt(n.prototype), "afterInputReady", this).call(this);
        } }, { key: "updateValue", value: function(t) {
          t = [].concat(t);
          for (var e = !1, i = [], c = 0; c < t.length; c++)
            if (!(!this.select_values["".concat(t[c])] && (e = !0, !this.newEnumAllowed || !this.addNewOption(t[c])))) {
              var h = this.sanitize(this.select_values[t[c]]);
              i.push(h), h !== t[c] && (e = !0);
            }
          return this.value = i, e;
        } }, { key: "addNewOption", value: function(t) {
          this.option_keys.push("".concat(t)), this.option_titles.push("".concat(t)), this.select_values["".concat(t)] = t, this.schema.items.enum.push(t);
          var e = this.input.querySelector('option[value="'.concat(t, '"]'));
          return e ? e.removeAttribute("data-select2-tag") : this.input.appendChild(new Option(t, t, !1, !1)).trigger("change"), !0;
        } }, { key: "enable", value: function() {
          !this.always_disabled && this.select2_instance && (this.select2v4 ? this.select2_instance.prop("disabled", !1) : this.select2_instance.select2("enable", !0)), Ft(qt(n.prototype), "enable", this).call(this);
        } }, { key: "disable", value: function(t) {
          this.select2_instance && (this.select2v4 ? this.select2_instance.prop("disabled", !0) : this.select2_instance.select2("enable", !1)), Ft(qt(n.prototype), "disable", this).call(this);
        } }, { key: "destroy", value: function() {
          this.select2_instance && (this.select2_instance.select2("destroy"), this.select2_instance = null), Ft(qt(n.prototype), "destroy", this).call(this);
        } }]) && Zn(r.prototype, s), Object.defineProperty(r, "prototype", { writable: !1 }), r;
        var r, s;
      }(ct);
      function pn(o) {
        return pn = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, pn(o);
      }
      function Ru(o, n) {
        for (var r = 0; r < n.length; r++) {
          var s = n[r];
          s.enumerable = s.enumerable || !1, s.configurable = !0, "value" in s && (s.writable = !0), Object.defineProperty(o, Iu(s.key), s);
        }
      }
      function Iu(o) {
        var n = function(r, s) {
          if (pn(r) != "object" || !r) return r;
          var t = r[Symbol.toPrimitive];
          if (t !== void 0) {
            var e = t.call(r, "string");
            if (pn(e) != "object") return e;
            throw new TypeError("@@toPrimitive must return a primitive value.");
          }
          return String(r);
        }(o);
        return pn(n) == "symbol" ? n : n + "";
      }
      function Bu(o, n, r) {
        return n = Ke(n), function(s, t) {
          if (t && (pn(t) === "object" || typeof t == "function")) return t;
          if (t !== void 0) throw new TypeError("Derived constructors may only return object or undefined");
          return function(e) {
            if (e === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
          }(s);
        }(o, La() ? Reflect.construct(n, r || [], Ke(o).constructor) : n.apply(o, r));
      }
      function La() {
        try {
          var o = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {
          }));
        } catch {
        }
        return (La = function() {
          return !!o;
        })();
      }
      function Qn() {
        return Qn = typeof Reflect < "u" && Reflect.get ? Reflect.get.bind() : function(o, n, r) {
          var s = function(e, i) {
            for (; !Object.prototype.hasOwnProperty.call(e, i) && (e = Ke(e)) !== null; ) ;
            return e;
          }(o, n);
          if (s) {
            var t = Object.getOwnPropertyDescriptor(s, n);
            return t.get ? t.get.call(arguments.length < 3 ? o : r) : t.value;
          }
        }, Qn.apply(this, arguments);
      }
      function Ke(o) {
        return Ke = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(n) {
          return n.__proto__ || Object.getPrototypeOf(n);
        }, Ke(o);
      }
      function Ao(o, n) {
        return Ao = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(r, s) {
          return r.__proto__ = s, r;
        }, Ao(o, n);
      }
      var Nu = function(o) {
        function n() {
          return function(t, e) {
            if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
          }(this, n), Bu(this, n, arguments);
        }
        return function(t, e) {
          if (typeof e != "function" && e !== null) throw new TypeError("Super expression must either be null or a function");
          t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && Ao(t, e);
        }(n, o), r = n, (s = [{ key: "setValue", value: function(t, e) {
          t = this.applyConstFilter(t), this.selectize_instance ? (t = [].concat(t).map(function(i) {
            return "".concat(i);
          }), this.updateValue(t), this.selectize_instance.setValue(this.value), this.onChange(!0)) : Qn(Ke(n.prototype), "setValue", this).call(this, t, e);
        } }, { key: "afterInputReady", value: function() {
          var t, e = this;
          if (window.jQuery && window.jQuery.fn && window.jQuery.fn.selectize && !this.selectize_instance) {
            t = this.expandCallbacks("selectize", v({}, { plugins: ["remove_button"], delimiter: !1, createOnBlur: !0, create: !0 }, this.defaults.options.selectize || {}, this.options.selectize || {})), this.newEnumAllowed = t.create = !!t.create && this.schema.items && this.schema.items.type === "string", this.selectize_instance = window.jQuery(this.input).selectize(t)[0].selectize, this.control.removeEventListener("change", this.multiselectChangeHandler), this.multiselectChangeHandler = function(b) {
              var k = e.selectize_instance.getValue();
              e.updateValue(k), e.onChange(!0);
            }, this.selectize_instance.on("change", this.multiselectChangeHandler);
            var i = this.theme.getHiddenLabel(this.formname);
            this.input.setAttribute("id", this.formname + "-hidden-input"), i.setAttribute("for", this.formname + "-hidden-input"), this.input.parentNode.insertBefore(i, this.input);
            var c = this.selectize_instance.$control[0];
            if (c) {
              var h = this.theme.getHiddenLabel(this.formname);
              h.setAttribute("for", this.formname + "-selectized"), c.appendChild(h);
            }
          }
          Qn(Ke(n.prototype), "afterInputReady", this).call(this);
        } }, { key: "updateValue", value: function(t) {
          t = [].concat(t);
          for (var e = !1, i = [], c = 0; c < t.length; c++)
            if (!(!this.select_values["".concat(t[c])] && (e = !0, !this.newEnumAllowed || !this.addNewOption(t[c])))) {
              var h = this.sanitize(this.select_values[t[c]]);
              i.push(h), h !== t[c] && (e = !0);
            }
          return this.value = i, e;
        } }, { key: "addNewOption", value: function(t) {
          return this.option_keys.push("".concat(t)), this.option_titles.push("".concat(t)), this.select_values["".concat(t)] = t, this.selectize_instance.addOption({ text: t, value: t }), !0;
        } }, { key: "enable", value: function() {
          !this.always_disabled && this.selectize_instance && this.selectize_instance.unlock(), Qn(Ke(n.prototype), "enable", this).call(this);
        } }, { key: "disable", value: function(t) {
          this.selectize_instance && this.selectize_instance.lock(), Qn(Ke(n.prototype), "disable", this).call(this, t);
        } }, { key: "destroy", value: function() {
          this.selectize_instance && (this.selectize_instance.destroy(), this.selectize_instance = null), Qn(Ke(n.prototype), "destroy", this).call(this);
        } }]) && Ru(r.prototype, s), Object.defineProperty(r, "prototype", { writable: !1 }), r;
        var r, s;
      }(ct);
      function jr(o) {
        return jr = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, jr(o);
      }
      function Fu(o, n) {
        for (var r = 0; r < n.length; r++) {
          var s = n[r];
          s.enumerable = s.enumerable || !1, s.configurable = !0, "value" in s && (s.writable = !0), Object.defineProperty(o, Du(s.key), s);
        }
      }
      function Du(o) {
        var n = function(r, s) {
          if (jr(r) != "object" || !r) return r;
          var t = r[Symbol.toPrimitive];
          if (t !== void 0) {
            var e = t.call(r, "string");
            if (jr(e) != "object") return e;
            throw new TypeError("@@toPrimitive must return a primitive value.");
          }
          return String(r);
        }(o);
        return jr(n) == "symbol" ? n : n + "";
      }
      function Mu(o, n, r) {
        return n = On(n), function(s, t) {
          if (t && (jr(t) === "object" || typeof t == "function")) return t;
          if (t !== void 0) throw new TypeError("Derived constructors may only return object or undefined");
          return function(e) {
            if (e === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
          }(s);
        }(o, Aa() ? Reflect.construct(n, r || [], On(o).constructor) : n.apply(o, r));
      }
      function Aa() {
        try {
          var o = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {
          }));
        } catch {
        }
        return (Aa = function() {
          return !!o;
        })();
      }
      function mi() {
        return mi = typeof Reflect < "u" && Reflect.get ? Reflect.get.bind() : function(o, n, r) {
          var s = function(e, i) {
            for (; !Object.prototype.hasOwnProperty.call(e, i) && (e = On(e)) !== null; ) ;
            return e;
          }(o, n);
          if (s) {
            var t = Object.getOwnPropertyDescriptor(s, n);
            return t.get ? t.get.call(arguments.length < 3 ? o : r) : t.value;
          }
        }, mi.apply(this, arguments);
      }
      function On(o) {
        return On = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(n) {
          return n.__proto__ || Object.getPrototypeOf(n);
        }, On(o);
      }
      function Ro(o, n) {
        return Ro = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(r, s) {
          return r.__proto__ = s, r;
        }, Ro(o, n);
      }
      var Vu = function(o) {
        function n() {
          return function(t, e) {
            if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
          }(this, n), Mu(this, n, arguments);
        }
        return function(t, e) {
          if (typeof e != "function" && e !== null) throw new TypeError("Super expression must either be null or a function");
          t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && Ro(t, e);
        }(n, o), r = n, (s = [{ key: "postBuild", value: function() {
          window.Autocomplete && (this.autocomplete_wrapper = document.createElement("div"), this.input.parentNode.insertBefore(this.autocomplete_wrapper, this.input.nextSibling), this.autocomplete_wrapper.appendChild(this.input), this.autocomplete_dropdown = document.createElement("ul"), this.input.parentNode.insertBefore(this.autocomplete_dropdown, this.input.nextSibling)), mi(On(n.prototype), "postBuild", this).call(this);
        } }, { key: "afterInputReady", value: function() {
          var t, e = this;
          window.Autocomplete && !this.autocomplete_instance && (t = this.expandCallbacks("autocomplete", v({}, { search: function(i) {
            return console.log('No "search" callback defined for autocomplete in property "'.concat(i.key, '"')), [];
          }, onSubmit: function() {
            e.input.blur();
          }, baseClass: "autocomplete" }, this.defaults.options.autocomplete || {}, this.options.autocomplete || {})), this.autocomplete_wrapper.classList.add(t.baseClass), this.autocomplete_dropdown.classList.add("".concat(t.baseClass, "-result-list")), this.autocomplete_instance = new window.Autocomplete(this.autocomplete_wrapper, t)), mi(On(n.prototype), "afterInputReady", this).call(this);
        } }, { key: "destroy", value: function() {
          this.autocomplete_instance && (this.input && this.input.parentNode && this.input.parentNode.removeChild(this.input), this.autocomplete_dropdown && this.autocomplete_dropdown.parentNode && this.autocomplete_dropdown.parentNode.removeChild(this.autocomplete_dropdown), this.autocomplete_wrapper && this.autocomplete_wrapper.parentNode && this.autocomplete_wrapper.parentNode.removeChild(this.autocomplete_wrapper), this.autocomplete_instance = null), mi(On(n.prototype), "destroy", this).call(this);
        } }]) && Fu(r.prototype, s), Object.defineProperty(r, "prototype", { writable: !1 }), r;
        var r, s;
      }(lt);
      function kr(o) {
        return kr = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, kr(o);
      }
      function Hu(o, n) {
        for (var r = 0; r < n.length; r++) {
          var s = n[r];
          s.enumerable = s.enumerable || !1, s.configurable = !0, "value" in s && (s.writable = !0), Object.defineProperty(o, zu(s.key), s);
        }
      }
      function zu(o) {
        var n = function(r, s) {
          if (kr(r) != "object" || !r) return r;
          var t = r[Symbol.toPrimitive];
          if (t !== void 0) {
            var e = t.call(r, "string");
            if (kr(e) != "object") return e;
            throw new TypeError("@@toPrimitive must return a primitive value.");
          }
          return String(r);
        }(o);
        return kr(n) == "symbol" ? n : n + "";
      }
      function qu(o, n, r) {
        return n = Cn(n), function(s, t) {
          if (t && (kr(t) === "object" || typeof t == "function")) return t;
          if (t !== void 0) throw new TypeError("Derived constructors may only return object or undefined");
          return function(e) {
            if (e === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
          }(s);
        }(o, Ra() ? Reflect.construct(n, r || [], Cn(o).constructor) : n.apply(o, r));
      }
      function Ra() {
        try {
          var o = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {
          }));
        } catch {
        }
        return (Ra = function() {
          return !!o;
        })();
      }
      function bi() {
        return bi = typeof Reflect < "u" && Reflect.get ? Reflect.get.bind() : function(o, n, r) {
          var s = function(e, i) {
            for (; !Object.prototype.hasOwnProperty.call(e, i) && (e = Cn(e)) !== null; ) ;
            return e;
          }(o, n);
          if (s) {
            var t = Object.getOwnPropertyDescriptor(s, n);
            return t.get ? t.get.call(arguments.length < 3 ? o : r) : t.value;
          }
        }, bi.apply(this, arguments);
      }
      function Cn(o) {
        return Cn = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(n) {
          return n.__proto__ || Object.getPrototypeOf(n);
        }, Cn(o);
      }
      function Io(o, n) {
        return Io = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(r, s) {
          return r.__proto__ = s, r;
        }, Io(o, n);
      }
      var Uu = function(o) {
        function n() {
          return function(t, e) {
            if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
          }(this, n), qu(this, n, arguments);
        }
        return function(t, e) {
          if (typeof e != "function" && e !== null) throw new TypeError("Super expression must either be null or a function");
          t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && Io(t, e);
        }(n, o), r = n, (s = [{ key: "getNumColumns", value: function() {
          return 4;
        } }, { key: "setFileReaderListener", value: function(t) {
          var e = this;
          t.addEventListener("load", function(i) {
            if (e.count === e.current_item_index) e.value[e.count][e.key] = i.target.result;
            else {
              var c = {};
              for (var h in e.parent.schema.properties) c[h] = "";
              c[e.key] = i.target.result, e.value.splice(e.count, 0, c);
            }
            e.count += 1, e.count === e.total + e.current_item_index && e.arrayEditor.setValue(e.value);
          });
        } }, { key: "build", value: function() {
          var t = this;
          if (this.options.compact || (this.title = this.header = this.label = this.theme.getFormInputLabel(this.getTitle(), this.isRequired())), this.options.infoText && (this.infoButton = this.theme.getInfoButton(this.translateProperty(this.options.infoText))), this.input = this.theme.getFormInputField("hidden"), this.container.appendChild(this.input), !this.schema.readOnly && !this.schema.readonly) {
            if (!window.FileReader) throw new Error("FileReader required for base64 editor");
            this.uploader = this.theme.getFormInputField("file"), this.uploader.style.display = "none", this.schema.options && this.schema.options.multiple && this.schema.options.multiple === !0 && this.parent && this.parent.schema.type === "object" && this.parent.parent && this.parent.parent.schema.type === "array" && this.uploader.setAttribute("multiple", ""), this.uploader.addEventListener("change", function(i) {
              if (i.preventDefault(), i.stopPropagation(), i.currentTarget.files && i.currentTarget.files.length) if (i.currentTarget.files.length > 1 && t.schema.options && t.schema.options.multiple && t.schema.options.multiple === !0 && t.parent && t.parent.schema.type === "object" && t.parent.parent && t.parent.parent.schema.type === "array") {
                t.arrayEditor = t.jsoneditor.getEditor(t.parent.parent.path), t.value = t.arrayEditor.getValue(), t.total = i.currentTarget.files.length, t.current_item_index = parseInt(t.parent.key), t.count = t.current_item_index;
                for (var c = 0; c < t.total; c++) {
                  var h = new FileReader();
                  t.setFileReaderListener(h), h.readAsDataURL(i.currentTarget.files[c]);
                }
              } else {
                var b = new FileReader();
                b.onload = function(k) {
                  t.value = k.target.result, t.refreshPreview(), t.onChange(!0), b = null;
                }, b.readAsDataURL(i.currentTarget.files[0]);
              }
            });
          }
          this.preview = this.theme.getFormInputDescription(this.translateProperty(this.schema.description)), this.container.appendChild(this.preview), this.control = this.theme.getFormControl(this.label, this.uploader || this.input, this.preview, this.infoButton), this.container.appendChild(this.control);
          var e = this.getButton("button_upload", "upload", "button_upload");
          e.addEventListener("click", function() {
            t.uploader.click();
          }), this.control.appendChild(e), this.setInputAttributes(["multiple"], e);
        } }, { key: "refreshPreview", value: function() {
          if (this.last_preview !== this.value && (this.last_preview = this.value, this.preview.innerHTML = "", this.value)) {
            var t = this.value.match(/^data:([^;,]+)[;,]/);
            if (t && (t = t[1]), t) {
              if (this.preview.innerHTML = "<strong>Type:</strong> ".concat(t, ", <strong>Size:</strong> ").concat(Math.floor((this.value.length - this.value.split(",")[0].length - 1) / 1.33333), " bytes"), t.substr(0, 5) === "image") {
                this.preview.innerHTML += "<br>";
                var e = document.createElement("img");
                e.style.maxWidth = "100%", e.style.maxHeight = "100px", e.src = this.value, this.preview.appendChild(e);
              }
            } else this.preview.innerHTML = "<em>Invalid data URI</em>";
          }
        } }, { key: "enable", value: function() {
          this.always_disabled || (this.uploader && (this.uploader.disabled = !1), bi(Cn(n.prototype), "enable", this).call(this));
        } }, { key: "disable", value: function(t) {
          t && (this.always_disabled = !0), this.uploader && (this.uploader.disabled = !0), bi(Cn(n.prototype), "disable", this).call(this);
        } }, { key: "setValue", value: function(t) {
          t = this.applyConstFilter(t), this.value !== t && (this.schema.readOnly && this.schema.enum && !this.schema.enum.includes(t) ? this.value = this.schema.enum[0] : this.value = t, this.input.value = this.value, this.refreshPreview(), this.onChange());
        } }, { key: "destroy", value: function() {
          this.preview && this.preview.parentNode && this.preview.parentNode.removeChild(this.preview), this.title && this.title.parentNode && this.title.parentNode.removeChild(this.title), this.input && this.input.parentNode && this.input.parentNode.removeChild(this.input), this.uploader && this.uploader.parentNode && this.uploader.parentNode.removeChild(this.uploader), bi(Cn(n.prototype), "destroy", this).call(this);
        } }]) && Hu(r.prototype, s), Object.defineProperty(r, "prototype", { writable: !1 }), r;
        var r, s;
      }(F);
      function xr(o) {
        return xr = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, xr(o);
      }
      function $u(o, n) {
        for (var r = 0; r < n.length; r++) {
          var s = n[r];
          s.enumerable = s.enumerable || !1, s.configurable = !0, "value" in s && (s.writable = !0), Object.defineProperty(o, Gu(s.key), s);
        }
      }
      function Gu(o) {
        var n = function(r, s) {
          if (xr(r) != "object" || !r) return r;
          var t = r[Symbol.toPrimitive];
          if (t !== void 0) {
            var e = t.call(r, "string");
            if (xr(e) != "object") return e;
            throw new TypeError("@@toPrimitive must return a primitive value.");
          }
          return String(r);
        }(o);
        return xr(n) == "symbol" ? n : n + "";
      }
      function Ju(o, n, r) {
        return n = En(n), function(s, t) {
          if (t && (xr(t) === "object" || typeof t == "function")) return t;
          if (t !== void 0) throw new TypeError("Derived constructors may only return object or undefined");
          return function(e) {
            if (e === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
          }(s);
        }(o, Ia() ? Reflect.construct(n, r, En(o).constructor) : n.apply(o, r));
      }
      function Ia() {
        try {
          var o = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {
          }));
        } catch {
        }
        return (Ia = function() {
          return !!o;
        })();
      }
      function vi() {
        return vi = typeof Reflect < "u" && Reflect.get ? Reflect.get.bind() : function(o, n, r) {
          var s = function(e, i) {
            for (; !Object.prototype.hasOwnProperty.call(e, i) && (e = En(e)) !== null; ) ;
            return e;
          }(o, n);
          if (s) {
            var t = Object.getOwnPropertyDescriptor(s, n);
            return t.get ? t.get.call(arguments.length < 3 ? o : r) : t.value;
          }
        }, vi.apply(this, arguments);
      }
      function En(o) {
        return En = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(n) {
          return n.__proto__ || Object.getPrototypeOf(n);
        }, En(o);
      }
      function Bo(o, n) {
        return Bo = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(r, s) {
          return r.__proto__ = s, r;
        }, Bo(o, n);
      }
      var Ba = function(o) {
        function n(t, e) {
          var i;
          return function(c, h) {
            if (!(c instanceof h)) throw new TypeError("Cannot call a class as a function");
          }(this, n), (i = Ju(this, n, [t, e])).active = !1, i.isUiOnly = !0, i.parent && i.parent.schema && (Array.isArray(i.parent.schema.required) ? i.parent.schema.required.includes(i.key) || i.parent.schema.required.push(i.key) : i.parent.schema.required = [i.key]), i;
        }
        return function(t, e) {
          if (typeof e != "function" && e !== null) throw new TypeError("Super expression must either be null or a function");
          t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && Bo(t, e);
        }(n, o), r = n, (s = [{ key: "build", value: function() {
          var t = this;
          this.options.compact = !0;
          var e = this.expandCallbacks("button", v({}, { icon: "", validated: !1, align: "left", action: function(c, h) {
            window.alert('No button action defined for "'.concat(c.path, '"'));
          } }, this.defaults.options.button || {}, this.options.button || {})), i = this.translateProperty(e.text || this.schema.title) || this.key;
          this.input = this.getButton(i, e.icon, i), typeof e.action != "function" ? window.alert('No button action defined for "'.concat(this.path, '"')) : this.input.addEventListener("click", e.action, !1), (this.schema.readOnly || this.schema.readonly || this.schema.template) && (this.disable(!0), this.input.setAttribute("readonly", "true")), this.setInputAttributes(["readonly"]), this.control = this.theme.getFormButtonHolder(e.align), this.control.appendChild(this.input), this.container.appendChild(this.control), this.changeHandler = function() {
            t.jsoneditor.validate(t.jsoneditor.getValue()).length > 0 ? t.disable() : t.enable();
          }, e.validated && this.jsoneditor.on("change", this.changeHandler);
        } }, { key: "enable", value: function() {
          this.always_disabled || (this.input.disabled = !1, vi(En(n.prototype), "enable", this).call(this));
        } }, { key: "disable", value: function(t) {
          t && (this.always_disabled = !0), this.input.disabled = !0, vi(En(n.prototype), "disable", this).call(this);
        } }, { key: "getNumColumns", value: function() {
          return 2;
        } }, { key: "activate", value: function() {
          this.active = !1, this.enable();
        } }, { key: "deactivate", value: function() {
          this.isRequired() || (this.active = !1, this.disable());
        } }, { key: "destroy", value: function() {
          this.jsoneditor.off("change", this.changeHandler), this.changeHandler = null, vi(En(n.prototype), "destroy", this).call(this);
        } }]) && $u(r.prototype, s), Object.defineProperty(r, "prototype", { writable: !1 }), r;
        var r, s;
      }(F);
      function Or(o) {
        return Or = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, Or(o);
      }
      function Wu(o, n) {
        for (var r = 0; r < n.length; r++) {
          var s = n[r];
          s.enumerable = s.enumerable || !1, s.configurable = !0, "value" in s && (s.writable = !0), Object.defineProperty(o, Ku(s.key), s);
        }
      }
      function Ku(o) {
        var n = function(r, s) {
          if (Or(r) != "object" || !r) return r;
          var t = r[Symbol.toPrimitive];
          if (t !== void 0) {
            var e = t.call(r, "string");
            if (Or(e) != "object") return e;
            throw new TypeError("@@toPrimitive must return a primitive value.");
          }
          return String(r);
        }(o);
        return Or(n) == "symbol" ? n : n + "";
      }
      function Yu(o, n, r) {
        return n = Ne(n), function(s, t) {
          if (t && (Or(t) === "object" || typeof t == "function")) return t;
          if (t !== void 0) throw new TypeError("Derived constructors may only return object or undefined");
          return function(e) {
            if (e === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
          }(s);
        }(o, Na() ? Reflect.construct(n, r || [], Ne(o).constructor) : n.apply(o, r));
      }
      function Na() {
        try {
          var o = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {
          }));
        } catch {
        }
        return (Na = function() {
          return !!o;
        })();
      }
      function Sn() {
        return Sn = typeof Reflect < "u" && Reflect.get ? Reflect.get.bind() : function(o, n, r) {
          var s = function(e, i) {
            for (; !Object.prototype.hasOwnProperty.call(e, i) && (e = Ne(e)) !== null; ) ;
            return e;
          }(o, n);
          if (s) {
            var t = Object.getOwnPropertyDescriptor(s, n);
            return t.get ? t.get.call(arguments.length < 3 ? o : r) : t.value;
          }
        }, Sn.apply(this, arguments);
      }
      function Ne(o) {
        return Ne = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(n) {
          return n.__proto__ || Object.getPrototypeOf(n);
        }, Ne(o);
      }
      function No(o, n) {
        return No = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(r, s) {
          return r.__proto__ = s, r;
        }, No(o, n);
      }
      var Zu = function(o) {
        function n() {
          return function(t, e) {
            if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
          }(this, n), Yu(this, n, arguments);
        }
        return function(t, e) {
          if (typeof e != "function" && e !== null) throw new TypeError("Super expression must either be null or a function");
          t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && No(t, e);
        }(n, o), r = n, (s = [{ key: "setValue", value: function(t, e) {
          t = !!(t = this.applyConstFilter(t));
          var i = this.getValue() !== t;
          this.value = t, this.input.checked = this.value, e || (this.is_dirty = !0), this.onChange(i);
        } }, { key: "register", value: function() {
          Sn(Ne(n.prototype), "register", this).call(this), this.input && this.jsoneditor.options.use_name_attributes && this.input.setAttribute("name", this.formname);
        } }, { key: "unregister", value: function() {
          Sn(Ne(n.prototype), "unregister", this).call(this), this.input && this.input.removeAttribute("name");
        } }, { key: "getNumColumns", value: function() {
          return Math.min(12, Math.max(this.getTitle().length / 7, 2));
        } }, { key: "setOptInCheckbox", value: function() {
          Sn(Ne(n.prototype), "setOptInCheckbox", this).call(this), this.optInAppended && (this.container.insertBefore(this.optInContainer, this.container.firstChild), this.optInContainer.style.verticalAlign = "top", this.control.style.marginTop = "0");
        } }, { key: "build", value: function() {
          var t = this;
          this.parent.options.table_row || (this.label = this.header = this.theme.getCheckboxLabel(this.getTitle(), this.isRequired()), this.label.htmlFor = this.formname), this.schema.description && (this.description = this.theme.getFormInputDescription(this.translateProperty(this.schema.description))), this.options.infoText && !this.options.compact && (this.infoButton = this.theme.getInfoButton(this.translateProperty(this.options.infoText))), this.options.compact && this.container.classList.add("compact"), this.input = this.theme.getCheckbox(), this.input.id = this.formname, this.control = this.theme.getFormControl(this.label, this.input, this.description, this.infoButton), this.control.style.display = "inline-block", (this.schema.readOnly || this.schema.readonly) && (this.disable(!0), this.input.disabled = !0), this.input.addEventListener("change", function(e) {
            e.preventDefault(), e.stopPropagation(), t.value = e.currentTarget.checked, t.is_dirty = !0, t.onChange(!0);
          }), this.container.appendChild(this.control);
        } }, { key: "enable", value: function() {
          this.always_disabled || (this.input.disabled = !1, Sn(Ne(n.prototype), "enable", this).call(this));
        } }, { key: "disable", value: function(t) {
          t && (this.always_disabled = !0), this.input.disabled = !0, Sn(Ne(n.prototype), "disable", this).call(this);
        } }, { key: "destroy", value: function() {
          this.label && this.label.parentNode && this.label.parentNode.removeChild(this.label), this.description && this.description.parentNode && this.description.parentNode.removeChild(this.description), this.input && this.input.parentNode && this.input.parentNode.removeChild(this.input), Sn(Ne(n.prototype), "destroy", this).call(this);
        } }, { key: "showValidationErrors", value: function(t) {
          var e = this, i = this.jsoneditor.options.show_errors, c = i === "change" || i === "interaction";
          if ((i !== "never" || this.is_dirty) && (!c || this.is_dirty)) {
            var h = t.reduce(function(b, k) {
              return k.path === e.path && b.push(k.message), b;
            }, []);
            this.input.controlgroup = this.control, h.length ? this.theme.addInputError(this.input, "".concat(h.join(". "), ".")) : this.theme.removeInputError(this.input);
          }
        } }]) && Wu(r.prototype, s), Object.defineProperty(r, "prototype", { writable: !1 }), r;
        var r, s;
      }(F);
      function Cr(o) {
        return Cr = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, Cr(o);
      }
      function Qu(o, n) {
        for (var r = 0; r < n.length; r++) {
          var s = n[r];
          s.enumerable = s.enumerable || !1, s.configurable = !0, "value" in s && (s.writable = !0), Object.defineProperty(o, Xu(s.key), s);
        }
      }
      function Xu(o) {
        var n = function(r, s) {
          if (Cr(r) != "object" || !r) return r;
          var t = r[Symbol.toPrimitive];
          if (t !== void 0) {
            var e = t.call(r, "string");
            if (Cr(e) != "object") return e;
            throw new TypeError("@@toPrimitive must return a primitive value.");
          }
          return String(r);
        }(o);
        return Cr(n) == "symbol" ? n : n + "";
      }
      function th(o, n, r) {
        return n = Fe(n), function(s, t) {
          if (t && (Cr(t) === "object" || typeof t == "function")) return t;
          if (t !== void 0) throw new TypeError("Derived constructors may only return object or undefined");
          return function(e) {
            if (e === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
          }(s);
        }(o, Fa() ? Reflect.construct(n, r || [], Fe(o).constructor) : n.apply(o, r));
      }
      function Fa() {
        try {
          var o = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {
          }));
        } catch {
        }
        return (Fa = function() {
          return !!o;
        })();
      }
      function Pn() {
        return Pn = typeof Reflect < "u" && Reflect.get ? Reflect.get.bind() : function(o, n, r) {
          var s = function(e, i) {
            for (; !Object.prototype.hasOwnProperty.call(e, i) && (e = Fe(e)) !== null; ) ;
            return e;
          }(o, n);
          if (s) {
            var t = Object.getOwnPropertyDescriptor(s, n);
            return t.get ? t.get.call(arguments.length < 3 ? o : r) : t.value;
          }
        }, Pn.apply(this, arguments);
      }
      function Fe(o) {
        return Fe = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(n) {
          return n.__proto__ || Object.getPrototypeOf(n);
        }, Fe(o);
      }
      function Fo(o, n) {
        return Fo = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(r, s) {
          return r.__proto__ = s, r;
        }, Fo(o, n);
      }
      w(6910);
      var gi = function(o) {
        function n() {
          return function(t, e) {
            if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
          }(this, n), th(this, n, arguments);
        }
        return function(t, e) {
          if (typeof e != "function" && e !== null) throw new TypeError("Super expression must either be null or a function");
          t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && Fo(t, e);
        }(n, o), r = n, (s = [{ key: "setValue", value: function(t, e) {
          t = this.applyConstFilter(t);
          var i = this.typecast(t), c = this.enum_options.length > 0 && this.enum_values.includes(i), h = !!this.jsoneditor.options.use_default_values || this.schema.default !== void 0;
          if (this.hasPlaceholderOption || c && (!e || this.isRequired() || h) || (i = this.enum_values[0]), this.value !== i) {
            var b = this.enum_values.indexOf(i);
            c && b !== -1 ? this.input.value = this.enum_options[b] : this.hasPlaceholderOption ? this.input.value = "_placeholder_" : this.input.value = i, this.value = i, e || (this.is_dirty = !0), this.onChange(), this.change();
          }
        } }, { key: "register", value: function() {
          Pn(Fe(n.prototype), "register", this).call(this), this.input && this.jsoneditor.options.use_name_attributes && this.input.setAttribute("name", this.formname);
        } }, { key: "unregister", value: function() {
          Pn(Fe(n.prototype), "unregister", this).call(this), this.input && this.input.removeAttribute("name");
        } }, { key: "getNumColumns", value: function() {
          if (!this.enum_options) return 3;
          for (var t = this.getTitle().length, e = 0; e < this.enum_options.length; e++) t = Math.max(t, this.enum_options[e].length + 4);
          return Math.min(12, Math.max(t / 7, 2));
        } }, { key: "typecast", value: function(t) {
          return this.schema.type === "boolean" ? t === "undefined" || t === void 0 ? void 0 : !!t : this.schema.type === "number" ? 1 * t || 0 : this.schema.type === "integer" ? Math.floor(1 * t || 0) : this.schema.enum && t === void 0 ? void 0 : "".concat(t);
        } }, { key: "getValue", value: function() {
          if (this.dependenciesFulfilled) return this.typecast(this.value);
        } }, { key: "preBuild", value: function() {
          var t, e, i, c, h = this;
          if (this.input_type = "select", this.enum_options = [], this.enum_values = [], this.enum_display = [], this.hasPlaceholderOption = ((t = this.schema) === null || t === void 0 || (t = t.options) === null || t === void 0 ? void 0 : t.has_placeholder_option) || !1, this.placeholderOptionText = ((e = this.schema) === null || e === void 0 || (e = e.options) === null || e === void 0 ? void 0 : e.placeholder_option_text) || " ", this.enforceConst && this.schema.const) {
            var b = this.schema.const;
            this.enum_options = ["".concat(b)], this.enum_display = ["".concat(this.translateProperty(b) || b)], this.enum_values = [this.typecast(b)];
          } else if (this.schema.enum) {
            var k = this.schema.options && this.schema.options.enum_titles || [];
            this.schema.enum.forEach(function(E, I) {
              h.enum_options[I] = "".concat(E), h.enum_display[I] = "".concat(h.translateProperty(k[I]) || E), h.enum_values[I] = h.typecast(E);
            });
          } else if (this.schema.type === "boolean") this.enum_display = this.schema.options && this.schema.options.enum_titles || ["true", "false"], this.enum_options = ["1", ""], this.enum_values = [!0, !1], this.isRequired() || (this.enum_display.unshift(" "), this.enum_options.unshift("undefined"), this.enum_values.unshift(void 0));
          else {
            if (!this.schema.enumSource) throw new Error("'select' editor requires the enum property to be set.");
            if (this.enumSource = [], this.enum_display = [], this.enum_options = [], this.enum_values = [], Array.isArray(this.schema.enumSource)) for (i = 0; i < this.schema.enumSource.length; i++) typeof this.schema.enumSource[i] == "string" ? this.enumSource[i] = { source: this.schema.enumSource[i] } : Array.isArray(this.schema.enumSource[i]) ? this.enumSource[i] = this.schema.enumSource[i] : this.enumSource[i] = v({}, this.schema.enumSource[i]);
            else this.schema.enumValue ? this.enumSource = [{ source: this.schema.enumSource, value: this.schema.enumValue }] : this.enumSource = [{ source: this.schema.enumSource }];
            for (i = 0; i < this.enumSource.length; i++) this.enumSource[i].value && (typeof (c = this.expandCallbacks("template", { template: this.enumSource[i].value })).template == "function" ? this.enumSource[i].value = c.template : this.enumSource[i].value = this.jsoneditor.compileTemplate(this.enumSource[i].value, this.template_engine)), this.enumSource[i].title && (typeof (c = this.expandCallbacks("template", { template: this.enumSource[i].title })).template == "function" ? this.enumSource[i].title = c.template : this.enumSource[i].title = this.jsoneditor.compileTemplate(this.enumSource[i].title, this.template_engine)), this.enumSource[i].filter && this.enumSource[i].value && (typeof (c = this.expandCallbacks("template", { template: this.enumSource[i].filter })).template == "function" ? this.enumSource[i].filter = c.template : this.enumSource[i].filter = this.jsoneditor.compileTemplate(this.enumSource[i].filter, this.template_engine));
          }
        } }, { key: "build", value: function() {
          var t = this;
          this.options.compact || (this.header = this.label = this.theme.getFormInputLabel(this.getTitle(), this.isRequired())), this.schema.description && (this.description = this.theme.getFormInputDescription(this.translateProperty(this.schema.description))), this.options.infoText && (this.infoButton = this.theme.getInfoButton(this.translateProperty(this.options.infoText))), this.options.compact && this.container.classList.add("compact"), this.input = this.theme.getSelectInput(this.enum_options, !1), this.theme.setSelectOptions(this.input, this.enum_options, this.enum_display, this.hasPlaceholderOption, this.placeholderOptionText), (this.schema.readOnly || this.schema.readonly) && (this.disable(!0), this.input.disabled = !0), this.setInputAttributes([]), this.input.addEventListener("change", function(e) {
            e.preventDefault(), e.stopPropagation(), t.onInputChange();
          }), this.control = this.theme.getFormControl(this.label, this.input, this.description, this.infoButton, this.formname), this.container.appendChild(this.control), this.value = this.enum_values[0], window.requestAnimationFrame(function() {
            t.input.parentNode && t.afterInputReady();
          });
        } }, { key: "afterInputReady", value: function() {
          this.theme.afterInputReady(this.input);
        } }, { key: "onInputChange", value: function() {
          var t, e = this.typecast(this.input.value);
          (t = this.enum_values.includes(e) ? this.enum_values[this.enum_values.indexOf(e)] : this.enum_values[0]) !== this.value && (this.is_dirty = !0, this.value = t, this.onChange(!0));
        } }, { key: "onWatchedFieldChange", value: function() {
          var t, e, i = [], c = [];
          if (this.enumSource) {
            t = this.getWatchedFieldValues();
            for (var h = 0; h < this.enumSource.length; h++) if (Array.isArray(this.enumSource[h])) i = i.concat(this.enumSource[h]), c = c.concat(this.enumSource[h]);
            else {
              var b = [];
              if (b = Array.isArray(this.enumSource[h].source) ? this.enumSource[h].source : t[this.enumSource[h].source]) {
                if (this.enumSource[h].slice && (b = Array.prototype.slice.apply(b, this.enumSource[h].slice)), this.enumSource[h].filter) {
                  var k = [];
                  for (e = 0; e < b.length; e++) this.enumSource[h].filter({ i: e, item: b[e], watched: t }) && k.push(b[e]);
                  b = k;
                }
                var E = [], I = [];
                for (e = 0; e < b.length; e++) {
                  var $ = b[e];
                  this.enumSource[h].value ? I[e] = this.typecast(this.enumSource[h].value({ i: e, item: $ })) : I[e] = b[e], this.enumSource[h].title ? E[e] = this.enumSource[h].title({ i: e, item: $ }) : E[e] = I[e];
                }
                this.enumSource[h].sort && (function(X, dt, jt) {
                  X.map(function(xt, It) {
                    return { v: xt, t: dt[It] };
                  }).sort(function(xt, It) {
                    return xt.v < It.v ? -jt : xt.v === It.v ? 0 : jt;
                  }).forEach(function(xt, It) {
                    X[It] = xt.v, dt[It] = xt.t;
                  });
                }).bind(null, I, E, this.enumSource[h].sort === "desc" ? 1 : -1)(), i = i.concat(I), c = c.concat(E);
              }
            }
            var J = this.value;
            this.theme.setSelectOptions(this.input, i, c), this.enum_options = i, this.enum_display = c, this.enum_values = i, i.includes(J) || this.jsoneditor.options.enum_source_value_auto_select !== !1 ? (this.input.value = J, this.value = J) : (this.input.value = i[0], this.value = this.typecast(i[0] || ""), this.parent && !this.watchLoop ? this.parent.onChildEditorChange(this) : this.jsoneditor.onChange(), this.jsoneditor.notifyWatchers(this.path));
          }
          Pn(Fe(n.prototype), "onWatchedFieldChange", this).call(this);
        } }, { key: "enable", value: function() {
          this.always_disabled || (this.input.disabled = !1, Pn(Fe(n.prototype), "enable", this).call(this));
        } }, { key: "disable", value: function(t) {
          t && (this.always_disabled = !0), this.input.disabled = !0, Pn(Fe(n.prototype), "disable", this).call(this, t);
        } }, { key: "destroy", value: function() {
          this.label && this.label.parentNode && this.label.parentNode.removeChild(this.label), this.description && this.description.parentNode && this.description.parentNode.removeChild(this.description), this.input && this.input.parentNode && this.input.parentNode.removeChild(this.input), Pn(Fe(n.prototype), "destroy", this).call(this);
        } }, { key: "showValidationErrors", value: function(t) {
          var e = this, i = this.jsoneditor.options.show_errors, c = i === "change" || i === "interaction";
          if ((i !== "never" || this.is_dirty) && (!c || this.is_dirty)) {
            var h = t.reduce(function(b, k) {
              return k.path === e.path && b.push(k.message), b;
            }, []);
            h.length ? this.theme.addInputError(this.input, "".concat(h.join(". "), ".")) : this.theme.removeInputError(this.input);
          }
        } }]) && Qu(r.prototype, s), Object.defineProperty(r, "prototype", { writable: !1 }), r;
        var r, s;
      }(F);
      function Er(o) {
        return Er = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, Er(o);
      }
      function eh(o, n) {
        for (var r = 0; r < n.length; r++) {
          var s = n[r];
          s.enumerable = s.enumerable || !1, s.configurable = !0, "value" in s && (s.writable = !0), Object.defineProperty(o, nh(s.key), s);
        }
      }
      function nh(o) {
        var n = function(r, s) {
          if (Er(r) != "object" || !r) return r;
          var t = r[Symbol.toPrimitive];
          if (t !== void 0) {
            var e = t.call(r, "string");
            if (Er(e) != "object") return e;
            throw new TypeError("@@toPrimitive must return a primitive value.");
          }
          return String(r);
        }(o);
        return Er(n) == "symbol" ? n : n + "";
      }
      function rh(o, n, r) {
        return n = De(n), function(s, t) {
          if (t && (Er(t) === "object" || typeof t == "function")) return t;
          if (t !== void 0) throw new TypeError("Derived constructors may only return object or undefined");
          return function(e) {
            if (e === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
          }(s);
        }(o, Da() ? Reflect.construct(n, r || [], De(o).constructor) : n.apply(o, r));
      }
      function Da() {
        try {
          var o = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {
          }));
        } catch {
        }
        return (Da = function() {
          return !!o;
        })();
      }
      function Tn() {
        return Tn = typeof Reflect < "u" && Reflect.get ? Reflect.get.bind() : function(o, n, r) {
          var s = function(e, i) {
            for (; !Object.prototype.hasOwnProperty.call(e, i) && (e = De(e)) !== null; ) ;
            return e;
          }(o, n);
          if (s) {
            var t = Object.getOwnPropertyDescriptor(s, n);
            return t.get ? t.get.call(arguments.length < 3 ? o : r) : t.value;
          }
        }, Tn.apply(this, arguments);
      }
      function De(o) {
        return De = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(n) {
          return n.__proto__ || Object.getPrototypeOf(n);
        }, De(o);
      }
      function Do(o, n) {
        return Do = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(r, s) {
          return r.__proto__ = s, r;
        }, Do(o, n);
      }
      var Ma = function(o) {
        function n() {
          return function(t, e) {
            if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
          }(this, n), rh(this, n, arguments);
        }
        return function(t, e) {
          if (typeof e != "function" && e !== null) throw new TypeError("Super expression must either be null or a function");
          t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && Do(t, e);
        }(n, o), r = n, (s = [{ key: "setValue", value: function(t, e) {
          if (t = this.applyConstFilter(t), this.choices_instance) {
            var i = this.typecast(t || "");
            if (this.enum_values.includes(i) || (i = this.enum_values[0]), this.value === i) return;
            e ? this.is_dirty = !1 : this.jsoneditor.options.show_errors === "change" && (this.is_dirty = !0), this.input.value = this.enum_options[this.enum_values.indexOf(i)], this.choices_instance.setChoiceByValue(this.input.value), this.value = i, this.onChange();
          } else Tn(De(n.prototype), "setValue", this).call(this, t, e);
        } }, { key: "afterInputReady", value: function() {
          if (window.Choices && !this.choices_instance) {
            var t = this.expandCallbacks("choices", v({}, this.defaults.options.choices || {}, this.options.choices || {}));
            this.choices_instance = new window.Choices(this.input, t);
          }
          Tn(De(n.prototype), "afterInputReady", this).call(this);
        } }, { key: "onWatchedFieldChange", value: function() {
          var t = this;
          if (Tn(De(n.prototype), "onWatchedFieldChange", this).call(this), this.choices_instance) {
            var e = this.enum_options.map(function(i, c) {
              return { value: i, label: t.enum_display[c] };
            });
            this.choices_instance.setChoices(e, "value", "label", !0), this.choices_instance.setChoiceByValue("".concat(this.value));
          }
        } }, { key: "enable", value: function() {
          !this.always_disabled && this.choices_instance && this.choices_instance.enable(), Tn(De(n.prototype), "enable", this).call(this);
        } }, { key: "disable", value: function(t) {
          this.choices_instance && this.choices_instance.disable(), Tn(De(n.prototype), "disable", this).call(this, t);
        } }, { key: "destroy", value: function() {
          this.choices_instance && (this.choices_instance.destroy(), this.choices_instance = null), Tn(De(n.prototype), "destroy", this).call(this);
        } }]) && eh(r.prototype, s), Object.defineProperty(r, "prototype", { writable: !1 }), r;
        var r, s;
      }(gi);
      function Xn(o) {
        return Xn = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, Xn(o);
      }
      function ih(o, n) {
        for (var r = 0; r < n.length; r++) {
          var s = n[r];
          s.enumerable = s.enumerable || !1, s.configurable = !0, "value" in s && (s.writable = !0), Object.defineProperty(o, oh(s.key), s);
        }
      }
      function oh(o) {
        var n = function(r, s) {
          if (Xn(r) != "object" || !r) return r;
          var t = r[Symbol.toPrimitive];
          if (t !== void 0) {
            var e = t.call(r, "string");
            if (Xn(e) != "object") return e;
            throw new TypeError("@@toPrimitive must return a primitive value.");
          }
          return String(r);
        }(o);
        return Xn(n) == "symbol" ? n : n + "";
      }
      function sh(o, n, r) {
        return n = Ln(n), function(s, t) {
          if (t && (Xn(t) === "object" || typeof t == "function")) return t;
          if (t !== void 0) throw new TypeError("Derived constructors may only return object or undefined");
          return function(e) {
            if (e === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
          }(s);
        }(o, Va() ? Reflect.construct(n, r || [], Ln(o).constructor) : n.apply(o, r));
      }
      function Va() {
        try {
          var o = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {
          }));
        } catch {
        }
        return (Va = function() {
          return !!o;
        })();
      }
      function _i() {
        return _i = typeof Reflect < "u" && Reflect.get ? Reflect.get.bind() : function(o, n, r) {
          var s = function(e, i) {
            for (; !Object.prototype.hasOwnProperty.call(e, i) && (e = Ln(e)) !== null; ) ;
            return e;
          }(o, n);
          if (s) {
            var t = Object.getOwnPropertyDescriptor(s, n);
            return t.get ? t.get.call(arguments.length < 3 ? o : r) : t.value;
          }
        }, _i.apply(this, arguments);
      }
      function Ln(o) {
        return Ln = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(n) {
          return n.__proto__ || Object.getPrototypeOf(n);
        }, Ln(o);
      }
      function Mo(o, n) {
        return Mo = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(r, s) {
          return r.__proto__ = s, r;
        }, Mo(o, n);
      }
      Ma.rules = { ".choices > *": "box-sizing:border-box" };
      var ah = function(o) {
        function n() {
          return function(t, e) {
            if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
          }(this, n), sh(this, n, arguments);
        }
        return function(t, e) {
          if (typeof e != "function" && e !== null) throw new TypeError("Super expression must either be null or a function");
          t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && Mo(t, e);
        }(n, o), r = n, (s = [{ key: "build", value: function() {
          if (_i(Ln(n.prototype), "build", this).call(this), this.input && (this.schema.max && typeof this.schema.max == "string" && this.input.setAttribute("max", this.schema.max), this.schema.min && typeof this.schema.max == "string" && this.input.setAttribute("min", this.schema.min), window.flatpickr && Xn(this.options.flatpickr) === "object")) {
            this.options.flatpickr.enableTime = this.schema.format !== "date", this.options.flatpickr.noCalendar = this.schema.format === "time", this.schema.type === "integer" && (this.options.flatpickr.mode = "single"), this.input.setAttribute("data-input", "");
            var t = this.input;
            if (this.options.flatpickr.wrap === !0) {
              var e = [];
              if (this.options.flatpickr.showToggleButton !== !1) {
                var i = this.getButton("", this.schema.format === "time" ? "time" : "calendar", "flatpickr_toggle_button");
                i.setAttribute("data-toggle", ""), e.push(i);
              }
              if (this.options.flatpickr.showClearButton !== !1) {
                var c = this.getButton("", "clear", "flatpickr_clear_button");
                c.setAttribute("data-clear", ""), e.push(c);
              }
              var h = this.input.parentNode, b = this.input.nextSibling, k = this.theme.getInputGroup(this.input, e);
              k !== void 0 ? (this.options.flatpickr.inline = !1, h.insertBefore(k, b), t = k) : this.options.flatpickr.wrap = !1;
            }
            this.flatpickr = window.flatpickr(t, this.options.flatpickr), this.options.flatpickr.inline === !0 && this.options.flatpickr.inlineHideInput === !0 && this.input.setAttribute("type", "hidden");
          }
        } }, { key: "getValue", value: function() {
          if (this.dependenciesFulfilled) {
            if (this.schema.type === "string") return this.value;
            if (this.value !== "" && this.value !== void 0) {
              var t = this.schema.format === "time" ? "1970-01-01 ".concat(this.value) : this.value;
              return parseInt(new Date(t).getTime() / 1e3);
            }
          }
        } }, { key: "setValue", value: function(t, e, i) {
          if (t = this.applyConstFilter(t), this.schema.type === "string") _i(Ln(n.prototype), "setValue", this).call(this, t, e, i), this.flatpickr && this.flatpickr.setDate(t);
          else if (t > 0) {
            var c = new Date(1e3 * t), h = c.getFullYear(), b = this.zeroPad(c.getMonth() + 1), k = this.zeroPad(c.getDate()), E = this.zeroPad(c.getHours()), I = this.zeroPad(c.getMinutes()), $ = this.zeroPad(c.getSeconds()), J = [h, b, k].join("-"), X = [E, I, $].join(":"), dt = "".concat(J, "T").concat(X);
            this.schema.format === "date" ? dt = J : this.schema.format === "time" && (dt = X), this.input.value = dt, this.refreshValue(), this.flatpickr && this.flatpickr.setDate(dt);
          }
        } }, { key: "destroy", value: function() {
          this.flatpickr && this.flatpickr.destroy(), this.flatpickr = null, _i(Ln(n.prototype), "destroy", this).call(this);
        } }, { key: "zeroPad", value: function(t) {
          return "0".concat(t).slice(-2);
        } }]) && ih(r.prototype, s), Object.defineProperty(r, "prototype", { writable: !1 }), r;
        var r, s;
      }(lt);
      function Sr(o) {
        return Sr = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, Sr(o);
      }
      function lh(o, n) {
        for (var r = 0; r < n.length; r++) {
          var s = n[r];
          s.enumerable = s.enumerable || !1, s.configurable = !0, "value" in s && (s.writable = !0), Object.defineProperty(o, ch(s.key), s);
        }
      }
      function ch(o) {
        var n = function(r, s) {
          if (Sr(r) != "object" || !r) return r;
          var t = r[Symbol.toPrimitive];
          if (t !== void 0) {
            var e = t.call(r, "string");
            if (Sr(e) != "object") return e;
            throw new TypeError("@@toPrimitive must return a primitive value.");
          }
          return String(r);
        }(o);
        return Sr(n) == "symbol" ? n : n + "";
      }
      function uh(o, n, r) {
        return n = Me(n), function(s, t) {
          if (t && (Sr(t) === "object" || typeof t == "function")) return t;
          if (t !== void 0) throw new TypeError("Derived constructors may only return object or undefined");
          return function(e) {
            if (e === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
          }(s);
        }(o, Ha() ? Reflect.construct(n, r || [], Me(o).constructor) : n.apply(o, r));
      }
      function Ha() {
        try {
          var o = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {
          }));
        } catch {
        }
        return (Ha = function() {
          return !!o;
        })();
      }
      function An() {
        return An = typeof Reflect < "u" && Reflect.get ? Reflect.get.bind() : function(o, n, r) {
          var s = function(e, i) {
            for (; !Object.prototype.hasOwnProperty.call(e, i) && (e = Me(e)) !== null; ) ;
            return e;
          }(o, n);
          if (s) {
            var t = Object.getOwnPropertyDescriptor(s, n);
            return t.get ? t.get.call(arguments.length < 3 ? o : r) : t.value;
          }
        }, An.apply(this, arguments);
      }
      function Me(o) {
        return Me = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(n) {
          return n.__proto__ || Object.getPrototypeOf(n);
        }, Me(o);
      }
      function Vo(o, n) {
        return Vo = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(r, s) {
          return r.__proto__ = s, r;
        }, Vo(o, n);
      }
      var hh = function(o) {
        function n() {
          return function(t, e) {
            if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
          }(this, n), uh(this, n, arguments);
        }
        return function(t, e) {
          if (typeof e != "function" && e !== null) throw new TypeError("Super expression must either be null or a function");
          t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && Vo(t, e);
        }(n, o), r = n, (s = [{ key: "register", value: function() {
          if (this.editors) {
            for (var t = 0; t < this.editors.length; t++) this.editors[t] && this.editors[t].unregister();
            this.editors[this.currentEditor] && this.editors[this.currentEditor].register();
          }
          An(Me(n.prototype), "register", this).call(this);
        } }, { key: "unregister", value: function() {
          if (An(Me(n.prototype), "unregister", this).call(this), this.editors) for (var t = 0; t < this.editors.length; t++) this.editors[t] && this.editors[t].unregister();
        } }, { key: "getNumColumns", value: function() {
          return this.editors[this.currentEditor] ? Math.max(this.editors[this.currentEditor].getNumColumns(), 4) : 4;
        } }, { key: "enable", value: function() {
          if (this.editors) for (var t = 0; t < this.editors.length; t++) this.editors[t] && this.editors[t].enable();
          An(Me(n.prototype), "enable", this).call(this);
        } }, { key: "disable", value: function() {
          if (this.editors) for (var t = 0; t < this.editors.length; t++) this.editors[t] && this.editors[t].disable();
          An(Me(n.prototype), "disable", this).call(this);
        } }, { key: "switchEditor", value: function() {
          var t = this, e = this.getWatchedFieldValues();
          if (e) {
            var i = document.location.origin + document.location.pathname + this.template(e);
            this.editors[this.refs[i]] || this.buildChildEditor(i), this.currentEditor = this.refs[i], this.register(), this.editors.forEach(function(c, h) {
              c && (t.currentEditor === h ? c.container.style.display = "" : c.container.style.display = "none");
            }), this.refreshValue(), this.onChange(!0);
          }
        } }, { key: "buildChildEditor", value: function(t) {
          this.refs[t] = this.editors.length;
          var e = this.theme.getChildEditorHolder();
          this.editor_holder.appendChild(e);
          var i = v({}, this.schema, this.jsoneditor.refs[t]), c = this.jsoneditor.getEditorClass(i, this.jsoneditor), h = this.jsoneditor.createEditor(c, { jsoneditor: this.jsoneditor, schema: i, container: e, path: this.path, parent: this, required: !0 });
          this.editors.push(h), h.preBuild(), h.build(), h.postBuild();
        } }, { key: "preBuild", value: function() {
          var t;
          for (this.refs = {}, this.editors = [], this.currentEditor = "", t = 0; t < this.schema.links.length; t++) if (this.schema.links[t].rel.toLowerCase() === "describedby") {
            this.template = this.jsoneditor.compileTemplate(this.schema.links[t].href, this.template_engine);
            break;
          }
          this.schema.links = this.schema.links.slice(0, t).concat(this.schema.links.slice(t + 1)), this.schema.links.length === 0 && delete this.schema.links, this.baseSchema = v({}, this.schema);
        } }, { key: "build", value: function() {
          this.editor_holder = document.createElement("div"), this.container.appendChild(this.editor_holder), this.switchEditor();
        } }, { key: "onWatchedFieldChange", value: function() {
          this.switchEditor();
        } }, { key: "onChildEditorChange", value: function(t, e) {
          this.editors[this.currentEditor] && this.refreshValue(), An(Me(n.prototype), "onChildEditorChange", this).call(this, t, e);
        } }, { key: "refreshValue", value: function() {
          this.editors[this.currentEditor] && (this.value = this.editors[this.currentEditor].getValue());
        } }, { key: "setValue", value: function(t, e) {
          t = this.applyConstFilter(t), this.editors[this.currentEditor] && (this.editors[this.currentEditor].setValue(t, e), this.refreshValue(), this.onChange());
        } }, { key: "destroy", value: function() {
          this.editors.forEach(function(t) {
            t && t.destroy();
          }), this.editor_holder && this.editor_holder.parentNode && this.editor_holder.parentNode.removeChild(this.editor_holder), An(Me(n.prototype), "destroy", this).call(this);
        } }, { key: "showValidationErrors", value: function(t) {
          this.editors.forEach(function(e) {
            e && e.showValidationErrors(t);
          });
        } }]) && lh(r.prototype, s), Object.defineProperty(r, "prototype", { writable: !1 }), r;
        var r, s;
      }(F);
      function tr(o) {
        return tr = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, tr(o);
      }
      function za(o, n) {
        (n == null || n > o.length) && (n = o.length);
        for (var r = 0, s = new Array(n); r < n; r++) s[r] = o[r];
        return s;
      }
      function dh(o, n) {
        for (var r = 0; r < n.length; r++) {
          var s = n[r];
          s.enumerable = s.enumerable || !1, s.configurable = !0, "value" in s && (s.writable = !0), Object.defineProperty(o, ph(s.key), s);
        }
      }
      function ph(o) {
        var n = function(r, s) {
          if (tr(r) != "object" || !r) return r;
          var t = r[Symbol.toPrimitive];
          if (t !== void 0) {
            var e = t.call(r, "string");
            if (tr(e) != "object") return e;
            throw new TypeError("@@toPrimitive must return a primitive value.");
          }
          return String(r);
        }(o);
        return tr(n) == "symbol" ? n : n + "";
      }
      function fh(o, n, r) {
        return n = Rn(n), function(s, t) {
          if (t && (tr(t) === "object" || typeof t == "function")) return t;
          if (t !== void 0) throw new TypeError("Derived constructors may only return object or undefined");
          return function(e) {
            if (e === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
          }(s);
        }(o, qa() ? Reflect.construct(n, r || [], Rn(o).constructor) : n.apply(o, r));
      }
      function qa() {
        try {
          var o = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {
          }));
        } catch {
        }
        return (qa = function() {
          return !!o;
        })();
      }
      function wi() {
        return wi = typeof Reflect < "u" && Reflect.get ? Reflect.get.bind() : function(o, n, r) {
          var s = function(e, i) {
            for (; !Object.prototype.hasOwnProperty.call(e, i) && (e = Rn(e)) !== null; ) ;
            return e;
          }(o, n);
          if (s) {
            var t = Object.getOwnPropertyDescriptor(s, n);
            return t.get ? t.get.call(arguments.length < 3 ? o : r) : t.value;
          }
        }, wi.apply(this, arguments);
      }
      function Rn(o) {
        return Rn = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(n) {
          return n.__proto__ || Object.getPrototypeOf(n);
        }, Rn(o);
      }
      function Ho(o, n) {
        return Ho = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(r, s) {
          return r.__proto__ = s, r;
        }, Ho(o, n);
      }
      var yh = function(o) {
        function n() {
          return function(t, e) {
            if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
          }(this, n), fh(this, n, arguments);
        }
        return function(t, e) {
          if (typeof e != "function" && e !== null) throw new TypeError("Super expression must either be null or a function");
          t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && Ho(t, e);
        }(n, o), r = n, (s = [{ key: "getNumColumns", value: function() {
          return 4;
        } }, { key: "build", value: function() {
          var t = this;
          this.title = this.header = this.label = this.theme.getFormInputLabel(this.getTitle(), this.isRequired()), this.container.appendChild(this.title), this.options.enum_titles = this.options.enum_titles || [], this.enforceConstEnabled && this.schema.const ? this.enum = [this.schema.const] : this.enum = this.schema.enum, this.selected = 0, this.select_options = [], this.html_values = [];
          for (var e = 0; e < this.enum.length; e++) this.select_options[e] = this.options.enum_titles[e] || "Value ".concat(e + 1), this.html_values[e] = this.getHTML(this.enum[e]);
          this.switcher = this.theme.getSwitcher(this.select_options), this.container.appendChild(this.switcher), this.display_area = this.theme.getIndentedPanel(), this.container.appendChild(this.display_area), this.options.hide_display && (this.display_area.style.display = "none"), this.switcher.addEventListener("change", function(i) {
            t.selected = t.select_options.indexOf(i.currentTarget.value), t.value = t.enum[t.selected], t.refreshValue(), t.onChange(!0);
          }), this.value = this.enum[0], this.refreshValue(), this.enum.length === 1 && (this.switcher.style.display = "none");
        } }, { key: "refreshValue", value: function() {
          var t = this;
          if (this.enum) {
            this.selected = -1;
            var e = JSON.stringify(this.value);
            this.enum.forEach(function(i, c) {
              if (e === JSON.stringify(i)) return t.selected = c, !1;
            }), this.selected < 0 ? this.setValue(this.enum[0]) : (this.switcher.value = this.select_options[this.selected], this.display_area.innerHTML = this.html_values[this.selected]);
          }
        } }, { key: "enable", value: function() {
          this.always_disabled || (this.switcher.disabled = !1, wi(Rn(n.prototype), "enable", this).call(this));
        } }, { key: "disable", value: function(t) {
          t && (this.always_disabled = !0), this.switcher.disabled = !0, wi(Rn(n.prototype), "disable", this).call(this);
        } }, { key: "getHTML", value: function(t) {
          var e, i, c = this;
          if (t === null) return "<em>null</em>";
          if (tr(t) === "object") {
            var h = "";
            return e = t, i = function(b, k) {
              var E = c.getHTML(k);
              Array.isArray(t) || (E = "<div><em>".concat(b, "</em>: ").concat(E, "</div>")), h += "<li>".concat(E, "</li>");
            }, Array.isArray(e) || typeof e.length == "number" && e.length > 0 && e.length - 1 in e ? Array.from(e).forEach(function(b, k) {
              return i(k, b);
            }) : Object.entries(e).forEach(function(b) {
              var k, E, I = (E = 2, function(X) {
                if (Array.isArray(X)) return X;
              }(k = b) || function(X, dt) {
                var jt = X == null ? null : typeof Symbol < "u" && X[Symbol.iterator] || X["@@iterator"];
                if (jt != null) {
                  var xt, It, Vt, $t, vt = [], kt = !0, Jt = !1;
                  try {
                    if (Vt = (jt = jt.call(X)).next, dt === 0) {
                      if (Object(jt) !== jt) return;
                      kt = !1;
                    } else for (; !(kt = (xt = Vt.call(jt)).done) && (vt.push(xt.value), vt.length !== dt); kt = !0) ;
                  } catch (oe) {
                    Jt = !0, It = oe;
                  } finally {
                    try {
                      if (!kt && jt.return != null && ($t = jt.return(), Object($t) !== $t)) return;
                    } finally {
                      if (Jt) throw It;
                    }
                  }
                  return vt;
                }
              }(k, E) || function(X, dt) {
                if (X) {
                  if (typeof X == "string") return za(X, dt);
                  var jt = Object.prototype.toString.call(X).slice(8, -1);
                  return jt === "Object" && X.constructor && (jt = X.constructor.name), jt === "Map" || jt === "Set" ? Array.from(X) : jt === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(jt) ? za(X, dt) : void 0;
                }
              }(k, E) || function() {
                throw new TypeError(`Invalid attempt to destructure non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`);
              }()), $ = I[0], J = I[1];
              return i($, J);
            }), h = Array.isArray(t) ? "<ol>".concat(h, "</ol>") : "<ul style='margin-top:0;margin-bottom:0;padding-top:0;padding-bottom:0;'>".concat(h, "</ul>");
          }
          return typeof t == "boolean" ? t ? "true" : "false" : typeof t == "string" ? t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;") : t;
        } }, { key: "setValue", value: function(t) {
          t = this.applyConstFilter(t), this.value !== t && (this.value = t, this.refreshValue(), this.onChange());
        } }, { key: "destroy", value: function() {
          this.display_area && this.display_area.parentNode && this.display_area.parentNode.removeChild(this.display_area), this.title && this.title.parentNode && this.title.parentNode.removeChild(this.title), this.switcher && this.switcher.parentNode && this.switcher.parentNode.removeChild(this.switcher), wi(Rn(n.prototype), "destroy", this).call(this);
        } }]) && dh(r.prototype, s), Object.defineProperty(r, "prototype", { writable: !1 }), r;
        var r, s;
      }(F);
      function er(o) {
        return er = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, er(o);
      }
      function mh(o, n) {
        for (var r = 0; r < n.length; r++) {
          var s = n[r];
          s.enumerable = s.enumerable || !1, s.configurable = !0, "value" in s && (s.writable = !0), Object.defineProperty(o, bh(s.key), s);
        }
      }
      function bh(o) {
        var n = function(r, s) {
          if (er(r) != "object" || !r) return r;
          var t = r[Symbol.toPrimitive];
          if (t !== void 0) {
            var e = t.call(r, "string");
            if (er(e) != "object") return e;
            throw new TypeError("@@toPrimitive must return a primitive value.");
          }
          return String(r);
        }(o);
        return er(n) == "symbol" ? n : n + "";
      }
      function vh(o, n, r) {
        return n = Ve(n), function(s, t) {
          if (t && (er(t) === "object" || typeof t == "function")) return t;
          if (t !== void 0) throw new TypeError("Derived constructors may only return object or undefined");
          return function(e) {
            if (e === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
          }(s);
        }(o, Ua() ? Reflect.construct(n, r || [], Ve(o).constructor) : n.apply(o, r));
      }
      function Ua() {
        try {
          var o = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {
          }));
        } catch {
        }
        return (Ua = function() {
          return !!o;
        })();
      }
      function In() {
        return In = typeof Reflect < "u" && Reflect.get ? Reflect.get.bind() : function(o, n, r) {
          var s = function(e, i) {
            for (; !Object.prototype.hasOwnProperty.call(e, i) && (e = Ve(e)) !== null; ) ;
            return e;
          }(o, n);
          if (s) {
            var t = Object.getOwnPropertyDescriptor(s, n);
            return t.get ? t.get.call(arguments.length < 3 ? o : r) : t.value;
          }
        }, In.apply(this, arguments);
      }
      function Ve(o) {
        return Ve = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(n) {
          return n.__proto__ || Object.getPrototypeOf(n);
        }, Ve(o);
      }
      function zo(o, n) {
        return zo = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(r, s) {
          return r.__proto__ = s, r;
        }, zo(o, n);
      }
      var gh = function(o) {
        function n() {
          return function(t, e) {
            if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
          }(this, n), vh(this, n, arguments);
        }
        return function(t, e) {
          if (typeof e != "function" && e !== null) throw new TypeError("Super expression must either be null or a function");
          t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && zo(t, e);
        }(n, o), r = n, (s = [{ key: "register", value: function() {
          In(Ve(n.prototype), "register", this).call(this), this.input && this.jsoneditor.options.use_name_attributes && this.input.setAttribute("name", this.formname);
        } }, { key: "unregister", value: function() {
          In(Ve(n.prototype), "unregister", this).call(this), this.input && this.input.removeAttribute("name");
        } }, { key: "setValue", value: function(t, e, i) {
          if (t = this.applyConstFilter(t), (!this.template || i) && (t == null ? t = "" : er(t) === "object" ? t = JSON.stringify(t) : typeof t != "string" && (t = "".concat(t)), t !== this.serialized)) {
            var c = this.sanitize(t);
            if (this.input.value !== c) {
              this.input.value = c;
              var h = i || this.getValue() !== t;
              this.refreshValue(), e ? this.is_dirty = !1 : this.jsoneditor.options.show_errors === "change" && (this.is_dirty = !0), this.adjust_height && this.adjust_height(this.input), this.onChange(h);
            }
          }
        } }, { key: "getNumColumns", value: function() {
          return 2;
        } }, { key: "enable", value: function() {
          In(Ve(n.prototype), "enable", this).call(this);
        } }, { key: "disable", value: function() {
          In(Ve(n.prototype), "disable", this).call(this);
        } }, { key: "refreshValue", value: function() {
          this.value = this.input.value, typeof this.value != "string" && (this.value = ""), this.serialized = this.value;
        } }, { key: "destroy", value: function() {
          this.template = null, this.input && this.input.parentNode && this.input.parentNode.removeChild(this.input), this.label && this.label.parentNode && this.label.parentNode.removeChild(this.label), this.description && this.description.parentNode && this.description.parentNode.removeChild(this.description), In(Ve(n.prototype), "destroy", this).call(this);
        } }, { key: "sanitize", value: function(t) {
          return t;
        } }, { key: "onWatchedFieldChange", value: function() {
          var t;
          this.template && (t = this.getWatchedFieldValues(), this.setValue(this.template(t), !1, !0)), In(Ve(n.prototype), "onWatchedFieldChange", this).call(this);
        } }, { key: "build", value: function() {
          if (this.format = this.schema.format, !this.format && this.options.default_format && (this.format = this.options.default_format), this.options.format && (this.format = this.options.format), this.input_type = "hidden", this.input = this.theme.getFormInputField(this.input_type), this.format && this.input.setAttribute("data-schemaformat", this.format), this.container.appendChild(this.input), this.schema.template) {
            var t = this.expandCallbacks("template", { template: this.schema.template });
            typeof t.template == "function" ? this.template = t.template : this.template = this.jsoneditor.compileTemplate(this.schema.template, this.template_engine), this.refreshValue();
          } else this.refreshValue();
        } }]) && mh(r.prototype, s), Object.defineProperty(r, "prototype", { writable: !1 }), r;
        var r, s;
      }(F);
      function Pr(o) {
        return Pr = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, Pr(o);
      }
      function _h(o, n) {
        for (var r = 0; r < n.length; r++) {
          var s = n[r];
          s.enumerable = s.enumerable || !1, s.configurable = !0, "value" in s && (s.writable = !0), Object.defineProperty(o, wh(s.key), s);
        }
      }
      function wh(o) {
        var n = function(r, s) {
          if (Pr(r) != "object" || !r) return r;
          var t = r[Symbol.toPrimitive];
          if (t !== void 0) {
            var e = t.call(r, "string");
            if (Pr(e) != "object") return e;
            throw new TypeError("@@toPrimitive must return a primitive value.");
          }
          return String(r);
        }(o);
        return Pr(n) == "symbol" ? n : n + "";
      }
      function jh(o, n, r) {
        return n = Wi(n), function(s, t) {
          if (t && (Pr(t) === "object" || typeof t == "function")) return t;
          if (t !== void 0) throw new TypeError("Derived constructors may only return object or undefined");
          return function(e) {
            if (e === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
          }(s);
        }(o, $a() ? Reflect.construct(n, r || [], Wi(o).constructor) : n.apply(o, r));
      }
      function $a() {
        try {
          var o = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {
          }));
        } catch {
        }
        return ($a = function() {
          return !!o;
        })();
      }
      function Wi(o) {
        return Wi = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(n) {
          return n.__proto__ || Object.getPrototypeOf(n);
        }, Wi(o);
      }
      function qo(o, n) {
        return qo = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(r, s) {
          return r.__proto__ = s, r;
        }, qo(o, n);
      }
      var kh = function(o) {
        function n() {
          return function(t, e) {
            if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
          }(this, n), jh(this, n, arguments);
        }
        return function(t, e) {
          if (typeof e != "function" && e !== null) throw new TypeError("Super expression must either be null or a function");
          t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && qo(t, e);
        }(n, o), r = n, (s = [{ key: "build", value: function() {
          this.options.compact = !1, this.header = this.label = this.theme.getLabelLike(this.getTitle()), this.description = this.theme.getDescription(this.schema.description || ""), this.control = this.theme.getFormControl(this.label, this.description, null), this.container.appendChild(this.control);
        } }, { key: "getTitle", value: function() {
          return this.translateProperty(this.schema.title);
        } }, { key: "getNumColumns", value: function() {
          return 12;
        } }, { key: "disable", value: function() {
          return !1;
        } }, { key: "enable", value: function() {
          return !1;
        } }]) && _h(r.prototype, s), Object.defineProperty(r, "prototype", { writable: !1 }), r;
        var r, s;
      }(Ba);
      function Tr(o) {
        return Tr = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, Tr(o);
      }
      function xh(o, n) {
        for (var r = 0; r < n.length; r++) {
          var s = n[r];
          s.enumerable = s.enumerable || !1, s.configurable = !0, "value" in s && (s.writable = !0), Object.defineProperty(o, Oh(s.key), s);
        }
      }
      function Oh(o) {
        var n = function(r, s) {
          if (Tr(r) != "object" || !r) return r;
          var t = r[Symbol.toPrimitive];
          if (t !== void 0) {
            var e = t.call(r, "string");
            if (Tr(e) != "object") return e;
            throw new TypeError("@@toPrimitive must return a primitive value.");
          }
          return String(r);
        }(o);
        return Tr(n) == "symbol" ? n : n + "";
      }
      function Ch(o, n, r) {
        return n = Lr(n), function(s, t) {
          if (t && (Tr(t) === "object" || typeof t == "function")) return t;
          if (t !== void 0) throw new TypeError("Derived constructors may only return object or undefined");
          return function(e) {
            if (e === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
          }(s);
        }(o, Ga() ? Reflect.construct(n, r || [], Lr(o).constructor) : n.apply(o, r));
      }
      function Ga() {
        try {
          var o = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {
          }));
        } catch {
        }
        return (Ga = function() {
          return !!o;
        })();
      }
      function Uo() {
        return Uo = typeof Reflect < "u" && Reflect.get ? Reflect.get.bind() : function(o, n, r) {
          var s = function(e, i) {
            for (; !Object.prototype.hasOwnProperty.call(e, i) && (e = Lr(e)) !== null; ) ;
            return e;
          }(o, n);
          if (s) {
            var t = Object.getOwnPropertyDescriptor(s, n);
            return t.get ? t.get.call(arguments.length < 3 ? o : r) : t.value;
          }
        }, Uo.apply(this, arguments);
      }
      function Lr(o) {
        return Lr = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(n) {
          return n.__proto__ || Object.getPrototypeOf(n);
        }, Lr(o);
      }
      function $o(o, n) {
        return $o = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(r, s) {
          return r.__proto__ = s, r;
        }, $o(o, n);
      }
      var Ja = function(o) {
        function n() {
          return function(t, e) {
            if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
          }(this, n), Ch(this, n, arguments);
        }
        return function(t, e) {
          if (typeof e != "function" && e !== null) throw new TypeError("Super expression must either be null or a function");
          t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && $o(t, e);
        }(n, o), r = n, (s = [{ key: "build", value: function() {
          if (Uo(Lr(n.prototype), "build", this).call(this), this.schema.minimum !== void 0) {
            var t = this.schema.minimum;
            this.schema.exclusiveMinimum !== void 0 && (t += 1), this.input.setAttribute("min", t);
          }
          if (this.schema.maximum !== void 0) {
            var e = this.schema.maximum;
            this.schema.exclusiveMaximum !== void 0 && (e -= 1), this.input.setAttribute("max", e);
          }
          if (this.schema.step !== void 0) {
            var i = this.schema.step || 1;
            this.input.setAttribute("step", i);
          }
          this.setInputAttributes(["maxlength", "pattern", "readonly", "min", "max", "step"]);
        } }, { key: "getNumColumns", value: function() {
          return 2;
        } }, { key: "getValue", value: function() {
          if (this.dependenciesFulfilled) return this.schema.default || this.jsoneditor.options.use_default_values || this.value !== "" ? function(t) {
            if (t == null) return !1;
            var e = t.match(S), i = parseFloat(t);
            return e !== null && !isNaN(i) && isFinite(i);
          }(this.value) ? parseFloat(this.value) : this.value : void (this.shouldBeUnset() && (this.input.value = ""));
        } }]) && xh(r.prototype, s), Object.defineProperty(r, "prototype", { writable: !1 }), r;
        var r, s;
      }(lt);
      function Ar(o) {
        return Ar = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, Ar(o);
      }
      function Eh(o, n) {
        for (var r = 0; r < n.length; r++) {
          var s = n[r];
          s.enumerable = s.enumerable || !1, s.configurable = !0, "value" in s && (s.writable = !0), Object.defineProperty(o, Sh(s.key), s);
        }
      }
      function Sh(o) {
        var n = function(r, s) {
          if (Ar(r) != "object" || !r) return r;
          var t = r[Symbol.toPrimitive];
          if (t !== void 0) {
            var e = t.call(r, "string");
            if (Ar(e) != "object") return e;
            throw new TypeError("@@toPrimitive must return a primitive value.");
          }
          return String(r);
        }(o);
        return Ar(n) == "symbol" ? n : n + "";
      }
      function Ph(o, n, r) {
        return n = Ki(n), function(s, t) {
          if (t && (Ar(t) === "object" || typeof t == "function")) return t;
          if (t !== void 0) throw new TypeError("Derived constructors may only return object or undefined");
          return function(e) {
            if (e === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
          }(s);
        }(o, Wa() ? Reflect.construct(n, r || [], Ki(o).constructor) : n.apply(o, r));
      }
      function Wa() {
        try {
          var o = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {
          }));
        } catch {
        }
        return (Wa = function() {
          return !!o;
        })();
      }
      function Ki(o) {
        return Ki = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(n) {
          return n.__proto__ || Object.getPrototypeOf(n);
        }, Ki(o);
      }
      function Go(o, n) {
        return Go = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(r, s) {
          return r.__proto__ = s, r;
        }, Go(o, n);
      }
      var Ka = function(o) {
        function n() {
          return function(t, e) {
            if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
          }(this, n), Ph(this, n, arguments);
        }
        return function(t, e) {
          if (typeof e != "function" && e !== null) throw new TypeError("Super expression must either be null or a function");
          t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && Go(t, e);
        }(n, o), r = n, (s = [{ key: "getNumColumns", value: function() {
          return 2;
        } }, { key: "getValue", value: function() {
          if (this.dependenciesFulfilled) return this.schema.default || this.jsoneditor.options.use_default_values || this.value !== "" ? function(t) {
            if (t == null) return !1;
            var e = t.match(P), i = parseInt(t);
            return e !== null && !isNaN(i) && isFinite(i);
          }(this.value) ? parseInt(this.value) : this.value : void this.shouldBeUnset();
        } }]) && Eh(r.prototype, s), Object.defineProperty(r, "prototype", { writable: !1 }), r;
        var r, s;
      }(Ja);
      function Rr(o) {
        return Rr = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, Rr(o);
      }
      function Th(o, n) {
        for (var r = 0; r < n.length; r++) {
          var s = n[r];
          s.enumerable = s.enumerable || !1, s.configurable = !0, "value" in s && (s.writable = !0), Object.defineProperty(o, Lh(s.key), s);
        }
      }
      function Lh(o) {
        var n = function(r, s) {
          if (Rr(r) != "object" || !r) return r;
          var t = r[Symbol.toPrimitive];
          if (t !== void 0) {
            var e = t.call(r, "string");
            if (Rr(e) != "object") return e;
            throw new TypeError("@@toPrimitive must return a primitive value.");
          }
          return String(r);
        }(o);
        return Rr(n) == "symbol" ? n : n + "";
      }
      function Ah(o, n, r) {
        return n = Ir(n), function(s, t) {
          if (t && (Rr(t) === "object" || typeof t == "function")) return t;
          if (t !== void 0) throw new TypeError("Derived constructors may only return object or undefined");
          return function(e) {
            if (e === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
          }(s);
        }(o, Ya() ? Reflect.construct(n, r || [], Ir(o).constructor) : n.apply(o, r));
      }
      function Ya() {
        try {
          var o = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {
          }));
        } catch {
        }
        return (Ya = function() {
          return !!o;
        })();
      }
      function Jo() {
        return Jo = typeof Reflect < "u" && Reflect.get ? Reflect.get.bind() : function(o, n, r) {
          var s = function(e, i) {
            for (; !Object.prototype.hasOwnProperty.call(e, i) && (e = Ir(e)) !== null; ) ;
            return e;
          }(o, n);
          if (s) {
            var t = Object.getOwnPropertyDescriptor(s, n);
            return t.get ? t.get.call(arguments.length < 3 ? o : r) : t.value;
          }
        }, Jo.apply(this, arguments);
      }
      function Ir(o) {
        return Ir = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(n) {
          return n.__proto__ || Object.getPrototypeOf(n);
        }, Ir(o);
      }
      function Wo(o, n) {
        return Wo = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(r, s) {
          return r.__proto__ = s, r;
        }, Wo(o, n);
      }
      var Rh = function(o) {
        function n() {
          return function(t, e) {
            if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
          }(this, n), Ah(this, n, arguments);
        }
        return function(t, e) {
          if (typeof e != "function" && e !== null) throw new TypeError("Super expression must either be null or a function");
          t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && Wo(t, e);
        }(n, o), r = n, (s = [{ key: "preBuild", value: function() {
          if (Jo(Ir(n.prototype), "preBuild", this).call(this), this.schema.options || (this.schema.options = {}), !this.schema.options.cleave) switch (this.format) {
            case "ipv6":
              this.schema.options.cleave = { delimiters: [":"], blocks: [4, 4, 4, 4, 4, 4, 4, 4], uppercase: !0 };
              break;
            case "ipv4":
              this.schema.options.cleave = { delimiters: ["."], blocks: [3, 3, 3, 3], numericOnly: !0 };
          }
          this.options = v(this.options, this.schema.options || {});
        } }]) && Th(r.prototype, s), Object.defineProperty(r, "prototype", { writable: !1 }), r;
        var r, s;
      }(lt);
      function Br(o) {
        return Br = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, Br(o);
      }
      function Ih(o, n) {
        for (var r = 0; r < n.length; r++) {
          var s = n[r];
          s.enumerable = s.enumerable || !1, s.configurable = !0, "value" in s && (s.writable = !0), Object.defineProperty(o, Bh(s.key), s);
        }
      }
      function Bh(o) {
        var n = function(r, s) {
          if (Br(r) != "object" || !r) return r;
          var t = r[Symbol.toPrimitive];
          if (t !== void 0) {
            var e = t.call(r, "string");
            if (Br(e) != "object") return e;
            throw new TypeError("@@toPrimitive must return a primitive value.");
          }
          return String(r);
        }(o);
        return Br(n) == "symbol" ? n : n + "";
      }
      function Nh(o, n, r) {
        return n = He(n), function(s, t) {
          if (t && (Br(t) === "object" || typeof t == "function")) return t;
          if (t !== void 0) throw new TypeError("Derived constructors may only return object or undefined");
          return function(e) {
            if (e === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
          }(s);
        }(o, Za() ? Reflect.construct(n, r || [], He(o).constructor) : n.apply(o, r));
      }
      function Za() {
        try {
          var o = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {
          }));
        } catch {
        }
        return (Za = function() {
          return !!o;
        })();
      }
      function Bn() {
        return Bn = typeof Reflect < "u" && Reflect.get ? Reflect.get.bind() : function(o, n, r) {
          var s = function(e, i) {
            for (; !Object.prototype.hasOwnProperty.call(e, i) && (e = He(e)) !== null; ) ;
            return e;
          }(o, n);
          if (s) {
            var t = Object.getOwnPropertyDescriptor(s, n);
            return t.get ? t.get.call(arguments.length < 3 ? o : r) : t.value;
          }
        }, Bn.apply(this, arguments);
      }
      function He(o) {
        return He = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(n) {
          return n.__proto__ || Object.getPrototypeOf(n);
        }, He(o);
      }
      function Ko(o, n) {
        return Ko = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(r, s) {
          return r.__proto__ = s, r;
        }, Ko(o, n);
      }
      var Fh = function(o) {
        function n() {
          return function(t, e) {
            if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
          }(this, n), Nh(this, n, arguments);
        }
        return function(t, e) {
          if (typeof e != "function" && e !== null) throw new TypeError("Super expression must either be null or a function");
          t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && Ko(t, e);
        }(n, o), r = n, (s = [{ key: "setValue", value: function(t, e, i) {
          t = this.applyConstFilter(t);
          var c = Bn(He(n.prototype), "setValue", this).call(this, t, e, i);
          c !== void 0 && c.changed && this.jodit_instance && this.jodit_instance.setEditorValue(c.value);
        } }, { key: "build", value: function() {
          this.options.format = "textarea", Bn(He(n.prototype), "build", this).call(this), this.input_type = this.schema.format, this.input.setAttribute("data-schemaformat", this.input_type);
        } }, { key: "afterInputReady", value: function() {
          var t, e = this;
          window.Jodit ? (t = this.expandCallbacks("jodit", v({}, { height: 300 }, this.defaults.options.jodit || {}, this.options.jodit || {})), this.jodit_instance = new window.Jodit(this.input, t), (this.schema.readOnly || this.schema.readonly || this.schema.template) && this.jodit_instance.setReadOnly(!0), this.jodit_instance.events.on("change", function() {
            e.value = e.jodit_instance.getEditorValue(), e.is_dirty = !0, e.onChange(!0);
          }), this.theme.afterInputReady(this.input)) : Bn(He(n.prototype), "afterInputReady", this).call(this);
        } }, { key: "getNumColumns", value: function() {
          return 6;
        } }, { key: "enable", value: function() {
          !this.always_disabled && this.jodit_instance && this.jodit_instance.setReadOnly(!1), Bn(He(n.prototype), "enable", this).call(this);
        } }, { key: "disable", value: function(t) {
          this.jodit_instance && this.jodit_instance.setReadOnly(!0), Bn(He(n.prototype), "disable", this).call(this, t);
        } }, { key: "destroy", value: function() {
          this.jodit_instance && (this.jodit_instance.destruct(), this.jodit_instance = null), Bn(He(n.prototype), "destroy", this).call(this);
        } }]) && Ih(r.prototype, s), Object.defineProperty(r, "prototype", { writable: !1 }), r;
        var r, s;
      }(lt);
      function Dh(o, n, r, s) {
        try {
          switch (o.format) {
            case "ipv4":
              (function(t) {
                var e = t.split(".");
                if (e.length !== 4) throw new Error("error_ipv4");
                e.forEach(function(i) {
                  if (isNaN(+i) || +i < 0 || +i > 255) throw new Error("error_ipv4");
                });
              })(n);
              break;
            case "ipv6":
              (function(t) {
                if (!t.match("^(?:(?:(?:[a-fA-F0-9]{1,4}:){6}|(?=(?:[a-fA-F0-9]{0,4}:){2,6}(?:[0-9]{1,3}.){3}[0-9]{1,3}$)(([0-9a-fA-F]{1,4}:){1,5}|:)((:[0-9a-fA-F]{1,4}){1,5}:|:)|::(?:[a-fA-F0-9]{1,4}:){5})(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9]).){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])|(?:[a-fA-F0-9]{1,4}:){7}[a-fA-F0-9]{1,4}|(?=(?:[a-fA-F0-9]{0,4}:){0,7}[a-fA-F0-9]{0,4}$)(([0-9a-fA-F]{1,4}:){1,7}|:)((:[0-9a-fA-F]{1,4}){1,7}|:)|(?:[a-fA-F0-9]{1,4}:){7}:|:(:[a-fA-F0-9]{1,4}){7})$")) throw new Error("error_ipv6");
              })(n);
              break;
            case "hostname":
              (function(t) {
                if (!t.match("(?=^.{4,253}$)(^((?!-)[a-zA-Z0-9-]{0,62}[a-zA-Z0-9].)+[a-zA-Z]{2,63}$)")) throw new Error("error_hostname");
              })(n);
          }
          return [];
        } catch (t) {
          return [{ path: r, property: "format", message: s(t.message) }];
        }
      }
      function Qa(o, n) {
        var r = Object.keys(o);
        if (Object.getOwnPropertySymbols) {
          var s = Object.getOwnPropertySymbols(o);
          n && (s = s.filter(function(t) {
            return Object.getOwnPropertyDescriptor(o, t).enumerable;
          })), r.push.apply(r, s);
        }
        return r;
      }
      function Mh(o, n, r) {
        return (n = Xa(n)) in o ? Object.defineProperty(o, n, { value: r, enumerable: !0, configurable: !0, writable: !0 }) : o[n] = r, o;
      }
      function ze(o) {
        return ze = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, ze(o);
      }
      function ji(o, n) {
        return function(r) {
          if (Array.isArray(r)) return r;
        }(o) || function(r, s) {
          var t = r == null ? null : typeof Symbol < "u" && r[Symbol.iterator] || r["@@iterator"];
          if (t != null) {
            var e, i, c, h, b = [], k = !0, E = !1;
            try {
              if (c = (t = t.call(r)).next, s !== 0) for (; !(k = (e = c.call(t)).done) && (b.push(e.value), b.length !== s); k = !0) ;
            } catch (I) {
              E = !0, i = I;
            } finally {
              try {
                if (!k && t.return != null && (h = t.return(), Object(h) !== h)) return;
              } finally {
                if (E) throw i;
              }
            }
            return b;
          }
        }(o, n) || Yo(o, n) || function() {
          throw new TypeError(`Invalid attempt to destructure non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`);
        }();
      }
      function ue(o) {
        return function(n) {
          if (Array.isArray(n)) return Zo(n);
        }(o) || function(n) {
          if (typeof Symbol < "u" && n[Symbol.iterator] != null || n["@@iterator"] != null) return Array.from(n);
        }(o) || Yo(o) || function() {
          throw new TypeError(`Invalid attempt to spread non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`);
        }();
      }
      function Yo(o, n) {
        if (o) {
          if (typeof o == "string") return Zo(o, n);
          var r = Object.prototype.toString.call(o).slice(8, -1);
          return r === "Object" && o.constructor && (r = o.constructor.name), r === "Map" || r === "Set" ? Array.from(o) : r === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(r) ? Zo(o, n) : void 0;
        }
      }
      function Zo(o, n) {
        (n == null || n > o.length) && (n = o.length);
        for (var r = 0, s = new Array(n); r < n; r++) s[r] = o[r];
        return s;
      }
      function Vh(o, n) {
        for (var r = 0; r < n.length; r++) {
          var s = n[r];
          s.enumerable = s.enumerable || !1, s.configurable = !0, "value" in s && (s.writable = !0), Object.defineProperty(o, Xa(s.key), s);
        }
      }
      function Xa(o) {
        var n = function(r, s) {
          if (ze(r) != "object" || !r) return r;
          var t = r[Symbol.toPrimitive];
          if (t !== void 0) {
            var e = t.call(r, "string");
            if (ze(e) != "object") return e;
            throw new TypeError("@@toPrimitive must return a primitive value.");
          }
          return String(r);
        }(o);
        return ze(n) == "symbol" ? n : n + "";
      }
      w(8431), w(7945), w(1278);
      var tl = function() {
        return o = function r(s, t, e, i) {
          (function(c, h) {
            if (!(c instanceof h)) throw new TypeError("Cannot call a class as a function");
          })(this, r), this.jsoneditor = s, this.schema = t || this.jsoneditor.schema, this.options = e || {}, this.translate = this.jsoneditor.translate || i.translate, this.translateProperty = this.jsoneditor.translateProperty || i.translateProperty, this.defaults = i, this._validateSubSchema = { dependentRequired: function(c, h, b) {
            var k = [];
            if (c.dependentRequired !== void 0) {
              var E = [];
              Object.keys(c.dependentRequired).forEach(function(I) {
                if (h[I] !== void 0) {
                  var $ = c.dependentRequired[I];
                  E = $.filter(function(J) {
                    return !x(h, J);
                  });
                }
              }), E.length > 0 && k.push({ message: "Must have the required properties: " + E.join(", "), path: b });
            }
            return k;
          }, dependentSchemas: function(c, h, b) {
            var k = this, E = [];
            return Object.keys(c.dependentSchemas).forEach(function(I) {
              if (h[I] !== void 0) {
                var $ = c.dependentSchemas[I], J = k._validateSchema($, h, b);
                E = [].concat(ue(E), ue(J));
              }
            }), E;
          }, contains: function(c, h, b) {
            var k = this, E = [], I = 0;
            h.forEach(function(J) {
              k._validateSchema(c.contains, J, b).length === 0 && I++;
            });
            var $ = I === 0;
            return c.minContains !== void 0 ? I < c.minContains && E.push({ message: this.translate("error_minContains", [I, c.minContains], c), path: b }) : $ && E.push({ message: this.translate("error_contains", null, c), path: b }), c.maxContains !== void 0 && I > c.maxContains && E.push({ message: this.translate("error_maxContains", [I, c.maxContains], c), path: b }), E;
          }, if: function(c, h, b) {
            if (c.then === void 0 && c.else === void 0) return [];
            var k = this._validateSchema(c.if, h, b), E = [], I = [];
            return c.then !== void 0 && (E = this._validateSchema(c.then, h, b)), c.else !== void 0 && (I = this._validateSchema(c.else, h, b)), c.if === !0 ? E : c.if === !1 ? I : k.length === 0 ? E : k.length > 0 ? I : [];
          }, const: function(c, h, b) {
            return JSON.stringify(c.const) === JSON.stringify(h) ? [] : [{ path: b, property: "const", message: this.translate("error_const", null, c) }];
          }, enum: function(c, h, b) {
            var k = JSON.stringify(h);
            return c.enum.some(function(E) {
              return k === JSON.stringify(E);
            }) ? [] : [{ path: b, property: "enum", message: this.translate("error_enum", null, c) }];
          }, extends: function(c, h, b) {
            var k = this;
            return c.extends.reduce(function(E, I) {
              return E.push.apply(E, ue(k._validateSchema(I, h, b))), E;
            }, []);
          }, allOf: function(c, h, b) {
            var k = this;
            return c.allOf.reduce(function(E, I) {
              return E.push.apply(E, ue(k._validateSchema(I, h, b))), E;
            }, []);
          }, anyOf: function(c, h, b) {
            var k = this;
            return c.anyOf.some(function(E) {
              return !k._validateSchema(E, h, b).length;
            }) ? [] : [{ path: b, property: "anyOf", message: this.translate("error_anyOf", null, c) }];
          }, oneOf: function(c, h, b) {
            var k = this, E = 0, I = [];
            c.oneOf.forEach(function(J, X) {
              var dt = k._validateSchema(J, h, b);
              dt.length || E++, dt.forEach(function(jt) {
                jt.path = "".concat(b, ".oneOf[").concat(X, "]").concat(jt.path.substr(b.length));
              }), I.push.apply(I, ue(dt));
            });
            var $ = [];
            return E !== 1 && ($.push({ path: b, property: "oneOf", message: this.translate("error_oneOf", [E], c) }), $.push.apply($, I)), $;
          }, not: function(c, h, b) {
            return this._validateSchema(c.not, h, b).length ? [] : [{ path: b, property: "not", message: this.translate("error_not", null, c) }];
          }, type: function(c, h, b) {
            var k = this;
            if (Array.isArray(c.type)) {
              if (!c.type.some(function(E) {
                return k._checkType(E, h);
              })) return [{ path: b, property: "type", message: this.translate("error_type_union", null, c) }];
            } else if (["date", "time", "datetime-local"].includes(c.format) && c.type === "integer") {
              if (!this._checkType("string", "".concat(h))) return [{ path: b, property: "type", message: this.translate("error_type", [c.format], c) }];
            } else if (!this._checkType(c.type, h)) return [{ path: b, property: "type", message: this.translate("error_type", [c.type], c) }];
            return [];
          }, disallow: function(c, h, b) {
            var k = this;
            if (Array.isArray(c.disallow)) {
              if (c.disallow.some(function(E) {
                return k._checkType(E, h);
              })) return [{ path: b, property: "disallow", message: this.translate("error_disallow_union", null, c) }];
            } else if (this._checkType(c.disallow, h)) return [{ path: b, property: "disallow", message: this.translate("error_disallow", [c.disallow], c) }];
            return [];
          } }, this._validateNumberSubSchema = { multipleOf: function(c, h, b) {
            return this._validateNumberSubSchemaMultipleDivisible(c, h, b);
          }, divisibleBy: function(c, h, b) {
            return this._validateNumberSubSchemaMultipleDivisible(c, h, b);
          }, maximum: function(c, h, b) {
            var k = c.exclusiveMaximum ? h < c.maximum : h <= c.maximum;
            return window.math ? k = window.math[c.exclusiveMaximum ? "smaller" : "smallerEq"](window.math.bignumber(h), window.math.bignumber(c.maximum)) : window.Decimal && (k = new window.Decimal(h)[c.exclusiveMaximum ? "lt" : "lte"](new window.Decimal(c.maximum))), k ? [] : [{ path: b, property: "maximum", message: this.translate(c.exclusiveMaximum ? "error_maximum_excl" : "error_maximum_incl", [c.maximum], c) }];
          }, minimum: function(c, h, b) {
            var k = c.exclusiveMinimum ? h > c.minimum : h >= c.minimum;
            return window.math ? k = window.math[c.exclusiveMinimum ? "larger" : "largerEq"](window.math.bignumber(h), window.math.bignumber(c.minimum)) : window.Decimal && (k = new window.Decimal(h)[c.exclusiveMinimum ? "gt" : "gte"](new window.Decimal(c.minimum))), k ? [] : [{ path: b, property: "minimum", message: this.translate(c.exclusiveMinimum ? "error_minimum_excl" : "error_minimum_incl", [c.minimum], c) }];
          } }, this._validateStringSubSchema = { maxLength: function(c, h, b) {
            var k = [];
            return "".concat(h).length > c.maxLength && k.push({ path: b, property: "maxLength", message: this.translate("error_maxLength", [c.maxLength], c) }), k;
          }, minLength: function(c, h, b) {
            return "".concat(h).length < c.minLength ? [{ path: b, property: "minLength", message: this.translate(c.minLength === 1 ? "error_notempty" : "error_minLength", [c.minLength], c) }] : [];
          }, pattern: function(c, h, b) {
            return new RegExp(c.pattern).test(h) ? [] : [{ path: b, property: "pattern", message: c.options && c.options.patternmessage ? c.options.patternmessage : this.translate("error_pattern", [c.pattern], c) }];
          } }, this._validateArraySubSchema = { items: function(c, h, b) {
            var k = this, E = [];
            if (Array.isArray(c.items)) for (var I = 0; I < h.length; I++) if (c.items[I]) E.push.apply(E, ue(this._validateSchema(c.items[I], h[I], "".concat(b, ".").concat(I))));
            else {
              if (c.additionalItems === !0) break;
              if (!c.additionalItems) {
                if (c.additionalItems === !1) {
                  E.push({ path: b, property: "additionalItems", message: this.translate("error_additionalItems", null, c) });
                  break;
                }
                break;
              }
              E.push.apply(E, ue(this._validateSchema(c.additionalItems, h[I], "".concat(b, ".").concat(I))));
            }
            else h.forEach(function($, J) {
              E.push.apply(E, ue(k._validateSchema(c.items, $, "".concat(b, ".").concat(J))));
            });
            return E;
          }, maxItems: function(c, h, b) {
            return h.length > c.maxItems ? [{ path: b, property: "maxItems", message: this.translate("error_maxItems", [c.maxItems], c) }] : [];
          }, minItems: function(c, h, b) {
            return h.length < c.minItems ? [{ path: b, property: "minItems", message: this.translate("error_minItems", [c.minItems], c) }] : [];
          }, uniqueItems: function(c, h, b) {
            for (var k = {}, E = 0; E < h.length; E++) {
              var I = JSON.stringify(h[E]);
              if (k[I]) return [{ path: b, property: "uniqueItems", message: this.translate("error_uniqueItems", null, c) }];
              k[I] = !0;
            }
            return [];
          } }, this._validateObjectSubSchema = { maxProperties: function(c, h, b) {
            return Object.keys(h).length > c.maxProperties ? [{ path: b, property: "maxProperties", message: this.translate("error_maxProperties", [c.maxProperties], c) }] : [];
          }, minProperties: function(c, h, b) {
            return Object.keys(h).length < c.minProperties ? [{ path: b, property: "minProperties", message: this.translate("error_minProperties", [c.minProperties], c) }] : [];
          }, required: function(c, h, b) {
            var k = this, E = [];
            return Array.isArray(c.required) && c.required.forEach(function(I) {
              if (h[I] === void 0) {
                var $ = k.jsoneditor.getEditor("".concat(b, ".").concat(I));
                $ && $.dependenciesFulfilled === !1 || $ && ["button", "info"].includes($.schema.format || $.schema.type) || E.push({ path: b, property: "required", message: k.translate("error_required", [c && c.properties && c.properties[I] && c.properties[I].title ? c.properties[I].title : I], c) });
              }
            }), E;
          }, properties: function(c, h, b, k) {
            var E = this, I = [];
            return Object.entries(c.properties).forEach(function($) {
              var J = ji($, 2), X = J[0], dt = J[1];
              k[X] = !0, I.push.apply(I, ue(E._validateSchema(dt, h[X], "".concat(b, ".").concat(X))));
            }), I;
          }, patternProperties: function(c, h, b, k) {
            var E = this, I = [];
            return Object.entries(c.patternProperties).forEach(function($) {
              var J = ji($, 2), X = J[0], dt = J[1], jt = new RegExp(X);
              Object.entries(h).forEach(function(xt) {
                var It = ji(xt, 2), Vt = It[0], $t = It[1];
                jt.test(Vt) && (k[Vt] = !0, I.push.apply(I, ue(E._validateSchema(dt, $t, "".concat(b, ".").concat(Vt)))));
              });
            }), I;
          } }, this._validateObjectSubSchema2 = { propertyNames: function(c, h, b, k) {
            for (var E, I = this, $ = [], J = Object.keys(h), X = null, dt = function() {
              var xt = "";
              return X = J[jt], typeof c.propertyNames == "boolean" ? c.propertyNames === !0 ? 0 : ($.push({ path: b, property: "propertyNames", message: I.translate("error_property_names_false", [X], c) }), 1) : Object.entries(c.propertyNames).every(function(It) {
                var Vt = ji(It, 2), $t = Vt[0], vt = Vt[1], kt = !1;
                switch ($t) {
                  case "maxLength":
                    if (typeof vt != "number") {
                      xt = "error_property_names_maxlength";
                      break;
                    }
                    if (X.length > vt) {
                      xt = "error_property_names_exceeds_maxlength";
                      break;
                    }
                    return !0;
                  case "const":
                    if (vt !== X) {
                      xt = "error_property_names_const_mismatch";
                      break;
                    }
                    return !0;
                  case "enum":
                    if (!Array.isArray(vt)) {
                      xt = "error_property_names_enum";
                      break;
                    }
                    if (vt.forEach(function(Jt) {
                      Jt === X && (kt = !0);
                    }), !kt) {
                      xt = "error_property_names_enum_mismatch";
                      break;
                    }
                    return !0;
                  case "pattern":
                    if (typeof vt != "string") {
                      xt = "error_property_names_pattern";
                      break;
                    }
                    if (!new RegExp(vt).test(X)) {
                      xt = "error_property_names_pattern_mismatch";
                      break;
                    }
                    return !0;
                  default:
                    return $.push({ path: b, property: "propertyNames", message: I.translate("error_property_names_unsupported", [$t], c) }), !1;
                }
                return $.push({ path: b, property: "propertyNames", message: I.translate(xt, [X], c) }), !1;
              }) ? void 0 : 1;
            }, jt = 0; jt < J.length && ((E = dt()) === 0 || E !== 1); jt++) ;
            return $;
          }, additionalProperties: function(c, h, b, k) {
            for (var E = [], I = Object.keys(h), $ = 0; $ < I.length; $++) {
              var J = I[$];
              if (!k[J]) {
                if (!c.additionalProperties) {
                  E.push({ path: b, property: "additionalProperties", message: this.translate("error_additional_properties", [J], c) });
                  break;
                }
                if (c.additionalProperties === !0) break;
                E.push.apply(E, ue(this._validateSchema(c.additionalProperties, h[J], "".concat(b, ".").concat(J))));
              }
            }
            return E;
          }, dependencies: function(c, h, b) {
            var k = this, E = [];
            return Object.entries(c.dependencies).forEach(function(I) {
              var $ = ji(I, 2), J = $[0], X = $[1];
              h[J] !== void 0 && (Array.isArray(X) ? X.forEach(function(dt) {
                h[dt] === void 0 && E.push({ path: b, property: "dependencies", message: k.translate("error_dependency", [dt], c) });
              }) : E.push.apply(E, ue(k._validateSchema(X, h, b))));
            }), E;
          } };
        }, n = [{ key: "fitTest", value: function(r, s) {
          var t = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : 1e7, e = { match: 0, extra: 0 };
          if (ze(r) === "object" && r !== null) {
            var i = this._getSchema(s);
            if (i.anyOf) {
              var c, h = function(X) {
                for (var dt = 1; dt < arguments.length; dt++) {
                  var jt = arguments[dt] != null ? arguments[dt] : {};
                  dt % 2 ? Qa(Object(jt), !0).forEach(function(xt) {
                    Mh(X, xt, jt[xt]);
                  }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(X, Object.getOwnPropertyDescriptors(jt)) : Qa(Object(jt)).forEach(function(xt) {
                    Object.defineProperty(X, xt, Object.getOwnPropertyDescriptor(jt, xt));
                  });
                }
                return X;
              }({}, e), b = function(X, dt) {
                var jt = typeof Symbol < "u" && X[Symbol.iterator] || X["@@iterator"];
                if (!jt) {
                  if (Array.isArray(X) || (jt = Yo(X))) {
                    jt && (X = jt);
                    var xt = 0, It = function() {
                    };
                    return { s: It, n: function() {
                      return xt >= X.length ? { done: !0 } : { done: !1, value: X[xt++] };
                    }, e: function(kt) {
                      throw kt;
                    }, f: It };
                  }
                  throw new TypeError(`Invalid attempt to iterate non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`);
                }
                var Vt, $t = !0, vt = !1;
                return { s: function() {
                  jt = jt.call(X);
                }, n: function() {
                  var kt = jt.next();
                  return $t = kt.done, kt;
                }, e: function(kt) {
                  vt = !0, Vt = kt;
                }, f: function() {
                  try {
                    $t || jt.return == null || jt.return();
                  } finally {
                    if (vt) throw Vt;
                  }
                } };
              }(i.anyOf);
              try {
                for (b.s(); !(c = b.n()).done; ) {
                  var k = c.value, E = this.fitTest(r, k, t);
                  (E.match > h.match || E.match === h.match && E.extra < h.extra) && (h = E);
                }
              } catch (X) {
                b.e(X);
              } finally {
                b.f();
              }
              return h;
            }
            var I = this._getSchema(s).properties;
            for (var $ in I) if (x(I, $)) {
              if (ze(r[$]) === "object" && ze(I[$]) === "object" && ze(I[$].properties) === "object") {
                var J = this.fitTest(r[$], I[$], t / 100);
                e.match += J.match, e.extra += J.extra;
              }
              r[$] !== void 0 && (e.match += t);
            } else e.extra += t;
          }
          return e;
        } }, { key: "_getSchema", value: function(r) {
          return r === void 0 ? v({}, this.jsoneditor.expandRefs(this.schema)) : r;
        } }, { key: "validate", value: function(r) {
          return this._validateSchema(this.schema, r);
        } }, { key: "_validateSchema", value: function(r, s, t) {
          var e = this, i = [];
          return t = t || this.jsoneditor.root.formname, r = v({}, this.jsoneditor.expandRefs(r)), s === void 0 ? this._validateV3Required(r, s, t) : (Object.keys(r).forEach(function(c) {
            e._validateSubSchema[c] && i.push.apply(i, ue(e._validateSubSchema[c].call(e, r, s, t)));
          }), i.push.apply(i, ue(this._validateByValueType(r, s, t))), r.links && r.links.forEach(function(c, h) {
            c.rel && c.rel.toLowerCase() === "describedby" && (r = e._expandSchemaLink(r, h), i.push.apply(i, ue(e._validateSchema(r, s, t, e.translate))));
          }), ["date", "time", "datetime-local"].includes(r.format) && i.push.apply(i, ue(this._validateDateTimeSubSchema(r, s, t))), ["uuid"].includes(r.format) && i.push.apply(i, ue(this._validateUUIDSchema(r, s, t))), i.push.apply(i, ue(this._validateCustomValidator(r, s, t))), this._removeDuplicateErrors(i));
        } }, { key: "_expandSchemaLink", value: function(r, s) {
          var t = r.links[s].href, e = this.jsoneditor.root.getValue(), i = this.jsoneditor.compileTemplate(t, this.jsoneditor.template), c = document.location.origin + document.location.pathname + i(e);
          return r.links = r.links.slice(0, s).concat(r.links.slice(s + 1)), v({}, r, this.jsoneditor.refs[c]);
        } }, { key: "_validateV3Required", value: function(r, s, t) {
          return (r.required !== void 0 && r.required === !0 || r.required === void 0 && this.jsoneditor.options.required_by_default === !0) && r.type !== "info" ? [{ path: t, property: "required", message: this.translate("error_notset", null, r) }] : [];
        } }, { key: "_validateByValueType", value: function(r, s, t) {
          var e = this, i = [];
          if (s === null) return i;
          if (typeof s == "number") Object.keys(r).forEach(function(h) {
            e._validateNumberSubSchema[h] && i.push.apply(i, ue(e._validateNumberSubSchema[h].call(e, r, s, t)));
          });
          else if (typeof s == "string") Object.keys(r).forEach(function(h) {
            e._validateStringSubSchema[h] && i.push.apply(i, ue(e._validateStringSubSchema[h].call(e, r, s, t)));
          });
          else if (Array.isArray(s)) Object.keys(r).forEach(function(h) {
            e._validateArraySubSchema[h] && i.push.apply(i, ue(e._validateArraySubSchema[h].call(e, r, s, t)));
          });
          else if (ze(s) === "object") {
            var c = {};
            Object.keys(r).forEach(function(h) {
              e._validateObjectSubSchema[h] && i.push.apply(i, ue(e._validateObjectSubSchema[h].call(e, r, s, t, c)));
            }), r.additionalProperties !== void 0 || !this.jsoneditor.options.no_additional_properties || r.oneOf || r.anyOf || r.allOf || (r.additionalProperties = !1), Object.keys(r).forEach(function(h) {
              e._validateObjectSubSchema2[h] !== void 0 && i.push.apply(i, ue(e._validateObjectSubSchema2[h].call(e, r, s, t, c)));
            });
          }
          return i;
        } }, { key: "_validateUUIDSchema", value: function(r, s, t) {
          return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(s) ? [] : [{ path: t, property: "format", message: this.translate("error_pattern", ["^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-5][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$"], r) }];
        } }, { key: "_validateNumberSubSchemaMultipleDivisible", value: function(r, s, t) {
          var e = r.multipleOf || r.divisibleBy, i = s / e === Math.floor(s / e);
          return window.math ? i = window.math.mod(window.math.bignumber(s), window.math.bignumber(e)).equals(0) : window.Decimal && (i = new window.Decimal(s).mod(new window.Decimal(e)).equals(0)), i ? [] : [{ path: t, property: r.multipleOf ? "multipleOf" : "divisibleBy", message: this.translate("error_multipleOf", [e], r) }];
        } }, { key: "_validateDateTimeSubSchema", value: function(r, s, t) {
          var e = this, i = this.jsoneditor.getEditor(t), c = i && i.flatpickr ? i.flatpickr.config.dateFormat : { date: '"YYYY-MM-DD"', time: '"HH:MM"', "datetime-local": '"YYYY-MM-DD HH:MM"' }[r.format];
          if (r.type === "integer") return function(h, b, k) {
            return 1 * b < 1 ? [{ path: k, property: "format", message: e.translate("error_invalid_epoch", null, h) }] : b !== Math.abs(parseInt(b)) ? [{ path: k, property: "format", message: e.translate("error_".concat(h.format.replace(/-/g, "_")), [c], h) }] : [];
          }(r, s, t);
          if (i && i.flatpickr) {
            if (i) return function(h, b, k, E) {
              if (b !== "") {
                var I;
                if (E.flatpickr.config.mode !== "single") {
                  var $ = E.flatpickr.config.mode === "range" ? E.flatpickr.l10n.rangeSeparator : ", ";
                  I = E.flatpickr.selectedDates.map(function(X) {
                    return E.flatpickr.formatDate(X, E.flatpickr.config.dateFormat);
                  }).join($);
                }
                try {
                  if (I) {
                    if (I !== b) throw new Error("".concat(E.flatpickr.config.mode, " mismatch"));
                  } else if (E.flatpickr.formatDate(E.flatpickr.parseDate(b, E.flatpickr.config.dateFormat), E.flatpickr.config.dateFormat) !== b) throw new Error("mismatch");
                } catch {
                  var J = E.flatpickr.config.errorDateFormat !== void 0 ? E.flatpickr.config.errorDateFormat : E.flatpickr.config.dateFormat;
                  return [{ path: k, property: "format", message: e.translate("error_".concat(E.format.replace(/-/g, "_")), [J], h) }];
                }
              }
              return [];
            }(r, s, t, i);
          } else if (!{ date: /^(\d{4}\D\d{2}\D\d{2})$/, time: /^(\d{2}:\d{2}(?::\d{2})?)$/, "datetime-local": /^(\d{4}\D\d{2}\D\d{2}[ T]\d{2}:\d{2}(?::\d{2})?)$/ }[r.format].test(s)) return [{ path: t, property: "format", message: this.translate("error_".concat(r.format.replace(/-/g, "_")), [c], r) }];
          return [];
        } }, { key: "_validateCustomValidator", value: function(r, s, t) {
          var e = this, i = [];
          i.push.apply(i, ue(Dh.call(this, r, s, t, this.translate)));
          var c = function(h) {
            i.push.apply(i, ue(h.call(e, r, s, t)));
          };
          return this.defaults.custom_validators.forEach(c), this.options.custom_validators && this.options.custom_validators.forEach(c), i;
        } }, { key: "_removeDuplicateErrors", value: function(r) {
          return r.reduce(function(s, t) {
            var e = !0;
            return s || (s = []), s.forEach(function(i) {
              i.message === t.message && i.path === t.path && i.property === t.property && (i.errorcount++, e = !1);
            }), e && (t.errorcount = 1, s.push(t)), s;
          }, []);
        } }, { key: "_checkType", value: function(r, s) {
          var t = { string: function(e) {
            return typeof e == "string";
          }, number: function(e) {
            return typeof e == "number";
          }, integer: function(e) {
            return typeof e == "number" && e === Math.floor(e);
          }, boolean: function(e) {
            return typeof e == "boolean";
          }, array: function(e) {
            return Array.isArray(e);
          }, object: function(e) {
            return e !== null && !Array.isArray(e) && ze(e) === "object";
          }, null: function(e) {
            return e === null;
          } };
          return typeof r == "string" ? !t[r] || t[r](s) : !this._validateSchema(r, s).length;
        } }], n && Vh(o.prototype, n), Object.defineProperty(o, "prototype", { writable: !1 }), o;
        var o, n;
      }();
      function nr(o) {
        return nr = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, nr(o);
      }
      function Hh(o, n) {
        for (var r = 0; r < n.length; r++) {
          var s = n[r];
          s.enumerable = s.enumerable || !1, s.configurable = !0, "value" in s && (s.writable = !0), Object.defineProperty(o, zh(s.key), s);
        }
      }
      function zh(o) {
        var n = function(r, s) {
          if (nr(r) != "object" || !r) return r;
          var t = r[Symbol.toPrimitive];
          if (t !== void 0) {
            var e = t.call(r, "string");
            if (nr(e) != "object") return e;
            throw new TypeError("@@toPrimitive must return a primitive value.");
          }
          return String(r);
        }(o);
        return nr(n) == "symbol" ? n : n + "";
      }
      function qh(o, n, r) {
        return n = qe(n), function(s, t) {
          if (t && (nr(t) === "object" || typeof t == "function")) return t;
          if (t !== void 0) throw new TypeError("Derived constructors may only return object or undefined");
          return function(e) {
            if (e === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
          }(s);
        }(o, el() ? Reflect.construct(n, r || [], qe(o).constructor) : n.apply(o, r));
      }
      function el() {
        try {
          var o = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {
          }));
        } catch {
        }
        return (el = function() {
          return !!o;
        })();
      }
      function Nn() {
        return Nn = typeof Reflect < "u" && Reflect.get ? Reflect.get.bind() : function(o, n, r) {
          var s = function(e, i) {
            for (; !Object.prototype.hasOwnProperty.call(e, i) && (e = qe(e)) !== null; ) ;
            return e;
          }(o, n);
          if (s) {
            var t = Object.getOwnPropertyDescriptor(s, n);
            return t.get ? t.get.call(arguments.length < 3 ? o : r) : t.value;
          }
        }, Nn.apply(this, arguments);
      }
      function qe(o) {
        return qe = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(n) {
          return n.__proto__ || Object.getPrototypeOf(n);
        }, qe(o);
      }
      function Qo(o, n) {
        return Qo = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(r, s) {
          return r.__proto__ = s, r;
        }, Qo(o, n);
      }
      var Uh = function(o) {
        function n() {
          return function(t, e) {
            if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
          }(this, n), qh(this, n, arguments);
        }
        return function(t, e) {
          if (typeof e != "function" && e !== null) throw new TypeError("Super expression must either be null or a function");
          t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && Qo(t, e);
        }(n, o), r = n, (s = [{ key: "register", value: function() {
          if (this.editors) {
            for (var t = 0; t < this.editors.length; t++) this.editors[t] && this.editors[t].unregister();
            this.editors[this.type] && this.editors[this.type].register();
          }
          Nn(qe(n.prototype), "register", this).call(this);
        } }, { key: "unregister", value: function() {
          if (Nn(qe(n.prototype), "unregister", this).call(this), this.editors) for (var t = 0; t < this.editors.length; t++) this.editors[t] && this.editors[t].unregister();
        } }, { key: "getNumColumns", value: function() {
          return this.editors[this.type] ? Math.max(this.editors[this.type].getNumColumns(), 4) : 4;
        } }, { key: "enable", value: function() {
          if (!this.always_disabled) {
            if (this.editors) for (var t = 0; t < this.editors.length; t++) this.editors[t] && this.editors[t].enable();
            this.switcher.disabled = !1, Nn(qe(n.prototype), "enable", this).call(this);
          }
        } }, { key: "disable", value: function(t) {
          if (t && (this.always_disabled = !0), this.editors) for (var e = 0; e < this.editors.length; e++) this.editors[e] && this.editors[e].disable(t);
          this.switcher.disabled = !0, Nn(qe(n.prototype), "disable", this).call(this);
        } }, { key: "switchEditor", value: function(t) {
          var e = this;
          this.lastType = this.type, this.editors[t] || this.buildChildEditor(t);
          var i = this.getValue();
          this.type = t, this.register(), this.editors.forEach(function(c, h) {
            var b, k;
            c && (e.type === h ? (e.keep_only_existing_values && (b = c.getValue(), k = i, Object.keys(k).forEach(function(E) {
              E in b && (b[E] = k[E]);
            }), i = b), (e.keep_values || e.if) && c.setValue(i, !0), c.container.style.display = "") : c.container.style.display = "none");
          }), this.onChange(!0, !1, { event: "switch", data: { type: this.lastType, path: this.editors[t].path } }), this.refreshValue(), this.refreshHeaderText();
        } }, { key: "buildChildEditor", value: function(t) {
          var e, i, c = this, h = this.types[t], b = this.theme.getChildEditorHolder();
          this.editor_holder.appendChild(b), typeof h == "string" ? (i = v({}, this.schema)).type = h : (i = v({}, this.schema, h), i = this.jsoneditor.expandRefs(i), h && h.required && Array.isArray(h.required) && this.schema.required && Array.isArray(this.schema.required) && (i.required = this.schema.required.concat(h.required))), (e = i) !== null && e !== void 0 && (e = e.options) !== null && e !== void 0 && e.dependencies && delete i.options.dependencies;
          var k = this.jsoneditor.getEditorClass(i);
          this.editors[t] = this.jsoneditor.createEditor(k, { jsoneditor: this.jsoneditor, schema: i, container: b, path: this.path, parent: this, required: !0 }), this.editors[t].preBuild(), this.editors[t].build(), this.editors[t].postBuild(), this.editors[t].header && this.theme.visuallyHidden(this.editors[t].header), this.editors[t].option = this.switcher_options[t], b.addEventListener("change_header_text", function() {
            c.refreshHeaderText();
          }), t !== this.type && (b.style.display = "none");
        } }, { key: "preBuild", value: function() {
          if (this.types = [], this.type = 0, this.editors = [], this.validators = [], this.keep_values = !0, this.jsoneditor.options.keep_oneof_values !== void 0 && (this.keep_values = this.jsoneditor.options.keep_oneof_values), this.options.keep_oneof_values !== void 0 && (this.keep_values = this.options.keep_oneof_values), this.keep_only_existing_values = !1, this.jsoneditor.options.keep_only_existing_values !== void 0 && (this.keep_only_existing_values = this.jsoneditor.options.keep_only_existing_values), this.options.keep_only_existing_values !== void 0 && (this.keep_only_existing_values = this.options.keep_only_existing_values), this.schema.oneOf) this.oneOf = !0, this.types = this.schema.oneOf, delete this.schema.oneOf;
          else if (this.schema.anyOf) this.anyOf = !0, this.types = this.schema.anyOf, delete this.schema.anyOf;
          else if (this.schema.if) this.if = !0, this.ifSchema = JSON.parse(JSON.stringify(this.schema.if)), this.thenSchema = { title: "then" }, this.elseSchema = { title: "else" }, this.types = [], this.schema.then && L(this.thenSchema, this.schema, this.schema.then), this.schema.else && L(this.elseSchema, this.schema, this.schema.else), this.types.push(this.thenSchema), this.types.push(this.elseSchema), this.types.forEach(function(i) {
            delete i.if, delete i.then, delete i.else;
          }), delete this.schema.if;
          else {
            if (this.schema.type && this.schema.type !== "any") Array.isArray(this.schema.type) ? this.types = this.schema.type : this.types = [this.schema.type];
            else if (this.types = ["string", "number", "integer", "boolean", "object", "array", "null"], this.schema.disallow) {
              var t = this.schema.disallow;
              nr(t) === "object" && Array.isArray(t) || (t = [t]);
              var e = [];
              this.types.forEach(function(i) {
                t.includes(i) || e.push(i);
              }), this.types = e;
            }
            delete this.schema.type;
          }
          this.display_text = this.getDisplayText(this.types);
        } }, { key: "build", value: function() {
          var t = this, e = this.container;
          this.header = this.label = this.theme.getLabelLike(this.getTitle(), this.isRequired()), this.switcher = this.theme.getSwitcher(this.display_text), this.switcher.setAttribute("id", this.formname + "switcher"), this.switcherLabel = this.theme.getHiddenLabel(this.formname + " switcher"), this.switcherLabel.setAttribute("for", this.formname + "switcher"), this.if || (this.container.appendChild(this.header), e.appendChild(this.switcherLabel), e.appendChild(this.switcher)), this.switcher.addEventListener("change", function(c) {
            c.preventDefault(), c.stopPropagation(), t.switchEditor(t.display_text.indexOf(c.currentTarget.value)), t.onChange(!0);
          }), this.editor_holder = document.createElement("div"), e.appendChild(this.editor_holder);
          var i = {};
          this.jsoneditor.options.custom_validators && (i.custom_validators = this.jsoneditor.options.custom_validators), this.switcher_options = this.theme.getSwitcherOptions(this.switcher), this.types.forEach(function(c, h) {
            var b;
            t.editors[h] = !1, typeof c == "string" ? (b = v({}, t.schema)).type = c : (b = v({}, t.schema, c), c.required && Array.isArray(c.required) && t.schema.required && Array.isArray(t.schema.required) && (b.required = t.schema.required.concat(c.required))), t.validators[h] = new tl(t.jsoneditor, b, i, t.defaults);
          }), this.jsoneditor.on("change", function() {
            t.switchIf();
          }), this.switchEditor(0);
        } }, { key: "onChildEditorChange", value: function(t, e) {
          this.editors[this.type] && (this.refreshValue(), this.refreshHeaderText()), Nn(qe(n.prototype), "onChildEditorChange", this).call(this, t, e);
        } }, { key: "refreshHeaderText", value: function() {
          var t = this.getDisplayText(this.types);
          Array.from(this.switcher_options).forEach(function(e, i) {
            e.textContent = t[i];
          });
        } }, { key: "refreshValue", value: function() {
          this.editors[this.type] && (this.value = this.editors[this.type].getValue());
        } }, { key: "switchIf", value: function() {
          if (this.ifSchema && this.value) {
            var t = this.getIfType(this.value);
            this.lastType !== t && (this.switchEditor(t), this.editors[this.type].setValue(this.value, !0)), this.switcher.value = this.display_text[this.type];
          }
        } }, { key: "getIfType", value: function(t) {
          return this.jsoneditor.validator._validateSchema(this.ifSchema, t).length === 0 ? 0 : 1;
        } }, { key: "setValue", value: function(t, e) {
          var i = this;
          t = this.applyConstFilter(t);
          var c = this.type, h = { match: 0, extra: 0, i: this.type }, b = { match: 0, i: null };
          this.validators.forEach(function(I, $) {
            var J = null;
            i.anyOf !== void 0 && i.anyOf && (J = I.fitTest(t), (h.match < J.match || h.match === J.match && h.extra > J.extra) && ((h = J).i = $)), I.validate(t).length || b.i !== null ? h = b : (b.i = $, J !== null && (b.match = J.match));
          });
          var k = b.i;
          this.anyOf !== void 0 && this.anyOf && b.match < h.match && (k = h.i), this.if && (k = this.getIfType(t)), k === null && (k = this.type), this.type = k, this.switcher.value = this.display_text[k];
          var E = this.type !== c;
          E && (this.switchEditor(this.type), this.editors[this.type].setValue(t, e)), t !== void 0 && this.editors[this.type].setValue(t, e), this.refreshValue(), this.onChange(E);
        } }, { key: "destroy", value: function() {
          this.editors.forEach(function(t) {
            t && t.destroy();
          }), this.editor_holder && this.editor_holder.parentNode && this.editor_holder.parentNode.removeChild(this.editor_holder), this.switcher && this.switcher.parentNode && this.switcher.parentNode.removeChild(this.switcher), Nn(qe(n.prototype), "destroy", this).call(this);
        } }, { key: "showValidationErrors", value: function(t) {
          var e = this;
          if (this.oneOf || this.anyOf) {
            var i = this.oneOf ? "oneOf" : "anyOf";
            this.editors.forEach(function(c, h) {
              if (c) {
                var b = "".concat(e.path, ".").concat(i, "[").concat(h, "]");
                c.showValidationErrors(t.reduce(function(k, E) {
                  if (E.path.startsWith(b) || E.path === b.substr(0, E.path.length)) {
                    var I = v({}, E);
                    E.path.startsWith(b) && (I.path = e.path + I.path.substr(b.length)), k.push(I);
                  }
                  return k;
                }, []));
              }
            });
          } else this.editors.forEach(function(c) {
            c && c.showValidationErrors(t);
          });
        } }, { key: "addLinks", value: function() {
        } }]) && Hh(r.prototype, s), Object.defineProperty(r, "prototype", { writable: !1 }), r;
        var r, s;
      }(F);
      function Nr(o) {
        return Nr = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, Nr(o);
      }
      function $h(o, n) {
        for (var r = 0; r < n.length; r++) {
          var s = n[r];
          s.enumerable = s.enumerable || !1, s.configurable = !0, "value" in s && (s.writable = !0), Object.defineProperty(o, Gh(s.key), s);
        }
      }
      function Gh(o) {
        var n = function(r, s) {
          if (Nr(r) != "object" || !r) return r;
          var t = r[Symbol.toPrimitive];
          if (t !== void 0) {
            var e = t.call(r, "string");
            if (Nr(e) != "object") return e;
            throw new TypeError("@@toPrimitive must return a primitive value.");
          }
          return String(r);
        }(o);
        return Nr(n) == "symbol" ? n : n + "";
      }
      function Jh(o, n, r) {
        return n = Yi(n), function(s, t) {
          if (t && (Nr(t) === "object" || typeof t == "function")) return t;
          if (t !== void 0) throw new TypeError("Derived constructors may only return object or undefined");
          return function(e) {
            if (e === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
          }(s);
        }(o, nl() ? Reflect.construct(n, r || [], Yi(o).constructor) : n.apply(o, r));
      }
      function nl() {
        try {
          var o = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {
          }));
        } catch {
        }
        return (nl = function() {
          return !!o;
        })();
      }
      function Yi(o) {
        return Yi = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(n) {
          return n.__proto__ || Object.getPrototypeOf(n);
        }, Yi(o);
      }
      function Xo(o, n) {
        return Xo = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(r, s) {
          return r.__proto__ = s, r;
        }, Xo(o, n);
      }
      var Wh = function(o) {
        function n() {
          return function(t, e) {
            if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
          }(this, n), Jh(this, n, arguments);
        }
        return function(t, e) {
          if (typeof e != "function" && e !== null) throw new TypeError("Super expression must either be null or a function");
          t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && Xo(t, e);
        }(n, o), r = n, (s = [{ key: "getValue", value: function() {
          if (this.dependenciesFulfilled) return null;
        } }, { key: "setValue", value: function() {
          this.onChange();
        } }, { key: "getNumColumns", value: function() {
          return 2;
        } }]) && $h(r.prototype, s), Object.defineProperty(r, "prototype", { writable: !1 }), r;
        var r, s;
      }(F);
      function rl(o, n) {
        var r = Object.keys(o);
        if (Object.getOwnPropertySymbols) {
          var s = Object.getOwnPropertySymbols(o);
          n && (s = s.filter(function(t) {
            return Object.getOwnPropertyDescriptor(o, t).enumerable;
          })), r.push.apply(r, s);
        }
        return r;
      }
      function Fr(o) {
        for (var n = 1; n < arguments.length; n++) {
          var r = arguments[n] != null ? arguments[n] : {};
          n % 2 ? rl(Object(r), !0).forEach(function(s) {
            Zi(o, s, r[s]);
          }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(o, Object.getOwnPropertyDescriptors(r)) : rl(Object(r)).forEach(function(s) {
            Object.defineProperty(o, s, Object.getOwnPropertyDescriptor(r, s));
          });
        }
        return o;
      }
      function Zi(o, n, r) {
        return (n = ol(n)) in o ? Object.defineProperty(o, n, { value: r, enumerable: !0, configurable: !0, writable: !0 }) : o[n] = r, o;
      }
      function Dr(o, n) {
        return function(r) {
          if (Array.isArray(r)) return r;
        }(o) || function(r, s) {
          var t = r == null ? null : typeof Symbol < "u" && r[Symbol.iterator] || r["@@iterator"];
          if (t != null) {
            var e, i, c, h, b = [], k = !0, E = !1;
            try {
              if (c = (t = t.call(r)).next, s !== 0) for (; !(k = (e = c.call(t)).done) && (b.push(e.value), b.length !== s); k = !0) ;
            } catch (I) {
              E = !0, i = I;
            } finally {
              try {
                if (!k && t.return != null && (h = t.return(), Object(h) !== h)) return;
              } finally {
                if (E) throw i;
              }
            }
            return b;
          }
        }(o, n) || function(r, s) {
          if (r) {
            if (typeof r == "string") return il(r, s);
            var t = Object.prototype.toString.call(r).slice(8, -1);
            return t === "Object" && r.constructor && (t = r.constructor.name), t === "Map" || t === "Set" ? Array.from(r) : t === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? il(r, s) : void 0;
          }
        }(o, n) || function() {
          throw new TypeError(`Invalid attempt to destructure non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`);
        }();
      }
      function il(o, n) {
        (n == null || n > o.length) && (n = o.length);
        for (var r = 0, s = new Array(n); r < n; r++) s[r] = o[r];
        return s;
      }
      function fn(o) {
        return fn = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, fn(o);
      }
      function Kh(o, n) {
        for (var r = 0; r < n.length; r++) {
          var s = n[r];
          s.enumerable = s.enumerable || !1, s.configurable = !0, "value" in s && (s.writable = !0), Object.defineProperty(o, ol(s.key), s);
        }
      }
      function ol(o) {
        var n = function(r, s) {
          if (fn(r) != "object" || !r) return r;
          var t = r[Symbol.toPrimitive];
          if (t !== void 0) {
            var e = t.call(r, "string");
            if (fn(e) != "object") return e;
            throw new TypeError("@@toPrimitive must return a primitive value.");
          }
          return String(r);
        }(o);
        return fn(n) == "symbol" ? n : n + "";
      }
      function Yh(o, n, r) {
        return n = Te(n), function(s, t) {
          if (t && (fn(t) === "object" || typeof t == "function")) return t;
          if (t !== void 0) throw new TypeError("Derived constructors may only return object or undefined");
          return function(e) {
            if (e === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
          }(s);
        }(o, sl() ? Reflect.construct(n, r, Te(o).constructor) : n.apply(o, r));
      }
      function sl() {
        try {
          var o = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {
          }));
        } catch {
        }
        return (sl = function() {
          return !!o;
        })();
      }
      function Ye() {
        return Ye = typeof Reflect < "u" && Reflect.get ? Reflect.get.bind() : function(o, n, r) {
          var s = function(e, i) {
            for (; !Object.prototype.hasOwnProperty.call(e, i) && (e = Te(e)) !== null; ) ;
            return e;
          }(o, n);
          if (s) {
            var t = Object.getOwnPropertyDescriptor(s, n);
            return t.get ? t.get.call(arguments.length < 3 ? o : r) : t.value;
          }
        }, Ye.apply(this, arguments);
      }
      function Te(o) {
        return Te = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(n) {
          return n.__proto__ || Object.getPrototypeOf(n);
        }, Te(o);
      }
      function ts(o, n) {
        return ts = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(r, s) {
          return r.__proto__ = s, r;
        }, ts(o, n);
      }
      var al = function(o) {
        function n(t, e, i) {
          var c;
          return function(h, b) {
            if (!(h instanceof b)) throw new TypeError("Cannot call a class as a function");
          }(this, n), (c = Yh(this, n, [t, e])).currentDepth = i, c;
        }
        return function(t, e) {
          if (typeof e != "function" && e !== null) throw new TypeError("Super expression must either be null or a function");
          t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && ts(t, e);
        }(n, o), r = n, (s = [{ key: "getChildEditors", value: function() {
          return this.editors;
        } }, { key: "register", value: function() {
          Ye(Te(n.prototype), "register", this).call(this), this.editors && Object.values(this.editors).forEach(function(t) {
            return t.register();
          });
        } }, { key: "unregister", value: function() {
          Ye(Te(n.prototype), "unregister", this).call(this), this.editors && Object.values(this.editors).forEach(function(t) {
            return t.unregister();
          });
        } }, { key: "getNumColumns", value: function() {
          return Math.max(Math.min(12, this.maxwidth), 3);
        } }, { key: "enable", value: function() {
          this.always_disabled || (this.editjson_control && (this.editjson_control.disabled = !1), this.addproperty_button && (this.addproperty_button.disabled = !1), Ye(Te(n.prototype), "enable", this).call(this), this.editors && Object.values(this.editors).forEach(function(t) {
            (t.isActive() || t.isUiOnly) && t.enable(), t.optInCheckbox && (t.optInCheckbox.disabled = !1);
          }));
        } }, { key: "disable", value: function(t) {
          t && (this.always_disabled = !0), this.editjson_control && (this.editjson_control.disabled = !0), this.addproperty_button && (this.addproperty_button.disabled = !0), this.hideEditJSON(), Ye(Te(n.prototype), "disable", this).call(this), this.editors && Object.values(this.editors).forEach(function(e) {
            (e.isActive() || e.isUiOnly) && e.disable(t), e.optInCheckbox.disabled = !0;
          });
        } }, { key: "layoutEditors", value: function() {
          var t, e, i = this;
          if (this.row_container) {
            var c;
            this.property_order = Object.keys(this.editors), this.property_order = this.property_order.sort(function($t, vt) {
              var kt = i.editors[$t].schema.propertyOrder, Jt = i.editors[vt].schema.propertyOrder;
              return typeof kt != "number" && (kt = 1e3), typeof Jt != "number" && (Jt = 1e3), kt - Jt;
            });
            var h, b = this.format === "categories", k = [], E = null, I = null;
            if (this.format === "grid-strict") {
              var $ = 0;
              if (h = [], this.property_order.forEach(function($t) {
                var vt = i.editors[$t];
                if (!vt.property_removed) {
                  var kt = vt.options.hidden ? 0 : vt.options.grid_columns || vt.getNumColumns(), Jt = vt.options.hidden ? 0 : vt.options.grid_offset || 0, oe = !vt.options.hidden && (vt.options.grid_break || !1), we = { key: $t, width: kt, offset: Jt, height: vt.options.hidden ? 0 : vt.container.offsetHeight };
                  h.push(we), k[$] = h, oe && ($++, h = []);
                }
              }), this.layout === JSON.stringify(k)) return !1;
              for (this.layout = JSON.stringify(k), c = document.createElement("div"), t = 0; t < k.length; t++) for (h = this.theme.getGridRow(), c.appendChild(h), e = 0; e < k[t].length; e++) E = k[t][e].key, (I = this.editors[E]).options.hidden ? I.container.style.display = "none" : this.theme.setGridColumnSize(I.container, k[t][e].width, k[t][e].offset), h.appendChild(I.container);
            } else if (this.format === "grid") {
              for (this.property_order.forEach(function($t) {
                var vt = i.editors[$t];
                if (!vt.property_removed) {
                  for (var kt = !1, Jt = vt.options.hidden ? 0 : vt.options.grid_columns || vt.getNumColumns(), oe = vt.options.hidden ? 0 : vt.container.offsetHeight, we = 0; we < k.length; we++) k[we].width + Jt <= 12 && (!oe || 0.5 * k[we].minh < oe && 2 * k[we].maxh > oe) && (kt = we);
                  kt === !1 && (k.push({ width: 0, minh: 999999, maxh: 0, editors: [] }), kt = k.length - 1), k[kt].editors.push({ key: $t, width: Jt, height: oe }), k[kt].width += Jt, k[kt].minh = Math.min(k[kt].minh, oe), k[kt].maxh = Math.max(k[kt].maxh, oe);
                }
              }), t = 0; t < k.length; t++) if (k[t].width < 12) {
                var J = !1, X = 0;
                for (e = 0; e < k[t].editors.length; e++) (J === !1 || k[t].editors[e].width > k[t].editors[J].width) && (J = e), k[t].editors[e].width *= 12 / k[t].width, k[t].editors[e].width = Math.floor(k[t].editors[e].width), X += k[t].editors[e].width;
                X < 12 && (k[t].editors[J].width += 12 - X), k[t].width = 12;
              }
              if (this.layout === JSON.stringify(k)) return !1;
              for (this.layout = JSON.stringify(k), c = document.createElement("div"), t = 0; t < k.length; t++) for (h = this.theme.getGridRow(), c.appendChild(h), e = 0; e < k[t].editors.length; e++) E = k[t].editors[e].key, (I = this.editors[E]).options.hidden ? I.container.style.display = "none" : this.theme.setGridColumnSize(I.container, k[t].editors[e].width), h.appendChild(I.container);
            } else {
              if (c = document.createElement("div"), b) {
                var dt = document.createElement("div"), jt = this.theme.getTopTabHolder(this.translateProperty(this.schema.title)), xt = this.theme.getTopTabContentHolder(jt);
                for (this.property_order.forEach(function($t) {
                  var vt = i.editors[$t];
                  if (!vt.property_removed) {
                    var kt = i.theme.getTabContent(), Jt = vt.schema && (vt.schema.type === "object" || vt.schema.type === "array");
                    kt.isObjOrArray = Jt;
                    var oe = i.theme.getGridRow();
                    vt.tab || (i.basicPane === void 0 ? i.addRow(vt, jt, kt) : i.addRow(vt, jt, i.basicPane)), kt.id = i.getValidId(vt.tab_text.textContent), Jt ? (kt.appendChild(oe), xt.appendChild(kt), i.theme.addTopTab(jt, vt.tab)) : (dt.appendChild(oe), xt.childElementCount > 0 ? xt.firstChild.isObjOrArray && (kt.appendChild(dt), xt.insertBefore(kt, xt.firstChild), i.theme.insertBasicTopTab(vt.tab, jt), vt.basicPane = kt) : (kt.appendChild(dt), xt.appendChild(kt), i.theme.addTopTab(jt, vt.tab), vt.basicPane = kt)), vt.options.hidden ? vt.container.style.display = "none" : i.theme.setGridColumnSize(vt.container, 12), oe.appendChild(vt.container), vt.rowPane = kt;
                  }
                }); this.tabPanesContainer.firstChild; ) this.tabPanesContainer.removeChild(this.tabPanesContainer.firstChild);
                var It = this.tabs_holder.parentNode;
                It.removeChild(It.firstChild), It.appendChild(jt), this.tabPanesContainer = xt, this.tabs_holder = jt;
                var Vt = this.theme.getFirstTab(this.tabs_holder);
                return void (Vt && j(Vt, "click"));
              }
              this.property_order.forEach(function($t) {
                var vt = i.editors[$t];
                vt.property_removed || (h = i.theme.getGridRow(), c.appendChild(h), vt.options.hidden ? vt.container.style.display = "none" : i.theme.setGridColumnSize(vt.container, 12), h.appendChild(vt.container));
              });
            }
            for (; this.row_container.firstChild; ) this.row_container.removeChild(this.row_container.firstChild);
            this.row_container.appendChild(c);
          }
        } }, { key: "getPropertySchema", value: function(t) {
          var e = this, i = this.schema.properties[t] || {};
          i = v({}, i);
          var c = !!this.schema.properties[t];
          return this.schema.patternProperties && Object.keys(this.schema.patternProperties).forEach(function(h) {
            new RegExp(h).test(t) && (i.allOf = i.allOf || [], i.allOf.push(e.schema.patternProperties[h]), c = !0);
          }), !c && this.schema.additionalProperties && fn(this.schema.additionalProperties) === "object" && (i = v({}, this.schema.additionalProperties)), i;
        } }, { key: "preBuild", value: function() {
          var t = this;
          if (Ye(Te(n.prototype), "preBuild", this).call(this), this.editors = {}, this.cached_editors = {}, this.format = this.options.layout || this.options.object_layout || this.schema.format || this.jsoneditor.options.object_layout || "normal", this.schema.properties = this.schema.properties || {}, this.minwidth = 0, this.maxwidth = 0, this.options.table_row) Object.entries(this.schema.properties).forEach(function(e) {
            var i = Dr(e, 2), c = i[0], h = i[1], b = t.jsoneditor.getEditorClass(h);
            t.editors[c] = t.jsoneditor.createEditor(b, { jsoneditor: t.jsoneditor, schema: h, path: "".concat(t.path, ".").concat(c), parent: t, compact: !0, required: !0 }, t.currentDepth + 1), t.editors[c].preBuild();
            var k = t.editors[c].options.hidden ? 0 : t.editors[c].options.grid_columns || t.editors[c].getNumColumns();
            t.minwidth += k, t.maxwidth += k;
          }), this.no_link_holder = !0;
          else {
            if (this.options.table) throw new Error("Not supported yet");
            this.schema.defaultProperties || (this.jsoneditor.options.display_required_only || this.options.display_required_only ? this.schema.defaultProperties = Object.keys(this.schema.properties).filter(function(e) {
              return t.isRequiredObject({ key: e, schema: t.schema.properties[e] });
            }) : this.schema.defaultProperties = Object.keys(this.schema.properties)), this.maxwidth += 1, Array.isArray(this.schema.defaultProperties) && this.schema.defaultProperties.forEach(function(e) {
              t.addObjectProperty(e, !0), t.editors[e] && (t.minwidth = Math.max(t.minwidth, t.editors[e].options.grid_columns || t.editors[e].getNumColumns()), t.maxwidth += t.editors[e].options.grid_columns || t.editors[e].getNumColumns());
            });
          }
          this.property_order = Object.keys(this.editors), this.property_order = this.property_order.sort(function(e, i) {
            var c = t.editors[e].schema.propertyOrder, h = t.editors[i].schema.propertyOrder;
            return typeof c != "number" && (c = 1e3), typeof h != "number" && (h = 1e3), c - h;
          });
        } }, { key: "addTab", value: function(t) {
          var e = this, i = this.rows[t].schema && (this.rows[t].schema.type === "object" || this.rows[t].schema.type === "array");
          this.tabs_holder && (this.rows[t].tab_text = document.createElement("span"), this.rows[t].tab_text.textContent = i ? this.rows[t].getHeaderText() : this.schema.basicCategoryTitle === void 0 ? "Basic" : this.schema.basicCategoryTitle, this.rows[t].tab = this.theme.getTopTab(this.rows[t].tab_text, this.getValidId(this.rows[t].tab_text.textContent)), this.rows[t].tab.addEventListener("click", function(c) {
            e.active_tab = e.rows[t].tab, e.refreshTabs(), c.preventDefault(), c.stopPropagation();
          }));
        } }, { key: "addRow", value: function(t, e, i) {
          var c = this.rows.length, h = t.schema.type === "object" || t.schema.type === "array";
          this.rows[c] = t, this.rows[c].rowPane = i, h ? (this.addTab(c), this.theme.addTopTab(e, this.rows[c].tab)) : this.basicTab === void 0 ? (this.addTab(c), this.basicTab = c, this.basicPane = i, this.theme.addTopTab(e, this.rows[c].tab)) : (this.rows[c].tab = this.rows[this.basicTab].tab, this.rows[c].tab_text = this.rows[this.basicTab].tab_text, this.rows[c].rowPane = this.rows[this.basicTab].rowPane);
        } }, { key: "refreshTabs", value: function(t) {
          var e = this, i = this.basicTab !== void 0, c = !1;
          this.rows.forEach(function(h) {
            h.tab && h.rowPane && h.rowPane.parentNode && (i && h.tab === e.rows[e.basicTab].tab && c || (t ? h.tab_text.textContent = h.getHeaderText() : (i && h.tab === e.rows[e.basicTab].tab && (c = !0), h.tab === e.active_tab ? e.theme.markTabActive(h) : e.theme.markTabInactive(h))));
          });
        } }, { key: "build", value: function() {
          var t = this, e = this.format === "categories";
          if (this.rows = [], this.active_tab = null, this.options.table_row) this.editor_holder = this.container, Object.entries(this.editors).forEach(function(c) {
            var h = Dr(c, 2), b = h[0], k = h[1], E = t.theme.getTableCell();
            t.editor_holder.appendChild(E), k.setContainer(E), k.build(), k.postBuild(), k.setOptInCheckbox(k.header), k.setValue(k.getDefault(), !0), t.editors[b].options.hidden && (E.style.display = "none"), t.editors[b].options.input_width && (E.style.width = t.editors[b].options.input_width);
          });
          else {
            if (this.options.table) throw new Error("Not supported yet");
            this.header = "", this.options.compact || (this.header = document.createElement("span"), this.header.textContent = this.getTitle()), this.title = this.theme.getHeader(this.header, this.getPathDepth()), this.title.classList.add("je-object__title"), this.controls = this.theme.getButtonHolder(), this.controls.classList.add("je-object__controls"), this.container.appendChild(this.title), this.container.appendChild(this.controls), this.container.classList.add("je-object__container"), this.editjson_holder = this.theme.getModal(), this.editjson_textarea_label = this.theme.getHiddenLabel(this.translate("button_edit_json")), this.editjson_textarea_label.setAttribute("for", this.path + "-edit-json-textarea"), this.editjson_textarea = this.theme.getTextareaInput(), this.editjson_textarea.setAttribute("id", this.path + "-edit-json-textarea"), this.editjson_textarea.setAttribute("aria-labelledby", this.path + "-edit-json-textarea"), this.editjson_textarea.classList.add("je-edit-json--textarea"), this.editjson_save = this.getButton("button_save", "save", "button_save"), this.editjson_save.classList.add("json-editor-btntype-save"), this.editjson_save.addEventListener("click", function(c) {
              c.preventDefault(), c.stopPropagation(), t.saveJSON();
            }), this.editjson_copy = this.getButton("button_copy", "copy", "button_copy"), this.editjson_copy.classList.add("json-editor-btntype-copy"), this.editjson_copy.addEventListener("click", function(c) {
              c.preventDefault(), c.stopPropagation(), t.copyJSON();
            }), this.editjson_cancel = this.getButton("button_cancel", "cancel", "button_cancel"), this.editjson_cancel.classList.add("json-editor-btntype-cancel"), this.editjson_cancel.addEventListener("click", function(c) {
              c.preventDefault(), c.stopPropagation(), t.hideEditJSON();
            }), this.editjson_holder.appendChild(this.editjson_textarea_label), this.editjson_holder.appendChild(this.editjson_textarea), this.editjson_holder.appendChild(this.editjson_save), this.editjson_holder.appendChild(this.editjson_copy), this.editjson_holder.appendChild(this.editjson_cancel), this.addproperty_holder = this.theme.getModal(), this.addproperty_list = document.createElement("div"), this.addproperty_list.classList.add("property-selector"), this.addproperty_add = this.getButton("button_add", "add", "button_add"), this.addproperty_add.classList.add("json-editor-btntype-add"), this.addproperty_input = this.theme.getFormInputField("text"), this.addproperty_input.setAttribute("placeholder", "Property name..."), this.addproperty_input_label = this.theme.getHiddenLabel(this.translate("button_properties")), this.addproperty_input_label.setAttribute("for", this.path + "-property-selector"), this.addproperty_input.classList.add("property-selector-input"), this.addproperty_input.setAttribute("id", this.path + "-property-selector"), this.addproperty_input.setAttribute("aria-labelledby", this.path + "-property-selector"), this.addproperty_add.addEventListener("click", function(c) {
              if (c.preventDefault(), c.stopPropagation(), t.addproperty_input.value) {
                if (t.editors[t.addproperty_input.value]) return void window.alert("there is already a property with that name");
                t.addObjectProperty(t.addproperty_input.value), t.editors[t.addproperty_input.value] && t.editors[t.addproperty_input.value].disable();
                var h = t.editors[t.addproperty_input.value].key, b = t.editors[t.addproperty_input.value].type, k = t.editors[t.addproperty_input.value].path;
                t.onChange(!0, !1, { event: "add", data: { key: h, type: b, path: k } });
              }
            }), this.addproperty_input.addEventListener("input", function(c) {
              c.target.previousSibling.previousSibling.childNodes.forEach(function(h) {
                var b = h.innerText, k = c.target.value;
                t.options.case_sensitive_property_search || t.jsoneditor.options.case_sensitive_property_search || (b = b.toLowerCase(), k = k.toLowerCase()), b.includes(k) ? h.style.display = "" : h.style.display = "none";
              });
            }), this.addproperty_holder.appendChild(this.addproperty_list), this.addproperty_holder.appendChild(this.addproperty_input_label), this.addproperty_holder.appendChild(this.addproperty_input), this.addproperty_holder.appendChild(this.addproperty_add);
            var i = document.createElement("div");
            i.style.clear = "both", this.addproperty_holder.appendChild(i), this.onOutsideModalClickListener = this.onOutsideModalClick.bind(this), document.addEventListener("click", this.onOutsideModalClickListener, !0), this.schema.description && (this.description = this.theme.getDescription(this.translateProperty(this.schema.description)), this.container.appendChild(this.description)), this.error_holder = document.createElement("div"), this.container.appendChild(this.error_holder), this.editor_holder = this.theme.getIndentedPanel(), this.container.appendChild(this.editor_holder), this.row_container = this.theme.getGridContainer(), e ? (this.tabs_holder = this.theme.getTopTabHolder(this.getValidId(this.translateProperty(this.schema.title))), this.tabPanesContainer = this.theme.getTopTabContentHolder(this.tabs_holder), this.editor_holder.appendChild(this.tabs_holder)) : (this.tabs_holder = this.theme.getTabHolder(this.getValidId(this.translateProperty(this.schema.title))), this.tabPanesContainer = this.theme.getTabContentHolder(this.tabs_holder), this.editor_holder.appendChild(this.row_container)), Object.values(this.editors).forEach(function(c) {
              var h = t.theme.getTabContent(), b = t.theme.getGridColumn(), k = !(!c.schema || c.schema.type !== "object" && c.schema.type !== "array");
              if (h.isObjOrArray = k, e) {
                if (k) {
                  var E = t.theme.getGridContainer();
                  E.appendChild(b), h.appendChild(E), t.tabPanesContainer.appendChild(h), t.row_container = E;
                } else t.row_container_basic === void 0 && (t.row_container_basic = t.theme.getGridContainer(), h.appendChild(t.row_container_basic), t.tabPanesContainer.childElementCount === 0 ? t.tabPanesContainer.appendChild(h) : t.tabPanesContainer.insertBefore(h, t.tabPanesContainer.childNodes[1])), t.row_container_basic.appendChild(b);
                t.addRow(c, t.tabs_holder, h), h.id = t.getValidId(c.schema.title);
              } else t.row_container.appendChild(b);
              c.setContainer(b), c.build(), c.postBuild(), c.setOptInCheckbox(c.header);
            }), this.rows[0] && j(this.rows[0].tab, "click"), this.collapsed = !1, this.collapse_control = this.getButton("", "collapse", "button_collapse"), this.collapse_control.classList.add("json-editor-btntype-toggle"), this.title.insertBefore(this.collapse_control, this.title.childNodes[0]), this.collapse_control.addEventListener("click", function(c) {
              c.preventDefault(), c.stopPropagation(), t.collapsed ? (t.editor_holder.style.display = "", t.collapsed = !1, t.setButtonText(t.collapse_control, "", "collapse", "button_collapse")) : (t.editor_holder.style.display = "none", t.collapsed = !0, t.setButtonText(t.collapse_control, "", "expand", "button_expand"));
            }), this.options.collapsed && j(this.collapse_control, "click"), this.schema.options && this.schema.options.disable_collapse !== void 0 ? this.schema.options.disable_collapse && (this.collapse_control.style.display = "none") : this.jsoneditor.options.disable_collapse && (this.collapse_control.style.display = "none"), this.editjson_control = this.getButton("JSON", "edit", "button_edit_json"), this.editjson_control.classList.add("json-editor-btntype-editjson"), this.editjson_control.addEventListener("click", function(c) {
              c.preventDefault(), c.stopPropagation(), t.toggleEditJSON();
            }), this.controls.appendChild(this.editjson_control), this.controls.insertBefore(this.editjson_holder, this.controls.childNodes[0]), this.schema.options && this.schema.options.disable_edit_json !== void 0 ? this.schema.options.disable_edit_json && (this.editjson_control.style.display = "none") : this.jsoneditor.options.disable_edit_json && (this.editjson_control.style.display = "none"), this.addproperty_button = this.getButton("properties", "edit_properties", "button_object_properties"), this.addproperty_button.classList.add("json-editor-btntype-properties"), this.addproperty_button.addEventListener("click", function(c) {
              c.preventDefault(), c.stopPropagation(), t.toggleAddProperty();
            }), this.controls.appendChild(this.addproperty_button), this.controls.insertBefore(this.addproperty_holder, this.controls.childNodes[1]), this.refreshAddProperties(), this.deactivateNonRequiredProperties(!1);
          }
          this.options.table_row ? (this.editor_holder = this.container, this.property_order.forEach(function(c) {
            t.editor_holder.appendChild(t.editors[c].container);
          })) : (this.layoutEditors(), this.layoutEditors()), (this.schema.readOnly || this.schema.readonly) && this.disable();
        } }, { key: "deactivateNonRequiredProperties", value: function(t) {
          var e = this, i = this.jsoneditor.options.show_opt_in, c = this.options.show_opt_in !== void 0, h = c && this.options.show_opt_in === !0, b = c && this.options.show_opt_in === !1;
          (h || !b && i || !c && i) && Object.entries(this.editors).forEach(function(k) {
            var E = Dr(k, 2), I = E[0], $ = E[1];
            e.isRequiredObject($) || e.editors[I].deactivate(), t && typeof e.editors[I].deactivateNonRequiredProperties == "function" && e.editors[I].deactivateNonRequiredProperties(t);
          });
        } }, { key: "showEditJSON", value: function() {
          this.editjson_holder && (this.hideAddProperty(), this.editjson_holder.style.left = "".concat(this.editjson_control.offsetLeft, "px"), this.editjson_holder.style.top = "".concat(this.editjson_control.offsetTop + this.editjson_control.offsetHeight, "px"), this.editjson_textarea.value = JSON.stringify(this.getValue(), null, 2), this.disable(), this.editjson_holder.style.display = "", this.editjson_control.disabled = !1, this.editing_json = !0);
        } }, { key: "hideEditJSON", value: function() {
          this.editjson_holder && this.editing_json && (this.editjson_holder.style.display = "none", this.enable(), this.editing_json = !1);
        } }, { key: "copyJSON", value: function() {
          this.editjson_holder && navigator.clipboard.writeText(this.editjson_textarea.value).catch(function(t) {
            return window.alert(t);
          });
        } }, { key: "saveJSON", value: function() {
          if (this.editjson_holder) try {
            var t = JSON.parse(this.editjson_textarea.value);
            this.setValue(t), this.hideEditJSON(), this.onChange(!0);
          } catch (e) {
            throw window.alert("invalid JSON"), e;
          }
        } }, { key: "toggleEditJSON", value: function() {
          this.editing_json ? this.hideEditJSON() : this.showEditJSON();
        } }, { key: "insertPropertyControlUsingPropertyOrder", value: function(t, e, i) {
          var c;
          this.schema.properties[t] && (c = this.schema.properties[t].propertyOrder), typeof c != "number" && (c = 1e3), e.propertyOrder = c;
          for (var h = 0; h < i.childNodes.length; h++) {
            var b = i.childNodes[h];
            if (e.propertyOrder < b.propertyOrder) {
              this.addproperty_list.insertBefore(e, b), e = null;
              break;
            }
          }
          e && this.addproperty_list.appendChild(e);
        } }, { key: "addPropertyCheckbox", value: function(t) {
          var e, i = this, c = this.theme.getCheckbox();
          e = this.schema.properties[t] && this.schema.properties[t].title ? this.schema.properties[t].title : t;
          var h = this.theme.getCheckboxLabel(e), b = this.theme.getFormControl(h, c, null, null, this.path + "-" + t);
          return b.style.paddingBottom = b.style.marginBottom = b.style.paddingTop = b.style.marginTop = 0, b.style.height = "auto", this.insertPropertyControlUsingPropertyOrder(t, b, this.addproperty_list), c.checked = t in this.editors, c.addEventListener("change", function() {
            c.checked ? i.addObjectProperty(t) : i.removeObjectProperty(t), i.onChange(!0);
          }), this.addproperty_checkboxes[t] = c, c;
        } }, { key: "showAddProperty", value: function() {
          this.addproperty_holder && (this.hideEditJSON(), this.addproperty_holder.style.left = "".concat(this.addproperty_button.offsetLeft, "px"), this.addproperty_holder.style.top = "".concat(this.addproperty_button.offsetTop + this.addproperty_button.offsetHeight, "px"), this.disable(), this.adding_property = !0, this.addproperty_button.disabled = !1, this.addproperty_holder.style.display = "", this.refreshAddProperties());
        } }, { key: "hideAddProperty", value: function() {
          this.addproperty_holder && this.adding_property && (this.addproperty_holder.style.display = "none", this.enable(), this.adding_property = !1);
        } }, { key: "toggleAddProperty", value: function() {
          this.adding_property ? this.hideAddProperty() : this.showAddProperty();
        } }, { key: "removeObjectProperty", value: function(t) {
          if (this.editors[t]) {
            var e;
            if ((e = this.editors[t].schema) !== null && e !== void 0 && (e = e.options) !== null && e !== void 0 && e.dependencies) return;
            this.editors[t].unregister(), delete this.editors[t], this.refreshValue(), this.layoutEditors();
          }
        } }, { key: "getSchemaOnMaxDepth", value: function(t) {
          return Object.keys(t).reduce(function(e, i) {
            switch (i) {
              case "$ref":
                return e;
              case "properties":
              case "items":
                return Fr(Fr({}, e), {}, Zi({}, i, {}));
              case "additionalProperties":
              case "propertyNames":
                return Fr(Fr({}, e), {}, Zi({}, i, !0));
              default:
                return Fr(Fr({}, e), {}, Zi({}, i, t[i]));
            }
          }, {});
        } }, { key: "addObjectProperty", value: function(t, e) {
          if (!this.editors[t]) {
            if (this.cached_editors[t]) {
              if (this.editors[t] = this.cached_editors[t], e) return;
              this.editors[t].register();
            } else {
              if (!(this.canHaveAdditionalProperties() || this.schema.properties && this.schema.properties[t] || this.schema.patternProperties && Object.keys(this.schema.patternProperties).find(function(k) {
                return new RegExp(k).test(t);
              }))) return;
              var i = this.getPropertySchema(t);
              typeof i.propertyOrder != "number" && (i.propertyOrder = Object.keys(this.editors).length + 1e3);
              var c = this.jsoneditor.getEditorClass(i), h = this.jsoneditor.options.max_depth;
              if (this.editors[t] = this.jsoneditor.createEditor(c, { jsoneditor: this.jsoneditor, schema: h && this.currentDepth >= h ? this.getSchemaOnMaxDepth(i) : i, path: "".concat(this.path, ".").concat(t), parent: this }, this.currentDepth + 1), this.editors[t].preBuild(), !e) {
                var b = this.theme.getChildEditorHolder();
                this.editor_holder.appendChild(b), this.editors[t].setContainer(b), this.editors[t].build(), this.editors[t].postBuild(), this.editors[t].setOptInCheckbox(c.header), this.editors[t].activate();
              }
              this.cached_editors[t] = this.editors[t];
            }
            e || (this.refreshValue(), this.layoutEditors());
          }
        } }, { key: "onOutsideModalClick", value: function(t) {
          var e = t.path || t.composedPath && t.composedPath();
          this.addproperty_holder && !this.addproperty_holder.contains(e[0]) && this.adding_property && (t.preventDefault(), t.stopPropagation(), this.toggleAddProperty());
        } }, { key: "onChildEditorChange", value: function(t, e) {
          this.refreshValue(), Ye(Te(n.prototype), "onChildEditorChange", this).call(this, t, e);
        } }, { key: "canHaveAdditionalProperties", value: function() {
          return typeof this.schema.additionalProperties == "boolean" ? this.schema.additionalProperties : fn(this.schema.additionalProperties) === "object" && this.schema.additionalProperties !== null || (typeof this.options.no_additional_properties == "boolean" ? !this.options.no_additional_properties : typeof this.jsoneditor.options.no_additional_properties != "boolean" || !this.jsoneditor.options.no_additional_properties);
        } }, { key: "destroy", value: function() {
          Object.values(this.cached_editors).forEach(function(t) {
            return t.destroy();
          }), this.editor_holder && (this.editor_holder.innerHTML = ""), this.title && this.title.parentNode && this.title.parentNode.removeChild(this.title), this.error_holder && this.error_holder.parentNode && this.error_holder.parentNode.removeChild(this.error_holder), this.editors = null, this.cached_editors = null, this.editor_holder && this.editor_holder.parentNode && this.editor_holder.parentNode.removeChild(this.editor_holder), this.editor_holder = null, document.removeEventListener("click", this.onOutsideModalClickListener, !0), Ye(Te(n.prototype), "destroy", this).call(this);
        } }, { key: "getValue", value: function() {
          if (this.dependenciesFulfilled) {
            var t = Ye(Te(n.prototype), "getValue", this).call(this);
            return t && (this.jsoneditor.options.remove_empty_properties || this.options.remove_empty_properties) && Object.keys(t).forEach(function(e) {
              var i;
              ((i = t[e]) === void 0 || i === "" || i === Object(i) && Object.keys(i).length === 0 && i.constructor === Object) && delete t[e];
            }), t && (this.jsoneditor.options.remove_false_properties || this.options.remove_false_properties) && Object.keys(t).forEach(function(e) {
              t[e] === !1 && delete t[e];
            }), t;
          }
        } }, { key: "refreshValue", value: function() {
          var t = this;
          this.value = {}, this.editors && (Object.keys(this.editors).forEach(function(e) {
            t.editors[e].isActive() && (t.editors[e].refreshValue(), t.value[e] = t.editors[e].getValue());
          }), Object.keys(this.editors).forEach(function(e) {
            t.editors[e].isActive() && t.activateDependentRequired(t.editors[e].key);
          }), this.adding_property && this.refreshAddProperties());
        } }, { key: "activateDependentRequired", value: function(t) {
          var e = this;
          this.getDependentRequired(t).forEach(function(i) {
            var c;
            Object.entries(e.cached_editors).forEach(function(h) {
              var b = Dr(h, 2), k = (b[0], b[1]);
              k.key === i && (c = k);
            }), c && !c.isActive() && c.activate();
          });
        } }, { key: "getDependentRequired", value: function(t) {
          return this.schema.dependentRequired && x(this.schema.dependentRequired, t) ? this.schema.dependentRequired[t] : [];
        } }, { key: "refreshAddProperties", value: function() {
          var t = this;
          if (this.options.disable_properties || this.options.disable_properties !== !1 && this.jsoneditor.options.disable_properties) this.addproperty_button.style.display = "none";
          else {
            var e, i = 0, c = !1;
            Object.keys(this.editors).forEach(function(h) {
              return i++;
            }), e = this.canHaveAdditionalProperties() && !(this.schema.maxProperties !== void 0 && i >= this.schema.maxProperties), this.addproperty_checkboxes && (this.addproperty_list.innerHTML = ""), this.addproperty_checkboxes = {}, Object.keys(this.cached_editors).forEach(function(h) {
              t.addPropertyCheckbox(h), t.isRequiredObject(t.cached_editors[h]) && h in t.editors && (t.addproperty_checkboxes[h].disabled = !0), t.schema.minProperties !== void 0 && i <= t.schema.minProperties ? (t.addproperty_checkboxes[h].disabled = t.addproperty_checkboxes[h].checked, t.addproperty_checkboxes[h].checked || (c = !0)) : h in t.editors ? c = !0 : e || x(t.schema.properties, h) ? (t.addproperty_checkboxes[h].disabled = !1, c = !0) : t.addproperty_checkboxes[h].disabled = !0;
            }), this.canHaveAdditionalProperties() && (c = !0), Object.keys(this.schema.properties).forEach(function(h) {
              t.cached_editors[h] || (c = !0, t.addPropertyCheckbox(h));
            }), c ? this.canHaveAdditionalProperties() ? this.addproperty_add.disabled = !e : (this.addproperty_add.style.display = "none", this.addproperty_input.style.display = "none") : (this.hideAddProperty(), this.addproperty_button.style.display = "none");
          }
        } }, { key: "isRequiredObject", value: function(t) {
          if (t) return typeof t.schema.required == "boolean" ? t.schema.required : Array.isArray(this.schema.required) ? this.schema.required.includes(t.key) : !!this.jsoneditor.options.required_by_default;
        } }, { key: "setValue", value: function(t, e) {
          var i = this;
          (fn(t = (t = this.applyConstFilter(t)) || {}) !== "object" || Array.isArray(t)) && (t = {}), Object.entries(this.cached_editors).forEach(function(c) {
            var h = Dr(c, 2), b = h[0], k = h[1];
            t[b] !== void 0 ? (i.addObjectProperty(b), k.setValue(t[b], e), k.activate(), i.disabled && k.disable()) : e || i.isRequiredObject(k) ? k.setValue(k.getDefault(), e) : i.jsoneditor.options.show_opt_in || i.options.show_opt_in ? k.deactivate() : i.removeObjectProperty(b);
          }), Object.entries(t).forEach(function(c) {
            var h = Dr(c, 2), b = h[0], k = h[1];
            i.cached_editors[b] || (i.addObjectProperty(b), i.editors[b] && i.editors[b].setValue(k, e, !!i.editors[b].template));
          }), this.refreshValue(), this.layoutEditors(), this.onChange();
        } }, { key: "showValidationErrors", value: function(t) {
          var e = this, i = [], c = [];
          t.forEach(function(h) {
            h.path === e.path ? i.push(h) : c.push(h);
          }), this.error_holder && (i.length ? (this.error_holder.innerHTML = "", this.error_holder.style.display = "", i.forEach(function(h) {
            h.errorcount && h.errorcount > 1 && (h.message += " (".concat(h.errorcount, " errors)")), e.error_holder.appendChild(e.theme.getErrorMessage(h.message));
          })) : this.error_holder.style.display = "none"), this.options.table_row && (i.length ? this.theme.addTableRowError(this.container) : this.theme.removeTableRowError(this.container)), Object.values(this.editors).forEach(function(h) {
            h.showValidationErrors(c);
          });
        } }]) && Kh(r.prototype, s), Object.defineProperty(r, "prototype", { writable: !1 }), r;
        var r, s;
      }(F);
      function Mr(o) {
        return Mr = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, Mr(o);
      }
      function Zh(o, n) {
        for (var r = 0; r < n.length; r++) {
          var s = n[r];
          s.enumerable = s.enumerable || !1, s.configurable = !0, "value" in s && (s.writable = !0), Object.defineProperty(o, Qh(s.key), s);
        }
      }
      function Qh(o) {
        var n = function(r, s) {
          if (Mr(r) != "object" || !r) return r;
          var t = r[Symbol.toPrimitive];
          if (t !== void 0) {
            var e = t.call(r, "string");
            if (Mr(e) != "object") return e;
            throw new TypeError("@@toPrimitive must return a primitive value.");
          }
          return String(r);
        }(o);
        return Mr(n) == "symbol" ? n : n + "";
      }
      function Xh(o, n, r) {
        return n = yn(n), function(s, t) {
          if (t && (Mr(t) === "object" || typeof t == "function")) return t;
          if (t !== void 0) throw new TypeError("Derived constructors may only return object or undefined");
          return function(e) {
            if (e === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
          }(s);
        }(o, ll() ? Reflect.construct(n, r || [], yn(o).constructor) : n.apply(o, r));
      }
      function ll() {
        try {
          var o = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {
          }));
        } catch {
        }
        return (ll = function() {
          return !!o;
        })();
      }
      function Vr() {
        return Vr = typeof Reflect < "u" && Reflect.get ? Reflect.get.bind() : function(o, n, r) {
          var s = function(e, i) {
            for (; !Object.prototype.hasOwnProperty.call(e, i) && (e = yn(e)) !== null; ) ;
            return e;
          }(o, n);
          if (s) {
            var t = Object.getOwnPropertyDescriptor(s, n);
            return t.get ? t.get.call(arguments.length < 3 ? o : r) : t.value;
          }
        }, Vr.apply(this, arguments);
      }
      function yn(o) {
        return yn = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(n) {
          return n.__proto__ || Object.getPrototypeOf(n);
        }, yn(o);
      }
      function es(o, n) {
        return es = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(r, s) {
          return r.__proto__ = s, r;
        }, es(o, n);
      }
      al.rules = { ".je-object__title": "display:inline-block", ".je-object__controls": "margin:0%200%200%2010px", ".je-object__container": "position:relative", ".je-object__property-checkbox": "margin:0;height:auto", ".property-selector": "width:295px;max-height:160px;padding:5px%200;overflow-y:auto;overflow-x:hidden;padding-left:5px", ".property-selector-input": "width:220px;margin-bottom:0;display:inline-block", ".json-editor-btntype-toggle": "margin:0%2010px%200%200", ".je-edit-json--textarea": "height:170px;width:300px;display:block" };
      var td = function(o) {
        function n() {
          return function(t, e) {
            if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
          }(this, n), Xh(this, n, arguments);
        }
        return function(t, e) {
          if (typeof e != "function" && e !== null) throw new TypeError("Super expression must either be null or a function");
          t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && es(t, e);
        }(n, o), r = n, (s = [{ key: "preBuild", value: function() {
          Vr(yn(n.prototype), "preBuild", this).call(this);
        } }, { key: "build", value: function() {
          var t = this;
          this.label = "", this.options.compact || (this.header = this.label = this.theme.getFormInputLabel(this.getTitle(), this.isRequired())), this.schema.description && (this.description = this.theme.getFormInputDescription(this.translateProperty(this.schema.description))), this.options.infoText && (this.infoButton = this.theme.getInfoButton(this.translateProperty(this.options.infoText))), this.options.compact && this.container.classList.add("compact"), this.radioContainer = document.createElement("div"), this.radioGroup = [];
          for (var e = function(I) {
            t.setValue(I.currentTarget.value), t.onChange(!0), t.radioGroup.forEach(function($) {
              $.checked = $.value === t.getValue();
            });
          }, i = 0; i < this.enum_values.length; i++) {
            var c = { id: "".concat(this.formname, "[").concat(i, "]"), value: this.enum_values[i] };
            this.jsoneditor.options.use_name_attributes && (c.name = this.formname), this.input = this.theme.getFormRadio(c), this.setInputAttributes(["id", "value", "name"]), this.input.addEventListener("change", e, !1), this.radioGroup.push(this.input);
            var h = this.theme.getFormRadioLabel(this.enum_display[i]);
            h.htmlFor = this.input.id;
            var b = this.theme.getFormRadioControl(h, this.input, !(this.options.layout !== "horizontal" && !this.options.compact));
            this.radioContainer.appendChild(b);
          }
          if (this.schema.readOnly || this.schema.readonly) {
            this.disable(!0);
            for (var k = 0; k < this.radioGroup.length; k++) this.radioGroup[k].disabled = !0;
            this.radioContainer.classList.add("readonly");
          }
          var E = this.theme.getContainer();
          E.appendChild(this.radioContainer), E.dataset.containerFor = "radio", this.input = E, this.control = this.theme.getFormControl(this.label, E, this.description, this.infoButton), this.container.appendChild(this.control), window.requestAnimationFrame(function() {
            t.input.parentNode && t.afterInputReady();
          });
        } }, { key: "enable", value: function() {
          if (!this.always_disabled) {
            for (var t = 0; t < this.radioGroup.length; t++) this.radioGroup[t].disabled = !1;
            this.radioContainer.classList.remove("readonly"), Vr(yn(n.prototype), "enable", this).call(this);
          }
        } }, { key: "disable", value: function(t) {
          t && (this.always_disabled = !0);
          for (var e = 0; e < this.radioGroup.length; e++) this.radioGroup[e].disabled = !0;
          this.radioContainer.classList.add("readonly"), Vr(yn(n.prototype), "disable", this).call(this);
        } }, { key: "destroy", value: function() {
          this.radioContainer.parentNode && this.radioContainer.parentNode.parentNode && this.radioContainer.parentNode.parentNode.removeChild(this.radioContainer.parentNode), this.label && this.label.parentNode && this.label.parentNode.removeChild(this.label), this.description && this.description.parentNode && this.description.parentNode.removeChild(this.description), Vr(yn(n.prototype), "destroy", this).call(this);
        } }, { key: "getNumColumns", value: function() {
          return 2;
        } }, { key: "setValue", value: function(t) {
          typeof (t = this.applyConstFilter(t)) != "string" && (t = String(t));
          for (var e = 0; e < this.radioGroup.length; e++) {
            if (this.radioGroup[e].value === t) {
              this.radioGroup[e].checked = !0;
              break;
            }
            this.radioGroup[e].checked = !1;
          }
          this.value = t, this.onChange();
        } }]) && Zh(r.prototype, s), Object.defineProperty(r, "prototype", { writable: !1 }), r;
        var r, s;
      }(gi);
      function Hr(o) {
        return Hr = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, Hr(o);
      }
      function ed(o, n) {
        for (var r = 0; r < n.length; r++) {
          var s = n[r];
          s.enumerable = s.enumerable || !1, s.configurable = !0, "value" in s && (s.writable = !0), Object.defineProperty(o, nd(s.key), s);
        }
      }
      function nd(o) {
        var n = function(r, s) {
          if (Hr(r) != "object" || !r) return r;
          var t = r[Symbol.toPrimitive];
          if (t !== void 0) {
            var e = t.call(r, "string");
            if (Hr(e) != "object") return e;
            throw new TypeError("@@toPrimitive must return a primitive value.");
          }
          return String(r);
        }(o);
        return Hr(n) == "symbol" ? n : n + "";
      }
      function rd(o, n, r) {
        return n = Ue(n), function(s, t) {
          if (t && (Hr(t) === "object" || typeof t == "function")) return t;
          if (t !== void 0) throw new TypeError("Derived constructors may only return object or undefined");
          return function(e) {
            if (e === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
          }(s);
        }(o, cl() ? Reflect.construct(n, r || [], Ue(o).constructor) : n.apply(o, r));
      }
      function cl() {
        try {
          var o = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {
          }));
        } catch {
        }
        return (cl = function() {
          return !!o;
        })();
      }
      function Fn() {
        return Fn = typeof Reflect < "u" && Reflect.get ? Reflect.get.bind() : function(o, n, r) {
          var s = function(e, i) {
            for (; !Object.prototype.hasOwnProperty.call(e, i) && (e = Ue(e)) !== null; ) ;
            return e;
          }(o, n);
          if (s) {
            var t = Object.getOwnPropertyDescriptor(s, n);
            return t.get ? t.get.call(arguments.length < 3 ? o : r) : t.value;
          }
        }, Fn.apply(this, arguments);
      }
      function Ue(o) {
        return Ue = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(n) {
          return n.__proto__ || Object.getPrototypeOf(n);
        }, Ue(o);
      }
      function ns(o, n) {
        return ns = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(r, s) {
          return r.__proto__ = s, r;
        }, ns(o, n);
      }
      var id = function(o) {
        function n() {
          return function(t, e) {
            if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
          }(this, n), rd(this, n, arguments);
        }
        return function(t, e) {
          if (typeof e != "function" && e !== null) throw new TypeError("Super expression must either be null or a function");
          t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && ns(t, e);
        }(n, o), r = n, (s = [{ key: "setValue", value: function(t, e, i) {
          t = this.applyConstFilter(t);
          var c = Fn(Ue(n.prototype), "setValue", this).call(this, t, e, i);
          c !== void 0 && c.changed && this.sceditor_instance && this.sceditor_instance.val(c.value);
        } }, { key: "build", value: function() {
          this.options.format = "textarea", Fn(Ue(n.prototype), "build", this).call(this), this.input_type = this.schema.format, this.input.setAttribute("data-schemaformat", this.input_type);
        } }, { key: "afterInputReady", value: function() {
          var t = this;
          if (window.sceditor) {
            var e = this.expandCallbacks("sceditor", v({}, { format: this.input_type, emoticonsEnabled: !1, width: "100%", height: 300, readOnly: this.schema.readOnly || this.schema.readonly || this.schema.template }, this.defaults.options.sceditor || {}, this.options.sceditor || {}, { element: this.input })), i = window.sceditor.instance(this.input);
            i === void 0 && window.sceditor.create(this.input, e), this.sceditor_instance = i || window.sceditor.instance(this.input), this.sceditor_instance.blur(function() {
              t.value = t.sceditor_instance.val(), t.sceditor_instance.updateOriginal(), t.is_dirty = !0, t.onChange(!0);
            }), this.theme.afterInputReady(this.input);
          } else Fn(Ue(n.prototype), "afterInputReady", this).call(this);
        } }, { key: "getNumColumns", value: function() {
          return 6;
        } }, { key: "enable", value: function() {
          !this.always_disabled && this.sceditor_instance && this.sceditor_instance.readOnly(!1), Fn(Ue(n.prototype), "enable", this).call(this);
        } }, { key: "disable", value: function(t) {
          this.sceditor_instance && this.sceditor_instance.readOnly(!0), Fn(Ue(n.prototype), "disable", this).call(this, t);
        } }, { key: "destroy", value: function() {
          this.sceditor_instance && (this.sceditor_instance.destroy(), this.sceditor_instance = null), Fn(Ue(n.prototype), "destroy", this).call(this);
        } }]) && ed(r.prototype, s), Object.defineProperty(r, "prototype", { writable: !1 }), r;
        var r, s;
      }(lt);
      function zr(o) {
        return zr = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, zr(o);
      }
      function od(o, n) {
        for (var r = 0; r < n.length; r++) {
          var s = n[r];
          s.enumerable = s.enumerable || !1, s.configurable = !0, "value" in s && (s.writable = !0), Object.defineProperty(o, sd(s.key), s);
        }
      }
      function sd(o) {
        var n = function(r, s) {
          if (zr(r) != "object" || !r) return r;
          var t = r[Symbol.toPrimitive];
          if (t !== void 0) {
            var e = t.call(r, "string");
            if (zr(e) != "object") return e;
            throw new TypeError("@@toPrimitive must return a primitive value.");
          }
          return String(r);
        }(o);
        return zr(n) == "symbol" ? n : n + "";
      }
      function ad(o, n, r) {
        return n = Ze(n), function(s, t) {
          if (t && (zr(t) === "object" || typeof t == "function")) return t;
          if (t !== void 0) throw new TypeError("Derived constructors may only return object or undefined");
          return function(e) {
            if (e === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
          }(s);
        }(o, ul() ? Reflect.construct(n, r || [], Ze(o).constructor) : n.apply(o, r));
      }
      function ul() {
        try {
          var o = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {
          }));
        } catch {
        }
        return (ul = function() {
          return !!o;
        })();
      }
      function rr() {
        return rr = typeof Reflect < "u" && Reflect.get ? Reflect.get.bind() : function(o, n, r) {
          var s = function(e, i) {
            for (; !Object.prototype.hasOwnProperty.call(e, i) && (e = Ze(e)) !== null; ) ;
            return e;
          }(o, n);
          if (s) {
            var t = Object.getOwnPropertyDescriptor(s, n);
            return t.get ? t.get.call(arguments.length < 3 ? o : r) : t.value;
          }
        }, rr.apply(this, arguments);
      }
      function Ze(o) {
        return Ze = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(n) {
          return n.__proto__ || Object.getPrototypeOf(n);
        }, Ze(o);
      }
      function rs(o, n) {
        return rs = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(r, s) {
          return r.__proto__ = s, r;
        }, rs(o, n);
      }
      var ld = function(o) {
        function n() {
          return function(t, e) {
            if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
          }(this, n), ad(this, n, arguments);
        }
        return function(t, e) {
          if (typeof e != "function" && e !== null) throw new TypeError("Super expression must either be null or a function");
          t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && rs(t, e);
        }(n, o), r = n, (s = [{ key: "setValue", value: function(t, e) {
          if (t = this.applyConstFilter(t), this.select2_instance) {
            e ? this.is_dirty = !1 : this.jsoneditor.options.show_errors === "change" && (this.is_dirty = !0);
            var i = this.updateValue(t);
            this.input.value = i, this.select2v4 ? this.select2_instance.val(i).trigger("change") : this.select2_instance.select2("val", i), this.onChange(!0);
          } else rr(Ze(n.prototype), "setValue", this).call(this, t, e);
        } }, { key: "afterInputReady", value: function() {
          var t = this;
          if (window.jQuery && window.jQuery.fn && window.jQuery.fn.select2 && !this.select2_instance) {
            var e = this.expandCallbacks("select2", v({}, this.defaults.options.select2 || {}, this.options.select2 || {}));
            this.newEnumAllowed = e.tags = !!e.tags && this.schema.type === "string", this.select2_instance = window.jQuery(this.input).select2(e), this.select2v4 = x(this.select2_instance.select2, "amd"), this.selectChangeHandler = function() {
              var i = t.select2v4 ? t.select2_instance.val() : t.select2_instance.select2("val");
              t.updateValue(i), t.onChange(!0);
            }, this.select2_instance.on("change", this.selectChangeHandler), this.select2_instance.on("select2-blur", this.selectChangeHandler);
          }
          rr(Ze(n.prototype), "afterInputReady", this).call(this);
        } }, { key: "updateValue", value: function(t) {
          var e = this.enum_values[0];
          return t = this.typecast(t || ""), this.enum_values.includes(t) ? e = t : this.newEnumAllowed && (e = this.addNewOption(t) ? t : e), this.value = e, e;
        } }, { key: "addNewOption", value: function(t) {
          var e, i = this.typecast(t), c = !1;
          return this.enum_values.includes(i) || i === "" || (this.enum_options.push("".concat(i)), this.enum_display.push("".concat(i)), this.enum_values.push(i), this.schema.enum.push(i), (e = this.input.querySelector('option[value="'.concat(i, '"]'))) ? e.removeAttribute("data-select2-tag") : this.select2_instance.append(new Option(i, i, !1, !1)).trigger("change"), c = !0), c;
        } }, { key: "enable", value: function() {
          this.always_disabled || this.select2_instance && (this.select2v4 ? this.select2_instance.prop("disabled", !1) : this.select2_instance.select2("enable", !0)), rr(Ze(n.prototype), "enable", this).call(this);
        } }, { key: "disable", value: function(t) {
          this.select2_instance && (this.select2v4 ? this.select2_instance.prop("disabled", !0) : this.select2_instance.select2("enable", !1)), rr(Ze(n.prototype), "disable", this).call(this, t);
        } }, { key: "destroy", value: function() {
          this.select2_instance && (this.select2_instance.select2("destroy"), this.select2_instance = null), rr(Ze(n.prototype), "destroy", this).call(this);
        } }]) && od(r.prototype, s), Object.defineProperty(r, "prototype", { writable: !1 }), r;
        var r, s;
      }(gi);
      function qr(o) {
        return qr = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, qr(o);
      }
      function cd(o, n) {
        for (var r = 0; r < n.length; r++) {
          var s = n[r];
          s.enumerable = s.enumerable || !1, s.configurable = !0, "value" in s && (s.writable = !0), Object.defineProperty(o, ud(s.key), s);
        }
      }
      function ud(o) {
        var n = function(r, s) {
          if (qr(r) != "object" || !r) return r;
          var t = r[Symbol.toPrimitive];
          if (t !== void 0) {
            var e = t.call(r, "string");
            if (qr(e) != "object") return e;
            throw new TypeError("@@toPrimitive must return a primitive value.");
          }
          return String(r);
        }(o);
        return qr(n) == "symbol" ? n : n + "";
      }
      function hd(o, n, r) {
        return n = $e(n), function(s, t) {
          if (t && (qr(t) === "object" || typeof t == "function")) return t;
          if (t !== void 0) throw new TypeError("Derived constructors may only return object or undefined");
          return function(e) {
            if (e === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
          }(s);
        }(o, hl() ? Reflect.construct(n, r || [], $e(o).constructor) : n.apply(o, r));
      }
      function hl() {
        try {
          var o = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {
          }));
        } catch {
        }
        return (hl = function() {
          return !!o;
        })();
      }
      function Dn() {
        return Dn = typeof Reflect < "u" && Reflect.get ? Reflect.get.bind() : function(o, n, r) {
          var s = function(e, i) {
            for (; !Object.prototype.hasOwnProperty.call(e, i) && (e = $e(e)) !== null; ) ;
            return e;
          }(o, n);
          if (s) {
            var t = Object.getOwnPropertyDescriptor(s, n);
            return t.get ? t.get.call(arguments.length < 3 ? o : r) : t.value;
          }
        }, Dn.apply(this, arguments);
      }
      function $e(o) {
        return $e = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(n) {
          return n.__proto__ || Object.getPrototypeOf(n);
        }, $e(o);
      }
      function is(o, n) {
        return is = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(r, s) {
          return r.__proto__ = s, r;
        }, is(o, n);
      }
      var dd = function(o) {
        function n() {
          return function(t, e) {
            if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
          }(this, n), hd(this, n, arguments);
        }
        return function(t, e) {
          if (typeof e != "function" && e !== null) throw new TypeError("Super expression must either be null or a function");
          t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && is(t, e);
        }(n, o), r = n, (s = [{ key: "setValue", value: function(t, e) {
          if (t = this.applyConstFilter(t), this.selectize_instance) {
            e ? this.is_dirty = !1 : this.jsoneditor.options.show_errors === "change" && (this.is_dirty = !0);
            var i = this.updateValue(t);
            this.input.value = i, this.selectize_instance.clear(!0), this.selectize_instance.setValue(i), this.onChange(!0);
          } else Dn($e(n.prototype), "setValue", this).call(this, t, e);
        } }, { key: "afterInputReady", value: function() {
          var t = this;
          if (window.jQuery && window.jQuery.fn && window.jQuery.fn.selectize && !this.selectize_instance) {
            var e = this.expandCallbacks("selectize", v({}, this.defaults.options.selectize || {}, this.options.selectize || {}));
            this.newEnumAllowed = e.create = !!e.create && this.schema.type === "string", this.selectize_instance = window.jQuery(this.input).selectize(e)[0].selectize, this.control.removeEventListener("change", this.multiselectChangeHandler), this.multiselectChangeHandler = function(i) {
              t.updateValue(i), t.onChange(!0);
            }, this.selectize_instance.on("change", this.multiselectChangeHandler);
          }
          Dn($e(n.prototype), "afterInputReady", this).call(this);
        } }, { key: "updateValue", value: function(t) {
          var e = this.enum_values[0];
          return t = this.typecast(t || ""), this.enum_values.includes(t) ? e = t : this.newEnumAllowed && (e = this.addNewOption(t) ? t : e), this.value = e, e;
        } }, { key: "addNewOption", value: function(t) {
          var e = this.typecast(t), i = !1;
          return this.enum_values.includes(e) || e === "" || (this.enum_options.push("".concat(e)), this.enum_display.push("".concat(e)), this.enum_values.push(e), this.schema.enum.push(e), this.selectize_instance.addItem(e), this.selectize_instance.refreshOptions(!1), i = !0), i;
        } }, { key: "onWatchedFieldChange", value: function() {
          var t = this;
          Dn($e(n.prototype), "onWatchedFieldChange", this).call(this), this.selectize_instance && (this.selectize_instance.clear(!0), this.selectize_instance.clearOptions(!0), this.enum_options.forEach(function(e, i) {
            t.selectize_instance.addOption({ value: e, text: t.enum_display[i] });
          }), this.selectize_instance.addItem("".concat(this.value), !0));
        } }, { key: "enable", value: function() {
          !this.always_disabled && this.selectize_instance && this.selectize_instance.unlock(), Dn($e(n.prototype), "enable", this).call(this);
        } }, { key: "disable", value: function(t) {
          this.selectize_instance && this.selectize_instance.lock(), Dn($e(n.prototype), "disable", this).call(this, t);
        } }, { key: "destroy", value: function() {
          this.selectize_instance && (this.selectize_instance.destroy(), this.selectize_instance = null), Dn($e(n.prototype), "destroy", this).call(this);
        } }]) && cd(r.prototype, s), Object.defineProperty(r, "prototype", { writable: !1 }), r;
        var r, s;
      }(gi);
      function Ur(o) {
        return Ur = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, Ur(o);
      }
      function pd(o, n) {
        for (var r = 0; r < n.length; r++) {
          var s = n[r];
          s.enumerable = s.enumerable || !1, s.configurable = !0, "value" in s && (s.writable = !0), Object.defineProperty(o, fd(s.key), s);
        }
      }
      function fd(o) {
        var n = function(r, s) {
          if (Ur(r) != "object" || !r) return r;
          var t = r[Symbol.toPrimitive];
          if (t !== void 0) {
            var e = t.call(r, "string");
            if (Ur(e) != "object") return e;
            throw new TypeError("@@toPrimitive must return a primitive value.");
          }
          return String(r);
        }(o);
        return Ur(n) == "symbol" ? n : n + "";
      }
      function yd(o, n, r) {
        return n = Qi(n), function(s, t) {
          if (t && (Ur(t) === "object" || typeof t == "function")) return t;
          if (t !== void 0) throw new TypeError("Derived constructors may only return object or undefined");
          return function(e) {
            if (e === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
          }(s);
        }(o, dl() ? Reflect.construct(n, r || [], Qi(o).constructor) : n.apply(o, r));
      }
      function dl() {
        try {
          var o = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {
          }));
        } catch {
        }
        return (dl = function() {
          return !!o;
        })();
      }
      function Qi(o) {
        return Qi = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(n) {
          return n.__proto__ || Object.getPrototypeOf(n);
        }, Qi(o);
      }
      function os(o, n) {
        return os = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(r, s) {
          return r.__proto__ = s, r;
        }, os(o, n);
      }
      var md = function(o) {
        function n() {
          return function(t, e) {
            if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
          }(this, n), yd(this, n, arguments);
        }
        return function(t, e) {
          if (typeof e != "function" && e !== null) throw new TypeError("Super expression must either be null or a function");
          t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && os(t, e);
        }(n, o), r = n, (s = [{ key: "build", value: function() {
          var t = this;
          this.options.compact || (this.header = this.label = this.theme.getFormInputLabel(this.getTitle(), this.isRequired())), this.schema.description && (this.description = this.theme.getFormInputDescription(this.translateProperty(this.schema.description)));
          var e = this.formname.replace(/\W/g, "");
          if (typeof SignaturePad == "function") {
            this.input = this.theme.getFormInputField("hidden"), this.container.appendChild(this.input);
            var i = document.createElement("div");
            i.classList.add("signature-container");
            var c = document.createElement("canvas");
            this.jsoneditor.options.use_name_attributes && c.setAttribute("name", e), c.classList.add("signature"), i.appendChild(c), this.signaturePad = new window.SignaturePad(c), this.signaturePad.onEnd = function() {
              t.signaturePad.isEmpty() ? t.input.value = "" : t.input.value = t.signaturePad.toDataURL(), t.is_dirty = !0, t.refreshValue(), t.watch_listener(), t.jsoneditor.notifyWatchers(t.path), t.parent ? t.parent.onChildEditorChange(t) : t.jsoneditor.onChange();
            };
            var h = document.createElement("div"), b = document.createElement("button");
            b.classList.add("tiny", "button"), b.innerHTML = "Clear signature", h.appendChild(b), i.appendChild(h), this.options.compact && this.container.setAttribute("class", "".concat(this.container.getAttribute("class"), " compact")), (this.schema.readOnly || this.schema.readonly) && (this.disable(!0), Array.from(this.inputs).forEach(function(E) {
              c.setAttribute("readOnly", "readOnly"), E.disabled = !0;
            })), b.addEventListener("click", function(E) {
              E.preventDefault(), E.stopPropagation(), t.signaturePad.clear(), t.signaturePad.strokeEnd();
            }), this.control = this.theme.getFormControl(this.label, i, this.description), this.container.appendChild(this.control), this.refreshValue(), c.width = i.offsetWidth, this.options && this.options.canvas_height ? c.height = this.options.canvas_height : c.height = "300";
          } else {
            var k = document.createElement("p");
            k.innerHTML = "Signature pad is not available, please include SignaturePad from https://github.com/szimek/signature_pad", this.container.appendChild(k);
          }
        } }, { key: "setValue", value: function(t) {
          if (t = this.applyConstFilter(t), typeof SignaturePad == "function") {
            var e = this.sanitize(t);
            return this.value === e ? void 0 : (this.value = e, this.input.value = this.value, this.signaturePad.clear(), t && t !== "" && this.signaturePad.fromDataURL(t), this.watch_listener(), this.jsoneditor.notifyWatchers(this.path), !1);
          }
        } }, { key: "destroy", value: function() {
          this.signaturePad.off(), delete this.signaturePad;
        } }]) && pd(r.prototype, s), Object.defineProperty(r, "prototype", { writable: !1 }), r;
        var r, s;
      }(lt);
      function $r(o) {
        return $r = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, $r(o);
      }
      function bd(o, n) {
        for (var r = 0; r < n.length; r++) {
          var s = n[r];
          s.enumerable = s.enumerable || !1, s.configurable = !0, "value" in s && (s.writable = !0), Object.defineProperty(o, vd(s.key), s);
        }
      }
      function vd(o) {
        var n = function(r, s) {
          if ($r(r) != "object" || !r) return r;
          var t = r[Symbol.toPrimitive];
          if (t !== void 0) {
            var e = t.call(r, "string");
            if ($r(e) != "object") return e;
            throw new TypeError("@@toPrimitive must return a primitive value.");
          }
          return String(r);
        }(o);
        return $r(n) == "symbol" ? n : n + "";
      }
      function gd(o, n, r) {
        return n = Ge(n), function(s, t) {
          if (t && ($r(t) === "object" || typeof t == "function")) return t;
          if (t !== void 0) throw new TypeError("Derived constructors may only return object or undefined");
          return function(e) {
            if (e === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
          }(s);
        }(o, pl() ? Reflect.construct(n, r || [], Ge(o).constructor) : n.apply(o, r));
      }
      function pl() {
        try {
          var o = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {
          }));
        } catch {
        }
        return (pl = function() {
          return !!o;
        })();
      }
      function Mn() {
        return Mn = typeof Reflect < "u" && Reflect.get ? Reflect.get.bind() : function(o, n, r) {
          var s = function(e, i) {
            for (; !Object.prototype.hasOwnProperty.call(e, i) && (e = Ge(e)) !== null; ) ;
            return e;
          }(o, n);
          if (s) {
            var t = Object.getOwnPropertyDescriptor(s, n);
            return t.get ? t.get.call(arguments.length < 3 ? o : r) : t.value;
          }
        }, Mn.apply(this, arguments);
      }
      function Ge(o) {
        return Ge = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(n) {
          return n.__proto__ || Object.getPrototypeOf(n);
        }, Ge(o);
      }
      function ss(o, n) {
        return ss = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(r, s) {
          return r.__proto__ = s, r;
        }, ss(o, n);
      }
      w(6031);
      var _d = function(o) {
        function n() {
          return function(t, e) {
            if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
          }(this, n), gd(this, n, arguments);
        }
        return function(t, e) {
          if (typeof e != "function" && e !== null) throw new TypeError("Super expression must either be null or a function");
          t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && ss(t, e);
        }(n, o), r = n, (s = [{ key: "setValue", value: function(t, e, i) {
          t = this.applyConstFilter(t);
          var c = Mn(Ge(n.prototype), "setValue", this).call(this, t, e, i);
          c !== void 0 && c.changed && this.simplemde_instance && this.simplemde_instance.value(c.value);
        } }, { key: "build", value: function() {
          this.options.format = "textarea", Mn(Ge(n.prototype), "build", this).call(this), this.input_type = this.schema.format, this.input.setAttribute("data-schemaformat", this.input_type);
        } }, { key: "afterInputReady", value: function() {
          var t, e = this;
          window.SimpleMDE ? (t = this.expandCallbacks("simplemde", v({}, { height: 300 }, this.defaults.options.simplemde || {}, this.options.simplemde || {}, { element: this.input, forceSync: !0 })), this.simplemde_instance = new window.SimpleMDE(t), (this.schema.readOnly || this.schema.readonly || this.schema.template) && (this.simplemde_instance.codemirror.options.readOnly = !0), this.simplemde_instance.codemirror.on("change", function() {
            e.value = e.simplemde_instance.value(), e.is_dirty = !0, e.onChange(!0);
          }), t.autorefresh && this.startListening(this.simplemde_instance.codemirror, this.simplemde_instance.codemirror.state.autoRefresh = { delay: 250 }), this.theme.afterInputReady(this.input)) : Mn(Ge(n.prototype), "afterInputReady", this).call(this);
        } }, { key: "getNumColumns", value: function() {
          return 6;
        } }, { key: "enable", value: function() {
          !this.always_disabled && this.simplemde_instance && (this.simplemde_instance.codemirror.options.readOnly = !1), Mn(Ge(n.prototype), "enable", this).call(this);
        } }, { key: "disable", value: function(t) {
          this.simplemde_instance && (this.simplemde_instance.codemirror.options.readOnly = !0), Mn(Ge(n.prototype), "disable", this).call(this, t);
        } }, { key: "destroy", value: function() {
          this.simplemde_instance && (this.simplemde_instance.toTextArea(), this.simplemde_instance = null), Mn(Ge(n.prototype), "destroy", this).call(this);
        } }, { key: "startListening", value: function(t, e) {
          var i = this, c = function h() {
            t.display.wrapper.offsetHeight ? (i.stopListening(t, e), t.display.lastWrapHeight !== t.display.wrapper.clientHeight && t.refresh()) : e.timeout = window.setTimeout(h, e.delay);
          };
          e.timeout = window.setTimeout(c, e.delay), e.hurry = function() {
            window.clearTimeout(e.timeout), e.timeout = window.setTimeout(c, 50);
          }, t.on(window, "mouseup", e.hurry), t.on(window, "keyup", e.hurry);
        } }, { key: "stopListening", value: function(t, e) {
          window.clearTimeout(e.timeout), t.off(window, "mouseup", e.hurry), t.off(window, "keyup", e.hurry);
        } }]) && bd(r.prototype, s), Object.defineProperty(r, "prototype", { writable: !1 }), r;
        var r, s;
      }(lt);
      function Gr(o) {
        return Gr = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, Gr(o);
      }
      function wd(o, n) {
        for (var r = 0; r < n.length; r++) {
          var s = n[r];
          s.enumerable = s.enumerable || !1, s.configurable = !0, "value" in s && (s.writable = !0), Object.defineProperty(o, jd(s.key), s);
        }
      }
      function jd(o) {
        var n = function(r, s) {
          if (Gr(r) != "object" || !r) return r;
          var t = r[Symbol.toPrimitive];
          if (t !== void 0) {
            var e = t.call(r, "string");
            if (Gr(e) != "object") return e;
            throw new TypeError("@@toPrimitive must return a primitive value.");
          }
          return String(r);
        }(o);
        return Gr(n) == "symbol" ? n : n + "";
      }
      function kd(o, n, r) {
        return n = ir(n), function(s, t) {
          if (t && (Gr(t) === "object" || typeof t == "function")) return t;
          if (t !== void 0) throw new TypeError("Derived constructors may only return object or undefined");
          return function(e) {
            if (e === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
          }(s);
        }(o, fl() ? Reflect.construct(n, r || [], ir(o).constructor) : n.apply(o, r));
      }
      function fl() {
        try {
          var o = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {
          }));
        } catch {
        }
        return (fl = function() {
          return !!o;
        })();
      }
      function Xi() {
        return Xi = typeof Reflect < "u" && Reflect.get ? Reflect.get.bind() : function(o, n, r) {
          var s = function(e, i) {
            for (; !Object.prototype.hasOwnProperty.call(e, i) && (e = ir(e)) !== null; ) ;
            return e;
          }(o, n);
          if (s) {
            var t = Object.getOwnPropertyDescriptor(s, n);
            return t.get ? t.get.call(arguments.length < 3 ? o : r) : t.value;
          }
        }, Xi.apply(this, arguments);
      }
      function ir(o) {
        return ir = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(n) {
          return n.__proto__ || Object.getPrototypeOf(n);
        }, ir(o);
      }
      function as(o, n) {
        return as = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(r, s) {
          return r.__proto__ = s, r;
        }, as(o, n);
      }
      var yl = function(o) {
        function n() {
          return function(t, e) {
            if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
          }(this, n), kd(this, n, arguments);
        }
        return function(t, e) {
          if (typeof e != "function" && e !== null) throw new TypeError("Super expression must either be null or a function");
          t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && as(t, e);
        }(n, o), r = n, (s = [{ key: "build", value: function() {
          var t = this;
          if (this.options.compact || (this.header = this.label = this.theme.getLabelLike(this.getTitle(), this.isRequired())), this.schema.description && (this.description = this.theme.getFormInputDescription(this.translateProperty(this.schema.description))), this.options.infoText && (this.infoButton = this.theme.getInfoButton(this.translateProperty(this.options.infoText))), this.options.compact && this.container.classList.add("compact"), this.ratingContainer = document.createElement("div"), this.ratingContainer.classList.add("starrating"), this.schema.enum === void 0) {
            var e = this.schema.maximum ? this.schema.maximum : 5;
            this.schema.exclusiveMaximum && e--, this.enum_values = [];
            for (var i = 0; i < e; i++) this.enum_values.push(i + 1);
          } else this.enum_values = this.schema.enum;
          this.radioGroup = [];
          for (var c = function(X) {
            X.preventDefault(), X.stopPropagation(), t.setValue(X.currentTarget.value), t.onChange(!0);
          }, h = this.enum_values.length - 1; h > -1; h--) {
            var b = this.formname + (h + 1), k = this.theme.getFormInputField("radio");
            k.name = "".concat(this.formname, "[starrating]"), k.value = this.enum_values[h], k.id = b, k.addEventListener("change", c, !1), this.radioGroup.push(k);
            var E = document.createElement("label");
            E.htmlFor = b, E.title = this.enum_values[h], this.options.displayValue && E.classList.add("starrating-display-enabled");
            var I = this.theme.getHiddenText("label");
            I.textContent = h, E.appendChild(I), this.ratingContainer.appendChild(k), this.ratingContainer.appendChild(E);
          }
          if (this.options.displayValue && (this.displayRating = document.createElement("div"), this.displayRating.classList.add("starrating-display"), this.displayRating.innerText = this.enum_values[0], this.ratingContainer.appendChild(this.displayRating)), this.schema.readOnly || this.schema.readonly) {
            this.disable(!0);
            for (var $ = 0; $ < this.radioGroup.length; $++) this.radioGroup[$].disabled = !0;
            this.ratingContainer.classList.add("readonly");
          }
          var J = this.theme.getContainer();
          J.appendChild(this.ratingContainer), this.input = J, this.control = this.theme.getFormControl(this.label, J, this.description, this.infoButton), this.container.appendChild(this.control), this.refreshValue();
        } }, { key: "enable", value: function() {
          if (!this.always_disabled) {
            for (var t = 0; t < this.radioGroup.length; t++) this.radioGroup[t].disabled = !1;
            this.ratingContainer.classList.remove("readonly"), this.disabled = !1;
          }
        } }, { key: "disable", value: function(t) {
          t && (this.always_disabled = !0);
          for (var e = 0; e < this.radioGroup.length; e++) this.radioGroup[e].disabled = !0;
          this.ratingContainer.classList.add("readonly"), this.disabled = !0;
        } }, { key: "destroy", value: function() {
          this.ratingContainer.parentNode && this.ratingContainer.parentNode.parentNode && this.ratingContainer.parentNode.parentNode.removeChild(this.ratingContainer.parentNode), this.label && this.label.parentNode && this.label.parentNode.removeChild(this.label), this.description && this.description.parentNode && this.description.parentNode.removeChild(this.description), Xi(ir(n.prototype), "destroy", this).call(this);
        } }, { key: "getNumColumns", value: function() {
          return 2;
        } }, { key: "getValue", value: function() {
          if (this.dependenciesFulfilled) return this.schema.type === "integer" ? this.value === "" ? 0 : parseInt(this.value) : this.value;
        } }, { key: "setValue", value: function(t) {
          t = this.applyConstFilter(t), this.value = t;
          for (var e = 0; e < this.radioGroup.length; e++) if (this.radioGroup[e].value === "".concat(t)) {
            this.radioGroup[e].checked = !0, this.value = t, this.options.displayValue && (this.displayRating.innerHTML = this.value);
            break;
          }
          Xi(ir(n.prototype), "setValue", this).call(this, this.value);
        } }]) && wd(r.prototype, s), Object.defineProperty(r, "prototype", { writable: !1 }), r;
        var r, s;
      }(lt);
      function Jr(o) {
        return Jr = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, Jr(o);
      }
      function xd(o, n) {
        for (var r = 0; r < n.length; r++) {
          var s = n[r];
          s.enumerable = s.enumerable || !1, s.configurable = !0, "value" in s && (s.writable = !0), Object.defineProperty(o, Od(s.key), s);
        }
      }
      function Od(o) {
        var n = function(r, s) {
          if (Jr(r) != "object" || !r) return r;
          var t = r[Symbol.toPrimitive];
          if (t !== void 0) {
            var e = t.call(r, "string");
            if (Jr(e) != "object") return e;
            throw new TypeError("@@toPrimitive must return a primitive value.");
          }
          return String(r);
        }(o);
        return Jr(n) == "symbol" ? n : n + "";
      }
      function Cd(o, n, r) {
        return n = Vn(n), function(s, t) {
          if (t && (Jr(t) === "object" || typeof t == "function")) return t;
          if (t !== void 0) throw new TypeError("Derived constructors may only return object or undefined");
          return function(e) {
            if (e === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
          }(s);
        }(o, ml() ? Reflect.construct(n, r || [], Vn(o).constructor) : n.apply(o, r));
      }
      function ml() {
        try {
          var o = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {
          }));
        } catch {
        }
        return (ml = function() {
          return !!o;
        })();
      }
      function ki() {
        return ki = typeof Reflect < "u" && Reflect.get ? Reflect.get.bind() : function(o, n, r) {
          var s = function(e, i) {
            for (; !Object.prototype.hasOwnProperty.call(e, i) && (e = Vn(e)) !== null; ) ;
            return e;
          }(o, n);
          if (s) {
            var t = Object.getOwnPropertyDescriptor(s, n);
            return t.get ? t.get.call(arguments.length < 3 ? o : r) : t.value;
          }
        }, ki.apply(this, arguments);
      }
      function Vn(o) {
        return Vn = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(n) {
          return n.__proto__ || Object.getPrototypeOf(n);
        }, Vn(o);
      }
      function ls(o, n) {
        return ls = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(r, s) {
          return r.__proto__ = s, r;
        }, ls(o, n);
      }
      yl.rules = { ".starrating": "direction:rtl;display:inline-block;white-space:nowrap", ".starrating > input": "display:none", ".starrating > label:before": "content:'%5C2606';margin:1px;font-size:18px;font-style:normal;font-weight:400;line-height:1;font-family:'Arial';display:inline-block", ".starrating > label": "color:%23888;cursor:pointer;margin:8px%200%202px%200", ".starrating > label.starrating-display-enabled": "margin:1px%200%200%200", ".starrating > input:checked ~ label": "color:%23ffca08", ".starrating:not(.readonly) > input:hover ~ label": "color:%23ffca08", ".starrating > input:checked ~ label:before": "content:'%5C2605';text-shadow:0%200%201px%20rgba(0%2C20%2C20%2C1)", ".starrating:not(.readonly) > input:hover ~ label:before": "content:'%5C2605';text-shadow:0%200%201px%20rgba(0%2C20%2C20%2C1)", ".starrating .starrating-display": "position:relative;direction:rtl;text-align:center;font-size:10px;line-height:0px" };
      var Ed = function(o) {
        function n() {
          return function(t, e) {
            if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
          }(this, n), Cd(this, n, arguments);
        }
        return function(t, e) {
          if (typeof e != "function" && e !== null) throw new TypeError("Super expression must either be null or a function");
          t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && ls(t, e);
        }(n, o), r = n, (s = [{ key: "build", value: function() {
          ki(Vn(n.prototype), "build", this).call(this), this.input.setAttribute("type", "number"), this.input.getAttribute("step") || this.input.setAttribute("step", "1");
          var t = this.theme.getStepperButtons(this.input);
          this.control.appendChild(t), this.stepperDown = this.control.querySelector(".stepper-down"), this.stepperUp = this.control.querySelector(".stepper-up");
        } }, { key: "enable", value: function() {
          ki(Vn(n.prototype), "enable", this).call(this), this.stepperDown.removeAttribute("disabled"), this.stepperUp.removeAttribute("disabled");
        } }, { key: "disable", value: function() {
          ki(Vn(n.prototype), "disable", this).call(this), this.stepperDown.setAttribute("disabled", !0), this.stepperUp.setAttribute("disabled", !0);
        } }]) && xd(r.prototype, s), Object.defineProperty(r, "prototype", { writable: !1 }), r;
        var r, s;
      }(Ka);
      function Wr(o) {
        return Wr = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, Wr(o);
      }
      function Sd(o, n) {
        for (var r = 0; r < n.length; r++) {
          var s = n[r];
          s.enumerable = s.enumerable || !1, s.configurable = !0, "value" in s && (s.writable = !0), Object.defineProperty(o, Pd(s.key), s);
        }
      }
      function Pd(o) {
        var n = function(r, s) {
          if (Wr(r) != "object" || !r) return r;
          var t = r[Symbol.toPrimitive];
          if (t !== void 0) {
            var e = t.call(r, "string");
            if (Wr(e) != "object") return e;
            throw new TypeError("@@toPrimitive must return a primitive value.");
          }
          return String(r);
        }(o);
        return Wr(n) == "symbol" ? n : n + "";
      }
      function Td(o, n, r) {
        return n = Qe(n), function(s, t) {
          if (t && (Wr(t) === "object" || typeof t == "function")) return t;
          if (t !== void 0) throw new TypeError("Derived constructors may only return object or undefined");
          return function(e) {
            if (e === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
          }(s);
        }(o, bl() ? Reflect.construct(n, r || [], Qe(o).constructor) : n.apply(o, r));
      }
      function bl() {
        try {
          var o = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {
          }));
        } catch {
        }
        return (bl = function() {
          return !!o;
        })();
      }
      function or() {
        return or = typeof Reflect < "u" && Reflect.get ? Reflect.get.bind() : function(o, n, r) {
          var s = function(e, i) {
            for (; !Object.prototype.hasOwnProperty.call(e, i) && (e = Qe(e)) !== null; ) ;
            return e;
          }(o, n);
          if (s) {
            var t = Object.getOwnPropertyDescriptor(s, n);
            return t.get ? t.get.call(arguments.length < 3 ? o : r) : t.value;
          }
        }, or.apply(this, arguments);
      }
      function Qe(o) {
        return Qe = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(n) {
          return n.__proto__ || Object.getPrototypeOf(n);
        }, Qe(o);
      }
      function cs(o, n) {
        return cs = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(r, s) {
          return r.__proto__ = s, r;
        }, cs(o, n);
      }
      var Ld = function(o) {
        function n() {
          return function(t, e) {
            if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
          }(this, n), Td(this, n, arguments);
        }
        return function(t, e) {
          if (typeof e != "function" && e !== null) throw new TypeError("Super expression must either be null or a function");
          t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && cs(t, e);
        }(n, o), r = n, s = [{ key: "register", value: function() {
          if (or(Qe(n.prototype), "register", this).call(this), this.rows) for (var t = 0; t < this.rows.length; t++) this.rows[t].register();
        } }, { key: "unregister", value: function() {
          if (or(Qe(n.prototype), "unregister", this).call(this), this.rows) for (var t = 0; t < this.rows.length; t++) this.rows[t].unregister();
        } }, { key: "getNumColumns", value: function() {
          return Math.max(Math.min(12, this.width), 3);
        } }, { key: "preBuild", value: function() {
          var t = this.jsoneditor.expandRefs(this.schema.items || {});
          this.item_title = t.title || "row", this.item_default = t.default || null, this.item_has_child_editors = t.properties || t.items, this.width = 12, this.array_controls_top = this.options.array_controls_top || this.jsoneditor.options.array_controls_top, or(Qe(n.prototype), "preBuild", this).call(this);
        } }, { key: "build", value: function() {
          this.tableContainer = this.theme.getTableContainer(), this.table = this.theme.getTable(), this.tableContainer.appendChild(this.table), this.container.appendChild(this.tableContainer), this.thead = this.theme.getTableHead(), this.table.appendChild(this.thead), this.header_row = this.theme.getTableRow(), this.thead.appendChild(this.header_row), this.row_holder = this.theme.getTableBody(), this.table.appendChild(this.row_holder);
          var t = this.getElementEditor(0, !0);
          if (this.item_default = t.getDefault(), this.width = t.getNumColumns() + 2, this.options.compact ? (this.panel = document.createElement("div"), this.container.appendChild(this.panel)) : (this.header = document.createElement("span"), this.header.textContent = this.getTitle(), this.title = this.theme.getHeader(this.header, this.getPathDepth()), this.container.appendChild(this.title), this.options.infoText && (this.infoButton = this.theme.getInfoButton(this.translateProperty(this.options.infoText)), this.container.appendChild(this.infoButton)), this.title_controls = this.theme.getHeaderButtonHolder(), this.title.appendChild(this.title_controls), this.schema.description && (this.description = this.theme.getDescription(this.translateProperty(this.schema.description)), this.container.appendChild(this.description)), this.panel = this.theme.getIndentedPanel(), this.container.appendChild(this.panel), this.error_holder = document.createElement("div"), this.panel.appendChild(this.error_holder)), this.panel.appendChild(this.tableContainer), this.controls = this.theme.getButtonHolder(), this.array_controls_top ? this.title.appendChild(this.controls) : this.panel.appendChild(this.controls), this.item_has_child_editors) for (var e = t.getChildEditors(), i = t.property_order || Object.keys(e), c = 0; c < i.length; c++) {
            var h = this.theme.getTableHeaderCell(e[i[c]].getTitle());
            e[i[c]].options.hidden && (h.style.display = "none"), this.header_row.appendChild(h);
          }
          else this.header_row.appendChild(this.theme.getTableHeaderCell(this.item_title));
          t.destroy(), this.row_holder.innerHTML = "", this.controls_header_cell = this.theme.getTableHeaderCell(this.translate("table_controls")), this.controls_header_cell.setAttribute("aria-hidden", "true"), this.controls_header_cell.style.visibility = "hidden", this.header_row.appendChild(this.controls_header_cell), this.addControls();
        } }, { key: "onChildEditorChange", value: function(t, e) {
          this.refreshValue(), or(Qe(n.prototype), "onChildEditorChange", this).call(this, t, e);
        } }, { key: "getItemDefault", value: function() {
          return v({}, { default: this.item_default }).default;
        } }, { key: "getItemTitle", value: function() {
          return this.item_title;
        } }, { key: "getElementEditor", value: function(t, e) {
          var i = v({}, this.schema.items), c = this.jsoneditor.getEditorClass(i, this.jsoneditor), h = this.row_holder.appendChild(this.theme.getTableRow()), b = h;
          this.item_has_child_editors || (b = this.theme.getTableCell(), h.appendChild(b));
          var k = this.jsoneditor.createEditor(c, { jsoneditor: this.jsoneditor, schema: i, container: b, path: "".concat(this.path, ".").concat(t), parent: this, compact: !0, table_row: !0 });
          return k.preBuild(), e || (k.build(), k.postBuild(), k.controls_cell = h.appendChild(this.theme.getTableCell()), k.row = h, k.table_controls = this.theme.getButtonHolder(), k.controls_cell.appendChild(k.table_controls), k.table_controls.style.margin = 0, k.table_controls.style.padding = 0), k;
        } }, { key: "destroy", value: function() {
          this.innerHTML = "", this.checkParent(this.title) && this.title.parentNode.removeChild(this.title), this.checkParent(this.description) && this.description.parentNode.removeChild(this.description), this.checkParent(this.row_holder) && this.row_holder.parentNode.removeChild(this.row_holder), this.checkParent(this.table) && this.table.parentNode.removeChild(this.table), this.checkParent(this.panel) && this.panel.parentNode.removeChild(this.panel), this.rows = this.title = this.description = this.row_holder = this.table = this.panel = null, or(Qe(n.prototype), "destroy", this).call(this);
        } }, { key: "ensureArraySize", value: function(t) {
          if (Array.isArray(t) || (t = [t]), this.schema.minItems) for (; t.length < this.schema.minItems; ) t.push(this.getItemDefault());
          return this.schema.maxItems && t.length > this.schema.maxItems && (t = t.slice(0, this.schema.maxItems)), t;
        } }, { key: "setValue", value: function() {
          var t = this, e = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : [], i = arguments.length > 1 ? arguments[1] : void 0;
          if (e = this.applyConstFilter(e), e = this.ensureArraySize(e), JSON.stringify(e) !== this.serialized) {
            var c = !1;
            e.forEach(function(k, E) {
              t.rows[E] ? t.rows[E].setValue(k) : (t.addRow(k), c = !0);
            });
            for (var h = e.length; h < this.rows.length; h++) {
              var b = this.rows[h].container;
              this.item_has_child_editors || this.rows[h].row.parentNode.removeChild(this.rows[h].row), this.rows[h].destroy(), b.parentNode && b.parentNode.removeChild(b), this.rows[h] = null, c = !0;
            }
            this.rows = this.rows.slice(0, e.length), this.refreshValue(), (c || i) && this.refreshRowButtons(), this.onChange();
          }
        } }, { key: "refreshRowButtons", value: function() {
          var t = this, e = this.schema.minItems && this.schema.minItems >= this.rows.length, i = this.schema.maxItems && this.schema.maxItems <= this.rows.length, c = [];
          this.rows.forEach(function($, J) {
            if ($.delete_button) {
              var X = !e;
              t.setButtonState($.delete_button, X), c.push(X);
            }
            if ($.copy_button) {
              var dt = !i;
              t.setButtonState($.copy_button, dt), c.push(dt);
            }
            if ($.moveup_button) {
              var jt = J !== 0;
              t.setButtonState($.moveup_button, jt), c.push(jt);
            }
            if ($.movedown_button) {
              var xt = J !== t.rows.length - 1;
              t.setButtonState($.movedown_button, xt), c.push(xt);
            }
          });
          var h = c.some(function($) {
            return $;
          });
          this.rows.forEach(function($) {
            return t.setButtonState($.controls_cell, h);
          }), this.setButtonState(this.controls_header_cell, h), this.setButtonState(this.table, this.value.length);
          var b = !(i || this.hide_add_button);
          this.setButtonState(this.add_row_button, b);
          var k = !(!this.value.length || e || this.hide_delete_last_row_buttons);
          this.setButtonState(this.delete_last_row_button, k);
          var E = !(this.value.length <= 1 || e || this.hide_delete_all_rows_buttons);
          this.setButtonState(this.remove_all_rows_button, E);
          var I = b || k || E;
          this.setButtonState(this.controls, I);
        } }, { key: "refreshValue", value: function() {
          var t = this;
          this.value = [], this.rows.forEach(function(e, i) {
            t.value[i] = e.getValue();
          }), this.serialized = JSON.stringify(this.value);
        } }, { key: "addRow", value: function(t) {
          var e = this.rows.length;
          this.rows[e] = this.getElementEditor(e);
          var i = this.rows[e].table_controls;
          return this.hide_delete_buttons || (this.rows[e].delete_button = this._createDeleteButton(e, i)), this.show_copy_button && (this.rows[e].copy_button = this._createCopyButton(e, i)), this.hide_move_buttons || (this.rows[e].moveup_button = this._createMoveUpButton(e, i)), this.hide_move_buttons || (this.rows[e].movedown_button = this._createMoveDownButton(e, i)), this._supportDragDrop(this.rows[e].row), t !== void 0 && this.rows[e].setValue(t), this.rows[e];
        } }, { key: "_createDeleteButton", value: function(t, e) {
          var i = this, c = this.getButton("", "delete", "button_delete_row_title_short");
          return c.classList.add("delete", "json-editor-btntype-delete"), c.setAttribute("data-i", t), c.addEventListener("click", function(h) {
            if (h.preventDefault(), h.stopPropagation(), !i.askConfirmation()) return !1;
            var b = 1 * h.currentTarget.getAttribute("data-i"), k = i.getValue(), E = i.getValue()[b];
            k.splice(b, 1), i.setValue(k), i.onChange(!0), i.jsoneditor.trigger("deleteRow", E);
          }), e.appendChild(c), c;
        } }, { key: "_createCopyButton", value: function(t, e) {
          var i = this, c = this.getButton("", "copy", "button_copy_row_title_short"), h = this.schema;
          return c.classList.add("copy", "json-editor-btntype-copy"), c.setAttribute("data-i", t), c.addEventListener("click", function(b) {
            b.preventDefault(), b.stopPropagation();
            var k = 1 * b.currentTarget.getAttribute("data-i"), E = i.getValue(), I = E[k];
            h.items.type === "string" && h.items.format === "uuid" ? I = A() : h.items.type === "object" && h.items.properties && E.forEach(function($, J) {
              if (k === J) for (var X = 0, dt = Object.keys($); X < dt.length; X++) {
                var jt = dt[X];
                h.items.properties && h.items.properties[jt] && h.items.properties[jt].format === "uuid" && ((I = Object.assign({}, E[k]))[jt] = A());
              }
            }), E.splice(k + 1, 0, I), i.setValue(E), i.onChange(!0), i.jsoneditor.trigger("copyRow", i.rows[k + 1]);
          }), e.appendChild(c), c;
        } }, { key: "_createMoveUpButton", value: function(t, e) {
          var i = this, c = this.getButton("", "moveup", "button_move_up_title");
          return c.classList.add("moveup", "json-editor-btntype-move"), c.setAttribute("data-i", t), c.addEventListener("click", function(h) {
            h.preventDefault(), h.stopPropagation();
            var b = 1 * h.currentTarget.getAttribute("data-i"), k = i.getValue();
            k.splice(b - 1, 0, k.splice(b, 1)[0]), i.setValue(k), i.onChange(!0), i.jsoneditor.trigger("moveRow", i.rows[b - 1]);
          }), e.appendChild(c), c;
        } }, { key: "_createMoveDownButton", value: function(t, e) {
          var i = this, c = this.getButton("", "movedown", "button_move_down_title");
          return c.classList.add("movedown", "json-editor-btntype-move"), c.setAttribute("data-i", t), c.addEventListener("click", function(h) {
            h.preventDefault(), h.stopPropagation();
            var b = 1 * h.currentTarget.getAttribute("data-i"), k = i.getValue();
            k.splice(b + 1, 0, k.splice(b, 1)[0]), i.setValue(k), i.onChange(!0), i.jsoneditor.trigger("moveRow", i.rows[b + 1]);
          }), e.appendChild(c), c;
        } }, { key: "_supportDragDrop", value: function(t) {
          var e = this;
          it(t, function(i, c) {
            var h = e.getValue(), b = h[i];
            h.splice(i, 1), h.splice(c, 0, b), e.setValue(h), e.onChange(!0), e.jsoneditor.trigger("moveRow", e.rows[c]);
          }, { useTrigger: !0 });
        } }, { key: "addControls", value: function() {
          var t = this;
          this.collapsed = !1, this.toggle_button = this._createToggleButton(), this.title_controls && (this.title.insertBefore(this.toggle_button, this.title.childNodes[0]), this.toggle_button.addEventListener("click", function(e) {
            e.preventDefault(), e.stopPropagation(), t.setButtonState(t.panel, t.collapsed), t.collapsed ? (t.collapsed = !1, t.setButtonText(e.currentTarget, "", "collapse", "button_collapse")) : (t.collapsed = !0, t.setButtonText(e.currentTarget, "", "expand", "button_expand"));
          }), this.options.collapsed && j(this.toggle_button, "click"), this.schema.options && this.schema.options.disable_collapse !== void 0 ? this.schema.options.disable_collapse && (this.toggle_button.style.display = "none") : this.jsoneditor.options.disable_collapse && (this.toggle_button.style.display = "none")), this.add_row_button = this._createAddRowButton(), this.delete_last_row_button = this._createDeleteLastRowButton(), this.remove_all_rows_button = this._createRemoveAllRowsButton();
        } }, { key: "_createToggleButton", value: function() {
          var t = this.getButton("", "collapse", "button_collapse");
          return t.classList.add("json-editor-btntype-toggle"), t;
        } }, { key: "_createAddRowButton", value: function() {
          var t = this, e = this.getButton(this.getItemTitle(), "add", "button_add_row_title", [this.getItemTitle()]);
          return e.classList.add("json-editor-btntype-add"), e.addEventListener("click", function(i) {
            i.preventDefault(), i.stopPropagation();
            var c = t.addRow();
            t.refreshValue(), t.refreshRowButtons(), t.onChange(!0), t.jsoneditor.trigger("addRow", c);
          }), this.controls.appendChild(e), e;
        } }, { key: "_createDeleteLastRowButton", value: function() {
          var t = this, e = this.getButton("button_delete_last", "subtract", "button_delete_last_title", [this.getItemTitle()]);
          return e.classList.add("json-editor-btntype-deletelast"), e.addEventListener("click", function(i) {
            if (i.preventDefault(), i.stopPropagation(), !t.askConfirmation()) return !1;
            var c = t.getValue(), h = c.pop();
            t.setValue(c), t.onChange(!0), t.jsoneditor.trigger("deleteRow", h);
          }), this.controls.appendChild(e), e;
        } }, { key: "_createRemoveAllRowsButton", value: function() {
          var t = this, e = this.getButton("button_delete_all", "delete", "button_delete_all_title");
          return e.classList.add("json-editor-btntype-deleteall"), e.addEventListener("click", function(i) {
            if (i.preventDefault(), i.stopPropagation(), !t.askConfirmation()) return !1;
            var c = t.getValue();
            t.setValue([]), t.onChange(!0), t.jsoneditor.trigger("deleteAllRows", c);
          }), this.controls.appendChild(e), e;
        } }], s && Sd(r.prototype, s), Object.defineProperty(r, "prototype", { writable: !1 }), r;
        var r, s;
      }(et);
      function Kr(o) {
        return Kr = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, Kr(o);
      }
      function Ad(o, n) {
        for (var r = 0; r < n.length; r++) {
          var s = n[r];
          s.enumerable = s.enumerable || !1, s.configurable = !0, "value" in s && (s.writable = !0), Object.defineProperty(o, Rd(s.key), s);
        }
      }
      function Rd(o) {
        var n = function(r, s) {
          if (Kr(r) != "object" || !r) return r;
          var t = r[Symbol.toPrimitive];
          if (t !== void 0) {
            var e = t.call(r, "string");
            if (Kr(e) != "object") return e;
            throw new TypeError("@@toPrimitive must return a primitive value.");
          }
          return String(r);
        }(o);
        return Kr(n) == "symbol" ? n : n + "";
      }
      function Id(o, n, r) {
        return n = Hn(n), function(s, t) {
          if (t && (Kr(t) === "object" || typeof t == "function")) return t;
          if (t !== void 0) throw new TypeError("Derived constructors may only return object or undefined");
          return function(e) {
            if (e === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
          }(s);
        }(o, vl() ? Reflect.construct(n, r || [], Hn(o).constructor) : n.apply(o, r));
      }
      function vl() {
        try {
          var o = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {
          }));
        } catch {
        }
        return (vl = function() {
          return !!o;
        })();
      }
      function xi() {
        return xi = typeof Reflect < "u" && Reflect.get ? Reflect.get.bind() : function(o, n, r) {
          var s = function(e, i) {
            for (; !Object.prototype.hasOwnProperty.call(e, i) && (e = Hn(e)) !== null; ) ;
            return e;
          }(o, n);
          if (s) {
            var t = Object.getOwnPropertyDescriptor(s, n);
            return t.get ? t.get.call(arguments.length < 3 ? o : r) : t.value;
          }
        }, xi.apply(this, arguments);
      }
      function Hn(o) {
        return Hn = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(n) {
          return n.__proto__ || Object.getPrototypeOf(n);
        }, Hn(o);
      }
      function us(o, n) {
        return us = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(r, s) {
          return r.__proto__ = s, r;
        }, us(o, n);
      }
      function Yr(o) {
        return Yr = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, Yr(o);
      }
      function Bd(o, n) {
        for (var r = 0; r < n.length; r++) {
          var s = n[r];
          s.enumerable = s.enumerable || !1, s.configurable = !0, "value" in s && (s.writable = !0), Object.defineProperty(o, Nd(s.key), s);
        }
      }
      function Nd(o) {
        var n = function(r, s) {
          if (Yr(r) != "object" || !r) return r;
          var t = r[Symbol.toPrimitive];
          if (t !== void 0) {
            var e = t.call(r, "string");
            if (Yr(e) != "object") return e;
            throw new TypeError("@@toPrimitive must return a primitive value.");
          }
          return String(r);
        }(o);
        return Yr(n) == "symbol" ? n : n + "";
      }
      function Fd(o, n, r) {
        return n = zn(n), function(s, t) {
          if (t && (Yr(t) === "object" || typeof t == "function")) return t;
          if (t !== void 0) throw new TypeError("Derived constructors may only return object or undefined");
          return function(e) {
            if (e === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
          }(s);
        }(o, gl() ? Reflect.construct(n, r || [], zn(o).constructor) : n.apply(o, r));
      }
      function gl() {
        try {
          var o = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {
          }));
        } catch {
        }
        return (gl = function() {
          return !!o;
        })();
      }
      function Oi() {
        return Oi = typeof Reflect < "u" && Reflect.get ? Reflect.get.bind() : function(o, n, r) {
          var s = function(e, i) {
            for (; !Object.prototype.hasOwnProperty.call(e, i) && (e = zn(e)) !== null; ) ;
            return e;
          }(o, n);
          if (s) {
            var t = Object.getOwnPropertyDescriptor(s, n);
            return t.get ? t.get.call(arguments.length < 3 ? o : r) : t.value;
          }
        }, Oi.apply(this, arguments);
      }
      function zn(o) {
        return zn = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(n) {
          return n.__proto__ || Object.getPrototypeOf(n);
        }, zn(o);
      }
      function hs(o, n) {
        return hs = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(r, s) {
          return r.__proto__ = s, r;
        }, hs(o, n);
      }
      function Zr(o) {
        return Zr = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, Zr(o);
      }
      function Dd(o, n) {
        for (var r = 0; r < n.length; r++) {
          var s = n[r];
          s.enumerable = s.enumerable || !1, s.configurable = !0, "value" in s && (s.writable = !0), Object.defineProperty(o, Md(s.key), s);
        }
      }
      function Md(o) {
        var n = function(r, s) {
          if (Zr(r) != "object" || !r) return r;
          var t = r[Symbol.toPrimitive];
          if (t !== void 0) {
            var e = t.call(r, "string");
            if (Zr(e) != "object") return e;
            throw new TypeError("@@toPrimitive must return a primitive value.");
          }
          return String(r);
        }(o);
        return Zr(n) == "symbol" ? n : n + "";
      }
      function Vd(o, n, r) {
        return n = Xe(n), function(s, t) {
          if (t && (Zr(t) === "object" || typeof t == "function")) return t;
          if (t !== void 0) throw new TypeError("Derived constructors may only return object or undefined");
          return function(e) {
            if (e === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
          }(s);
        }(o, _l() ? Reflect.construct(n, r || [], Xe(o).constructor) : n.apply(o, r));
      }
      function _l() {
        try {
          var o = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {
          }));
        } catch {
        }
        return (_l = function() {
          return !!o;
        })();
      }
      function sr() {
        return sr = typeof Reflect < "u" && Reflect.get ? Reflect.get.bind() : function(o, n, r) {
          var s = function(e, i) {
            for (; !Object.prototype.hasOwnProperty.call(e, i) && (e = Xe(e)) !== null; ) ;
            return e;
          }(o, n);
          if (s) {
            var t = Object.getOwnPropertyDescriptor(s, n);
            return t.get ? t.get.call(arguments.length < 3 ? o : r) : t.value;
          }
        }, sr.apply(this, arguments);
      }
      function Xe(o) {
        return Xe = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(n) {
          return n.__proto__ || Object.getPrototypeOf(n);
        }, Xe(o);
      }
      function ds(o, n) {
        return ds = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(r, s) {
          return r.__proto__ = s, r;
        }, ds(o, n);
      }
      w(9868);
      var to = { ace: Qt, array: et, arrayChoices: te, arraySelect2: Ji, arraySelectize: Nu, autocomplete: Vu, base64: Uu, button: Ba, checkbox: Zu, choices: Ma, datetime: ah, describedBy: hh, enum: yh, hidden: gh, info: kh, integer: Ka, ip: Rh, jodit: Fh, multiple: Uh, multiselect: ct, null: Wh, number: Ja, object: al, radio: td, sceditor: id, select: gi, select2: ld, selectize: dd, signature: md, simplemde: _d, starrating: yl, stepper: Ed, string: lt, table: Ld, upload: function(o) {
        function n() {
          return function(t, e) {
            if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
          }(this, n), Id(this, n, arguments);
        }
        return function(t, e) {
          if (typeof e != "function" && e !== null) throw new TypeError("Super expression must either be null or a function");
          t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && us(t, e);
        }(n, o), r = n, (s = [{ key: "getNumColumns", value: function() {
          return 4;
        } }, { key: "build", value: function() {
          var t = this;
          if (this.options.compact || (this.header = this.label = this.theme.getFormInputLabel(this.getTitle(), this.isRequired())), this.schema.description && (this.description = this.theme.getFormInputDescription(this.translateProperty(this.schema.description))), this.options.infoText && (this.infoButton = this.theme.getInfoButton(this.translateProperty(this.options.infoText))), this.options.hidden && (this.container.style.display = "none"), this.options = this.expandCallbacks("upload", v({}, { title: "Browse", icon: "", auto_upload: !1, hide_input: !1, enable_drag_drop: !1, drop_zone_text: "Drag & Drop file here", drop_zone_top: !1, alt_drop_zone: "", mime_type: "", max_upload_size: 0, upload_handler: function(c, h, b, k) {
            window.alert('No upload_handler defined for "'.concat(c.path, '". You must create your own handler to enable upload to server'));
          } }, this.defaults.options.upload || {}, this.options.upload || {})), this.options.mime_type = this.options.mime_type ? [].concat(this.options.mime_type) : [], this.input = this.theme.getFormInputField("hidden"), this.container.appendChild(this.input), !this.schema.readOnly && !this.schema.readonly) {
            if (typeof this.options.upload_handler != "function") throw new Error("Upload handler required for upload editor");
            if (this.uploader = this.theme.getFormInputField("file"), this.uploader.style.display = "none", this.options.mime_type.length && this.uploader.setAttribute("accept", this.options.mime_type), this.options.enable_drag_drop === !0 && this.options.hide_input === !0 || (this.clickHandler = function(c) {
              t.uploader.dispatchEvent(new window.MouseEvent("click", { view: window, bubbles: !0, cancelable: !1 }));
            }, this.browseButton = this.getButton(this.options.title, this.options.icon, this.options.title), this.browseButton.addEventListener("click", this.clickHandler), this.fileDisplay = this.theme.getFormInputField("input"), this.fileDisplay.setAttribute("readonly", !0), this.fileDisplay.value = "No file selected.", this.fileDisplay.addEventListener("dblclick", this.clickHandler), this.fileUploadGroup = this.theme.getInputGroup(this.fileDisplay, [this.browseButton]), this.fileUploadGroup || (this.fileUploadGroup = document.createElement("div"), this.fileUploadGroup.appendChild(this.fileDisplay), this.fileUploadGroup.appendChild(this.browseButton))), this.options.enable_drag_drop === !0) {
              if (this.options.alt_drop_zone !== "") {
                if (this.altDropZone = document.querySelector(this.options.alt_drop_zone), !this.altDropZone) throw new Error('Error: alt_drop_zone selector "'.concat(this.options.alt_drop_zone, '" not found!'));
                this.dropZone = this.altDropZone;
              } else this.dropZone = this.theme.getDropZone(this.options.drop_zone_text);
              this.dropZone && (this.dropZone.classList.add("upload-dropzone"), this.dropZone.addEventListener("dblclick", this.clickHandler));
            }
            this.uploadHandler = function(c) {
              c.preventDefault(), c.stopPropagation();
              var h = c.target.files || c.dataTransfer.files;
              if (h && h.length) if (t.options.max_upload_size !== 0 && h[0].size > t.options.max_upload_size) t.theme.addInputError(t.uploader, "".concat(t.translate("upload_max_size"), " ").concat(t.options.max_upload_size));
              else if (t.options.mime_type.length === 0 || t.isValidMimeType(h[0].type, t.options.mime_type)) {
                t.fileDisplay && (t.fileDisplay.value = h[0].name);
                var b = new window.FileReader();
                b.onload = function(k) {
                  t.preview_value = k.target.result, t.refreshPreview(h), t.onChange(!0), b = null;
                }, b.readAsDataURL(h[0]);
              } else t.theme.addInputError(t.uploader, "".concat(t.translate("upload_wrong_file_format"), " ").concat(t.options.mime_type.toString()));
            }, this.uploader.addEventListener("change", this.uploadHandler), this.dragHandler = function(c) {
              var h = c.dataTransfer.items || c.dataTransfer.files, b = h && h.length && (t.options.mime_type.length === 0 || t.isValidMimeType(h[0].type, t.options.mime_type)), k = c.currentTarget.classList && c.currentTarget.classList.contains("upload-dropzone") && b;
              switch ((c.currentTarget === window ? "w_" : "e_") + c.type) {
                case "w_drop":
                case "w_dragover":
                  k || (c.dataTransfer.dropEffect = "none");
                  break;
                case "e_dragenter":
                  k ? (t.dropZone.classList.add("valid-dropzone"), c.dataTransfer.dropEffect = "copy") : t.dropZone.classList.add("invalid-dropzone");
                  break;
                case "e_dragover":
                  k && (c.dataTransfer.dropEffect = "copy");
                  break;
                case "e_dragleave":
                  t.dropZone.classList.remove("valid-dropzone", "invalid-dropzone");
                  break;
                case "e_drop":
                  t.dropZone.classList.remove("valid-dropzone", "invalid-dropzone"), k && t.uploadHandler(c);
              }
              k || c.preventDefault();
            }, this.options.enable_drag_drop === !0 && (["dragover", "drop"].forEach(function(c) {
              window.addEventListener(c, t.dragHandler, !0);
            }), ["dragenter", "dragover", "dragleave", "drop"].forEach(function(c) {
              t.dropZone.addEventListener(c, t.dragHandler, !0);
            }));
          }
          this.preview = document.createElement("div"), this.control = this.input.controlgroup = this.theme.getFormControl(this.label, this.uploader || this.input, this.description, this.infoButton), this.uploader && (this.uploader.controlgroup = this.control);
          var e = this.uploader || this.input, i = document.createElement("div");
          this.dropZone && !this.altDropZone && this.options.drop_zone_top === !0 && i.appendChild(this.dropZone), this.fileUploadGroup && i.appendChild(this.fileUploadGroup), this.dropZone && !this.altDropZone && this.options.drop_zone_top !== !0 && i.appendChild(this.dropZone), i.appendChild(this.preview), e.parentNode.insertBefore(i, e.nextSibling), this.container.appendChild(this.control), window.requestAnimationFrame(function() {
            t.afterInputReady();
          });
        } }, { key: "afterInputReady", value: function() {
          var t = this;
          if (this.value) {
            var e = document.createElement("img");
            e.style.maxWidth = "100%", e.style.maxHeight = "100px", e.onload = function(i) {
              t.preview.appendChild(e);
            }, e.onerror = function(i) {
              console.error("upload error", i, i.currentTarget);
            }, e.src = this.container.querySelector("a").href;
          }
          this.theme.afterInputReady(this.input);
        } }, { key: "refreshPreview", value: function(t) {
          var e = this;
          if (this.last_preview !== this.preview_value && (this.last_preview = this.preview_value, this.preview.innerHTML = "", this.preview_value)) {
            var i = t[0], c = this.preview_value.match(/^data:([^;,]+)[;,]/);
            if (i.mimeType = c ? c[1] : "unknown", i.size > 0) {
              var h = Math.floor(Math.log(i.size) / Math.log(1024));
              i.formattedSize = "".concat(parseFloat((i.size / Math.pow(1024, h)).toFixed(2)), " ").concat(["Bytes", "KB", "MB", "GB", "TB", "PB", "EB", "ZB", "YB"][h]);
            } else i.formattedSize = "0 Bytes";
            var b = this.getButton("button_upload", "upload", "button_upload");
            b.addEventListener("click", function(k) {
              k.preventDefault(), b.setAttribute("disabled", "disabled"), e.theme.removeInputError(e.uploader), e.theme.getProgressBar && (e.progressBar = e.theme.getProgressBar(), e.preview.appendChild(e.progressBar)), e.options.upload_handler(e.path, i, { success: function(E) {
                e.setValue(E), e.parent ? e.parent.onChildEditorChange(e) : e.jsoneditor.onChange(), e.progressBar && e.preview.removeChild(e.progressBar), b.removeAttribute("disabled");
              }, failure: function(E) {
                e.theme.addInputError(e.uploader, E), e.progressBar && e.preview.removeChild(e.progressBar), b.removeAttribute("disabled");
              }, updateProgress: function(E) {
                e.progressBar && (E ? e.theme.updateProgressBar(e.progressBar, E) : e.theme.updateProgressBarUnknown(e.progressBar));
              } });
            }), this.preview.appendChild(this.theme.getUploadPreview(i, b, this.preview_value)), this.options.auto_upload && (b.dispatchEvent(new window.MouseEvent("click")), b.parentNode.removeChild(b));
          }
        } }, { key: "enable", value: function() {
          this.always_disabled || (this.uploader && (this.uploader.disabled = !1), xi(Hn(n.prototype), "enable", this).call(this));
        } }, { key: "disable", value: function(t) {
          t && (this.always_disabled = !0), this.uploader && (this.uploader.disabled = !0), xi(Hn(n.prototype), "disable", this).call(this);
        } }, { key: "setValue", value: function(t) {
          t = this.applyConstFilter(t), this.value !== t && (this.value = t, this.input.value = this.value, this.onChange());
        } }, { key: "destroy", value: function() {
          var t = this;
          this.options.enable_drag_drop === !0 && (["dragover", "drop"].forEach(function(e) {
            window.removeEventListener(e, t.dragHandler, !0);
          }), ["dragenter", "dragover", "dragleave", "drop"].forEach(function(e) {
            t.dropZone.removeEventListener(e, t.dragHandler, !0);
          }), this.dropZone.removeEventListener("dblclick", this.clickHandler), this.dropZone && this.dropZone.parentNode && this.dropZone.parentNode.removeChild(this.dropZone)), this.uploader && this.uploader.parentNode && (this.uploader.removeEventListener("change", this.uploadHandler), this.uploader.parentNode.removeChild(this.uploader)), this.browseButton && this.browseButton.parentNode && (this.browseButton.removeEventListener("click", this.clickHandler), this.browseButton.parentNode.removeChild(this.browseButton)), this.fileDisplay && this.fileDisplay.parentNode && (this.fileDisplay.removeEventListener("dblclick", this.clickHandler), this.fileDisplay.parentNode.removeChild(this.fileDisplay)), this.fileUploadGroup && this.fileUploadGroup.parentNode && this.fileUploadGroup.parentNode.removeChild(this.fileUploadGroup), this.preview && this.preview.parentNode && this.preview.parentNode.removeChild(this.preview), this.header && this.header.parentNode && this.header.parentNode.removeChild(this.header), this.input && this.input.parentNode && this.input.parentNode.removeChild(this.input), xi(Hn(n.prototype), "destroy", this).call(this);
        } }, { key: "isValidMimeType", value: function(t, e) {
          return e.reduce(function(i, c) {
            return i || new RegExp(c.replace(/\*/g, ".*"), "gi").test(t);
          }, !1);
        } }]) && Ad(r.prototype, s), Object.defineProperty(r, "prototype", { writable: !1 }), r;
        var r, s;
      }(F), uuid: function(o) {
        function n() {
          return function(t, e) {
            if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
          }(this, n), Fd(this, n, arguments);
        }
        return function(t, e) {
          if (typeof e != "function" && e !== null) throw new TypeError("Super expression must either be null or a function");
          t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && hs(t, e);
        }(n, o), r = n, (s = [{ key: "preBuild", value: function() {
          Oi(zn(n.prototype), "preBuild", this).call(this), this.schema.default = this.uuid = this.getUuid(), this.schema.options || (this.schema.options = {}), this.schema.options.cleave || (this.schema.options.cleave = { delimiters: ["-"], blocks: [8, 4, 4, 4, 12] });
        } }, { key: "build", value: function() {
          Oi(zn(n.prototype), "build", this).call(this), this.disable(!0), this.input.setAttribute("readonly", "true");
        } }, { key: "sanitize", value: function(t) {
          return this.testUuid(t) || (t = this.uuid), t;
        } }, { key: "setValue", value: function(t, e, i) {
          t = this.applyConstFilter(t), this.testUuid(t) || (t = this.uuid), this.uuid = t, Oi(zn(n.prototype), "setValue", this).call(this, t, e, i);
        } }, { key: "getUuid", value: function() {
          return A();
        } }, { key: "testUuid", value: function(t) {
          return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(t);
        } }]) && Bd(r.prototype, s), Object.defineProperty(r, "prototype", { writable: !1 }), r;
        var r, s;
      }(lt), colorpicker: function(o) {
        function n() {
          return function(t, e) {
            if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
          }(this, n), Vd(this, n, arguments);
        }
        return function(t, e) {
          if (typeof e != "function" && e !== null) throw new TypeError("Super expression must either be null or a function");
          t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && ds(t, e);
        }(n, o), r = n, (s = [{ key: "postBuild", value: function() {
          window.Picker && (this.input.type = "text"), this.input.style.padding = "3px";
        } }, { key: "setValue", value: function(t, e, i) {
          t = this.applyConstFilter(t);
          var c = sr(Xe(n.prototype), "setValue", this).call(this, t, e, i);
          return this.picker_instance && this.picker_instance.domElement && c && c.changed && this.picker_instance.setColor(c.value, !0), c;
        } }, { key: "getNumColumns", value: function() {
          return 2;
        } }, { key: "afterInputReady", value: function() {
          sr(Xe(n.prototype), "afterInputReady", this).call(this), this.createPicker(!0);
        } }, { key: "disable", value: function() {
          if (sr(Xe(n.prototype), "disable", this).call(this), this.picker_instance && this.picker_instance.domElement) {
            this.picker_instance.domElement.style.pointerEvents = "none";
            for (var t = this.picker_instance.domElement.querySelectorAll("button"), e = 0; e < t.length; e++) t[e].disabled = !0;
          }
        } }, { key: "enable", value: function() {
          if (sr(Xe(n.prototype), "enable", this).call(this), this.picker_instance && this.picker_instance.domElement) {
            this.picker_instance.domElement.style.pointerEvents = "auto";
            for (var t = this.picker_instance.domElement.querySelectorAll("button"), e = 0; e < t.length; e++) t[e].disabled = !1;
          }
        } }, { key: "destroy", value: function() {
          this.createPicker(!1), sr(Xe(n.prototype), "destroy", this).call(this);
        } }, { key: "createPicker", value: function(t) {
          var e = this;
          if (t) {
            if (window.Picker && !this.picker_instance) {
              var i = this.expandCallbacks("colorpicker", v({}, { editor: !1, alpha: !1, color: this.value, popup: "bottom" }, this.defaults.options.colorpicker || {}, this.options.colorpicker || {}, { parent: this.container })), c = function(h) {
                var b = e.picker_instance.settings.editorFormat, k = e.picker_instance.settings.alpha;
                e.setValue(b === "hex" ? k ? h.hex : h.hex.slice(0, 7) : h["".concat(b + (k ? "a" : ""), "String")]);
              };
              i.popup || typeof i.onChange == "function" ? i.popup && typeof i.onDone != "function" && (i.onDone = c) : i.onChange = c, this.picker_instance = new window.Picker(i), i.popup || (this.input.style.display = "none", this.theme.afterInputReady(this.picker_instance.domElement));
            }
          } else this.picker_instance && (this.picker_instance.destroy(), this.picker_instance = null, this.input.style.display = "");
        } }]) && Dd(r.prototype, s), Object.defineProperty(r, "prototype", { writable: !1 }), r;
        var r, s;
      }(lt) };
      function wl(o, n) {
        (n == null || n > o.length) && (n = o.length);
        for (var r = 0, s = new Array(n); r < n; r++) s[r] = o[r];
        return s;
      }
      var jl = {}, ps = "en", Hd = ps;
      jl.en = { error_notset: "Property must be set", error_notempty: "Value required", error_enum: "Value must be one of the enumerated values", error_const: "Value must be the constant value", error_anyOf: "Value must validate against at least one of the provided schemas", error_oneOf: "Value must validate against exactly one of the provided schemas. It currently validates against {{0}} of the schemas.", error_not: "Value must not validate against the provided schema", error_type_union: "Value must be one of the provided types", error_type: "Value must be of type {{0}}", error_disallow_union: "Value must not be one of the provided disallowed types", error_disallow: "Value must not be of type {{0}}", error_multipleOf: "Value must be a multiple of {{0}}", error_maximum_excl: "Value must be less than {{0}}", error_maximum_incl: "Value must be at most {{0}}", error_minimum_excl: "Value must be greater than {{0}}", error_minimum_incl: "Value must be at least {{0}}", error_maxLength: "Value must be at most {{0}} characters long", error_contains: "No items match contains", error_minContains: "Contains match count {{0}} is less than minimum contains count of {{1}}", error_maxContains: "Contains match count {{0}} exceeds maximum contains count of {{1}}", error_minLength: "Value must be at least {{0}} characters long", error_pattern: "Value must match the pattern {{0}}", error_additionalItems: "No additional items allowed in this array", error_maxItems: "Value must have at most {{0}} items", error_minItems: "Value must have at least {{0}} items", error_uniqueItems: "Array must have unique items", error_maxProperties: "Object must have at most {{0}} properties", error_minProperties: "Object must have at least {{0}} properties", error_required: "Object is missing the required property '{{0}}'", error_additional_properties: "No additional properties allowed, but property {{0}} is set", error_property_names_exceeds_maxlength: "Property name {{0}} exceeds maxLength", error_property_names_enum_mismatch: "Property name {{0}} does not match any enum values", error_property_names_const_mismatch: "Property name {{0}} does not match the const value", error_property_names_pattern_mismatch: "Property name {{0}} does not match pattern", error_property_names_false: "Property name {{0}} fails when propertyName is false", error_property_names_maxlength: "Property name {{0}} cannot match invalid maxLength", error_property_names_enum: "Property name {{0}} cannot match invalid enum", error_property_names_pattern: "Property name {{0}} cannot match invalid pattern", error_property_names_unsupported: "Unsupported propertyName {{0}}", error_dependency: "Must have property {{0}}", error_date: "Date must be in the format {{0}}", error_time: "Time must be in the format {{0}}", error_datetime_local: "Datetime must be in the format {{0}}", error_invalid_epoch: "Date must be greater than 1 January 1970", error_ipv4: "Value must be a valid IPv4 address in the form of 4 numbers between 0 and 255, separated by dots", error_ipv6: "Value must be a valid IPv6 address", error_hostname: "The hostname has the wrong format", upload_max_size: "Filesize too large. Max size is ", upload_wrong_file_format: "Wrong file format. Allowed format(s): ", button_save: "Save", button_copy: "Copy", button_cancel: "Cancel", button_add: "Add", button_delete_all: "All", button_delete_all_title: "Delete All", button_delete_last: "Last {{0}}", button_delete_last_title: "Delete Last {{0}}", button_add_row_title: "Add {{0}}", button_move_down_title: "Move down", button_move_up_title: "Move up", button_properties: "Properties", button_object_properties: "Object Properties", button_copy_row_title: "Copy {{0}}", button_delete_row_title: "Delete {{0}}", button_delete_row_title_short: "Delete", button_copy_row_title_short: "Copy", button_collapse: "Collapse", button_expand: "Expand", button_edit_json: "Edit JSON", button_upload: "Upload", flatpickr_toggle_button: "Toggle", flatpickr_clear_button: "Clear", choices_placeholder_text: "Start typing to add value", default_array_item_title: "item", button_delete_node_warning: "Are you sure you want to remove this item?", table_controls: "Controls", paste_max_length_reached: "Pasted text exceeded maximum length of {{0}} and will be clipped." }, Object.entries(to).forEach(function(o) {
        var n = function(t, e) {
          return function(i) {
            if (Array.isArray(i)) return i;
          }(t) || function(i, c) {
            var h = i == null ? null : typeof Symbol < "u" && i[Symbol.iterator] || i["@@iterator"];
            if (h != null) {
              var b, k, E, I, $ = [], J = !0, X = !1;
              try {
                if (E = (h = h.call(i)).next, c !== 0) for (; !(J = (b = E.call(h)).done) && ($.push(b.value), $.length !== c); J = !0) ;
              } catch (dt) {
                X = !0, k = dt;
              } finally {
                try {
                  if (!J && h.return != null && (I = h.return(), Object(I) !== I)) return;
                } finally {
                  if (X) throw k;
                }
              }
              return $;
            }
          }(t, e) || function(i, c) {
            if (i) {
              if (typeof i == "string") return wl(i, c);
              var h = Object.prototype.toString.call(i).slice(8, -1);
              return h === "Object" && i.constructor && (h = i.constructor.name), h === "Map" || h === "Set" ? Array.from(i) : h === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(h) ? wl(i, c) : void 0;
            }
          }(t, e) || function() {
            throw new TypeError(`Invalid attempt to destructure non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`);
          }();
        }(o, 2), r = n[0], s = n[1];
        to[r].options = s.options || {};
      });
      var ar = { options: { upload: function(o, n, r) {
        console.log("Upload handler required for upload editor");
      }, use_name_attributes: !0, prompt_before_delete: !0, use_default_values: !0, max_depth: 0, button_state_mode: 1, case_sensitive_property_search: !0, show_errors: "interaction", prompt_paste_max_length_reached: !1, remove_false_properties: !1, enforce_const: !1, opt_in_widget: "checkbox" }, theme: "html", template: "default", themes: {}, callbacks: {}, templates: {}, iconlibs: {}, editors: to, languages: jl, resolvers: _, custom_validators: [], default_language: ps, language: Hd, translate: function(o, n, r) {
        var s = {};
        r && r.options && r.options.error_messages && r.options.error_messages[ar.language] && (s = r.options.error_messages[ar.language]);
        var t = ar.languages[ar.language];
        if (!t) throw new Error("Unknown language ".concat(ar.language));
        var e = s[o] || t[o] || ar.languages[ps][o] || o;
        if (n) for (var i = 0; i < n.length; i++) e = e.replace(new RegExp("\\{\\{".concat(i, "}}"), "g"), n[i]);
        return e;
      }, translateProperty: function(o, n) {
        return o;
      } };
      function lr() {
        lr = function() {
          return n;
        };
        var o, n = {}, r = Object.prototype, s = r.hasOwnProperty, t = Object.defineProperty || function(z, H, W) {
          z[H] = W.value;
        }, e = typeof Symbol == "function" ? Symbol : {}, i = e.iterator || "@@iterator", c = e.asyncIterator || "@@asyncIterator", h = e.toStringTag || "@@toStringTag";
        function b(z, H, W) {
          return Object.defineProperty(z, H, { value: W, enumerable: !0, configurable: !0, writable: !0 }), z[H];
        }
        try {
          b({}, "");
        } catch {
          b = function(H, W, gt) {
            return H[W] = gt;
          };
        }
        function k(z, H, W, gt) {
          var ot = H && H.prototype instanceof jt ? H : jt, At = Object.create(ot.prototype), Ut = new on(gt || []);
          return t(At, "_invoke", { value: we(z, W, Ut) }), At;
        }
        function E(z, H, W) {
          try {
            return { type: "normal", arg: z.call(H, W) };
          } catch (gt) {
            return { type: "throw", arg: gt };
          }
        }
        n.wrap = k;
        var I = "suspendedStart", $ = "suspendedYield", J = "executing", X = "completed", dt = {};
        function jt() {
        }
        function xt() {
        }
        function It() {
        }
        var Vt = {};
        b(Vt, i, function() {
          return this;
        });
        var $t = Object.getPrototypeOf, vt = $t && $t($t(je([])));
        vt && vt !== r && s.call(vt, i) && (Vt = vt);
        var kt = It.prototype = jt.prototype = Object.create(Vt);
        function Jt(z) {
          ["next", "throw", "return"].forEach(function(H) {
            b(z, H, function(W) {
              return this._invoke(H, W);
            });
          });
        }
        function oe(z, H) {
          function W(ot, At, Ut, se) {
            var ae = E(z[ot], z, At);
            if (ae.type !== "throw") {
              var Le = ae.arg, Je = Le.value;
              return Je && be(Je) == "object" && s.call(Je, "__await") ? H.resolve(Je.__await).then(function(ke) {
                W("next", ke, Ut, se);
              }, function(ke) {
                W("throw", ke, Ut, se);
              }) : H.resolve(Je).then(function(ke) {
                Le.value = ke, Ut(Le);
              }, function(ke) {
                return W("throw", ke, Ut, se);
              });
            }
            se(ae.arg);
          }
          var gt;
          t(this, "_invoke", { value: function(ot, At) {
            function Ut() {
              return new H(function(se, ae) {
                W(ot, At, se, ae);
              });
            }
            return gt = gt ? gt.then(Ut, Ut) : Ut();
          } });
        }
        function we(z, H, W) {
          var gt = I;
          return function(ot, At) {
            if (gt === J) throw Error("Generator is already running");
            if (gt === X) {
              if (ot === "throw") throw At;
              return { value: o, done: !0 };
            }
            for (W.method = ot, W.arg = At; ; ) {
              var Ut = W.delegate;
              if (Ut) {
                var se = qn(Ut, W);
                if (se) {
                  if (se === dt) continue;
                  return se;
                }
              }
              if (W.method === "next") W.sent = W._sent = W.arg;
              else if (W.method === "throw") {
                if (gt === I) throw gt = X, W.arg;
                W.dispatchException(W.arg);
              } else W.method === "return" && W.abrupt("return", W.arg);
              gt = J;
              var ae = E(z, H, W);
              if (ae.type === "normal") {
                if (gt = W.done ? X : $, ae.arg === dt) continue;
                return { value: ae.arg, done: W.done };
              }
              ae.type === "throw" && (gt = X, W.method = "throw", W.arg = ae.arg);
            }
          };
        }
        function qn(z, H) {
          var W = H.method, gt = z.iterator[W];
          if (gt === o) return H.delegate = null, W === "throw" && z.iterator.return && (H.method = "return", H.arg = o, qn(z, H), H.method === "throw") || W !== "return" && (H.method = "throw", H.arg = new TypeError("The iterator does not provide a '" + W + "' method")), dt;
          var ot = E(gt, z.iterator, H.arg);
          if (ot.type === "throw") return H.method = "throw", H.arg = ot.arg, H.delegate = null, dt;
          var At = ot.arg;
          return At ? At.done ? (H[z.resultName] = At.value, H.next = z.nextLoc, H.method !== "return" && (H.method = "next", H.arg = o), H.delegate = null, dt) : At : (H.method = "throw", H.arg = new TypeError("iterator result is not an object"), H.delegate = null, dt);
        }
        function ai(z) {
          var H = { tryLoc: z[0] };
          1 in z && (H.catchLoc = z[1]), 2 in z && (H.finallyLoc = z[2], H.afterLoc = z[3]), this.tryEntries.push(H);
        }
        function Rt(z) {
          var H = z.completion || {};
          H.type = "normal", delete H.arg, z.completion = H;
        }
        function on(z) {
          this.tryEntries = [{ tryLoc: "root" }], z.forEach(ai, this), this.reset(!0);
        }
        function je(z) {
          if (z || z === "") {
            var H = z[i];
            if (H) return H.call(z);
            if (typeof z.next == "function") return z;
            if (!isNaN(z.length)) {
              var W = -1, gt = function ot() {
                for (; ++W < z.length; ) if (s.call(z, W)) return ot.value = z[W], ot.done = !1, ot;
                return ot.value = o, ot.done = !0, ot;
              };
              return gt.next = gt;
            }
          }
          throw new TypeError(be(z) + " is not iterable");
        }
        return xt.prototype = It, t(kt, "constructor", { value: It, configurable: !0 }), t(It, "constructor", { value: xt, configurable: !0 }), xt.displayName = b(It, h, "GeneratorFunction"), n.isGeneratorFunction = function(z) {
          var H = typeof z == "function" && z.constructor;
          return !!H && (H === xt || (H.displayName || H.name) === "GeneratorFunction");
        }, n.mark = function(z) {
          return Object.setPrototypeOf ? Object.setPrototypeOf(z, It) : (z.__proto__ = It, b(z, h, "GeneratorFunction")), z.prototype = Object.create(kt), z;
        }, n.awrap = function(z) {
          return { __await: z };
        }, Jt(oe.prototype), b(oe.prototype, c, function() {
          return this;
        }), n.AsyncIterator = oe, n.async = function(z, H, W, gt, ot) {
          ot === void 0 && (ot = Promise);
          var At = new oe(k(z, H, W, gt), ot);
          return n.isGeneratorFunction(H) ? At : At.next().then(function(Ut) {
            return Ut.done ? Ut.value : At.next();
          });
        }, Jt(kt), b(kt, h, "Generator"), b(kt, i, function() {
          return this;
        }), b(kt, "toString", function() {
          return "[object Generator]";
        }), n.keys = function(z) {
          var H = Object(z), W = [];
          for (var gt in H) W.push(gt);
          return W.reverse(), function ot() {
            for (; W.length; ) {
              var At = W.pop();
              if (At in H) return ot.value = At, ot.done = !1, ot;
            }
            return ot.done = !0, ot;
          };
        }, n.values = je, on.prototype = { constructor: on, reset: function(z) {
          if (this.prev = 0, this.next = 0, this.sent = this._sent = o, this.done = !1, this.delegate = null, this.method = "next", this.arg = o, this.tryEntries.forEach(Rt), !z) for (var H in this) H.charAt(0) === "t" && s.call(this, H) && !isNaN(+H.slice(1)) && (this[H] = o);
        }, stop: function() {
          this.done = !0;
          var z = this.tryEntries[0].completion;
          if (z.type === "throw") throw z.arg;
          return this.rval;
        }, dispatchException: function(z) {
          if (this.done) throw z;
          var H = this;
          function W(ae, Le) {
            return At.type = "throw", At.arg = z, H.next = ae, Le && (H.method = "next", H.arg = o), !!Le;
          }
          for (var gt = this.tryEntries.length - 1; gt >= 0; --gt) {
            var ot = this.tryEntries[gt], At = ot.completion;
            if (ot.tryLoc === "root") return W("end");
            if (ot.tryLoc <= this.prev) {
              var Ut = s.call(ot, "catchLoc"), se = s.call(ot, "finallyLoc");
              if (Ut && se) {
                if (this.prev < ot.catchLoc) return W(ot.catchLoc, !0);
                if (this.prev < ot.finallyLoc) return W(ot.finallyLoc);
              } else if (Ut) {
                if (this.prev < ot.catchLoc) return W(ot.catchLoc, !0);
              } else {
                if (!se) throw Error("try statement without catch or finally");
                if (this.prev < ot.finallyLoc) return W(ot.finallyLoc);
              }
            }
          }
        }, abrupt: function(z, H) {
          for (var W = this.tryEntries.length - 1; W >= 0; --W) {
            var gt = this.tryEntries[W];
            if (gt.tryLoc <= this.prev && s.call(gt, "finallyLoc") && this.prev < gt.finallyLoc) {
              var ot = gt;
              break;
            }
          }
          ot && (z === "break" || z === "continue") && ot.tryLoc <= H && H <= ot.finallyLoc && (ot = null);
          var At = ot ? ot.completion : {};
          return At.type = z, At.arg = H, ot ? (this.method = "next", this.next = ot.finallyLoc, dt) : this.complete(At);
        }, complete: function(z, H) {
          if (z.type === "throw") throw z.arg;
          return z.type === "break" || z.type === "continue" ? this.next = z.arg : z.type === "return" ? (this.rval = this.arg = z.arg, this.method = "return", this.next = "end") : z.type === "normal" && H && (this.next = H), dt;
        }, finish: function(z) {
          for (var H = this.tryEntries.length - 1; H >= 0; --H) {
            var W = this.tryEntries[H];
            if (W.finallyLoc === z) return this.complete(W.completion, W.afterLoc), Rt(W), dt;
          }
        }, catch: function(z) {
          for (var H = this.tryEntries.length - 1; H >= 0; --H) {
            var W = this.tryEntries[H];
            if (W.tryLoc === z) {
              var gt = W.completion;
              if (gt.type === "throw") {
                var ot = gt.arg;
                Rt(W);
              }
              return ot;
            }
          }
          throw Error("illegal catch attempt");
        }, delegateYield: function(z, H, W) {
          return this.delegate = { iterator: je(z), resultName: H, nextLoc: W }, this.method === "next" && (this.arg = o), dt;
        } }, n;
      }
      function kl(o, n, r, s, t, e, i) {
        try {
          var c = o[e](i), h = c.value;
        } catch (b) {
          return void r(b);
        }
        c.done ? n(h) : Promise.resolve(h).then(s, t);
      }
      function xl(o) {
        return function() {
          var n = this, r = arguments;
          return new Promise(function(s, t) {
            var e = o.apply(n, r);
            function i(h) {
              kl(e, s, t, i, c, "next", h);
            }
            function c(h) {
              kl(e, s, t, i, c, "throw", h);
            }
            i(void 0);
          });
        };
      }
      function cr(o, n) {
        return function(r) {
          if (Array.isArray(r)) return r;
        }(o) || function(r, s) {
          var t = r == null ? null : typeof Symbol < "u" && r[Symbol.iterator] || r["@@iterator"];
          if (t != null) {
            var e, i, c, h, b = [], k = !0, E = !1;
            try {
              if (c = (t = t.call(r)).next, s !== 0) for (; !(k = (e = c.call(t)).done) && (b.push(e.value), b.length !== s); k = !0) ;
            } catch (I) {
              E = !0, i = I;
            } finally {
              try {
                if (!k && t.return != null && (h = t.return(), Object(h) !== h)) return;
              } finally {
                if (E) throw i;
              }
            }
            return b;
          }
        }(o, n) || function(r, s) {
          if (r) {
            if (typeof r == "string") return Ol(r, s);
            var t = Object.prototype.toString.call(r).slice(8, -1);
            return t === "Object" && r.constructor && (t = r.constructor.name), t === "Map" || t === "Set" ? Array.from(r) : t === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? Ol(r, s) : void 0;
          }
        }(o, n) || function() {
          throw new TypeError(`Invalid attempt to destructure non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`);
        }();
      }
      function Ol(o, n) {
        (n == null || n > o.length) && (n = o.length);
        for (var r = 0, s = new Array(n); r < n; r++) s[r] = o[r];
        return s;
      }
      function be(o) {
        return be = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, be(o);
      }
      function zd(o, n) {
        for (var r = 0; r < n.length; r++) {
          var s = n[r];
          s.enumerable = s.enumerable || !1, s.configurable = !0, "value" in s && (s.writable = !0), Object.defineProperty(o, qd(s.key), s);
        }
      }
      function qd(o) {
        var n = function(r, s) {
          if (be(r) != "object" || !r) return r;
          var t = r[Symbol.toPrimitive];
          if (t !== void 0) {
            var e = t.call(r, "string");
            if (be(e) != "object") return e;
            throw new TypeError("@@toPrimitive must return a primitive value.");
          }
          return String(r);
        }(o);
        return be(n) == "symbol" ? n : n + "";
      }
      w(1688);
      var Ud = function() {
        return o = function t(e) {
          (function(i, c) {
            if (!(i instanceof c)) throw new TypeError("Cannot call a class as a function");
          })(this, t), this.options = e || {}, this.schema = {}, this.refs = this.options.refs || {}, this.refs_with_info = {}, this.refs_prefix = "#/counter/", this.refs_counter = 1, this._subSchema1 = { type: function(i) {
            be(i.type) === "object" && (i.type = this._expandSubSchema(i.type));
          }, disallow: function(i) {
            be(i.disallow) === "object" && (i.disallow = this._expandSubSchema(i.disallow));
          }, anyOf: function(i) {
            var c = this;
            Object.entries(i.anyOf).forEach(function(h) {
              var b = cr(h, 2), k = b[0], E = b[1];
              i.anyOf[k] = c.expandSchema(E);
            });
          }, dependencies: function(i) {
            var c = this;
            Object.entries(i.dependencies).forEach(function(h) {
              var b = cr(h, 2), k = b[0], E = b[1];
              be(E) !== "object" || Array.isArray(E) || (i.dependencies[k] = c.expandSchema(E));
            });
          }, not: function(i) {
            i.not = this.expandSchema(i.not);
          } }, this._subSchema2 = { allOf: function(i, c) {
            var h = this, b = v({}, c);
            return Object.entries(i.allOf).forEach(function(k) {
              var E = cr(k, 2), I = E[0], $ = E[1];
              i.allOf[I] = h.expandRefs($, !0), b = h.extendSchemas(b, h.expandSchema($));
            }), delete b.allOf, b;
          }, extends: function(i, c) {
            var h, b = this;
            return delete (h = Array.isArray(i.extends) ? i.extends.reduce(function(k, E, I) {
              return b.extendSchemas(k, b.expandSchema(E));
            }, c) : this.extendSchemas(c, this.expandSchema(i.extends))).extends, h;
          }, oneOf: function(i, c) {
            var h = this, b = v({}, c);
            return delete b.oneOf, i.oneOf.reduce(function(k, E, I) {
              return k.oneOf[I] = h.extendSchemas(h.expandSchema(E), b), k;
            }, c), c;
          } };
        }, n = [{ key: "load", value: (s = xl(lr().mark(function t(e, i, c) {
          return lr().wrap(function(h) {
            for (; ; ) switch (h.prev = h.next) {
              case 0:
                return this.schema = e, h.next = 3, this._asyncloadExternalRefs(e, i, this._getFileBase(c), !0);
              case 3:
                return h.abrupt("return", this.expandRefs(e));
              case 4:
              case "end":
                return h.stop();
            }
          }, t, this);
        })), function(t, e, i) {
          return s.apply(this, arguments);
        }) }, { key: "expandRefs", value: function(t, e) {
          var i = this, c = v({}, t);
          if (!c.$ref) return c;
          var h = c.$ref.split("#");
          if (h.length === 2 && !this.refs_with_info[c.$ref]) {
            var b = this.expandRecursivePointer(this.schema, h[1]), k = this.extendSchemas(c, this.expandSchema(b));
            return delete k.$ref, k;
          }
          var E = h.length > 2 ? this.refs_with_info["#" + h[1]] : this.refs_with_info[c.$ref];
          delete c.$ref;
          var I = E.$ref.startsWith("#") ? E.fetchUrl : "", $ = this._getRef(I, E);
          if (this.refs[$]) {
            if (e && x(this.refs[$], "allOf")) {
              var J = this.refs[$].allOf;
              Object.keys(J).forEach(function(X) {
                J[X] = i.expandRefs(J[X], !0);
              });
            }
          } else console.warn("reference:'".concat($, "' not found!"));
          return h.length > 2 ? this.extendSchemas(c, this.expandSchema(this.expandRecursivePointer(this.refs[$], h[2]))) : this.extendSchemas(c, this.expandSchema(this.refs[$]));
        } }, { key: "expandRecursivePointer", value: function(t, e) {
          var i = t;
          return e.split("/").slice(1).forEach(function(c) {
            i[c] && (i = i[c]);
          }), i.$refs && i.$refs.startsWith("#") ? this.expandRecursivePointer(t, i.$refs) : i;
        } }, { key: "expandSchema", value: function(t) {
          var e = this;
          Object.entries(this._subSchema1).forEach(function(c) {
            var h = cr(c, 2), b = h[0], k = h[1];
            t[b] && k.call(e, t);
          });
          var i = v({}, t);
          return Object.entries(this._subSchema2).forEach(function(c) {
            var h = cr(c, 2), b = h[0], k = h[1];
            t[b] && (i = k.call(e, t, i));
          }), this.expandRefs(i);
        } }, { key: "_getRef", value: function(t, e) {
          var i = t + e;
          return this.refs[i] ? i : t + decodeURIComponent(e.$ref);
        } }, { key: "_expandSubSchema", value: function(t) {
          var e = this;
          return Array.isArray(t) ? t.map(function(i) {
            return be(i) === "object" ? e.expandSchema(i) : i;
          }) : this.expandSchema(t);
        } }, { key: "_manageRecursivePointer", value: function(t, e) {
          Object.keys(t).forEach(function(i) {
            t[i] !== null && t[i].$ref && t[i].$ref.indexOf("#") === 0 && (t[i].$ref = e + t[i].$ref);
          });
        } }, { key: "_getExternalRefs", value: function(t, e) {
          var i = this, c = arguments.length > 2 && arguments[2] !== void 0 && arguments[2];
          c || this._manageRecursivePointer(t, e);
          var h = {}, b = function(J) {
            return Object.keys(J).forEach(function(X) {
              h[X] = !0;
            });
          };
          if (t.$ref && be(t.$ref) !== "object" && (t.$ref.indexOf("#") !== 0 || !c)) {
            var k = t.$ref, E = "";
            k.indexOf("#") > 0 && (k = k.substr(0, k.indexOf("#"))), k !== t.$ref && (E = t.$ref.substr(t.$ref.indexOf("#")));
            var I = this.refs_prefix + this.refs_counter++, $ = I + E;
            t.$ref.substr(0, 1) === "#" || this.refs[t.$ref] || (h[k] = !0), this.refs_with_info[I] = { fetchUrl: e, $ref: k }, t.$ref = $;
          }
          return Object.values(t).forEach(function(J) {
            J && be(J) === "object" && (Array.isArray(J) ? Object.values(J).forEach(function(X) {
              X && be(X) === "object" && b(i._getExternalRefs(X, e, c));
            }) : J.$ref && typeof J.$ref == "string" && J.$ref.startsWith("#") || b(i._getExternalRefs(J, e, c)));
          }), t.id && typeof t.id == "string" && t.id.substr(0, 4) === "urn:" ? this.refs[t.id] = t : t.$id && typeof t.$id == "string" && t.$id.substr(0, 4) === "urn:" && (this.refs[t.$id] = t), h;
        } }, { key: "_getFileBase", value: function(t) {
          if (!t) return "/";
          var e = this.options.ajaxBase;
          return e === void 0 ? this._getFileBaseFromFileLocation(t) : e;
        } }, { key: "_getFileBaseFromFileLocation", value: function(t) {
          var e = t.split("/");
          return e.pop(), "".concat(e.join("/"), "/");
        } }, { key: "_joinUrl", value: function(t, e) {
          var i = t;
          return t.substr(0, 7) !== "http://" && t.substr(0, 8) !== "https://" && t.substr(0, 5) !== "blob:" && t.substr(0, 5) !== "data:" && t.substr(0, 1) !== "#" && t.substr(0, 1) !== "/" && (i = e + t), i.indexOf("#") > 0 && (i = i.substr(0, i.indexOf("#"))), i;
        } }, { key: "_isUniformResourceName", value: function(t) {
          return t.substr(0, 4) === "urn:";
        } }, { key: "_asyncloadExternalRefs", value: (r = xl(lr().mark(function t(e, i, c) {
          var h, b, k, E, I, $, J = this, X = arguments;
          return lr().wrap(function(dt) {
            for (; ; ) switch (dt.prev = dt.next) {
              case 0:
                h = X.length > 3 && X[3] !== void 0 && X[3], b = this._getExternalRefs(e, i, h), k = 0, E = lr().mark(function jt() {
                  var xt, It, Vt, $t, vt, kt, Jt, oe, we, qn, ai;
                  return lr().wrap(function(Rt) {
                    for (; ; ) switch (Rt.prev = Rt.next) {
                      case 0:
                        if ((xt = $[I]) !== void 0) {
                          Rt.next = 3;
                          break;
                        }
                        return Rt.abrupt("return", 0);
                      case 3:
                        if (!J.refs[xt]) {
                          Rt.next = 5;
                          break;
                        }
                        return Rt.abrupt("return", 0);
                      case 5:
                        if (!J._isUniformResourceName(xt)) {
                          Rt.next = 40;
                          break;
                        }
                        if (J.refs[xt] = "loading", k++, It = J.options.urn_resolver, Vt = xt, typeof It == "function") {
                          Rt.next = 13;
                          break;
                        }
                        throw console.log('No "urn_resolver" callback defined to resolve "'.concat(Vt, '"')), new Error("Must set urn_resolver option to a callback to resolve ".concat(Vt));
                      case 13:
                        return Vt.indexOf("#") > 0 && (Vt = Vt.substr(0, Vt.indexOf("#"))), Rt.prev = 14, Rt.next = 17, It(Vt);
                      case 17:
                        $t = Rt.sent, Rt.prev = 18, vt = JSON.parse($t), Rt.next = 26;
                        break;
                      case 22:
                        throw Rt.prev = 22, Rt.t0 = Rt.catch(18), console.log(Rt.t0), new Error("Failed to parse external ref ".concat(Vt));
                      case 26:
                        if (!(typeof vt != "boolean" && be(vt) !== "object" || vt === null || Array.isArray(vt))) {
                          Rt.next = 28;
                          break;
                        }
                        throw new Error("External ref does not contain a valid schema - ".concat(Vt));
                      case 28:
                        return J.refs[xt] = vt, Rt.next = 31, J._asyncloadExternalRefs(vt, xt, c);
                      case 31:
                        Rt.next = 37;
                        break;
                      case 33:
                        throw Rt.prev = 33, Rt.t1 = Rt.catch(14), console.log(Rt.t1), new Error("Failed to parse external ref ".concat(Vt));
                      case 37:
                        if (typeof $t != "boolean") {
                          Rt.next = 39;
                          break;
                        }
                        throw new Error("External ref does not contain a valid schema - ".concat(Vt));
                      case 39:
                        return Rt.abrupt("return", 0);
                      case 40:
                        if (J.options.ajax) {
                          Rt.next = 42;
                          break;
                        }
                        throw new Error("Must set ajax option to true to load external ref ".concat(xt));
                      case 42:
                        if (k++, kt = J._joinUrl(xt, c), J.options.ajax_cache_responses && (oe = J.cacheGet(kt)) && (Jt = oe), Jt) {
                          Rt.next = 61;
                          break;
                        }
                        return Rt.next = 48, new Promise(function(on) {
                          var je = new XMLHttpRequest();
                          J.options.ajaxCredentials && (je.withCredentials = J.options.ajaxCredentials), je.overrideMimeType("application/json"), je.open("GET", kt, !0), je.onload = function() {
                            on(je);
                          }, je.onerror = function(z) {
                            on(void 0);
                          }, je.send();
                        });
                      case 48:
                        if ((we = Rt.sent) !== void 0) {
                          Rt.next = 51;
                          break;
                        }
                        throw new Error("Failed to fetch ref via ajax - ".concat(xt));
                      case 51:
                        Rt.prev = 51, Jt = JSON.parse(we.responseText), J.onSchemaLoaded({ schema: Jt, schemaUrl: kt }), J.options.ajax_cache_responses && J.cacheSet(kt, Jt), Rt.next = 61;
                        break;
                      case 57:
                        throw Rt.prev = 57, Rt.t2 = Rt.catch(51), console.log(Rt.t2), new Error("Failed to parse external ref ".concat(kt));
                      case 61:
                        if (!(typeof Jt != "boolean" && be(Jt) !== "object" || Jt === null || Array.isArray(Jt))) {
                          Rt.next = 63;
                          break;
                        }
                        throw new Error("External ref does not contain a valid schema - ".concat(kt));
                      case 63:
                        return J.refs[xt] = Jt, qn = J._getFileBaseFromFileLocation(kt), kt !== xt && (ai = kt.split("/"), kt = (xt.substr(0, 1) === "/" ? "/" : "") + ai.pop()), Rt.next = 68, J._asyncloadExternalRefs(Jt, kt, qn);
                      case 68:
                      case "end":
                        return Rt.stop();
                    }
                  }, jt, null, [[14, 33], [18, 22], [51, 57]]);
                }), I = 0, $ = Object.keys(b);
              case 5:
                if (!(I < $.length)) {
                  dt.next = 13;
                  break;
                }
                return dt.delegateYield(E(), "t0", 7);
              case 7:
                if (dt.t0 !== 0) {
                  dt.next = 10;
                  break;
                }
                return dt.abrupt("continue", 10);
              case 10:
                I++, dt.next = 5;
                break;
              case 13:
                if (k) {
                  dt.next = 15;
                  break;
                }
                return dt.abrupt("return", !0);
              case 15:
                this.onAllSchemasLoaded();
              case 16:
              case "end":
                return dt.stop();
            }
          }, t, this);
        })), function(t, e, i) {
          return r.apply(this, arguments);
        }) }, { key: "onSchemaLoaded", value: function(t) {
        } }, { key: "onAllSchemasLoaded", value: function() {
        } }, { key: "extendSchemas", value: function(t, e) {
          var i = this;
          t = v({}, t), e = v({}, e);
          var c = {}, h = function(b) {
            typeof b == "string" && (b = [b]), typeof e.type == "string" && (e.type = [e.type]), e.type && e.type.length ? c.type = b.filter(function(k) {
              return e.type.includes(k);
            }) : c.type = b, c.type.length === 1 && typeof c.type[0] == "string" ? c.type = c.type[0] : c.type.length === 0 && delete c.type;
          };
          return Object.entries(t).forEach(function(b) {
            var k = cr(b, 2), E = k[0], I = k[1];
            e[E] !== void 0 ? function($, J) {
              (function(X, dt) {
                return (X === "required" || X === "defaultProperties") && be(dt) === "object" && Array.isArray(dt);
              })($, J) ? c[$] = J.concat(e[$]).reduce(function(X, dt) {
                return X.includes(dt) || X.push(dt), X;
              }, []) : $ !== "type" || typeof J != "string" && !Array.isArray(J) ? be(J) !== "object" || Array.isArray(J) || J === null ? c[$] = J : c[$] = i.extendSchemas(J, e[$]) : h(J);
            }(E, I) : c[E] = I;
          }), Object.entries(e).forEach(function(b) {
            var k = cr(b, 2), E = k[0], I = k[1];
            t[E] === void 0 && (c[E] = I);
          }), c;
        } }, { key: "getCacheKey", value: function(t) {
          return ["je-cache", t].join("::");
        } }, { key: "getCacheBuster", value: function() {
          return this.options.ajax_cache_buster || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
        } }, { key: "cacheSet", value: function(t, e) {
          try {
            window.localStorage.setItem(this.getCacheKey(t), JSON.stringify({ cacheBuster: this.getCacheBuster(), schema: e }));
          } catch (i) {
            console.error(i);
          }
        } }, { key: "cacheGet", value: function(t) {
          try {
            var e = window.localStorage.getItem(this.getCacheKey(t));
            if (e) {
              var i = JSON.parse(e);
              if (i.cacheBuster && i.schema && i.cacheBuster === this.getCacheBuster()) return i.schema;
              this.cacheDelete(t);
            }
          } catch (c) {
            console.error(c);
          }
        } }, { key: "cacheDelete", value: function(t) {
          window.localStorage.removeItem(this.getCacheKey(t));
        } }], n && zd(o.prototype, n), Object.defineProperty(o, "prototype", { writable: !1 }), o;
        var o, n, r, s;
      }(), $d = (w(2762), { default: function() {
        return { compile: function(o) {
          var n = o.match(/{{\s*([a-zA-Z0-9\-_ .]+)\s*}}/g), r = n && n.length;
          if (!r) return function() {
            return o;
          };
          for (var s = [], t = function(i) {
            var c, h, b = n[i].replace(/[{}]+/g, "").trim().split("."), k = b.length;
            k > 1 ? c = function(E) {
              for (h = E, i = 0; i < k && (h = h[b[i]]); i++) ;
              return h;
            } : (b = b[0], c = function(E) {
              return E[b];
            }), s.push({ s: n[i], r: c });
          }, e = 0; e < r; e++) t(e);
          return function(i) {
            for (var c, h = "".concat(o), b = 0; b < r; b++) c = s[b], h = h.replace(c.s, c.r(i));
            return h;
          };
        } };
      }, ejs: function() {
        return !!window.EJS && { compile: function(o) {
          var n = new window.EJS({ text: o });
          return function(r) {
            return n.render(r);
          };
        } };
      }, handlebars: function() {
        return window.Handlebars;
      }, hogan: function() {
        return !!window.Hogan && { compile: function(o) {
          var n = window.Hogan.compile(o);
          return function(r) {
            return n.render(r);
          };
        } };
      }, lodash: function() {
        return !!window._ && { compile: function(o) {
          return function(n) {
            return window._.template(o)(n);
          };
        } };
      }, markup: function() {
        return !(!window.Mark || !window.Mark.up) && { compile: function(o) {
          return function(n) {
            return window.Mark.up(o, n);
          };
        } };
      }, mustache: function() {
        return !!window.Mustache && { compile: function(o) {
          return function(n) {
            return window.Mustache.render(o, n);
          };
        } };
      }, swig: function() {
        return window.swig;
      }, underscore: function() {
        return !!window._ && { compile: function(o) {
          return function(n) {
            return window._.template(o)(n);
          };
        } };
      } });
      function Ci(o) {
        return Ci = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, Ci(o);
      }
      function fs(o, n) {
        (n == null || n > o.length) && (n = o.length);
        for (var r = 0, s = new Array(n); r < n; r++) s[r] = o[r];
        return s;
      }
      function Gd(o, n) {
        for (var r = 0; r < n.length; r++) {
          var s = n[r];
          s.enumerable = s.enumerable || !1, s.configurable = !0, "value" in s && (s.writable = !0), Object.defineProperty(o, Jd(s.key), s);
        }
      }
      function Jd(o) {
        var n = function(r, s) {
          if (Ci(r) != "object" || !r) return r;
          var t = r[Symbol.toPrimitive];
          if (t !== void 0) {
            var e = t.call(r, "string");
            if (Ci(e) != "object") return e;
            throw new TypeError("@@toPrimitive must return a primitive value.");
          }
          return String(r);
        }(o);
        return Ci(n) == "symbol" ? n : n + "";
      }
      var Wd = { collapse: "", expand: "", delete: "", edit: "", add: "", cancel: "", save: "", moveup: "", movedown: "" }, mn = function() {
        return o = function r() {
          var s = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : "", t = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : Wd;
          (function(e, i) {
            if (!(e instanceof i)) throw new TypeError("Cannot call a class as a function");
          })(this, r), this.mapping = t, this.icon_prefix = s;
        }, (n = [{ key: "getIconClass", value: function(r) {
          return this.mapping[r] ? this.icon_prefix + this.mapping[r] : this.icon_prefix + r;
        } }, { key: "getIcon", value: function(r) {
          var s, t = this.getIconClass(r);
          if (!t) return null;
          var e, i = document.createElement("i");
          return (s = i.classList).add.apply(s, function(c) {
            if (Array.isArray(c)) return fs(c);
          }(e = t.split(" ")) || function(c) {
            if (typeof Symbol < "u" && c[Symbol.iterator] != null || c["@@iterator"] != null) return Array.from(c);
          }(e) || function(c, h) {
            if (c) {
              if (typeof c == "string") return fs(c, h);
              var b = Object.prototype.toString.call(c).slice(8, -1);
              return b === "Object" && c.constructor && (b = c.constructor.name), b === "Map" || b === "Set" ? Array.from(c) : b === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(b) ? fs(c, h) : void 0;
            }
          }(e) || function() {
            throw new TypeError(`Invalid attempt to spread non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`);
          }()), i;
        } }]) && Gd(o.prototype, n), Object.defineProperty(o, "prototype", { writable: !1 }), o;
        var o, n;
      }();
      function ys(o) {
        return ys = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, ys(o);
      }
      function Kd(o, n, r) {
        return n = eo(n), function(s, t) {
          if (t && (ys(t) === "object" || typeof t == "function")) return t;
          if (t !== void 0) throw new TypeError("Derived constructors may only return object or undefined");
          return function(e) {
            if (e === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
          }(s);
        }(o, Cl() ? Reflect.construct(n, r, eo(o).constructor) : n.apply(o, r));
      }
      function Cl() {
        try {
          var o = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {
          }));
        } catch {
        }
        return (Cl = function() {
          return !!o;
        })();
      }
      function eo(o) {
        return eo = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(n) {
          return n.__proto__ || Object.getPrototypeOf(n);
        }, eo(o);
      }
      function ms(o, n) {
        return ms = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(r, s) {
          return r.__proto__ = s, r;
        }, ms(o, n);
      }
      var Yd = { collapse: "chevron-down", expand: "chevron-right", delete: "trash", edit: "pencil", add: "plus", subtract: "minus", cancel: "floppy-remove", save: "floppy-saved", moveup: "arrow-up", moveright: "arrow-right", movedown: "arrow-down", moveleft: "arrow-left", copy: "copy", clear: "remove-circle", time: "time", calendar: "calendar", edit_properties: "list" }, Zd = function(o) {
        function n() {
          return function(s, t) {
            if (!(s instanceof t)) throw new TypeError("Cannot call a class as a function");
          }(this, n), Kd(this, n, ["glyphicon glyphicon-", Yd]);
        }
        return function(s, t) {
          if (typeof t != "function" && t !== null) throw new TypeError("Super expression must either be null or a function");
          s.prototype = Object.create(t && t.prototype, { constructor: { value: s, writable: !0, configurable: !0 } }), Object.defineProperty(s, "prototype", { writable: !1 }), t && ms(s, t);
        }(n, o), r = n, Object.defineProperty(r, "prototype", { writable: !1 }), r;
        var r;
      }(mn);
      function bs(o) {
        return bs = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, bs(o);
      }
      function Qd(o, n, r) {
        return n = no(n), function(s, t) {
          if (t && (bs(t) === "object" || typeof t == "function")) return t;
          if (t !== void 0) throw new TypeError("Derived constructors may only return object or undefined");
          return function(e) {
            if (e === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
          }(s);
        }(o, El() ? Reflect.construct(n, r, no(o).constructor) : n.apply(o, r));
      }
      function El() {
        try {
          var o = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {
          }));
        } catch {
        }
        return (El = function() {
          return !!o;
        })();
      }
      function no(o) {
        return no = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(n) {
          return n.__proto__ || Object.getPrototypeOf(n);
        }, no(o);
      }
      function vs(o, n) {
        return vs = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(r, s) {
          return r.__proto__ = s, r;
        }, vs(o, n);
      }
      var Xd = { collapse: "chevron-down", expand: "chevron-right", delete: "trash", edit: "pencil", add: "plus", subtract: "minus", cancel: "ban-circle", save: "save", moveup: "arrow-up", moveright: "arrow-right", movedown: "arrow-down", moveleft: "arrow-left", copy: "copy", clear: "remove-circle", time: "time", calendar: "calendar", edit_properties: "list" }, tp = function(o) {
        function n() {
          return function(s, t) {
            if (!(s instanceof t)) throw new TypeError("Cannot call a class as a function");
          }(this, n), Qd(this, n, ["icon-", Xd]);
        }
        return function(s, t) {
          if (typeof t != "function" && t !== null) throw new TypeError("Super expression must either be null or a function");
          s.prototype = Object.create(t && t.prototype, { constructor: { value: s, writable: !0, configurable: !0 } }), Object.defineProperty(s, "prototype", { writable: !1 }), t && vs(s, t);
        }(n, o), r = n, Object.defineProperty(r, "prototype", { writable: !1 }), r;
        var r;
      }(mn);
      function gs(o) {
        return gs = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, gs(o);
      }
      function ep(o, n, r) {
        return n = ro(n), function(s, t) {
          if (t && (gs(t) === "object" || typeof t == "function")) return t;
          if (t !== void 0) throw new TypeError("Derived constructors may only return object or undefined");
          return function(e) {
            if (e === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
          }(s);
        }(o, Sl() ? Reflect.construct(n, r, ro(o).constructor) : n.apply(o, r));
      }
      function Sl() {
        try {
          var o = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {
          }));
        } catch {
        }
        return (Sl = function() {
          return !!o;
        })();
      }
      function ro(o) {
        return ro = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(n) {
          return n.__proto__ || Object.getPrototypeOf(n);
        }, ro(o);
      }
      function _s(o, n) {
        return _s = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(r, s) {
          return r.__proto__ = s, r;
        }, _s(o, n);
      }
      var np = { collapse: "caret-square-o-down", expand: "caret-square-o-right", delete: "times", edit: "pencil", add: "plus", subtract: "minus", cancel: "ban", save: "save", moveup: "arrow-up", moveright: "arrow-right", movedown: "arrow-down", moveleft: "arrow-left", copy: "files-o", clear: "times-circle-o", time: "clock-o", calendar: "calendar", edit_properties: "list" }, rp = function(o) {
        function n() {
          return function(s, t) {
            if (!(s instanceof t)) throw new TypeError("Cannot call a class as a function");
          }(this, n), ep(this, n, ["fa fa-", np]);
        }
        return function(s, t) {
          if (typeof t != "function" && t !== null) throw new TypeError("Super expression must either be null or a function");
          s.prototype = Object.create(t && t.prototype, { constructor: { value: s, writable: !0, configurable: !0 } }), Object.defineProperty(s, "prototype", { writable: !1 }), t && _s(s, t);
        }(n, o), r = n, Object.defineProperty(r, "prototype", { writable: !1 }), r;
        var r;
      }(mn);
      function ws(o) {
        return ws = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, ws(o);
      }
      function ip(o, n, r) {
        return n = io(n), function(s, t) {
          if (t && (ws(t) === "object" || typeof t == "function")) return t;
          if (t !== void 0) throw new TypeError("Derived constructors may only return object or undefined");
          return function(e) {
            if (e === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
          }(s);
        }(o, Pl() ? Reflect.construct(n, r, io(o).constructor) : n.apply(o, r));
      }
      function Pl() {
        try {
          var o = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {
          }));
        } catch {
        }
        return (Pl = function() {
          return !!o;
        })();
      }
      function io(o) {
        return io = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(n) {
          return n.__proto__ || Object.getPrototypeOf(n);
        }, io(o);
      }
      function js(o, n) {
        return js = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(r, s) {
          return r.__proto__ = s, r;
        }, js(o, n);
      }
      var op = { collapse: "caret-down", expand: "caret-right", delete: "trash", edit: "pen", add: "plus", subtract: "minus", cancel: "ban", save: "save", moveup: "arrow-up", moveright: "arrow-right", movedown: "arrow-down", moveleft: "arrow-left", copy: "copy", clear: "times-circle", time: "clock", calendar: "calendar", edit_properties: "list" }, sp = function(o) {
        function n() {
          return function(s, t) {
            if (!(s instanceof t)) throw new TypeError("Cannot call a class as a function");
          }(this, n), ip(this, n, ["fas fa-", op]);
        }
        return function(s, t) {
          if (typeof t != "function" && t !== null) throw new TypeError("Super expression must either be null or a function");
          s.prototype = Object.create(t && t.prototype, { constructor: { value: s, writable: !0, configurable: !0 } }), Object.defineProperty(s, "prototype", { writable: !1 }), t && js(s, t);
        }(n, o), r = n, Object.defineProperty(r, "prototype", { writable: !1 }), r;
        var r;
      }(mn);
      function ks(o) {
        return ks = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, ks(o);
      }
      function ap(o, n, r) {
        return n = oo(n), function(s, t) {
          if (t && (ks(t) === "object" || typeof t == "function")) return t;
          if (t !== void 0) throw new TypeError("Derived constructors may only return object or undefined");
          return function(e) {
            if (e === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
          }(s);
        }(o, Tl() ? Reflect.construct(n, r, oo(o).constructor) : n.apply(o, r));
      }
      function Tl() {
        try {
          var o = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {
          }));
        } catch {
        }
        return (Tl = function() {
          return !!o;
        })();
      }
      function oo(o) {
        return oo = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(n) {
          return n.__proto__ || Object.getPrototypeOf(n);
        }, oo(o);
      }
      function xs(o, n) {
        return xs = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(r, s) {
          return r.__proto__ = s, r;
        }, xs(o, n);
      }
      var lp = { collapse: "triangle-1-s", expand: "triangle-1-e", delete: "trash", edit: "pencil", add: "plusthick", subtract: "minusthick", cancel: "closethick", save: "disk", moveup: "arrowthick-1-n", moveright: "arrowthick-1-e", movedown: "arrowthick-1-s", moveleft: "arrowthick-1-w", copy: "copy", clear: "circle-close", time: "time", calendar: "calendar", edit_properties: "note" }, cp = function(o) {
        function n() {
          return function(s, t) {
            if (!(s instanceof t)) throw new TypeError("Cannot call a class as a function");
          }(this, n), ap(this, n, ["ui-icon ui-icon-", lp]);
        }
        return function(s, t) {
          if (typeof t != "function" && t !== null) throw new TypeError("Super expression must either be null or a function");
          s.prototype = Object.create(t && t.prototype, { constructor: { value: s, writable: !0, configurable: !0 } }), Object.defineProperty(s, "prototype", { writable: !1 }), t && xs(s, t);
        }(n, o), r = n, Object.defineProperty(r, "prototype", { writable: !1 }), r;
        var r;
      }(mn);
      function Os(o) {
        return Os = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, Os(o);
      }
      function up(o, n, r) {
        return n = so(n), function(s, t) {
          if (t && (Os(t) === "object" || typeof t == "function")) return t;
          if (t !== void 0) throw new TypeError("Derived constructors may only return object or undefined");
          return function(e) {
            if (e === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
          }(s);
        }(o, Ll() ? Reflect.construct(n, r, so(o).constructor) : n.apply(o, r));
      }
      function Ll() {
        try {
          var o = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {
          }));
        } catch {
        }
        return (Ll = function() {
          return !!o;
        })();
      }
      function so(o) {
        return so = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(n) {
          return n.__proto__ || Object.getPrototypeOf(n);
        }, so(o);
      }
      function Cs(o, n) {
        return Cs = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(r, s) {
          return r.__proto__ = s, r;
        }, Cs(o, n);
      }
      var hp = { collapse: "collapse-down", expand: "expand-right", delete: "trash", edit: "pencil", add: "plus", subtract: "minus", cancel: "ban", save: "file", moveup: "arrow-thick-top", moveright: "arrow-thick-right", movedown: "arrow-thick-bottom", moveleft: "arrow-thick-left", copy: "clipboard", clear: "circle-x", time: "clock", calendar: "calendar", edit_properties: "list" }, dp = function(o) {
        function n() {
          return function(s, t) {
            if (!(s instanceof t)) throw new TypeError("Cannot call a class as a function");
          }(this, n), up(this, n, ["oi oi-", hp]);
        }
        return function(s, t) {
          if (typeof t != "function" && t !== null) throw new TypeError("Super expression must either be null or a function");
          s.prototype = Object.create(t && t.prototype, { constructor: { value: s, writable: !0, configurable: !0 } }), Object.defineProperty(s, "prototype", { writable: !1 }), t && Cs(s, t);
        }(n, o), r = n, Object.defineProperty(r, "prototype", { writable: !1 }), r;
        var r;
      }(mn);
      function Es(o) {
        return Es = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, Es(o);
      }
      function pp(o, n, r) {
        return n = ao(n), function(s, t) {
          if (t && (Es(t) === "object" || typeof t == "function")) return t;
          if (t !== void 0) throw new TypeError("Derived constructors may only return object or undefined");
          return function(e) {
            if (e === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
          }(s);
        }(o, Al() ? Reflect.construct(n, r, ao(o).constructor) : n.apply(o, r));
      }
      function Al() {
        try {
          var o = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {
          }));
        } catch {
        }
        return (Al = function() {
          return !!o;
        })();
      }
      function ao(o) {
        return ao = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(n) {
          return n.__proto__ || Object.getPrototypeOf(n);
        }, ao(o);
      }
      function Ss(o, n) {
        return Ss = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(r, s) {
          return r.__proto__ = s, r;
        }, Ss(o, n);
      }
      var fp = { collapse: "arrow-down", expand: "arrow-right", delete: "delete", edit: "edit", add: "plus", subtract: "minus", cancel: "cross", save: "check", moveup: "upward", moveright: "forward", movedown: "downward", moveleft: "back", copy: "copy", clear: "close", time: "time", calendar: "bookmark", edit_properties: "menu" }, yp = function(o) {
        function n() {
          return function(s, t) {
            if (!(s instanceof t)) throw new TypeError("Cannot call a class as a function");
          }(this, n), pp(this, n, ["icon icon-", fp]);
        }
        return function(s, t) {
          if (typeof t != "function" && t !== null) throw new TypeError("Super expression must either be null or a function");
          s.prototype = Object.create(t && t.prototype, { constructor: { value: s, writable: !0, configurable: !0 } }), Object.defineProperty(s, "prototype", { writable: !1 }), t && Ss(s, t);
        }(n, o), r = n, Object.defineProperty(r, "prototype", { writable: !1 }), r;
        var r;
      }(mn);
      function Ps(o) {
        return Ps = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, Ps(o);
      }
      function mp(o, n, r) {
        return n = lo(n), function(s, t) {
          if (t && (Ps(t) === "object" || typeof t == "function")) return t;
          if (t !== void 0) throw new TypeError("Derived constructors may only return object or undefined");
          return function(e) {
            if (e === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
          }(s);
        }(o, Rl() ? Reflect.construct(n, r, lo(o).constructor) : n.apply(o, r));
      }
      function Rl() {
        try {
          var o = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {
          }));
        } catch {
        }
        return (Rl = function() {
          return !!o;
        })();
      }
      function lo(o) {
        return lo = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(n) {
          return n.__proto__ || Object.getPrototypeOf(n);
        }, lo(o);
      }
      function Ts(o, n) {
        return Ts = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(r, s) {
          return r.__proto__ = s, r;
        }, Ts(o, n);
      }
      var bp = { collapse: "chevron-down", expand: "chevron-right", delete: "trash", edit: "pencil", add: "plus", subtract: "dash", cancel: "x-circle", save: "save", moveup: "arrow-up", moveright: "arrow-right", movedown: "arrow-down", moveleft: "arrow-left", copy: "clipboard", clear: "x-circle", time: "clock", calendar: "calendar", edit_properties: "list-ul" }, vp = { bootstrap: function(o) {
        function n() {
          return function(s, t) {
            if (!(s instanceof t)) throw new TypeError("Cannot call a class as a function");
          }(this, n), mp(this, n, ["bi bi-", bp]);
        }
        return function(s, t) {
          if (typeof t != "function" && t !== null) throw new TypeError("Super expression must either be null or a function");
          s.prototype = Object.create(t && t.prototype, { constructor: { value: s, writable: !0, configurable: !0 } }), Object.defineProperty(s, "prototype", { writable: !1 }), t && Ts(s, t);
        }(n, o), r = n, Object.defineProperty(r, "prototype", { writable: !1 }), r;
        var r;
      }(mn), bootstrap3: Zd, fontawesome3: tp, fontawesome4: rp, fontawesome5: sp, jqueryui: cp, openiconic: dp, spectre: yp };
      function Ei(o) {
        return Ei = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, Ei(o);
      }
      function gp(o, n) {
        for (var r = 0; r < n.length; r++) {
          var s = n[r];
          s.enumerable = s.enumerable || !1, s.configurable = !0, "value" in s && (s.writable = !0), Object.defineProperty(o, _p(s.key), s);
        }
      }
      function _p(o) {
        var n = function(r, s) {
          if (Ei(r) != "object" || !r) return r;
          var t = r[Symbol.toPrimitive];
          if (t !== void 0) {
            var e = t.call(r, "string");
            if (Ei(e) != "object") return e;
            throw new TypeError("@@toPrimitive must return a primitive value.");
          }
          return String(r);
        }(o);
        return Ei(n) == "symbol" ? n : n + "";
      }
      var Il = ["matches", "webkitMatchesSelector", "mozMatchesSelector", "msMatchesSelector", "oMatchesSelector"].find(function(o) {
        return o in document.documentElement;
      }), bn = function() {
        return o = function r(s) {
          var t = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : { disable_theme_rules: !1 };
          (function(e, i) {
            if (!(e instanceof i)) throw new TypeError("Cannot call a class as a function");
          })(this, r), this.jsoneditor = s, Object.keys(t).forEach(function(e) {
            s.options[e] !== void 0 && (t[e] = s.options[e]);
          }), this.options = t;
        }, n = [{ key: "getContainer", value: function() {
          return document.createElement("div");
        } }, { key: "getOptInCheckbox", value: function(r) {
          var s = document.createElement("span"), t = this.getHiddenLabel(r + " opt-in");
          t.setAttribute("for", r + "-opt-in"), t.textContent = r + "-opt-in";
          var e = document.createElement("input");
          return e.setAttribute("type", "checkbox"), e.setAttribute("style", "margin: 0 10px 0 0;"), e.setAttribute("id", r + "-opt-in"), e.classList.add("json-editor-opt-in"), s.appendChild(e), s.appendChild(t), { label: t, checkbox: e, container: s };
        } }, { key: "getOptInSwitch", value: function(r) {
          return this.getOptInCheckbox();
        } }, { key: "getFloatRightLinkHolder", value: function() {
          var r = document.createElement("div");
          return r.classList.add("je-float-right-linkholder"), r;
        } }, { key: "getModal", value: function() {
          var r = document.createElement("div");
          return r.style.display = "none", r.classList.add("je-modal"), r;
        } }, { key: "getGridContainer", value: function() {
          return document.createElement("div");
        } }, { key: "getGridRow", value: function() {
          var r = document.createElement("div");
          return r.classList.add("row"), r;
        } }, { key: "getGridColumn", value: function() {
          return document.createElement("div");
        } }, { key: "setGridColumnSize", value: function(r, s) {
        } }, { key: "getLink", value: function(r) {
          var s = document.createElement("a");
          return s.setAttribute("href", "#"), s.appendChild(document.createTextNode(r)), s;
        } }, { key: "disableHeader", value: function(r) {
          r.style.color = "#ccc";
        } }, { key: "disableLabel", value: function(r) {
          r.style.color = "#ccc";
        } }, { key: "enableHeader", value: function(r) {
          r.style.color = "";
        } }, { key: "enableLabel", value: function(r) {
          r.style.color = "";
        } }, { key: "getInfoButton", value: function(r) {
          var s = document.createElement("span");
          s.innerText = "ⓘ", s.classList.add("je-infobutton-icon");
          var t = document.createElement("span");
          return t.classList.add("je-infobutton-tooltip"), t.innerText = r, s.onmouseover = function() {
            t.style.visibility = "visible";
          }, s.onmouseleave = function() {
            t.style.visibility = "hidden";
          }, s.appendChild(t), s;
        } }, { key: "getFormInputLabel", value: function(r, s) {
          var t = document.createElement("label");
          return t.appendChild(document.createTextNode(r)), s && t.classList.add("required"), t;
        } }, { key: "getLabelLike", value: function(r, s) {
          var t = document.createElement("b");
          return t.appendChild(document.createTextNode(r)), s && t.classList.add("required"), t;
        } }, { key: "getHeader", value: function(r, s) {
          var t = document.createElement("span");
          return typeof r == "string" ? t.textContent = r : t.appendChild(r), t.classList.add("je-header"), t;
        } }, { key: "getCheckbox", value: function() {
          var r = this.getFormInputField("checkbox");
          return r.classList.add("je-checkbox"), r;
        } }, { key: "getCheckboxLabel", value: function(r, s) {
          var t = document.createElement("label");
          return t.appendChild(document.createTextNode(" ".concat(r))), s && t.classList.add("required"), t;
        } }, { key: "getMultiCheckboxHolder", value: function(r, s, t, e) {
          var i = document.createElement("div");
          return i.classList.add("control-group"), s && (s.style.display = "block", i.appendChild(s), e && s.appendChild(e)), Object.values(r).forEach(function(c) {
            c.style.display = "inline-block", c.style.marginRight = "20px", i.appendChild(c);
          }), t && i.appendChild(t), i;
        } }, { key: "getFormCheckboxControl", value: function(r, s, t) {
          var e = document.createElement("div");
          return e.appendChild(r), s.style.width = "auto", r.insertBefore(s, r.firstChild), t && e.classList.add("je-checkbox-control--compact"), e;
        } }, { key: "getFormRadio", value: function(r) {
          var s = this.getFormInputField("radio");
          return Object.keys(r).forEach(function(t) {
            return s.setAttribute(t, r[t]);
          }), s.classList.add("je-radio"), s;
        } }, { key: "getFormRadioLabel", value: function(r, s) {
          var t = document.createElement("label");
          return t.appendChild(document.createTextNode(" ".concat(r))), s && t.classList.add("required"), t;
        } }, { key: "getFormRadioControl", value: function(r, s, t, e) {
          var i = document.createElement("div");
          return i.appendChild(r), s.style.width = "auto", r.insertBefore(s, r.firstChild), t && i.classList.add("je-radio-control--compact"), s.tagName.toLowerCase() !== "div" && e && r && s && (s.setAttribute("id", e), s.setAttribute("aria-labelledby", e), r.setAttribute("for", e)), i;
        } }, { key: "getSelectInput", value: function(r, s) {
          var t = arguments.length > 2 && arguments[2] !== void 0 && arguments[2], e = document.createElement("select");
          return r && this.setSelectOptions(e, r, [], t), e;
        } }, { key: "getSwitcher", value: function(r) {
          var s = this.getSelectInput(r, !1);
          return s.classList.add("je-switcher"), s;
        } }, { key: "getSwitcherOptions", value: function(r) {
          return r.getElementsByTagName("option");
        } }, { key: "setSwitcherOptions", value: function(r, s, t) {
          this.setSelectOptions(r, s, t);
        } }, { key: "setSelectOptions", value: function(r, s) {
          var t = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : [], e = arguments.length > 3 && arguments[3] !== void 0 && arguments[3], i = arguments.length > 4 && arguments[4] !== void 0 ? arguments[4] : " ";
          if (r.innerHTML = "", e) {
            var c = document.createElement("option");
            c.setAttribute("value", "_placeholder_"), c.textContent = i, c.setAttribute("disabled", ""), c.setAttribute("hidden", ""), r.appendChild(c);
          }
          for (var h = 0; h < s.length; h++) {
            var b = document.createElement("option");
            b.setAttribute("value", s[h]), b.textContent = t[h] || s[h], r.appendChild(b);
          }
        } }, { key: "getTextareaInput", value: function() {
          var r = document.createElement("textarea");
          return r.classList.add("je-textarea"), r;
        } }, { key: "getHiddenLabel", value: function(r) {
          var s = document.createElement("label");
          return s.textContent = r, s.setAttribute("style", "position: absolute;width: 1px;height: 1px;padding: 0;margin: -1px;overflow: hidden;clip: rect(0,0,0,0);border: 0;"), s;
        } }, { key: "visuallyHidden", value: function(r) {
          r && r.setAttribute("style", "position: absolute;width: 1px;height: 1px;padding: 0;margin: -1px;overflow: hidden;clip: rect(0,0,0,0);border: 0;");
        } }, { key: "getHiddenText", value: function(r) {
          var s = document.createElement("span");
          return s.textContent = r, s.setAttribute("style", "position: absolute;width: 1px;height: 1px;padding: 0;margin: -1px;overflow: hidden;clip: rect(0,0,0,0);border: 0;"), s;
        } }, { key: "getRangeInput", value: function(r, s, t, e, i) {
          var c = this.getFormInputField("range");
          return c.setAttribute("min", r), c.setAttribute("max", s), c.setAttribute("step", t), e && (e.setAttribute("id", i + "-description"), c.setAttribute("aria-describedby", i + "-description")), c;
        } }, { key: "getStepperButtons", value: function(r) {
          var s = document.createElement("div"), t = document.createElement("button");
          t.setAttribute("type", "button"), t.classList.add("stepper-down");
          var e = document.createElement("button");
          e.setAttribute("type", "button"), e.classList.add("stepper-up"), r.getAttribute("readonly") && (t.setAttribute("disabled", !0), e.setAttribute("disabled", !0)), t.textContent = "-", e.textContent = "+";
          var i = function(b, k) {
            b.value = Number(k || b.value), b.setAttribute("initialized", "1");
          }, c = r.getAttribute("min"), h = r.getAttribute("max");
          return t.addEventListener("click", function() {
            r.getAttribute("initialized") ? c ? Number(r.value) > Number(c) && r.stepDown() : r.stepDown() : i(r, c), j(r, "change");
          }), e.addEventListener("click", function() {
            r.getAttribute("initialized") ? h ? Number(r.value) < Number(h) && r.stepUp() : r.stepUp() : i(r, c), j(r, "change");
          }), s.appendChild(t), s.appendChild(e), s;
        } }, { key: "getRangeOutput", value: function(r) {
          var s = document.createElement("output"), t = function(e) {
            s.value = e.currentTarget.value;
          };
          return r.addEventListener("change", t, !1), r.addEventListener("input", t, !1), s;
        } }, { key: "getRangeControl", value: function(r, s) {
          var t = document.createElement("div");
          return t.classList.add("je-range-control"), s && t.appendChild(s), t.appendChild(r), t;
        } }, { key: "getFormInputField", value: function(r) {
          var s = document.createElement("input");
          return s.setAttribute("type", r), s;
        } }, { key: "afterInputReady", value: function(r) {
        } }, { key: "getFormControl", value: function(r, s, t, e, i) {
          var c = document.createElement("div");
          return c.classList.add("form-control"), r && (c.appendChild(r), i && r.setAttribute("for", i)), s.type !== "checkbox" && s.type !== "radio" || !r ? (e && r && r.appendChild(e), c.appendChild(s)) : (s.style.width = "auto", r.insertBefore(s, r.firstChild), e && r.appendChild(e)), s.tagName.toLowerCase() !== "div" && s && r && i && (r.setAttribute("for", i), s.setAttribute("id", i)), s.tagName.toLowerCase() !== "div" && s && t && (t.setAttribute("id", i + "-description"), s.setAttribute("aria-describedby", i + "-description")), t && c.appendChild(t), c;
        } }, { key: "getIndentedPanel", value: function() {
          var r = document.createElement("div");
          return r.classList.add("je-indented-panel"), r;
        } }, { key: "getTopIndentedPanel", value: function() {
          var r = document.createElement("div");
          return r.classList.add("je-indented-panel--top"), r;
        } }, { key: "getChildEditorHolder", value: function() {
          return document.createElement("div");
        } }, { key: "getDescription", value: function(r) {
          var s = document.createElement("p");
          return window.DOMPurify ? s.innerHTML = window.DOMPurify.sanitize(r) : s.textContent = this.cleanText(r), s;
        } }, { key: "getCheckboxDescription", value: function(r) {
          return this.getDescription(r);
        } }, { key: "getFormInputDescription", value: function(r) {
          return this.getDescription(r);
        } }, { key: "getButtonHolder", value: function() {
          return document.createElement("span");
        } }, { key: "getHeaderButtonHolder", value: function() {
          return this.getButtonHolder();
        } }, { key: "getFormButtonHolder", value: function(r) {
          return this.getButtonHolder();
        } }, { key: "getButton", value: function(r, s, t) {
          var e = document.createElement("button");
          return e.type = "button", this.setButtonText(e, r, s, t), e;
        } }, { key: "getFormButton", value: function(r, s, t) {
          return this.getButton(r, s, t);
        } }, { key: "setButtonText", value: function(r, s, t, e) {
          for (; r.firstChild; ) r.removeChild(r.firstChild);
          if (t && (r.appendChild(t), s = " ".concat(s)), !this.jsoneditor.options.iconlib || !this.jsoneditor.options.remove_button_labels || !t) {
            var i = document.createElement("span");
            i.appendChild(document.createTextNode(s)), r.appendChild(i);
          }
          e && r.setAttribute("title", e);
        } }, { key: "getTableContainer", value: function() {
          return document.createElement("div");
        } }, { key: "getTable", value: function() {
          return document.createElement("table");
        } }, { key: "getTableRow", value: function() {
          return document.createElement("tr");
        } }, { key: "getTableHead", value: function() {
          return document.createElement("thead");
        } }, { key: "getTableBody", value: function() {
          return document.createElement("tbody");
        } }, { key: "getTableHeaderCell", value: function(r) {
          var s = document.createElement("th");
          return s.textContent = r, s;
        } }, { key: "getTableCell", value: function() {
          return document.createElement("td");
        } }, { key: "getErrorMessage", value: function(r) {
          var s = document.createElement("p");
          return s.style = s.style || {}, s.style.color = "red", s.appendChild(document.createTextNode(r)), s;
        } }, { key: "addInputError", value: function(r, s) {
          r.errmsg.setAttribute("role", "alert");
        } }, { key: "removeInputError", value: function(r) {
        } }, { key: "addTableRowError", value: function(r) {
        } }, { key: "removeTableRowError", value: function(r) {
        } }, { key: "getTabHolder", value: function(r) {
          var s = r === void 0 ? "" : r, t = document.createElement("div");
          return t.innerHTML = "<div class='je-tabholder tabs'></div><div class='content' id='".concat(s, "'></div><div class='je-tabholder--clear'></div>"), t;
        } }, { key: "getTopTabHolder", value: function(r) {
          var s = r === void 0 ? "" : r, t = document.createElement("div");
          return t.innerHTML = "<div class='tabs je-tabholder--top'></div><div class='je-tabholder--clear'></div><div class='content' id='".concat(s, "'></div>"), t;
        } }, { key: "applyStyles", value: function(r, s) {
          Object.keys(s).forEach(function(t) {
            return r.style[t] = s[t];
          });
        } }, { key: "closest", value: function(r, s) {
          for (; r && r !== document; ) {
            if (!r[Il]) return !1;
            if (r[Il](s)) return r;
            r = r.parentNode;
          }
          return !1;
        } }, { key: "insertBasicTopTab", value: function(r, s) {
          s.firstChild.insertBefore(r, s.firstChild.firstChild);
        } }, { key: "getTab", value: function(r, s) {
          var t = document.createElement("div");
          return t.appendChild(r), t.id = s, t.classList.add("je-tab"), t;
        } }, { key: "getTopTab", value: function(r, s) {
          var t = document.createElement("div");
          return t.appendChild(r), t.id = s, t.classList.add("je-tab--top"), t;
        } }, { key: "getTabContentHolder", value: function(r) {
          return r.children[1];
        } }, { key: "getTopTabContentHolder", value: function(r) {
          return r.children[1];
        } }, { key: "getTabContent", value: function() {
          return this.getIndentedPanel();
        } }, { key: "getTopTabContent", value: function() {
          return this.getTopIndentedPanel();
        } }, { key: "markTabActive", value: function(r) {
          this.applyStyles(r.tab, { opacity: 1, background: "white" }), r.rowPane !== void 0 ? r.rowPane.style.display = "" : r.container.style.display = "";
        } }, { key: "markTabInactive", value: function(r) {
          this.applyStyles(r.tab, { opacity: 0.5, background: "" }), r.rowPane !== void 0 ? r.rowPane.style.display = "none" : r.container.style.display = "none";
        } }, { key: "addTab", value: function(r, s) {
          r.children[0].appendChild(s);
        } }, { key: "addTopTab", value: function(r, s) {
          r.children[0].appendChild(s);
        } }, { key: "getBlockLink", value: function() {
          var r = document.createElement("a");
          return r.classList.add("je-block-link"), r;
        } }, { key: "getBlockLinkHolder", value: function() {
          return document.createElement("div");
        } }, { key: "getLinksHolder", value: function() {
          return document.createElement("div");
        } }, { key: "createMediaLink", value: function(r, s, t) {
          r.appendChild(s), t.classList.add("je-media"), r.appendChild(t);
        } }, { key: "createImageLink", value: function(r, s, t) {
          r.appendChild(s), s.appendChild(t);
        } }, { key: "getFirstTab", value: function(r) {
          return r.firstChild.firstChild;
        } }, { key: "getInputGroup", value: function(r, s) {
        } }, { key: "cleanText", value: function(r) {
          var s = document.createElement("div");
          return s.innerHTML = r, s.textContent || s.innerText;
        } }, { key: "getDropZone", value: function(r) {
          var s = document.createElement("div");
          return s.setAttribute("data-text", r), s.classList.add("je-dropzone"), s;
        } }, { key: "getUploadPreview", value: function(r, s, t) {
          var e = document.createElement("div");
          if (e.classList.add("je-upload-preview"), r.mimeType.substr(0, 5) === "image") {
            var i = document.createElement("img");
            i.src = t, e.appendChild(i);
          }
          var c = document.createElement("div");
          c.innerHTML += "<strong>Name:</strong> ".concat(r.name, "<br><strong>Type:</strong> ").concat(r.type, "<br><strong>Size:</strong> ").concat(r.formattedSize), e.appendChild(c), e.appendChild(s);
          var h = document.createElement("div");
          return h.style.clear = "left", e.appendChild(h), e;
        } }, { key: "getProgressBar", value: function() {
          var r = document.createElement("progress");
          return r.setAttribute("max", 100), r.setAttribute("value", 0), r;
        } }, { key: "updateProgressBar", value: function(r, s) {
          r && r.setAttribute("value", s);
        } }, { key: "updateProgressBarUnknown", value: function(r) {
          r && r.removeAttribute("value");
        } }], n && gp(o.prototype, n), Object.defineProperty(o, "prototype", { writable: !1 }), o;
        var o, n;
      }();
      function Qr(o) {
        return Qr = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, Qr(o);
      }
      function wp(o, n) {
        for (var r = 0; r < n.length; r++) {
          var s = n[r];
          s.enumerable = s.enumerable || !1, s.configurable = !0, "value" in s && (s.writable = !0), Object.defineProperty(o, jp(s.key), s);
        }
      }
      function jp(o) {
        var n = function(r, s) {
          if (Qr(r) != "object" || !r) return r;
          var t = r[Symbol.toPrimitive];
          if (t !== void 0) {
            var e = t.call(r, "string");
            if (Qr(e) != "object") return e;
            throw new TypeError("@@toPrimitive must return a primitive value.");
          }
          return String(r);
        }(o);
        return Qr(n) == "symbol" ? n : n + "";
      }
      function kp(o, n, r) {
        return n = tn(n), function(s, t) {
          if (t && (Qr(t) === "object" || typeof t == "function")) return t;
          if (t !== void 0) throw new TypeError("Derived constructors may only return object or undefined");
          return function(e) {
            if (e === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
          }(s);
        }(o, Bl() ? Reflect.construct(n, r || [], tn(o).constructor) : n.apply(o, r));
      }
      function Bl() {
        try {
          var o = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {
          }));
        } catch {
        }
        return (Bl = function() {
          return !!o;
        })();
      }
      function ur() {
        return ur = typeof Reflect < "u" && Reflect.get ? Reflect.get.bind() : function(o, n, r) {
          var s = function(e, i) {
            for (; !Object.prototype.hasOwnProperty.call(e, i) && (e = tn(e)) !== null; ) ;
            return e;
          }(o, n);
          if (s) {
            var t = Object.getOwnPropertyDescriptor(s, n);
            return t.get ? t.get.call(arguments.length < 3 ? o : r) : t.value;
          }
        }, ur.apply(this, arguments);
      }
      function tn(o) {
        return tn = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(n) {
          return n.__proto__ || Object.getPrototypeOf(n);
        }, tn(o);
      }
      function Ls(o, n) {
        return Ls = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(r, s) {
          return r.__proto__ = s, r;
        }, Ls(o, n);
      }
      var Nl = function(o) {
        function n() {
          return function(t, e) {
            if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
          }(this, n), kp(this, n, arguments);
        }
        return function(t, e) {
          if (typeof e != "function" && e !== null) throw new TypeError("Super expression must either be null or a function");
          t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && Ls(t, e);
        }(n, o), r = n, (s = [{ key: "getFormInputLabel", value: function(t, e) {
          var i = ur(tn(n.prototype), "getFormInputLabel", this).call(this, t, e);
          return i.classList.add("je-form-input-label"), i;
        } }, { key: "getFormInputDescription", value: function(t) {
          var e = ur(tn(n.prototype), "getFormInputDescription", this).call(this, t);
          return e.classList.add("je-form-input-label"), e;
        } }, { key: "getIndentedPanel", value: function() {
          var t = ur(tn(n.prototype), "getIndentedPanel", this).call(this);
          return t.classList.add("je-indented-panel"), t;
        } }, { key: "getTopIndentedPanel", value: function() {
          return this.getIndentedPanel();
        } }, { key: "getChildEditorHolder", value: function() {
          var t = ur(tn(n.prototype), "getChildEditorHolder", this).call(this);
          return t.classList.add("je-child-editor-holder"), t;
        } }, { key: "getHeaderButtonHolder", value: function() {
          var t = this.getButtonHolder();
          return t.classList.add("je-header-button-holder"), t;
        } }, { key: "getTable", value: function() {
          var t = ur(tn(n.prototype), "getTable", this).call(this);
          return t.classList.add("je-table"), t;
        } }, { key: "addInputError", value: function(t, e) {
          var i = this.closest(t, ".form-control") || t.controlgroup;
          t.errmsg ? t.errmsg.style.display = "block" : (t.errmsg = document.createElement("div"), t.errmsg.setAttribute("class", "errmsg"), t.errmsg.style = t.errmsg.style || {}, t.errmsg.style.color = "red", i.appendChild(t.errmsg)), t.errmsg.innerHTML = "", t.errmsg.appendChild(document.createTextNode(e)), t.errmsg.setAttribute("role", "alert");
        } }, { key: "removeInputError", value: function(t) {
          t.style && (t.style.borderColor = ""), t.errmsg && (t.errmsg.style.display = "none");
        } }]) && wp(r.prototype, s), Object.defineProperty(r, "prototype", { writable: !1 }), r;
        var r, s;
      }(bn);
      function Xr(o) {
        return Xr = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, Xr(o);
      }
      function xp(o, n) {
        for (var r = 0; r < n.length; r++) {
          var s = n[r];
          s.enumerable = s.enumerable || !1, s.configurable = !0, "value" in s && (s.writable = !0), Object.defineProperty(o, Op(s.key), s);
        }
      }
      function Op(o) {
        var n = function(r, s) {
          if (Xr(r) != "object" || !r) return r;
          var t = r[Symbol.toPrimitive];
          if (t !== void 0) {
            var e = t.call(r, "string");
            if (Xr(e) != "object") return e;
            throw new TypeError("@@toPrimitive must return a primitive value.");
          }
          return String(r);
        }(o);
        return Xr(n) == "symbol" ? n : n + "";
      }
      function Cp(o, n, r) {
        return n = en(n), function(s, t) {
          if (t && (Xr(t) === "object" || typeof t == "function")) return t;
          if (t !== void 0) throw new TypeError("Derived constructors may only return object or undefined");
          return function(e) {
            if (e === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
          }(s);
        }(o, Fl() ? Reflect.construct(n, r || [], en(o).constructor) : n.apply(o, r));
      }
      function Fl() {
        try {
          var o = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {
          }));
        } catch {
        }
        return (Fl = function() {
          return !!o;
        })();
      }
      function hr() {
        return hr = typeof Reflect < "u" && Reflect.get ? Reflect.get.bind() : function(o, n, r) {
          var s = function(e, i) {
            for (; !Object.prototype.hasOwnProperty.call(e, i) && (e = en(e)) !== null; ) ;
            return e;
          }(o, n);
          if (s) {
            var t = Object.getOwnPropertyDescriptor(s, n);
            return t.get ? t.get.call(arguments.length < 3 ? o : r) : t.value;
          }
        }, hr.apply(this, arguments);
      }
      function en(o) {
        return en = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(n) {
          return n.__proto__ || Object.getPrototypeOf(n);
        }, en(o);
      }
      function As(o, n) {
        return As = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(r, s) {
          return r.__proto__ = s, r;
        }, As(o, n);
      }
      Nl.rules = { ".je-form-input-label": "display:block;margin-bottom:3px;font-weight:bold", ".je-form-input-description": "display:inline-block;margin:0;font-size:0.8em;font-style:italic", ".je-indented-panel": "padding:5px;margin:10px;border-radius:3px;border:1px%20solid%20%23ddd", ".je-child-editor-holder": "margin-bottom:8px", ".je-header-button-holder": "display:inline-block;margin-left:10px;font-size:0.8em;vertical-align:middle", ".je-table": "margin-bottom:5px;border-bottom:1px%20solid%20%23ccc", ".je-upload-preview img": "float:left;margin:0%200.5rem%200.5rem%200;max-width:100%25;max-height:5rem", ".je-dropzone": "position:relative;margin:0.5rem%200;border:2px%20dashed%20black;width:100%25;height:60px;background:teal;transition:all%200.5s", ".je-dropzone:before": "position:absolute;content:attr(data-text);color:rgba(0%2C%200%2C%200%2C%200.6);left:50%25;top:50%25;transform:translate(-50%25%2C%20-50%25)", ".je-dropzone.valid-dropzone": "background:green", ".je-dropzone.invalid-dropzone": "background:red" };
      var Dl = function(o) {
        function n() {
          return function(t, e) {
            if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
          }(this, n), Cp(this, n, arguments);
        }
        return function(t, e) {
          if (typeof e != "function" && e !== null) throw new TypeError("Super expression must either be null or a function");
          t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && As(t, e);
        }(n, o), r = n, (s = [{ key: "getOptInSwitch", value: function(t) {
          var e = this.getHiddenLabel(t + " opt-in");
          e.setAttribute("for", t + "-opt-in");
          var i = document.createElement("label");
          i.classList.add("switch");
          var c = document.createElement("input");
          c.setAttribute("type", "checkbox"), c.setAttribute("id", t + "-opt-in"), c.classList.add("json-editor-opt-in");
          var h = document.createElement("span");
          h.classList.add("switch-slider");
          var b = document.createElement("span");
          return b.classList.add("sr-only"), b.textContent = t + "-opt-in", i.appendChild(b), i.appendChild(c), i.appendChild(h), { label: e, checkbox: c, container: i };
        } }, { key: "getSelectInput", value: function(t, e) {
          var i = hr(en(n.prototype), "getSelectInput", this).call(this, t);
          return i.classList.add("form-control"), i;
        } }, { key: "setGridColumnSize", value: function(t, e, i) {
          t.classList.add("col-md-".concat(e)), i && t.classList.add("col-md-offset-".concat(i));
        } }, { key: "afterInputReady", value: function(t) {
          t.controlgroup || (t.controlgroup = this.closest(t, ".form-group"), this.closest(t, ".compact") && (t.controlgroup.style.marginBottom = 0));
        } }, { key: "getTextareaInput", value: function() {
          var t = document.createElement("textarea");
          return t.classList.add("form-control"), t;
        } }, { key: "getRangeInput", value: function(t, e, i, c, h) {
          return hr(en(n.prototype), "getRangeInput", this).call(this, t, e, i, c, h);
        } }, { key: "getFormInputField", value: function(t) {
          var e = hr(en(n.prototype), "getFormInputField", this).call(this, t);
          return t !== "checkbox" && t !== "radio" && e.classList.add("form-control"), e;
        } }, { key: "getHiddenLabel", value: function(t) {
          var e = document.createElement("label");
          return e.textContent = t, e.classList.add("sr-only"), e;
        } }, { key: "visuallyHidden", value: function(t) {
          t && t.classList.add("sr-only");
        } }, { key: "getHiddenText", value: function(t) {
          var e = document.createElement("span");
          return e.textContent = t, e.classList.add("sr-only"), e;
        } }, { key: "getFormControl", value: function(t, e, i, c, h) {
          var b = document.createElement("div");
          return !t || e.type !== "checkbox" && e.type !== "radio" ? (b.classList.add("form-group"), t && (t.classList.add("control-label"), b.appendChild(t), c && t.appendChild(c)), b.appendChild(e)) : (b.classList.add(e.type), c && t.appendChild(c), t.insertBefore(e, t.firstChild), b.appendChild(t)), i && b.appendChild(i), e.tagName.toLowerCase() !== "div" && e && t && h && (t.setAttribute("for", h), e.setAttribute("id", h)), e.tagName.toLowerCase() !== "div" && e && i && (i.setAttribute("id", h + "-description"), e.setAttribute("aria-describedby", h + "-description")), b;
        } }, { key: "getIndentedPanel", value: function() {
          var t = document.createElement("div");
          return t.classList.add("well", "well-sm"), t.style.paddingBottom = 0, t;
        } }, { key: "getInfoButton", value: function(t) {
          var e = document.createElement("span");
          e.classList.add("glyphicon", "glyphicon-info-sign", "pull-right"), e.style.padding = ".25rem", e.style.position = "relative", e.style.display = "inline-block";
          var i = document.createElement("span");
          return i.style["font-family"] = "sans-serif", i.style.visibility = "hidden", i.style["background-color"] = "rgba(50, 50, 50, .75)", i.style.margin = "0 .25rem", i.style.color = "#FAFAFA", i.style.padding = ".5rem 1rem", i.style["border-radius"] = ".25rem", i.style.width = "25rem", i.style.position = "absolute", i.innerText = t, e.onmouseover = function() {
            i.style.visibility = "visible";
          }, e.onmouseleave = function() {
            i.style.visibility = "hidden";
          }, e.appendChild(i), e;
        } }, { key: "getFormInputDescription", value: function(t) {
          var e = document.createElement("p");
          return e.classList.add("help-block"), window.DOMPurify ? e.innerHTML = window.DOMPurify.sanitize(t) : e.textContent = this.cleanText(t), e;
        } }, { key: "getHeaderContainer", value: function() {
          return document.createElement("div");
        } }, { key: "getHeader", value: function(t, e) {
          var i = document.createElement("span");
          return i.classList.add("h3"), typeof t == "string" ? i.textContent = t : i.appendChild(t), i;
        } }, { key: "getHeaderButtonHolder", value: function() {
          var t = this.getButtonHolder();
          return t.style.marginLeft = "10px", t;
        } }, { key: "getButtonHolder", value: function() {
          var t = document.createElement("span");
          return t.classList.add("btn-group"), t;
        } }, { key: "getButton", value: function(t, e, i) {
          var c = hr(en(n.prototype), "getButton", this).call(this, t, e, i);
          return c.classList.add("btn", "btn-default"), c;
        } }, { key: "getTableContainer", value: function() {
          var t = hr(en(n.prototype), "getTableContainer", this).call(this);
          return t.classList.add("table-responsive"), t;
        } }, { key: "getTable", value: function() {
          var t = document.createElement("table");
          return t.classList.add("table", "table-bordered"), t.style.width = "auto", t.style.maxWidth = "none", t;
        } }, { key: "addInputError", value: function(t, e) {
          t.controlgroup && (t.controlgroup.classList.add("has-error"), t.errmsg ? t.errmsg.style.display = "" : (t.errmsg = document.createElement("p"), t.errmsg.classList.add("help-block", "errormsg"), t.controlgroup.appendChild(t.errmsg)), t.errmsg.textContent = e, t.errmsg.setAttribute("role", "alert"));
        } }, { key: "removeInputError", value: function(t) {
          t.errmsg && (t.errmsg.style.display = "none", t.controlgroup.classList.remove("has-error"));
        } }, { key: "getTabHolder", value: function(t) {
          var e = t === void 0 ? "" : t, i = document.createElement("div");
          return i.innerHTML = "<ul class='col-md-2 nav nav-pills nav-stacked' id='".concat(e, "' role='tablist'></ul><div class='col-md-10 tab-content active well well-small'  id='").concat(e, "'></div>"), i;
        } }, { key: "getTopTabHolder", value: function(t) {
          var e = t === void 0 ? "" : t, i = document.createElement("div");
          return i.innerHTML = "<ul class='nav nav-tabs' id='".concat(e, "' role='tablist'></ul><div class='tab-content active well well-small'  id='").concat(e, "'></div>"), i;
        } }, { key: "getTab", value: function(t, e) {
          var i = document.createElement("li");
          i.setAttribute("role", "presentation");
          var c = document.createElement("a");
          return c.setAttribute("href", "#".concat(e)), c.appendChild(t), c.setAttribute("aria-controls", e), c.setAttribute("role", "tab"), c.setAttribute("data-toggle", "tab"), i.appendChild(c), i;
        } }, { key: "getTopTab", value: function(t, e) {
          var i = document.createElement("li");
          i.setAttribute("role", "presentation");
          var c = document.createElement("a");
          return c.setAttribute("href", "#".concat(e)), c.appendChild(t), c.setAttribute("aria-controls", e), c.setAttribute("role", "tab"), c.setAttribute("data-toggle", "tab"), i.appendChild(c), i;
        } }, { key: "getTabContent", value: function() {
          var t = document.createElement("div");
          return t.classList.add("tab-pane"), t.setAttribute("role", "tabpanel"), t;
        } }, { key: "getTopTabContent", value: function() {
          var t = document.createElement("div");
          return t.classList.add("tab-pane"), t.setAttribute("role", "tabpanel"), t;
        } }, { key: "markTabActive", value: function(t) {
          t.tab.classList.add("active"), t.rowPane !== void 0 ? t.rowPane.classList.add("active") : t.container.classList.add("active");
        } }, { key: "markTabInactive", value: function(t) {
          t.tab.classList.remove("active"), t.rowPane !== void 0 ? t.rowPane.classList.remove("active") : t.container.classList.remove("active");
        } }, { key: "getProgressBar", value: function() {
          var t = document.createElement("div");
          t.classList.add("progress");
          var e = document.createElement("div");
          return e.classList.add("progress-bar"), e.setAttribute("role", "progressbar"), e.setAttribute("aria-valuenow", 0), e.setAttribute("aria-valuemin", 0), e.setAttribute("aria-valuenax", 100), e.innerHTML = "".concat(0, "%"), t.appendChild(e), t;
        } }, { key: "updateProgressBar", value: function(t, e) {
          if (t) {
            var i = t.firstChild, c = "".concat(e, "%");
            i.setAttribute("aria-valuenow", e), i.style.width = c, i.innerHTML = c;
          }
        } }, { key: "updateProgressBarUnknown", value: function(t) {
          if (t) {
            var e = t.firstChild;
            t.classList.add("progress", "progress-striped", "active"), e.removeAttribute("aria-valuenow"), e.style.width = "100%", e.innerHTML = "";
          }
        } }, { key: "getInputGroup", value: function(t, e) {
          if (t) {
            var i = document.createElement("div");
            i.classList.add("input-group"), i.appendChild(t);
            var c = document.createElement("div");
            c.classList.add("input-group-btn"), i.appendChild(c);
            for (var h = 0; h < e.length; h++) c.appendChild(e[h]);
            return i;
          }
        } }]) && xp(r.prototype, s), Object.defineProperty(r, "prototype", { writable: !1 }), r;
        var r, s;
      }(bn);
      function ti(o) {
        return ti = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, ti(o);
      }
      function Ep(o, n) {
        for (var r = 0; r < n.length; r++) {
          var s = n[r];
          s.enumerable = s.enumerable || !1, s.configurable = !0, "value" in s && (s.writable = !0), Object.defineProperty(o, Sp(s.key), s);
        }
      }
      function Sp(o) {
        var n = function(r, s) {
          if (ti(r) != "object" || !r) return r;
          var t = r[Symbol.toPrimitive];
          if (t !== void 0) {
            var e = t.call(r, "string");
            if (ti(e) != "object") return e;
            throw new TypeError("@@toPrimitive must return a primitive value.");
          }
          return String(r);
        }(o);
        return ti(n) == "symbol" ? n : n + "";
      }
      function Pp(o, n, r) {
        return n = nn(n), function(s, t) {
          if (t && (ti(t) === "object" || typeof t == "function")) return t;
          if (t !== void 0) throw new TypeError("Derived constructors may only return object or undefined");
          return function(e) {
            if (e === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
          }(s);
        }(o, Ml() ? Reflect.construct(n, r, nn(o).constructor) : n.apply(o, r));
      }
      function Ml() {
        try {
          var o = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {
          }));
        } catch {
        }
        return (Ml = function() {
          return !!o;
        })();
      }
      function dr() {
        return dr = typeof Reflect < "u" && Reflect.get ? Reflect.get.bind() : function(o, n, r) {
          var s = function(e, i) {
            for (; !Object.prototype.hasOwnProperty.call(e, i) && (e = nn(e)) !== null; ) ;
            return e;
          }(o, n);
          if (s) {
            var t = Object.getOwnPropertyDescriptor(s, n);
            return t.get ? t.get.call(arguments.length < 3 ? o : r) : t.value;
          }
        }, dr.apply(this, arguments);
      }
      function nn(o) {
        return nn = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(n) {
          return n.__proto__ || Object.getPrototypeOf(n);
        }, nn(o);
      }
      function Rs(o, n) {
        return Rs = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(r, s) {
          return r.__proto__ = s, r;
        }, Rs(o, n);
      }
      Dl.rules = { ".switch": "position:relative;display:inline-block;width:28px;height:16px;margin-right:10px", ".switch input": "opacity:0;width:0;height:0", ".switch-slider": "position:absolute;cursor:pointer;top:0;left:0;right:0;bottom:0;background-color:%23ccc;transition:.1s;border-radius:34px", ".switch-slider:before": "position:absolute;content:%22%22;height:12px;width:12px;left:1px;top:2px;background-color:white;transition:.1s;border-radius:50%25", "input:checked + .switch-slider": "background-color:%232196F3", "input:focus + .switch-slider": "box-shadow:0%200%201px%20%232196F3", "input:checked + .switch-slider:before": "transform:translateX(12px)", "input:disabled + .switch-slider": "opacity:0.5" };
      var Tp = { disable_theme_rules: !1, input_size: "normal", custom_forms: !1, object_indent: !0, object_background: "bg-light", object_text: "", table_border: !1, table_zebrastyle: !1, tooltip: "bootstrap" }, Vl = function(o) {
        function n(t) {
          return function(e, i) {
            if (!(e instanceof i)) throw new TypeError("Cannot call a class as a function");
          }(this, n), Pp(this, n, [t, Tp]);
        }
        return function(t, e) {
          if (typeof e != "function" && e !== null) throw new TypeError("Super expression must either be null or a function");
          t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && Rs(t, e);
        }(n, o), r = n, (s = [{ key: "getSelectInput", value: function(t, e) {
          var i = dr(nn(n.prototype), "getSelectInput", this).call(this, t);
          return i.classList.add("form-control"), this.options.custom_forms === !1 ? (this.options.input_size === "small" && i.classList.add("form-control-sm"), this.options.input_size === "large" && i.classList.add("form-control-lg")) : (i.classList.remove("form-control"), i.classList.add("custom-select"), this.options.input_size === "small" && i.classList.add("custom-select-sm"), this.options.input_size === "large" && i.classList.add("custom-select-lg")), i;
        } }, { key: "getContainer", value: function() {
          var t = document.createElement("div");
          return this.options.object_indent || t.classList.add("je-noindent"), t;
        } }, { key: "getOptInSwitch", value: function(t) {
          var e = this.getHiddenLabel(t + " opt-in");
          e.setAttribute("for", t + "-opt-in");
          var i = document.createElement("div");
          i.classList.add("custom-control", "custom-switch", "d-inline-block", "fs-6");
          var c = document.createElement("input");
          c.setAttribute("type", "checkbox"), c.setAttribute("id", t + "-opt-in"), c.classList.add("custom-control-input", "json-editor-opt-in");
          var h = document.createElement("label");
          h.setAttribute("for", t + "-opt-in"), h.classList.add("custom-control-label");
          var b = document.createElement("span");
          return b.classList.add("sr-only"), b.textContent = t + "-opt-in", h.appendChild(b), i.appendChild(c), i.appendChild(h), { label: e, checkbox: c, container: i };
        } }, { key: "setGridColumnSize", value: function(t, e, i) {
          t.classList.add("col-md-".concat(e)), i && t.classList.add("offset-md-".concat(i));
        } }, { key: "afterInputReady", value: function(t) {
          if (!t.controlgroup) {
            var e = t.name;
            t.id = e;
            var i = t.parentNode.parentNode.getElementsByTagName("label")[0];
            i && (i.htmlFor = e), t.controlgroup = this.closest(t, ".form-group");
          }
        } }, { key: "getTextareaInput", value: function() {
          var t = document.createElement("textarea");
          return t.classList.add("form-control"), this.options.input_size === "small" && t.classList.add("form-control-sm"), this.options.input_size === "large" && t.classList.add("form-control-lg"), t;
        } }, { key: "getRangeInput", value: function(t, e, i, c, h) {
          var b = dr(nn(n.prototype), "getRangeInput", this).call(this, t, e, i, c, h);
          return this.options.custom_forms === !0 && (b.classList.remove("form-control"), b.classList.add("custom-range")), b;
        } }, { key: "getStepperButtons", value: function(t) {
          var e = document.createElement("div"), i = document.createElement("div"), c = document.createElement("div"), h = document.createElement("button");
          h.setAttribute("type", "button");
          var b = document.createElement("button");
          b.setAttribute("type", "button"), e.appendChild(i), e.appendChild(t), e.appendChild(c), i.appendChild(h), c.appendChild(b), e.classList.add("input-group"), i.classList.add("input-group-prepend"), c.classList.add("input-group-append"), h.classList.add("btn"), h.classList.add("btn-secondary"), h.classList.add("stepper-down"), b.classList.add("btn"), b.classList.add("btn-secondary"), b.classList.add("stepper-up"), t.getAttribute("readonly") && (h.setAttribute("disabled", !0), b.setAttribute("disabled", !0)), h.textContent = "-", b.textContent = "+";
          var k = function($, J) {
            $.value = Number(J || $.value), $.setAttribute("initialized", "1");
          }, E = t.getAttribute("min"), I = t.getAttribute("max");
          return t.addEventListener("change", function() {
            t.getAttribute("initialized") || t.setAttribute("initialized", "1");
          }), h.addEventListener("click", function() {
            t.getAttribute("initialized") ? E ? Number(t.value) > Number(E) && t.stepDown() : t.stepDown() : k(t, E), j(t, "change");
          }), b.addEventListener("click", function() {
            t.getAttribute("initialized") ? I ? Number(t.value) < Number(I) && t.stepUp() : t.stepUp() : k(t, E), j(t, "change");
          }), e;
        } }, { key: "getFormInputField", value: function(t) {
          var e = dr(nn(n.prototype), "getFormInputField", this).call(this, t);
          return t !== "checkbox" && t !== "radio" && t !== "file" && (e.classList.add("form-control"), this.options.input_size === "small" && e.classList.add("form-control-sm"), this.options.input_size === "large" && e.classList.add("form-control-lg")), t === "file" && e.classList.add("form-control-file"), e;
        } }, { key: "getHiddenLabel", value: function(t) {
          var e = document.createElement("label");
          return e.textContent = t, e.classList.add("sr-only"), e;
        } }, { key: "visuallyHidden", value: function(t) {
          t && t.classList.add("sr-only");
        } }, { key: "getHiddenText", value: function(t) {
          var e = document.createElement("span");
          return e.textContent = t, e.classList.add("sr-only"), e;
        } }, { key: "getFormControl", value: function(t, e, i, c, h) {
          var b = document.createElement("div");
          if (b.classList.add("form-group"), !t || e.type !== "checkbox" && e.type !== "radio") t && (b.appendChild(t), c && b.appendChild(c)), b.appendChild(e);
          else {
            var k = document.createElement("div");
            this.options.custom_forms === !1 ? (k.classList.add("form-check"), e.classList.add("form-check-input"), t.classList.add("form-check-label")) : (k.classList.add("custom-control"), e.classList.add("custom-control-input"), t.classList.add("custom-control-label"), e.type === "checkbox" ? k.classList.add("custom-checkbox") : k.classList.add("custom-radio")), k.appendChild(e), k.appendChild(t), c && k.appendChild(c), b.appendChild(k);
          }
          return i && b.appendChild(i), e.tagName.toLowerCase() !== "div" && e && t && h && (t.setAttribute("for", h), e.setAttribute("id", h)), e.tagName.toLowerCase() !== "div" && e && i && (i.setAttribute("id", h + "-description"), e.setAttribute("aria-describedby", h + "-description")), b;
        } }, { key: "getInfoButton", value: function(t) {
          var e = document.createElement("button");
          e.type = "button", e.classList.add("ml-3", "jsoneditor-twbs4-text-button"), e.setAttribute("data-toggle", "tooltip"), e.setAttribute("data-placement", "auto"), e.title = t;
          var i = document.createTextNode("ⓘ");
          return e.appendChild(i), this.options.tooltip === "bootstrap" ? window.jQuery && window.jQuery().tooltip ? window.jQuery(e).tooltip() : console.warn("Could not find popper jQuery plugin of Bootstrap.") : this.options.tooltip === "css" && e.classList.add("je-tooltip"), e;
        } }, { key: "getCheckbox", value: function() {
          return this.getFormInputField("checkbox");
        } }, { key: "getMultiCheckboxHolder", value: function(t, e, i, c) {
          var h = document.createElement("div");
          h.classList.add("form-group"), e && (h.appendChild(e), c && e.appendChild(c));
          var b = document.createElement("div");
          return Object.values(t).forEach(function(k) {
            var E = k.firstChild;
            b.appendChild(E);
          }), h.appendChild(b), i && h.appendChild(i), h;
        } }, { key: "getFormRadio", value: function(t) {
          var e = this.getFormInputField("radio");
          for (var i in t) e.setAttribute(i, t[i]);
          return this.options.custom_forms === !1 ? e.classList.add("form-check-input") : e.classList.add("custom-control-input"), e;
        } }, { key: "getFormRadioLabel", value: function(t, e) {
          var i = document.createElement("label");
          return this.options.custom_forms === !1 ? i.classList.add("form-check-label") : i.classList.add("custom-control-label"), i.appendChild(document.createTextNode(t)), i;
        } }, { key: "getFormRadioControl", value: function(t, e, i) {
          var c = document.createElement("div");
          return this.options.custom_forms === !1 ? c.classList.add("form-check") : c.classList.add("custom-control", "custom-radio"), c.appendChild(e), c.appendChild(t), i && (this.options.custom_forms === !1 ? c.classList.add("form-check-inline") : c.classList.add("custom-control-inline")), c;
        } }, { key: "getIndentedPanel", value: function() {
          var t = document.createElement("div");
          return t.classList.add("card", "card-body", "mb-3"), this.options.object_background && t.classList.add(this.options.object_background), this.options.object_text && t.classList.add(this.options.object_text), t;
        } }, { key: "getFormInputDescription", value: function(t) {
          var e = document.createElement("small");
          return e.classList.add("form-text"), window.DOMPurify ? e.innerHTML = window.DOMPurify.sanitize(t) : e.textContent = this.cleanText(t), e;
        } }, { key: "getHeader", value: function(t, e) {
          var i = document.createElement("span");
          return i.classList.add("h3"), i.classList.add("card-title"), i.classList.add("level-" + e), typeof t == "string" ? i.textContent = t : i.appendChild(t), i.style.display = "inline-block", i;
        } }, { key: "getHeaderButtonHolder", value: function() {
          return this.getButtonHolder();
        } }, { key: "getButtonHolder", value: function() {
          var t = document.createElement("span");
          return t.classList.add("btn-group"), t;
        } }, { key: "getFormButtonHolder", value: function(t) {
          var e = this.getButtonHolder();
          return e.classList.add("d-block"), t === "center" ? e.classList.add("text-center") : t === "right" && e.classList.add("text-right"), e;
        } }, { key: "getButton", value: function(t, e, i) {
          var c = dr(nn(n.prototype), "getButton", this).call(this, t, e, i);
          return c.classList.add("btn", "btn-secondary", "btn-sm"), c;
        } }, { key: "getTableContainer", value: function() {
          var t = dr(nn(n.prototype), "getTableContainer", this).call(this);
          return t.classList.add("table-responsive"), t;
        } }, { key: "getTable", value: function() {
          var t = document.createElement("table");
          return t.classList.add("table", "table-sm"), this.options.table_border && t.classList.add("table-bordered"), this.options.table_zebrastyle && t.classList.add("table-striped"), t;
        } }, { key: "getErrorMessage", value: function(t) {
          var e = document.createElement("div");
          return e.classList.add("alert", "alert-danger"), e.setAttribute("role", "alert"), e.appendChild(document.createTextNode(t)), e;
        } }, { key: "addInputError", value: function(t, e) {
          t.controlgroup && (t.controlgroup.classList.add("is-invalid"), t.errmsg || (t.errmsg = document.createElement("p"), t.errmsg.classList.add("invalid-feedback"), t.controlgroup.appendChild(t.errmsg), t.errmsg.style.display = "block"), t.errmsg.style.display = "block", t.errmsg.textContent = e, t.errmsg.setAttribute("role", "alert"));
        } }, { key: "removeInputError", value: function(t) {
          t.errmsg && (t.errmsg.style.display = "none", t.controlgroup.classList.remove("is-invalid"));
        } }, { key: "getTabHolder", value: function(t) {
          var e = document.createElement("div"), i = t === void 0 ? "" : t;
          return e.innerHTML = "<div class='col-md-2' id='".concat(i, "'><ul class='nav flex-column nav-pills'></ul></div><div class='col-md-10'><div class='tab-content' id='").concat(i, "'></div></div>"), e.classList.add("row"), e;
        } }, { key: "addTab", value: function(t, e) {
          t.children[0].children[0].appendChild(e);
        } }, { key: "getTabContentHolder", value: function(t) {
          return t.children[1].children[0];
        } }, { key: "getTopTabHolder", value: function(t) {
          var e = t === void 0 ? "" : t, i = document.createElement("div");
          return i.classList.add("card"), i.innerHTML = "<div class='card-header'><ul class='nav nav-tabs card-header-tabs' id='".concat(e, "'></ul></div><div class='card-body'><div class='tab-content' id='").concat(e, "'></div></div>"), i;
        } }, { key: "getTab", value: function(t, e) {
          var i = document.createElement("li");
          i.classList.add("nav-item");
          var c = document.createElement("a");
          return c.classList.add("nav-link"), c.setAttribute("href", "#".concat(e)), c.setAttribute("data-toggle", "tab"), c.appendChild(t), i.appendChild(c), i;
        } }, { key: "getTopTab", value: function(t, e) {
          var i = document.createElement("li");
          i.classList.add("nav-item");
          var c = document.createElement("a");
          return c.classList.add("nav-link"), c.setAttribute("href", "#".concat(e)), c.setAttribute("data-toggle", "tab"), c.appendChild(t), i.appendChild(c), i;
        } }, { key: "getTabContent", value: function() {
          var t = document.createElement("div");
          return t.classList.add("tab-pane"), t.setAttribute("role", "tabpanel"), t;
        } }, { key: "getTopTabContent", value: function() {
          var t = document.createElement("div");
          return t.classList.add("tab-pane"), t.setAttribute("role", "tabpanel"), t;
        } }, { key: "markTabActive", value: function(t) {
          t.tab.firstChild.classList.add("active"), t.rowPane !== void 0 ? t.rowPane.classList.add("active") : t.container.classList.add("active");
        } }, { key: "markTabInactive", value: function(t) {
          t.tab.firstChild.classList.remove("active"), t.rowPane !== void 0 ? t.rowPane.classList.remove("active") : t.container.classList.remove("active");
        } }, { key: "insertBasicTopTab", value: function(t, e) {
          e.children[0].children[0].insertBefore(t, e.children[0].children[0].firstChild);
        } }, { key: "addTopTab", value: function(t, e) {
          t.children[0].children[0].appendChild(e);
        } }, { key: "getTopTabContentHolder", value: function(t) {
          return t.children[1].children[0];
        } }, { key: "getFirstTab", value: function(t) {
          return t.firstChild.firstChild.firstChild;
        } }, { key: "getProgressBar", value: function() {
          var t = document.createElement("div");
          t.classList.add("progress");
          var e = document.createElement("div");
          return e.classList.add("progress-bar"), e.setAttribute("role", "progressbar"), e.setAttribute("aria-valuenow", 0), e.setAttribute("aria-valuemin", 0), e.setAttribute("aria-valuenax", 100), e.innerHTML = "".concat(0, "%"), t.appendChild(e), t;
        } }, { key: "updateProgressBar", value: function(t, e) {
          if (t) {
            var i = t.firstChild, c = "".concat(e, "%");
            i.setAttribute("aria-valuenow", e), i.style.width = c, i.innerHTML = c;
          }
        } }, { key: "updateProgressBarUnknown", value: function(t) {
          if (t) {
            var e = t.firstChild;
            t.classList.add("progress", "progress-striped", "active"), e.removeAttribute("aria-valuenow"), e.style.width = "100%", e.innerHTML = "";
          }
        } }, { key: "getBlockLink", value: function() {
          var t = document.createElement("a");
          return t.classList.add("mb-3", "d-inline-block"), t;
        } }, { key: "getLinksHolder", value: function() {
          return document.createElement("div");
        } }, { key: "getInputGroup", value: function(t, e) {
          if (t) {
            var i = document.createElement("div");
            i.classList.add("input-group"), i.appendChild(t);
            var c = document.createElement("div");
            c.classList.add("input-group-append"), i.appendChild(c);
            for (var h = 0; h < e.length; h++) e[h].classList.remove("mr-2", "btn-secondary"), e[h].classList.add("btn-outline-secondary"), c.appendChild(e[h]);
            return i;
          }
        } }]) && Ep(r.prototype, s), Object.defineProperty(r, "prototype", { writable: !1 }), r;
        var r, s;
      }(bn);
      function ei(o) {
        return ei = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, ei(o);
      }
      function Lp(o, n) {
        for (var r = 0; r < n.length; r++) {
          var s = n[r];
          s.enumerable = s.enumerable || !1, s.configurable = !0, "value" in s && (s.writable = !0), Object.defineProperty(o, Ap(s.key), s);
        }
      }
      function Ap(o) {
        var n = function(r, s) {
          if (ei(r) != "object" || !r) return r;
          var t = r[Symbol.toPrimitive];
          if (t !== void 0) {
            var e = t.call(r, "string");
            if (ei(e) != "object") return e;
            throw new TypeError("@@toPrimitive must return a primitive value.");
          }
          return String(r);
        }(o);
        return ei(n) == "symbol" ? n : n + "";
      }
      function Rp(o, n, r) {
        return n = rn(n), function(s, t) {
          if (t && (ei(t) === "object" || typeof t == "function")) return t;
          if (t !== void 0) throw new TypeError("Derived constructors may only return object or undefined");
          return function(e) {
            if (e === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
          }(s);
        }(o, Hl() ? Reflect.construct(n, r, rn(o).constructor) : n.apply(o, r));
      }
      function Hl() {
        try {
          var o = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {
          }));
        } catch {
        }
        return (Hl = function() {
          return !!o;
        })();
      }
      function pr() {
        return pr = typeof Reflect < "u" && Reflect.get ? Reflect.get.bind() : function(o, n, r) {
          var s = function(e, i) {
            for (; !Object.prototype.hasOwnProperty.call(e, i) && (e = rn(e)) !== null; ) ;
            return e;
          }(o, n);
          if (s) {
            var t = Object.getOwnPropertyDescriptor(s, n);
            return t.get ? t.get.call(arguments.length < 3 ? o : r) : t.value;
          }
        }, pr.apply(this, arguments);
      }
      function rn(o) {
        return rn = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(n) {
          return n.__proto__ || Object.getPrototypeOf(n);
        }, rn(o);
      }
      function Is(o, n) {
        return Is = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(r, s) {
          return r.__proto__ = s, r;
        }, Is(o, n);
      }
      Vl.rules = { ".jsoneditor-twbs4-text-button": "background:none;padding:0;border:0;color:currentColor", "td > .form-group": "margin-bottom:0", ".json-editor-btn-upload": "margin-top:1rem", ".je-noindent .card": "padding:0;border:0", ".je-tooltip:hover::before": "display:block;position:absolute;font-size:0.8em;color:%23fff;border-radius:0.2em;content:attr(title);background-color:%23000;margin-top:-2.5em;padding:0.3em", ".je-tooltip:hover::after": "display:block;position:absolute;font-size:0.8em;color:%23fff", ".select2-container--default .select2-selection--single": "height:calc(1.5em%20%2B%200.75rem%20%2B%202px)", ".select2-container--default   .select2-selection--single   .select2-selection__arrow": "height:calc(1.5em%20%2B%200.75rem%20%2B%202px)", ".select2-container--default   .select2-selection--single   .select2-selection__rendered": "line-height:calc(1.5em%20%2B%200.75rem%20%2B%202px)", ".selectize-control.form-control": "padding:0", ".selectize-dropdown.form-control": "padding:0;height:auto", ".je-upload-preview img": "float:left;margin:0%200.5rem%200.5rem%200;max-width:100%25;max-height:5rem", ".je-dropzone": "position:relative;margin:0.5rem%200;border:2px%20dashed%20black;width:100%25;height:60px;background:teal;transition:all%200.5s", ".je-dropzone:before": "position:absolute;content:attr(data-text);color:rgba(0%2C%200%2C%200%2C%200.6);left:50%25;top:50%25;transform:translate(-50%25%2C%20-50%25)", ".je-dropzone.valid-dropzone": "background:green", ".je-dropzone.invalid-dropzone": "background:red" };
      var Ip = { disable_theme_rules: !1, input_size: "normal", object_indent: !0, object_background: "bg-light", object_text: "", table_border: !1, table_zebrastyle: !1, tooltip: "bootstrap" }, zl = function(o) {
        function n(t) {
          return function(e, i) {
            if (!(e instanceof i)) throw new TypeError("Cannot call a class as a function");
          }(this, n), Rp(this, n, [t, Ip]);
        }
        return function(t, e) {
          if (typeof e != "function" && e !== null) throw new TypeError("Super expression must either be null or a function");
          t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && Is(t, e);
        }(n, o), r = n, (s = [{ key: "getSelectInput", value: function(t, e) {
          var i = pr(rn(n.prototype), "getSelectInput", this).call(this, t);
          return i.classList.add("form-control"), i.classList.add("form-select"), this.options.input_size === "small" && i.classList.add("form-control-sm"), this.options.input_size === "large" && i.classList.add("form-control-lg"), i;
        } }, { key: "getContainer", value: function() {
          var t = document.createElement("div");
          return this.options.object_indent || t.classList.add("je-noindent"), t;
        } }, { key: "getOptInSwitch", value: function(t) {
          var e = this.getHiddenLabel(t + " opt-in");
          e.setAttribute("for", t + "-opt-in");
          var i = document.createElement("div");
          i.classList.add("form-check", "form-switch", "d-inline-block", "fs-6");
          var c = document.createElement("input");
          c.setAttribute("type", "checkbox"), c.setAttribute("role", "switch"), c.setAttribute("id", t + "-opt-in"), c.classList.add("form-check-input", "json-editor-opt-in");
          var h = document.createElement("label");
          h.setAttribute("for", t + "-opt-in"), h.classList.add("form-check-label");
          var b = document.createElement("span");
          return b.classList.add("visually-hidden"), b.textContent = t + "-opt-in", h.appendChild(b), i.appendChild(c), i.appendChild(h), { label: e, checkbox: c, container: i };
        } }, { key: "setGridColumnSize", value: function(t, e, i) {
          t.classList.add("col-md-".concat(e)), i && t.classList.add("offset-md-".concat(i));
        } }, { key: "afterInputReady", value: function(t) {
          if (!t.controlgroup) {
            var e = t.name;
            t.id = e;
            var i = t.parentNode.parentNode.getElementsByTagName("label")[0];
            i && (i.classList.add("form-label"), i.htmlFor = e), t.controlgroup = this.closest(t, ".form-group");
          }
        } }, { key: "getTextareaInput", value: function() {
          var t = document.createElement("textarea");
          return t.classList.add("form-control"), this.options.input_size === "small" && t.classList.add("form-control-sm"), this.options.input_size === "large" && t.classList.add("form-control-lg"), t;
        } }, { key: "getRangeInput", value: function(t, e, i, c, h) {
          var b = pr(rn(n.prototype), "getRangeInput", this).call(this, t, e, i, c, h);
          return b.classList.remove("form-control"), b.classList.add("form-range"), b;
        } }, { key: "getStepperButtons", value: function(t) {
          var e = document.createElement("div"), i = document.createElement("button");
          i.setAttribute("type", "button");
          var c = document.createElement("button");
          c.setAttribute("type", "button"), e.appendChild(i), e.appendChild(t), e.appendChild(c), e.classList.add("input-group"), i.classList.add("btn"), i.classList.add("btn-secondary"), i.classList.add("stepper-down"), c.classList.add("btn"), c.classList.add("btn-secondary"), c.classList.add("stepper-up"), t.getAttribute("readonly") && (i.setAttribute("disabled", !0), c.setAttribute("disabled", !0)), i.textContent = "-", c.textContent = "+";
          var h = function(E, I) {
            E.value = Number(I || E.value), E.setAttribute("initialized", "1");
          }, b = t.getAttribute("min"), k = t.getAttribute("max");
          return t.addEventListener("change", function() {
            t.getAttribute("initialized") || t.setAttribute("initialized", "1");
          }), i.addEventListener("click", function() {
            t.getAttribute("initialized") ? b ? Number(t.value) > Number(b) && t.stepDown() : t.stepDown() : h(t, b), j(t, "change");
          }), c.addEventListener("click", function() {
            t.getAttribute("initialized") ? k ? Number(t.value) < Number(k) && t.stepUp() : t.stepUp() : h(t, b), j(t, "change");
          }), e;
        } }, { key: "getFormInputField", value: function(t) {
          var e = pr(rn(n.prototype), "getFormInputField", this).call(this, t);
          return t !== "checkbox" && t !== "radio" && (e.classList.add("form-control"), this.options.input_size === "small" && e.classList.add("form-control-sm"), this.options.input_size === "large" && e.classList.add("form-control-lg")), e;
        } }, { key: "getFormControl", value: function(t, e, i, c, h) {
          var b = document.createElement("div");
          if (b.classList.add("form-group"), !t || e.type !== "checkbox" && e.type !== "radio") t && (t.classList.add("form-label"), b.appendChild(t), c && b.appendChild(c)), b.appendChild(e);
          else {
            var k = document.createElement("div");
            k.classList.add("form-check"), e.classList.add("form-check-input"), t.classList.add("form-check-label"), e.tagName.toLowerCase() !== "div" && e && t && h && (t.setAttribute("for", h), e.setAttribute("id", h)), e.tagName.toLowerCase() !== "div" && e && i && (i.setAttribute("id", h + "-description"), e.setAttribute("aria-describedby", h + "-description")), k.appendChild(e), k.appendChild(t), c && k.appendChild(c), b.appendChild(k);
          }
          return i && b.appendChild(i), b;
        } }, { key: "getHiddenLabel", value: function(t) {
          var e = document.createElement("label");
          return e.textContent = t, e.classList.add("visually-hidden"), e;
        } }, { key: "visuallyHidden", value: function(t) {
          t && t.classList.add("visually-hidden");
        } }, { key: "getHiddenText", value: function(t) {
          var e = document.createElement("span");
          return e.textContent = t, e.classList.add("sr-only"), e;
        } }, { key: "getInfoButton", value: function(t) {
          var e = document.createElement("button");
          e.type = "button", e.classList.add("ms-3", "jsoneditor-twbs5-text-button"), e.setAttribute("data-toggle", "tooltip"), e.setAttribute("data-placement", "auto"), e.title = t;
          var i = document.createTextNode("ⓘ");
          return e.appendChild(i), this.options.tooltip === "bootstrap" ? window.jQuery && window.jQuery().tooltip ? window.jQuery(e).tooltip() : console.warn("Could not find popper jQuery plugin of Bootstrap.") : this.options.tooltip === "css" && e.classList.add("je-tooltip"), e;
        } }, { key: "getCheckbox", value: function() {
          return this.getFormInputField("checkbox");
        } }, { key: "getMultiCheckboxHolder", value: function(t, e, i, c) {
          var h = document.createElement("div");
          h.classList.add("form-group"), e && (h.appendChild(e), c && e.appendChild(c));
          var b = document.createElement("div");
          return Object.values(t).forEach(function(k) {
            var E = k.firstChild;
            b.appendChild(E);
          }), h.appendChild(b), i && h.appendChild(i), h;
        } }, { key: "getFormRadio", value: function(t) {
          var e = this.getFormInputField("radio");
          for (var i in t) e.setAttribute(i, t[i]);
          return e.classList.add("form-check-input"), e;
        } }, { key: "getFormRadioLabel", value: function(t, e) {
          var i = document.createElement("label");
          return i.classList.add("form-check-label"), i.appendChild(document.createTextNode(t)), i;
        } }, { key: "getFormRadioControl", value: function(t, e, i) {
          var c = document.createElement("div");
          return c.classList.add("form-check"), c.appendChild(e), c.appendChild(t), i && c.classList.add("form-check-inline"), c;
        } }, { key: "getIndentedPanel", value: function() {
          var t = document.createElement("div");
          return t.classList.add("card", "card-body", "my-3"), this.options.object_background && t.classList.add(this.options.object_background), this.options.object_text && t.classList.add(this.options.object_text), t;
        } }, { key: "getFormInputDescription", value: function(t) {
          var e = document.createElement("small");
          return e.classList.add("form-text"), e.classList.add("d-block"), window.DOMPurify ? e.innerHTML = window.DOMPurify.sanitize(t) : e.textContent = this.cleanText(t), e;
        } }, { key: "getHeader", value: function(t, e) {
          var i = document.createElement("span");
          return i.classList.add("h3"), i.classList.add("card-title"), i.classList.add("level-" + e), typeof t == "string" ? i.textContent = t : i.appendChild(t), i.style.display = "inline-block", i;
        } }, { key: "getHeaderButtonHolder", value: function() {
          return this.getButtonHolder();
        } }, { key: "getButtonHolder", value: function() {
          var t = document.createElement("span");
          return t.classList.add("btn-group"), t;
        } }, { key: "getFormButtonHolder", value: function(t) {
          var e = this.getButtonHolder();
          return e.classList.add("d-block"), t === "center" ? e.classList.add("text-center") : t === "right" && e.classList.add("text-end"), e;
        } }, { key: "getButton", value: function(t, e, i) {
          var c = pr(rn(n.prototype), "getButton", this).call(this, t, e, i);
          return c.classList.add("btn", "btn-secondary", "btn-sm"), c;
        } }, { key: "getTableContainer", value: function() {
          var t = pr(rn(n.prototype), "getTableContainer", this).call(this);
          return t.classList.add("table-responsive"), t;
        } }, { key: "getTable", value: function() {
          var t = document.createElement("table");
          return t.classList.add("table", "table-sm"), this.options.table_border && t.classList.add("table-bordered"), this.options.table_zebrastyle && t.classList.add("table-striped"), t;
        } }, { key: "getErrorMessage", value: function(t) {
          var e = document.createElement("div");
          return e.classList.add("alert", "alert-danger"), e.setAttribute("role", "alert"), e.appendChild(document.createTextNode(t)), e;
        } }, { key: "addInputError", value: function(t, e) {
          t.controlgroup && (t.controlgroup.classList.add("is-invalid"), t.errmsg || (t.errmsg = document.createElement("p"), t.errmsg.classList.add("invalid-feedback"), t.controlgroup.appendChild(t.errmsg), t.errmsg.style.display = "block"), t.errmsg.style.display = "block", t.errmsg.textContent = e, t.errmsg.setAttribute("role", "alert"));
        } }, { key: "removeInputError", value: function(t) {
          t.errmsg && (t.errmsg.style.display = "none", t.controlgroup.classList.remove("is-invalid"));
        } }, { key: "getTabHolder", value: function(t) {
          var e = document.createElement("div"), i = t === void 0 ? "" : t;
          return e.innerHTML = "<div class='col-md-2' id='".concat(i, "'><ul class='nav flex-column nav-pills'></ul></div><div class='col-md-10'><div class='tab-content' id='").concat(i, "'></div></div>"), e.classList.add("row"), e;
        } }, { key: "addTab", value: function(t, e) {
          t.children[0].children[0].appendChild(e);
        } }, { key: "getTabContentHolder", value: function(t) {
          return t.children[1].children[0];
        } }, { key: "getTopTabHolder", value: function(t) {
          var e = t === void 0 ? "" : t, i = document.createElement("div");
          return i.classList.add("card"), i.innerHTML = "<div class='card-header'><ul class='nav nav-tabs card-header-tabs' id='".concat(e, "'></ul></div><div class='card-body'><div class='tab-content' id='").concat(e, "'></div></div>"), i;
        } }, { key: "getTab", value: function(t, e) {
          var i = document.createElement("li");
          i.classList.add("nav-item");
          var c = document.createElement("a");
          return c.classList.add("nav-link"), c.setAttribute("href", "#".concat(e)), c.setAttribute("data-toggle", "tab"), c.appendChild(t), i.appendChild(c), i;
        } }, { key: "getTopTab", value: function(t, e) {
          var i = document.createElement("li");
          i.classList.add("nav-item");
          var c = document.createElement("a");
          return c.classList.add("nav-link"), c.setAttribute("href", "#".concat(e)), c.setAttribute("data-toggle", "tab"), c.appendChild(t), i.appendChild(c), i;
        } }, { key: "getTabContent", value: function() {
          var t = document.createElement("div");
          return t.classList.add("tab-pane"), t.setAttribute("role", "tabpanel"), t;
        } }, { key: "getTopTabContent", value: function() {
          var t = document.createElement("div");
          return t.classList.add("tab-pane"), t.setAttribute("role", "tabpanel"), t;
        } }, { key: "markTabActive", value: function(t) {
          t.tab.firstChild.classList.add("active"), t.rowPane !== void 0 ? t.rowPane.classList.add("active") : t.container.classList.add("active");
        } }, { key: "markTabInactive", value: function(t) {
          t.tab.firstChild.classList.remove("active"), t.rowPane !== void 0 ? t.rowPane.classList.remove("active") : t.container.classList.remove("active");
        } }, { key: "insertBasicTopTab", value: function(t, e) {
          e.children[0].children[0].insertBefore(t, e.children[0].children[0].firstChild);
        } }, { key: "addTopTab", value: function(t, e) {
          t.children[0].children[0].appendChild(e);
        } }, { key: "getTopTabContentHolder", value: function(t) {
          return t.children[1].children[0];
        } }, { key: "getFirstTab", value: function(t) {
          return t.firstChild.firstChild.firstChild;
        } }, { key: "getProgressBar", value: function() {
          var t = document.createElement("div");
          t.classList.add("progress");
          var e = document.createElement("div");
          return e.classList.add("progress-bar"), e.setAttribute("role", "progressbar"), e.setAttribute("aria-valuenow", 0), e.setAttribute("aria-valuemin", 0), e.setAttribute("aria-valuenax", 100), e.innerHTML = "".concat(0, "%"), t.appendChild(e), t;
        } }, { key: "updateProgressBar", value: function(t, e) {
          if (t) {
            var i = t.firstChild, c = "".concat(e, "%");
            i.setAttribute("aria-valuenow", e), i.style.width = c, i.innerHTML = c;
          }
        } }, { key: "updateProgressBarUnknown", value: function(t) {
          if (t) {
            var e = t.firstChild;
            t.classList.add("progress", "progress-striped", "active"), e.removeAttribute("aria-valuenow"), e.style.width = "100%", e.innerHTML = "";
          }
        } }, { key: "getBlockLink", value: function() {
          var t = document.createElement("a");
          return t.classList.add("mb-3", "d-inline-block"), t;
        } }, { key: "getLinksHolder", value: function() {
          return document.createElement("div");
        } }, { key: "getInputGroup", value: function(t, e) {
          if (t) {
            var i = document.createElement("div");
            i.classList.add("input-group"), i.appendChild(t);
            for (var c = 0; c < e.length; c++) e[c].classList.remove("me-2", "btn-secondary"), e[c].classList.add("btn-outline-secondary"), i.appendChild(e[c]);
            return i;
          }
        } }]) && Lp(r.prototype, s), Object.defineProperty(r, "prototype", { writable: !1 }), r;
        var r, s;
      }(bn);
      function ni(o) {
        return ni = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, ni(o);
      }
      function Bp(o, n) {
        for (var r = 0; r < n.length; r++) {
          var s = n[r];
          s.enumerable = s.enumerable || !1, s.configurable = !0, "value" in s && (s.writable = !0), Object.defineProperty(o, Np(s.key), s);
        }
      }
      function Np(o) {
        var n = function(r, s) {
          if (ni(r) != "object" || !r) return r;
          var t = r[Symbol.toPrimitive];
          if (t !== void 0) {
            var e = t.call(r, "string");
            if (ni(e) != "object") return e;
            throw new TypeError("@@toPrimitive must return a primitive value.");
          }
          return String(r);
        }(o);
        return ni(n) == "symbol" ? n : n + "";
      }
      function Fp(o, n, r) {
        return n = vn(n), function(s, t) {
          if (t && (ni(t) === "object" || typeof t == "function")) return t;
          if (t !== void 0) throw new TypeError("Derived constructors may only return object or undefined");
          return function(e) {
            if (e === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
          }(s);
        }(o, ql() ? Reflect.construct(n, r || [], vn(o).constructor) : n.apply(o, r));
      }
      function ql() {
        try {
          var o = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {
          }));
        } catch {
        }
        return (ql = function() {
          return !!o;
        })();
      }
      function ri() {
        return ri = typeof Reflect < "u" && Reflect.get ? Reflect.get.bind() : function(o, n, r) {
          var s = function(e, i) {
            for (; !Object.prototype.hasOwnProperty.call(e, i) && (e = vn(e)) !== null; ) ;
            return e;
          }(o, n);
          if (s) {
            var t = Object.getOwnPropertyDescriptor(s, n);
            return t.get ? t.get.call(arguments.length < 3 ? o : r) : t.value;
          }
        }, ri.apply(this, arguments);
      }
      function vn(o) {
        return vn = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(n) {
          return n.__proto__ || Object.getPrototypeOf(n);
        }, vn(o);
      }
      function Bs(o, n) {
        return Bs = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(r, s) {
          return r.__proto__ = s, r;
        }, Bs(o, n);
      }
      zl.rules = { ".form-group": "margin-bottom:1rem", ".form-text": "display:block", ".jsoneditor-twbs5-text-button": "background:none;padding:0;border:0;color:currentColor", "td > .form-group": "margin-bottom:0", ".json-editor-btn-upload": "margin-top:1rem", ".je-noindent .card": "padding:0;border:0", ".je-tooltip:hover::before": "display:block;position:absolute;font-size:0.8em;color:%23fff;border-radius:0.2em;content:attr(title);background-color:%23000;margin-top:-2.5em;padding:0.3em", ".je-tooltip:hover::after": "display:block;position:absolute;font-size:0.8em;color:%23fff", ".select2-container--default .select2-selection--single": "height:calc(1.5em%20%2B%200.75rem%20%2B%202px)", ".select2-container--default   .select2-selection--single   .select2-selection__arrow": "height:calc(1.5em%20%2B%200.75rem%20%2B%202px)", ".select2-container--default   .select2-selection--single   .select2-selection__rendered": "line-height:calc(1.5em%20%2B%200.75rem%20%2B%202px)", ".selectize-control.form-control": "padding:0", ".selectize-dropdown.form-control": "padding:0;height:auto", ".je-upload-preview img": "float:left;margin:0%200.5rem%200.5rem%200;max-width:100%25;max-height:5rem", ".je-dropzone": "position:relative;margin:0.5rem%200;border:2px%20dashed%20black;width:100%25;height:60px;background:teal;transition:all%200.5s", ".je-dropzone:before": "position:absolute;content:attr(data-text);color:rgba(0%2C%200%2C%200%2C%200.6);left:50%25;top:50%25;transform:translate(-50%25%2C%20-50%25)", ".je-dropzone.valid-dropzone": "background:green", ".je-dropzone.invalid-dropzone": "background:red" };
      var Ul = function(o) {
        function n() {
          return function(t, e) {
            if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
          }(this, n), Fp(this, n, arguments);
        }
        return function(t, e) {
          if (typeof e != "function" && e !== null) throw new TypeError("Super expression must either be null or a function");
          t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && Bs(t, e);
        }(n, o), r = n, (s = [{ key: "getTable", value: function() {
          var t = ri(vn(n.prototype), "getTable", this).call(this);
          return t.setAttribute("cellpadding", 5), t.setAttribute("cellspacing", 0), t;
        } }, { key: "getTableHeaderCell", value: function(t) {
          var e = ri(vn(n.prototype), "getTableHeaderCell", this).call(this, t);
          return e.classList.add("ui-state-active"), e.style.fontWeight = "bold", e;
        } }, { key: "getTableCell", value: function() {
          var t = ri(vn(n.prototype), "getTableCell", this).call(this);
          return t.classList.add("ui-widget-content"), t;
        } }, { key: "getHeaderButtonHolder", value: function() {
          var t = this.getButtonHolder();
          return t.style.marginLeft = "10px", t.style.fontSize = ".6em", t.style.display = "inline-block", t;
        } }, { key: "getFormInputDescription", value: function(t) {
          var e = this.getDescription(t);
          return e.style.marginLeft = "10px", e.style.display = "inline-block", e;
        } }, { key: "getFormControl", value: function(t, e, i, c) {
          var h = ri(vn(n.prototype), "getFormControl", this).call(this, t, e, i, c);
          return e.type === "checkbox" ? (h.style.lineHeight = "25px", h.style.padding = "3px 0") : h.style.padding = "4px 0 8px 0", h;
        } }, { key: "getDescription", value: function(t) {
          var e = document.createElement("span");
          return e.style.fontSize = ".8em", e.style.fontStyle = "italic", window.DOMPurify ? e.innerHTML = window.DOMPurify.sanitize(t) : e.textContent = this.cleanText(t), e;
        } }, { key: "getButtonHolder", value: function() {
          var t = document.createElement("div");
          return t.classList.add("ui-buttonset"), t.style.fontSize = ".7em", t;
        } }, { key: "getFormInputLabel", value: function(t, e) {
          var i = document.createElement("label");
          return i.style.fontWeight = "bold", i.style.display = "block", i.textContent = t, e && i.classList.add("required"), i;
        } }, { key: "getButton", value: function(t, e, i) {
          var c = document.createElement("button");
          c.classList.add("ui-button", "ui-widget", "ui-state-default", "ui-corner-all"), e && !t ? (c.classList.add("ui-button-icon-only"), e.classList.add("ui-button-icon-primary", "ui-icon-primary"), c.appendChild(e)) : e ? (c.classList.add("ui-button-text-icon-primary"), e.classList.add("ui-button-icon-primary", "ui-icon-primary"), c.appendChild(e)) : c.classList.add("ui-button-text-only");
          var h = document.createElement("span");
          return h.classList.add("ui-button-text"), h.textContent = t || i || ".", c.appendChild(h), c.setAttribute("title", i), c;
        } }, { key: "setButtonText", value: function(t, e, i, c) {
          t.innerHTML = "", t.classList.add("ui-button", "ui-widget", "ui-state-default", "ui-corner-all"), i && !e ? (t.classList.add("ui-button-icon-only"), i.classList.add("ui-button-icon-primary", "ui-icon-primary"), t.appendChild(i)) : i ? (t.classList.add("ui-button-text-icon-primary"), i.classList.add("ui-button-icon-primary", "ui-icon-primary"), t.appendChild(i)) : t.classList.add("ui-button-text-only");
          var h = document.createElement("span");
          h.classList.add("ui-button-text"), h.textContent = e || c || ".", t.appendChild(h), t.setAttribute("title", c);
        } }, { key: "getIndentedPanel", value: function() {
          var t = document.createElement("div");
          return t.classList.add("ui-widget-content", "ui-corner-all"), t.style.padding = "1em 1.4em", t.style.marginBottom = "20px", t;
        } }, { key: "afterInputReady", value: function(t) {
          if (!t.controls && (t.controls = this.closest(t, ".form-control"), this.queuedInputErrorText)) {
            var e = this.queuedInputErrorText;
            delete this.queuedInputErrorText, this.addInputError(t, e);
          }
        } }, { key: "addInputError", value: function(t, e) {
          t.controls ? (t.errmsg ? t.errmsg.style.display = "" : (t.errmsg = document.createElement("div"), t.errmsg.classList.add("ui-state-error"), t.controls.appendChild(t.errmsg)), t.errmsg.textContent = e) : this.queuedInputErrorText = e;
        } }, { key: "removeInputError", value: function(t) {
          t.controls || delete this.queuedInputErrorText, t.errmsg && (t.errmsg.style.display = "none");
        } }, { key: "markTabActive", value: function(t) {
          t.tab.classList.remove("ui-widget-header"), t.tab.classList.add("ui-state-active"), t.rowPane !== void 0 ? t.rowPane.style.display = "" : t.container.style.display = "";
        } }, { key: "markTabInactive", value: function(t) {
          t.tab.classList.add("ui-widget-header"), t.tab.classList.remove("ui-state-active"), t.rowPane !== void 0 ? t.rowPane.style.display = "none" : t.container.style.display = "none";
        } }]) && Bp(r.prototype, s), Object.defineProperty(r, "prototype", { writable: !1 }), r;
        var r, s;
      }(bn);
      function ii(o) {
        return ii = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, ii(o);
      }
      function Dp(o, n) {
        for (var r = 0; r < n.length; r++) {
          var s = n[r];
          s.enumerable = s.enumerable || !1, s.configurable = !0, "value" in s && (s.writable = !0), Object.defineProperty(o, Mp(s.key), s);
        }
      }
      function Mp(o) {
        var n = function(r, s) {
          if (ii(r) != "object" || !r) return r;
          var t = r[Symbol.toPrimitive];
          if (t !== void 0) {
            var e = t.call(r, "string");
            if (ii(e) != "object") return e;
            throw new TypeError("@@toPrimitive must return a primitive value.");
          }
          return String(r);
        }(o);
        return ii(n) == "symbol" ? n : n + "";
      }
      function Vp(o, n, r) {
        return n = co(n), function(s, t) {
          if (t && (ii(t) === "object" || typeof t == "function")) return t;
          if (t !== void 0) throw new TypeError("Derived constructors may only return object or undefined");
          return function(e) {
            if (e === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
          }(s);
        }(o, $l() ? Reflect.construct(n, r || [], co(o).constructor) : n.apply(o, r));
      }
      function $l() {
        try {
          var o = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {
          }));
        } catch {
        }
        return ($l = function() {
          return !!o;
        })();
      }
      function co(o) {
        return co = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(n) {
          return n.__proto__ || Object.getPrototypeOf(n);
        }, co(o);
      }
      function Ns(o, n) {
        return Ns = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(r, s) {
          return r.__proto__ = s, r;
        }, Ns(o, n);
      }
      Ul.rules = { 'div[data-schemaid="root"]:after': 'position:relative;color:red;margin:10px 0;font-weight:600;display:block;width:100%;text-align:center;content:"This is an old JSON-Editor 1.x Theme and might not display elements correctly when used with the 2.x version"' };
      var Gl = function(o) {
        function n() {
          return function(t, e) {
            if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
          }(this, n), Vp(this, n, arguments);
        }
        return function(t, e) {
          if (typeof e != "function" && e !== null) throw new TypeError("Super expression must either be null or a function");
          t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && Ns(t, e);
        }(n, o), r = n, (s = [{ key: "addInputError", value: function(t, e) {
          if (t.errmsg) t.errmsg.style.display = "block";
          else {
            var i = this.closest(t, ".form-control");
            t.errmsg = document.createElement("div"), t.errmsg.setAttribute("class", "errmsg"), i.nodeName && i.appendChild(t.errmsg);
          }
          t.errmsg.innerHTML = "", t.errmsg.appendChild(document.createTextNode(e)), t.errmsg.setAttribute("role", "alert");
        } }, { key: "removeInputError", value: function(t) {
          t.style && (t.style.borderColor = ""), t.errmsg && (t.errmsg.style.display = "none");
        } }]) && Dp(r.prototype, s), Object.defineProperty(r, "prototype", { writable: !1 }), r;
        var r, s;
      }(bn);
      function oi(o) {
        return oi = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, oi(o);
      }
      function Hp(o, n) {
        for (var r = 0; r < n.length; r++) {
          var s = n[r];
          s.enumerable = s.enumerable || !1, s.configurable = !0, "value" in s && (s.writable = !0), Object.defineProperty(o, zp(s.key), s);
        }
      }
      function zp(o) {
        var n = function(r, s) {
          if (oi(r) != "object" || !r) return r;
          var t = r[Symbol.toPrimitive];
          if (t !== void 0) {
            var e = t.call(r, "string");
            if (oi(e) != "object") return e;
            throw new TypeError("@@toPrimitive must return a primitive value.");
          }
          return String(r);
        }(o);
        return oi(n) == "symbol" ? n : n + "";
      }
      function qp(o, n, r) {
        return n = fe(n), function(s, t) {
          if (t && (oi(t) === "object" || typeof t == "function")) return t;
          if (t !== void 0) throw new TypeError("Derived constructors may only return object or undefined");
          return function(e) {
            if (e === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
          }(s);
        }(o, Jl() ? Reflect.construct(n, r, fe(o).constructor) : n.apply(o, r));
      }
      function Jl() {
        try {
          var o = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {
          }));
        } catch {
        }
        return (Jl = function() {
          return !!o;
        })();
      }
      function ve() {
        return ve = typeof Reflect < "u" && Reflect.get ? Reflect.get.bind() : function(o, n, r) {
          var s = function(e, i) {
            for (; !Object.prototype.hasOwnProperty.call(e, i) && (e = fe(e)) !== null; ) ;
            return e;
          }(o, n);
          if (s) {
            var t = Object.getOwnPropertyDescriptor(s, n);
            return t.get ? t.get.call(arguments.length < 3 ? o : r) : t.value;
          }
        }, ve.apply(this, arguments);
      }
      function fe(o) {
        return fe = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(n) {
          return n.__proto__ || Object.getPrototypeOf(n);
        }, fe(o);
      }
      function Fs(o, n) {
        return Fs = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(r, s) {
          return r.__proto__ = s, r;
        }, Fs(o, n);
      }
      Gl.rules = { ".je-upload-preview img": "float:left;margin:0%200.5rem%200.5rem%200;max-width:100%25;max-height:5rem", ".je-dropzone": "position:relative;margin:0.5rem%200;border:2px%20dashed%20black;width:100%25;height:60px;background:teal;transition:all%200.5s", ".je-dropzone:before": "position:absolute;content:attr(data-text);color:rgba(0%2C%200%2C%200%2C%200.6);left:50%25;top:50%25;transform:translate(-50%25%2C%20-50%25)", ".je-dropzone.valid-dropzone": "background:green", ".je-dropzone.invalid-dropzone": "background:red" };
      var Up = { disable_theme_rules: !1, label_bold: !0, align_bottom: !1, object_indent: !1, object_border: !1, table_border: !1, table_zebrastyle: !1, input_size: "normal" }, Wl = function(o) {
        function n(t) {
          return function(e, i) {
            if (!(e instanceof i)) throw new TypeError("Cannot call a class as a function");
          }(this, n), qp(this, n, [t, Up]);
        }
        return function(t, e) {
          if (typeof e != "function" && e !== null) throw new TypeError("Super expression must either be null or a function");
          t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && Fs(t, e);
        }(n, o), r = n, (s = [{ key: "getOptInSwitch", value: function(t) {
          var e = document.createElement("span");
          e.classList.add("form-group");
          var i = document.createElement("label");
          i.classList.add("form-switch", "d-inline-block");
          var c = document.createElement("input");
          c.setAttribute("type", "checkbox"), c.setAttribute("id", t + "-opt-in"), c.classList.add("json-editor-opt-in");
          var h = document.createElement("i");
          h.classList.add("form-icon");
          var b = document.createElement("span");
          return b.classList.add("sr-only"), b.textContent = t + "-opt-in", i.appendChild(b), i.appendChild(c), i.appendChild(h), e.appendChild(i), { label: i, checkbox: c, container: e };
        } }, { key: "setGridColumnSize", value: function(t, e, i) {
          t.classList.add("col-".concat(e)), i && t.classList.add("col-mx-auto");
        } }, { key: "getGridContainer", value: function() {
          var t = document.createElement("div");
          return t.classList.add("container"), this.options.object_indent || t.classList.add("je-noindent"), t;
        } }, { key: "getGridRow", value: function() {
          var t = document.createElement("div");
          return t.classList.add("columns"), t;
        } }, { key: "getGridColumn", value: function() {
          var t = document.createElement("div");
          return t.classList.add("column"), this.options.align_bottom && t.classList.add("je-align-bottom"), t;
        } }, { key: "getIndentedPanel", value: function() {
          var t = document.createElement("div");
          return t.classList.add("je-panel"), this.options.object_border && t.classList.add("je-border"), t;
        } }, { key: "getTopIndentedPanel", value: function() {
          var t = document.createElement("div");
          return t.classList.add("je-panel-top"), this.options.object_border && t.classList.add("je-border"), t;
        } }, { key: "getHeaderButtonHolder", value: function() {
          return this.getButtonHolder();
        } }, { key: "getButtonHolder", value: function() {
          var t = ve(fe(n.prototype), "getButtonHolder", this).call(this);
          return t.classList.add("btn-group"), t;
        } }, { key: "getFormButtonHolder", value: function(t) {
          var e = ve(fe(n.prototype), "getFormButtonHolder", this).call(this);
          return e.classList.remove("btn-group"), e.classList.add("d-block"), t === "center" ? e.classList.add("text-center") : t === "right" ? e.classList.add("text-right") : e.classList.add("text-left"), e;
        } }, { key: "getFormButton", value: function(t, e, i) {
          var c = ve(fe(n.prototype), "getFormButton", this).call(this, t, e, i);
          return c.classList.add("btn", "btn-primary", "mx-2", "my-1"), this.options.input_size !== "small" && c.classList.remove("btn-sm"), this.options.input_size === "large" && c.classList.add("btn-lg"), c;
        } }, { key: "getButton", value: function(t, e, i) {
          var c = ve(fe(n.prototype), "getButton", this).call(this, t, e, i);
          return c.classList.add("btn", "btn-sm", "btn-primary", "mr-2", "my-1"), c;
        } }, { key: "getHeader", value: function(t, e) {
          var i = document.createElement("span");
          return typeof t == "string" ? i.textContent = t : i.appendChild(t), i.style.display = "inline-block", i;
        } }, { key: "getFormInputDescription", value: function(t) {
          var e = ve(fe(n.prototype), "getFormInputDescription", this).call(this, t);
          return e.classList.add("je-desc", "hide-sm"), e;
        } }, { key: "getFormInputLabel", value: function(t, e) {
          var i = ve(fe(n.prototype), "getFormInputLabel", this).call(this, t, e);
          return this.options.label_bold && i.classList.add("je-label"), i;
        } }, { key: "getCheckbox", value: function() {
          return this.getFormInputField("checkbox");
        } }, { key: "getCheckboxLabel", value: function(t, e) {
          var i = ve(fe(n.prototype), "getCheckboxLabel", this).call(this, t, e), c = document.createElement("i");
          return c.classList.add("form-icon"), i.classList.add("form-checkbox", "pr-0"), i.insertBefore(c, i.firstChild), i;
        } }, { key: "getFormCheckboxControl", value: function(t, e, i) {
          return t.insertBefore(e, t.firstChild), i && t.classList.add("form-inline"), t;
        } }, { key: "getMultiCheckboxHolder", value: function(t, e, i, c) {
          return ve(fe(n.prototype), "getMultiCheckboxHolder", this).call(this, t, e, i, c);
        } }, { key: "getFormRadio", value: function(t) {
          var e = this.getFormInputField("radio");
          for (var i in t) e.setAttribute(i, t[i]);
          return e;
        } }, { key: "getFormRadioLabel", value: function(t, e) {
          var i = ve(fe(n.prototype), "getFormRadioLabel", this).call(this, t, e), c = document.createElement("i");
          return c.classList.add("form-icon"), i.classList.add("form-radio"), i.insertBefore(c, i.firstChild), i;
        } }, { key: "getFormRadioControl", value: function(t, e, i) {
          return t.insertBefore(e, t.firstChild), i && t.classList.add("form-inline"), t;
        } }, { key: "getFormInputField", value: function(t) {
          var e = ve(fe(n.prototype), "getFormInputField", this).call(this, t);
          return ["checkbox", "radio"].includes(t) || e.classList.add("form-input"), e;
        } }, { key: "getRangeInput", value: function(t, e, i, c, h) {
          var b = ve(fe(n.prototype), "getRangeInput", this).call(this, t, e, i, c, h);
          return b.classList.add("slider"), b.classList.remove("form-input"), b.setAttribute("oninput", 'this.setAttribute("value", this.value)'), b;
        } }, { key: "getRangeControl", value: function(t, e) {
          var i = ve(fe(n.prototype), "getRangeControl", this).call(this, t, e);
          return i.classList.add("text-center"), i;
        } }, { key: "getSelectInput", value: function(t, e) {
          var i = ve(fe(n.prototype), "getSelectInput", this).call(this, t);
          return i.classList.add("form-select"), i;
        } }, { key: "getTextareaInput", value: function() {
          var t = document.createElement("textarea");
          return t.classList.add("form-input"), t;
        } }, { key: "getFormControl", value: function(t, e, i, c, h) {
          var b = document.createElement("div");
          return b.classList.add("form-group"), !t || e.type !== "checkbox" && e.type !== "radio" ? (t && (t.classList.add("form-label"), b.appendChild(t), c && t.appendChild(c)), b.appendChild(e)) : (b.classList.add(e.type), c && t.appendChild(c), t.insertBefore(e, t.firstChild), b.appendChild(t)), this.options.input_size === "small" ? e.classList.add("input-sm", "select-sm") : this.options.input_size === "large" && e.classList.add("input-lg", "select-lg"), e.type !== "checkbox" && b.appendChild(e), i && b.appendChild(i), e.tagName.toLowerCase() !== "div" && e && t && h && (t.setAttribute("for", h), e.setAttribute("id", h)), e.tagName.toLowerCase() !== "div" && e && i && (i.setAttribute("id", h + "-description"), e.setAttribute("aria-describedby", h + "-description")), b;
        } }, { key: "getInputGroup", value: function(t, e) {
          if (t) {
            var i = document.createElement("div");
            i.classList.add("input-group"), i.appendChild(t);
            for (var c = 0; c < e.length; c++) e[c].classList.add("input-group-btn"), e[c].classList.remove("btn-sm", "mr-2", "my-1"), i.appendChild(e[c]);
            return i;
          }
        } }, { key: "getInfoButton", value: function(t) {
          var e = document.createElement("div");
          e.classList.add("popover", "popover-left", "float-right");
          var i = document.createElement("button");
          i.classList.add("btn", "btn-secondary", "btn-info", "btn-action", "s-circle"), i.setAttribute("tabindex", "-1"), e.appendChild(i);
          var c = document.createTextNode("I");
          i.appendChild(c);
          var h = document.createElement("div");
          h.classList.add("popover-container"), e.appendChild(h);
          var b = document.createElement("div");
          b.classList.add("card"), h.appendChild(b);
          var k = document.createElement("div");
          return k.classList.add("card-body"), k.innerHTML = t, b.appendChild(k), e;
        } }, { key: "getTable", value: function() {
          var t = ve(fe(n.prototype), "getTable", this).call(this);
          return t.classList.add("table", "table-scroll"), this.options.table_border && t.classList.add("je-table-border"), this.options.table_zebrastyle && t.classList.add("table-striped"), t;
        } }, { key: "getProgressBar", value: function() {
          var t = ve(fe(n.prototype), "getProgressBar", this).call(this);
          return t.classList.add("progress"), t;
        } }, { key: "getTabHolder", value: function(t) {
          var e = t === void 0 ? "" : t, i = document.createElement("div");
          return i.classList.add("columns"), i.innerHTML = '<div class="column col-2"></div><div class="column col-10 content" id="'.concat(e, '"></div>'), i;
        } }, { key: "getTopTabHolder", value: function(t) {
          var e = t === void 0 ? "" : t, i = document.createElement("div");
          return i.innerHTML = '<ul class="tab"></ul><div class="content" id="'.concat(e, '"></div>'), i;
        } }, { key: "getTab", value: function(t, e) {
          var i = document.createElement("a");
          return i.classList.add("btn", "btn-secondary", "btn-block"), i.setAttribute("href", "#".concat(e)), i.appendChild(t), i;
        } }, { key: "getTopTab", value: function(t, e) {
          var i = document.createElement("li");
          i.id = e, i.classList.add("tab-item");
          var c = document.createElement("a");
          return c.setAttribute("href", "#".concat(e)), c.appendChild(t), i.appendChild(c), i;
        } }, { key: "markTabActive", value: function(t) {
          t.tab.classList.add("active"), t.rowPane !== void 0 ? t.rowPane.style.display = "" : t.container.style.display = "";
        } }, { key: "markTabInactive", value: function(t) {
          t.tab.classList.remove("active"), t.rowPane !== void 0 ? t.rowPane.style.display = "none" : t.container.style.display = "none";
        } }, { key: "afterInputReady", value: function(t) {
          if (t.localName === "select") {
            if (t.classList.contains("selectized")) {
              var e = t.nextSibling;
              e && (e.classList.remove("form-select"), Array.from(e.querySelectorAll(".form-select")).forEach(function(c) {
                c.classList.remove("form-select");
              }));
            } else if (t.classList.contains("select2-hidden-accessible")) {
              var i = t.nextSibling;
              i && i.querySelector(".select2-selection--single") && i.classList.add("form-select");
            }
          }
          t.controlgroup || (t.controlgroup = this.closest(t, ".form-group"), this.closest(t, ".compact") && (t.controlgroup.style.marginBottom = 0));
        } }, { key: "addInputError", value: function(t, e) {
          t.controlgroup && (t.controlgroup.classList.add("has-error"), t.errmsg || (t.errmsg = document.createElement("p"), t.errmsg.classList.add("form-input-hint"), t.controlgroup.appendChild(t.errmsg)), t.errmsg.classList.remove("d-hide"), t.errmsg.textContent = e, t.errmsg.setAttribute("role", "alert"));
        } }, { key: "removeInputError", value: function(t) {
          t.errmsg && (t.errmsg.classList.add("d-hide"), t.controlgroup.classList.remove("has-error"));
        } }]) && Hp(r.prototype, s), Object.defineProperty(r, "prototype", { writable: !1 }), r;
        var r, s;
      }(bn);
      function si(o) {
        return si = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, si(o);
      }
      function $p(o, n) {
        for (var r = 0; r < n.length; r++) {
          var s = n[r];
          s.enumerable = s.enumerable || !1, s.configurable = !0, "value" in s && (s.writable = !0), Object.defineProperty(o, Gp(s.key), s);
        }
      }
      function Gp(o) {
        var n = function(r, s) {
          if (si(r) != "object" || !r) return r;
          var t = r[Symbol.toPrimitive];
          if (t !== void 0) {
            var e = t.call(r, "string");
            if (si(e) != "object") return e;
            throw new TypeError("@@toPrimitive must return a primitive value.");
          }
          return String(r);
        }(o);
        return si(n) == "symbol" ? n : n + "";
      }
      function Jp(o, n, r) {
        return n = ye(n), function(s, t) {
          if (t && (si(t) === "object" || typeof t == "function")) return t;
          if (t !== void 0) throw new TypeError("Derived constructors may only return object or undefined");
          return function(e) {
            if (e === void 0) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
            return e;
          }(s);
        }(o, Kl() ? Reflect.construct(n, r, ye(o).constructor) : n.apply(o, r));
      }
      function Kl() {
        try {
          var o = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function() {
          }));
        } catch {
        }
        return (Kl = function() {
          return !!o;
        })();
      }
      function ge() {
        return ge = typeof Reflect < "u" && Reflect.get ? Reflect.get.bind() : function(o, n, r) {
          var s = function(e, i) {
            for (; !Object.prototype.hasOwnProperty.call(e, i) && (e = ye(e)) !== null; ) ;
            return e;
          }(o, n);
          if (s) {
            var t = Object.getOwnPropertyDescriptor(s, n);
            return t.get ? t.get.call(arguments.length < 3 ? o : r) : t.value;
          }
        }, ge.apply(this, arguments);
      }
      function ye(o) {
        return ye = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function(n) {
          return n.__proto__ || Object.getPrototypeOf(n);
        }, ye(o);
      }
      function Ds(o, n) {
        return Ds = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function(r, s) {
          return r.__proto__ = s, r;
        }, Ds(o, n);
      }
      Wl.rules = { "*": "--primary-color:%235755d9;--gray-color:%23bcc3ce;--light-color:%23fff", ".slider:focus": "box-shadow:none", "h4 > label + .btn-group": "margin-left:1rem", ".text-right > button": "margin-right:0%20!important", ".text-left > button": "margin-left:0%20!important", ".property-selector": "font-size:0.7rem;font-weight:normal;max-height:260px%20!important;width:395px%20!important", ".property-selector .form-checkbox": "margin:0", textarea: "width:100%25;min-height:2rem;resize:vertical", table: "border-collapse:collapse", ".table td": "padding:0.4rem%200.4rem", ".mr-5": "margin-right:1rem%20!important", "div[data-schematype]:not([data-schematype='object'])": "transition:0.5s", "div[data-schematype]:not([data-schematype='object']):hover": "background-color:%23eee", ".je-table-border td": "border:0.05rem%20solid%20%23dadee4%20!important", ".btn-info": "font-size:0.5rem;font-weight:bold;height:0.8rem;padding:0.15rem%200;line-height:0.8;margin:0.3rem%200%200.3rem%200.1rem", ".je-label + select": "min-width:5rem", ".je-label": "font-weight:600", ".btn-action.btn-info": "width:0.8rem", ".je-border": "border:0.05rem%20solid%20%23dadee4", ".je-panel": "padding:0.2rem;margin:0.2rem;background-color:rgba(218%2C%20222%2C%20228%2C%200.1)", ".je-panel-top": "padding:0.2rem;margin:0.2rem;background-color:rgba(218%2C%20222%2C%20228%2C%200.1)", ".required:after": "content:%22%20*%22;color:red;font:inherit", ".je-align-bottom": "margin-top:auto", ".je-desc": "font-size:smaller;margin:0.2rem%200", ".je-upload-preview img": "float:left;margin:0%200.5rem%200.5rem%200;max-width:100%25;max-height:5rem;border:3px%20solid%20white;box-shadow:0px%200px%208px%20rgba(0%2C%200%2C%200%2C%200.3);box-sizing:border-box", ".je-dropzone": "position:relative;margin:0.5rem%200;border:2px%20dashed%20black;width:100%25;height:60px;background:teal;transition:all%200.5s", ".je-dropzone:before": "position:absolute;content:attr(data-text);color:rgba(0%2C%200%2C%200%2C%200.6);left:50%25;top:50%25;transform:translate(-50%25%2C%20-50%25)", ".je-dropzone.valid-dropzone": "background:green", ".je-dropzone.invalid-dropzone": "background:red", ".columns .container.je-noindent": "padding-left:0;padding-right:0", ".selectize-control.multi .item": "background:var(--primary-color)%20!important", ".select2-container--default   .select2-selection--single   .select2-selection__arrow": "display:none", ".select2-container--default .select2-selection--single": "border:none", ".select2-container .select2-selection--single .select2-selection__rendered": "padding:0", ".select2-container .select2-search--inline .select2-search__field": "margin-top:0", ".select2-container--default.select2-container--focus   .select2-selection--multiple": "border:0.05rem%20solid%20var(--gray-color)", ".select2-container--default   .select2-selection--multiple   .select2-selection__choice": "margin:0.4rem%200.2rem%200.2rem%200;padding:2px%205px;background-color:var(--primary-color);color:var(--light-color)", ".select2-container--default .select2-search--inline .select2-search__field": "line-height:normal", ".choices": "margin-bottom:auto", ".choices__list--multiple .choices__item": "border:none;background-color:var(--primary-color);color:var(--light-color)", ".choices[data-type*='select-multiple'] .choices__button": "border-left:0.05rem%20solid%20%232826a6", ".choices__inner": "font-size:inherit;min-height:20px;padding:4px%207.5px%204px%203.75px", ".choices[data-type*='select-one'] .choices__inner": "padding-bottom:4px", ".choices__list--dropdown .choices__item": "font-size:inherit" };
      var Wp = { disable_theme_rules: !1, label_bold: !1, object_panel_default: !0, object_indent: !0, object_border: !1, table_border: !1, table_hdiv: !1, table_zebrastyle: !1, input_size: "small", enable_compact: !1 }, Yl = function(o) {
        function n(t) {
          return function(e, i) {
            if (!(e instanceof i)) throw new TypeError("Cannot call a class as a function");
          }(this, n), Jp(this, n, [t, Wp]);
        }
        return function(t, e) {
          if (typeof e != "function" && e !== null) throw new TypeError("Super expression must either be null or a function");
          t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && Ds(t, e);
        }(n, o), r = n, (s = [{ key: "getOptInSwitch", value: function(t) {
          var e = this.getHiddenLabel(t + " opt-in");
          e.setAttribute("for", t + "-opt-in");
          var i = document.createElement("label");
          i.classList.add("switch");
          var c = document.createElement("input");
          c.setAttribute("type", "checkbox"), c.setAttribute("id", t + "-opt-in"), c.classList.add("json-editor-opt-in");
          var h = document.createElement("span");
          h.classList.add("switch-slider", "round");
          var b = document.createElement("span");
          return b.classList.add("sr-only"), b.textContent = t + "-opt-in", i.appendChild(b), i.appendChild(c), i.appendChild(h), { label: e, checkbox: c, container: i };
        } }, { key: "getGridContainer", value: function() {
          var t = document.createElement("div");
          return t.classList.add("flex", "flex-col", "w-full"), this.options.object_indent || t.classList.add("je-noindent"), t;
        } }, { key: "getGridRow", value: function() {
          var t = document.createElement("div");
          return t.classList.add("flex", "flex-wrap", "w-full"), t;
        } }, { key: "getGridColumn", value: function() {
          var t = document.createElement("div");
          return t.classList.add("flex", "flex-col"), t;
        } }, { key: "setGridColumnSize", value: function(t, e, i) {
          e > 0 && e < 12 ? t.classList.add("w-".concat(e, "/12"), "px-1") : t.classList.add("w-full", "px-1"), i && (t.style.marginLeft = "".concat(100 / 12 * i, "%"));
        } }, { key: "getIndentedPanel", value: function() {
          var t = document.createElement("div");
          return this.options.object_panel_default ? t.classList.add("w-full", "p-1") : t.classList.add("relative", "flex", "flex-col", "rounded", "break-words", "border", "bg-white", "border-0", "border-blue-400", "p-1", "shadow-md"), this.options.object_border && t.classList.add("je-border"), t;
        } }, { key: "getTopIndentedPanel", value: function() {
          var t = document.createElement("div");
          return this.options.object_panel_default ? t.classList.add("w-full", "m-2") : t.classList.add("relative", "flex", "flex-col", "rounded", "break-words", "border", "bg-white", "border-0", "border-blue-400", "p-1", "shadow-md"), this.options.object_border && t.classList.add("je-border"), t;
        } }, { key: "getTitle", value: function() {
          return this.translateProperty(this.schema.title);
        } }, { key: "getSelectInput", value: function(t, e) {
          var i = ge(ye(n.prototype), "getSelectInput", this).call(this, t);
          return e ? i.classList.add("form-multiselect", "block", "py-0", "h-auto", "w-full", "px-1", "text-sm", "text-black", "leading-normal", "bg-white", "border", "border-grey", "rounded") : i.classList.add("form-select", "block", "py-0", "h-6", "w-full", "px-1", "text-sm", "text-black", "leading-normal", "bg-white", "border", "border-grey", "rounded"), this.options.enable_compact && i.classList.add("compact"), i;
        } }, { key: "afterInputReady", value: function(t) {
          t.controlgroup || (t.controlgroup = this.closest(t, ".form-group"), this.closest(t, ".compact") && (t.controlgroup.style.marginBottom = 0));
        } }, { key: "getTextareaInput", value: function() {
          var t = ge(ye(n.prototype), "getTextareaInput", this).call(this);
          return t.classList.add("block", "w-full", "px-1", "text-sm", "leading-normal", "bg-white", "text-black", "border", "border-grey", "rounded"), this.options.enable_compact && t.classList.add("compact"), t.style.height = 0, t;
        } }, { key: "getRangeInput", value: function(t, e, i) {
          var c = this.getFormInputField("range");
          return c.classList.add("slider"), this.options.enable_compact && c.classList.add("compact"), c.setAttribute("oninput", 'this.setAttribute("value", this.value)'), c.setAttribute("min", t), c.setAttribute("max", e), c.setAttribute("step", i), c;
        } }, { key: "getRangeControl", value: function(t, e) {
          var i = ge(ye(n.prototype), "getRangeControl", this).call(this, t, e);
          return i.classList.add("text-center", "text-black"), i;
        } }, { key: "getCheckbox", value: function() {
          var t = this.getFormInputField("checkbox");
          return t.classList.add("form-checkbox", "text-red-600"), t;
        } }, { key: "getCheckboxLabel", value: function(t, e) {
          var i = ge(ye(n.prototype), "getCheckboxLabel", this).call(this, t, e);
          return i.classList.add("inline-flex", "items-center"), i;
        } }, { key: "getFormCheckboxControl", value: function(t, e, i) {
          return t.insertBefore(e, t.firstChild), i && t.classList.add("inline-flex flex-row"), t;
        } }, { key: "getMultiCheckboxHolder", value: function(t, e, i, c) {
          var h = ge(ye(n.prototype), "getMultiCheckboxHolder", this).call(this, t, e, i, c);
          return h.classList.add("inline-flex", "flex-col"), h;
        } }, { key: "getFormRadio", value: function(t) {
          var e = this.getFormInputField("radio");
          for (var i in e.classList.add("form-radio", "text-red-600"), t) e.setAttribute(i, t[i]);
          return e;
        } }, { key: "getFormRadioLabel", value: function(t, e) {
          var i = ge(ye(n.prototype), "getFormRadioLabel", this).call(this, t, e);
          return i.classList.add("inline-flex", "items-center", "mr-2"), i;
        } }, { key: "getFormRadioControl", value: function(t, e, i) {
          return t.insertBefore(e, t.firstChild), i && t.classList.add("form-radio"), t;
        } }, { key: "getRadioHolder", value: function(t, e, i, c, h) {
          var b = ge(ye(n.prototype), "getRadioHolder", this).call(this, e, i, c, h);
          return t.options.layout === "h" ? b.classList.add("inline-flex", "flex-row") : b.classList.add("inline-flex", "flex-col"), b;
        } }, { key: "getFormInputLabel", value: function(t, e) {
          var i = ge(ye(n.prototype), "getFormInputLabel", this).call(this, t, e);
          return this.options.label_bold ? i.classList.add("font-bold") : i.classList.add("required"), i;
        } }, { key: "getFormInputField", value: function(t) {
          var e = ge(ye(n.prototype), "getFormInputField", this).call(this, t);
          return ["checkbox", "radio"].includes(t) || e.classList.add("block", "w-full", "px-1", "text-black", "text-sm", "leading-normal", "bg-white", "border", "border-grey", "rounded"), this.options.enable_compact && e.classList.add("compact"), e;
        } }, { key: "getFormInputDescription", value: function(t) {
          var e = document.createElement("p");
          return e.classList.add("block", "mt-1", "text-xs"), window.DOMPurify ? e.innerHTML = window.DOMPurify.sanitize(t) : e.textContent = this.cleanText(t), e;
        } }, { key: "getFormControl", value: function(t, e, i, c) {
          var h = document.createElement("div");
          return h.classList.add("form-group", "mb-1", "w-full"), t && (t.classList.add("text-xs"), e.type === "checkbox" && (e.classList.add("form-checkbox", "text-xs", "text-red-600", "mr-1"), t.classList.add("items-center", "flex"), t = this.getFormCheckboxControl(t, e, !1, c)), e.type === "radio" && (e.classList.add("form-radio", "text-red-600", "mr-1"), t.classList.add("items-center", "flex"), t = this.getFormRadioControl(t, e, !1, c)), h.appendChild(t), !["checkbox", "radio"].includes(e.type) && c && h.appendChild(c)), ["checkbox", "radio"].includes(e.type) || (this.options.input_size === "small" ? e.classList.add("text-xs") : this.options.input_size === "normal" ? e.classList.add("text-base") : this.options.input_size === "large" && e.classList.add("text-xl"), h.appendChild(e)), i && h.appendChild(i), h;
        } }, { key: "getHeaderButtonHolder", value: function() {
          var t = this.getButtonHolder();
          return t.classList.add("text-sm"), t;
        } }, { key: "getButtonHolder", value: function() {
          var t = document.createElement("div");
          return t.classList.add("flex", "relative", "inline-flex", "align-middle"), t;
        } }, { key: "getButton", value: function(t, e, i) {
          var c = ge(ye(n.prototype), "getButton", this).call(this, t, e, i);
          return c.classList.add("inline-block", "align-middle", "text-center", "text-sm", "bg-blue-700", "text-white", "py-1", "pr-1", "m-2", "shadow", "select-none", "whitespace-no-wrap", "rounded"), c;
        } }, { key: "getInfoButton", value: function(t) {
          var e = document.createElement("a");
          e.classList.add("tooltips", "float-right"), e.innerHTML = "ⓘ";
          var i = document.createElement("span");
          return i.innerHTML = t, e.appendChild(i), e;
        } }, { key: "getTable", value: function() {
          var t = ge(ye(n.prototype), "getTable", this).call(this);
          return this.options.table_border ? t.classList.add("je-table-border") : t.classList.add("table", "border", "p-0"), t;
        } }, { key: "getTableRow", value: function() {
          var t = ge(ye(n.prototype), "getTableRow", this).call(this);
          return this.options.table_border && t.classList.add("je-table-border"), this.options.table_zebrastyle && t.classList.add("je-table-zebra"), t;
        } }, { key: "getTableHeaderCell", value: function(t) {
          var e = ge(ye(n.prototype), "getTableHeaderCell", this).call(this, t);
          return this.options.table_border ? e.classList.add("je-table-border") : this.options.table_hdiv ? e.classList.add("je-table-hdiv") : e.classList.add("text-xs", "border", "p-0", "m-0"), e;
        } }, { key: "getTableCell", value: function() {
          var t = ge(ye(n.prototype), "getTableCell", this).call(this);
          return this.options.table_border ? t.classList.add("je-table-border") : this.options.table_hdiv ? t.classList.add("je-table-hdiv") : t.classList.add("border-0", "p-0", "m-0"), t;
        } }, { key: "addInputError", value: function(t, e) {
          t.controlgroup && (t.controlgroup.classList.add("has-error"), t.controlgroup.classList.add("text-red-600"), t.errmsg ? t.errmsg.style.display = "" : (t.errmsg = document.createElement("p"), t.errmsg.classList.add("block", "mt-1", "text-xs", "text-red"), t.controlgroup.appendChild(t.errmsg)), t.errmsg.textContent = e);
        } }, { key: "removeInputError", value: function(t) {
          t.errmsg && (t.errmsg.style.display = "none", t.controlgroup.classList.remove("text-red-600"), t.controlgroup.classList.remove("has-error"));
        } }, { key: "getTabHolder", value: function(t) {
          var e = document.createElement("div"), i = t === void 0 ? "" : t;
          return e.innerHTML = "<div class='w-2/12' id='".concat(i, "'><ul class='list-reset pl-0 mb-0'></ul></div><div class='w-10/12' id='").concat(i, "'></div>"), e.classList.add("flex"), e;
        } }, { key: "addTab", value: function(t, e) {
          t.children[0].children[0].appendChild(e);
        } }, { key: "getTopTabHolder", value: function(t) {
          var e = t === void 0 ? "" : t, i = document.createElement("div");
          return i.innerHTML = "<ul class='nav-tabs flex list-reset pl-0 mb-0 border-b border-grey-light' id='".concat(e, "'></ul><div class='p-6 block' id='").concat(e, "'></div>"), i;
        } }, { key: "getTab", value: function(t, e) {
          var i = document.createElement("li");
          i.classList.add("nav-item", "flex-col", "text-center", "text-white", "bg-blue-500", "shadow-md", "border", "p-2", "mb-2", "mr-2", "hover:bg-blue-400", "rounded");
          var c = document.createElement("a");
          return c.classList.add("nav-link", "text-center"), c.setAttribute("href", "#".concat(e)), c.setAttribute("data-toggle", "tab"), c.appendChild(t), i.appendChild(c), i;
        } }, { key: "getTopTab", value: function(t, e) {
          var i = document.createElement("li");
          i.classList.add("nav-item", "flex", "border-l", "border-t", "border-r");
          var c = document.createElement("a");
          return c.classList.add("nav-link", "-mb-px", "flex-row", "text-center", "bg-white", "p-2", "hover:bg-blue-400", "rounded-t"), c.setAttribute("href", "#".concat(e)), c.setAttribute("data-toggle", "tab"), c.appendChild(t), i.appendChild(c), i;
        } }, { key: "getTabContent", value: function() {
          var t = document.createElement("div");
          return t.setAttribute("role", "tabpanel"), t;
        } }, { key: "getTopTabContent", value: function() {
          var t = document.createElement("div");
          return t.setAttribute("role", "tabpanel"), t;
        } }, { key: "markTabActive", value: function(t) {
          t.tab.firstChild.classList.add("block"), t.tab.firstChild.classList.contains("border-b") === !0 ? (t.tab.firstChild.classList.add("border-b-0"), t.tab.firstChild.classList.remove("border-b")) : t.tab.firstChild.classList.add("border-b-0"), t.container.classList.contains("hidden") === !0 && t.container.classList.remove("hidden"), t.container.classList.add("block");
        } }, { key: "markTabInactive", value: function(t) {
          t.tab.firstChild.classList.contains("border-b-0") === !0 ? (t.tab.firstChild.classList.add("border-b"), t.tab.firstChild.classList.remove("border-b-0")) : t.tab.firstChild.classList.add("border-b"), t.container.classList.contains("block") === !0 && (t.container.classList.remove("block"), t.container.classList.add("hidden"));
        } }, { key: "getProgressBar", value: function() {
          var t = document.createElement("div");
          t.classList.add("progress");
          var e = document.createElement("div");
          return e.classList.add("bg-blue", "leading-none", "py-1", "text-xs", "text-center", "text-white"), e.setAttribute("role", "progressbar"), e.setAttribute("aria-valuenow", 0), e.setAttribute("aria-valuemin", 0), e.setAttribute("aria-valuenax", 100), e.innerHTML = "".concat(0, "%"), t.appendChild(e), t;
        } }, { key: "updateProgressBar", value: function(t, e) {
          if (t) {
            var i = t.firstChild, c = "".concat(e, "%");
            i.setAttribute("aria-valuenow", e), i.style.width = c, i.innerHTML = c;
          }
        } }, { key: "updateProgressBarUnknown", value: function(t) {
          if (t) {
            var e = t.firstChild;
            t.classList.add("progress", "bg-blue", "leading-none", "py-1", "text-xs", "text-center", "text-white", "block"), e.removeAttribute("aria-valuenow"), e.classList.add("w-full"), e.innerHTML = "";
          }
        } }, { key: "getInputGroup", value: function(t, e) {
          if (t) {
            var i = document.createElement("div");
            i.classList.add("relative", "items-stretch", "w-full"), i.appendChild(t);
            var c = document.createElement("div");
            c.classList.add("-mr-1"), i.appendChild(c);
            for (var h = 0; h < e.length; h++) c.appendChild(e[h]);
            return i;
          }
        } }]) && $p(r.prototype, s), Object.defineProperty(r, "prototype", { writable: !1 }), r;
        var r, s;
      }(bn);
      Yl.rules = { ".slider": "-webkit-appearance:none;-moz-appearance:none;appearance:none;background:transparent;display:block;border:none;height:1.2rem;width:100%25", ".slider:focus": "box-shadow:0%200%200%200%20rgba(87%2C%2085%2C%20217%2C%200.2);outline:none", ".slider.tooltip:not([data-tooltip])::after": "content:attr(value)", ".slider::-webkit-slider-thumb": "-webkit-appearance:none;background:%23f17405;border-radius:100%25;height:0.6rem;margin-top:-0.25rem;transition:transform%200.2s;width:0.6rem", ".slider:active::-webkit-slider-thumb": "transform:scale(1.25);outline:none", ".slider::-webkit-slider-runnable-track": "background:%23b2b4b6;border-radius:0.1rem;height:0.1rem;width:100%25", "a.tooltips": "position:relative;display:inline", "a.tooltips span": "position:absolute;white-space:nowrap;width:auto;padding-left:1rem;padding-right:1rem;color:%23ffffff;background:rgba(56%2C%2056%2C%2056%2C%200.85);height:1.5rem;line-height:1.5rem;text-align:center;visibility:hidden;border-radius:3px", "a.tooltips span:after": "content:%22%22;position:absolute;top:50%25;left:100%25;margin-top:-5px;width:0;height:0;border-left:5px%20solid%20rgba(56%2C%2056%2C%2056%2C%200.85);border-top:5px%20solid%20transparent;border-bottom:5px%20solid%20transparent", "a:hover.tooltips span": "visibility:visible;opacity:0.9;font-size:0.8rem;right:100%25;top:50%25;margin-top:-12px;margin-right:10px;z-index:999", ".json-editor-btntype-properties + div": "font-size:0.8rem;font-weight:normal", textarea: "width:100%25;min-height:2rem;resize:vertical", table: "width:100%25;border-collapse:collapse", ".table td": "padding:0rem%200rem", "div[data-schematype]:not([data-schematype='object'])": "transition:0.5s", "div[data-schematype]:not([data-schematype='object']):hover": "background-color:%23e6f4fe", "div[data-schemaid='root']": "position:relative;width:inherit;display:inherit;overflow-x:hidden;z-index:10", "select[multiple]": "height:auto", "select[multiple].from-select": "height:auto", ".je-table-zebra:nth-child(even)": "background-color:%23f2f2f2", ".je-table-border": "border:0.5px%20solid%20black", ".je-table-hdiv": "border-bottom:1px%20solid%20black", ".je-border": "border:0.05rem%20solid%20%233182ce", ".je-panel": "width:inherit;padding:0.2rem;margin:0.2rem;background-color:rgba(218%2C%20222%2C%20228%2C%200.1)", ".je-panel-top": "width:100%25;padding:0.2rem;margin:0.2rem;background-color:rgba(218%2C%20222%2C%20228%2C%200.1)", ".required:after": "content:%22%20*%22;color:red;font:inherit;font-weight:bold", ".je-desc": "font-size:smaller;margin:0.2rem%200", ".container-xl.je-noindent": "padding-left:0;padding-right:0", ".json-editor-btntype-add": "color:white;margin:0.3rem;padding:0.3rem%200.8rem;background-color:%234299e1;box-shadow:3px%203px%205px%201px%20rgba(4%2C%204%2C%204%2C%200.2);-webkit-box-shadow:3px%203px%205px%201px%20rgba(4%2C%204%2C%204%2C%200.2);-moz-box-shadow:3px%203px%205px%201px%20rgba(4%2C%204%2C%204%2C%200.2)", ".json-editor-btntype-deletelast": "color:white;margin:0.3rem;padding:0.3rem%200.8rem;background-color:%23e53e3e;box-shadow:3px%203px%205px%201px%20rgba(4%2C%204%2C%204%2C%200.2);-webkit-box-shadow:3px%203px%205px%201px%20rgba(4%2C%204%2C%204%2C%200.2);-moz-box-shadow:3px%203px%205px%201px%20rgba(4%2C%204%2C%204%2C%200.2)", ".json-editor-btntype-deleteall": "color:white;margin:0.3rem;padding:0.3rem%200.8rem;background-color:%23000000;box-shadow:3px%203px%205px%201px%20rgba(4%2C%204%2C%204%2C%200.2);-webkit-box-shadow:3px%203px%205px%201px%20rgba(4%2C%204%2C%204%2C%200.2);-moz-box-shadow:3px%203px%205px%201px%20rgba(4%2C%204%2C%204%2C%200.2)", ".json-editor-btn-save": "float:right;color:white;margin:0.3rem;padding:0.3rem%200.8rem;background-color:%232b6cb0;box-shadow:3px%203px%205px%201px%20rgba(4%2C%204%2C%204%2C%200.2);-webkit-box-shadow:3px%203px%205px%201px%20rgba(4%2C%204%2C%204%2C%200.2);-moz-box-shadow:3px%203px%205px%201px%20rgba(4%2C%204%2C%204%2C%200.2)", ".json-editor-btn-back": "color:white;margin:0.3rem;padding:0.3rem%200.8rem;background-color:%232b6cb0;box-shadow:3px%203px%205px%201px%20rgba(4%2C%204%2C%204%2C%200.2);-webkit-box-shadow:3px%203px%205px%201px%20rgba(4%2C%204%2C%204%2C%200.2);-moz-box-shadow:3px%203px%205px%201px%20rgba(4%2C%204%2C%204%2C%200.2)", ".json-editor-btntype-delete": "color:%23e53e3e;background-color:rgba(218%2C%20222%2C%20228%2C%200.1);margin:0.03rem;padding:0.1rem", ".json-editor-btntype-move": "color:%23000000;background-color:rgba(218%2C%20222%2C%20228%2C%200.1);margin:0.03rem;padding:0.1rem", ".json-editor-btn-collapse": "padding:0em%200.8rem;font-size:1.3rem;color:%23e53e3e;background-color:rgba(218%2C%20222%2C%20228%2C%200.1)", ".je-upload-preview img": "float:left;margin:0%200.5rem%200.5rem%200;max-width:100%25;max-height:5rem", ".je-dropzone": "position:relative;margin:0.5rem%200;border:2px%20dashed%20black;width:100%25;height:60px;background:teal;transition:all%200.5s", ".je-dropzone:before": "position:absolute;content:attr(data-text);color:rgba(0%2C%200%2C%200%2C%200.6);left:50%25;top:50%25;transform:translate(-50%25%2C%20-50%25)", ".je-dropzone.valid-dropzone": "background:green", ".je-dropzone.invalid-dropzone": "background:red", ".switch": "position:relative;display:inline-block;width:28px;height:16px;margin-right:10px", ".switch input": "opacity:0;width:0;height:0", ".switch-slider": "position:absolute;cursor:pointer;top:0;left:0;right:0;bottom:0;background-color:%23ccc;transition:.1s;border-radius:34px", ".switch-slider:before": "position:absolute;content:%22%22;height:12px;width:12px;left:1px;top:2px;background-color:white;transition:.1s;border-radius:50%25", "input:checked + .switch-slider": "background-color:%232196F3", "input:focus + .switch-slider": "box-shadow:0%200%201px%20%232196F3", "input:checked + .switch-slider:before": "transform:translateX(12px)", "input:disabled + .switch-slider": "opacity:0.5" };
      var Kp = { html: Nl, bootstrap3: Dl, bootstrap4: Vl, bootstrap5: zl, jqueryui: Ul, barebones: Gl, spectre: Wl, tailwind: Yl };
      const Yp = { ".table-responsive .autocomplete-result-list": "position:relative%20!important", ".je-float-right-linkholder": "float:right;margin-left:10px", ".je-modal": "background-color:white;border:1px%20solid%20black;box-shadow:3px%203px%20black;position:absolute;z-index:10", ".je-infobutton-icon": "font-size:16px;font-weight:bold;padding:0.25rem;position:relative;display:inline-block", ".je-infobutton-tooltip": "font-size:12px;font-weight:normal;font-family:sans-serif;visibility:hidden;background-color:rgba(50%2C%2050%2C%2050%2C%200.75);margin:0%200.25rem;color:%23fafafa;padding:0.5rem%201rem;border-radius:0.25rem;width:20rem;position:absolute", ".je-not-loaded": "pointer-events:none", ".je-header": "display:inline-block", ".je-upload-preview img": "float:left;margin:0%200.5rem%200.5rem%200;max-width:100%25;max-height:5rem", ".je-checkbox": "display:inline-block;width:auto", ".je-checkbox-control--compact": "display:inline-block;margin-right:1rem", ".je-radio": "display:inline-block;width:auto", ".je-radio-control--compact": "display:inline-block;margin-right:1rem", ".je-switcher": "background-color:transparent;display:inline-block;font-style:italic;font-weight:normal;height:auto;width:auto;margin-bottom:0;margin-left:5px;padding:0%200%200%203px", ".je-textarea": "width:100%25;height:300px;box-sizing:border-box", ".je-range-control": "text-align:center", ".je-indented-panel": "padding-left:10px;margin-left:10px;border-left:1px%20solid%20%23ccc", ".je-indented-panel--top": "padding-left:10px;margin-left:10px", ".je-tabholder": "float:left;width:130px", ".je-tabholder .content": "margin-left:120px", ".je-tabholder--top": "margin-left:10px", ".je-tabholder--clear": "clear:both", ".je-tab": "border:1px%20solid%20%23ccc;border-width:1px%200%201px%201px;text-align:center;line-height:30px;border-radius:5px;border-bottom-right-radius:0;border-top-right-radius:0;font-weight:bold;cursor:pointer", ".je-tab--top": "float:left;border:1px%20solid%20%23ccc;border-width:1px%201px%200px%201px;text-align:center;line-height:30px;border-radius:5px;padding-left:5px;padding-right:5px;border-bottom-right-radius:0;border-bottom-left-radius:0;font-weight:bold;cursor:pointer", ".je-block-link": "display:block", ".je-media": "width:100%25" };
      function fr(o) {
        return fr = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(n) {
          return typeof n;
        } : function(n) {
          return n && typeof Symbol == "function" && n.constructor === Symbol && n !== Symbol.prototype ? "symbol" : typeof n;
        }, fr(o);
      }
      function Ms(o, n) {
        (n == null || n > o.length) && (n = o.length);
        for (var r = 0, s = new Array(n); r < n; r++) s[r] = o[r];
        return s;
      }
      function Vs() {
        Vs = function() {
          return n;
        };
        var o, n = {}, r = Object.prototype, s = r.hasOwnProperty, t = Object.defineProperty || function(z, H, W) {
          z[H] = W.value;
        }, e = typeof Symbol == "function" ? Symbol : {}, i = e.iterator || "@@iterator", c = e.asyncIterator || "@@asyncIterator", h = e.toStringTag || "@@toStringTag";
        function b(z, H, W) {
          return Object.defineProperty(z, H, { value: W, enumerable: !0, configurable: !0, writable: !0 }), z[H];
        }
        try {
          b({}, "");
        } catch {
          b = function(H, W, gt) {
            return H[W] = gt;
          };
        }
        function k(z, H, W, gt) {
          var ot = H && H.prototype instanceof jt ? H : jt, At = Object.create(ot.prototype), Ut = new on(gt || []);
          return t(At, "_invoke", { value: we(z, W, Ut) }), At;
        }
        function E(z, H, W) {
          try {
            return { type: "normal", arg: z.call(H, W) };
          } catch (gt) {
            return { type: "throw", arg: gt };
          }
        }
        n.wrap = k;
        var I = "suspendedStart", $ = "suspendedYield", J = "executing", X = "completed", dt = {};
        function jt() {
        }
        function xt() {
        }
        function It() {
        }
        var Vt = {};
        b(Vt, i, function() {
          return this;
        });
        var $t = Object.getPrototypeOf, vt = $t && $t($t(je([])));
        vt && vt !== r && s.call(vt, i) && (Vt = vt);
        var kt = It.prototype = jt.prototype = Object.create(Vt);
        function Jt(z) {
          ["next", "throw", "return"].forEach(function(H) {
            b(z, H, function(W) {
              return this._invoke(H, W);
            });
          });
        }
        function oe(z, H) {
          function W(ot, At, Ut, se) {
            var ae = E(z[ot], z, At);
            if (ae.type !== "throw") {
              var Le = ae.arg, Je = Le.value;
              return Je && fr(Je) == "object" && s.call(Je, "__await") ? H.resolve(Je.__await).then(function(ke) {
                W("next", ke, Ut, se);
              }, function(ke) {
                W("throw", ke, Ut, se);
              }) : H.resolve(Je).then(function(ke) {
                Le.value = ke, Ut(Le);
              }, function(ke) {
                return W("throw", ke, Ut, se);
              });
            }
            se(ae.arg);
          }
          var gt;
          t(this, "_invoke", { value: function(ot, At) {
            function Ut() {
              return new H(function(se, ae) {
                W(ot, At, se, ae);
              });
            }
            return gt = gt ? gt.then(Ut, Ut) : Ut();
          } });
        }
        function we(z, H, W) {
          var gt = I;
          return function(ot, At) {
            if (gt === J) throw Error("Generator is already running");
            if (gt === X) {
              if (ot === "throw") throw At;
              return { value: o, done: !0 };
            }
            for (W.method = ot, W.arg = At; ; ) {
              var Ut = W.delegate;
              if (Ut) {
                var se = qn(Ut, W);
                if (se) {
                  if (se === dt) continue;
                  return se;
                }
              }
              if (W.method === "next") W.sent = W._sent = W.arg;
              else if (W.method === "throw") {
                if (gt === I) throw gt = X, W.arg;
                W.dispatchException(W.arg);
              } else W.method === "return" && W.abrupt("return", W.arg);
              gt = J;
              var ae = E(z, H, W);
              if (ae.type === "normal") {
                if (gt = W.done ? X : $, ae.arg === dt) continue;
                return { value: ae.arg, done: W.done };
              }
              ae.type === "throw" && (gt = X, W.method = "throw", W.arg = ae.arg);
            }
          };
        }
        function qn(z, H) {
          var W = H.method, gt = z.iterator[W];
          if (gt === o) return H.delegate = null, W === "throw" && z.iterator.return && (H.method = "return", H.arg = o, qn(z, H), H.method === "throw") || W !== "return" && (H.method = "throw", H.arg = new TypeError("The iterator does not provide a '" + W + "' method")), dt;
          var ot = E(gt, z.iterator, H.arg);
          if (ot.type === "throw") return H.method = "throw", H.arg = ot.arg, H.delegate = null, dt;
          var At = ot.arg;
          return At ? At.done ? (H[z.resultName] = At.value, H.next = z.nextLoc, H.method !== "return" && (H.method = "next", H.arg = o), H.delegate = null, dt) : At : (H.method = "throw", H.arg = new TypeError("iterator result is not an object"), H.delegate = null, dt);
        }
        function ai(z) {
          var H = { tryLoc: z[0] };
          1 in z && (H.catchLoc = z[1]), 2 in z && (H.finallyLoc = z[2], H.afterLoc = z[3]), this.tryEntries.push(H);
        }
        function Rt(z) {
          var H = z.completion || {};
          H.type = "normal", delete H.arg, z.completion = H;
        }
        function on(z) {
          this.tryEntries = [{ tryLoc: "root" }], z.forEach(ai, this), this.reset(!0);
        }
        function je(z) {
          if (z || z === "") {
            var H = z[i];
            if (H) return H.call(z);
            if (typeof z.next == "function") return z;
            if (!isNaN(z.length)) {
              var W = -1, gt = function ot() {
                for (; ++W < z.length; ) if (s.call(z, W)) return ot.value = z[W], ot.done = !1, ot;
                return ot.value = o, ot.done = !0, ot;
              };
              return gt.next = gt;
            }
          }
          throw new TypeError(fr(z) + " is not iterable");
        }
        return xt.prototype = It, t(kt, "constructor", { value: It, configurable: !0 }), t(It, "constructor", { value: xt, configurable: !0 }), xt.displayName = b(It, h, "GeneratorFunction"), n.isGeneratorFunction = function(z) {
          var H = typeof z == "function" && z.constructor;
          return !!H && (H === xt || (H.displayName || H.name) === "GeneratorFunction");
        }, n.mark = function(z) {
          return Object.setPrototypeOf ? Object.setPrototypeOf(z, It) : (z.__proto__ = It, b(z, h, "GeneratorFunction")), z.prototype = Object.create(kt), z;
        }, n.awrap = function(z) {
          return { __await: z };
        }, Jt(oe.prototype), b(oe.prototype, c, function() {
          return this;
        }), n.AsyncIterator = oe, n.async = function(z, H, W, gt, ot) {
          ot === void 0 && (ot = Promise);
          var At = new oe(k(z, H, W, gt), ot);
          return n.isGeneratorFunction(H) ? At : At.next().then(function(Ut) {
            return Ut.done ? Ut.value : At.next();
          });
        }, Jt(kt), b(kt, h, "Generator"), b(kt, i, function() {
          return this;
        }), b(kt, "toString", function() {
          return "[object Generator]";
        }), n.keys = function(z) {
          var H = Object(z), W = [];
          for (var gt in H) W.push(gt);
          return W.reverse(), function ot() {
            for (; W.length; ) {
              var At = W.pop();
              if (At in H) return ot.value = At, ot.done = !1, ot;
            }
            return ot.done = !0, ot;
          };
        }, n.values = je, on.prototype = { constructor: on, reset: function(z) {
          if (this.prev = 0, this.next = 0, this.sent = this._sent = o, this.done = !1, this.delegate = null, this.method = "next", this.arg = o, this.tryEntries.forEach(Rt), !z) for (var H in this) H.charAt(0) === "t" && s.call(this, H) && !isNaN(+H.slice(1)) && (this[H] = o);
        }, stop: function() {
          this.done = !0;
          var z = this.tryEntries[0].completion;
          if (z.type === "throw") throw z.arg;
          return this.rval;
        }, dispatchException: function(z) {
          if (this.done) throw z;
          var H = this;
          function W(ae, Le) {
            return At.type = "throw", At.arg = z, H.next = ae, Le && (H.method = "next", H.arg = o), !!Le;
          }
          for (var gt = this.tryEntries.length - 1; gt >= 0; --gt) {
            var ot = this.tryEntries[gt], At = ot.completion;
            if (ot.tryLoc === "root") return W("end");
            if (ot.tryLoc <= this.prev) {
              var Ut = s.call(ot, "catchLoc"), se = s.call(ot, "finallyLoc");
              if (Ut && se) {
                if (this.prev < ot.catchLoc) return W(ot.catchLoc, !0);
                if (this.prev < ot.finallyLoc) return W(ot.finallyLoc);
              } else if (Ut) {
                if (this.prev < ot.catchLoc) return W(ot.catchLoc, !0);
              } else {
                if (!se) throw Error("try statement without catch or finally");
                if (this.prev < ot.finallyLoc) return W(ot.finallyLoc);
              }
            }
          }
        }, abrupt: function(z, H) {
          for (var W = this.tryEntries.length - 1; W >= 0; --W) {
            var gt = this.tryEntries[W];
            if (gt.tryLoc <= this.prev && s.call(gt, "finallyLoc") && this.prev < gt.finallyLoc) {
              var ot = gt;
              break;
            }
          }
          ot && (z === "break" || z === "continue") && ot.tryLoc <= H && H <= ot.finallyLoc && (ot = null);
          var At = ot ? ot.completion : {};
          return At.type = z, At.arg = H, ot ? (this.method = "next", this.next = ot.finallyLoc, dt) : this.complete(At);
        }, complete: function(z, H) {
          if (z.type === "throw") throw z.arg;
          return z.type === "break" || z.type === "continue" ? this.next = z.arg : z.type === "return" ? (this.rval = this.arg = z.arg, this.method = "return", this.next = "end") : z.type === "normal" && H && (this.next = H), dt;
        }, finish: function(z) {
          for (var H = this.tryEntries.length - 1; H >= 0; --H) {
            var W = this.tryEntries[H];
            if (W.finallyLoc === z) return this.complete(W.completion, W.afterLoc), Rt(W), dt;
          }
        }, catch: function(z) {
          for (var H = this.tryEntries.length - 1; H >= 0; --H) {
            var W = this.tryEntries[H];
            if (W.tryLoc === z) {
              var gt = W.completion;
              if (gt.type === "throw") {
                var ot = gt.arg;
                Rt(W);
              }
              return ot;
            }
          }
          throw Error("illegal catch attempt");
        }, delegateYield: function(z, H, W) {
          return this.delegate = { iterator: je(z), resultName: H, nextLoc: W }, this.method === "next" && (this.arg = o), dt;
        } }, n;
      }
      function Zl(o, n, r, s, t, e, i) {
        try {
          var c = o[e](i), h = c.value;
        } catch (b) {
          return void r(b);
        }
        c.done ? n(h) : Promise.resolve(h).then(s, t);
      }
      function Zp(o, n) {
        for (var r = 0; r < n.length; r++) {
          var s = n[r];
          s.enumerable = s.enumerable || !1, s.configurable = !0, "value" in s && (s.writable = !0), Object.defineProperty(o, Qp(s.key), s);
        }
      }
      function Qp(o) {
        var n = function(r, s) {
          if (fr(r) != "object" || !r) return r;
          var t = r[Symbol.toPrimitive];
          if (t !== void 0) {
            var e = t.call(r, "string");
            if (fr(e) != "object") return e;
            throw new TypeError("@@toPrimitive must return a primitive value.");
          }
          return String(r);
        }(o);
        return fr(n) == "symbol" ? n : n + "";
      }
      var gn = function() {
        function o(e) {
          var i = this, c = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {};
          if (function(J, X) {
            if (!(J instanceof X)) throw new TypeError("Cannot call a class as a function");
          }(this, o), !(e instanceof Element)) throw new Error("element should be an instance of Element");
          this.element = e, this.options = v({}, o.defaults.options, c), this.ready = !1, this.copyClipboard = null, this.schema = this.options.schema, this.template = this.options.template, this.translate = this.options.translate || o.defaults.translate, this.translateProperty = this.options.translateProperty || o.defaults.translateProperty, this.uuid = 0, this.__data = {};
          var h = this.options.theme || o.defaults.theme, b = o.defaults.themes[h];
          if (!b) throw new Error("Unknown theme ".concat(h));
          this.element.setAttribute("data-theme", h), this.element.classList.add("je-not-loaded"), this.element.classList.remove("je-ready"), this.theme = new b(this);
          var k = v(Yp, this.getEditorsRules()), E = function(J, X, dt) {
            return dt ? i.addNewStyleRulesToShadowRoot(J, X, dt) : i.addNewStyleRules(J, X);
          };
          if (!this.theme.options.disable_theme_rules) {
            var I = O(this.element);
            E("default", k, I), b.rules !== void 0 && E(h, b.rules, I);
          }
          var $ = o.defaults.iconlibs[this.options.iconlib || o.defaults.iconlib];
          $ && (this.iconlib = new $()), this.root_container = this.theme.getContainer(), this.element.appendChild(this.root_container), this.promise = this.load();
        }
        return n = o, r = [{ key: "load", value: (s = Vs().mark(function e() {
          var i, c, h, b, k, E, I = this;
          return Vs().wrap(function($) {
            for (; ; ) switch ($.prev = $.next) {
              case 0:
                return i = document.location.origin + document.location.pathname.toString(), (c = new Ud(this.options)).onSchemaLoaded = function(J) {
                  I.trigger("schemaLoaded", J);
                }, c.onAllSchemasLoaded = function() {
                  I.trigger("allSchemasLoaded");
                }, this.expandSchema = function(J) {
                  return c.expandSchema(J);
                }, this.expandRefs = function(J, X) {
                  return c.expandRefs(J, X);
                }, h = document.location.toString(), $.next = 9, c.load(this.schema, i, h);
              case 9:
                b = $.sent, k = this.options.custom_validators ? { custom_validators: this.options.custom_validators } : {}, this.validator = new tl(this, null, k, o.defaults), E = this.getEditorClass(b), this.root = this.createEditor(E, { jsoneditor: this, schema: b, required: !0, container: this.root_container }), this.root.preBuild(), this.root.build(), this.root.postBuild(), x(this.options, "startval") && this.root.setValue(this.options.startval), this.validation_results = this.validator.validate(this.root.getValue()), this.root.showValidationErrors(this.validation_results), this.ready = !0, this.element.classList.remove("je-not-loaded"), this.element.classList.add("je-ready"), window.requestAnimationFrame(function() {
                  I.ready && (I.validation_results = I.validator.validate(I.root.getValue()), I.root.showValidationErrors(I.validation_results), I.trigger("ready"), I.trigger("change"));
                });
              case 24:
              case "end":
                return $.stop();
            }
          }, e, this);
        }), t = function() {
          var e = this, i = arguments;
          return new Promise(function(c, h) {
            var b = s.apply(e, i);
            function k(I) {
              Zl(b, c, h, k, E, "next", I);
            }
            function E(I) {
              Zl(b, c, h, k, E, "throw", I);
            }
            k(void 0);
          });
        }, function() {
          return t.apply(this, arguments);
        }) }, { key: "getValue", value: function() {
          if (!this.ready) throw new Error("JSON Editor not ready yet. Make sure the load method is complete");
          return this.root.getValue();
        } }, { key: "setValue", value: function(e) {
          if (!this.ready) throw new Error("JSON Editor not ready yet. Make sure the load method is complete");
          return this.root.setValue(e), this;
        } }, { key: "validate", value: function(e) {
          if (!this.ready) throw new Error("JSON Editor not ready yet. Make sure the load method is complete");
          return arguments.length === 1 ? this.validator.validate(e) : this.validation_results;
        } }, { key: "destroy", value: function() {
          this.destroyed || this.ready && (this.schema = null, this.options = null, this.root.destroy(), this.root = null, this.root_container = null, this.validator = null, this.validation_results = null, this.theme = null, this.iconlib = null, this.template = null, this.__data = null, this.ready = !1, this.element.innerHTML = "", this.element.removeAttribute("data-theme"), this.destroyed = !0);
        } }, { key: "on", value: function(e, i) {
          return this.callbacks = this.callbacks || {}, this.callbacks[e] = this.callbacks[e] || [], this.callbacks[e].push(i), this;
        } }, { key: "off", value: function(e, i) {
          if (e && i) {
            this.callbacks = this.callbacks || {}, this.callbacks[e] = this.callbacks[e] || [];
            for (var c = [], h = 0; h < this.callbacks[e].length; h++) this.callbacks[e][h] !== i && c.push(this.callbacks[e][h]);
            this.callbacks[e] = c;
          } else e ? (this.callbacks = this.callbacks || {}, this.callbacks[e] = []) : this.callbacks = {};
          return this;
        } }, { key: "trigger", value: function(e, i) {
          if (this.callbacks && this.callbacks[e] && this.callbacks[e].length) for (var c = 0; c < this.callbacks[e].length; c++) this.callbacks[e][c].apply(this, [i]);
          return this;
        } }, { key: "setOption", value: function(e, i) {
          if (e !== "show_errors") throw new Error("Option ".concat(e, " must be set during instantiation and cannot be changed later"));
          return this.options.show_errors = i, this.onChange(), this;
        } }, { key: "getEditorsRules", value: function() {
          return Object.values(o.defaults.editors).reduce(function(e, i) {
            return i.rules ? v(e, i.rules) : e;
          }, {});
        } }, { key: "getEditorClass", value: function(e) {
          var i, c = this;
          if (e = this.expandSchema(e), o.defaults.resolvers.find(function(h) {
            return (i = h(e, c)) && o.defaults.editors[i];
          }), !i) throw new Error("Unknown editor for schema ".concat(JSON.stringify(e)));
          if (!o.defaults.editors[i]) throw new Error("Unknown editor ".concat(i));
          return o.defaults.editors[i];
        } }, { key: "createEditor", value: function(e, i) {
          var c = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : 1;
          return new e(i = v({}, e.options || {}, i), o.defaults, c);
        } }, { key: "onChange", value: function(e) {
          var i = this;
          if (this.ready && (e && this.trigger(e.event, e.data), !this.firing_change)) return this.firing_change = !0, window.requestAnimationFrame(function() {
            i.firing_change = !1, i.ready && (i.validation_results = i.validator.validate(i.root.getValue()), i.options.show_errors !== "never" ? i.root.showValidationErrors(i.validation_results) : i.root.showValidationErrors([]), i.trigger("change"));
          }), this;
        } }, { key: "compileTemplate", value: function(e) {
          var i, c = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : o.defaults.template;
          if (typeof c == "string") {
            if (!o.defaults.templates[c]) throw new Error("Unknown template engine ".concat(c));
            if (!(i = o.defaults.templates[c]())) throw new Error("Template engine ".concat(c, " missing required library."));
          } else i = c;
          if (!i) throw new Error("No template engine set");
          if (!i.compile) throw new Error("Invalid template engine set");
          return i.compile(e);
        } }, { key: "_data", value: function(e, i, c) {
          if (arguments.length !== 3) return e.hasAttribute("data-jsoneditor-".concat(i)) ? this.__data[e.getAttribute("data-jsoneditor-".concat(i))] : null;
          var h;
          e.hasAttribute("data-jsoneditor-".concat(i)) ? h = e.getAttribute("data-jsoneditor-".concat(i)) : (h = this.uuid++, e.setAttribute("data-jsoneditor-".concat(i), h)), this.__data[h] = c;
        } }, { key: "registerEditor", value: function(e) {
          return this.editors = this.editors || {}, this.editors[e.path] = e, this;
        } }, { key: "unregisterEditor", value: function(e) {
          return this.editors = this.editors || {}, this.editors[e.path] = null, this;
        } }, { key: "getEditor", value: function(e) {
          if (this.editors) return this.editors[e];
        } }, { key: "watch", value: function(e, i) {
          return this.watchlist = this.watchlist || {}, this.watchlist[e] = this.watchlist[e] || [], this.watchlist[e].push(i), this;
        } }, { key: "unwatch", value: function(e, i) {
          if (!this.watchlist || !this.watchlist[e]) return this;
          if (!i) return this.watchlist[e] = null, this;
          for (var c = [], h = 0; h < this.watchlist[e].length; h++) this.watchlist[e][h] !== i && c.push(this.watchlist[e][h]);
          return this.watchlist[e] = c.length ? c : null, this;
        } }, { key: "notifyWatchers", value: function(e) {
          if (!this.watchlist || !this.watchlist[e]) return this;
          for (var i = 0; i < this.watchlist[e].length; i++) this.watchlist[e][i]();
        } }, { key: "isEnabled", value: function() {
          return !this.root || this.root.isEnabled();
        } }, { key: "enable", value: function() {
          this.root.enable();
        } }, { key: "disable", value: function() {
          this.root.disable();
        } }, { key: "setCopyClipboardContents", value: function(e) {
          this.copyClipboard = e;
        } }, { key: "getCopyClipboardContents", value: function() {
          return this.copyClipboard;
        } }, { key: "addNewStyleRules", value: function(e, i) {
          var c = document.querySelector("#theme-".concat(e));
          c || ((c = document.createElement("style")).setAttribute("id", "theme-".concat(e)), c.appendChild(document.createTextNode("")), document.head.appendChild(c));
          for (var h = c.sheet ? c.sheet : c.styleSheet, b = this.element.nodeName.toLowerCase(); h.cssRules.length > 0; ) h.deleteRule(0);
          Object.keys(i).forEach(function(k) {
            var E = e === "default" ? k : "".concat(b, '[data-theme="').concat(e, '"] ').concat(k);
            h.insertRule ? h.insertRule(E + " {" + decodeURIComponent(i[k]) + "}", 0) : h.addRule && h.addRule(E, decodeURIComponent(i[k]), 0);
          });
        } }, { key: "addNewStyleRulesToShadowRoot", value: function(e, i, c) {
          var h = this.element.nodeName.toLowerCase(), b = "";
          Object.keys(i).forEach(function(I) {
            var $ = e === "default" ? I : "".concat(h, '[data-theme="').concat(e, '"] ').concat(I);
            b += $ + " {" + decodeURIComponent(i[I]) + `}
`;
          });
          var k, E = new CSSStyleSheet();
          E.replaceSync(b), c.adoptedStyleSheets = [].concat(function(I) {
            if (Array.isArray(I)) return Ms(I);
          }(k = c.adoptedStyleSheets) || function(I) {
            if (typeof Symbol < "u" && I[Symbol.iterator] != null || I["@@iterator"] != null) return Array.from(I);
          }(k) || function(I, $) {
            if (I) {
              if (typeof I == "string") return Ms(I, $);
              var J = Object.prototype.toString.call(I).slice(8, -1);
              return J === "Object" && I.constructor && (J = I.constructor.name), J === "Map" || J === "Set" ? Array.from(I) : J === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(J) ? Ms(I, $) : void 0;
            }
          }(k) || function() {
            throw new TypeError(`Invalid attempt to spread non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`);
          }(), [E]);
        } }, { key: "showValidationErrors", value: function(e) {
          var i = e ?? this.validate();
          Object.values(this.editors).forEach(function(c) {
            c && (c.is_dirty = !0, c.showValidationErrors(i));
          });
        } }], r && Zp(n.prototype, r), Object.defineProperty(n, "prototype", { writable: !1 }), n;
        var n, r, s, t;
      }();
      gn.defaults = ar, gn.AbstractEditor = F, gn.AbstractTheme = bn, gn.AbstractIconLib = mn, Object.assign(gn.defaults.themes, Kp), Object.assign(gn.defaults.editors, to), Object.assign(gn.defaults.templates, $d), Object.assign(gn.defaults.iconlibs, vp);
    })(), C;
  })());
})(Tu);
var Se = Tu.exports;
const xm = (l, u) => {
  const f = l.__vccOpts || l;
  for (const [g, w] of u)
    f[g] = w;
  return f;
};
window.JSONFormEditor = Se.JSONEditor;
const Om = Se.JSONEditor.defaults.editors.array;
class Ta extends Om {
  _isCompact() {
    return !!(this.jsoneditor && this.jsoneditor.options.compact);
  }
  addControls() {
    super.addControls(), this._isCompact() && this.addControls_compactPart();
  }
  // Shared with the compact table editor.
  addControls_compactPart() {
    this.remove_all_rows_button && this.title && (this.header_actions = document.createElement("span"), this.header_actions.classList.add("je-array-header-actions"), this._addButtonText(this.remove_all_rows_button, "Delete all"), this.header_actions.appendChild(this.remove_all_rows_button), this.title.appendChild(this.header_actions)), this.add_row_button && this._addButtonText(this.add_row_button, "Add " + this.getItemTitle()), this.controls && this.controls.classList.add("je-array-footer");
  }
  _addButtonText(u, f) {
    if (u.querySelector(".je-btn-text")) return;
    const g = document.createElement("span");
    g.classList.add("je-btn-text"), g.textContent = f, u.appendChild(g);
  }
  addRow(u, f) {
    const g = super.addRow(u, f);
    return this._isCompact() && this._buildRowActions(g, this.rows.length - 1), g;
  }
  _buildRowActions(u, f) {
    if (u.je_row_actions) return;
    const g = document.createElement("span");
    g.classList.add("btn-group", "je-row-actions"), !this.hide_move_buttons && !u.moveup_button && (u.moveup_button = this._createMoveUpButton(f, null)), this.hide_add_button || (u.insert_button = this._createInsertBelowButton(f)), [u.moveup_button, u.movedown_button, u.copy_button, u.insert_button, u.delete_button].filter(Boolean).forEach((C) => g.appendChild(C));
    const w = !!u.title && (u.schema.type === "object" || u.schema.type === "array");
    u.container.classList.add(w ? "je-row-actions-top" : "je-row-actions-inline"), u.container.appendChild(g), u.je_row_actions = g;
  }
  _createInsertBelowButton(u) {
    const f = this.getButton("", "add", "button_add_row_title", [this.getItemTitle()]);
    return f.classList.add("json-editor-btntype-insert"), f.setAttribute("title", "Insert " + this.getItemTitle() + " below"), f.addEventListener("click", (g) => {
      if (g.preventDefault(), g.stopPropagation(), f.disabled || !this.add_row_button) return;
      const w = this.rows.length;
      if (this.add_row_button.click(), this.rows.length === w) return;
      const C = this.getValue(), d = u + 1;
      d < C.length - 1 && (C.splice(d, 0, C.pop()), this.setValue(C), this.onChange(!0));
      const _ = this.rows[d] && this.rows[d].container.querySelector("input, select, textarea");
      _ && _.focus();
    }), f;
  }
  refreshValue(u) {
    super.refreshValue(u), this._isCompact() && this._refreshCompactButtons();
  }
  enable() {
    super.enable(), this._isCompact() && this._refreshCompactButtons();
  }
  _refreshCompactButtons() {
    if (!this.rows || !this.controls) return;
    const u = this.isEnabled(), f = this.rows.length, g = !!(this.schema.minItems && this.schema.minItems >= f), w = !!(this.getMax() && this.getMax() <= f), C = (_, a) => {
      _ && (_.style.display = "", _.disabled = !(u && a));
    };
    this.rows.forEach((_, a) => {
      C(_.moveup_button, a > 0), C(_.movedown_button, a < f - 1), C(_.insert_button, !w), C(_.delete_button, !g);
    });
    const d = f === 0 && !this.hide_add_button && !w;
    if (this.add_row_button && (this.add_row_button.style.display = d ? "" : "none", this.add_row_button.disabled = !u), this.controls.style.display = d && !this.collapsed ? "" : "none", this.remove_all_rows_button) {
      const _ = f > 0 && !g && !this.hide_delete_all_rows_buttons;
      this.remove_all_rows_button.style.display = _ ? "" : "none", this.remove_all_rows_button.disabled = !u;
    }
    this.delete_last_row_button && (this.delete_last_row_button.style.display = "none");
  }
}
Se.JSONEditor.defaults.editors.array = Ta;
const Cm = Se.JSONEditor.defaults.editors.table;
class Lu extends Cm {
  _isCompact() {
    return !!(this.jsoneditor && this.jsoneditor.options.compact);
  }
  addControls() {
    super.addControls(), this._isCompact() && (this.table && this.table.classList.add("je-compact-table"), Ta.prototype.addControls_compactPart.call(this));
  }
  addRow(u) {
    const f = super.addRow(u);
    return this._isCompact() && this._buildTableRowActions(f, this.rows.length - 1), f;
  }
  _buildTableRowActions(u, f) {
    const g = u.table_controls;
    !g || u.je_row_actions || (!this.hide_move_buttons && !u.moveup_button && (u.moveup_button = this._createMoveUpButton(f, g)), this.hide_add_button || (u.insert_button = this._createInsertBelowButton(f)), g.classList.add("je-row-actions"), [u.moveup_button, u.movedown_button, u.copy_button, u.insert_button, u.delete_button].filter(Boolean).forEach((w) => g.appendChild(w)), u.je_row_actions = g);
  }
  refreshRowButtons() {
    super.refreshRowButtons(), this._isCompact() && (this.rows.forEach((u) => {
      u.controls_cell && (u.controls_cell.style.display = "");
    }), this._refreshCompactButtons());
  }
  enable() {
    super.enable(), this._isCompact() && this._refreshCompactButtons();
  }
}
["_addButtonText", "_createInsertBelowButton", "_refreshCompactButtons"].forEach((l) => {
  Lu.prototype[l] = Ta.prototype[l];
});
Se.JSONEditor.defaults.editors.table = Lu;
const Em = Se.JSONEditor.defaults.editors.object;
class Sm extends Em {
  refreshAddProperties() {
    super.refreshAddProperties(), this._updatePropertiesButton();
  }
  postBuild() {
    super.postBuild(), this._updatePropertiesButton();
  }
  setValue(u, f) {
    super.setValue(u, f), this._updatePropertiesButton();
  }
  // Both modes: with "format": "categories", json-editor rebuilds the tab bar on
  // every value change and then activates the first tab, so checking a box in the
  // third tab jumped back to "Basic". Keep the tab that was active.
  layoutEditors() {
    const f = this.format === "categories" && this.tabs_holder ? this.tabs_holder.querySelector(".nav-link.active, .active > .nav-link") : null, g = f ? f.textContent.trim() : null;
    if (super.layoutEditors(), !g || !this.tabs_holder) return;
    const w = [...this.tabs_holder.querySelectorAll(".nav-link")].find((C) => C.textContent.trim() === g);
    w && !w.classList.contains("active") && w.click();
  }
  _updatePropertiesButton() {
    const u = this.addproperty_button;
    if (!u || !(this.jsoneditor && this.jsoneditor.options.compact)) return;
    const f = Object.keys(this.cached_editors || {}), g = f.filter((C) => this.editors && C in this.editors).length, w = f.length ? `Select properties (${g} of ${f.length} shown)` : "Select properties";
    u.setAttribute("title", w), u.setAttribute("aria-label", w), u.classList.add("je-fields-button");
  }
}
Se.JSONEditor.defaults.editors.object = Sm;
const Pm = Se.JSONEditor.defaults.editors.string;
function Au(l) {
  if (!l || l.type !== "object") return !1;
  const u = l.properties && Object.keys(l.properties).length > 0, f = l.patternProperties && Object.keys(l.patternProperties).length > 0, g = l.additionalProperties && typeof l.additionalProperties == "object";
  return !u && !f && !g && l.additionalProperties !== !1;
}
const Tm = /* @__PURE__ */ new Set(["default", "const", "enum", "examples", "startval", "@context"]), Lm = /* @__PURE__ */ new Set([
  "properties",
  "patternProperties",
  "definitions",
  "$defs",
  "dependentSchemas"
]);
function bo(l) {
  if (Array.isArray(l)) return l.map(bo);
  if (!l || typeof l != "object") return l;
  const u = {};
  for (const [f, g] of Object.entries(l))
    Tm.has(f) ? u[f] = g : Lm.has(f) && g && typeof g == "object" && !Array.isArray(g) ? u[f] = Object.fromEntries(Object.entries(g).map(([w, C]) => [w, bo(C)])) : u[f] = bo(g);
  return Au(u) && u.additionalProperties === void 0 && (u.additionalProperties = !0), u;
}
class Am extends Pm {
  build() {
    this.options.format = "textarea", super.build(), this.input.classList.add("je-freeform-json"), this.input.setAttribute("spellcheck", "false"), this.input.setAttribute("placeholder", "{ }"), this.input.addEventListener("input", () => this._checkJson());
  }
  _parse(u) {
    if (!u || !u.trim()) return {};
    const f = JSON.parse(u);
    if (f === null || typeof f != "object" || Array.isArray(f))
      throw new Error("expected a JSON object");
    return f;
  }
  _checkJson() {
    try {
      this._lastValid = this._parse(this.input.value), this._jsonError = null, this.theme.removeInputError(this.input);
    } catch (u) {
      this._jsonError = "Invalid JSON: " + u.message, this.theme.addInputError(this.input, this._jsonError);
    }
  }
  setValue(u, f, g) {
    let w = u;
    u === null || typeof u > "u" ? w = "{}" : typeof u == "object" && (w = JSON.stringify(u, null, 2));
    const C = super.setValue(w, f, g);
    return this._checkJson(), C;
  }
  refreshValue() {
    if (this.input) {
      this.serialized = this.input.value;
      try {
        this._lastValid = this._parse(this.input.value);
      } catch {
      }
      this.value = this._lastValid || {};
    }
  }
  getValue() {
    if (this.dependenciesFulfilled)
      return this.value;
  }
  showValidationErrors(u) {
    super.showValidationErrors(u), this._jsonError && this.theme.addInputError(this.input, this._jsonError);
  }
}
Se.JSONEditor.defaults.editors.freeformObject = Am;
Se.JSONEditor.defaults.resolvers.unshift((l) => Au(l) ? "freeformObject" : void 0);
const Rm = Se.JSONEditor.defaults.editors.multiple;
class Im extends Rm {
  build() {
    if (super.build(), !(this.jsoneditor && this.jsoneditor.options.compact) || !this.switcher) return;
    const u = document.createElement("div");
    u.classList.add("form-group", "je-switcher-row");
    const f = document.createElement("label");
    if (f.classList.add("form-label"), f.textContent = this.getTitle(), f.setAttribute("for", this.switcher.getAttribute("id")), u.appendChild(f), u.appendChild(this.switcher), this.switcher.setAttribute("title", "Choose the kind of value"), this.variant_controls_slot = document.createElement("span"), this.variant_controls_slot.classList.add("je-switcher-variant-controls"), u.appendChild(this.variant_controls_slot), this.schema.description) {
      const g = document.createElement("small");
      g.classList.add("form-text", "d-block"), g.textContent = this.translateProperty(this.schema.description), u.appendChild(g);
    }
    this.header && this.header.parentNode && this.header.parentNode.removeChild(this.header), this.container.insertBefore(u, this.editor_holder), this.container.classList.add("je-switcher-container"), this.switcher_row = u, this._syncVariantControls();
  }
  switchEditor(u) {
    super.switchEditor(u), this.switcher_row && this._syncVariantControls();
  }
  // Show the chosen variant's header controls (e.g. "select properties") in the
  // switcher row; controls of the other variants go back to their own editor.
  _syncVariantControls() {
    (this.editors || []).forEach((u, f) => {
      const g = u && u.controls;
      !g || !u.addproperty_button || (f === this.type ? g.parentNode !== this.variant_controls_slot && (u.je_controls_home = g.parentNode, this.variant_controls_slot.appendChild(g)) : u.je_controls_home && g.parentNode === this.variant_controls_slot && u.je_controls_home.appendChild(g));
    });
  }
}
Se.JSONEditor.defaults.editors.multiple = Im;
const Bm = {
  name: "dm-json-form3",
  components: {},
  props: {
    options: {
      type: Object
    },
    schema: {
      type: Object
    },
    data: {
      type: Object
    },
    enabled: {
      type: Boolean,
      default: !0
    },
    ready: {
      type: Boolean,
      default: !1
    },
    title: {
      type: String,
      default: ""
    }
  },
  methods: {
    init() {
      console.debug("init: ", this.$el), this.editor.on("ready", () => {
        console.debug("JSONEditor is ready"), this._ensureDescriptions(), this.$emit("ready", !0);
      }), this.editor.on("change", () => {
        let l = this.editor.getValue();
        l === "" && (l = null), this.$emit("change", l);
      });
    },
    setValue(l) {
      console.debug("setValue: ", l), this.editor ? this.editor.setValue(l) : console.warn("Editor not initialized yet, skipping data update");
    },
    setOptions(l) {
      console.debug("setOptions: ", l), this.editor && this.editor.destroy(), this._options = { ...this._options, ...l }, this._applyCompactClass(), this.editor = new Se.JSONEditor(this.$el, this._prepareOptions(this._options)), this.$emit("ready", !1), this.init();
    },
    _prepareOptions(l) {
      return !l || !l.schema ? l : { ...l, schema: bo(l.schema) };
    },
    _applyCompactClass() {
      this._options && this._options.compact ? this.$el.classList.add("je-compact") : this.$el.classList.remove("je-compact");
    },
    _ensureDescriptions() {
      !this._options || !this._options.compact || this.$el.querySelectorAll(".form-group").forEach((l) => {
        if (l.querySelector(".form-text")) return;
        const u = l.querySelector(".form-label, label"), f = u ? u.textContent.trim() : "?", g = document.createElement("small");
        g.classList.add("form-text", "d-block"), g.textContent = "No description available for “" + f + "”", l.appendChild(g);
      });
    },
    setSchema(l) {
      console.debug("setSchema: ", l);
      var u = null;
      this.editor && (u = this.editor.getValue(), this.editor.destroy()), this._options = { ...this._options, schema: l, startval: u }, this.editor = new Se.JSONEditor(this.$el, this._prepareOptions(this._options)), this.$emit("ready", !1), this.init();
    }
  },
  mounted() {
    this._options = {
      theme: "bootstrap5",
      iconlib: "spectre",
      object_background: "",
      // prevent forced bg-light class
      remove_button_labels: !0,
      ajax: !0,
      ajax_cache_responses: !1,
      disable_collapse: !1,
      disable_edit_json: !0,
      disable_properties: !1,
      use_default_values: !0,
      required_by_default: !1,
      display_required_only: !0,
      show_opt_in: !1,
      show_errors: "always",
      disable_array_reorder: !1,
      disable_array_delete_all_rows: !1,
      disable_array_delete_last_row: !1,
      keep_oneof_values: !1,
      no_additional_properties: !0,
      case_sensitive_property_search: !1,
      ...this.options
    }, this._applyCompactClass(), console.debug("Options: ", this._options), this.editor = new Se.JSONEditor(this.$el, this._prepareOptions(this._options)), console.debug("Editor: ", this.editor), this.init();
  },
  emits: ["onChange", "onReady"]
}, Nm = {
  ref: "jsoneditor",
  id: "jsoneditor",
  class: "bootstrap-wrapper"
};
function Fm(l, u, f, g, w, C) {
  return By(), Dy("div", Nm, [
    Ea("h2", null, Rc(f.title), 1)
  ], 512);
}
const Dm = /* @__PURE__ */ xm(Bm, [["render", Fm]]);
function Mm({ model: l, el: u }) {
  const f = document.createElement("div");
  f.setAttribute("id", "jsoneditor-container"), u.append(f), console.debug("Create App");
  let g = l.get("options");
  g = g || {
    theme: "bootstrap5",
    iconlib: "spectre",
    schema: {
      title: "Editor Test",
      required: ["test"],
      properties: { test: { type: "string" } }
    }
    //   startval: this.data
  };
  const w = l.get("value");
  w != null && g.startval === void 0 && (g = { ...g, startval: w });
  const d = wm(Dm, {
    options: g,
    onChange: (_) => {
      console.debug("CHANGE", _), _ instanceof Event || (l.set("value", _), l.save_changes());
    },
    onReady: (_) => {
      console.debug("JSONEditor is ready"), l.set("ready", _), l.save_changes();
    }
  }).mount(u);
  l.on("change:value", () => {
    d.setValue(l.get("value"));
  }), l.on("change:options", () => {
    d.setOptions(l.get("options"));
  }), l.on("change:schema", () => {
    d.setSchema(l.get("schema"));
  });
}
export {
  Mm as render
};
