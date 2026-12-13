(function () {
"use strict";
/* ==========================================================================================
   Learning hub, part 1: loading, saved progress and counting.
   Everything lives in one page (index.html) so that the browser keeps one set of saved data,
   and every script is loaded with a <script> tag because a page opened from disk cannot fetch().
   ========================================================================================== */
var HUB = window.HUB = window.HUB || {};
HUB.packs = HUB.packs || {};
HUB.content = HUB.content || {};
HUB.searchData = HUB.searchData || {};
HUB.pack = function (p) { indexPack(p); HUB.packs[p.id] = p; };
HUB.put = function (module, chunk, map) { HUB.content[module + '/' + chunk] = map; };
HUB.search = function (module, arr) { HUB.searchData[module] = arr; };

var MODULES_DIR = 'modules/';  // built modules live in modules/<section>/<module>/ (or legacy modules/<module>/)
var MODULES = [];            // what each listed module says about itself (manifest.js), A to Z by name
var MODULE_PATHS = {};       // module id -> relative path under modules/, e.g. "<section>/<id>" or "<id>"
var MODULE_FOLDERS = {};     // module id -> section folder name (e.g. "coding-languages"), or "" if flat
var BROKEN = [];             // module paths the hub found in modules/ whose manifest.js did not load
var FOUND = null;            // the module paths Module control found in modules/ in this visit (Reload modules also wrote them into hub/modules.js); null = use hub/modules.js (and the list this browser remembers)
HUB.manifests = HUB.manifests || {};
HUB.manifest = function (m) { HUB.manifests[m.id] = m; };
var KEY = 'learnhub.v1';
var IS_WEB = location.protocol === 'http:' || location.protocol === 'https:';
var root = document.documentElement;

function $(s, r) { return (r || document).querySelector(s); }
function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
function esc(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function el(tag, cls, text) {
  var e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}
function manifest(id) {
  for (var i = 0; i < MODULES.length; i++) if (MODULES[i].id === id) return MODULES[i];
  return null;
}
var DEFAULT_SECTION = 'Software';
var SECTION_ORDER = ['software', 'coding-languages', 'games', 'life-skills'];
function isSectionFolderName(name) {
  return typeof name === 'string' && !!name && name.charAt(0) !== '.' && name.charAt(0) !== '_' && !/[\/\\<>:"|?*]/.test(name);
}
function parseModuleEntry(entry) {
  var s = String(entry || '').replace(/^\/+|\/+$/g, '');
  if (!s) return null;
  var parts = s.split('/');
  if (parts.length === 1 && /^[a-z0-9][a-z0-9-]*$/.test(parts[0])) {
    return { entry: parts[0], section: '', id: parts[0] };
  }
  if (parts.length === 2 && isSectionFolderName(parts[0]) && /^[a-z0-9][a-z0-9-]*$/.test(parts[1])) {
    return { entry: parts[0] + '/' + parts[1], section: parts[0], id: parts[1] };
  }
  return null;
}
function entryId(x) {
  var p = parseModuleEntry(x);
  return p ? p.id : '';
}
function encodePath(p) {
  return String(p || '').split('/').map(encodeURIComponent).join('/');
}
function moduleRel(id) {
  return MODULE_PATHS[id] || id;
}
function moduleBase(id) {
  return MODULES_DIR + encodePath(moduleRel(id));
}
function fixModulePaths(id, html) {
  if (!html || !id) return html;
  var base = moduleBase(id) + '/';
  var escId = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  var re = new RegExp('(\\b(?:src|href|poster)=["\'])modules/(?:[^/"\'<>]+/)?' + escId + '/', 'g');
  var out = html.replace(re, '$1' + base);
  /* GitHub Pages / online mode: point remote-backed local-copies elements directly at their online URL */
  out = out.replace(/<[^>]+data-remote=(["'])([^"']+)\1[^>]*>/gi, function (tag, q, remote) {
    return tag.replace(/\bsrc=(["'])[^"']*\/local-copies\/[^"']*\1/i, 'src=' + q + remote + q);
  });
  return out;
}
function sectionSlug(name) {
  return String(name || DEFAULT_SECTION).trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'other';
}
function folderTitle(name) {
  if (!name) return DEFAULT_SECTION;
  if (/[A-Z ]/.test(name)) return name.replace(/[_-]+/g, ' ').trim();
  return name.split(/[-_]+/).filter(Boolean).map(function (w) {
    return w.charAt(0).toUpperCase() + w.slice(1);
  }).join(' ') || DEFAULT_SECTION;
}
function moduleSection(T) {
  var folder = T ? (MODULE_FOLDERS[T.id] || '') : '';
  var declared = T && typeof T.section === 'string' ? T.section.trim() : '';
  if (folder) {
    if (declared && sectionSlug(declared) === sectionSlug(folder)) return declared;
    return folderTitle(folder);
  }
  return declared || DEFAULT_SECTION;
}
function groupedSections() {
  var map = {}, list = [];
  MODULES.forEach(function (T) {
    var name = moduleSection(T), id = sectionSlug(name);
    if (!map[id]) {
      map[id] = { id: id, title: name, modules: [] };
      list.push(map[id]);
    }
    map[id].modules.push(T);
  });
  list.sort(function (a, b) {
    var ia = SECTION_ORDER.indexOf(a.id), ib = SECTION_ORDER.indexOf(b.id);
    if (ia >= 0 && ib >= 0) return ia - ib;
    if (ia >= 0) return -1;
    if (ib >= 0) return 1;
    return a.title.localeCompare(b.title, undefined, { sensitivity: 'base', numeric: true });
  });
  return list;
}
function findSection(slug) {
  if (!slug) return null;
  var secs = groupedSections();
  for (var i = 0; i < secs.length; i++) if (secs[i].id === slug) return secs[i];
  return null;
}
function lum(hex) {
  var m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
  if (!m) return 0;
  var n = parseInt(m[1], 16), c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(function (v) {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function onColor(hex) { return lum(hex) > 0.38 ? '#0b0b0b' : '#ffffff'; }
function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }

/* ---------------------------------------------------------------- loading */
var loading = {};
function loadScript(src) {
  if (loading[src]) return loading[src];
  loading[src] = new Promise(function (resolve, reject) {
    var s = document.createElement('script');
    s.src = src;
    s.charset = 'utf-8';
    s.onload = function () { resolve(); };
    s.onerror = function () { delete loading[src]; reject(new Error('Could not load ' + src)); };
    document.head.appendChild(s);
  });
  return loading[src];
}
/* The module folders a browser with no folder picker (Firefox, Safari) was shown once: Module control > "Choose the modules folder" keeps their
   names in this browser. They are added to the list in hub/modules.js; a name whose folder is gone is skipped like any other. */
function savedModuleIds() {
  try {
    var a = JSON.parse((typeof Store !== 'undefined' && Store.pref('moduleList')) || '[]');
    return Array.isArray(a) ? a.map(parseModuleEntry).filter(Boolean).map(function (p) { return p.entry; }) : [];
  } catch (e) { return []; }
}
function listedModuleIds() { return FOUND || (window.HUB_MODULE_IDS || []).concat(savedModuleIds()); }
function loadManifests() {
  var raw = listedModuleIds(), seenEntry = {}, parsed = [], prevPaths = MODULE_PATHS;
  raw.forEach(function (item) {
    var p = parseModuleEntry(item);
    if (p && !seenEntry[p.entry]) { seenEntry[p.entry] = true; parsed.push(p); }
  });
  return Promise.all(parsed.map(function (p) {
    var src = MODULES_DIR + encodePath(p.entry) + '/manifest.js';
    return loadScript(src).then(function () { return HUB.manifests[p.id] || null; }, function () { return null; });
  })).then(function (list) {
    MODULES = []; BROKEN = []; MODULE_PATHS = {}; MODULE_FOLDERS = {};
    var seenId = {};
    list.forEach(function (m, i) {
      var p = parsed[i];
      if (m) {
        if (seenId[m.id]) return;
        seenId[m.id] = true;
        if (prevPaths[m.id] && prevPaths[m.id] !== p.entry) {
          delete HUB.packs[m.id];
          delete HUB.searchData[m.id];
          if (HUB.linkData) delete HUB.linkData[m.id];
          Object.keys(HUB.content).forEach(function (k) { if (k.indexOf(m.id + '/') === 0) delete HUB.content[k]; });
        }
        MODULE_PATHS[m.id] = p.entry;
        MODULE_FOLDERS[m.id] = p.section;
        MODULES.push(m);
      } else if (FOUND) BROKEN.push(p.entry);            // the folder is there but does not load
      else if (window.console) console.warn('Learning hub: modules/' + p.entry + ' is listed in hub/modules.js but did not load; it is skipped');   // a name whose folder was deleted is not an error
    });
    MODULES.sort(function (a, b) { return String(a.title).localeCompare(String(b.title), undefined, { sensitivity: 'base', numeric: true }) || (a.id < b.id ? -1 : 1); });   // by name, whatever the order in hub/modules.js
  });
}
function loadPack(id) {
  if (HUB.packs[id]) return Promise.resolve(HUB.packs[id]);
  var base = moduleBase(id);
  return loadScript(base + '/pack.js').then(function () {
    if (!HUB.packs[id]) throw new Error(base + '/pack.js did not describe the module');
    return HUB.packs[id];
  });
}
function loadChunk(module, name) {
  var k = module + '/' + name;
  function fixed(raw) {
    var out = {};
    Object.keys(raw || {}).forEach(function (key) { out[key] = fixModulePaths(module, raw[key]); });
    return out;
  }
  if (HUB.content[k]) return Promise.resolve(fixed(HUB.content[k]));
  return loadScript(moduleBase(module) + '/content/' + name + '.js').then(function () { return fixed(HUB.content[k] || {}); });
}
function indexPack(P) {
  P.pageById = {}; P.chOfPage = {}; P.chById = {}; P.partOfCh = {};
  if (P.docs) {
    P.docs.parts.forEach(function (part) {
      part.chapters.forEach(function (ch) {
        ch.pages = (ch.pages || []).filter(function (pg) { return pg.id !== 'offline'; });
        P.chById[ch.id] = ch;
        P.partOfCh[ch.id] = part;
        P.chOfPage['c-' + ch.id] = ch;
        ch.pages.forEach(function (pg) { P.pageById[pg.id] = pg; P.chOfPage[pg.id] = ch; });
      });
    });
    P.readOrder = P.docs.order.filter(function (id) { return P.pageById[id]; });
  }
  P.secById = {}; P.itemById = {}; P.secOfItem = {}; P.seq = [];
  if (P.guide) {
    P.guide.sections.forEach(function (s) {
      P.secById[s.id] = s;
      s.items.forEach(function (it) { P.itemById[it.id] = it; P.secOfItem[it.id] = s; P.seq.push(it); });
    });
  }
}

/* ---------------------------------------------------------------- saved progress
   One JSON object holds everything:
     modules[<module>].done  { "e:3.7": time, "d:basics": time, "k:L03:2": time }   e = exercise, d = docs page, k = lesson checkpoint
     modules[<module>].last  where the reader was last
     modules[<module>].trev  the time this module's progress (ticks, place) last changed. A module's progress file is compared by this one,
                         so switching to light mode, or ticking in another module, never makes a copy look newer than a file with newer ticks.
     prefs               { mac: "on", theme: "dark", anim: "off", "tab:<module>": "guide", lastBackup: time }
     undo                a copy of modules from just before the last reset or load
     rev                 the time of the last save of anything; when copies disagree the newest one wins
     trev                the time the progress of any module last changed (only a fallback for a module saved before modules had a trev of their own)

   It is written to three places at once, because browsers are not equally reliable with pages opened from a folder:
     localStorage    the main copy; other open tabs hear about changes through it
     IndexedDB       a second copy that survives when localStorage turns out empty (this happens now and then with local files)
     sessionStorage  a copy for this tab, so a reload never starts from nothing
   On start the newest copy is used and the others are brought up to date. If the browser refuses all storage, the same
   object is kept in window.name, which survives a reload of the tab, and the page says so.

   Every module also has a progress file of its own, progress/<module>-progress.js next to index.html (see 15-file.js). The page reads
   them when it opens: each is loaded with a <script> tag (which works from a folder in every browser) and sets
   window.HUB_PROGRESS[<module>]. Where the browser allows, the page rewrites the files after every change. A file holds the ticks and
   the place of one module, not the preferences. If its rev is newer than that module's trev here, its ticks replace the browser's. */
var Store = (function () {
  var state = null, lsOK = true, ssOK = true, idbOK = true, idbBusy = false, idbNext = null, lateFn = null, saveFns = [], fileCopies = {}, savedHere = {};
  var IDB_NAME = 'learnhub', IDB_STORE = 's', PROGRESS_DIR = 'progress', ID_RE = /^[a-z0-9][a-z0-9-]*$/;

  function blank() { return { v: 1, rev: 0, modules: {}, prefs: {}, undo: null }; }
  function parse(raw) {
    if (!raw) return null;
    try {
      var o = JSON.parse(raw);
      return o && typeof o === 'object' && o.modules && typeof o.modules === 'object' ? o : null;
    } catch (e) { return null; }
  }
  function revOf(o) { return (o && o.rev) || 0; }
  function trevOf(o) { return (o && (o.trev || o.rev)) || 0; }      // copies from before trev existed count as changed at their rev
  function copy(o) { return JSON.parse(JSON.stringify(o)); }
  function cleanDone(d) {                // only the keys the hub itself writes, each with a time
    var nd = {};
    Object.keys(d || {}).forEach(function (k) { if (/^[edk]:/.test(k)) nd[k] = Number(d[k]) || 1; });
    return nd;
  }
  function cleanModules(src) {             // { module: { done, last } } from a backup or a progress file; a rev in the entry becomes the module's trev
    var out = {};
    Object.keys(src || {}).forEach(function (id) {
      var t = src[id] || {};
      out[id] = { done: cleanDone(t.done) };
      if (typeof t.last === 'string' && t.last) out[id].last = t.last;
      if (Number(t.rev)) out[id].trev = Number(t.rev);
    });
    return out;
  }
  function ttrev(o, id) {                // when this module's progress last changed in that copy (0: it has none)
    var t = o && o.modules && o.modules[id];
    if (!t) return 0;
    if (t.trev) return t.trev;
    return (t.last || Object.keys(t.done || {}).length) ? trevOf(o) : 0;      // saved before modules had their own trev: the last change of anything
  }
  function readFileCopies() {            // what each module's progress file said when the page opened
    var all = window.HUB_PROGRESS, out = {};
    if (!all || typeof all !== 'object') return out;
    Object.keys(all).forEach(function (id) {
      var o = all[id];
      if (!o || typeof o !== 'object' || o.app !== 'learning-hub' || !o.done || typeof o.done !== 'object') return;
      out[id] = { rev: Number(o.rev) || 0, done: cleanDone(o.done), last: typeof o.last === 'string' ? o.last : '' };
    });
    return out;
  }
  function withFiles(o) {                // a module's file wins over a copy whose ticks for that module are older than the file's
    Object.keys(fileCopies).forEach(function (id) {
      var f = fileCopies[id];
      if (f.rev > ttrev(o, id)) {
        o.modules[id] = { done: copy(f.done), trev: f.rev };
        if (f.last) o.modules[id].last = f.last;
        o.rev = Math.max(o.rev || 0, f.rev);
        o.trev = Math.max(trevOf(o), f.rev);
      }
    });
    return o;
  }
  function moduleIds() {                   // the modules in hub/modules.js, and any module the browser holds progress for
    var out = [];
    (window.HUB_MODULE_IDS || []).map(entryId).concat(state ? Object.keys(state.modules) : []).forEach(function (id) {
      if (typeof id === 'string' && ID_RE.test(id) && out.indexOf(id) < 0) out.push(id);
    });
    return out;
  }
  function touch(id) {                   // this module's progress has just changed
    var t = module(id);
    t.trev = Math.max(Date.now(), (t.trev || 0) + 1);
  }
  function progressObject(id) {          // what one module's progress file holds; null while nothing has ever been ticked in it
    var t = state.modules[id];
    if (!t || (!Object.keys(t.done || {}).length && !t.last && !t.trev)) return null;
    var o = { app: 'learning-hub', v: 1, module: id, rev: ttrev(state, id), saved: new Date().toISOString(), done: copy(t.done || {}) };
    if (t.last) o.last = t.last;
    return o;
  }
  function fileHead(id) {                // the builder writes the same text into the blank file it puts in the progress folder (no braces: parseBackup looks for the first)
    return '/* Learning Hub progress: ' + id + '.\n' +
      '   The hub rewrites this file each time you tick something in this module and reads it when it opens, so keep it in the progress folder next to index.html.\n' +
      '   It is plain text: copy it to back up this module\'s progress or to carry it to another computer (put it in the progress folder there).\n' +
      '   It is a .js file only so that a page opened from a folder can read it. */\n';
  }
  function fileText(id) {                // the whole text of progress/<id>-progress.js
    var o = progressObject(id);
    return fileHead(id) + 'window.HUB_PROGRESS = window.HUB_PROGRESS || {};\nwindow.HUB_PROGRESS[' + JSON.stringify(id) + '] = ' + (o ? JSON.stringify(o, null, 1) : 'null') + ';\n';
  }
  function fileSig(id) {                 // changes when, and only when, the file's content would ('' while the module has nothing to write)
    var t = state.modules[id];
    if (!t) return '';
    var d = t.done || {}, keys = Object.keys(d).sort();
    if (!keys.length && !t.last) return t.trev ? 'empty' : '';
    return keys.map(function (k) { return k + '=' + d[k]; }).join(',') + '|' + (t.last || '');
  }
  /* Which progress files are out of date. Where the page cannot rewrite the files itself (Firefox, Safari) the person saves them by hand;
     this says which files hold different ticks from the browser's copy, comparing with what each file said when the page opened (fileCopies)
     and with what was handed over as a download in this visit (savedHere). Only the ticks count: the place ("last") changes with every
     page visited and is not worth a warning. A file put in the progress folder is read on the next visit and is then no longer out of date. */
  function tickSig(done) {
    return Object.keys(done || {}).sort().map(function (k) { return k + '=' + done[k]; }).join(',');
  }
  function outOfDate(ids) {
    return (ids || moduleIds()).filter(function (id) {
      var now = tickSig(state.modules[id] && state.modules[id].done), onDisk = tickSig(fileCopies[id] && fileCopies[id].done);
      return now !== onDisk && !(id in savedHere && savedHere[id] === now);
    });
  }
  function loadProgressFiles() {         // every listed module's file, with a <script> tag; a missing file is fine (the module has no progress yet)
    if (IS_WEB) return Promise.resolve();
    var ids = (window.HUB_MODULE_IDS || []).map(entryId).filter(function (id, i, a) { return typeof id === 'string' && ID_RE.test(id) && a.indexOf(id) === i; });
    var all = Promise.all(ids.map(function (id) {
      return loadScript(PROGRESS_DIR + '/' + id + '-progress.js').then(function () {}, function () {});
    }));
    return Promise.race([all, new Promise(function (resolve) { setTimeout(resolve, 1500); })]);
  }
  function newest(list) {
    var best = null;
    list.forEach(function (o) { if (o && (!best || revOf(o) > revOf(best))) best = o; });
    return best;
  }
  function fix(o) { o.modules = o.modules || {}; o.prefs = o.prefs || {}; return o; }

  function readLS() { try { return parse(localStorage.getItem(KEY)); } catch (e) { lsOK = false; return null; } }
  function readSS() { try { return parse(sessionStorage.getItem(KEY)); } catch (e) { ssOK = false; return null; } }
  function readName() { try { return window.name.indexOf('learnhub:') === 0 ? parse(window.name.slice(9)) : null; } catch (e) { return null; } }
  function putLS(raw) { try { localStorage.setItem(KEY, raw); lsOK = true; } catch (e) { lsOK = false; } }
  function putSS(raw) { try { sessionStorage.setItem(KEY, raw); ssOK = true; } catch (e) { ssOK = false; } }

  function idbOpen(cb) {
    var done = false;
    function fin(db) { if (!done) { done = true; cb(db); } }
    try {
      var rq = indexedDB.open(IDB_NAME, 1);
      rq.onupgradeneeded = function () { rq.result.createObjectStore(IDB_STORE); };
      rq.onsuccess = function () { fin(rq.result); };
      rq.onerror = rq.onblocked = function () { fin(null); };
    } catch (e) { fin(null); }
  }
  function idbRead(cb) {
    idbOpen(function (db) {
      if (!db) { idbOK = false; cb(null); return; }
      try {
        var g = db.transaction(IDB_STORE, 'readonly').objectStore(IDB_STORE).get(KEY);
        g.onsuccess = function () { db.close(); cb(parse(g.result)); };
        g.onerror = function () { db.close(); idbOK = false; cb(null); };
      } catch (e) { idbOK = false; cb(null); }
    });
  }
  function idbWrite(raw) {          // one write at a time; while one is running only the newest text waits
    idbNext = raw;
    if (idbBusy) return;
    idbBusy = true;
    (function next() {
      var r = idbNext;
      idbNext = null;
      if (r == null) { idbBusy = false; return; }
      idbOpen(function (db) {
        if (!db) { idbOK = false; idbBusy = false; return; }
        try {
          var tx = db.transaction(IDB_STORE, 'readwrite');
          tx.objectStore(IDB_STORE).put(r, KEY);
          tx.oncomplete = function () { db.close(); idbOK = true; next(); };
          tx.onerror = tx.onabort = function () { db.close(); idbOK = false; next(); };
        } catch (e) { idbOK = false; idbBusy = false; }
      });
    })();
  }
  function bring(best, seen) {      // bring every copy that is older or missing up to date
    var raw = JSON.stringify(best);
    if (!seen.ls || revOf(seen.ls) !== revOf(best)) putLS(raw);
    if (!seen.ss || revOf(seen.ss) !== revOf(best)) putSS(raw);
    if (!seen.idb || revOf(seen.idb) !== revOf(best)) idbWrite(raw);
  }

  function init(ready) {            // the progress files are read first (they are small, and local), then the browser's copies
    loadProgressFiles().then(function () { start(ready); });
  }
  function start(ready) {
    var seen = { ls: readLS(), ss: readSS(), idb: null }, fired = false, timer;
    var local = newest([seen.ls, seen.ss, !seen.ls && !seen.ss && !lsOK && !ssOK ? readName() : null]);
    fileCopies = readFileCopies();
    state = withFiles(fix(local ? copy(local) : blank()));
    function fire() { if (!fired) { fired = true; clearTimeout(timer); ready(); } }
    timer = setTimeout(fire, 1500);          // never wait long for the second copy
    idbRead(function (o) {
      seen.idb = o;
      var best = newest([state.rev ? state : null, o]);
      if (best && best !== state) {
        state = withFiles(fix(copy(best)));
        if (fired && lateFn) lateFn();       // the second copy turned up after the page had started
      }
      if (best) bring(state, seen);
      fire();
    });
  }
  function save(what) {                 // what: 'done' (the default: ticks, resets, loads), 'last' (the place) or 'pref' (a setting)
    state.rev = Math.max(Date.now(), revOf(state) + 1);
    if (what !== 'pref') state.trev = state.rev;
    var raw = JSON.stringify(state);
    putLS(raw);
    putSS(raw);
    idbWrite(raw);
    if (!lsOK && !ssOK) { try { window.name = 'learnhub:' + raw; } catch (e) { /* ignore */ } }
    saveFns.forEach(function (fn) { try { fn(what || 'done'); } catch (e) { /* a listener must never break saving */ } });
  }
  function module(id) {
    var t = state.modules[id];
    if (!t) t = state.modules[id] = { done: {} };
    if (!t.done) t.done = {};
    return t;
  }
  return {
    init: init,
    onLate: function (fn) { lateFn = fn; },
    onSave: function (fn) { saveFns.push(fn); },       // told after every save, with what kind of change it was
    fileIds: moduleIds,                                   // the modules that have (or may get) a progress file
    fileRev: function (id) { return fileCopies[id] ? fileCopies[id].rev : 0; },       // the rev of the file read when the page opened (0: none, or empty)
    trev: function (id) { return ttrev(state, id); },
    fileText: fileText,
    fileSig: fileSig,
    filesOutOfDate: outOfDate,                           // of these module ids (default: all), the ones whose progress file holds different ticks from the browser's copy
    filesSaved: function (ids) { ids.forEach(function (id) { savedHere[id] = tickSig(state.modules[id] && state.modules[id].done); }); },   // those files were handed over as downloads
    adoptFile: function (obj) {        // progress files were read from a folder: each module whose ticks there are newer than ours is taken. Returns those modules.
      if (!obj || obj.app !== 'learning-hub' || !obj.modules || typeof obj.modules !== 'object') return [];
      var clean = cleanModules(obj.modules), ids = Object.keys(clean).filter(function (id) { return (clean[id].trev || 0) > ttrev(state, id); });
      if (!ids.length) return [];
      this.snapshot('loaded progress files');
      ids.forEach(function (id) { state.modules[id] = clean[id]; });
      save('done');
      return ids;
    },
    isBlankFile: function (text) {     // a progress file nothing has been ticked in yet
      return /HUB_PROGRESS\s*\[\s*"[^"]+"\s*\]\s*=\s*null\s*;/.test(String(text || ''));
    },
    parseBackup: function (text) {     // a backup (.json) or a progress file (.js): one object with a "modules" map, or null
      var s = String(text || ''), o = null;
      try { o = JSON.parse(s); } catch (e) {
        var a = s.search(/\{\s*"app"\s*:/), b = s.lastIndexOf('}');
        if (a < 0) a = s.indexOf('{');
        if (a >= 0 && b > a) { try { o = JSON.parse(s.slice(a, b + 1)); } catch (e2) { o = null; } }
      }
      if (!o || typeof o !== 'object' || o.app !== 'learning-hub') return null;
      if (o.modules && typeof o.modules === 'object') return o;                                        // a backup that holds every module
      if (typeof o.module === 'string' && o.module && o.done && typeof o.done === 'object') {          // the progress file of one module
        var modules = {};
        modules[o.module] = { done: o.done, last: o.last || '', rev: Number(o.rev) || 0 };
        return { app: o.app, v: o.v, saved: o.saved, modules: modules };
      }
      return null;
    },
    mergeBackups: function (list) {    // several parsed files as one: every module once, taken from the newest file that has it
      var out = { app: 'learning-hub', v: 1, saved: '', modules: {}, files: list.length };
      list.forEach(function (o) {
        if (o.saved && (!out.saved || Date.parse(o.saved) > Date.parse(out.saved))) out.saved = o.saved;
        Object.keys(o.modules).forEach(function (id) {
          var t = o.modules[id] || {}, cur = out.modules[id], r = Number(t.rev) || 0, cr = cur ? Number(cur.rev) || 0 : -1;
          if (!cur || r > cr || (r === cr && Object.keys(t.done || {}).length > Object.keys(cur.done || {}).length)) out.modules[id] = t;
        });
      });
      return out;
    },
    adopt: function (raw) {         // another tab saved: take its copy if it is newer
      var o = parse(raw);
      if (!o || revOf(o) <= revOf(state)) return false;
      state = fix(o);
      putSS(JSON.stringify(o));
      return true;
    },
    save: save,
    module: module,
    all: function () { return state; },
    unsaved: function () { return !lsOK && !idbOK; },
    isDone: function (id, key) { return !!module(id).done[key]; },
    set: function (id, key, on) {
      var d = module(id).done;
      if (on) { if (!d[key]) d[key] = Date.now(); } else delete d[key];
      touch(id);
      save();
    },
    toggle: function (id, key) {
      var on = !module(id).done[key];
      this.set(id, key, on);
      return on;
    },
    pref: function (k) { return state.prefs[k]; },
    setPref: function (k, v) { state.prefs[k] = v; save('pref'); },
    setLast: function (id, route) { var t = module(id); if (t.last !== route) { t.last = route; touch(id); save('last'); } },
    snapshot: function (label) { state.undo = { at: Date.now(), label: label, modules: copy(state.modules) }; },
    undo: function () {
      if (!state.undo) return false;
      var before = Object.keys(state.modules);
      state.modules = state.undo.modules;
      state.undo = null;
      before.forEach(function (id) { if (!state.modules[id]) state.modules[id] = { done: {} }; });     // a module that had nothing then is empty now, not unknown: its file must not bring the ticks back
      Object.keys(state.modules).forEach(touch);
      save();
      return true;
    },
    undoInfo: function () { return state.undo; },
    reset: function (id, scope) {          // scope: all | guide | docs
      var t = module(id), prefixes = scope === 'guide' ? ['e:', 'k:'] : scope === 'docs' ? ['d:'] : null;
      if (!prefixes) { state.modules[id] = { done: {} }; }
      else {
        Object.keys(t.done).forEach(function (k) {
          if (prefixes.some(function (p) { return k.indexOf(p) === 0; })) delete t.done[k];
        });
        if (scope === 'guide') delete t.lastGuide;
        if (scope === 'docs') delete t.lastDocs;
      }
      touch(id);
      save();
    },
    exportAll: function () {
      var out = { app: 'learning-hub', v: 1, saved: new Date().toISOString(), modules: {} };
      Object.keys(state.modules).forEach(function (id) {
        var t = state.modules[id];
        if (t && ((t.done && Object.keys(t.done).length) || t.last)) out.modules[id] = { done: copy(t.done || {}), last: t.last || '' };
      });
      return out;
    },
    importAll: function (obj, mode) {      // mode: replace | merge
      Object.keys(obj.modules || {}).forEach(function (id) {
        var src = obj.modules[id] || {}, done = src.done || {}, t = module(id);
        if (mode === 'replace') { t.done = {}; if (src.last) t.last = src.last; else delete t.last; }
        else if (src.last && !t.last) { t.last = src.last; }
        Object.keys(done).forEach(function (k) {
          if (typeof k === 'string' && /^[edk]:/.test(k) && !t.done[k]) t.done[k] = Number(done[k]) || Date.now();
        });
        touch(id);
      });
      save();
    },
    countKeys: function (id) { return Object.keys(module(id).done).length; }
  };
})();

/* ---------------------------------------------------------------- counting
   A count spec is  kind[:id][@module]  with kind  all | guide | docs | sec | ch.
   Only ids that the module still lists are counted, so progress saved for a page that no longer exists never shows. */
var curModule = '';
function counts(id) {
  var M = manifest(id), done = Store.module(id).done, d = 0, g = 0;
  if (!M) return { docs: 0, docsTotal: 0, guide: 0, guideTotal: 0, done: 0, total: 0 };
  M.docs.forEach(function (p) { if (done['d:' + p]) d++; });
  M.guide.forEach(function (p) { if (done['e:' + p]) g++; });
  return { docs: d, docsTotal: M.docs.length, guide: g, guideTotal: M.guide.length, done: d + g, total: M.docs.length + M.guide.length };
}
function countSpec(spec, cur) {
  var at = spec.indexOf('@'), module = cur;
  if (at >= 0) { module = spec.slice(at + 1); spec = spec.slice(0, at); }
  var c = spec.split(':'), kind = c[0], id = c[1], k, P, done, n = 0, tot = 0;
  if (kind === 'all') { k = counts(module); return { done: k.done, total: k.total }; }
  if (kind === 'guide') { k = counts(module); return { done: k.guide, total: k.guideTotal }; }
  if (kind === 'docs') { k = counts(module); return { done: k.docs, total: k.docsTotal }; }
  P = HUB.packs[module];
  if (!P) return { done: 0, total: 0 };
  done = Store.module(module).done;
  if (kind === 'sec' && P.secById[id]) {
    P.secById[id].items.forEach(function (it) { tot++; if (done['e:' + it.id]) n++; });
  } else if (kind === 'ch' && P.chById[id]) {
    P.chById[id].pages.forEach(function (pg) { if (pg.track !== false) { tot++; if (done['d:' + pg.id]) n++; } });
  }
  return { done: n, total: tot };
}
function pct(c) { return c.total ? Math.round((1000 * c.done) / c.total) / 10 : 0; }
function pctText(c) {
  if (!c.total || !c.done) return '0%';
  var p = (100 * c.done) / c.total;
  return p < 1 ? '<1%' : Math.floor(p) + '%';
}

/* the exercise to do next: the first one not done after the one finished most recently (so skipping ahead is respected) */
function nextExercise(P) {
  if (!P.seq.length) return null;
  var done = Store.module(P.id).done, last = -1, ts = 0, i;
  P.seq.forEach(function (it, n) { var t = done['e:' + it.id]; if (t && t >= ts) { ts = t; last = n; } });
  for (i = last + 1; i < P.seq.length; i++) if (!done['e:' + P.seq[i].id]) return P.seq[i];
  for (i = 0; i < P.seq.length; i++) if (!done['e:' + P.seq[i].id]) return P.seq[i];
  return null;
}
function nextPage(P) {
  if (!P.readOrder) return null;
  var done = Store.module(P.id).done, tracked = P.readOrder.filter(function (id) { return P.pageById[id].track !== false; }), last = -1, ts = 0, i;
  tracked.forEach(function (id, n) { var t = done['d:' + id]; if (t && t >= ts) { ts = t; last = n; } });
  for (i = last + 1; i < tracked.length; i++) if (!done['d:' + tracked[i]]) return P.pageById[tracked[i]];
  for (i = 0; i < tracked.length; i++) if (!done['d:' + tracked[i]]) return P.pageById[tracked[i]];
  return null;
}

/* ==========================================================================================
   Learning hub, part 1b: the progress files (progress/<module>-progress.js, in a folder next to index.html).
   The page always READS them: each file is loaded with a <script> tag when the page opens, which works from a folder in every browser
   (the Store in 10-core.js merges them in). WRITING a file from a web page is only possible in browsers that have the File System
   Access API (Chrome, Edge and other Chromium browsers), and only after the person has picked a folder once. This part does that:
   it remembers the folder, asks the browser for permission again when a new session needs it, and rewrites the file of every module
   whose progress changed. Without it the hub works exactly as before; nothing here is required.

   Which folder: the person normally picks the hub folder (the one with index.html); the files then go into the progress folder inside
   it, which is created if it is missing. Picking any other folder ("a different folder") makes the files go straight into that folder.

   mode   unsupported  the browser cannot write files from a page
          off          it can, but no folder has been chosen
          on           the folder is chosen and the browser allows writing: every change is written (250 ms after a tick)
          allow        the folder is remembered, but this session has to be allowed again; the next tick asks
          denied       the browser says no to writing there
          lost         the folder (or the hub inside it) cannot be found any more
   ========================================================================================== */
var FileLink = (function () {
  var DIRNAME = 'progress';
  var mode = 'unsupported', root = null, dir = null, kind = 'hub', folder = '', wrote = 0, err = '', remembered = true;
  var writing = false, dirty = false, timer = null, asking = false, refused = false, lastSig = {}, tries = 0;
  var listeners = [], adoptListeners = [];

  function supported() { return typeof window.showDirectoryPicker === 'function' && window.isSecureContext !== false; }
  function emit() { listeners.forEach(function (fn) { try { fn(); } catch (e) { /* a listener must not stop the others */ } }); }
  function emitAdopt(ids) { adoptListeners.forEach(function (fn) { try { fn(ids); } catch (e) { /* same */ } }); }
  function fileName(id) { return id + '-progress.js'; }
  function label() { return kind === 'hub' ? ((root && root.name) || 'hub') + '/' + DIRNAME : ((root && root.name) || 'folder'); }

  /* the chosen folder is kept in IndexedDB (a folder handle can be stored there), in a database of its own: { kind, handle } */
  function dbOpen(cb) {
    var done = false;
    function fin(db) { if (!done) { done = true; cb(db); } }
    try {
      var rq = indexedDB.open('learnhub-file', 1);
      rq.onupgradeneeded = function () { rq.result.createObjectStore('h'); };
      rq.onsuccess = function () { fin(rq.result); };
      rq.onerror = rq.onblocked = function () { fin(null); };
    } catch (e) { fin(null); }
  }
  function dbGet(cb) {
    dbOpen(function (db) {
      if (!db) { cb(null); return; }
      try {
        var g = db.transaction('h', 'readonly').objectStore('h').get('dir');
        g.onsuccess = function () { db.close(); cb(g.result || null); };
        g.onerror = function () { db.close(); cb(null); };
      } catch (e) { cb(null); }
    });
  }
  function dbPut(rec, cb) {
    dbOpen(function (db) {
      if (!db) { cb(false); return; }
      try {
        var tx = db.transaction('h', 'readwrite');
        tx.objectStore('h').put(rec, 'dir');
        tx.oncomplete = function () { db.close(); cb(true); };
        tx.onerror = tx.onabort = function () { db.close(); cb(false); };
      } catch (e) { cb(false); }          // a handle that cannot be stored: the folder is kept for this visit only
    });
  }
  function dbDel(cb) {
    dbOpen(function (db) {
      if (!db) { cb(); return; }
      try {
        var tx = db.transaction('h', 'readwrite');
        tx.objectStore('h').delete('dir');
        tx.oncomplete = tx.onerror = tx.onabort = function () { db.close(); cb(); };
      } catch (e) { cb(); }
    });
  }

  /* asking the browser: queryPermission never shows anything; requestPermission shows the browser's own question and needs a
     click or a key press that has just happened */
  function perm(h, ask) {
    var o = { mode: 'readwrite' };
    if (typeof h.queryPermission !== 'function') return Promise.resolve('granted');
    return h.queryPermission(o).then(function (p) {
      if (p === 'granted' || !ask || typeof h.requestPermission !== 'function') return p;
      return h.requestPermission(o);
    });
  }
  function userActive() { return !navigator.userActivation || navigator.userActivation.isActive; }

  /* the folder the files are in: the progress folder inside the hub folder, or the folder that was picked */
  function resolveDir(r, k) { return k === 'hub' ? r.getDirectoryHandle(DIRNAME, { create: true }) : Promise.resolve(r); }
  function looksLikeHub(h) {
    return h.getFileHandle('index.html').then(function () { return h.getDirectoryHandle('hub'); }).then(function () { return true; }, function () { return false; });
  }
  /* the progress files that are in a folder, as one object for Store.adoptFile (or null) */
  function readFolder(d) {
    var found = [];
    return Store.fileIds().reduce(function (p, id) {
      return p.then(function () {
        return d.getFileHandle(fileName(id)).then(function (fh) { return fh.getFile(); }).then(function (f) { return f.text(); }).then(function (t) {
          var o = Store.parseBackup(t);
          if (o) found.push(o);
        }, function () { /* not there, or not readable: the module simply has no file yet */ });
      });
    }, Promise.resolve()).then(function () { return found.length ? Store.mergeBackups(found) : null; });
  }
  function took(ids) { ids.forEach(function (id) { lastSig[id] = Store.fileSig(id); }); }          // the files of these modules now say what the browser says

  function goOn(readFirst) {            // the folder may be written to now
    return resolveDir(root, kind).then(function (d) {
      dir = d;
      return readFirst ? readFolder(d) : null;
    }).then(function (obj) {
      var ids = obj ? Store.adoptFile(obj) : [];
      took(ids);
      mode = 'on'; err = ''; refused = false; tries = 0;
      emit();
      if (ids.length) emitAdopt(ids);
      schedule(0);                       // anything that changed while the folder was not allowed goes in now
    });
  }
  function applyPerm(p, fromAsk) {
    if (p === 'granted') { goOn(kind === 'custom').catch(fail); return; }       // files in the hub's own progress folder were read when the page opened; any other folder is read now
    mode = p === 'denied' ? 'denied' : 'allow';
    if (fromAsk) refused = true;         // asked and not allowed: do not ask again on every tick
    emit();
  }
  function ask() {
    if (!root || asking) return Promise.resolve();
    asking = true;
    return perm(root, true).then(function (p) { asking = false; applyPerm(p, true); }, function (e) { asking = false; fail(e); });
  }
  function fail(e) {
    var n = e && e.name;
    if (n === 'NotAllowedError' || n === 'SecurityError') mode = 'allow';        // the permission went away (a new session, or it was taken back)
    else if (n === 'NotFoundError' || n === 'TypeMismatchError') mode = 'lost';
    else err = (e && e.message) || String(e);
    emit();
  }

  /* writing: one write at a time, always the newest text; while one runs, a change only marks the files as out of date */
  function schedule(ms) {
    clearTimeout(timer);
    timer = setTimeout(function () { flush(false); }, ms);
  }
  function stale(id) { return Store.fileSig(id) !== (lastSig[id] || ''); }
  function writeOne(id, text) {
    return dir.getFileHandle(fileName(id), { create: true }).then(function (fh) {
      return fh.createWritable().then(function (w) {
        return w.write(text).then(function () { return w.close(); }, function (e) {
          try { w.abort(); } catch (x) { /* already closed */ }
          throw e;
        });
      });
    });
  }
  function flush(force) {
    clearTimeout(timer);
    timer = null;
    if (!dir || mode !== 'on') return Promise.resolve();
    if (writing) { dirty = true; return Promise.resolve(); }
    var ids = Store.fileIds().filter(function (id) { return force || stale(id); });
    if (!ids.length) return Promise.resolve();
    writing = true;
    dirty = false;
    var failed = null;
    return ids.reduce(function (p, id) {
      return p.then(function () {
        if (failed || !dir) return;
        var sig = Store.fileSig(id), text = Store.fileText(id);
        return writeOne(id, text).then(function () { lastSig[id] = sig; }, function (e) { failed = e; });
      });
    }, Promise.resolve()).then(function () {
      if (!failed) { wrote = Date.now(); err = ''; tries = 0; return; }
      var n = failed.name;
      if (n === 'NotAllowedError' || n === 'SecurityError' || n === 'NotFoundError' || n === 'TypeMismatchError') fail(failed);
      else { err = failed.message || String(failed); if (++tries < 3) dirty = true; }          // a file another program holds for a moment: try again
    }).then(function () {
      writing = false;
      if (dirty && mode === 'on') schedule(tries ? 3000 * tries : 0);
      emit();
    });
  }
  /* Store tells us after every save which kind of change it was: a tick ('done'), the place ('last') or a setting ('pref') */
  function changed(what) {
    if (what === 'pref' || (mode !== 'on' && mode !== 'allow')) return;
    if (!Store.fileIds().some(stale)) return;
    if (mode === 'allow') {
      if (what === 'done' && !refused && !asking && userActive()) ask();      // the tick that has just happened is the click the browser wants
      return;
    }
    schedule(what === 'done' ? 250 : 2000);
  }

  function init() {
    // what each module's file said when the page opened is current if it is at least as new as the browser's copy; a file that is older
    // than the browser's copy has to be rewritten, and a module with no file has nothing to rewrite until it has ticks
    Store.fileIds().forEach(function (id) {
      var fr = Store.fileRev(id), tr = Store.trev(id);
      lastSig[id] = fr > 0 ? (fr >= tr ? Store.fileSig(id) : 'stale') : '';
    });
    Store.onSave(changed);
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden' && timer) flush(false); });
    window.addEventListener('pagehide', function () { if (timer) flush(false); });
    if (!supported()) { mode = 'unsupported'; emit(); return; }
    mode = 'off';
    dbGet(function (rec) {
      if (!rec || !rec.handle || rec.handle.kind !== 'directory') { emit(); return; }
      root = rec.handle;
      kind = rec.kind === 'custom' ? 'custom' : 'hub';
      folder = label();
      perm(root, false).then(function (p) { applyPerm(p, false); }, fail);
    });
  }

  /* The paths of the module folders in modules/ that hold a manifest.js (either <section>/<module> inside a section folder, or legacy <module>),
     read from the hub folder the person opened to the page (null when not possible). Used only by Module control's Reload modules. */
  function listModules() {
    if (mode !== 'on' || kind !== 'hub' || !root || typeof root.getDirectoryHandle !== 'function') return Promise.resolve(null);
    return root.getDirectoryHandle('modules').then(function (md) {
      var entries = [], it = md.values(), checks = [];
      function scanSection(secDir, secName) {
        var sit = secDir.values(), schecks = [];
        function sstep() {
          return sit.next().then(function (sr) {
            if (sr.done) return null;
            var se = sr.value;
            if (se.kind === 'directory' && /^[a-z0-9][a-z0-9-]*$/.test(se.name)) {
              schecks.push(se.getFileHandle('manifest.js').then(function () { entries.push(secName + '/' + se.name); }, function () { /* not a module */ }));
            }
            return sstep();
          });
        }
        return sstep().then(function () { return Promise.all(schecks); });
      }
      function step() {
        return it.next().then(function (r) {
          if (r.done) return null;
          var e = r.value;
          if (e.kind === 'directory' && isSectionFolderName(e.name)) {
            checks.push(e.getFileHandle('manifest.js').then(function () {
              if (/^[a-z0-9][a-z0-9-]*$/.test(e.name)) entries.push(e.name);
            }, function () {
              return scanSection(e, e.name);
            }));
          }
          return step();
        });
      }
      return step().then(function () { return Promise.all(checks); }).then(function () { return entries.sort(); });
    }).then(function (n) { return n; }, function (e) {
      return e && e.name === 'NotFoundError' ? [] : null;      // no modules folder at all: no modules; anything else: not known
    });
  }

  /* Write hub/modules.js (the list the hub loads on every visit) from the folders found in modules/. Same text as the builder writes. */
  function saveModuleList(names) {
    if (mode !== 'on' || kind !== 'hub' || !root) return Promise.resolve(false);
    var text = '/* The modules in the hub. Each entry is a module folder in the modules folder (modules/<section>/<module>/, or legacy modules/<module>/).\n' +
      '   The front page groups them by section folder and lists them A to Z by name, whatever the order here. This file is rewritten by the builder (build_hub.py)\n' +
      '   and by Reload modules in Module control on the front page; you never need to edit it. */\n' +
      'window.HUB_MODULE_IDS = ' + JSON.stringify(names) + ';\n';
    return root.getDirectoryHandle('hub').then(function (hd) { return hd.getFileHandle('modules.js', { create: true }); })
      .then(function (fh) { return fh.createWritable(); })
      .then(function (w) { return w.write(text).then(function () { return w.close(); }); })
      .then(function () { return true; }, function () { return false; });
  }

  /* the person chooses the folder (must be called straight from a click). hub: they are asked for the hub folder, and it is checked;
     otherwise any folder will do (and if it turns out to be the hub folder, that is what it is taken for) */
  function connect(hub) {
    if (!supported()) return Promise.resolve({ ok: false, error: 'This browser cannot write files by itself.' });
    var picked = null, k = hub ? 'hub' : 'custom', d = null, adopted = [];
    return window.showDirectoryPicker({ id: hub ? 'learning-hub' : 'learning-hub-progress', mode: 'readwrite' }).then(function (h) {
      picked = h;
      return looksLikeHub(h);
    }).then(function (isHub) {
      if (hub && !isHub) throw new Error('That folder is not the hub folder. Pick the folder that holds index.html and the hub folder, or choose “Use a different folder”.');
      if (isHub) k = 'hub';
      return resolveDir(picked, k);
    }).then(function (dd) {
      d = dd;
      return readFolder(d);              // progress files in that folder with newer ticks than this browser has
    }).then(function (obj) {
      adopted = obj ? Store.adoptFile(obj) : [];
      root = picked; dir = d; kind = k; folder = label(); mode = 'on'; err = ''; refused = false; tries = 0; remembered = true;
      lastSig = {}; took(adopted);
      dbPut({ kind: k, handle: picked }, function (ok) { remembered = ok; emit(); });
      return flush(true).then(function () { return { ok: mode === 'on' && !err, adopted: adopted, error: err, kind: k }; });
    }).catch(function (e) {
      if (e && e.name === 'AbortError') return { ok: false, cancelled: true };
      err = (e && e.message) || String(e);
      emit();
      return { ok: false, error: err };
    });
  }
  /* the person allows writing again (must be called straight from a click) */
  function allow() {
    refused = false;
    return ask();
  }
  function stop() {
    clearTimeout(timer);
    root = null; dir = null; folder = ''; err = ''; refused = false; kind = 'hub'; lastSig = {};
    mode = supported() ? 'off' : 'unsupported';
    dbDel(function () { emit(); });
    emit();
  }

  return {
    init: init,
    connect: connect,
    allow: allow,
    stop: stop,
    flushNow: function () { return flush(true); },
    listModules: listModules,
    saveModuleList: saveModuleList,
    onChange: function (fn) { listeners.push(fn); },
    onAdopt: function (fn) { adoptListeners.push(fn); },          // told when files in a folder had newer progress than the browser: fn(module ids)
    isOn: function () { return mode === 'on'; },
    info: function () { return { mode: mode, kind: kind, folder: folder, wrote: wrote, err: err, remembered: remembered, dir: DIRNAME }; }
  };
})();

/* ==========================================================================================
   Learning hub, part 2: what each page looks like. Every function returns an HTML string;
   the numbers and ticks inside are filled in afterwards by paint() from the saved progress.
   ========================================================================================== */
function href(module, route) { return '#/' + module + (route ? '/' + route : ''); }
function bar(spec, label, cls) {
  return '<div class="bar' + (cls ? ' ' + cls : '') + '" role="progressbar" aria-label="' + esc(label) + '" aria-valuemin="0" aria-valuenow="0" aria-valuemax="0" data-bar="' + spec + '"><i></i></div>';
}
/* A module's documentation can be reference only (module.json: "docs": {"track": false}): its pages then carry no ticks and
   no read counts, just "N pages" and plain bullets. The guide keeps the progress. */
function docsTracked(P) { return !!P.docs && P.readOrder.some(function (id) { return P.pageById[id].track !== false; }); }
function pagesText(n) { return plural(n, 'page', 'pages'); }
function emblemHtml(T) {
  if (T.emblem) {
    var em = fixModulePaths(T.id, T.emblem);
    return '<span class="emblem' + (/^<img/.test(em) ? ' has-img' : '') + '">' + em + '</span>';
  }
  var ch = esc((T.title || '?').charAt(0).toUpperCase());
  return '<span class="emblem"><svg viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" fill="' + esc(T.accent) + '"/>' +
    '<text x="12" y="18.5" text-anchor="middle" font-family="monospace" font-size="17" fill="' + onColor(T.accent) + '">' + ch + '</text></svg></span>';
}
function accentStyle(T) { return '--accent:' + T.accent + ';--on-accent:' + onColor(T.accent); }
function hueStyle(color) { return '--hue:' + color + ';--on:' + onColor(color); }
function secName(s) { return s.kind === 'lesson' ? (s.label || ('Lesson ' + s.num)) + ': ' + s.title : s.title; }
function secShort(s) { return s.num ? String(s.num) : (s.label || s.title).charAt(0); }
function itemName(it) { return (it.label ? it.label + ': ' : '') + it.title; }
function routeName(P, route) {
  var p = (route || '').split('~')[0].split('/'), id = p[1], it, s;
  if (p[0] === 'docs') {
    if (!id) return P.docs ? P.docs.title : '';
    if (P.pageById[id]) return P.pageById[id].title;
    if (P.chOfPage[id]) return P.chOfPage[id].title;
  } else if (p[0] === 'guide') {
    it = P.itemById[p[2]];
    if (it) return itemName(it);
    s = P.secById[id];
    return s ? secName(s) : (P.guide ? P.guide.title : '');
  }
  return '';
}
function crumbs(list) {
  return '<nav class="crumbs" aria-label="Breadcrumb">' + list.map(function (c, i) {
    return (i ? '<span aria-hidden="true">/</span>' : '') + (c.href ? '<a href="' + c.href + '">' + esc(c.text) + '</a>' : '<span>' + esc(c.text) + '</span>');
  }).join('') + '</nav>';
}
function pagerLink(kind, o) {
  return '<a class="pager-link ' + kind + '" href="' + o.href + '"><small>' + (kind === 'prev' ? 'Previous' : 'Next') + '</small><span class="pager-title">' + esc(o.title) + '</span>' +
    (o.sub ? '<span class="pager-ch">' + esc(o.sub) + '</span>' : '') + '</a>';
}
function pager(prev, next) {
  if (!prev && !next) return '';
  return '<nav class="pager" aria-label="Previous and next">' + (prev ? pagerLink('prev', prev) : '') + (next ? pagerLink('next', next) : '') + '</nav>';
}
function checkBtn(key, off, on) {
  return '<button type="button" class="done-btn" role="checkbox" aria-checked="false" data-mark="' + key + '"><span class="box" aria-hidden="true"></span>' +
    '<span class="t-off">' + off + '</span><span class="t-on">' + on + '</span></button>';
}
function btn(cls, hr, text, small) {
  return '<a class="btn ' + cls + (small ? ' stack' : '') + '" href="' + hr + '">' + text + (small ? '<small>' + esc(small) + '</small>' : '') + '</a>';
}
function statRow(label, spec, text) {      // a name and its count (or a fixed text); the bars live in the guide, not here
  return '<div class="row"><div><span>' + esc(label) + '</span>' + (text ? '<span>' + esc(text) + '</span>' : '<span data-n="' + spec + '"></span>') + '</div></div>';
}

/* ---------------------------------------------------------------- front page */
function moduleCardHtml(T) {
  var t = Store.module(T.id), rows = '';
  if (T.docs.length) {
    rows += '<div><span>Everything</span><span data-n="all@' + T.id + '"></span></div>' + bar('all@' + T.id, T.title + ' progress', '');
    if (T.guide.length) rows += '<div><span>' + esc(T.guideTitle || 'Guide') + '</span><span data-n="guide@' + T.id + '"></span></div>';
    rows += '<div><span>' + esc(T.docsTitle || 'Documentation') + '</span><span data-n="docs@' + T.id + '"></span></div>';
  } else {                                                  // reference-only documentation: the progress is the guide's
    if (T.guide.length) rows += '<div><span>' + esc(T.guideTitle || 'Guide') + '</span><span data-n="guide@' + T.id + '"></span></div>' + bar('guide@' + T.id, T.title + ' progress', '');
    if (T.docPages) rows += '<div><span>' + esc(T.docsTitle || 'Documentation') + '</span><span>' + pagesText(T.docPages) + '</span></div>';
  }
  return '<article class="module-card" style="' + accentStyle(T) + (T.font ? ';--module-font:' + esc(T.font) : '') + '"><div class="module-card-head">' + emblemHtml(T) +
    '<h2><a href="' + href(T.id) + '">' + esc(T.title) + '</a></h2></div>' +
    '<p class="module-tag">' + esc(T.tagline) + '</p><div class="module-stats">' + rows + '</div>' +
    '<div class="module-actions">' + btn('primary', href(T.id), 'Open ' + esc(T.title)) +
    (t.last ? btn('', href(T.id, t.last), 'Resume') : '') + '</div></article>';
}
function addCardHtml() {
  if (IS_WEB) return '';
  return '<div class="add-card"><h2>More modules</h2><p>Each module is a folder in the <code>modules</code> folder next to this page, organized into section folders (such as <code>modules/software/</code>, <code>modules/coding-languages/</code>, <code>modules/games/</code>, or any new section folder you drop in) and listed A to Z. To add a section or module, or to move/remove one, copy, move or delete its folder in <code>modules</code>, then press <strong>Reload modules</strong> in <strong>Module control</strong> (left menu). Chrome and Edge save the list in <code>hub/modules.js</code> once you choose the hub folder there. Firefox and Safari cannot, so choose the modules folder there instead, or run <code>python3 build_hub.py --scan</code>. Details: <code>PACK-FORMAT.md</code>.</p></div>';
}
function sectionNavHtml(sections, activeSlug) {
  if (sections.length < 2) return '';
  var tabs = '<a class="sec-tab" href="#/" data-sec=""' + (!activeSlug ? ' aria-current="page"' : '') + '><span>All</span><span class="sec-count">' + MODULES.length + '</span></a>';
  tabs += sections.map(function (s) {
    return '<a class="sec-tab" href="#/~' + esc(s.id) + '" data-sec="' + esc(s.id) + '"' + (activeSlug === s.id ? ' aria-current="page"' : '') + '><span>' + esc(s.title) + '</span><span class="sec-count">' + s.modules.length + '</span></a>';
  }).join('');
  return '<nav class="section-nav" aria-label="Module sections">' + tabs + '</nav>';
}
function homeBodyHtml(activeSlug) {
  var sections = groupedSections();
  var active = activeSlug ? findSection(activeSlug) : null;
  var notices = (BROKEN.length ? '<p class="notice">These module folders were found in <code>modules</code> but did not load: <strong>' + BROKEN.map(esc).join(', ') +
      '</strong>. Copy each of these folders again (a module needs its <code>manifest.js</code>, <code>pack.js</code> and <code>content</code> folder).</p>' : '') +
    (MODULES.length ? '' : (IS_WEB
      ? '<p class="notice"><strong>No modules loaded.</strong> Try refreshing the page.</p>'
      : '<p class="notice"><strong>No modules found.</strong> Put module folders in the <code>modules</code> folder next to <code>index.html</code>, then open <strong>Module control</strong> in the left menu and press <strong>Reload modules</strong> (or run <code>python3 build_hub.py --scan</code>).</p>'));
  if (sections.length < 2) {
    return '<div class="module-grid">' + MODULES.map(moduleCardHtml).join('') + addCardHtml() + '</div>' + notices;
  }
  var show = active ? [active] : sections;
  var groups = show.map(function (s) {
    var titleHtml = active
      ? esc(s.title)
      : '<a href="#/~' + esc(s.id) + '">' + esc(s.title) + '</a>';
    var jumpHtml = active
      ? '<a class="hub-section-jump" href="#/">\u2190 All sections</a>'
      : '<a class="hub-section-jump" href="#/~' + esc(s.id) + '">Only ' + esc(s.title) + ' \u2192</a>';
    return '<section class="hub-section' + (active ? ' is-focused' : '') + '" id="sec-' + esc(s.id) + '" aria-labelledby="sec-h-' + esc(s.id) + '">' +
      '<header class="hub-section-head"><div class="hub-section-title-wrap"><h2 class="hub-section-title" id="sec-h-' + esc(s.id) + '">' + titleHtml + '</h2>' +
      '<span class="hub-section-meta">' + plural(s.modules.length, 'module', 'modules') + '</span></div>' + jumpHtml + '</header>' +
      '<div class="module-grid">' + s.modules.map(moduleCardHtml).join('') + '</div></section>';
  }).join('');
  return sectionNavHtml(sections, active ? active.id : '') + groups + '<div class="hub-add-wrap">' + addCardHtml() + '</div>' + notices;
}
function viewHome(activeSlug) {
  return '<section class="hero hub-hero"><h1 class="hero-title hub-title">Learning Hub</h1>' +
    '<p class="hero-sub neon">' + (IS_WEB ? 'Documentation and hands-on guides, all in one place.' : 'Documentation and guides, all local, all offline.') + '</p></section>' +
    '<div class="hub-home-body">' + homeBodyHtml(activeSlug) + '</div>';
}

/* ---------------------------------------------------------------- one module: its home */
function mapRow(label, hr, color, cells, spec, shortText) {
  return '<div class="map-row" style="--c:' + color + ';--on:' + onColor(color) + '"><a class="map-label" href="' + hr + '"><b>' + esc(shortText) + '</b><span>' + esc(label) + '</span></a>' +
    '<div class="cells">' + cells + '</div><span class="map-n" data-n="' + spec + '"></span></div>';
}
function guideMap(P) {
  var rows = P.guide.sections.filter(function (s) { return s.items.length; }).map(function (s) {
    var cells = s.items.map(function (it) {
      return '<a class="cell" href="' + href(P.id, 'guide/' + s.id + '/' + it.id) + '" data-mark="e:' + it.id + '" title="' + esc(itemName(it)) + '" style="--c:' + s.color + '"></a>';
    }).join('');
    return mapRow(s.title, href(P.id, 'guide/' + s.id), s.color, cells, 'sec:' + s.id, secShort(s));
  }).join('');
  return '<section class="sheet panel" aria-labelledby="map-guide"><div class="panel-head"><h2 id="map-guide"><a href="' + href(P.id, 'guide') + '">' + esc(P.guide.heading || P.guide.title) + '</a></h2>' +
    '<p>Each square is an exercise. Click one to open it; tick it there when you have done it.</p></div><div class="map">' + rows + '</div>' +
    '<p class="map-key"><span><i class="cell"></i>not done</span><span><i class="cell is-done"></i>done</span></p></section>';
}
function backupNudge(P) {
  var last = Store.pref('lastBackup');
  if (FileLink.isOn() || counts(P.id).done < 15 || (last && Date.now() - last < 14 * 864e5)) return '';      // the progress files are the backup while they are kept up to date
  if (IS_WEB) return '<p class="backup-nudge">Your progress is saved in this browser. <button type="button" class="link-btn" data-act="backup">Download a progress file</button> to back it up or continue on another browser or device.</p>';
  return '<p class="backup-nudge">Your progress is kept in this browser. <button type="button" class="link-btn" data-act="backup">Save a backup file</button> so you can bring it back if the browser ever clears its data.</p>';
}
function viewModule(P) {
  var T = manifest(P.id), last = Store.module(P.id).last, buttons = '', started;
  var ne = P.guide ? nextExercise(P) : null, np = P.docs ? nextPage(P) : null, c = counts(P.id);
  started = c.guide > 0;
  if (P.guide) {
    buttons += ne
      ? btn('primary', href(P.id, 'guide/' + P.secOfItem[ne.id].id + '/' + ne.id), started ? 'Continue the guide' : 'Start the guide', itemName(ne))
      : btn('primary', href(P.id, 'guide'), 'Open the guide', 'Every exercise is done');
  }
  if (P.docs) {
    if (!docsTracked(P)) buttons += btn('', href(P.id, 'docs'), 'Read the docs', pagesText(P.readOrder.length));
    else buttons += np
      ? btn('', href(P.id, 'docs/' + np.id), c.docs ? 'Continue reading' : 'Start reading the docs', np.title)
      : btn('', href(P.id, 'docs'), 'Open the docs', 'Every page is read');
  }
  buttons += '<button type="button" class="btn" data-act="search">Search <kbd>/</kbd></button>';
  var split = '';
  if (P.guide) split += statRow(P.guide.title, 'guide');
  if (P.docs) split += docsTracked(P) ? statRow(P.docs.title, 'docs') : statRow(P.docs.title, '', pagesText(P.readOrder.length));
  var mw = T && T.madeWith, madeWith = '';
  if (mw && mw.ai) {          // every module says which AI and model made it (MODULE-GUIDE.md rule 18)
    var who = String(mw.ai).toLowerCase() === 'none' ? 'Written by hand, without AI.' : 'Made with ' + esc(mw.ai) + (mw.model && mw.model.length ? ', ' + mw.model.map(esc).join(' and ') : '') + '.';
    madeWith = '<p class="made-with">' + who + (mw.notes ? ' ' + esc(mw.notes) : '') + '</p>';
  }
  var seen = last && routeName(P, last) ? '<p class="last-seen">Last visited: <a href="' + href(P.id, last) + '">' + esc(routeName(P, last)) + '</a></p>' : '';
  var secPill = groupedSections().length > 1
    ? '<a class="module-sec-pill" href="#/~' + esc(sectionSlug(moduleSection(T))) + '">' + esc(moduleSection(T)) + '</a>'
    : '';
  return '<section class="hero module-hero" style="' + accentStyle(T) + '"><div class="module-hero-top">' + emblemHtml(T) +
    '<div>' + secPill + '<h1>' + esc(P.title) + '</h1><p class="hero-sub">' + esc(P.tagline) + '</p></div></div>' +
    '<div class="hero-prog"><div class="hero-prog-top"><span class="hero-num"><span data-d="all"></span><small>of <span data-t="all"></span> done</small></span><span class="hero-pct" data-pct="all"></span></div>' +
    bar('all', 'Overall progress', 'tall') + '<div class="hero-split">' + split + '</div></div>' +
    '<div class="hero-actions">' + buttons + '</div>' + seen + backupNudge(P) + madeWith + '</section>' +
    (P.guide ? guideMap(P) : '');
}

/* ---------------------------------------------------------------- docs */
function viewDocsLanding(P) {
  var totalPages = P.readOrder.length;
  var totalChaps = Object.keys(P.chById).length;
  var h = '<section class="sheet contents" style="--hue:var(--line-2)"><header class="sheet-head">' + crumbs([{ text: P.title, href: href(P.id) }]) +
    '<h1>' + esc(P.docs.title) + '</h1><p class="chapter-blurb">' + totalPages + ' pages in ' + totalChaps + ' chapters.' + (docsTracked(P) ? ' A mark beside a page means you have read it.' : '') + '</p></header>';
  if (totalPages > 30) {
    h += '<div class="filter-bar docs-tools">' +
      '<input type="search" class="docs-q" placeholder="Filter chapters and pages\u2026" aria-label="Filter chapters and pages" autocomplete="off">' +
      '<span class="filter-count docs-count" aria-live="polite">' + totalChaps + ' chapters \u00b7 ' + totalPages + ' pages</span></div>' +
      '<p class="docs-empty notice" hidden>No chapters or pages match that filter.</p>';
  }
  P.docs.parts.forEach(function (part) {
    h += '<section class="docs-part"><h2 class="part-title">' + esc(part.title) + '</h2><div class="chap-grid">';
    part.chapters.forEach(function (ch) {
      var pages = ch.pages.map(function (p) {
        return '<li><a' + (p.track !== false ? '' : ' class="plain"') + ' href="' + href(P.id, 'docs/' + p.id) + '"' + (p.track !== false ? ' data-mark="d:' + p.id + '"' : '') + '><i class="mk"></i><span>' + esc(p.title) + '</span></a></li>';
      }).join('');
      var chTracked = ch.pages.some(function (p) { return p.track !== false; });
      var capped = ch.pages.length > 8;
      h += '<div class="chap' + (capped ? ' is-capped' : '') + '" style="--hue:' + ch.color + '"><div class="chap-head"><a class="chap-title" href="' + href(P.id, 'docs/c-' + ch.id) + '"><span class="sw" style="--c:' + ch.color + '"></span><span>' + esc(ch.title) + '</span></a>' +
        (chTracked ? '<span class="chap-n" data-n="ch:' + ch.id + '"></span>' : '<span class="chap-n">' + pagesText(ch.pages.length) + '</span>') + '</div><p class="chap-blurb">' + esc(ch.blurb) + '</p><ul class="chap-pages">' + pages + '</ul>' +
        (capped ? '<button type="button" class="chap-more" data-act="chap-more" data-total="' + ch.pages.length + '" aria-expanded="false">Show all ' + ch.pages.length + ' pages \u25be</button>' : '') + '</div>';
    });
    h += '</div></section>';
  });
  return h + '</section>';
}
function twinBox(P, text, hr, spec, fixed) {   // fixed: a text in place of the live count, for pages that are not counted
  return '<aside class="twin"><p>' + text + ' <a href="' + hr + '">Open it</a> <span class="meta">(' + (fixed ? esc(fixed) : '<span data-n="' + spec + '"></span> done') + ')</span></p></aside>';
}
function practiceBox(P, pid) {
  var list = (P.practice || {})[pid];
  if (!list || !list.length) return '';
  var items = list.map(function (id) {
    var it = P.itemById[id], s = P.secOfItem[id];
    return '<li><a href="' + href(P.id, 'guide/' + s.id + '/' + id) + '"><span class="box" data-mark="e:' + id + '" aria-hidden="true"></span><span><b>' + esc(it.label || it.id) + '</b> ' + esc(it.title) +
      '<small>' + esc(secName(s)) + '</small></span></a></li>';
  }).join('');
  return '<aside class="practice" aria-labelledby="practice-h"><h2 id="practice-h">Practice this page</h2><p>' + plural(list.length, 'exercise in the guide uses', 'exercises in the guide use') + ' it.</p><ul>' + items + '</ul></aside>';
}
function viewChapter(P, ch, html) {
  var order = [];
  P.docs.parts.forEach(function (part) { part.chapters.forEach(function (c) { order.push(c); }); });
  var i = order.indexOf(ch), prev = order[i - 1], next = order[i + 1];
  var cards = ch.pages.map(function (p) {
    var tracked = p.track !== false;
    return '<li><a class="card' + (tracked ? '' : ' plain') + '" href="' + href(P.id, 'docs/' + p.id) + '"' + (tracked ? ' data-mark="d:' + p.id + '"' : '') + '>' +
      (tracked ? '<span class="box" aria-hidden="true"></span>' : '') + '<strong>' + esc(p.title) + '</strong>' + (p.summary ? '<span>' + esc(p.summary) + '</span>' : '') + '</a></li>';
  }).join('');
  var sec = P.guide && ch.lesson && P.secById[ch.lesson];
  var twin = sec ? twinBox(P, esc(secName(sec)) + ' in the guide practises this chapter.', href(P.id, 'guide/' + sec.id), 'sec:' + sec.id) : '';
  var tracked = ch.pages.filter(function (p) { return p.track !== false; }).length;
  return '<article class="sheet" style="' + hueStyle(ch.color) + '"><header class="sheet-head">' + crumbs([{ text: P.title, href: href(P.id) }, { text: P.docs.title, href: href(P.id, 'docs') }]) +
    '<h1 class="page-title">' + esc(ch.title) + '</h1><p class="chapter-blurb">' + esc(ch.blurb) + '</p>' +
    (tracked ? '<div class="chapter-prog"><span data-n="ch:' + ch.id + '"></span><span>pages read</span></div>' : ch.pages.length ? '<div class="chapter-prog"><span>' + pagesText(ch.pages.length) + '</span></div>' : '') + '</header>' +
    (cards ? '<section><h2 class="section-title">Pages in this chapter</h2><ul class="cards">' + cards + '</ul></section>' : '') + (html || '') + twin +
    pager(prev && { href: href(P.id, 'docs/c-' + prev.id), title: prev.title, sub: P.docs.title }, next && { href: href(P.id, 'docs/c-' + next.id), title: next.title, sub: P.docs.title }) + '</article>';
}
function viewPage(P, pid, html) {
  var pg = P.pageById[pid], ch = P.chOfPage[pid], tracked = pg.track !== false;
  var i = P.readOrder.indexOf(pid), prev = P.pageById[P.readOrder[i - 1]], next = P.pageById[P.readOrder[i + 1]];
  var foot = '';
  if (tracked) {
    foot = '<div class="read-foot">' + checkBtn('d:' + pid, 'Mark as read', 'Read') +
      (next ? '<button type="button" class="btn primary" data-act="read-next" data-pid="' + pid + '" data-next="' + next.id + '">Mark as read and go on</button>' : '') + '</div>';
  }
  return '<article class="sheet doc' + (pg.cls ? ' ' + pg.cls : '') + '" style="' + hueStyle(ch.color) + '" data-page="' + pid + '"><header class="sheet-head">' +
    crumbs([{ text: P.docs.title, href: href(P.id, 'docs') }, { text: ch.title, href: href(P.id, 'docs/c-' + ch.id) }]) +
    '<h1 class="page-title">' + esc(pg.title) + '</h1>' + (tracked ? '<div class="head-tools">' + checkBtn('d:' + pid, 'Mark as read', 'Read') + '</div>' : '') + '</header>' +
    html + practiceBox(P, pid) + foot +
    pager(prev && { href: href(P.id, 'docs/' + prev.id), title: prev.title, sub: P.chOfPage[prev.id].title },
          next && { href: href(P.id, 'docs/' + next.id), title: next.title, sub: P.chOfPage[next.id].title }) + '</article>';
}

/* ---------------------------------------------------------------- guide */
function viewGuideLanding(P) {
  var G = P.guide, start = P.secById.start || G.sections.filter(function (s) { return s.kind === 'page'; })[0];
  var lessons = G.sections.filter(function (s) { return s.kind === 'lesson'; }).map(function (s) {
    var meta = [!s.num && s.label ? s.label : '', s.time, plural(s.items.length, s.items[0] && s.items[0].kind === 'part' ? 'part' : 'exercise', s.items[0] && s.items[0].kind === 'part' ? 'parts' : 'exercises')].filter(Boolean).join(' · ');
    return '<li><a class="lesson-row" href="' + href(P.id, 'guide/' + s.id) + '" style="--c:' + s.color + '"><span class="num">' + esc(secShort(s)) + '</span>' +
      '<span><span class="ttl">' + esc(s.title) + '</span><span class="meta">' + esc(meta) + '</span></span>' +
      '<span class="prog"><span data-n="sec:' + s.id + '"></span>' + bar('sec:' + s.id, s.title + ' progress', 'thin') + '</span></a></li>';
  }).join('');
  var ref = G.sections.filter(function (s) { return s.kind === 'reference'; }).map(function (s) {
    return '<a class="start-card" href="' + href(P.id, 'guide/' + s.id) + '"><b>' + esc(s.title) + '</b><span>Every feature, with the exercise that practises it. Tick states follow your exercises.</span></a>';
  }).join('');
  return '<section class="sheet contents" style="--hue:var(--line-2)"><header class="sheet-head">' + crumbs([{ text: P.title, href: href(P.id) }]) +
    '<h1>' + esc(G.heading || G.title) + '</h1>' + (G.subtitle ? '<p class="chapter-blurb">' + esc(G.subtitle) + '</p>' : '') + '</header>' +
    '<p class="lead">' + esc(G.blurb) + '</p>' +
    '<div class="lesson-meta">' + '<span><span data-n="guide"></span> exercises done</span>' + bar('guide', 'Guide progress', 'thin') + '</div>' +
    (start ? '<a class="start-card" href="' + href(P.id, 'guide/' + start.id) + '"><b>' + esc(start.title) + '</b><span>What you need, how a lesson is laid out, and suggested paths.</span></a>' : '') +
    '<ul class="lesson-list">' + lessons + '</ul>' + (G.lessonsNote ? '<p class="panel-sub">' + esc(G.lessonsNote) + '</p>' : '') + ref + '</section>';
}
function viewSection(P, s, html) {
  var order = P.guide.sections, i = order.indexOf(s), prev = order[i - 1], next = order[i + 1];
  var meta = '', twin = '';
  if (s.items.length) {
    meta = '<div class="lesson-meta">' + (s.time ? '<span>About ' + esc(s.time) + '</span>' : '') +
      '<span><span data-n="sec:' + s.id + '"></span> done</span>' + bar('sec:' + s.id, s.title + ' progress', 'thin') + '</div>';
  }
  var ch = s.twin && P.chById[s.twin];
  if (ch) {
    var chCounted = ch.pages.some(function (p) { return p.track !== false; });
    twin = twinBox(P, 'This lesson goes with the ' + esc(ch.title) + ' chapter of the documentation.', href(P.id, 'docs/c-' + ch.id), 'ch:' + ch.id,
                   chCounted ? '' : pagesText(ch.pages.length));
    if (chCounted) twin = twin.replace('done)', 'pages read)');
  }
  var kick = s.kind === 'lesson' ? (s.label || 'Lesson ' + s.num) : '';
  return '<article class="sheet lesson" style="' + hueStyle(s.color) + '" data-section="' + s.id + '"><header class="sheet-head">' +
    crumbs([{ text: P.title, href: href(P.id) }, { text: P.guide.title, href: href(P.id, 'guide') }].concat(kick ? [{ text: kick }] : [])) +
    '<h1 class="page-title">' + esc(s.title) + '</h1>' + meta + twin + '</header>' + html +
    pager(prev && { href: href(P.id, 'guide/' + prev.id), title: prev.title, sub: prev.kind === 'lesson' ? (prev.label || 'Lesson ' + prev.num) : P.guide.title },
          next && { href: href(P.id, 'guide/' + next.id), title: next.title, sub: next.kind === 'lesson' ? (next.label || 'Lesson ' + next.num) : P.guide.title }) + '</article>';
}

/* ---------------------------------------------------------------- the menu */
function moduleLink(T) {
  return '<a class="module-link" href="' + href(T.id) + '" data-route="" style="--accent:' + T.accent + (T.font ? ';--module-font:' + esc(T.font) : '') + '">' + emblemHtml(T) +
    '<span><b>' + esc(T.title) + '</b><small data-n="all@' + T.id + '"></small></span></a>';
}
function navDocs(P) {
  var h = '';
  P.docs.parts.forEach(function (part) {
    h += '<div class="nav-part"><p class="nav-part-title">' + esc(part.title) + '</p><ul>';
    part.chapters.forEach(function (ch) {
      var pages = ch.pages.map(function (p) {
        return '<li><a class="np' + (p.track !== false ? '' : ' plain') + '" href="' + href(P.id, 'docs/' + p.id) + '" data-route="docs/' + p.id + '"' + (p.track !== false ? ' data-mark="d:' + p.id + '"' : '') + ' style="--c:' + ch.color + '"><i class="mk"></i>' + esc(p.title) + '</a></li>';
      }).join('');
      var extras = (ch.extras || []).map(function (x) {
        return '<li class="nav-extra"><a href="' + href(P.id, 'docs/c-' + ch.id + '~' + x.anchor) + '" data-route="docs/c-' + ch.id + '">' + esc(x.label) + '</a></li>';
      }).join('');
      h += '<li class="nav-ch" data-ch="' + ch.id + '" style="--c:' + ch.color + '"><div class="nav-row"><a class="nav-ch-link" href="' + href(P.id, 'docs/c-' + ch.id) + '" data-route="docs/c-' + ch.id + '">' +
        '<span class="sw"></span><span>' + esc(ch.title) + '</span></a>' + (ch.pages.some(function (p) { return p.track !== false; }) ? '<span class="nav-count" data-n="ch:' + ch.id + '"></span>' : '') +
        '<button type="button" class="nav-toggle" aria-expanded="false" aria-label="Show the pages of ' + esc(ch.title) + '"></button></div><ul class="nav-pages">' + pages + extras + '</ul></li>';
    });
    h += '</ul></div>';
  });
  return h;
}
function navGuide(P) {
  var h = '<div class="nav-part"><p class="nav-part-title">' + esc(P.guide.title) + '</p><ul>';
  P.guide.sections.forEach(function (s) {
    var route = 'guide/' + s.id;
    if (!s.items.length) {
      h += '<li class="nav-ch nav-single" style="--c:' + s.color + '"><div class="nav-row"><a class="nav-ch-link" href="' + href(P.id, route) + '" data-route="' + route + '"><span class="sw"></span><span>' + esc(s.title) + '</span></a></div></li>';
      return;
    }
    var label = s.kind === 'lesson' && s.num ? s.num + '. ' + s.title : (s.label ? s.label + ': ' : '') + s.title;
    var items = s.items.map(function (it) {
      return '<li><a class="np" href="' + href(P.id, route + '/' + it.id) + '" data-route="' + route + '/' + it.id + '" data-mark="e:' + it.id + '" style="--c:' + s.color + '"><i class="mk"></i>' +
        esc(it.kind === 'part' ? it.label : it.id) + ' ' + esc(it.title) + '</a></li>';
    }).join('');
    h += '<li class="nav-ch" data-sec="' + s.id + '" style="--c:' + s.color + '"><div class="nav-row"><a class="nav-ch-link" href="' + href(P.id, route) + '" data-route="' + route + '" title="' + esc(secName(s)) + '">' +
      '<span class="sw"></span><span>' + esc(label) + '</span></a><span class="nav-count" data-n="sec:' + s.id + '"></span>' +
      '<button type="button" class="nav-toggle" aria-expanded="false" aria-label="Show the exercises of ' + esc(s.title) + '"></button></div><ul class="nav-pages">' + items + '</ul></li>';
  });
  return h + '</ul></div>';
}
function navHomeSections(activeSlug) {
  var secs = groupedSections();
  if (secs.length < 2) return '<p class="nav-part-title">Modules</p>' + MODULES.map(moduleLink).join('');
  var h = '<p class="nav-part-title">Modules</p>' +
    '<div class="rail-sec-all-wrap"><a class="rail-sec-all" href="#/"' + (!activeSlug ? ' aria-current="page"' : '') + '><span>All sections</span><span class="nav-count">' + MODULES.length + '</span></a></div>' +
    '<ul class="rail-sec-list">';
  secs.forEach(function (s) {
    var isAct = activeSlug === s.id;
    var isOpen = isAct;
    h += '<li class="nav-ch rail-sec' + (isOpen ? ' is-open' : '') + (isAct ? ' is-active' : '') + '" data-hub-sec="' + esc(s.id) + '">' +
      '<div class="nav-row"><a class="nav-ch-link rail-sec-link" href="#/~' + esc(s.id) + '" data-hub-sec="' + esc(s.id) + '"' + (isAct ? ' aria-current="page"' : '') + '>' +
      '<span class="sw" style="--c:var(--mx, var(--accent))"></span><span>' + esc(s.title) + '</span></a>' +
      '<span class="nav-count">' + s.modules.length + '</span>' +
      '<button type="button" class="nav-toggle" aria-expanded="' + (isOpen ? 'true' : 'false') + '" aria-label="Show the modules in ' + esc(s.title) + '"></button></div>' +
      '<div class="nav-pages rail-sec-mods">' + s.modules.map(moduleLink).join('') + '</div></li>';
  });
  return h + '</ul>';
}
function setRail(P, tab, activeSec) {
  var head = $('#ui-rail-head'), tabs = $('#ui-rail-tabs'), nav = $('#ui-rail-nav');
  if (!P) {
    head.innerHTML = '<a class="brand" href="#/"><span class="brand-name hub-title">Learning Hub</span><span class="brand-sub">Documentation and Guides</span></a>' +
      '<button type="button" class="find-btn" data-act="search">Search<kbd>/</kbd></button>';
    tabs.hidden = true;
    root.removeAttribute('data-tab');
    nav.innerHTML = navHomeSections(activeSec || '');
    return;
  }
  var T = manifest(P.id);
  root.setAttribute('data-tab', tab);
  head.innerHTML = '<a class="rail-back" href="#/">← All modules</a>' +
    '<a class="rail-module brand" href="' + href(P.id) + '" data-route="">' + emblemHtml(T) + '<span><span class="brand-name">' + esc(P.title) + '</span><span class="brand-sub">' +
    (P.docs && P.guide ? 'Documentation and guide' : esc(P.tagline)) + '</span></span></a>' +
    '<div class="rail-prog">' + bar('all', 'Overall progress', '') + '<p><span><span data-d="all"></span> of <span data-t="all"></span> done</span><span data-pct="all"></span></p></div>' +
    '<button type="button" class="find-btn" data-act="search">Search<kbd>/</kbd></button>';
  if (P.docs && P.guide) {
    tabs.hidden = false;
    tabs.innerHTML = '<button type="button" role="tab" data-act="tab" data-tab="docs" aria-selected="' + (tab === 'docs') + '">' + esc(P.docs.title === 'Documentation' ? 'Docs' : P.docs.title) + (docsTracked(P) ? '<small data-n="docs"></small>' : '<small>' + pagesText(P.readOrder.length) + '</small>') + '</button>' +
      '<button type="button" role="tab" data-act="tab" data-tab="guide" aria-selected="' + (tab === 'guide') + '">' + esc(P.guide.title) + '<small data-n="guide"></small></button>';
  } else tabs.hidden = true;
  nav.innerHTML = tab === 'docs' && P.docs ? navDocs(P) : navGuide(P);
  nav.setAttribute('data-tab', tab);
}

/* ==========================================================================================
   Learning hub, part 3: moving between pages, ticking things, search, backup and reset.
   Addresses look like  #/<module>/docs/<page>~<anchor>  and  #/<module>/guide/<lesson>/<exercise>.
   ========================================================================================== */
var main = $('#ui-main');
var rail = $('#ui-rail'), scrim = $('#ui-scrim'), menuBtn = $('#ui-menu-btn');
var curP = null, curTab = '', curSection = '', curKey = '', tok = 0, lastClickAt = 0, lastTabClickAt = 0, scrolls = {}, firstRender = true, userMoved = false;
var SCROLL_KEY = 'learnhub.scroll';
try { history.scrollRestoration = 'manual'; } catch (e) { /* ignore */ }
try { scrolls = JSON.parse(sessionStorage.getItem(SCROLL_KEY) || '{}') || {}; } catch (e) { scrolls = {}; }
function keepScrolls() {
  if (curKey) scrolls[curKey] = window.pageYOffset;
  var ks = Object.keys(scrolls);
  if (ks.length > 60) ks.slice(0, ks.length - 60).forEach(function (k) { delete scrolls[k]; });
  try { sessionStorage.setItem(SCROLL_KEY, JSON.stringify(scrolls)); } catch (e) { /* ignore */ }
}
['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (ev) { window.addEventListener(ev, function () { userMoved = true; }, { passive: true, capture: true }); });
window.addEventListener('pagehide', keepScrolls);
var FAVICON = ($('#ui-favicon') || {}).href || '';

function safeDecode(s) { try { return decodeURIComponent(s); } catch (e) { return s; } }
function parse(hash) {
  var h = String(hash || '').replace(/^#\/?/, ''), anchor = '', i = h.indexOf('~');
  if (i >= 0) { anchor = safeDecode(h.slice(i + 1)); h = h.slice(0, i); }
  var seg = h.split('/').filter(Boolean).map(safeDecode);
  return { module: seg[0] || '', view: seg[1] || '', a: seg[2] || '', b: seg[3] || '', anchor: anchor, key: seg.join('/'), rest: seg.slice(1).join('/') };
}
function go(route) { lastClickAt = Date.now(); location.hash = '#/' + route; }
function flash(n) {
  if (!n) return;
  n.classList.remove('flash');
  void n.offsetWidth;
  n.classList.add('flash');
  setTimeout(function () { n.classList.remove('flash'); }, 2400);
}

/* ---------------------------------------------------------------- toasts */
function toast(msg, action, ms) {
  var box = $('#ui-toasts'), t = el('div', 'toast'), s = el('span', '', msg);
  t.appendChild(s);
  if (action) {
    var b = el('button', '', action.label);
    b.type = 'button';
    b.addEventListener('click', function () { t.remove(); action.fn(); });
    t.appendChild(b);
  }
  box.appendChild(t);
  setTimeout(function () { if (t.parentNode) t.remove(); }, ms || (action ? 12000 : 4500));
}

/* ---------------------------------------------------------------- painting the saved state onto the page */
var cl = { mode: 'all', q: '' };
function paint() {
  var done = curModule ? Store.module(curModule).done : {};
  $$('[data-mark]').forEach(function (n) {
    var on = !!done[n.getAttribute('data-mark')];
    n.classList.toggle('is-done', on);
    if (n.getAttribute('role') === 'checkbox') n.setAttribute('aria-checked', on ? 'true' : 'false');
  });
  $$('.item').forEach(function (n) { n.classList.toggle('is-done', !!done['e:' + n.getAttribute('data-item')]); });
  $$('[data-doc]').forEach(function (n) { n.classList.toggle('is-read', !!done['d:' + n.getAttribute('data-doc')]); });
  $$('[data-n]').forEach(function (n) { var c = countSpec(n.getAttribute('data-n'), curModule); n.textContent = c.total ? c.done + '/' + c.total : ''; });   // nothing to count: show nothing
  $$('[data-d]').forEach(function (n) { n.textContent = countSpec(n.getAttribute('data-d'), curModule).done; });
  $$('[data-t]').forEach(function (n) { n.textContent = countSpec(n.getAttribute('data-t'), curModule).total; });
  $$('[data-pct]').forEach(function (n) { n.textContent = pctText(countSpec(n.getAttribute('data-pct'), curModule)); });
  $$('[data-bar]').forEach(function (b) {
    var c = countSpec(b.getAttribute('data-bar'), curModule);
    b.firstElementChild.style.width = pct(c) + '%';
    b.setAttribute('aria-valuenow', c.done);
    b.setAttribute('aria-valuemax', c.total);
  });
  paintChecklist(done);
}
function paintChecklist(done) {
  var tables = $$('.ex-table', main);
  if (!tables.length) return;
  var shown = 0, total = 0;
  $$('.ex-table td a', main).forEach(function (a) { a.classList.toggle('is-done', !!done['e:' + a.textContent.trim()]); });
  tables.forEach(function (w) {
    var any = false;
    $$('tr[data-ex]', w).forEach(function (tr) {
      var ids = tr.getAttribute('data-ex').split(' '), all = ids.every(function (id) { return !!done['e:' + id]; });
      tr.classList.toggle('row-done', all);
      var show = (cl.mode === 'all' || (cl.mode === 'done' ? all : !all)) && (!cl.q || tr.textContent.toLowerCase().indexOf(cl.q) !== -1);
      tr.classList.toggle('row-hide', !show);
      total++;
      if (show) { shown++; any = true; }
    });
    w.classList.toggle('sub-hide', !any);
    var h = w.previousElementSibling;
    if (h && h.classList.contains('sub-title')) h.classList.toggle('sub-hide', !any);
  });
  var out = $('.filter-count', main);
  if (out) out.textContent = shown === total ? plural(total, 'feature', 'features') : shown + ' of ' + total + ' shown';
}
function initChecklist() {
  var body = $('.guide-body', main);
  if (!body || !$('.ex-table', body) || $('.filter-bar', main)) return;
  var bar = el('div', 'filter-bar');
  bar.innerHTML = '<div class="seg" role="group" aria-label="Show features">' +
    '<button type="button" data-cl="all" aria-pressed="true">All</button><button type="button" data-cl="todo" aria-pressed="false">Not practised yet</button>' +
    '<button type="button" data-cl="done" aria-pressed="false">Practised</button></div>' +
    '<input type="search" placeholder="Filter features" aria-label="Filter features" autocomplete="off"><span class="filter-count" aria-live="polite"></span>';
  var first = $('.sub-title', body);
  body.insertBefore(bar, first);
  $$('button[data-cl]', bar).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-cl') === cl.mode ? 'true' : 'false'); });
  $('input', bar).value = cl.q;
}
function toggleMark(key) {
  if (!curModule) return;
  Store.toggle(curModule, key);
  paint();
  offerFile();
  if (Store.unsaved() && !toggleMark.warned) {
    toggleMark.warned = true;
    toast('This browser is not saving data for local files. Your ticks last until you close this tab. Use Progress > Save a backup file to keep them.', null, 9000);
  }
}

/* ---------------------------------------------------------------- the menu: tabs, tree, current page */
function closeDrawer() { rail.classList.remove('is-open'); scrim.hidden = true; menuBtn.setAttribute('aria-expanded', 'false'); }
function openDrawer() { rail.classList.add('is-open'); scrim.hidden = false; menuBtn.setAttribute('aria-expanded', 'true'); }
function setCurrent(r) {
  if (!r.module) return;
  var nav = $('#ui-rail-nav'), key = r.view ? [r.view, r.a, r.b].filter(Boolean).join('/') : '', link = null;
  $$('[aria-current]', nav).forEach(function (a) { a.removeAttribute('aria-current'); });
  $$('.nav-ch.is-active', nav).forEach(function (n) { n.classList.remove('is-active'); });
  $$('a[data-route]', nav).forEach(function (a) {
    if (!link && a.getAttribute('data-route') === key && !a.parentNode.classList.contains('nav-extra')) link = a;
  });
  if (!link && r.view === 'guide' && r.a) link = $('a[data-route="guide/' + r.a + '"]', nav);
  if (!link) return;
  link.setAttribute('aria-current', 'page');
  var li = link.closest('.nav-ch');
  if (li) {
    li.classList.add('is-open', 'is-active');
    var tg = $('.nav-toggle', li);
    if (tg) tg.setAttribute('aria-expanded', 'true');
  }
  var lr = link.getBoundingClientRect(), nr = nav.getBoundingClientRect();
  if (lr.top < nr.top + 20 || lr.bottom > nr.bottom - 20) nav.scrollTop += (lr.top - nr.top) - (nr.height / 2 - lr.height / 2);
}
function switchTab(tab) {
  if (!curP || tab === curTab) return;
  curTab = tab;
  Store.setPref('tab:' + curP.id, tab);
  setRail(curP, tab);
  paint();
  var r = parse(location.hash);
  setCurrent(r);
}

/* ---------------------------------------------------------------- showing a page */
function showMessage(title, text) {
  main.innerHTML = '<div class="notice"><strong>' + esc(title) + '</strong><br>' + text + '</div>';
}
/* The front page has the hub's own look (hub/hub.css). A module may carry a look of its own: <module>/theme.css, which the
   builder wrote from the pack's theme.css and which only applies while <html data-skin="<module>"> is set. A module without
   one, or whose file does not load, is shown in the hub's look. */
var skinOk = {}, skinWait = {}, skinHref = {};
function loadSkin(id) {
  var T = manifest(id);
  if (!T || !T.skin) return Promise.resolve(false);
  var href = moduleBase(id) + '/theme.css';
  if (skinWait[id] && skinHref[id] === href) return skinWait[id];
  var old = $('link[data-skin-for="' + id + '"]', document.head);
  if (old && old.parentNode) old.parentNode.removeChild(old);
  skinHref[id] = href;
  skinWait[id] = new Promise(function (resolve) {
    var l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = href;
    l.setAttribute('data-skin-for', id);
    l.onload = function () { skinOk[id] = true; resolve(true); };
    l.onerror = function () { skinOk[id] = false; if (l.parentNode) l.parentNode.removeChild(l); resolve(false); };
    document.head.appendChild(l);
  });
  return skinWait[id];
}
function setSkin(id) { root.setAttribute('data-skin', id && skinOk[id] ? id : 'hub'); }
function enterHome(secSlug) {
  curP = null; curModule = ''; curTab = ''; curSection = secSlug || '';
  setSkin('');
  root.setAttribute('data-view', 'home');
  root.style.removeProperty('--accent');
  root.style.removeProperty('--on-accent');
  var f = $('#ui-favicon');
  if (f) f.href = FAVICON;
  setRail(null, '', curSection);
}
function enterModule(P, tab) {
  var changed = curP !== P || curTab !== tab || !$('#ui-rail-nav').firstElementChild;
  curP = P; curModule = P.id; curTab = tab;
  setSkin(P.id);
  root.style.setProperty('--accent', P.accent);
  root.style.setProperty('--on-accent', onColor(P.accent));
  var f = $('#ui-favicon'), T = manifest(P.id);
  if (f && T && T.emblem) {
    var em = fixModulePaths(P.id, T.emblem);
    var im = /<img[^>]*\ssrc="([^"]+)"/.exec(em);        // an image emblem is its own icon; a drawn one becomes an SVG
    f.href = im ? im[1] : 'data:image/svg+xml,' + encodeURIComponent(em);
  }
  if (changed) setRail(P, tab);
}
function renderModule(P, r, my) {
  var view = r.view;
  if ((view === 'docs' && !P.docs) || (view === 'guide' && !P.guide) || (view !== 'docs' && view !== 'guide')) view = '';
  var tab = view || Store.pref('tab:' + P.id) || (P.guide ? 'guide' : 'docs');
  if (tab === 'guide' && !P.guide) tab = 'docs';
  if (tab === 'docs' && !P.docs) tab = 'guide';
  enterModule(P, tab);
  root.setAttribute('data-view', view || 'module');   // lets the style sheet drop the left menu's progress bar on documentation pages
  var out = { title: P.title };
  function put(html, title) { if (my === tok) { main.innerHTML = html; out.title = title ? title + ' \u00b7 ' + P.title : P.title; } }
  function missing() {
    put('<div class="notice"><strong>That page is not here.</strong><br>It may have been removed or renamed. <a href="' + href(P.id) + '">Go to ' + esc(P.title) + '</a>.</div>', 'Not found');
  }
  if (!view) { put(viewModule(P)); return Promise.resolve(out); }
  if (view === 'docs') {
    if (!r.a) { put(viewDocsLanding(P), P.docs.title); return Promise.resolve(out); }
    var ch = P.chOfPage[r.a], isCh = /^c-/.test(r.a) && P.chById[r.a.slice(2)];
    if (isCh) ch = P.chById[r.a.slice(2)];
    if (!ch || (!isCh && !P.pageById[r.a])) { missing(); return Promise.resolve(out); }
    return loadChunk(P.id, 'docs-' + ch.id).then(function (map) {
      if (isCh) put(viewChapter(P, ch, map[r.a] || ''), ch.title);
      else put(viewPage(P, r.a, map[r.a] || '<p>This page has no text.</p>'), P.pageById[r.a].title);
      return out;
    });
  }
  if (!r.a) { put(viewGuideLanding(P), P.guide.title); return Promise.resolve(out); }
  var s = P.secById[r.a];
  if (!s) { missing(); return Promise.resolve(out); }
  return loadChunk(P.id, 'guide-' + s.id).then(function (map) {
    put(viewSection(P, s, map[s.id] || ''), secName(s));
    return out;
  });
}
var ready = false;
function route() {
  if (!ready) return;
  if (location.hash && location.hash.indexOf('#/') !== 0 && location.hash !== '#') return;   // an in-page link such as the skip link
  var r = parse(location.hash), my = ++tok, fresh = Date.now() - lastClickAt < 1200;
  keepScrolls();
  closeDrawer();
  var after = function (out) {
    if (my !== tok) return;
    afterRender(r, fresh, out);
  };
  if (!r.module) {
    var sec = r.anchor ? findSection(r.anchor) : null;
    var secSlug = sec ? sec.id : '';
    var body = !curP ? $('.hub-home-body', main) : null;
    var tabSwitch = !!body && (Date.now() - lastTabClickAt < 1200);
    enterHome(secSlug);
    if (body) {
      body.innerHTML = homeBodyHtml(secSlug);
    } else {
      main.innerHTML = viewHome(secSlug);
    }
    return after({ title: sec ? sec.title : '', tabSwitch: tabSwitch });
  }
  if (!manifest(r.module)) {
    enterHome();
    if (IS_WEB) showMessage('No module called "' + r.module + '"', 'There is no module called ' + esc(r.module) + ' in this hub. Go back to the <a href="#/">list of modules</a>.');
    else if (BROKEN.indexOf(r.module) !== -1) showMessage('The files for "' + r.module + '" did not load', 'Its folder is in <code>modules</code>, but it is incomplete (it needs <code>manifest.js</code>, <code>pack.js</code> and <code>content</code>). Go back to the <a href="#/">list of modules</a>.');
    else showMessage('No module called "' + r.module + '"', 'The list in <code>hub/modules.js</code> has no module called ' + esc(r.module) + '. If you just added its folder to <code>modules</code>, open <strong>Module control</strong> on the <a href="#/">front page</a> and press <strong>Reload modules</strong>.');
    return after({ title: 'Not found' });
  }
  loadPack(r.module).then(function (P) {
    if (my !== tok) return null;
    return loadSkin(P.id).then(function () {              // the module's own look is in place before its first page shows
      if (my !== tok) return null;
      return renderModule(P, r, my);
    });
  }).then(function (out) { if (out) after(out); }).catch(function (e) {
    if (my !== tok) return;
    enterHome();
    showMessage('Could not open ' + r.module, IS_WEB
      ? 'The files for this module could not be loaded (' + esc(e.message) + '). Check your connection and try refreshing, or go back to the <a href="#/">list of modules</a>.'
      : 'The files for this module did not load (' + esc(e.message) + '). Check that the <code>' + esc(r.module) + '</code> folder is inside the <code>modules</code> folder next to <code>index.html</code>.');
  });
}
/* late content (a font, a picture) can push the target down a little after it was scrolled to; follow it for a moment unless the reader has scrolled */
function holdScroll(target) {
  var my = tok, n = 0, last = window.pageYOffset;
  userMoved = false;
  (function tick() {
    setTimeout(function () {
      if (userMoved || my !== tok || !target.isConnected || window.pageYOffset !== last) return;
      if (Math.abs(target.getBoundingClientRect().top) > 24) { target.scrollIntoView({ block: 'start' }); last = window.pageYOffset; }
      if (++n < 8) tick();
    }, n < 3 ? 150 : 400);
  })();
}
function afterRender(r, fresh, out) {
  if (curP && (r.view === 'docs' || r.view === 'guide') && r.a) Store.setLast(curP.id, r.rest);
  paint();
  applyMac();
  setCurrent(r);
  if (curP && (r.view === 'docs' || r.view === 'guide')) initLocal(curP.id);
  initChapterCards();
  initDocsLanding();
  initChecklist();
  paintChecklist(curModule ? Store.module(curModule).done : {});
  if (window.HubZoom) window.HubZoom.scan();
  var target = null, scrollKey = r.module ? r.key : (r.anchor ? '~' + r.anchor : ''), saved = scrolls[scrollKey];
  if (r.view === 'guide' && r.b) target = document.getElementById('it-' + r.b);
  else if (r.module && r.anchor) target = document.getElementById(r.anchor);
  if (out.tabSwitch) {
    var navBar = $('.section-nav', main);
    if (navBar) {
      var nr = navBar.getBoundingClientRect();
      if (nr.top < 16) window.scrollTo(0, Math.max(0, window.pageYOffset + nr.top - 24));
    }
  } else if (target && (fresh || saved === undefined)) {
    target.scrollIntoView({ block: 'start' });
    flash(target);
    holdScroll(target);
  } else if (fresh) window.scrollTo(0, 0);
  else window.scrollTo(0, saved || 0);
  curKey = scrollKey;
  document.title = (out.title ? out.title + ' \u00b7 ' : '') + 'Learning Hub';
  $('#ui-topbar-title').textContent = curP ? curP.title : 'Learning Hub';
  $('#ui-topbar-title').classList.toggle('hub-title', !curP);          // the hub's own title has its own lettering; a module's name keeps the module's
  $('#ui-topbar-title').setAttribute('href', curP ? href(curP.id) : '#/');
  if (firstRender) firstRender = false;                 // keep the first Tab on the skip link
  else if (!out.tabSwitch) main.focus({ preventScroll: true });
}

/* ---------------------------------------------------------------- chapter cards & docs landing */
function applyChapterState(ul) {
  if (!ul || !ul._items) return;
  var items = ul._items, q = (ul._q || '').trim().toLowerCase(), total = items.length;
  var shown = 0, i;
  if (q) {
    var matched = new Array(total), keep = new Array(total);
    for (i = 0; i < total; i++) {
      if (items[i]._text.indexOf(q) !== -1) {
        matched[i] = true;
        keep[i] = true;
        var p = items[i]._parent;
        while (p >= 0 && !keep[p]) { keep[p] = true; p = items[p]._parent; }
      }
    }
    for (i = 0; i < total; i++) {
      items[i].classList.remove('ch-collapsed');
      items[i].classList.toggle('ch-filtered', !keep[i]);
      items[i].classList.toggle('ch-ancestor', !!(keep[i] && !matched[i]));
      if (matched[i]) shown++;
    }
  } else {
    var hidden = new Array(total);
    for (i = 0; i < total; i++) {
      var p = items[i]._parent, hide = false;
      while (p >= 0) {
        if (items[p]._collapsed) { hide = true; break; }
        p = items[p]._parent;
      }
      hidden[i] = hide;
      items[i].classList.remove('ch-filtered', 'ch-ancestor');
      items[i].classList.toggle('ch-collapsed', hide);
      if (!hide) shown++;
    }
  }
  if (ul._countEl) {
    if (q) ul._countEl.textContent = shown + ' of ' + total + ' shown';
    else if (shown < total) ul._countEl.textContent = shown + ' of ' + total + ' visible';
    else ul._countEl.textContent = plural(total, 'page', 'pages');
  }
  if (ul._emptyEl) ul._emptyEl.hidden = !(q && shown === 0);
  if (ul._treeBtn) {
    var anyCollapsed = items.some(function (li) { return li._kids > 0 && li._collapsed; });
    ul._treeBtn.textContent = anyCollapsed ? 'Expand all' : 'Collapse all';
    ul._treeBtn.setAttribute('data-tree-act', anyCollapsed ? 'expand' : 'collapse');
  }
}
function initChapterCards() {
  var ul = $('ul.cards', main);
  if (!ul || ul._inited) return;
  ul._inited = true;
  var items = $$(':scope > li', ul);
  if (!items.length) return;
  var maxDepth = 0, stack = [], i;
  for (i = 0; i < items.length; i++) {
    var li = items[i];
    var d = parseInt(getComputedStyle(li).getPropertyValue('--d'), 10) || 0;
    if (d > maxDepth) maxDepth = d;
    li._depth = d;
    li._kids = 0;
    li._collapsed = false;
    while (stack.length && stack[stack.length - 1].d >= d) stack.pop();
    li._parent = stack.length ? stack[stack.length - 1].i : -1;
    stack.push({ i: i, d: d });
    li._text = (li.textContent || '').toLowerCase();
  }
  for (i = 0; i < items.length; i++) {
    var d0 = items[i]._depth, kids = 0;
    for (var j = i + 1; j < items.length && items[j]._depth > d0; j++) kids++;
    items[i]._kids = kids;
  }
  var hasTree = maxDepth > 0;
  ul.classList.add('is-list');
  if (hasTree) ul.classList.add('is-tree');
  if (hasTree) {
    var topCount = items.filter(function (li) { return li._depth === 0; }).length;
    var collapseFrom = items.length > 18 ? (topCount <= 3 ? 1 : 0) : 99;
    for (i = 0; i < items.length; i++) {
      var li = items[i];
      if (li._kids > 0) {
        li.classList.add('has-kids');
        li._collapsed = li._depth >= collapseFrom;
        var btn = el('button', 'ch-twisty', li._collapsed ? '\u25b8' : '\u25be');
        btn.type = 'button';
        btn.setAttribute('aria-expanded', li._collapsed ? 'false' : 'true');
        btn.setAttribute('aria-label', 'Toggle ' + li._kids + ' sub-pages');
        btn._li = li;
        li.insertBefore(btn, li.firstChild);
        var strong = $('a.card > strong', li);
        if (strong) {
          var badge = el('span', 'ch-badge', plural(li._kids, 'page', 'pages'));
          strong.appendChild(badge);
        }
      }
    }
  }
  ul.classList.add('is-compact');
  ul._items = items;
  ul._q = '';
  if (items.length > 1 || hasTree) {
    var bar = el('div', 'filter-bar ch-tools');
    bar.innerHTML =
      '<input type="search" class="ch-q" placeholder="Filter pages in this chapter\u2026" aria-label="Filter pages in this chapter" autocomplete="off">' +
      '<div class="seg" role="group" aria-label="Page list density">' +
      '<button type="button" data-ch-mode="compact" aria-pressed="true">Compact</button>' +
      '<button type="button" data-ch-mode="detailed" aria-pressed="false">Detailed</button></div>' +
      (hasTree ? '<button type="button" class="ch-tree-btn" data-tree-act="expand">Expand all</button>' : '') +
      '<span class="filter-count ch-count" aria-live="polite"></span>';
    ul.parentNode.insertBefore(bar, ul);
    var empty = el('p', 'notice ch-empty', 'No pages in this chapter match that filter.');
    empty.hidden = true;
    ul.parentNode.insertBefore(empty, ul);
    ul._countEl = $('.ch-count', bar);
    ul._treeBtn = $('.ch-tree-btn', bar);
    ul._emptyEl = empty;
  }
  applyChapterState(ul);
}
function filterDocsLanding(q) {
  var wrap = $('.sheet.contents', main);
  if (!wrap) return;
  var query = (q || '').trim().toLowerCase();
  var parts = $$('.docs-part', wrap);
  var totalChaps = 0, totalPages = 0, shownChaps = 0, shownPages = 0;
  parts.forEach(function (part) {
    var partShown = 0;
    $$('.chap', part).forEach(function (chap) {
      totalChaps++;
      var headText = (($('.chap-title', chap) || {}).textContent + ' ' + (($('.chap-blurb', chap) || {}).textContent || '')).toLowerCase();
      var lis = $$('.chap-pages > li', chap);
      totalPages += lis.length;
      if (!query) {
        chap.classList.remove('is-hidden', 'is-filtering');
        lis.forEach(function (li) { li.classList.remove('is-hidden'); });
        partShown++; shownChaps++; shownPages += lis.length;
        return;
      }
      var chapMatch = headText.indexOf(query) !== -1;
      var pageHits = 0;
      lis.forEach(function (li) {
        var hit = chapMatch || (li.textContent || '').toLowerCase().indexOf(query) !== -1;
        li.classList.toggle('is-hidden', !hit);
        if (hit) pageHits++;
      });
      var show = chapMatch || pageHits > 0;
      chap.classList.toggle('is-hidden', !show);
      chap.classList.toggle('is-filtering', show);
      if (show) { partShown++; shownChaps++; shownPages += pageHits; }
    });
    part.classList.toggle('is-empty', partShown === 0);
  });
  var cnt = $('.docs-count', wrap);
  if (cnt) {
    cnt.textContent = query
      ? shownPages + ' matching ' + (shownPages === 1 ? 'page' : 'pages') + ' in ' + shownChaps + ' ' + (shownChaps === 1 ? 'chapter' : 'chapters')
      : totalChaps + ' chapters \u00b7 ' + totalPages + ' pages';
  }
  var empty = $('.docs-empty', wrap);
  if (empty) empty.hidden = !(query && shownChaps === 0);
}
function initDocsLanding() {
  var inp = $('.docs-q', main);
  if (inp) inp.value = '';
}

/* ---------------------------------------------------------------- the switches */
var swMac = $('#ui-sw-mac'), swTheme = $('#ui-sw-theme'), swAnim = $('#ui-sw-anim');
function applyMac() {
  var on = root.getAttribute('data-mac') === 'on';
  $$('kbd.k').forEach(function (k) { k.textContent = k.getAttribute(on ? 'data-m' : 'data-w'); });
}
function setMac(on, persist) {
  root.setAttribute('data-mac', on ? 'on' : 'off');
  swMac.setAttribute('aria-pressed', on ? 'true' : 'false');
  applyMac();
  if (persist) Store.setPref('mac', on ? 'on' : 'off');
}
function isDark() {
  return root.getAttribute('data-theme') !== 'light';      // the black screen is the look; light is the other choice
}
function setTheme(dark, persist) {
  root.setAttribute('data-theme', dark ? 'dark' : 'light');
  swTheme.setAttribute('aria-pressed', dark ? 'true' : 'false');
  if (persist) Store.setPref('theme', dark ? 'dark' : 'light');
}
/* UI animations: on unless switched off, and off by default when the system asks for reduced motion */
function animWanted() {
  var p = Store.pref('anim');
  if (p === 'on' || p === 'off') return p === 'on';
  return !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
}
function setAnim(on, persist) {
  root.setAttribute('data-anim', on ? 'on' : 'off');
  if (swAnim) swAnim.setAttribute('aria-pressed', on ? 'true' : 'false');
  if (persist) Store.setPref('anim', on ? 'on' : 'off');
}

/* ---------------------------------------------------------------- saved copies of what lives on other websites
   Pages show videos, playlists, pictures and animations that live on other websites. Whatever the module's offline setup
   (<module>/offline/, run by the reader) saved in <module>/local-copies/ is used instead; where nothing is saved the page stays as it is.
     <video id>.mp4 or .webm                 a "Watch on YouTube" card (a.video[data-yt]) becomes a player; a link to the video
                                             (a[data-yt-link]) opens the copy
     <playlist id>/1.mp4, 2.mp4 ...          a playlist card (a.video[data-yt-list]) becomes a player with Previous and Next;
                                             a link to a playlist (a[data-yt-list-link]) toggles the same player inline
     any other item (offline/items.json)     a link (a[data-off][data-off-file]) opens the saved file; a picture, video or audio
                                             element with the same attributes shows it instead of the address it was given
   local-copies/offline-index.js (written by the setup, loaded here as a script because a page opened from a folder cannot fetch)
   says which ending a saved picture got. Without it the exact names are tried, so a file saved by hand works too.
   The page "Set up offline use" (a [data-offline-setup] panel) shows what is saved and the menu for Windows, macOS and Linux. */
function offlineIndex(module) {          // read again every time: the setup may have run since the page was opened
  return new Promise(function (resolve) {
    var s = document.createElement('script');
    if (window.HUB_OFFLINE) delete window.HUB_OFFLINE[module];
    s.charset = 'utf-8';
    s.src = moduleBase(module) + '/local-copies/offline-index.js?r=' + Date.now();
    function done(ok) {
      if (s.parentNode) s.parentNode.removeChild(s);
      var o = ok && window.HUB_OFFLINE && window.HUB_OFFLINE[module];
      resolve(o && typeof o === 'object' ? o : null);
    }
    s.onload = function () { done(true); };
    s.onerror = function () { done(false); };
    document.head.appendChild(s);
  });
}
function encPath(p) { return String(p).split('/').map(encodeURIComponent).join('/'); }
function detectOS() {
  var plat = String((navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '').toLowerCase();
  var ua = String(navigator.userAgent || '').toLowerCase();
  if (/^win/.test(plat) || ua.indexOf('windows') !== -1) return 'windows';
  if (/^mac|^iphone|^ipad/.test(plat) || ua.indexOf('mac os') !== -1 || ua.indexOf('macintosh') !== -1) return 'macos';
  return 'linux';
}
/* the folder of a module as a path for the shell of one system, or '' when the page was not opened from a folder (or the folder is not
   one that system can name). The page then shows the path relative to the hub folder. */
function moduleDir(os, module) {
  if (location.protocol !== 'file:') return '';
  var p, rel = moduleRel(module);
  try { p = decodeURIComponent(location.pathname); } catch (e) { return ''; }
  p = p.replace(/[^\/]*$/, '');
  var drive = /^\/[A-Za-z]:\//.test(p), unc = !!location.host;
  if (os === 'windows') {
    var wrel = rel.replace(/\//g, '\\');
    if (drive) return p.slice(1).replace(/\//g, '\\') + 'modules\\' + wrel + '\\offline';
    if (unc) return '\\\\' + location.host + p.replace(/\//g, '\\') + 'modules\\' + wrel + '\\offline';
    return '';
  }
  if (drive || unc) return '';
  return p + 'modules/' + rel + '/offline';
}
function shellLine(os, tpl, dir) {
  var d = dir;
  if (os === 'windows') {
    if (tpl.indexOf('& ') === 0) d = dir.replace(/[`$"]/g, '`$&');            // PowerShell: ` escapes inside double quotes
    return tpl.replace('{dir}', function () { return d; });
  }
  return tpl.replace('{dir}', function () { return d.replace(/'/g, "'\\''"); });
}
function copyText(text, done) {
  function fallback() {
    var ta = document.createElement('textarea'), ok = false;
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    done(ok);
  }
  if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) navigator.clipboard.writeText(text).then(function () { done(true); }, fallback);
  else fallback();
}
function setupOSMenu(module) {
  var wrap = $('[data-off-os]', main);
  if (!wrap || wrap.getAttribute('data-ready')) return;
  wrap.setAttribute('data-ready', '1');
  var panels = $$('.off-os-panel', wrap), names = { windows: 'Windows', macos: 'macOS', linux: 'Linux' }, tabs = [];
  var bar = el('div', 'off-tabs');
  bar.setAttribute('role', 'tablist');
  bar.setAttribute('aria-label', 'Your computer');
  function show(os, focus) {
    panels.forEach(function (p, i) {
      var on = p.getAttribute('data-os') === os;
      p.hidden = !on;
      tabs[i].setAttribute('aria-selected', on ? 'true' : 'false');
      tabs[i].tabIndex = on ? 0 : -1;
      if (on && focus) tabs[i].focus();
    });
  }
  panels.forEach(function (p, i) {
    var os = p.getAttribute('data-os'), b = el('button', 'off-tab', names[os] || os);
    b.type = 'button';
    b.id = 'off-tab-' + os;
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-controls', p.id);
    p.setAttribute('role', 'tabpanel');
    p.setAttribute('aria-labelledby', b.id);
    b.addEventListener('click', function () { show(os, false); });
    b.addEventListener('keydown', function (e) {
      var k = e.key, j = k === 'ArrowRight' ? i + 1 : k === 'ArrowLeft' ? i - 1 : k === 'Home' ? 0 : k === 'End' ? panels.length - 1 : -1;
      if (j < 0) return;
      e.preventDefault();
      show(panels[(j + panels.length) % panels.length].getAttribute('data-os'), true);
    });
    tabs.push(b);
    bar.appendChild(b);
  });
  wrap.insertBefore(bar, wrap.firstChild);
  var want = detectOS(), tilde = location.hash.indexOf('~'), anchor = '';
  try { anchor = tilde === -1 ? '' : decodeURIComponent(location.hash.slice(tilde + 1)); } catch (e) { anchor = ''; }
  panels.forEach(function (p) { if (anchor && (p.id === anchor || p.contains(document.getElementById(anchor)))) want = p.getAttribute('data-os'); });
  if (!panels.some(function (p) { return p.getAttribute('data-os') === want; })) want = panels.length ? panels[0].getAttribute('data-os') : '';
  show(want, false);
  /* the line to paste, with the real folder when it is known (or the module's current section folder path) */
  var rel = moduleRel(module), wrel = rel.replace(/\//g, '\\');
  $$('code[data-tpl]', wrap).forEach(function (c) {
    var os = c.getAttribute('data-os'), dir = moduleDir(os, module);
    if (dir) c.textContent = shellLine(os, c.getAttribute('data-tpl'), dir);
    else c.textContent = shellLine(os, c.getAttribute('data-tpl'), os === 'windows' ? 'modules\\' + wrel + '\\offline' : 'modules/' + rel + '/offline');
  });
  $$('button[data-off-copy]', wrap).forEach(function (btn) {
    var label = btn.textContent;
    btn.addEventListener('click', function () {
      var code = btn.parentNode.querySelector('code');
      copyText(code.textContent, function (ok) {
        if (!ok) {
          var sel = window.getSelection(), r = document.createRange();
          r.selectNodeContents(code);
          sel.removeAllRanges();
          sel.addRange(r);
        }
        btn.textContent = ok ? 'Copied' : 'Press Ctrl+C';
        setTimeout(function () { btn.textContent = label; }, 1800);
      });
    });
  });
  var where = $('[data-off-where]', main), dirNow = moduleDir(detectOS(), module);
  if (where) where.textContent = dirNow || ('modules/' + rel + '/offline');
}
function initLocal(module) {
  /* GitHub Pages version: offline/ and local-copies/ are removed; keep all external media linked online with no 404 probing. */
  void module;
  return;
  var my = tok, BASE = moduleBase(module) + '/', LC = BASE + 'local-copies/', KINDS = ['mp4', 'webm'], ix = null;
  setupOSMenu(module);
  function probe(url, done) {
    var v = document.createElement('video'), fin = false;
    function end(ok) {
      if (fin) return;
      fin = true;
      v.onloadedmetadata = v.onerror = null;
      v.removeAttribute('src');
      try { v.load(); } catch (e) { /* ignore */ }
      done(ok);
    }
    v.preload = 'metadata';
    v.muted = true;
    v.onloadedmetadata = function () { end(true); };
    v.onerror = function () { end(false); };
    v.src = url;
  }
  function probeAudio(url, done) {
    var a = document.createElement('audio'), fin = false;
    function end(ok) {
      if (fin) return;
      fin = true;
      a.onloadedmetadata = a.onerror = null;
      a.removeAttribute('src');
      try { a.load(); } catch (e) { /* ignore */ }
      done(ok);
    }
    a.preload = 'metadata';
    a.muted = true;
    a.onloadedmetadata = function () { end(true); };
    a.onerror = function () { end(false); };
    a.src = url;
  }
  function probeImage(url, done) {
    var im = new Image(), fin = false;
    function end(ok) {
      if (fin) return;
      fin = true;
      im.onload = im.onerror = null;
      im.removeAttribute('src');
      done(ok);
    }
    im.onload = function () { end(true); };
    im.onerror = function () { end(false); };
    im.src = url;
  }
  function isUnprobeableMedia(url) { return /\.(?:avi|mkv|mov)$/i.test(url); }
  function probeAny(url, done) {
    if (/\.(?:mp4|webm|m4v|ogv)$/i.test(url)) probe(url, done);
    else if (/\.(?:ogg|oga|opus|mp3|wav|flac|m4a)$/i.test(url)) probeAudio(url, done);
    else probeImage(url, done);
  }
  var busy = 0, waiting = [];            // at most a few files are checked at the same time (there can be dozens on one page)
  function queue(task) {
    waiting.push(task);
    (function pump() {
      while (busy < 6 && waiting.length) {
        busy++;
        waiting.shift()(function () { busy--; pump(); });
      }
    })();
  }
  function findFile(base, done, hint) {
    var tries = [];
    if (hint) tries.push(LC + encPath(hint));
    KINDS.forEach(function (k) { var u = base + '.' + k; if (tries.indexOf(u) === -1) tries.push(u); });
    var i = 0;
    (function next() {
      if (i >= tries.length) { done(null); return; }
      var u = tries[i++];
      probe(u, function (ok) { if (ok) done(u); else next(); });
    })();
  }
  function padn(n, w) { var s = String(n); while (s.length < w) s = '0' + s; return s; }
  function findList(folder, onFound, onDone) {
    var n = 1, width = 0, found = 0;
    (function item() {
      if (n > 500) { onDone(found); return; }
      var widths = width ? [width] : [1, 2, 3], w = 0;
      (function tryWidth() {
        if (w >= widths.length) { onDone(found); return; }
        var wd = widths[w++];
        findFile(folder + padn(n, wd), function (u) {
          if (!u) { tryWidth(); return; }
          width = wd; found++; n++;
          onFound(u, found);
          item();
        });
      })();
    })();
  }
  /* a saved picture or file of an item: the name the index gave, else the name in items.json, else nothing */
  function savedName(id) { return ix && ix.files && ix.files[id] ? String(ix.files[id]) : ''; }
  function findSaved(id, file, done) {
    var names = [], h = savedName(id);
    if (h) names.push(h);
    if (names.indexOf(file) === -1) names.push(file);
    var i = 0;
    (function next() {
      if (i >= names.length) { done(null); return; }
      var name = names[i++], u = LC + encPath(name);
      if (isUnprobeableMedia(name)) {
        if (h && name === h) { done(u); return; }
        if (location.protocol !== 'file:' && window.fetch) {
          fetch(u, { method: 'HEAD' }).then(function (r) { if (r && r.ok) done(u); else next(); }, next);
          return;
        }
        next();
        return;
      }
      probeAny(u, function (ok) { if (ok) done(u); else next(); });
    })();
  }
  function player(card, isList) {
    var fig = el('figure', 'video-player' + (isList ? ' is-list' : ''));
    var v = el('video');
    v.controls = true;
    v.preload = 'metadata';
    v.setAttribute('playsinline', '');
    fig.appendChild(v);
    var urls = [], at = 0, pos = null, prev = null, next = null;
    function refresh() {
      if (!isList) return;
      pos.textContent = 'Video ' + (at + 1) + ' of ' + urls.length;
      prev.disabled = at === 0;
      next.disabled = at >= urls.length - 1;
    }
    function show(i, play) {
      at = i;
      v.src = urls[i];
      if (play) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () { /* the browser asked for a click first */ }); }
      refresh();
    }
    if (isList) {
      var b = el('div', 'vp-bar');
      prev = el('button', 'vp-btn', 'Previous');
      next = el('button', 'vp-btn', 'Next');
      pos = el('span', 'vp-pos');
      prev.type = next.type = 'button';
      pos.setAttribute('aria-live', 'polite');
      b.appendChild(prev); b.appendChild(pos); b.appendChild(next);
      fig.appendChild(b);
      prev.addEventListener('click', function () { if (at > 0) show(at - 1, true); });
      next.addEventListener('click', function () { if (at < urls.length - 1) show(at + 1, true); });
      v.addEventListener('ended', function () { if (at < urls.length - 1) show(at + 1, true); });
    }
    var cap = el('figcaption', '', isList ? 'This plays the copies saved in the local-copies folder. ' : 'This plays the copy saved in the local-copies folder. ');
    var yt = el('a', 'ext', isList ? 'Open the playlist on YouTube' : 'Watch on YouTube');
    yt.href = card.href; yt.target = '_blank'; yt.rel = 'noopener noreferrer';
    cap.appendChild(yt);
    fig.appendChild(cap);
    return { fig: fig, add: function (u) { urls.push(u); if (urls.length === 1) show(0, false); else refresh(); } };
  }
  function swapCard(card, p) {
    var note = card.nextElementSibling;
    if (note && note.classList.contains('video-note')) note.remove();
    card.parentNode.replaceChild(p.fig, card);
  }
  function savedLink(a, u, what) {
    if (!a.isConnected) return;
    a.href = u;
    a.classList.remove('ext');
    a.classList.add('saved');
    a.title = what;
    var n = a.nextElementSibling;                          // the small Wayback Machine link that follows a link to another website is not needed
    if (n && n.classList.contains('ia')) n.style.display = 'none';
  }
  function say(td, ok, text) {
    if (!td.isConnected) return;
    td.textContent = '';
    td.appendChild(el('span', ok ? 'lc-yes' : 'lc-no', text));
    tally();
  }
  /* ---- the setup page: the status of every item and the summary at the top */
  var panel = $('[data-offline-setup]', main), cells = $$('td[data-lc]', main);
  function tally() {
    if (!panel || !panel.isConnected) return;
    var yes = 0, wait = 0, n = cells.length, total = Number(panel.getAttribute('data-total')) || n;
    cells.forEach(function (td) { if (td.querySelector('.lc-yes')) yes++; else if (td.querySelector('.lc-wait')) wait++; });
    var count = $('[data-off-count]', panel), bar = $('[data-off-bar]', panel), when = $('[data-off-when]', panel);
    count.textContent = wait ? 'Checking what is saved (' + (n - wait) + ' of ' + n + ')'
      : yes >= total ? (total === 1 ? 'The 1 item is saved. This module works offline.' : 'All ' + total + ' items are saved. This module works offline.')
      : yes === 0 ? 'Nothing is saved yet. ' + (total === 1 ? 'The 1 item still comes' : total + ' items still come') + ' from the internet.'
      : yes + ' of ' + total + ' items are saved. ' + (total - yes) + ' still ' + (total - yes === 1 ? 'comes' : 'come') + ' from the internet.';
    bar.style.width = (total ? Math.round(100 * Math.min(yes, total) / total) : 0) + '%';
    panel.classList.toggle('is-complete', !wait && yes >= total);
    panel.classList.toggle('is-empty', !wait && yes === 0);
    var made = ix && ix.made ? new Date(ix.made) : null;
    when.textContent = made && !isNaN(made.getTime()) ? 'The setup last ran ' + made.toLocaleString() + '.' : 'The setup has not run yet.';
  }
  function probeCells() {
    cells.forEach(function (td) {
      var kind = td.getAttribute('data-lc'), path = td.getAttribute('data-path') || '';
      if (kind === 'video') {
        findFile(BASE + path, function (u) { say(td, !!u, u ? 'Saved: ' + decodeURIComponent(u.split('/').pop()) : 'Not saved yet'); }, savedName(td.getAttribute('data-off')));
      } else if (kind === 'list') {
        findList(BASE + path, function () { /* counted below */ }, function (n) {
          say(td, n > 0, n > 0 ? (n === 1 ? 'Saved: 1 video' : 'Saved: ' + n + ' videos') : 'Not saved yet');
        });
      } else if (kind === 'file') {
        queue(function (release) {
          findSaved(td.getAttribute('data-off'), path.replace(/^local-copies\//, ''), function (u) {
            release();
            say(td, !!u, u ? 'Saved: ' + decodeURIComponent(u.split('/').pop()) : 'Not saved yet');
          });
        });
      } else if (kind === 'image') {
        probeImage(BASE + path, function (ok) { say(td, ok, ok ? 'Saved: ' + decodeURIComponent(path.split('/').pop()) : 'Not saved yet'); });
      }
    });
  }
  function resetCells() { cells.forEach(function (td) { td.textContent = ''; td.appendChild(el('span', 'lc-wait', 'Checking')); }); }

  offlineIndex(module).then(function (index) {
    if (my !== tok) return;
    ix = index;
    $$('a.video[data-yt]', main).forEach(function (card) {
      var id = card.getAttribute('data-yt');
      findFile(LC + encodeURIComponent(id), function (u) {
        if (!u || !card.isConnected) return;
        var p = player(card, false);
        p.add(u);
        swapCard(card, p);
      }, savedName(id));
    });
    $$('a.video[data-yt-list]', main).forEach(function (card) {
      var p = null;
      findList(LC + encodeURIComponent(card.getAttribute('data-yt-list')) + '/', function (u) {
        if (!card.isConnected && !p) return;
        if (!p) { p = player(card, true); swapCard(card, p); }
        p.add(u);
      }, function () { /* the list ends at the first number that is missing */ });
    });
    $$('a[data-yt-link]', main).forEach(function (a) {
      var id = a.getAttribute('data-yt-link');
      findFile(LC + encodeURIComponent(id), function (u) {
        if (!u || !a.isConnected) return;
        savedLink(a, u, 'Opens the copy saved in the local-copies folder');
        a.insertAdjacentText('afterend', ' (saved copy)');
      }, savedName(id));
    });
    $$('a[data-yt-list-link]', main).forEach(function (a) {
      var id = a.getAttribute('data-yt-list-link'), orig = a.href, p = null, count = 0, note = null;
      findList(LC + encodeURIComponent(id) + '/', function (u) {
        if (!a.isConnected) return;
        count++;
        if (!p) {
          var fakeCard = { href: orig };
          p = player(fakeCard, true);
          p.fig.hidden = true;
          var host = a.closest('li, td, dd, p, div') || a.parentNode;
          if (host) {
            if (/^(?:LI|TD|DD)$/.test(host.tagName)) host.appendChild(p.fig);
            else if (host.parentNode) host.parentNode.insertBefore(p.fig, host.nextSibling);
          }
          savedLink(a, u, 'Plays the saved playlist copies from the local-copies folder');
          note = document.createTextNode(' (saved: 1 video)');
          if (a.nextSibling) a.parentNode.insertBefore(note, a.nextSibling); else a.parentNode.appendChild(note);
          a.addEventListener('click', function (ev) {
            ev.preventDefault();
            p.fig.hidden = !p.fig.hidden;
            if (!p.fig.hidden) p.fig.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          });
        } else if (note) {
          note.nodeValue = ' (saved: ' + count + ' videos)';
        }
        p.add(u);
      }, function () { /* the list ends at the first number that is missing */ });
    });
    $$('[data-off][data-off-file]', main).forEach(function (n) {
      var id = n.getAttribute('data-off'), file = n.getAttribute('data-off-file'), tag = n.tagName;
      function use(u) {
        if (!n.isConnected) return;
        if (tag === 'A') { savedLink(n, u, 'Opens your saved copy, which works offline'); return; }
        var orig = n.getAttribute('src');
        if (tag === 'IMG') n.addEventListener('error', function back() { n.removeEventListener('error', back); if (orig) n.setAttribute('src', orig); });
        n.setAttribute('src', u);
        n.removeAttribute('data-remote');
        var m = tag === 'SOURCE' ? n.parentNode : n;
        if (m && m.load && (tag === 'SOURCE' || tag === 'VIDEO' || tag === 'AUDIO')) { try { m.load(); } catch (e) { /* ignore */ } }
      }
      if (savedName(id)) use(LC + encPath(savedName(id)));      // the setup wrote it down: no need to ask the disk
      else queue(function (release) { findSaved(id, file, function (u) { release(); if (u) use(u); }); });
    });
    if (cells.length) probeCells();
  });
  var again = $('[data-off-refresh]', main);
  if (again) {
    again.addEventListener('click', function () {
      again.disabled = true;
      resetCells();
      tally();
      offlineIndex(module).then(function (index) {
        ix = index;
        probeCells();
        setTimeout(function () { again.disabled = false; }, 800);
      });
    });
  }
}

/* ---------------------------------------------------------------- search */
var finder = $('#ui-finder'), qInput = $('#ui-finder-q'), qList = $('#ui-finder-list'), qHint = $('#ui-finder-hint'), qScope = $('#ui-finder-scope');
var HINT = qHint.textContent, idx = {}, results = [], selected = -1, searchScope = 'module', lastFocus = null, qTimer = null;
function words(s) { return s.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean); }
function mk(o, module) {
  var e = { module: module, u: o.u, kind: o.k, title: o.t || '', keys: o.y || '', path: o.p || '', body: o.b || '', color: o.c || '', level: o.l || '' };
  e.titleW = words(e.title); e.keysW = words(e.keys);
  e.pathL = e.path.toLowerCase(); e.bodyL = e.body.toLowerCase();
  return e;
}
function ensureIndex(ids) {
  return Promise.all(ids.map(function (id) {
    if (idx[id]) return null;
    return loadScript(moduleBase(id) + '/search.js').then(function () {
      idx[id] = (HUB.searchData[id] || [])
        .filter(function (o) { return o.u !== 'docs/offline' && (!o.u || o.u.indexOf('docs/offline~') !== 0); })
        .map(function (o) { return mk(o, id); });
    }).catch(function () { idx[id] = []; });
  }));
}
function scopeIds() { return searchScope === 'all' || !curModule ? MODULES.map(function (t) { return t.id; }) : [curModule]; }
function tokenHit(tokens, term) {
  var best = 0;
  for (var i = 0; i < tokens.length; i++) {
    var t = tokens[i];
    if (t === term) return 2;
    if (term.length > 1 && t.indexOf(term) === 0) best = 1;
  }
  return best;
}
function score(e, terms, phrase) {
  var s = 0, i;
  for (i = 0; i < terms.length; i++) {
    var term = terms[i], hit = 0, th = tokenHit(e.titleW, term), kh = tokenHit(e.keysW, term);
    if (th) { hit = 1; s += th === 2 ? 10 : 7; }
    if (kh) { hit = 1; s += kh === 2 ? 9 : 5; }
    if (!hit && e.pathL.indexOf(term) !== -1 && term.length > 1) { hit = 1; s += 2; }
    if (!hit) {
      if (term.length === 1) { if (words(e.body).indexOf(term) !== -1) { hit = 1; s += 1; } }
      else if (e.bodyL.indexOf(term) !== -1) { hit = 1; s += 1; }
    }
    if (!hit) return 0;
  }
  if (terms.length > 1) {
    if (e.titleW.join(' ').indexOf(phrase) !== -1) s += 14;
    if (e.keysW.join(' ').indexOf(phrase) !== -1) s += 14;
    if (e.bodyL.indexOf(terms.join(' ')) !== -1) s += 4;
  }
  if (e.kind === 'page' || e.kind === 'lesson') s += 4;
  else if (e.kind === 'chapter') s += 3;
  else if (e.kind === 'exercise') s += 3;
  else if (e.kind === 'heading' && e.level === 'H2') s += 1;
  if (e.kind === 'row' && e.u.indexOf('quick-reference') !== -1) s -= 0.5;
  return s;
}
function snippet(e, terms) {
  var src = e.body || '';
  if (!src) return '';
  var low = src.toLowerCase(), pos = -1, i;
  for (i = 0; i < terms.length; i++) { var p = low.indexOf(terms[i]); if (p !== -1 && (pos === -1 || p < pos)) pos = p; }
  var start = Math.max(0, pos === -1 ? 0 : pos - 50), out = src.substr(start, 150);
  return (start > 0 ? '\u2026 ' : '') + out + (start + 150 < src.length ? ' \u2026' : '');
}
function highlight(str, terms) {
  var frag = document.createDocumentFragment(), real = terms.filter(function (t) { return t.length > 1; });
  if (!real.length) { frag.appendChild(document.createTextNode(str)); return frag; }
  var re = new RegExp('(' + real.map(function (t) { return t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|') + ')', 'ig');
  str.split(re).forEach(function (part, i) {
    if (i % 2 === 1) { var m = document.createElement('mark'); m.textContent = part; frag.appendChild(m); }
    else if (part) frag.appendChild(document.createTextNode(part));
  });
  return frag;
}
function renderResults() {
  qList.textContent = '';
  results.forEach(function (r, i) {
    var e = r.e, li = el('li'), a = el('a'), sw = el('span', 'sw'), main_ = el('span', 'r-main'), title = el('span', 'r-title');
    li.setAttribute('role', 'option');
    li.setAttribute('aria-selected', i === selected ? 'true' : 'false');
    li.style.setProperty('--c', e.color || 'var(--hue)');
    a.href = href(e.module, e.u);
    sw.style.setProperty('--c', e.color || 'var(--hue)');
    a.appendChild(sw);
    title.appendChild(highlight(e.title, r.terms));
    if (e.keys && e.keys !== '\u2014') {
      var k = el('kbd');
      k.textContent = e.keys.length > 48 ? e.keys.slice(0, 46) + '\u2026' : e.keys;
      title.appendChild(k);
    }
    if (e.kind === 'exercise' || e.kind === 'lesson') title.appendChild(el('span', 'r-kind', e.kind === 'exercise' ? 'Exercise' : 'Lesson'));
    main_.appendChild(title);
    var tm = manifest(e.module), pathText = ((searchScope === 'all' || !curModule) && MODULES.length > 1 && tm ? tm.title + ' > ' : '') + e.path;
    main_.appendChild(el('span', 'r-path', pathText));
    var sn = snippet(e, r.terms);
    if (sn) { var s = el('span', 'r-snip'); s.appendChild(highlight(sn, r.terms)); main_.appendChild(s); }
    a.appendChild(main_);
    a.addEventListener('click', function () { closeFinder(true); lastClickAt = Date.now(); });
    a.addEventListener('mousemove', function () { if (selected !== i) { selected = i; markSel(); } });
    li.appendChild(a);
    qList.appendChild(li);
  });
}
function markSel() {
  $$('li', qList).forEach(function (li, i) {
    li.setAttribute('aria-selected', i === selected ? 'true' : 'false');
    if (i === selected) li.scrollIntoView({ block: 'nearest' });
  });
}
function runSearch() {
  var q = qInput.value.trim().toLowerCase(), ids = scopeIds();
  if (q.length < 2) { results = []; selected = -1; renderResults(); qHint.textContent = HINT; return; }
  if (ids.some(function (id) { return !idx[id]; })) {
    qHint.textContent = 'Loading the search index\u2026';
    ensureIndex(ids).then(runSearch);
    return;
  }
  var terms = words(q), phrase = terms.join(' '), scored = [];
  if (!terms.length) { results = []; renderResults(); qHint.textContent = HINT; return; }
  ids.forEach(function (id) {
    idx[id].forEach(function (e) { var s = score(e, terms, phrase); if (s > 0) scored.push({ e: e, s: s, terms: terms }); });
  });
  scored.sort(function (a, b) { return b.s - a.s || a.e.body.length - b.e.body.length; });
  results = scored.slice(0, 40);
  selected = results.length ? 0 : -1;
  renderResults();
  qHint.textContent = results.length
    ? (scored.length > 40 ? 'Showing the best 40 of ' + scored.length + ' matches.' : plural(scored.length, 'match', 'matches') + '.') + ' Enter opens the highlighted one.'
    : 'Nothing matches. Try fewer or shorter words.';
}
function renderScope() {
  var show = !!curModule && MODULES.length > 1;
  qScope.hidden = !show;
  if (!show) return;
  var tm = manifest(curModule);
  qScope.innerHTML = '<button type="button" data-scope="module" aria-pressed="' + (searchScope === 'module') + '">' + esc(tm.title) + '</button>' +
    '<button type="button" data-scope="all" aria-pressed="' + (searchScope === 'all') + '">All modules</button>';
}
function openFinder() {
  lastFocus = document.activeElement;
  finder.hidden = false;
  closeDrawer();
  renderScope();
  qInput.focus();
  qInput.select();
  ensureIndex(scopeIds());
  if (qInput.value.trim().length > 1) runSearch();
}
function closeFinder(jumped) {
  finder.hidden = true;
  if (!jumped && lastFocus && lastFocus.focus) lastFocus.focus();
}

/* ---------------------------------------------------------------- progress dialog: backup, load, reset, undo */
var dlg = $('#ui-dlg'), dlgBody = $('#ui-dlg-body'), dlgState = { view: 'main', pending: null, scope: 'all' };
function fmtTime(ms) {
  var d = new Date(ms), p = function (n) { return (n < 10 ? '0' : '') + n; };
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
}
function statBlock(id) {
  var T = manifest(id), c = counts(id);
  var rows = '<div><span>Everything</span><span>' + c.done + '/' + c.total + '</span></div>' + bar('all@' + id, T.title, 'thin');
  if (c.guideTotal && c.docsTotal) rows += '<div><span>' + esc(T.guideTitle || 'Guide') + '</span><span>' + c.guide + '/' + c.guideTotal + '</span></div>';
  if (c.docsTotal) rows += '<div><span>' + esc(T.docsTitle || 'Documentation') + '</span><span>' + c.docs + '/' + c.docsTotal + '</span></div>';
  return '<div class="stat">' + rows + '</div>';
}
function renderDlg() {
  var h = '', T = curModule ? manifest(curModule) : null, u = Store.undoInfo(), s = dlgState;
  $('#ui-dlg-title').textContent = s.view === 'modules' ? 'Module control' : 'Your progress';
  if (s.view === 'modules') {
    h = moduleControlHtml();
  } else if (s.view === 'reset') {
    var n = Object.keys(Store.module(s.module).done).filter(function (k) { return s.scope === 'all' || (s.scope === 'guide' ? /^[ek]:/.test(k) : /^d:/.test(k)); }).length;
    var tm = manifest(s.module);
    h = '<h3>Reset ' + (s.scope === 'all' ? 'everything in ' : s.scope === 'guide' ? 'the guide in ' : 'the documentation ticks in ') + esc(tm.title) + '?</h3>' +
      '<p>This clears ' + plural(n, 'saved tick', 'saved ticks') + ' and your place in ' + esc(tm.title) + '. Other modules are not touched. You can undo it right after, and from this window until you change something else.</p>' +
      '<div class="dlg-actions"><button type="button" class="btn danger" data-dlg="reset-do">Yes, reset it</button><button type="button" class="btn" data-dlg="back">Cancel</button></div>';
  } else if (s.view === 'import') {
    var o = s.pending, rows = '', modKeys = Object.keys(o.modules);
    modKeys.forEach(function (id) {
      var tm2 = manifest(id), nIn = Object.keys(o.modules[id].done || {}).length;
      var inDesc = nIn ? plural(nIn, 'tick', 'ticks') + ' in the file' : (o.modules[id].last ? 'resume spot in the file' : '0 ticks in the file');
      rows += '<div><span>' + esc(tm2 ? tm2.title : id) + (tm2 ? '' : ' (not installed here)') + '</span><span>' + inDesc + ', ' + plural(tm2 ? Store.countKeys(id) : 0, 'tick', 'ticks') + ' here</span></div>';
    });
    if (!modKeys.length) rows = '<div><span>No module progress in this file yet.</span><span></span></div>';
    h = '<h3>Load ' + (o.files > 1 ? 'these ' + o.files + ' files' : 'this file') + '?</h3><p>' + (o.files > 1 ? 'The newest was saved ' : 'The file was saved ') + esc(o.saved ? fmtTime(Date.parse(o.saved)) : 'at an unknown time') + '.</p><div class="stat">' + rows + '</div>' +
      '<p><strong>Replace</strong> swaps what is saved here for the file. <strong>Add</strong> keeps what you have and adds the ticks from the file.</p>' +
      '<div class="dlg-actions"><button type="button" class="btn primary" data-dlg="import-replace">Replace my progress</button><button type="button" class="btn" data-dlg="import-merge">Add to my progress</button><button type="button" class="btn" data-dlg="back">Cancel</button></div>';
  } else {
    if (T) h += '<h3>' + esc(T.title) + '</h3>' + statBlock(T.id);
    else {
      var pSecs = groupedSections();
      if (pSecs.length > 1) {
        h += '<h3>Your modules</h3>' + pSecs.map(function (sec) {
          return '<h4 class="dlg-sec-title">' + esc(sec.title) + '</h4>' + sec.modules.map(function (t) {
            return '<h5 class="dlg-mod-title">' + esc(t.title) + '</h5>' + statBlock(t.id);
          }).join('');
        }).join('');
      } else {
        h += '<h3>Your modules</h3>' + MODULES.map(function (t) { return '<h4 style="margin:.8em 0 .3em">' + esc(t.title) + '</h4>' + statBlock(t.id); }).join('');
      }
    }
    var lb = Store.pref('lastBackup');
    if (IS_WEB) {
      h += '<h3>Save &amp; load progress file</h3><p>Your progress saves automatically in this browser. Download a progress file to back it up or take it to another browser or device, then upload it whenever you come back to pick up where you left off. One file holds every module (and you can also upload individual <code>&lt;module&gt;-progress.js</code> files). <span class="meta">Last downloaded: ' + (lb ? fmtTime(lb) : 'never') + '.</span></p>' +
        '<div class="dlg-actions"><button type="button" class="btn primary" data-dlg="export">Download progress file</button><button type="button" class="btn" data-dlg="import">Upload progress file\u2026</button></div>';
      h += webFileSection();
    } else {
      h += fileSection();
      h += '<h3>Back up</h3><p>Save your progress to a file, then load it here or in another browser. One backup file holds every module. <span class="meta">Last backup: ' + (lb ? fmtTime(lb) : 'never') + '.</span></p>' +
        '<div class="dlg-actions"><button type="button" class="btn" data-dlg="export">Save a backup file</button><button type="button" class="btn" data-dlg="import">Load a backup file</button></div>';
    }
    if (u) h += '<p><strong>Last change:</strong> ' + esc(u.label) + ' (' + esc(fmtTime(u.at)) + '). <button type="button" class="link-btn" data-dlg="undo">Undo it</button></p>';
    if (T) {
      var P = HUB.packs[T.id], opts = [['all', 'Everything in ' + T.title + (T.docs.length ? ': guide, documentation and checkpoints' : ': exercises and checkpoints')]];
      if (T.guide.length && T.docs.length) { opts.push(['guide', 'Only the guide: exercises and checkpoints']); opts.push(['docs', 'Only the documentation: pages marked as read']); }
      h += '<h3>Start again</h3><div class="choice" role="radiogroup" aria-label="What to reset">' + opts.map(function (o2, i) {
        return '<label><input type="radio" name="reset-scope" value="' + o2[0] + '"' + (i === 0 ? ' checked' : '') + '> ' + esc(o2[1]) + '</label>';
      }).join('') + '</div><div class="dlg-actions"><button type="button" class="btn danger" data-dlg="reset-ask">Reset\u2026</button></div>';
      void P;
    }
    if (IS_WEB) {
      h += '<p class="fine">Progress is stored locally in this browser' + (FileLink.isOn() ? ' and synced to your chosen folder' : '') + ' — nothing is sent to a server. If you switch browsers, use another device, or clear site data, download a progress file first and upload it afterwards.' +
        (Store.unsaved() ? ' <strong>This browser is blocking site storage right now (for example in a private window), so download a progress file before closing this tab.</strong>' : '') + '</p>';
    } else {
      h += '<p class="fine">Progress is saved in this browser, for this copy of the site' + (FileLink.isOn() ? ', and in the progress files' : '') + '. If you move the folder, switch browsers or clear site data, ' +
        (FileLink.isOn() ? 'keep the progress files with the folder, or ' : '') + 'save a backup file first and load it afterwards.' +
        (Store.unsaved() ? ' <strong>This browser is not storing data for local files right now, so your ticks last only until this tab closes.</strong>' : '') + '</p>';
    }
  }
  dlgBody.innerHTML = h;
  paint();
}
/* ---- the progress files (see 15-file.js) */
function moduleNames(ids) {
  return ids.map(function (id) { var m = manifest(id); return m ? m.title : id; }).join(', ');
}
function webFileSection() {
  var f = FileLink.info(), T = curModule ? manifest(curModule) : null, h = '';
  if (T) {
    h += '<p class="fine">Just ' + esc(T.title) + ': download or upload this module’s individual progress file.</p>' +
      '<div class="dlg-actions"><button type="button" class="btn" data-dlg="files-save">Download ' + esc(T.title) + '’s file</button>' +
      '<button type="button" class="btn" data-dlg="files-load">Upload ' + esc(T.title) + '’s file\u2026</button></div>';
  }
  if (f.mode === 'unsupported') return h;
  var when = f.wrote ? ' <span class="meta">Last written ' + esc(fmtTime(f.wrote)) + '.</span>' : '';
  var where = f.folder ? '“' + esc(f.folder) + '”' : 'your folder';
  var pickBtn = '<button type="button" class="btn" data-dlg="file-other">Choose a local folder</button>';
  var stopBtn = '<button type="button" class="btn" data-dlg="file-stop">Stop syncing</button>';
  h += '<h3>Auto-sync to a local folder <span class="meta">(optional)</span></h3>';
  if (f.mode === 'on') {
    h += '<p><strong>On.</strong> Progress files (<code>&lt;module&gt;-progress.js</code>) are automatically updated in ' + where + ' whenever you tick something.' + when + '</p>' +
      (f.err ? '<p class="warn">The last write failed: ' + esc(f.err) + ' It will try again.</p>' : '') +
      '<div class="dlg-actions"><button type="button" class="btn" data-dlg="file-now">Sync now</button>' + pickBtn + stopBtn + '</div>';
  } else if (f.mode === 'allow' || f.mode === 'denied') {
    h += '<p><strong>Waiting for your OK.</strong> Allow this site to read and write ' + where + ' again to resume automatic folder sync.</p>' +
      '<div class="dlg-actions">' + (f.mode === 'denied' ? pickBtn : '<button type="button" class="btn primary" data-dlg="file-allow">Allow</button>' + pickBtn) + stopBtn + '</div>';
  } else if (f.mode === 'lost') {
    h += '<p><strong>Folder not found.</strong> ' + where + ' was moved or removed. Pick a folder again to resume syncing.</p>' +
      '<div class="dlg-actions">' + pickBtn + stopBtn + '</div>';
  } else {
    h += '<p>In Chrome and Edge, you can optionally link a local folder (such as a Dropbox, OneDrive, iCloud, or Syncthing folder) so your progress files stay synced on disk automatically.</p>' +
      (f.err ? '<p class="warn">' + esc(f.err) + '</p>' : '') +
      '<div class="dlg-actions">' + pickBtn + '</div>';
  }
  return h;
}
function fileSection() {
  var f = FileLink.info(), T = curModule ? manifest(curModule) : null, h = '<h3>Progress files</h3>';
  var when = f.wrote ? ' <span class="meta">Last written ' + esc(fmtTime(f.wrote)) + '.</span>' : '';
  var where = f.folder ? '“' + esc(f.folder) + '”' : 'the progress folder';
  var hubBtn = function (primary) { return '<button type="button" class="btn' + (primary ? ' primary' : '') + '" data-dlg="file-connect">Choose the hub folder</button>'; };
  var otherBtn = '<button type="button" class="btn" data-dlg="file-other">Use a different folder</button>';
  var stopBtn = '<button type="button" class="btn" data-dlg="file-stop">Stop</button>';
  var eg = '<code>&lt;module&gt;-progress.js</code>';
  if (f.mode === 'unsupported') {
    var behind = filesOutOfDateNow(), one = behind.length === 1;
    h += '<p>This browser cannot update files by itself (Chrome and Edge can), so the progress files are saved by hand. Your ticks are always kept in this browser. The files are what travels with the folder, and what brings your progress back if the browser clears its data. The hub reads each module’s file from the <code>progress</code> folder next to <code>index.html</code> every time it opens.</p>' +
      (behind.length
        ? '<p class="warn"><strong>' + plural(behind.length, 'progress file is', 'progress files are') + ' out of date:</strong> ' + esc(moduleNames(behind)) + '. Save ' + (one ? 'it' : 'them') + ', then put ' + (one ? 'it' : 'them') + ' in the <code>progress</code> folder, replacing the old ' + (one ? 'one' : 'ones') +
          '. If the browser renames a file (for example <code>&lt;module&gt;-progress (1).js</code>), rename it back.</p>' +
          '<div class="dlg-actions"><button type="button" class="btn primary" data-dlg="files-save-stale">' + (one ? 'Save the progress file' : 'Save the ' + behind.length + ' progress files') + '</button></div>'
        : '<p><strong>Up to date.</strong> The progress files read when this page opened, or saved since, hold everything you have ticked.</p>');
  } else if (f.mode === 'on') {
    h += '<p><strong>On.</strong> Each module keeps its progress in a file of its own, such as ' + eg + ', in ' + where + '. They are updated every time you tick something.' +
      (f.kind === 'hub' ? ' The hub reads them when it opens.' : ' The hub reads the files in its own <code>progress</code> folder when it opens, and the ones in this folder as soon as the browser lets the page open it (it may ask once each visit).') + when + '</p>' +
      (f.err ? '<p class="warn">The last write failed: ' + esc(f.err) + ' It will try again.</p>' : '') +
      (f.remembered ? '' : '<p class="fine">This browser did not keep the folder choice, so it will ask you to choose the folder again next time.</p>') +
      '<div class="dlg-actions"><button type="button" class="btn" data-dlg="file-now">Write them now</button>' + otherBtn +
      (f.kind === 'custom' ? '<button type="button" class="btn" data-dlg="file-connect">Use the hub’s progress folder</button>' : '') + stopBtn + '</div>';
  } else if (f.mode === 'allow' || f.mode === 'denied') {
    h += '<p><strong>Waiting for your OK.</strong> ' + (f.mode === 'denied' ? 'The browser blocked writing to ' : 'The browser wants your OK before this page writes to ') + where +
      ' again. Your ticks are safe in this browser meanwhile, and go into the progress files as soon as you allow it.</p>' +
      '<div class="dlg-actions">' + (f.mode === 'denied' ? hubBtn(true) : '<button type="button" class="btn primary" data-dlg="file-allow">Allow</button>') + otherBtn + stopBtn + '</div>';
  } else if (f.mode === 'lost') {
    h += '<p><strong>Folder not found.</strong> ' + where + ' was moved or removed. Choose the hub folder again to carry on.</p>' +
      '<div class="dlg-actions">' + hubBtn(true) + otherBtn + stopBtn + '</div>';
  } else {
    h += '<p>Keep each module’s progress in a file of its own, for example <code>progress/&lt;module&gt;-progress.js</code>, in the folder next to <code>index.html</code>, and have it updated every time you tick something. ' +
      'The hub reads these files when it opens, so your progress travels with the folder. The browser asks you once to pick the hub folder (the one that holds <code>index.html</code>); ' +
      'or pick another folder to keep the files there instead.</p>' +
      '<p class="fine">The same hub folder is what <strong>Module control</strong> (front page, left menu) uses to read the folders in <code>modules</code> and write <code>hub/modules.js</code>.</p>' +
      (f.err ? '<p class="warn">' + esc(f.err) + '</p>' : '') +
      '<div class="dlg-actions">' + hubBtn(true) + otherBtn + '</div>';
  }
  h += '<p class="fine">By hand: ' + (T ? 'save ' + esc(T.title) + '’s file, or load one' : 'save the files, or load them all at once (pick several in the window that opens)') + '.</p>' +
    '<div class="dlg-actions"><button type="button" class="btn" data-dlg="files-save">' + (T ? 'Save ' + esc(T.title) + '’s progress file' : 'Save all progress files') + '</button>' +
    '<button type="button" class="btn" data-dlg="files-load">' + (T ? 'Load ' + esc(T.title) + '’s progress file…' : 'Load all progress files…') + '</button></div>';
  return h;
}
/* ---- Module control: the modules folder and hub/modules.js (front page, left menu, under Progress) */
var modMsg = '';
function moduleControlHtml() {
  var f = FileLink.info(), hubOn = f.mode === 'on' && f.kind === 'hub', where = f.folder ? '“' + esc(f.kind === 'hub' ? f.folder.replace(/\/[^\/]*$/, '') : f.folder) + '”' : 'the hub folder';
  var reload = function (primary) { return '<button type="button" class="btn' + (primary ? ' primary' : '') + '" data-dlg="mod-reload">Reload modules</button>'; };
  var choose = function (primary) { return '<button type="button" class="btn' + (primary ? ' primary' : '') + '" data-dlg="mod-choose">Choose the hub folder</button>'; };
  var forget = '<button type="button" class="btn" data-dlg="mod-forget">Forget the folder</button>';
  var mSecs = groupedSections();
  var modListHtml = !MODULES.length
    ? '<p><strong>No modules found.</strong> Copy a section folder or module folder into <code>modules</code>, then press Reload modules.</p>'
    : mSecs.length > 1
      ? mSecs.map(function (sec) {
          return '<h4 class="dlg-sec-title">' + esc(sec.title) + '</h4><div class="stat">' + sec.modules.map(function (t) {
            return '<div><span>' + esc(t.title) + '</span><span><code>modules/' + esc(moduleRel(t.id)) + '/</code></span></div>';
          }).join('') + '</div>';
        }).join('')
      : '<div class="stat">' + MODULES.map(function (t) { return '<div><span>' + esc(t.title) + '</span><span><code>modules/' + esc(moduleRel(t.id)) + '/</code></span></div>'; }).join('') + '</div>';
  var h = '<h3>Modules in this hub</h3>' + (modMsg ? '<p><strong>' + esc(modMsg) + '</strong></p>' : '') + modListHtml +
    (BROKEN.length ? '<p class="warn">These folders are in <code>modules</code> but did not load: <strong>' + BROKEN.map(esc).join(', ') +
      '</strong>. A module needs its <code>manifest.js</code>, <code>pack.js</code> and <code>content</code> folder: copy the whole folder again.</p>' : '') +
    '<h3>Adding and removing modules</h3>' +
    '<p>Each section is its own folder inside the <code>modules</code> folder next to <code>index.html</code> (for example <code>modules/&lt;section&gt;/&lt;module&gt;/</code>), and the hub lists modules A to Z by name inside each section. To add a module or an entire section, copy its folder into <code>modules</code>; to remove one, delete its folder. ' +
    'Then press <strong>Reload modules</strong>: the hub reads the folders again and rewrites <code>hub/modules.js</code>, the file that lists them. You never edit that file yourself.</p>' +
    '<h3>Sections</h3>' +
    '<p>Each section folder inside <code>modules/</code> automatically becomes a section on the front page and loads every module inside it (no extra config file needed).</p>' +
    '<ul><li><strong>Add a new section:</strong> drop a folder containing built modules into <code>modules/</code> (for example <code>modules/&lt;section&gt;/&lt;module&gt;/</code>), then press <strong>Reload modules</strong> (or run <code>python3 build_hub.py --scan</code>).</li>' +
    '<li><strong>Move a module between sections:</strong> move its folder from one section folder to another inside <code>modules/</code> and press <strong>Reload modules</strong>. Your saved progress in <code>progress/</code> stays intact.</li>' +
    '<li><strong>Build from a source pack:</strong> set <code>"section"</code> in <code>builder/packs/&lt;id&gt;/module.json</code> (default <code>"Software"</code>) and run <code>python3 build_hub.py &lt;id&gt;</code>; the builder places it into <code>modules/&lt;section&gt;/&lt;id&gt;/</code> automatically.</li></ul>' +
    '<h3>Hub folder</h3>';
  if (f.mode === 'unsupported') {
    var kept = savedModuleIds();
    h += '<p>This browser cannot keep a folder open the way Chrome and Edge can, so it cannot rewrite <code>hub/modules.js</code> itself. After you add or delete a module folder, tell it in one of two ways:</p>' +
      '<ul><li><strong>Choose the modules folder.</strong> Pick the <code>modules</code> folder (or the hub folder that holds it). The hub reads which folders in it are modules and remembers that list <em>in this browser</em>, next to the list in <code>hub/modules.js</code>. Other browsers do not see it.</li>' +
      '<li><strong>Run <code>python3 build_hub.py --scan</code></strong> in the <code>builder</code> folder. It rewrites <code>hub/modules.js</code> for every browser; then press <strong>Reload modules</strong>.</li></ul>' +
      (kept.length ? '<p class="meta">This browser remembers ' + plural(kept.length, 'module folder', 'module folders') + ' from the last pick: ' + kept.map(esc).join(', ') + '.</p>' : '') +
      '<div class="dlg-actions"><button type="button" class="btn primary" data-dlg="mod-pick">Choose the modules folder</button>' + reload(false) +
      (kept.length ? '<button type="button" class="btn" data-dlg="mod-unpick">Forget the remembered list</button>' : '') + '</div>' +
      '<p class="fine">The browser may say it is uploading the folder. Nothing is uploaded or changed: the hub only reads the names of the folders in it. A big folder takes a moment, because the browser lists every file in it, so pick the <code>modules</code> folder rather than something larger.</p>';
  } else if (hubOn) {
    h += '<p><strong>Set.</strong> This page can read the <code>modules</code> folder and write <code>hub/modules.js</code> in ' + where + '. ' +
      '<strong>Reload modules</strong> reads the folders again and writes the list.' + (f.wrote ? ' <span class="meta">Progress files last written ' + esc(fmtTime(f.wrote)) + '.</span>' : '') + '</p>' +
      (f.err ? '<p class="warn">The last write failed: ' + esc(f.err) + '</p>' : '') +
      '<div class="dlg-actions">' + reload(true) + choose(false) + forget + '</div>';
  } else if (f.mode === 'allow' || f.mode === 'denied') {
    h += '<p><strong>Waiting for your OK.</strong> ' + (f.mode === 'denied' ? 'The browser blocked access to ' : 'The browser wants your OK before this page reads and writes ') + where + (f.mode === 'denied' ? '.' : ' again.') + '</p>' +
      '<div class="dlg-actions">' + (f.mode === 'denied' ? choose(true) : '<button type="button" class="btn primary" data-dlg="mod-allow">Allow</button>' + choose(false)) + reload(false) + forget + '</div>';
  } else if (f.mode === 'lost') {
    h += '<p><strong>Folder not found.</strong> ' + where + ' was moved or removed. Choose the hub folder again.</p>' +
      '<div class="dlg-actions">' + choose(true) + reload(false) + forget + '</div>';
  } else if (f.mode === 'on') {          // a folder is set, but it is not the hub folder
    h += '<p><strong>Not the hub folder.</strong> This page is keeping your progress files in ' + where + ', which is not the hub folder. To read the modules, choose the folder that holds <code>index.html</code>.</p>' +
      '<div class="dlg-actions">' + choose(true) + reload(false) + forget + '</div>';
  } else {
    h += '<p><strong>Not set.</strong> A web page cannot look inside a folder unless you let it. Choose the hub folder (the one that holds <code>index.html</code>) once. ' +
      'Until then, <strong>Reload modules</strong> only reads <code>hub/modules.js</code> again.</p>' +
      '<div class="dlg-actions">' + choose(true) + reload(false) + '</div>';
  }
  if (f.mode !== 'unsupported') {
    h += '<p class="fine">Choosing the hub folder gives this page permission to read and change files in it. The hub uses that to read <code>modules</code> and write <code>hub/modules.js</code>, ' +
      'and to keep each module’s progress in a file in <code>progress</code>, as the Progress window describes. The folder is only used after you choose it, and “Forget the folder” makes the page forget it. ' +
      'In a browser that cannot do this, <code>python3 build_hub.py --scan</code> does the same from a terminal.</p>';
  }
  return h;
}
function openModuleControl() {
  lastFocus = document.activeElement;
  dlgState = { view: 'modules', pending: null, scope: 'all', module: curModule };
  modMsg = '';
  renderDlg();
  dlg.hidden = false;
  closeDrawer();
  var f = $('button', dlgBody);
  if (f) f.focus();
}
/* Browsers with no folder picker: the person chooses the modules folder (or the hub folder) with a plain folder input. It gives the page the names
   and paths of the files in it, nothing more, and cannot write. The names of the module folders (those that hold a manifest.js) are kept in this
   browser (pref "moduleList") and added to the list in hub/modules.js on every later visit. */
function modulesInPickedFolder(files) {
  var entries = [];
  files.forEach(function (f) {
    var s = String(f.webkitRelativePath || '').split('/'), sec = '', id = '';
    if (s.length === 5 && s[1] === 'modules' && s[4] === 'manifest.js') { sec = s[2]; id = s[3]; }                  // <hub>/modules/<section>/<id>/manifest.js
    else if (s.length === 4 && s[0] !== 'modules' && s[1] === 'modules' && s[3] === 'manifest.js') { id = s[2]; }   // <hub>/modules/<id>/manifest.js (legacy flat)
    else if (s.length === 4 && s[3] === 'manifest.js') { sec = s[1]; id = s[2]; }                                   // modules/<section>/<id>/manifest.js
    else if (s.length === 3 && s[2] === 'manifest.js') { id = s[1]; }                                               // modules/<id>/manifest.js (legacy flat)
    if (id && /^[a-z0-9][a-z0-9-]*$/.test(id) && (!sec || isSectionFolderName(sec))) {
      var entry = sec ? sec + '/' + id : id;
      if (entries.indexOf(entry) === -1) entries.push(entry);
    }
  });
  return entries.sort();
}
function pickModulesFolder() {                 // called straight from a click: the browser only opens its folder window then
  var inp = document.createElement('input'), before = moduleIdsNow();
  inp.type = 'file';
  inp.multiple = true;
  inp.setAttribute('webkitdirectory', '');
  inp.addEventListener('change', function () {
    var ids = modulesInPickedFolder(Array.prototype.slice.call(inp.files || []));
    if (!ids.length) { showModMsg('That folder has no module folders in it (a module folder holds a manifest.js). Choose the modules folder, or the hub folder that holds it.', 9000); return; }
    Store.setPref('moduleList', JSON.stringify(ids));
    FOUND = ids;
    loadManifests().then(function () { redrawModules(before, 'This browser remembers the list. hub/modules.js was not changed, and other browsers do not see this list.'); });
  });
  inp.click();
}
function filesOutOfDateNow() {             // installed modules whose progress file holds less than the browser does (only where the page cannot rewrite the files itself)
  if (IS_WEB) return [];
  return FileLink.info().mode === 'unsupported' ? Store.filesOutOfDate(MODULES.map(function (m) { return m.id; })) : [];
}
function updateFileBits() {
  var f = FileLink.info(), sub = $('#ui-prog-btn .find-sub'), nb = filesOutOfDateNow().length;
  if (sub) {
    if (IS_WEB) {
      sub.textContent = f.mode === 'on' ? 'syncing to folder' : f.mode === 'allow' || f.mode === 'denied' ? 'folder needs OK' : f.mode === 'lost' ? 'folder missing' : 'Download / Upload';
    } else {
      sub.textContent = nb ? plural(nb, 'file', 'files') + ' to save' : f.mode === 'on' ? (f.kind === 'hub' ? 'saving to progress/' : 'saving to your folder') : f.mode === 'allow' || f.mode === 'denied' ? 'progress files need your OK' : f.mode === 'lost' ? 'progress folder missing' : 'Save/Load/Reset';
    }
  }
  root.setAttribute('data-file', f.mode);
}
function connectFile(hub) {             // hub: the hub folder (the files go into its progress folder); otherwise any folder
  return FileLink.connect(hub).then(function (r) {
    if (r.adopted && r.adopted.length) { afterChange(); toast('Loaded newer progress for ' + moduleNames(r.adopted) + ' from the files in that folder.', { label: 'Undo', fn: undoNow }, 9000); }
    else if (r.ok) toast('The progress files in ' + (r.kind === 'hub' ? 'the progress folder' : 'that folder') + ' are now updated every time you tick something.');
    else if (r.error) toast(r.error, null, 9000);
    if (!dlg.hidden) renderDlg();
  });
}
function offerFile() {                 // once, on the first tick: say that the progress files exist
  if (IS_WEB || FileLink.info().mode !== 'off' || Store.pref('fileAsk')) return;
  Store.setPref('fileAsk', '1');
  toast('Your ticks are saved in this browser. Keep each module’s progress in a file in the hub’s progress folder as well?', { label: 'Set it up', fn: function () { connectFile(true); } }, 15000);
}
function openProgress() {
  lastFocus = document.activeElement;
  dlgState = { view: 'main', pending: null, scope: 'all', module: curModule };
  renderDlg();
  dlg.hidden = false;
  closeDrawer();
  var f = $('button', dlgBody);
  if (f) f.focus();
}
function closeDlg() {
  dlg.hidden = true;
  if (lastFocus && lastFocus.focus) lastFocus.focus();
}
function download(name, text, type) {
  var a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: type || 'application/json' }));
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
}
function readText(file) {
  return new Promise(function (resolve) {
    var rd = new FileReader();
    rd.onload = function () { resolve(String(rd.result)); };
    rd.onerror = function () { resolve(''); };
    rd.readAsText(file);
  });
}
/* Load a backup file, or progress files: opts.multiple lets the person pick several at once ("load all"); opts.only (a module id)
   keeps just that module's progress and refuses a file that has none of it ("load this module's file") */
function pickFiles(opts) {
  var inp = document.createElement('input');
  inp.type = 'file';
  inp.multiple = !!opts.multiple;
  inp.accept = 'application/json,.json,.js,text/javascript';
  inp.addEventListener('change', function () {
    var files = Array.prototype.slice.call(inp.files || []);
    if (!files.length) return;
    Promise.all(files.map(readText)).then(function (texts) {
      var objs = [], blank = 0, bad = 0;
      texts.forEach(function (t) {
        var o = Store.parseBackup(t);          // a backup file (.json) or a progress file (.js)
        if (o) objs.push(o); else if (Store.isBlankFile(t)) blank++; else bad++;
      });
      if (!objs.length) {
        toast(blank && !bad ? (blank === 1 ? 'That progress file is empty: nothing has been ticked in it yet.' : 'Those progress files are empty: nothing has been ticked in them yet.')
          : 'That is not a Learning Hub backup or progress file.');
        return;
      }
      var merged = Store.mergeBackups(objs);
      if (opts.only) {
        var mine = merged.modules[opts.only];
        if (!mine) {
          var m1 = manifest(opts.only);
          toast('That file has progress for ' + moduleNames(Object.keys(merged.modules)) + ', not for ' + (m1 ? m1.title : opts.only) + '.', null, 7000);
          return;
        }
        var only = {};
        only[opts.only] = mine;
        merged.modules = only;
      }
      dlgState = { view: 'import', pending: merged, scope: 'all', module: curModule };
      renderDlg();
      if (blank || bad) toast((bad ? plural(bad, 'file was', 'files were') + ' not a Learning Hub file' : '') + (bad && blank ? ' and ' : '') + (blank ? plural(blank, 'file was', 'files were') + ' empty' : '') + '. The rest is shown here.', null, 7000);
    });
  });
  inp.click();
}
function saveFiles(only) {             // by hand: a module's progress file, or every module's (one download each); only: a list of module ids
  var T = curModule && !only ? manifest(curModule) : null, list = (only ? MODULES.filter(function (t) { return only.indexOf(t.id) !== -1; }) : T ? [T] : MODULES).filter(function (t) { return Store.fileSig(t.id) !== ''; });
  if (!list.length) { toast(T ? 'Nothing is ticked in ' + T.title + ' yet.' : 'Nothing is ticked yet.'); return; }
  list.forEach(function (t, i) { setTimeout(function () { download(t.id + '-progress.js', Store.fileText(t.id), 'text/javascript'); }, i * 350); });
  Store.filesSaved(list.map(function (t) { return t.id; }));
  updateFileBits();
  if (!dlg.hidden) renderDlg();
  toast(IS_WEB
    ? (list.length === 1 ? 'Downloaded ' + list[0].id + '-progress.js. Upload it anytime in Progress to continue.' : 'Downloaded ' + list.length + ' progress files.')
    : (list.length === 1 ? 'Saved ' + list[0].id + '-progress.js to your downloads. Put it in the progress folder next to index.html, replacing the old one.'
      : 'Saved ' + list.length + ' progress files to your downloads. Put them in the progress folder next to index.html, replacing the old ones.'), null, 9000);
}
function afterChange() { paint(); renderDlg(); if (curP) setRail(curP, curTab), setCurrent(parse(location.hash)), paint(); }
function undoNow() {
  if (Store.undo()) { afterChange(); toast('Undone.'); }
}
function doExport() {
  var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; };
  download('learning-hub-progress-' + d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + '.json', JSON.stringify(Store.exportAll(), null, 1));
  Store.setPref('lastBackup', Date.now());
  $$('.backup-nudge', main).forEach(function (n) { n.remove(); });
  toast(IS_WEB ? 'Progress file downloaded. Upload it anytime in Progress to continue.' : 'Backup file saved to your downloads.');
}
function dlgAct(a) {
  var s = dlgState;
  if (a === 'export') { doExport(); renderDlg(); }
  else if (a === 'file-connect') connectFile(true);
  else if (a === 'file-other') connectFile(false);
  else if (a === 'file-allow') FileLink.allow().then(function () { if (!dlg.hidden) renderDlg(); });
  else if (a === 'file-now') FileLink.flushNow().then(function () { toast('The progress files are written.'); });
  else if (a === 'file-stop') { FileLink.stop(); toast(IS_WEB ? 'Stopped syncing to your local folder. Your progress is still saved in this browser.' : 'Stopped. The hub still reads the files in the progress folder when it opens; it just no longer rewrites them.'); }
  else if (a === 'mod-reload') reloadModules();
  else if (a === 'mod-pick') pickModulesFolder();
  else if (a === 'mod-unpick') { Store.setPref('moduleList', ''); reloadModules(); }
  else if (a === 'mod-choose') connectFile(true).then(function () { if (FileLink.isOn() && FileLink.info().kind === 'hub') reloadModules(); });
  else if (a === 'mod-allow') FileLink.allow().then(function () { if (FileLink.isOn() && FileLink.info().kind === 'hub') reloadModules(); else if (!dlg.hidden) renderDlg(); });
  else if (a === 'mod-forget') {
    FileLink.stop();
    modMsg = 'The hub forgot the folder. It no longer rewrites the progress files, and Reload modules now only reads hub/modules.js.';
    renderDlg();
  } else if (a === 'files-save') saveFiles();
  else if (a === 'files-save-stale') saveFiles(filesOutOfDateNow());
  else if (a === 'files-load') pickFiles({ multiple: !curModule, only: curModule });
  else if (a === 'import') pickFiles({ multiple: true, only: '' });
  else if (a === 'back') { dlgState = { view: 'main', pending: null, scope: 'all', module: curModule }; renderDlg(); }
  else if (a === 'import-replace' || a === 'import-merge') {
    Store.snapshot(s.pending.files > 1 ? 'loaded progress files' : 'loaded a file');
    Store.importAll(s.pending, a === 'import-replace' ? 'replace' : 'merge');
    dlgState = { view: 'main', pending: null, scope: 'all', module: curModule };
    afterChange();
    toast('Progress loaded.', { label: 'Undo', fn: undoNow });
  } else if (a === 'reset-ask') {
    var chosen = $('input[name="reset-scope"]:checked', dlgBody);
    dlgState = { view: 'reset', pending: null, scope: chosen ? chosen.value : 'all', module: curModule };
    renderDlg();
  } else if (a === 'reset-do') {
    var tm = manifest(s.module);
    Store.snapshot('reset ' + (s.scope === 'all' ? 'everything' : s.scope === 'guide' ? 'the guide' : 'the documentation') + ' in ' + tm.title);
    Store.reset(s.module, s.scope);
    dlgState = { view: 'main', pending: null, scope: 'all', module: curModule };
    afterChange();
    toast('Progress reset.', { label: 'Undo', fn: undoNow });
  } else if (a === 'undo') undoNow();
}

/* ---------------------------------------------------------------- events */
document.addEventListener('click', function (e) {
  var t = e.target;
  if (!t || !t.closest) return;
  var a = t.closest('a[href]');
  if (a && a.hasAttribute('data-skip')) { e.preventDefault(); main.focus(); return; }
  if (a && a.classList.contains('sec-tab')) { lastTabClickAt = Date.now(); }
  if (a && (a.getAttribute('href') || '').indexOf('#/') === 0) { lastClickAt = Date.now(); return; }
  var m = t.closest('button[data-mark]');
  if (m) { toggleMark(m.getAttribute('data-mark')); return; }
  var act = t.closest('[data-act]');
  if (act) {
    var kind = act.getAttribute('data-act');
    if (kind === 'search') openFinder();
    else if (kind === 'tab') switchTab(act.getAttribute('data-tab'));
    else if (kind === 'backup') doExport();
    else if (kind === 'read-next') {
      Store.set(curModule, 'd:' + act.getAttribute('data-pid'), true);
      paint();
      go(curModule + '/docs/' + act.getAttribute('data-next'));
    } else if (kind === 'chap-more') {
      var chap = act.closest('.chap');
      if (chap) {
        var exp = !chap.classList.contains('is-expanded');
        chap.classList.toggle('is-expanded', exp);
        act.setAttribute('aria-expanded', exp ? 'true' : 'false');
        act.textContent = exp ? 'Show fewer \u25b4' : 'Show all ' + act.getAttribute('data-total') + ' pages \u25be';
      }
    }
    return;
  }
  var tw = t.closest('.ch-twisty');
  if (tw && tw._li) {
    var ul = tw._li.closest('ul.cards');
    tw._li._collapsed = !tw._li._collapsed;
    tw.textContent = tw._li._collapsed ? '\u25b8' : '\u25be';
    tw.setAttribute('aria-expanded', tw._li._collapsed ? 'false' : 'true');
    applyChapterState(ul);
    return;
  }
  var cm = t.closest('button[data-ch-mode]');
  if (cm) {
    var ul = $('ul.cards', main), mode = cm.getAttribute('data-ch-mode');
    if (ul) {
      ul.classList.toggle('is-compact', mode === 'compact');
      $$('button[data-ch-mode]', main).forEach(function (b) { b.setAttribute('aria-pressed', b === cm ? 'true' : 'false'); });
    }
    return;
  }
  var tb = t.closest('button[data-tree-act]');
  if (tb) {
    var ul = $('ul.cards', main), expand = tb.getAttribute('data-tree-act') === 'expand';
    if (ul && ul._items) {
      ul._items.forEach(function (li) {
        if (li._kids > 0) {
          li._collapsed = !expand;
          var b = $('.ch-twisty', li);
          if (b) { b.textContent = expand ? '\u25be' : '\u25b8'; b.setAttribute('aria-expanded', expand ? 'true' : 'false'); }
        }
      });
      applyChapterState(ul);
    }
    return;
  }
  var tg = t.closest('.nav-toggle');
  if (tg) {
    var li = tg.closest('.nav-ch'), open = !li.classList.contains('is-open');
    li.classList.toggle('is-open', open);
    tg.setAttribute('aria-expanded', open ? 'true' : 'false');
    return;
  }
  var seg = t.closest('button[data-cl]');
  if (seg) {
    cl.mode = seg.getAttribute('data-cl');
    $$('button[data-cl]', main).forEach(function (b) { b.setAttribute('aria-pressed', b === seg ? 'true' : 'false'); });
    paintChecklist(Store.module(curModule).done);
    return;
  }
  var sc = t.closest('button[data-scope]');
  if (sc) {
    searchScope = sc.getAttribute('data-scope');
    renderScope();
    ensureIndex(scopeIds()).then(runSearch);
    qInput.focus();
    return;
  }
  var dg = t.closest('[data-dlg]');
  if (dg) dlgAct(dg.getAttribute('data-dlg'));
}, false);
document.addEventListener('input', function (e) {
  if (!e.target || !e.target.closest) return;
  if (e.target.classList.contains('ch-q')) {
    var ul = $('ul.cards', main);
    if (ul) { ul._q = e.target.value; applyChapterState(ul); }
    return;
  }
  if (e.target.classList.contains('docs-q')) {
    filterDocsLanding(e.target.value);
    return;
  }
  if (e.target.closest('.filter-bar') && e.target.tagName === 'INPUT') {
    cl.q = e.target.value.trim().toLowerCase();
    paintChecklist(Store.module(curModule).done);
  }
});
$('#ui-find-2').addEventListener('click', openFinder);
$('#ui-prog-btn').addEventListener('click', openProgress);
$('#ui-mod-btn').addEventListener('click', openModuleControl);
$('#ui-dlg-close').addEventListener('click', closeDlg);
dlg.addEventListener('mousedown', function (e) { if (e.target === dlg) closeDlg(); });
$('#ui-finder-close').addEventListener('click', function () { closeFinder(false); });
finder.addEventListener('mousedown', function (e) { if (e.target === finder) closeFinder(false); });
qInput.addEventListener('input', function () { clearTimeout(qTimer); qTimer = setTimeout(runSearch, 50); });
qInput.addEventListener('keydown', function (e) {
  if (e.key === 'ArrowDown') { e.preventDefault(); if (results.length) { selected = (selected + 1) % results.length; markSel(); } }
  else if (e.key === 'ArrowUp') { e.preventDefault(); if (results.length) { selected = (selected - 1 + results.length) % results.length; markSel(); } }
  else if (e.key === 'Enter') {
    e.preventDefault();
    if (selected >= 0 && results[selected]) { var r = results[selected].e; closeFinder(true); go(r.module + '/' + r.u); }
  }
});
menuBtn.addEventListener('click', function () { if (rail.classList.contains('is-open')) closeDrawer(); else openDrawer(); });
scrim.addEventListener('click', closeDrawer);
swMac.addEventListener('click', function () { setMac(root.getAttribute('data-mac') !== 'on', true); });
swTheme.addEventListener('click', function () { setTheme(!isDark(), true); });
if (swAnim) swAnim.addEventListener('click', function () { setAnim(root.getAttribute('data-anim') !== 'on', true); });
document.addEventListener('keydown', function (e) {
  var tag = (e.target && e.target.tagName) || '', typing = tag === 'INPUT' || tag === 'TEXTAREA' || (e.target && e.target.isContentEditable);
  if (e.target && e.target.classList && e.target.classList.contains('sec-tab')) {
    var tabs = $$('.section-nav .sec-tab', main), ti = tabs.indexOf(e.target);
    if (ti >= 0) {
      var nj = e.key === 'ArrowRight' ? ti + 1 : e.key === 'ArrowLeft' ? ti - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : -1;
      if (nj >= 0) { e.preventDefault(); tabs[(nj + tabs.length) % tabs.length].focus(); return; }
    }
  }
  if (e.key === 'Escape') {
    if (!dlg.hidden) { closeDlg(); e.preventDefault(); }
    else if (!finder.hidden) { closeFinder(false); e.preventDefault(); }
    else if (rail.classList.contains('is-open')) closeDrawer();
    return;
  }
  if (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); openFinder(); }
  else if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); openFinder(); }
});
window.addEventListener('hashchange', route);
window.addEventListener('storage', function (e) {
  if (e.key !== KEY || !e.newValue) return;
  if (Store.adopt(e.newValue)) refreshAll();
});

/* ---------------------------------------------------------------- start */
function applyPrefs() {
  setMac(Store.pref('mac') === 'on' || (Store.pref('mac') === undefined && root.getAttribute('data-mac') === 'on'), false);
  if (Store.pref('theme') === 'light' || Store.pref('theme') === 'dark') root.setAttribute('data-theme', Store.pref('theme'));
  swTheme.setAttribute('aria-pressed', isDark() ? 'true' : 'false');
  setAnim(animWanted(), false);
}
function refreshAll() {
  applyPrefs();
  var r = parse(location.hash);
  if (ready && (!curP || !r.view)) route();      // the front pages hold buttons that depend on progress
  else paint();
}
Store.onLate(function () { applyPrefs(); if (ready) route(); });
/* "Reload modules" (Module control, front page, under Progress). The list of modules is hub/modules.js. A page cannot look inside a folder by
   itself, so where the browser allows it (Chrome and Edge, once the hub folder has been chosen) the button reads the folders in modules/ that
   hold a manifest.js, shows them, and WRITES that list into hub/modules.js, so every later visit loads the same modules. Nothing is scanned
   unless the button is pressed. Without the folder it only reads hub/modules.js again; python3 build_hub.py --scan (builder) rewrites that
   file from the folders. */
var reloading = false;
function moduleIdsNow() { return MODULES.map(function (m) { return m.id; }); }
function showModMsg(text, ms) {
  modMsg = text;
  if (!dlg.hidden && dlgState.view === 'modules') renderDlg(); else toast(text, null, ms || 4000);
}
function redrawModules(before, how) {
  var now = moduleIdsNow();
  var added = now.filter(function (i) { return before.indexOf(i) === -1; }), gone = before.filter(function (i) { return now.indexOf(i) === -1; });
  var r = parse(location.hash);
  if (!r.module || !manifest(r.module) || !curP) route();                      // the front page, or the module that is gone, is drawn again
  else paint();
  setTimeout(function () { MODULES.forEach(function (T) { loadSkin(T.id); }); }, 0);
  var title = function (ids) { return ids.map(function (i) { var T = manifest(i); return T ? T.title : i; }).join(', '); };
  showModMsg((!added.length && !gone.length ? 'Reloaded: ' + plural(now.length, 'module', 'modules') + ', no change'
      : 'Reloaded' + (added.length ? '. Added: ' + title(added) : '') + (gone.length ? '. Gone: ' + gone.join(', ') : '')) + '.' + (how ? ' ' + how : ''), how ? 12000 : 4000);
}
function readModuleList() {             // the list in hub/modules.js, read again (the script is loaded afresh)
  return new Promise(function (resolve) {
    var s = document.createElement('script');
    s.charset = 'utf-8';
    s.src = 'hub/modules.js?r=' + Date.now();
    s.onload = s.onerror = function () { if (s.parentNode) s.parentNode.removeChild(s); resolve(); };
    document.head.appendChild(s);
  });
}
function refreshFromFolder() {          // the hub folder is open to the page: read modules/, write hub/modules.js, show the result
  var before = moduleIdsNow();
  return FileLink.listModules().then(function (names) {
    if (!names) throw new Error('The page could not read the modules folder.');
    FOUND = names;
    return FileLink.saveModuleList(names).then(function (saved) {
      return loadManifests().then(function () {
        redrawModules(before, saved ? 'hub/modules.js was updated.' : 'hub/modules.js could not be written (the page shows what it found; run python3 build_hub.py --scan to write the list).');
      });
    });
  });
}
function reloadModules() {              // a click is what lets the browser ask about the folder
  if (reloading) return Promise.resolve();
  reloading = true;
  var m = FileLink.info(), before = moduleIdsNow();
  var done = function () { reloading = false; };
  var fail = function (e) { reloading = false; showModMsg((e && e.message) || 'Could not reload the modules.', 9000); };
  var hubReady = function () { var i = FileLink.info(); return i.mode === 'on' && i.kind === 'hub'; };
  var fromList = function (why) {         // no folder access: the list in hub/modules.js, read again
    FOUND = null;
    return readModuleList().then(function () { return loadManifests(); }).then(function () { redrawModules(before, why); });
  };
  var noFolder = 'The hub folder is not set, so this is only the list in hub/modules.js. Choose the hub folder to have the modules folder read itself.';
  var p;
  if (m.mode === 'unsupported') p = fromList('This browser cannot look inside folders by itself, so the list is hub/modules.js plus the folders remembered from your last pick. After you add or delete a module folder, choose the modules folder again (or run python3 build_hub.py --scan), then press Reload modules.');
  else if (m.mode === 'allow') p = FileLink.allow().then(function () { return hubReady() ? refreshFromFolder() : fromList(noFolder); });
  else if (hubReady()) p = refreshFromFolder();
  else p = fromList(noFolder);
  return p.then(done, fail);
}

FileLink.onChange(function () { updateFileBits(); if (!dlg.hidden && dlgState.view === 'modules') renderDlg(); });
Store.onSave(function (what) { if (ready && what !== 'pref') updateFileBits(); });
FileLink.onAdopt(function (ids) {          // the browser let the page open a folder whose files had newer ticks than the browser's copy
  if (!ready) return;
  afterChange();
  toast('Loaded newer progress for ' + moduleNames(ids) + ' from your progress folder.', { label: 'Undo', fn: undoNow }, 9000);
});
Store.init(function () {
  applyPrefs();
  if (IS_WEB) { var modBtn = $('#ui-mod-btn'); if (modBtn) modBtn.hidden = true; }
  FileLink.init();
  updateFileBits();
  loadManifests().then(function () {
    ready = true;
    if (!MODULES.length) {
      enterHome();
      main.innerHTML = viewHome();
      afterRender({ view: '', key: '', rest: '', a: '' }, true, { title: '' });
    } else route();
    setTimeout(function () { MODULES.forEach(function (T) { loadSkin(T.id); }); }, 0);     // fetch the other modules' looks now, so opening one is instant
  });
});

/* ==========================================================================================
   Learning hub, part 4: preview cards for links.
   Point at a link in a page, or tab to it, and a small card says where it goes:
     a link inside the hub    its title, its place in the contents and the opening words of the target (from the search index)
     a link to another site   the site, a title and a line about it (modules/<module>/links.js, written when the module was built)
     the small "ia" link      what the Wayback Machine copy is
   Nothing is fetched from the internet, so the cards work offline.
   ========================================================================================== */
HUB.linkData = HUB.linkData || {};
HUB.links = function (module, map) { HUB.linkData[module] = map; };

var tip = { box: null, link: null, show: 0, hide: 0, n: 0, x: 0, y: 0, map: {} };
var SITE_NAMES = [
  [/(^|\.)wikipedia\.org$/, 'Wikipedia'], [/^gist\.github\.com$/, 'GitHub Gist'], [/(^|\.)github\.com$/, 'GitHub'],
  [/(^|\.)youtube\.com$|^youtu\.be$/, 'YouTube'], [/(^|\.)imgur\.com$/, 'Imgur'], [/(^|\.)twitter\.com$|(^|\.)x\.com$/, 'X (Twitter)'],
  [/^steamcommunity\.com$/, 'Steam Community'], [/(^|\.)lua\.org$/, 'lua.org'], [/^developer\.apple\.com$/, 'Apple Developer'],
  [/(^|\.)archive\.org$/, 'Internet Archive']
];

function tipHost(url) { var m = /^https?:\/\/([^\/:?#]+)/i.exec(url); return m ? m[1].toLowerCase().replace(/^www\./, '') : ''; }
function tipSite(host) {
  for (var i = 0; i < SITE_NAMES.length; i++) if (SITE_NAMES[i][0].test(host)) return SITE_NAMES[i][1];
  return host;
}
function tipShort(s, n) {
  s = String(s || '').replace(/\s+/g, ' ').trim();
  if (s.length <= n) return s;
  var cut = s.slice(0, n), sp = cut.lastIndexOf(' ');
  return (sp > n * 0.6 ? cut.slice(0, sp) : cut).replace(/[\s,;:(–\-]+$/, '') + '…';
}
/* what can be told about an address from the address alone */
function tipClassify(url) {
  var host = tipHost(url), path = url.replace(/^https?:\/\/[^\/]*/i, '').split('#')[0].split('?')[0], m, info = { site: tipSite(host), host: host, kind: '', title: '' };
  try { path = decodeURIComponent(path); } catch (e) { /* keep it as it is */ }
  if (host === 'github.com') {
    if ((m = /^\/([^\/]+\/[^\/]+)\/issues\/(\d+)/.exec(path))) {
      info.kind = /#issuecomment/.test(url) ? 'comment on an issue' : 'issue'; info.title = 'Issue #' + m[2] + ' in ' + m[1];
      info.desc = /#issuecomment/.test(url) ? 'A comment in a discussion on the issue tracker of ' + m[1] + '.' : 'A report or request on the issue tracker of ' + m[1] + '.';
    }
    else if ((m = /^\/([^\/]+\/[^\/]+)\/issues\/?$/.exec(path))) { info.kind = 'issue list'; info.title = 'Issues in ' + m[1]; info.desc = 'The issue tracker of ' + m[1] + '.'; }
    else if ((m = /^\/([^\/]+\/[^\/]+)\/(blob|tree)\/[^\/]+\/(.+)$/.exec(path))) { info.kind = m[2] === 'blob' ? 'file' : 'folder'; info.title = m[3] + ' in ' + m[1]; info.desc = 'A ' + info.kind + ' in the source of ' + m[1] + '.'; }
    else if ((m = /^\/([^\/]+\/[^\/]+)\/?$/.exec(path))) { info.kind = 'project'; info.title = m[1]; }
  } else if (host === 'wikipedia.org' || /\.wikipedia\.org$/.test(host)) {
    info.kind = 'article';
    info.title = (path.split('/').pop() || '').replace(/_/g, ' ');
  } else if (/youtube\.com$/.test(host)) {
    if (/^\/watch/.test(path)) info.kind = 'video';
    else if (/^\/playlist/.test(path)) info.kind = 'playlist';
    else if (/^\/(c|channel|user)\//.test(path) || /^\/@/.test(path)) info.kind = 'channel';
  } else if (host === 'imgur.com') {
    info.kind = 'picture';
  } else if (host === 'twitter.com' || host === 'x.com') {
    info.kind = 'profile';
  } else if (/^\/t\/(?:[^\/]+\/\d+|\d+)(?:\/|$)/.test(path) || (/^(?:community|forum|forums|discuss)\./.test(host) && /^\/t\//.test(path))) {
    info.kind = 'forum topic';
  }
  if (!info.title) {
    var seg = path.split('/').filter(Boolean).pop() || '';
    info.title = seg ? seg.replace(/\.[a-z0-9]{2,4}$/i, '').replace(/[_-]+/g, ' ') : host;
  }
  return info;
}
function ensureLinks(module) {
  if (HUB.linkData[module]) return Promise.resolve();
  return loadScript(moduleBase(module) + '/links.js').catch(function () { HUB.linkData[module] = {}; });
}
function tipEntries(module) {
  if (tip.map[module]) return tip.map[module];
  var m = {};
  (idx[module] || []).forEach(function (e) { m[e.u] = e; });
  return (tip.map[module] = m);
}

/* ---------------------------------------------------------------- what each kind of link says */
function tipInternal(href) {
  var r = parse(href), T = manifest(r.module);
  if (!T) return Promise.resolve(null);
  var here = parse(location.hash), same = here.module === r.module && here.view === r.view && here.a === r.a;
  if (!r.view) return Promise.resolve({ kicker: 'Learning Hub', title: T.title, text: T.tagline || '' });
  var docsName = T.docsTitle || 'Documentation', guideName = T.guideTitle || 'Guide';
  if (!r.a) {
    return Promise.resolve({ kicker: T.title, title: r.view === 'docs' ? docsName : guideName,
      text: r.view === 'docs' ? 'Every documentation page, by chapter.' : 'The lessons and their exercises, in order.' });
  }
  return ensureIndex([r.module]).then(function () {
    var map = tipEntries(r.module), u = r.view + '/' + r.a + (r.view === 'docs' ? (r.anchor ? '~' + r.anchor : '') : (r.b ? '/' + r.b : ''));
    var e = map[u] || map[r.view + '/' + r.a] || null;
    if (!e) return null;
    var where = e.path.replace(/ > /g, ' › ').replace(/ \/ /g, ' › ');
    if (e.kind !== 'exercise' && e.kind !== 'lesson') where = docsName + (where ? ' › ' + where : '');
    if (e.kind === 'lesson') where = guideName;
    if (same && r.anchor) where = 'On this page';
    var text = e.kind === 'row' ? (e.keys ? 'Keys: ' + e.keys : '') : tipShort(e.body, 230);
    return { kicker: where, title: e.title, text: text, color: e.color, entry: e };
  });
}
function tipExternal(url) {
  var module = curModule;
  return (module ? ensureLinks(module) : Promise.resolve()).then(function () {
    var d = (HUB.linkData[module] || {})[url] || {}, info = tipClassify(url), site = d.s || info.site;
    var kicker = site + (info.kind ? ' › ' + info.kind : '');
    var meta = 'Opens in a new tab and needs an internet connection. The (ia) link after it opens a saved copy.';
    if (d.h) {                                       // the live copy of a page this hub already has
      return tipInternal('#/' + module + '/' + d.h).then(function (o) {
        if (!o) return { kicker: kicker, title: d.t || info.title, text: d.d || '', meta: meta };
        return { kicker: site + ' › live page', title: o.title, text: o.text,
          meta: 'This hub already has the page. The link opens the live version in a new tab and needs an internet connection.', color: o.color };
      });
    }
    var text = d.d || info.desc || '';
    if (!text && info.host === 'imgur.com') text = 'An animated picture hosted on Imgur.';
    return { kicker: kicker, title: d.t || info.title, text: text, meta: meta };
  });
}
function tipIa(a) {
  var prev = a.previousElementSibling, what = prev && prev.tagName === 'A' ? prev.textContent.replace(/\s+/g, ' ').trim() : '';
  return { kicker: 'Internet Archive', title: 'Saved copy' + (what ? ' of “' + tipShort(what, 60) + '”' : ''),
    text: 'The Wayback Machine keeps copies of web pages. This opens the newest copy it has, in case the page has moved or gone. If it never saved the page, it says so.',
    meta: 'Opens in a new tab and needs an internet connection.' };
}
function tipFile(href) {
  var name = safeDecode(href.split('#')[0].split('?')[0].split('/').pop() || href);
  if (IS_WEB) return { kicker: 'Downloadable file', title: name, text: 'Opens or downloads this file from the hub.' };
  return { kicker: 'File on this computer', title: name, text: 'Opens the file that is saved in the hub’s folder.' };
}
function tipDescribe(a) {
  var href = a.getAttribute('href') || '';
  if (a.classList.contains('ia')) return Promise.resolve(tipIa(a));
  if (/^https?:\/\//i.test(href)) return tipExternal(href);
  if (href.indexOf('#/') === 0) return tipInternal(href);
  return Promise.resolve(tipFile(href));
}

/* ---------------------------------------------------------------- showing and hiding */
function tipTarget(node) {
  var a = node && node.closest ? node.closest('a[href]') : null;
  if (!a || !main.contains(a) || a.classList.contains('anchor') || a.classList.contains('video') || a.hasAttribute('data-skip')) return null;
  if (a.querySelector('img, figure, h1, h2, h3, h4, p, div, ul, li, table')) return null;      // a card or a picture, not a line of text
  var h = a.getAttribute('href') || '';
  if (!h || (h.charAt(0) === '#' && h.charAt(1) !== '/') || /^(mailto|tel|javascript):/i.test(h)) return null;
  return a;
}
function tipBox() {
  if (tip.box) return tip.box;
  var b = el('div', 'tip');
  b.id = 'ui-tip';
  b.hidden = true;
  b.setAttribute('role', 'tooltip');
  document.body.appendChild(b);
  return (tip.box = b);
}
function tipHide() {
  clearTimeout(tip.show); clearTimeout(tip.hide);
  tip.n++;
  if (tip.link) { tip.link.removeAttribute('aria-describedby'); tip.link = null; }
  if (tip.box) tip.box.hidden = true;
}
function tipPlace(box, a) {
  var rs = a.getClientRects(), r = rs[0] || a.getBoundingClientRect(), i;
  for (i = 0; i < rs.length; i++) {                                    // a link that wraps: the line under the pointer
    if (tip.y >= rs[i].top - 3 && tip.y <= rs[i].bottom + 3 && tip.x >= rs[i].left - 3 && tip.x <= rs[i].right + 3) { r = rs[i]; break; }
  }
  box.style.left = '0px'; box.style.top = '0px';
  var bw = box.offsetWidth, bh = box.offsetHeight, vw = root.clientWidth, vh = window.innerHeight, m = 10;
  var x = Math.max(m, Math.min(r.left, vw - bw - m));
  var below = r.bottom + 7, above = r.top - 7 - bh, y = below;
  if (below + bh > vh - m && above >= m) y = above;
  box.style.left = Math.round(x) + 'px';
  box.style.top = Math.round(Math.max(m, y)) + 'px';
}
function tipOpen(a) {
  var n = ++tip.n;
  tipDescribe(a).then(function (o) {
    if (n !== tip.n || !o || !a.isConnected) return;               // the reader moved on while the card was being made
    var box = tipBox(), h = '';
    if (o.kicker) h += '<p class="tip-kicker">' + esc(o.kicker) + '</p>';
    h += '<p class="tip-title">' + esc(o.title || '') + '</p>';
    if (o.text) h += '<p class="tip-text">' + esc(o.text) + '</p>';
    if (o.meta) h += '<p class="tip-meta">' + esc(o.meta) + '</p>';
    box.innerHTML = h;
    if (o.color) box.style.setProperty('--tip-c', o.color); else box.style.removeProperty('--tip-c');
    if (tip.link && tip.link !== a) tip.link.removeAttribute('aria-describedby');
    tip.link = a;
    a.setAttribute('aria-describedby', 'ui-tip');
    box.hidden = false;
    tipPlace(box, a);
  });
}
function canHover() { return !window.matchMedia || window.matchMedia('(hover: hover)').matches; }

document.addEventListener('mouseover', function (e) {
  if (!canHover()) return;
  if (e.target && e.target.closest && e.target.closest('.tip')) { clearTimeout(tip.hide); return; }       // the pointer may rest on the card
  var a = tipTarget(e.target);
  if (!a) {
    clearTimeout(tip.show);
    if (tip.link) { clearTimeout(tip.hide); tip.hide = setTimeout(tipHide, 180); }
    return;
  }
  tip.x = e.clientX; tip.y = e.clientY;
  clearTimeout(tip.hide);
  if (tip.link === a) return;
  clearTimeout(tip.show);
  tip.show = setTimeout(function () { tipOpen(a); }, tip.link ? 120 : 320);
});
document.addEventListener('mouseout', function (e) {
  if (!e.relatedTarget && tip.link) tipHide();                       // the pointer left the window
});
document.addEventListener('focusin', function (e) {
  var a = tipTarget(e.target);
  if (!a) { tipHide(); return; }
  var vis = true;
  try { vis = a.matches(':focus-visible'); } catch (x) { /* older browsers: show on any focus */ }
  if (!vis) return;
  var r = a.getBoundingClientRect();
  tip.x = r.left + 1; tip.y = r.top + 1;
  clearTimeout(tip.show);
  tipOpen(a);
});
document.addEventListener('focusout', function (e) { if (tipTarget(e.target)) tipHide(); });
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && tip.link) tipHide(); }, true);
document.addEventListener('mousedown', tipHide, true);
window.addEventListener('scroll', function () { if (tip.link) tipHide(); }, { passive: true });
window.addEventListener('hashchange', tipHide);
window.addEventListener('resize', tipHide);

})();
