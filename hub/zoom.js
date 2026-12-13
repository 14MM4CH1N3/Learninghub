/* Image viewer: click any picture to look closer. Works offline, no libraries. */
(function () {
  'use strict';
  var root = document.documentElement;
  var main = document.getElementById('ui-main');
  if (!main) return;
  var imgs = [];   // filled by scan(): the site draws its pages after load, and again on every move to another page

  var SMALL = 48; // pictures this small are icons: they are grouped on their own and are not tab stops

  function dims(img) {
    return [parseInt(img.getAttribute('width'), 10) || img.naturalWidth || 0,
            parseInt(img.getAttribute('height'), 10) || img.naturalHeight || 0];
  }
  function isSmall(img) { var d = dims(img); return d[0] <= SMALL && d[1] <= SMALL; }
  function altOf(img) { return (img.getAttribute('alt') || '').trim(); }
  function urlOf(img) { return img.currentSrc || img.src; }
  function fileOf(u) {
    try { return decodeURIComponent(u.split('#')[0].split('?')[0].split('/').pop()); } catch (e) { return u; }
  }

  function prepare(img) {
    img.classList.add('zoomable');
    img.setAttribute('title', 'Click to zoom');
    if (!isSmall(img)) {
      img.setAttribute('tabindex', '0');
      img.setAttribute('role', 'button');
      img.setAttribute('aria-label', 'Zoom image' + (altOf(img) ? ': ' + altOf(img) : ''));
    } else {
      img.removeAttribute('tabindex');
      img.removeAttribute('role');
    }
  }
  function scan() {
    imgs = Array.prototype.slice.call(main.querySelectorAll('img:not(.nozoom)'));
    imgs.forEach(function (img) {
      prepare(img);
      if (!img.complete) img.addEventListener('load', function () { prepare(img); }, { once: true });
    });
  }
  window.HubZoom = { scan: scan };
  scan();

  /* ------------------------------------------------------------------ state */
  var ui = null, items = [], pos = 0, opener = null, isOpen = false;
  var s = 1, tx = 0, ty = 0, nw = 0, nh = 0, vw = 0, vh = 0;
  var fitS = 1, minS = 0.1, maxS = 48, atFit = true, loadTok = 0;
  var pts = {}, drag = null, pinch = null, lastTap = { t: 0, x: 0, y: 0 };

  function el(tag, cls, attrs) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (attrs) { for (var k in attrs) { if (Object.prototype.hasOwnProperty.call(attrs, k)) n.setAttribute(k, attrs[k]); } }
    return n;
  }
  function btn(cls, label, text) {
    var b = el('button', cls, { type: 'button', 'aria-label': label });
    if (text) b.textContent = text;
    return b;
  }

  function build() {
    if (ui) return;
    var box = el('div', 'zoomer', { id: 'ui-zoomer', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Image viewer' });
    box.hidden = true;

    var stage = el('div', 'zoom-stage', { tabindex: '-1' });
    var canvas = el('div', 'zoom-canvas');
    var img = el('img', '', { alt: '', draggable: 'false' });
    canvas.appendChild(img);
    stage.appendChild(canvas);

    var top = el('div', 'zoom-bar zoom-top');
    var count = el('span', 'zoom-count');
    var name = el('span', 'zoom-name');
    var openLink = el('a', 'zbtn', { target: '_blank', rel: 'noopener', 'aria-label': 'Open the image file in a new tab' });
    openLink.textContent = 'Open file';
    var close = btn('zbtn', 'Close the viewer (Escape)', 'Close');
    [count, name, openLink, close].forEach(function (n) { top.appendChild(n); });

    var bottom = el('div', 'zoom-bar zoom-bottom');
    var out = btn('zbtn icon minus', 'Zoom out');
    var level = btn('zbtn level', 'Zoom level. Press to fit the image to the window', '100%');
    var inn = btn('zbtn icon plus', 'Zoom in');
    var fitB = btn('zbtn', 'Fit to window', 'Fit');
    var one = btn('zbtn', 'Actual size, 100 percent', '1:1');
    var dim = el('span', 'zoom-dim');
    var hint = el('span', 'zoom-hint');
    hint.textContent = 'Scroll or pinch to zoom, drag to move, double-click to switch.';
    [out, level, inn, fitB, one, dim, hint].forEach(function (n) { bottom.appendChild(n); });

    var prev = btn('znav prev', 'Previous image');
    var next = btn('znav next', 'Next image');

    [stage, prev, next, top, bottom].forEach(function (n) { box.appendChild(n); });
    document.body.appendChild(box);

    ui = { el: box, stage: stage, canvas: canvas, img: img, count: count, name: name, openLink: openLink, close: close,
           out: out, level: level, inn: inn, fitB: fitB, one: one, dim: dim, prev: prev, next: next };

    close.addEventListener('click', closeViewer);
    out.addEventListener('click', function () { zoomBy(1 / 1.25); });
    inn.addEventListener('click', function () { zoomBy(1.25); });
    level.addEventListener('click', fit);
    fitB.addEventListener('click', fit);
    one.addEventListener('click', function () { zoomTo(1); });
    prev.addEventListener('click', function () { step(-1); });
    next.addEventListener('click', function () { step(1); });
    stage.addEventListener('wheel', onWheel, { passive: false });
    stage.addEventListener('pointerdown', onDown);
    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerup', onUp);
    stage.addEventListener('pointercancel', onUp);
    window.addEventListener('resize', function () {
      if (!isOpen) return;
      measure();
      if (atFit) fit(); else apply();
    });
  }

  /* ------------------------------------------------------------------ geometry */
  function measure() { vw = ui.stage.clientWidth; vh = ui.stage.clientHeight; }
  function clampS(v) { return Math.min(maxS, Math.max(minS, v)); }

  function clampPan() {
    var cw = nw * s, ch = nh * s;
    tx = cw <= vw ? (vw - cw) / 2 : Math.min(0, Math.max(vw - cw, tx));
    ty = ch <= vh ? (vh - ch) / 2 : Math.min(0, Math.max(vh - ch, ty));
  }
  function apply() {
    clampPan();
    ui.canvas.style.transform = 'translate(' + Math.round(tx) + 'px,' + Math.round(ty) + 'px) scale(' + s + ')';
    ui.canvas.style.setProperty('--cell', (10 / s) + 'px');
    ui.img.style.imageRendering = s >= 2 ? 'pixelated' : 'auto';
    ui.level.textContent = Math.round(s * 100) + '%';
    ui.out.disabled = s <= minS * 1.001;
    ui.inn.disabled = s >= maxS / 1.001;
  }
  function fitScale() {
    var padX = items.length > 1 ? 80 : 24;
    var aw = Math.max(60, vw - 2 * padX), ah = Math.max(60, vh - 140);
    var f = Math.min(aw / nw, ah / nh);
    if (f > 1) {
      // small pictures open as large as a whole-number scale allows, so the pixels stay square
      var big = Math.max(nw, nh);
      var cap = big <= 64 ? 12 : big <= 240 ? 6 : 4;
      f = Math.max(1, Math.min(Math.floor(f), cap));
    }
    return f;
  }
  function fit() {
    measure();
    fitS = fitScale();
    minS = Math.max(0.02, Math.min(fitS, 1) / 2);
    maxS = Math.min(64, Math.max(8, 20000 / Math.max(nw, nh)));
    s = fitS;
    atFit = true;
    apply();
  }
  function zoomAt(f, cx, cy) {
    var s2 = clampS(s * f);
    if (s2 === s) return;
    var k = s2 / s;
    tx = cx - (cx - tx) * k;
    ty = cy - (cy - ty) * k;
    s = s2;
    atFit = false;
    apply();
  }
  function zoomBy(f) { zoomAt(f, vw / 2, vh / 2); }
  function zoomTo(target, cx, cy) { zoomAt(target / s, cx === undefined ? vw / 2 : cx, cy === undefined ? vh / 2 : cy); }
  function toggle(cx, cy) {
    if (atFit) zoomTo(Math.max(1, fitS * 2), cx, cy); else fit();
  }
  function pan(dx, dy) { tx += dx; ty += dy; atFit = false; apply(); }

  /* ------------------------------------------------------------------ pointer: drag, tap, pinch */
  function onWheel(e) {
    e.preventDefault();
    var dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 120 : 1);
    var r = ui.stage.getBoundingClientRect();
    zoomAt(Math.exp(-dy * (e.ctrlKey ? 0.012 : 0.0016)), e.clientX - r.left, e.clientY - r.top);
  }
  function startPinch() {
    var ids = Object.keys(pts), a = pts[ids[0]], b = pts[ids[1]];
    pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, s: s, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, tx: tx, ty: ty };
    drag = null;
    ui.stage.classList.remove('is-dragging');
  }
  function doPinch() {
    var ids = Object.keys(pts);
    if (ids.length < 2 || !pinch) return;
    var a = pts[ids[0]], b = pts[ids[1]], r = ui.stage.getBoundingClientRect();
    var d = Math.hypot(a.x - b.x, a.y - b.y) || 1;
    var s2 = clampS(pinch.s * d / pinch.d), k = s2 / pinch.s;
    var ox = pinch.mx - r.left, oy = pinch.my - r.top;
    var mx = (a.x + b.x) / 2 - r.left, my = (a.y + b.y) / 2 - r.top;
    tx = mx - (ox - pinch.tx) * k;
    ty = my - (oy - pinch.ty) * k;
    s = s2;
    atFit = false;
    apply();
  }
  function onDown(e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    pts[e.pointerId] = { x: e.clientX, y: e.clientY };
    try { ui.stage.setPointerCapture(e.pointerId); } catch (x) { /* synthetic pointer */ }
    var n = Object.keys(pts).length;
    if (n === 1) drag = { x: e.clientX, y: e.clientY, tx: tx, ty: ty, moved: false, onImage: ui.canvas.contains(e.target) };
    else if (n === 2) startPinch();
  }
  function onMove(e) {
    var p = pts[e.pointerId];
    if (!p) return;
    p.x = e.clientX;
    p.y = e.clientY;
    if (pinch) { doPinch(); return; }
    if (!drag) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved) {
      if (Math.abs(dx) + Math.abs(dy) < 5) return;
      drag.moved = true;
      ui.stage.classList.add('is-dragging');
    }
    tx = drag.tx + dx;
    ty = drag.ty + dy;
    atFit = false;
    apply();
  }
  function onUp(e) {
    delete pts[e.pointerId];
    try { ui.stage.releasePointerCapture(e.pointerId); } catch (x) { /* ignore */ }
    var left = Object.keys(pts);
    if (pinch) {
      if (left.length < 2) {
        pinch = null;
        if (left.length === 1) {
          var q = pts[left[0]];
          drag = { x: q.x, y: q.y, tx: tx, ty: ty, moved: true, onImage: true };
        }
      }
      return;
    }
    if (!drag) return;
    var d = drag;
    drag = null;
    ui.stage.classList.remove('is-dragging');
    if (d.moved || e.type === 'pointercancel') return;
    // a click or a tap
    var r = ui.stage.getBoundingClientRect(), now = Date.now();
    var cx = e.clientX - r.left, cy = e.clientY - r.top;
    if (now - lastTap.t < 350 && Math.abs(cx - lastTap.x) < 30 && Math.abs(cy - lastTap.y) < 30) {
      lastTap.t = 0;
      toggle(cx, cy);
      return;
    }
    lastTap = { t: now, x: cx, y: cy };
    if (!d.onImage) closeViewer(); // a click on the dark area closes the viewer
  }

  /* ------------------------------------------------------------------ showing an image */
  function show(i) {
    pos = ((i % items.length) + items.length) % items.length;
    var im = items[pos], url = urlOf(im), tok = ++loadTok;
    ui.count.textContent = items.length > 1 ? (pos + 1) + ' / ' + items.length : '';
    ui.name.textContent = altOf(im) || fileOf(url);
    ui.name.title = ui.name.textContent;
    ui.openLink.href = url;
    ui.prev.hidden = ui.next.hidden = items.length < 2;
    ui.img.alt = altOf(im);
    ui.dim.textContent = '';
    ui.canvas.style.visibility = 'hidden';
    function ready() {
      if (tok !== loadTok || !ui.img.naturalWidth) return;
      nw = ui.img.naturalWidth;
      nh = ui.img.naturalHeight;
      ui.canvas.style.width = nw + 'px';
      ui.canvas.style.height = nh + 'px';
      ui.dim.textContent = nw + ' × ' + nh + ' px';
      fit();
      ui.canvas.style.visibility = '';
    }
    ui.img.onload = ready;
    ui.img.onerror = function () { if (tok === loadTok) ui.dim.textContent = 'This image could not be loaded'; };
    ui.img.src = url;
    if (ui.img.complete && ui.img.naturalWidth) ready();
  }
  function step(d) { if (items.length > 1) show(pos + d); }

  function openViewer(img) {
    build();
    opener = img;
    var small = isSmall(img), urls = [], list = [];
    imgs.forEach(function (i) {
      if (i.offsetParent === null) return;      // hidden, such as macOS-only text
      if (isSmall(i) !== small) return;         // screenshots with screenshots, icons with icons
      var u = urlOf(i);
      if (urls.indexOf(u) !== -1) return;       // the same picture used twice appears once
      urls.push(u);
      list.push(i);
    });
    var u0 = urlOf(img), p = urls.indexOf(u0);
    if (p === -1) { list.push(img); p = list.length - 1; }
    items = list;
    isOpen = true;
    root.classList.add('zoom-lock');
    var app = document.querySelector('.app');
    if (app) app.setAttribute('inert', '');
    ui.el.hidden = false;
    measure();
    show(p);
    ui.stage.focus({ preventScroll: true });
  }
  function closeViewer() {
    if (!isOpen) return;
    isOpen = false;
    loadTok++;
    ui.el.hidden = true;
    ui.img.removeAttribute('src');
    root.classList.remove('zoom-lock');
    var app = document.querySelector('.app');
    if (app) app.removeAttribute('inert');
    pts = {};
    drag = null;
    pinch = null;
    ui.stage.classList.remove('is-dragging');
    if (opener && opener.isConnected && opener.tabIndex >= 0) {
      try { opener.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
    }
  }

  /* ------------------------------------------------------------------ opening and keys */
  main.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || t.tagName !== 'IMG' || !t.classList.contains('zoomable')) return;
    if (e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    openViewer(t);
  });
  main.addEventListener('keydown', function (e) {
    var t = e.target;
    if ((e.key === 'Enter' || e.key === ' ') && t && t.tagName === 'IMG' && t.classList.contains('zoomable')) {
      e.preventDefault();
      openViewer(t);
    }
  });

  function trapTab(e) {
    var f = Array.prototype.slice.call(ui.el.querySelectorAll('button, a[href]')).filter(function (n) {
      return !n.hidden && !n.disabled;
    });
    if (!f.length) return;
    var a = document.activeElement;
    if (!e.shiftKey && (a === f[f.length - 1] || !ui.el.contains(a))) { e.preventDefault(); f[0].focus(); }
    else if (e.shiftKey && (a === f[0] || a === ui.stage)) { e.preventDefault(); f[f.length - 1].focus(); }
  }
  document.addEventListener('keydown', function (e) {
    if (!isOpen) return;
    if (e.ctrlKey || e.metaKey || e.altKey) { e.stopPropagation(); return; } // browser shortcuts keep working
    var k = e.key, handled = true;
    if (k === 'Escape') closeViewer();
    else if (k === 'ArrowLeft') { if (e.shiftKey) pan(80, 0); else step(-1); }
    else if (k === 'ArrowRight') { if (e.shiftKey) pan(-80, 0); else step(1); }
    else if (k === 'ArrowUp') pan(0, 80);
    else if (k === 'ArrowDown') pan(0, -80);
    else if (k === '+' || k === '=') zoomBy(1.25);
    else if (k === '-' || k === '_') zoomBy(1 / 1.25);
    else if (k === '0') fit();
    else if (k === '1') zoomTo(1);
    else if (k === 'Tab') { trapTab(e); handled = false; }
    else handled = false;
    if (handled) e.preventDefault();
    e.stopPropagation(); // nothing reaches the page (such as / for search) while the viewer is open
  }, true);
})();
