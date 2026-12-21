/* boot.js — ES5 only. Loaded BEFORE app.js.
   1) polyfills for APIs missing in old Android System WebView
   2) loading status + on-screen diagnostics when startup fails or takes too long */
(function () {
  'use strict';
  var w = window;
  var stageName = 'boot:start', lastErr = '', done = false, shown = false;

  /* ---- polyfills ---- */
  try {
    if (!w.globalThis) w.globalThis = w;
    if (typeof w.WeakRef === 'undefined') {
      w.WeakRef = function WeakRef(t) { this._t = t; };
      w.WeakRef.prototype.deref = function () { return this._t; };
    }
    if (typeof w.FinalizationRegistry === 'undefined') {
      w.FinalizationRegistry = function FinalizationRegistry() {};
      w.FinalizationRegistry.prototype.register = function () {};
      w.FinalizationRegistry.prototype.unregister = function () {};
    }
    if (w.Element && !Element.prototype.replaceChildren) {
      var rc = function () { while (this.firstChild) this.removeChild(this.firstChild); for (var i = 0; i < arguments.length; i++) { var a = arguments[i]; this.appendChild(typeof a === 'string' ? document.createTextNode(a) : a); } };
      Element.prototype.replaceChildren = rc;
      if (w.DocumentFragment) DocumentFragment.prototype.replaceChildren = rc;
    }
    if (w.Element && !Element.prototype.closest) {
      Element.prototype.closest = function (s) { var e = this; while (e && e.nodeType === 1) { if ((e.matches || e.webkitMatchesSelector).call(e, s)) return e; e = e.parentNode; } return null; };
    }
    var AP = Array.prototype;
    if (!AP.flat) AP.flat = function (d) { d = d === undefined ? 1 : d; var r = []; (function f(a, k) { for (var i = 0; i < a.length; i++) { if (Object.prototype.toString.call(a[i]) === '[object Array]' && k > 0) f(a[i], k - 1); else r.push(a[i]); } })(this, d); return r; };
    if (!AP.flatMap) AP.flatMap = function (fn, th) { return AP.flat.call(AP.map.call(this, fn, th), 1); };
    if (!AP.at) AP.at = function (i) { i = Math.trunc(i) || 0; if (i < 0) i += this.length; return this[i]; };
    if (!String.prototype.at) String.prototype.at = function (i) { i = Math.trunc(i) || 0; if (i < 0) i += this.length; return this.charAt(i) || undefined; };
    if (!Object.fromEntries) Object.fromEntries = function (it) { var o = {}; var a = AP.slice.call(it); for (var i = 0; i < a.length; i++) o[a[i][0]] = a[i][1]; return o; };
    if (!String.prototype.replaceAll) String.prototype.replaceAll = function (s, r) { return this.split(s).join(r); };
    if (w.Promise && !Promise.allSettled) Promise.allSettled = function (ps) { return Promise.all(AP.map.call(ps, function (p) { return Promise.resolve(p).then(function (v) { return { status: 'fulfilled', value: v }; }, function (e) { return { status: 'rejected', reason: e }; }); })); };
    if (!Math.trunc) Math.trunc = function (x) { return x < 0 ? Math.ceil(x) : Math.floor(x); };
  } catch (e) { lastErr = 'polyfill: ' + e; }

  /* ---- status / diagnostics ---- */
  function chromeVer() { var m = /Chrome\/(\d+(\.\d+)*)/.exec(navigator.userAgent); return m ? m[1] : 'unknown'; }
  function webgl2() { try { return !!document.createElement('canvas').getContext('webgl2'); } catch (e) { return false; } }
  function show(reason) {
    if (done || shown) return;
    shown = true;
    var el = document.getElementById('boot-diag'), sp = document.getElementById('boot-spin');
    if (sp) sp.style.display = 'none';
    if (!el) return;
    el.style.display = 'block';
    el.textContent = reason + '\n\nstage: ' + stageName + '\nerror: ' + (lastErr || '-') + '\nChrome/WebView: ' + chromeVer() + '\nWebGL2: ' + (webgl2() ? 'yes' : 'no') + '\nscreen: ' + w.innerWidth + 'x' + w.innerHeight + ' @' + (w.devicePixelRatio || 1) + '\nAndroid UA: ' + navigator.userAgent;
  }
  w.__boot = {
    stage: function (s) { stageName = s; var m = document.getElementById('boot-msg'); if (m) m.setAttribute('data-stage', s); },
    ready: function () { done = true; var b = document.getElementById('boot'); if (b && b.parentNode) b.parentNode.removeChild(b); },
    fail: function (e) { lastErr = String(e && e.stack ? e.stack : e).slice(0, 400); show('Startup error / خطا در اجرا'); }
  };
  w.addEventListener('error', function (ev) { lastErr = (ev.message || 'error') + ' @' + (ev.filename || '').split('/').pop() + ':' + ev.lineno; if (!done) show('JavaScript error / خطای جاوااسکریپت'); });
  w.addEventListener('unhandledrejection', function (ev) { lastErr = 'promise: ' + (ev.reason && ev.reason.message || ev.reason); if (!done) show('Promise error'); });
  setTimeout(function () { show('Slow start (>12s) / بارگذاری طولانی شد'); }, 12000);
})();
