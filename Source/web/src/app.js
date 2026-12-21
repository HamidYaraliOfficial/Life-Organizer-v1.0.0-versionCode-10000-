import { g2j, j2g } from './jalali.js';
import { T, MONTHS, WEEKDAYS } from './i18n.js';

var boot = window.__boot || { stage: function () {}, ready: function () {}, fail: function () {} };
boot.stage('app:start');

var KEY = 'lo.v1';
var VERSION = '1.0.0';
var COLORS = ['#2563EB', '#16A34A', '#9333EA', '#F59E0B', '#E11D48', '#0891B2'];
var HICONS = ['drop', 'bolt', 'book', 'heart', 'sparkle', 'target'];
var MOODS = ['😄', '🙂', '😐', '😕', '😢'];
var PER = { once: 0, daily: 1, weekly: 7, monthly: 30 };

/* ---------- icons ---------- */
var P = {
  home: '<path d="M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
  book: '<path d="M5 4h10a3 3 0 013 3v13H8a3 3 0 01-3-3V4zM5 17a3 3 0 013-3h10"/>',
  more: '<g class="fill"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></g>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  checkc: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  cart: '<path d="M3 4h2.5l2 11h10l2-8H7"/><circle cx="9.5" cy="19.5" r="1"/><circle cx="17" cy="19.5" r="1"/>',
  trash: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',
  flame: '<path d="M12 3c1 4 5 5.5 5 10a5 5 0 01-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z"/>',
  users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.5 2.8-6 6-6s6 2.5 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14c2.5 0 4 2 4 5"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.5 3.5-7 8-7s8 2.5 8 7"/>',
  sliders: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/>',
  chev: '<path d="M9 6l6 6-6 6"/>', chevl: '<path d="M15 6l-6 6 6 6"/>',
  back: '<path d="M15 6l-6 6 6 6"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19"/>',
  moon: '<path d="M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z"/>',
  drop: '<path d="M12 3s6 6.5 6 11a6 6 0 01-12 0c0-4.5 6-11 6-11z"/>',
  bolt: '<path d="M13 2L5 14h6l-1 8 8-12h-6l1-8z"/>',
  heart: '<path d="M12 20s-7-4.6-7-10a4 4 0 017-2.5A4 4 0 0119 10c0 5.4-7 10-7 10z"/>',
  sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16v4M17 18h4"/>',
  laundry: '<rect x="4" y="3" width="16" height="18" rx="3"/><circle cx="12" cy="13" r="4.5"/><path d="M7.5 6.5h.01M10.5 6.5h.01"/>',
  wallet: '<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M16 14.5h2"/>',
  wrench: '<path d="M14 7a4 4 0 004.5 4.8L9 21.3 6.7 19l9.5-9.5A4 4 0 0114 7z"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 01-8 0V4zM8 6H4v1a4 4 0 004 4M16 6h4v1a4 4 0 01-4 4M12 13v4M8 20h8"/>',
  edit: '<path d="M4 20l4-1 11-11-3-3L5 16l-1 4z"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  shield: '<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6l7-3z"/><path d="M9 12l2 2 4-4"/>',
  logo: '<path d="M3 11l9-8 9 8M5.5 10v10h13V10"/><path d="M9 15l2.2 2.2L15.5 13"/>'
};
function ic(k, c) {
  var flip = k === 'chev' || k === 'chevl' || k === 'back' ? ' flip' : '';
  return '<svg class="ic ' + (c || '') + flip + '" viewBox="0 0 24 24" aria-hidden="true">' + (P[k] || '') + '</svg>';
}

/* ---------- state ---------- */
var S, ui = { tab: 'home', sub: null, modal: null, cat: 'all', q: '', sel: null, cm: null };

function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
function isArr(x) { return Object.prototype.toString.call(x) === '[object Array]'; }
function normalize(o) {
  o = o && typeof o === 'object' ? o : {};
  var lang = (navigator.language || 'en').toLowerCase().indexOf('fa') === 0 ? 'fa' : 'en';
  var d = { v: 1, lang: o.lang === 'fa' || o.lang === 'en' ? o.lang : lang, theme: ['system', 'light', 'dark'].indexOf(o.theme) >= 0 ? o.theme : 'system', name: typeof o.name === 'string' ? o.name : '', seeded: !!o.seeded };
  ['events', 'habits', 'shop', 'chores', 'goals', 'diary', 'family'].forEach(function (k) { d[k] = isArr(o[k]) ? o[k] : []; });
  d.habits.forEach(function (h) { if (!h.days || typeof h.days !== 'object') h.days = {}; });
  return d;
}
function load() {
  var raw = null;
  try { raw = localStorage.getItem(KEY); } catch (e) {}
  var o = null;
  try { o = raw ? JSON.parse(raw) : null; } catch (e) { o = null; }
  S = normalize(o);
  if (!S.seeded && !S.habits.length) {
    ['h_water', 'h_exercise', 'h_read', 'h_meditate'].forEach(function (k) { S.habits.push({ id: uid(), title: T[S.lang][k], days: {} }); });
    S.seeded = true;
  }
}
function persist() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

/* ---------- helpers ---------- */
function $(s, r) { return (r || document).querySelector(s); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function t(k, v) {
  var s = T[S.lang][k];
  if (s == null) s = T.en[k];
  if (s == null) s = k;
  if (v) for (var p in v) s = s.replace('{' + p + '}', v[p]);
  return s;
}
function n(x) { x = String(x); return S.lang === 'fa' ? x.replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'.charAt(+d); }) : x; }
function pad(x) { return x < 10 ? '0' + x : '' + x; }
function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function parse(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2], 12); }
function today() { return iso(new Date()); }
function addDays(s, k) { var d = parse(s); d.setDate(d.getDate() + k); return iso(d); }
function diffDays(a, b) { return Math.round((parse(b) - parse(a)) / 864e5); }
function find(arr, id) { for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i]; return null; }
function without(arr, id) { return arr.filter(function (x) { return x.id !== id; }); }
function parts(s) {
  var d = parse(s);
  if (S.lang === 'fa') { var j = g2j(d.getFullYear(), d.getMonth() + 1, d.getDate()); return { y: j[0], m: j[1], d: j[2], wd: d.getDay() }; }
  return { y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate(), wd: d.getDay() };
}
function fmt(s, wd) {
  var p = parts(s), mn = MONTHS[S.lang][p.m - 1], w = WEEKDAYS[S.lang][p.wd], b;
  if (S.lang === 'fa') { b = n(p.d) + ' ' + mn; return wd ? w + ' ' + b : b; }
  b = mn.slice(0, 3) + ' ' + p.d;
  return wd ? w.slice(0, 3) + ', ' + b : b;
}
function fmtFull(s) {
  var p = parts(s), mn = MONTHS[S.lang][p.m - 1];
  return S.lang === 'fa' ? n(p.d) + ' ' + mn + ' ' + n(p.y) : mn + ' ' + p.d + ', ' + p.y;
}
function mStart(cm) {
  if (S.lang === 'fa') { var g = j2g(cm.y, cm.m, 1); return new Date(g[0], g[1] - 1, g[2], 12); }
  return new Date(cm.y, cm.m - 1, 1, 12);
}
function mShift(cm, k) { var m = cm.m + k, y = cm.y; if (m > 12) { m = 1; y++; } else if (m < 1) { m = 12; y--; } return { y: y, m: m }; }
function mDays(cm) { return Math.round((mStart(mShift(cm, 1)) - mStart(cm)) / 864e5); }
function monthOf(s) { var p = parts(s); return { y: p.y, m: p.m }; }
function dateFrom(cm, d) { var g = new Date(mStart(cm).getTime()); g.setDate(g.getDate() + d - 1); return iso(g); }

/* ---------- derived ---------- */
function streak(h) { var d = today(); if (!h.days[d]) d = addDays(d, -1); var c = 0; while (h.days[d]) { c++; d = addDays(d, -1); } return c; }
function weekCount(h) { var c = 0, d = today(); for (var i = 0; i < 7; i++) if (h.days[addDays(d, -i)]) c++; return c; }
function choreDone(c) { if (!c.last) return false; if (c.freq === 'once') return true; return diffDays(c.last, today()) < PER[c.freq]; }
function evSort(a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : (a.time || '99') < (b.time || '99') ? -1 : 1; }
function stats() {
  var td = today(), done = 0, total = 0;
  S.events.forEach(function (e) { if (e.date === td) { total++; if (e.done) done++; } });
  S.habits.forEach(function (h) { total++; if (h.days[td]) done++; });
  S.chores.forEach(function (c) { var d = choreDone(c); if (!d || c.last === td) { total++; if (d) done++; } });
  return { done: done, total: total, pct: total ? Math.round(done / total * 100) : 0 };
}
function goalStats() {
  var l = S.goals.length, sum = 0, d = 0;
  S.goals.forEach(function (g) { sum += g.progress || 0; if ((g.progress || 0) >= 100) d++; });
  return { total: l, done: d, pct: l ? Math.round(sum / l) : 0 };
}

/* ---------- UI atoms ---------- */
function bar(p, c) { return '<div class="bar"><i style="width:' + Math.max(0, Math.min(100, p)) + '%;--c:' + (c || 'var(--pri)') + '"></i></div>'; }
function ring(p, big) {
  var C = 213.6;
  return '<div class="ring' + (big ? ' big' : '') + '"><svg viewBox="0 0 80 80"><circle class="tr" cx="40" cy="40" r="34"/><circle class="pg" cx="40" cy="40" r="34" stroke-dasharray="' + (p * C / 100).toFixed(1) + ' ' + C + '" transform="rotate(-90 40 40)"/></svg><b>' + n(p) + '%</b></div>';
}
function avatar(name, color, sz) { var ch = (name || '').trim().charAt(0); return '<span class="av ' + (sz || '') + '" style="background:' + (color || COLORS[0]) + '">' + (ch ? esc(ch.toUpperCase()) : ic('user')) + '</span>'; }
function chk(on, a, k, id) { return '<button class="chk' + (on ? ' on' : '') + '" data-a="' + a + '" data-k="' + k + '" data-id="' + id + '" aria-label="' + t('done') + '">' + (on ? ic('check') : '') + '</button>'; }
function empty(msg) { return '<div class="empty">' + ic('sparkle') + '<p>' + esc(msg) + '</p></div>'; }
function sec(title, right) { return '<div class="sec r"><h2>' + esc(title) + '</h2><span class="sp"></span>' + (right || '') + '</div>'; }
function addBtn(a) { return '<button class="ibtn" data-a="' + a + '" aria-label="' + t('add') + '">' + ic('plus') + '</button>'; }

/* ---------- screens ---------- */
function todayRows() {
  var td = today(), rows = '';
  S.events.filter(function (e) { return e.date === td; }).sort(evSort).forEach(function (e) {
    rows += '<div class="item r">' + chk(e.done, 'tg', 'ev', e.id) + '<div class="tx"><b' + (e.done ? ' class="st"' : '') + '>' + esc(e.title) + '</b><small>' + (e.time ? n(e.time) + ' · ' : '') + t('calendar') + '</small></div><span class="dot" style="background:#2563EB"></span></div>';
  });
  S.habits.forEach(function (h, i) {
    rows += '<div class="item r">' + chk(!!h.days[td], 'tg', 'hb', h.id) + '<div class="tx"><b' + (h.days[td] ? ' class="st"' : '') + '>' + esc(h.title) + '</b><small>' + t('habits') + '</small></div><span class="dot" style="background:' + COLORS[i % 6] + '"></span></div>';
  });
  S.chores.forEach(function (c) {
    var d = choreDone(c);
    if (!d || c.last === td) rows += '<div class="item r">' + chk(d, 'tg', 'ch', c.id) + '<div class="tx"><b' + (d ? ' class="st"' : '') + '>' + esc(c.title) + '</b><small>' + t('homem') + '</small></div><span class="dot" style="background:#F59E0B"></span></div>';
  });
  return rows;
}
function sHome() {
  var st = stats(), h = new Date().getHours();
  var gk = h >= 5 && h < 12 ? 'g_morning' : h < 17 ? 'g_afternoon' : h < 21 ? 'g_evening' : 'g_night';
  var doy = Math.floor((new Date() - new Date(new Date().getFullYear(), 0, 0)) / 864e5);
  var q = T[S.lang].quotes[doy % T[S.lang].quotes.length];
  var tiles = [['calendar', 'go', 'tab:calendar', 'calendar'], ['habits', 'go', 'sub:habits', 'checkc'], ['shop', 'go', 'sub:shop', 'cart'], ['homem', 'go', 'sub:homem', 'home']];
  var rows = todayRows();
  return '<div class="hero r">' + avatar(S.name, COLORS[0], 'lg') + '<div class="tx"><div class="hi">' + t(gk) + (S.name ? (S.lang === 'fa' ? '، ' : ', ') + esc(S.name) : '') + '</div><small>' + t('stay') + '</small></div></div>' +
    '<div class="ovc r">' + '<div class="tx"><small>' + t('overview') + '</small><b class="big">' + fmt(today(), true) + '</b><span>' + (st.total ? t('tasks_done', { a: n(st.done), b: n(st.total) }) : t('no_tasks')) + '</span></div>' + ring(st.pct) + '</div>' +
    '<div class="tiles">' + tiles.map(function (x) { return '<button class="tile" data-a="' + x[1] + '" data-v="' + x[2] + '">' + ic(x[3]) + '<span>' + t(x[0]) + '</span></button>'; }).join('') + '</div>' +
    '<div class="quote">' + ic('sparkle') + '<p>' + esc(q) + '</p></div>' +
    sec(t('today_list')) + (rows ? '<div class="card list">' + rows + '</div>' : empty(t('empty_today')));
}
function sCal() {
  var cm = ui.cm, st = mStart(cm), off = S.lang === 'fa' ? (st.getDay() + 1) % 7 : st.getDay(), nd = mDays(cm), td = today();
  var hasEv = {};
  S.events.forEach(function (e) { hasEv[e.date] = 1; });
  var cells = '', i;
  for (i = 0; i < off; i++) cells += '<i></i>';
  for (i = 1; i <= nd; i++) {
    var d = dateFrom(cm, i);
    cells += '<button class="dy' + (d === ui.sel ? ' sel' : '') + (d === td ? ' today' : '') + (hasEv[d] ? ' has' : '') + '" data-a="cal-sel" data-v="' + d + '">' + n(i) + '</button>';
  }
  var evs = S.events.filter(function (e) { return e.date === ui.sel; }).sort(evSort);
  var list = evs.length ? '<div class="card list">' + evs.map(function (e) {
    var m = e.who ? find(S.family, e.who) : null;
    return '<div class="item r">' + chk(e.done, 'tg', 'ev', e.id) + '<button class="tx lnk" data-a="ev-edit" data-id="' + e.id + '"><b' + (e.done ? ' class="st"' : '') + '>' + esc(e.title) + '</b><small>' + (e.time ? n(e.time) : '') + (m ? ' · ' + esc(m.name) : '') + (e.note ? ' · ' + esc(e.note) : '') + '</small></button></div>';
  }).join('') + '</div>' : empty(t('no_events'));
  return '<div class="card">' + '<div class="mh r"><button class="ibtn" data-a="cal-prev">' + ic('chevl') + '</button><b class="sp c">' + MONTHS[S.lang][cm.m - 1] + ' ' + n(cm.y) + '</b><button class="ibtn" data-a="cal-next">' + ic('chev') + '</button></div>' +
    '<div class="wk">' + T[S.lang].wk.map(function (w) { return '<span>' + w + '</span>'; }).join('') + '</div><div class="grid">' + cells + '</div></div>' +
    sec(t('events_on', { d: fmt(ui.sel) }), '<button class="chipb" data-a="cal-today">' + t('go_today') + '</button>' + addBtn('ev-add')) + list;
}
function sHabits() {
  var td = today(), d = 0;
  S.habits.forEach(function (h) { if (h.days[td]) d++; });
  var best = 0;
  S.habits.forEach(function (h) { best = Math.max(best, streak(h)); });
  var list = S.habits.map(function (h, i) {
    var c = COLORS[i % 6], dots = '';
    for (var k = 6; k >= 0; k--) dots += '<u class="' + (h.days[addDays(td, -k)] ? 'on' : '') + '" style="--c:' + c + '"></u>';
    return '<div class="card hb"><div class="r"><span class="ibox" style="--c:' + c + '">' + ic(HICONS[i % 6]) + '</span><button class="tx lnk" data-a="hb-edit" data-id="' + h.id + '"><b>' + esc(h.title) + '</b><small>' + t('week') + ' ' + n(weekCount(h)) + '/' + n(7) + '</small></button>' + chk(!!h.days[td], 'tg', 'hb', h.id) + '</div>' + bar(weekCount(h) / 7 * 100, c) + '<div class="r meta"><span class="dots">' + dots + '</span><span class="sp"></span><span class="fire">' + ic('flame') + n(streak(h)) + ' ' + t('streak') + '</span></div></div>';
  }).join('');
  return '<div class="ovc r"><div class="tx"><small>' + t('habits_today', { a: n(d), b: n(S.habits.length) }) + '</small><b class="big">' + n(best) + ' ' + t('streak') + '</b><span>' + ic('trophy') + '</span></div>' + ring(S.habits.length ? Math.round(d / S.habits.length * 100) : 0) + '</div>' + (list || empty(t('no_habits')));
}
function sShop() {
  var cats = [['all', t('all')], ['groceries', t('groceries')], ['household', t('household')], ['other', t('other')]];
  var items = S.shop.filter(function (x) { return ui.cat === 'all' || x.cat === ui.cat; });
  var bought = S.shop.filter(function (x) { return x.done; }).length;
  return '<div class="chips scroll">' + cats.map(function (c) { return '<button class="chip' + (ui.cat === c[0] ? ' on' : '') + '" data-a="shop-cat" data-v="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div>' +
    '<div class="addrow r"><input id="shopIn" type="text" maxlength="80" placeholder="' + esc(t('item_ph')) + '" autocomplete="off"><button class="btn" data-a="shop-add">' + t('add') + '</button></div>' +
    (items.length ? '<div class="card list">' + items.map(function (x) {
      return '<div class="item r">' + chk(x.done, 'tg', 'sh', x.id) + '<div class="tx"><b' + (x.done ? ' class="st"' : '') + '>' + esc(x.title) + '</b><small>' + t(x.cat) + '</small></div><button class="ibtn sm" data-a="shop-del" data-id="' + x.id + '" aria-label="' + t('delete') + '">' + ic('trash') + '</button></div>';
    }).join('') + '</div>' : empty(t('no_items'))) +
    (S.shop.length ? '<div class="r foot"><small>' + t('shop_count', { a: n(bought), b: n(S.shop.length) }) + '</small><span class="sp"></span>' + (bought ? '<button class="chipb" data-a="shop-clear">' + t('clear_done') + '</button>' : '') + '</div>' : '');
}
var PRESETS = { clean: ['c_clean', 'sparkle', 'weekly'], laundry: ['c_laundry', 'laundry', 'weekly'], bills: ['c_bills', 'wallet', 'monthly'], maint: ['c_maint', 'wrench', 'monthly'] };
function sHomeM() {
  var d = S.chores.filter(choreDone).length;
  var quick = Object.keys(PRESETS).map(function (k) { return '<button class="tile" data-a="preset" data-v="' + k + '">' + ic(PRESETS[k][1]) + '<span>' + t(PRESETS[k][0]) + '</span></button>'; }).join('');
  var list = S.chores.map(function (c) {
    var dn = choreDone(c), p = PRESETS[c.key];
    return '<div class="item r">' + chk(dn, 'tg', 'ch', c.id) + '<button class="tx lnk" data-a="ch-edit" data-id="' + c.id + '"><b' + (dn ? ' class="st"' : '') + '>' + esc(c.title) + '</b><small>' + t(c.freq) + ' · ' + (dn ? t('done') : t('due')) + '</small></button>' + (p ? '<span class="ibox sm" style="--c:#F59E0B">' + ic(p[1]) + '</span>' : '') + '</div>';
  }).join('');
  return '<div class="ovc home r"><div class="tx"><small>' + t('chores') + '</small><b class="big">' + t('my_home') + '</b><span>' + t('tasks_done', { a: n(d), b: n(S.chores.length) }) + '</span></div>' + ring(S.chores.length ? Math.round(d / S.chores.length * 100) : 0) + '</div>' +
    sec(t('quick_actions')) + '<div class="tiles">' + quick + '</div>' + sec(t('chores'), addBtn('ch-add')) + (list ? '<div class="card list">' + list + '</div>' : empty(t('no_chores')));
}
function sGoals() {
  var gs = goalStats();
  var list = S.goals.map(function (g, i) {
    var c = COLORS[i % 6], p = g.progress || 0;
    return '<div class="card gl"><div class="r"><span class="ibox" style="--c:' + c + '">' + ic(p >= 100 ? 'trophy' : 'target') + '</span><button class="tx lnk" data-a="gl-edit" data-id="' + g.id + '"><b>' + esc(g.title) + '</b><small>' + (g.deadline ? '⏳ ' + fmtFull(g.deadline) : esc(g.note || '')) + '</small></button><b class="pc">' + n(p) + '%</b></div>' + bar(p, c) +
      '<div class="r step"><button class="chipb" data-a="gp" data-id="' + g.id + '" data-d="-10" dir="ltr">−' + n(10) + '</button><span class="sp"></span><button class="chipb pri" data-a="gp" data-id="' + g.id + '" data-d="10" dir="ltr">+' + n(10) + '</button></div></div>';
  }).join('');
  return '<div class="ovc r">' + ring(gs.pct) + '<div class="tx"><small>' + t('my_goals') + '</small><b class="big">' + t('goals_of', { a: n(gs.done), b: n(gs.total) }) + '</b></div></div>' + sec(t('my_goals'), addBtn('gl-add')) + (list || empty(t('no_goals')));
}
function diaryList() {
  var q = ui.q.trim().toLowerCase();
  var es = S.diary.slice().sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : (b.ts || 0) - (a.ts || 0); }).filter(function (e) { return !q || e.text.toLowerCase().indexOf(q) >= 0; });
  if (!es.length) return empty(q ? t('no_match') : t('no_entries'));
  return es.map(function (e) {
    return '<button class="card de" data-a="de-edit" data-id="' + e.id + '"><span class="mood">' + MOODS[e.mood || 1] + '</span><span class="tx"><small>' + fmtFull(e.date) + '</small><b>' + esc(e.text.length > 130 ? e.text.slice(0, 130) + '…' : e.text) + '</b></span></button>';
  }).join('');
}
function sDiary() {
  return '<div class="ovc diary r"><div class="tx"><small>' + t('my_diary') + '</small><b class="big">' + fmtFull(today()) + '</b></div><span class="ibox big">' + ic('edit') + '</span></div>' +
    '<div class="addrow r srch">' + ic('search') + '<input id="dq" type="text" placeholder="' + esc(t('search')) + '" value="' + esc(ui.q) + '" autocomplete="off"></div><div id="dlist">' + diaryList() + '</div>';
}
function sFamily() {
  var td = today(), end = addDays(td, 14);
  var evs = S.events.filter(function (e) { return e.who && e.date >= td && e.date <= end; }).sort(evSort);
  var mem = S.family.map(function (m) { return '<button class="mem" data-a="mem-edit" data-id="' + m.id + '">' + avatar(m.name, m.color, 'lg') + '<b>' + esc(m.name) + '</b><small>' + esc(m.role || '') + '</small></button>'; }).join('');
  return sec(t('members')) + '<div class="members">' + mem + '<button class="mem" data-a="mem-add"><span class="av lg add">' + ic('plus') + '</span><b>' + t('add') + '</b></button></div>' +
    sec(t('fam_cal'), '<button class="chipb pri" data-a="fev-add">' + t('add_fam_event') + '</button>') + '<small class="hint">' + t('next14') + '</small>' +
    (evs.length ? '<div class="card list">' + evs.map(function (e) {
      var m = find(S.family, e.who);
      return '<div class="item r">' + (m ? avatar(m.name, m.color) : '') + '<button class="tx lnk" data-a="ev-edit" data-id="' + e.id + '"><b>' + esc(e.title) + '</b><small>' + fmt(e.date, true) + (e.time ? ' · ' + n(e.time) : '') + '</small></button></div>';
    }).join('') + '</div>' : empty(t('no_fam_events')));
}
function seg(a, cur, opts) { return '<div class="seg">' + opts.map(function (o) { return '<button class="' + (cur === o[0] ? 'on' : '') + '" data-a="' + a + '" data-v="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>'; }
function sSettings() {
  return '<div class="card"><label class="fl" for="nm">' + t('your_name') + '</label><input id="nm" type="text" maxlength="30" value="' + esc(S.name) + '" data-a="name" autocomplete="off"></div>' +
    '<div class="card"><label class="fl">' + t('language') + '</label>' + seg('lang', S.lang, [['fa', 'فارسی'], ['en', 'English']]) + '<label class="fl">' + t('theme') + '</label>' + seg('theme', S.theme, [['system', t('t_system')], ['light', t('t_light')], ['dark', t('t_dark')]]) + '</div>' +
    '<div class="card"><label class="fl" for="bk">' + t('backup') + '</label><small class="hint">' + t('backup_hint') + '</small><textarea id="bk" rows="4" spellcheck="false">' + esc(JSON.stringify(S)) + '</textarea><div class="r btns"><button class="btn ghost" data-a="bk-copy">' + t('copy') + '</button><button class="btn" data-a="bk-restore">' + t('restore') + '</button></div></div>' +
    '<div class="card"><button class="btn ghost wide" data-a="sample">' + t('sample') + '</button><small class="hint">' + t('sample_hint') + '</small><button class="btn dng wide" data-a="reset">' + t('reset') + '</button></div>';
}
function sAbout() {
  return '<div class="card about"><span class="logo">' + ic('logo') + '</span><h2>' + t('app') + '</h2><small>' + t('tagline') + '</small><p>' + t('about_text') + '</p>' +
    '<div class="kv r"><span>' + t('version') + '</span><b>' + n(VERSION) + '</b></div><div class="kv r"><span>' + t('developers') + '</span><b>' + t('dev_names') + '</b></div><div class="kv r"><span></span><b dir="auto">' + t('dev_latin') + '</b></div>' +
    '<div class="kv r"><span>' + ic('shield') + '</span><b>' + t('private') + '</b></div><small>' + t('font_credit') + '</small></div>';
}
function sMore() {
  var items = [['habits', 'checkc'], ['shop', 'cart'], ['homem', 'home'], ['family', 'users'], ['settings', 'sliders'], ['about', 'info']];
  return '<div class="tiles two">' + items.map(function (x) { return '<button class="tile lg" data-a="go" data-v="sub:' + x[0] + '">' + ic(x[1]) + '<span>' + t(x[0]) + '</span></button>'; }).join('') + '</div>';
}

var SCREENS = { home: sHome, calendar: sCal, goals: sGoals, diary: sDiary, more: sMore, habits: sHabits, shop: sShop, homem: sHomeM, family: sFamily, settings: sSettings, about: sAbout };
var HEAD = { calendar: 'ev-add', goals: 'gl-add', diary: 'de-add', habits: 'hb-add', homem: 'ch-add', family: 'mem-add' };
var NAV = [['home', 'home'], ['calendar', 'calendar'], ['goals', 'target'], ['diary', 'book'], ['more', 'more']];

/* ---------- render ---------- */
var lastKey = '';
function render() {
  var d = document.documentElement;
  d.lang = S.lang; d.dir = S.lang === 'fa' ? 'rtl' : 'ltr'; d.setAttribute('data-theme', S.theme);
  var key = ui.tab + '/' + ui.sub, scr = $('#scr'), keep = scr && key === lastKey ? scr.scrollTop : 0;
  var cur = ui.sub || ui.tab, head;
  if (ui.sub) head = '<button class="ibtn" data-a="back" aria-label="' + t('close') + '">' + ic('back') + '</button><h1>' + t(cur) + '</h1><span class="sp"></span>' + (HEAD[cur] ? addBtn(HEAD[cur]) : '');
  else if (ui.tab === 'home') head = '<span class="logo sm">' + ic('logo') + '</span><h1>' + t('app') + '</h1><span class="sp"></span>';
  else head = '<h1>' + t(cur) + '</h1><span class="sp"></span>' + (HEAD[cur] ? addBtn(HEAD[cur]) : '');
  var nav = NAV.map(function (x) { return '<button class="nv' + (ui.tab === x[0] ? ' on' : '') + '" data-a="go" data-v="tab:' + x[0] + '">' + ic(x[1]) + '<span>' + t(x[0]) + '</span></button>'; }).join('');
  $('#app').innerHTML = '<div class="shell"><header class="top r">' + head + '</header><main class="scr" id="scr">' + SCREENS[cur]() + '</main><nav class="nav">' + nav + '</nav></div>';
  var s2 = $('#scr'); if (s2) s2.scrollTop = keep;
  lastKey = key;
  drawModal();
}
function toast(msg) {
  var el = $('#toast'); el.textContent = msg; el.className = 'show';
  clearTimeout(toast.h); toast.h = setTimeout(function () { el.className = ''; }, 2200);
}
function go(v) {
  var p = v.split(':');
  if (p[0] === 'tab') { ui.tab = p[1]; ui.sub = null; if (p[1] === 'calendar') { ui.sel = ui.sel || today(); ui.cm = monthOf(ui.sel); } }
  else { ui.tab = 'more'; ui.sub = p[1]; }
  render();
}

/* ---------- modal / forms ---------- */
function dateField(f) {
  var v = f.v || (f.opt ? '' : today()), p = v ? parts(v) : { y: monthOf(today()).y, m: 0, d: 1 }, cy = monthOf(today()).y, i, ds = '', ms = '', ys = '';
  for (i = 1; i <= 31; i++) ds += '<option value="' + i + '"' + (i === p.d ? ' selected' : '') + '>' + n(i) + '</option>';
  if (f.opt) ms += '<option value="0"' + (!v ? ' selected' : '') + '>—</option>';
  for (i = 1; i <= 12; i++) ms += '<option value="' + i + '"' + (i === p.m ? ' selected' : '') + '>' + MONTHS[S.lang][i - 1] + '</option>';
  for (i = cy - 2; i <= cy + 8; i++) ys += '<option value="' + i + '"' + (i === p.y ? ' selected' : '') + '>' + n(i) + '</option>';
  return '<div class="dtf" id="f_' + f.k + '" data-opt="' + (f.opt ? 1 : 0) + '"><select class="dd">' + ds + '</select><select class="dm">' + ms + '</select><select class="dy2">' + ys + '</select></div>';
}
function readDate(k) {
  var box = $('#f_' + k), d = +$('.dd', box).value, m = +$('.dm', box).value, y = +$('.dy2', box).value;
  if (!m) return '';
  var cm = { y: y, m: m }; d = Math.min(d, mDays(cm));
  return dateFrom(cm, d);
}
function drawModal() {
  var m = ui.modal, box = $('#modal');
  if (!m) { box.innerHTML = ''; return; }
  var body = '', btns;
  if (m.confirm) {
    btns = '<span class="sp"></span><button class="btn ghost" data-a="m-close">' + t('cancel') + '</button><button class="btn dng" data-a="m-yes">' + t('yes') + '</button>';
  } else {
    (m.fields || []).forEach(function (f) {
      var id = 'f_' + f.k, v = f.v == null ? '' : f.v, lab = '<label class="fl" for="' + id + '">' + esc(f.label) + '</label>';
      if (f.type === 'date') body += '<label class="fl">' + esc(f.label) + '</label>' + dateField(f);
      else if (f.type === 'textarea') body += lab + '<textarea id="' + id + '" rows="' + (f.rows || 4) + '" placeholder="' + esc(f.ph || '') + '">' + esc(v) + '</textarea>';
      else if (f.type === 'select') body += lab + '<select id="' + id + '">' + f.opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === v ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>';
      else if (f.type === 'range') body += lab + '<div class="r rg"><input id="' + id + '" type="range" min="0" max="100" step="5" value="' + (v || 0) + '" data-a="rg"><b id="' + id + '_o">' + n(v || 0) + '%</b></div>';
      else if (f.type === 'chips') body += '<label class="fl">' + esc(f.label) + '</label><div class="chips" id="' + id + '" data-v="' + esc(v) + '">' + f.opts.map(function (o) { return '<button type="button" class="chip' + (String(o[0]) === String(v) ? ' on' : '') + '" data-a="chip" data-v="' + esc(o[0]) + '">' + o[1] + '</button>'; }).join('') + '</div>';
      else body += lab + '<input id="' + id + '" type="' + (f.type || 'text') + '" value="' + esc(v) + '" maxlength="' + (f.max || 120) + '" placeholder="' + esc(f.ph || '') + '" autocomplete="off">';
    });
    btns = (m.onDel ? '<button class="btn dng" data-a="m-del">' + t('delete') + '</button>' : '') + '<span class="sp"></span><button class="btn ghost" data-a="m-close">' + t('cancel') + '</button><button class="btn" data-a="m-save">' + t('save') + '</button>';
  }
  box.innerHTML = '<div class="ov"><div class="sheet" role="dialog"><h3>' + esc(m.title) + '</h3>' + body + '<div class="btns r">' + btns + '</div></div></div>';
}
function openForm(cfg) {
  ui.modal = cfg; drawModal();
  var f = $('#f_title');
  if (f && !f.value) setTimeout(function () { f.focus(); }, 60);
}
function closeModal() { ui.modal = null; drawModal(); }
function ask(msg, fn) { ui.modal = { title: msg, confirm: fn }; drawModal(); }
function saveModal() {
  var m = ui.modal, vals = {};
  m.fields.forEach(function (f) {
    var el = $('#f_' + f.k);
    if (f.type === 'date') vals[f.k] = readDate(f.k);
    else if (f.type === 'chips') vals[f.k] = el.getAttribute('data-v');
    else vals[f.k] = (el.value || '').replace(/^\s+|\s+$/g, '');
    if (f.type === 'range') vals[f.k] = +vals[f.k];
  });
  if (m.req && !vals[m.req]) { toast(t('required')); return; }
  m.onSave(vals);
  persist(); ui.modal = null; render();
}
function famOpts() { return [['', t('nobody')]].concat(S.family.map(function (m) { return [m.id, m.name]; })); }
function evForm(id, date, who) {
  var e = id ? find(S.events, id) : { date: date || ui.sel || today(), time: '', title: '', note: '', who: who || '' };
  openForm({
    title: t(id ? 'edit_event' : 'add_event'), req: 'title',
    fields: [{ k: 'title', label: t('title'), v: e.title }, { k: 'date', type: 'date', label: t('date'), v: e.date }, { k: 'time', type: 'time', label: t('time'), v: e.time }, { k: 'who', type: 'select', label: t('who'), v: e.who, opts: famOpts() }, { k: 'note', type: 'textarea', rows: 2, label: t('note'), v: e.note }],
    onSave: function (v) { if (id) Object.assign(e, v); else { v.id = uid(); v.done = false; S.events.push(v); ui.sel = v.date; ui.cm = monthOf(v.date); } },
    onDel: id ? function () { S.events = without(S.events, id); } : null
  });
}
function simpleForm(arr, id, tkey, fields, mk) {
  var e = id ? find(arr, id) : mk();
  openForm({
    title: t(tkey), req: fields[0].k,
    fields: fields.map(function (f) { var c = Object.assign({}, f); c.v = e[f.k]; return c; }),
    onSave: function (v) { if (id) Object.assign(e, v); else { v.id = uid(); arr.push(Object.assign(mk(), v)); } },
    onDel: id ? function () { var i = arr.indexOf(e); arr.splice(i, 1); } : null
  });
}
function diaryForm(id) {
  var e = id ? find(S.diary, id) : { date: today(), mood: 1, text: '' };
  openForm({
    title: t(id ? 'edit_entry' : 'new_entry'), req: 'text',
    fields: [{ k: 'date', type: 'date', label: t('date'), v: e.date }, { k: 'mood', type: 'chips', label: t('mood'), v: String(e.mood), opts: MOODS.map(function (m, i) { return [i, m]; }) }, { k: 'text', type: 'textarea', rows: 6, label: t('write_here'), v: e.text }],
    onSave: function (v) { v.mood = +v.mood; v.date = v.date || today(); if (id) Object.assign(e, v); else { v.id = uid(); v.ts = Date.now(); S.diary.push(v); } },
    onDel: id ? function () { S.diary = without(S.diary, id); } : null
  });
}

/* ---------- actions ---------- */
function toggle(k, id) {
  var td = today(), o;
  if (k === 'ev') { o = find(S.events, id); o.done = !o.done; }
  else if (k === 'hb') { o = find(S.habits, id); if (o.days[td]) delete o.days[td]; else o.days[td] = 1; }
  else if (k === 'sh') { o = find(S.shop, id); o.done = !o.done; }
  else if (k === 'ch') { o = find(S.chores, id); o.last = choreDone(o) ? null : td; }
}
function sample() {
  var td = today(), fa = S.lang === 'fa', i;
  var L = function (f, e) { return fa ? f : e; };
  if (!S.family.length) {
    [[L('من', 'Me'), L('اصلی', 'Main')], [L('سارا', 'Sara'), L('همسر', 'Wife')], [L('علی', 'Ali'), L('پسر', 'Son')], [L('زهرا', 'Zahra'), L('دختر', 'Daughter')]].forEach(function (m, k) { S.family.push({ id: uid(), name: m[0], role: m[1], color: COLORS[k % 6] }); });
  }
  var fm = S.family;
  S.events.push({ id: uid(), date: td, time: '09:00', title: L('جلسهٔ کاری', 'Work Meeting'), note: '', who: '', done: true }, { id: uid(), date: td, time: '14:00', title: L('باشگاه', 'Gym Workout'), note: '', who: '', done: false }, { id: uid(), date: td, time: '19:00', title: L('شام خانوادگی', 'Family Dinner'), note: '', who: fm[0].id, done: false }, { id: uid(), date: addDays(td, 3), time: '17:30', title: L('تولد علی', 'Ali’s birthday party'), note: '', who: fm[2] ? fm[2].id : '', done: false });
  S.habits.forEach(function (h, k) { for (i = 0; i < [5, 4, 3, 7][k % 4]; i++) h.days[addDays(td, -i - (k === 1 ? 1 : 0))] = 1; });
  [['groceries', L('شیر', 'Milk'), 1], ['groceries', L('نان', 'Bread'), 1], ['groceries', L('میوه', 'Fresh fruits'), 0], ['groceries', L('سبزیجات', 'Vegetables'), 0], ['household', L('مایع ظرفشویی', 'Detergent'), 0], ['household', L('دستمال کاغذی', 'Toilet paper'), 0]].forEach(function (x) { S.shop.push({ id: uid(), cat: x[0], title: x[1], done: !!x[2] }); });
  Object.keys(PRESETS).forEach(function (k, j) { S.chores.push({ id: uid(), key: k, title: t(PRESETS[k][0]), freq: PRESETS[k][2], last: j === 1 ? td : null }); });
  [[L('یادگیری برنامه‌نویسی اندروید', 'Learn Android Development'), 60], [L('سفر به اروپا', 'Travel to Europe'), 35], [L('پس‌انداز ۵٬۰۰۰ دلار', 'Save $5,000'), 80], [L('دویدن نیم‌ماراتن', 'Run a half marathon'), 100]].forEach(function (g) { S.goals.push({ id: uid(), title: g[0], progress: g[1], deadline: '', note: '' }); });
  S.diary.push({ id: uid(), date: td, mood: 0, text: L('امروز روز پربازدهی بود. حس خیلی خوبی دارم!', 'Today was a productive day. Feeling great!'), ts: Date.now() }, { id: uid(), date: addDays(td, -1), mood: 1, text: L('منتظر آخر هفته هستم و برنامه‌ریزی برای پیاده‌روی.', 'Looking forward to the weekend and a long walk.'), ts: Date.now() - 1 });
}
function act(a, el) {
  var id = el.getAttribute('data-id'), v = el.getAttribute('data-v');
  switch (a) {
    case 'go': go(v); return;
    case 'back': ui.sub = null; render(); return;
    case 'tg': toggle(el.getAttribute('data-k'), id); break;
    case 'cal-prev': ui.cm = mShift(ui.cm, -1); break;
    case 'cal-next': ui.cm = mShift(ui.cm, 1); break;
    case 'cal-today': ui.sel = today(); ui.cm = monthOf(ui.sel); break;
    case 'cal-sel': ui.sel = v; break;
    case 'ev-add': evForm(null, ui.sel); return;
    case 'ev-edit': evForm(id); return;
    case 'fev-add': evForm(null, today(), S.family[0] ? S.family[0].id : ''); return;
    case 'hb-add': simpleForm(S.habits, null, 'new_habit', [{ k: 'title', label: t('title') }], function () { return { days: {} }; }); return;
    case 'hb-edit': simpleForm(S.habits, id, 'edit_habit', [{ k: 'title', label: t('title') }], function () { return { days: {} }; }); return;
    case 'shop-cat': ui.cat = v; break;
    case 'shop-add': {
      var inp = $('#shopIn'), tx = (inp.value || '').replace(/^\s+|\s+$/g, '');
      if (!tx) { inp.focus(); return; }
      S.shop.push({ id: uid(), title: tx, cat: ui.cat === 'all' ? 'groceries' : ui.cat, done: false });
      persist(); render(); $('#shopIn').focus(); return;
    }
    case 'shop-del': S.shop = without(S.shop, id); break;
    case 'shop-clear': S.shop = S.shop.filter(function (x) { return !x.done; }); break;
    case 'preset':
      if (S.chores.some(function (c) { return c.key === v; })) { toast(t('already')); return; }
      S.chores.push({ id: uid(), key: v, title: t(PRESETS[v][0]), freq: PRESETS[v][2], last: null }); toast(t('added')); break;
    case 'ch-add': case 'ch-edit': {
      var fr = [['once', t('once')], ['daily', t('daily')], ['weekly', t('weekly')], ['monthly', t('monthly')]];
      simpleForm(S.chores, a === 'ch-edit' ? id : null, a === 'ch-edit' ? 'edit_chore' : 'new_chore', [{ k: 'title', label: t('title') }, { k: 'freq', type: 'select', label: t('repeat'), opts: fr }], function () { return { title: '', freq: 'weekly', last: null }; }); return;
    }
    case 'gl-add': case 'gl-edit':
      simpleForm(S.goals, a === 'gl-edit' ? id : null, a === 'gl-edit' ? 'edit_goal' : 'new_goal', [{ k: 'title', label: t('title') }, { k: 'progress', type: 'range', label: t('progress') }, { k: 'deadline', type: 'date', opt: true, label: t('deadline') }, { k: 'note', label: t('note') }], function () { return { title: '', progress: 0, deadline: '', note: '' }; }); return;
    case 'gp': { var g = find(S.goals, id); g.progress = Math.max(0, Math.min(100, (g.progress || 0) + (+el.getAttribute('data-d')))); break; }
    case 'de-add': diaryForm(null); return;
    case 'de-edit': diaryForm(id); return;
    case 'mem-add': case 'mem-edit':
      simpleForm(S.family, a === 'mem-edit' ? id : null, a === 'mem-edit' ? 'edit_member' : 'new_member', [{ k: 'name', label: t('name'), max: 30 }, { k: 'role', label: t('role'), max: 30 }], function () { return { name: '', role: '', color: COLORS[S.family.length % 6] }; }); return;
    case 'lang': S.lang = v; ui.cm = monthOf(ui.sel || today()); break;
    case 'theme': S.theme = v; break;
    case 'bk-copy': {
      var ta = $('#bk'); ta.focus(); ta.select();
      try { document.execCommand('copy'); toast(t('copied')); } catch (e) {}
      return;
    }
    case 'bk-restore': {
      try {
        var o = JSON.parse($('#bk').value);
        if (!o || typeof o !== 'object' || !isArr(o.events)) throw new Error('bad');
        S = normalize(o); S.seeded = true; persist(); toast(t('restored'));
      } catch (e) { toast(t('bad_backup')); return; }
      break;
    }
    case 'sample': sample(); toast(t('sample_done')); break;
    case 'reset': ask(t('reset_ask'), function () { var l = S.lang; S = normalize({ lang: l, seeded: true }); toast(t('reset_done')); }); return;
    case 'chip': {
      var box = el.parentNode; box.setAttribute('data-v', v);
      [].forEach.call(box.children, function (c) { c.className = 'chip' + (c === el ? ' on' : ''); });
      return;
    }
    case 'm-close': closeModal(); return;
    case 'm-save': saveModal(); return;
    case 'm-del': { var mm = ui.modal; ask(t('ask_del'), function () { mm.onDel(); }); return; }
    case 'm-yes': { var cf = ui.modal.confirm; cf(); persist(); ui.modal = null; render(); return; }
    default: return;
  }
  persist(); render();
}

/* ---------- events ---------- */
document.addEventListener('click', function (e) {
  var tg = e.target;
  if (tg.className === 'ov') { closeModal(); return; }
  var el = tg.closest ? tg.closest('[data-a]') : null;
  if (!el || el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') return;
  act(el.getAttribute('data-a'), el);
});
document.addEventListener('input', function (e) {
  var el = e.target;
  if (el.getAttribute('data-a') === 'rg') { var o = $('#' + el.id + '_o'); if (o) o.textContent = n(el.value) + '%'; }
  else if (el.id === 'dq') { ui.q = el.value; $('#dlist').innerHTML = diaryList(); }
});
document.addEventListener('change', function (e) {
  var el = e.target;
  if (el.getAttribute('data-a') === 'name') { S.name = el.value.replace(/^\s+|\s+$/g, ''); persist(); }
});
document.addEventListener('keydown', function (e) {
  if (e.key === 'Enter' && e.target.id === 'shopIn') act('shop-add', e.target);
});
function onHide() { persist(); }
window.addEventListener('pagehide', onHide);
document.addEventListener('visibilitychange', function () { if (document.hidden) onHide(); });

/* ---------- bridge for the Android shell ---------- */
var booted = false;
window.__ic = {
  back: function () {
    if (!booted) return 'busy';
    if (ui.modal) { closeModal(); return 'menu'; }
    if (ui.sub) { ui.sub = null; render(); return 'menu'; }
    if (ui.tab !== 'home') { ui.tab = 'home'; render(); return 'menu'; }
    return 'exit';
  },
  pause: onHide
};

/* ---------- start ---------- */
try {
  boot.stage('app:load');
  load();
  persist();
  ui.sel = today(); ui.cm = monthOf(ui.sel);
  boot.stage('app:render');
  render();
  booted = true;
  boot.ready();
} catch (err) { boot.fail(err); }
