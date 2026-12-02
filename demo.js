// Notch site: the live hero demo (iPhone free mode + Apple Watch "cook from recipe" ring)
// and the screenshot gallery that shows itself once files exist in shots/.
(function () {
  'use strict';

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function fmt(sec) {
    sec = Math.max(0, Math.floor(sec));
    var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    var ss = (s < 10 ? '0' : '') + s;
    if (h > 0) return h + ':' + (m < 10 ? '0' : '') + m + ':' + ss;
    return m + ':' + ss;
  }

  function spoken(sec) {
    sec = Math.max(0, Math.floor(sec));
    var m = Math.floor(sec / 60), s = sec % 60;
    return (m ? m + ' min ' : '') + s + ' s';
  }

  // Digit-by-digit roll, like SwiftUI's .contentTransition(.numericText()).
  function roll(el, text, dir) {
    if (!el) return;
    var prev = el.getAttribute('data-v') || '';
    if (prev === text) return;
    el.setAttribute('data-v', text);
    var pad = prev;
    while (pad.length < text.length) pad = ' ' + pad;
    pad = pad.slice(pad.length - text.length);
    var html = '';
    for (var i = 0; i < text.length; i++) {
      var c = text.charAt(i);
      var changed = prev && pad.charAt(i) !== c && c !== ':';
      html += '<span class="dc"><span class="d' + (changed && !reduceMotion ? ' ' + (dir || 'up') : '') + '">' + c + '</span></span>';
    }
    el.innerHTML = html;
  }

  function q(root, sel) { return root.querySelector(sel); }

  function clockText() {
    var d = new Date();
    var h = d.getHours(), m = d.getMinutes();
    return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m;
  }

  // ---------------------------------------------------------------- iPhone, free mode
  var phone = document.getElementById('demo');
  var P = null;
  if (phone) {
    var now0 = Date.now();
    P = {
      start: now0 - 485000,       // 8:05 into the cook
      marks: [0, 214, 341, 459],  // stages at 0:00, 3:34, 5:41, 7:39 (the steak from the recipe)
      photos: [250, 420],
      running: true,
      pausedAt: 0,
      toastUntil: 0,
      toastKind: 'mark'
    };
  }

  function pElapsed() {
    var end = P.running ? Date.now() : P.pausedAt;
    return Math.max(0, Math.floor((end - P.start) / 1000));
  }

  function showToast(text, kind, ms) {
    P.toastKind = kind;
    P.toastUntil = Date.now() + ms;
    q(phone, '[data-toast-text]').textContent = text;
    var isMark = kind === 'mark';
    q(phone, '[data-back="5"]').style.display = isMark ? '' : 'none';
    q(phone, '[data-back="10"]').style.display = isMark ? '' : 'none';
    q(phone, '[data-toast]').classList.add('show');
  }

  function hideToast() {
    P.toastUntil = 0;
    q(phone, '[data-toast]').classList.remove('show');
  }

  function renderPhone() {
    var t = pElapsed(), marks = P.marks, n = marks.length, last = marks[n - 1];

    roll(q(phone, '[data-total]'), fmt(t), 'up');
    roll(q(phone, '[data-since]'), fmt(t - last), 'up');
    q(phone, '[data-total]').setAttribute('aria-label', 'Total ' + spoken(t));
    q(phone, '[data-since]').setAttribute('aria-label', spoken(t - last) + ' since notch ' + n);
    q(phone, '[data-since-label]').textContent = 'since notch ' + n;
    q(phone, '[data-stage-n]').textContent = 'Stage ' + n;
    q(phone, '[data-photo-n]').textContent = 'photo · ' + P.photos.length;
    q(phone, '[data-bar-label]').setAttribute('aria-label', n + ' stages, ' + spoken(t) + ' in total');

    // The bar: one segment per stage, sized by its seconds; the 2 pt gap is the tick.
    var segs = q(phone, '[data-segs]');
    while (segs.children.length < n) segs.appendChild(document.createElement('i'));
    while (segs.children.length > n) segs.removeChild(segs.lastChild);
    for (var i = 0; i < n; i++) {
      var end = i === n - 1 ? t : marks[i + 1];
      var seg = segs.children[i];
      seg.style.flexGrow = String(Math.max(1, end - marks[i]));
      seg.style.background = i === n - 1 ? '#FF7A1A' : (i % 2 ? '#4A4A50' : '#36363B');
    }
    var pins = q(phone, '[data-pins]');
    var ph = '';
    P.photos.forEach(function (p) {
      ph += '<span class="pin" style="left:' + (t > 0 ? Math.min(100, p / t * 100) : 0).toFixed(2) + '%"></span>';
    });
    pins.innerHTML = ph;

    // Rows, newest first.
    var rows = '';
    for (var k = n - 1; k >= 0; k--) {
      var cur = k === n - 1;
      var from = marks[k], to = cur ? t : marks[k + 1];
      var hasPhoto = P.photos.some(function (p) { return p >= from && (cur || p < to); });
      rows += '<div class="row' + (cur ? ' cur' : '') + '">' +
        '<span class="badge num">' + (k + 1) + '</span>' +
        '<span class="row-name"><b>Stage ' + (k + 1) + '</b><span class="num">at ' + fmt(from) + '</span>' +
        (hasPhoto ? '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#B9B9BE" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="has a photo"><path d="M3 8.5A2.5 2.5 0 0 1 5.5 6h1.8l1.4-2h6.6l1.4 2h1.8A2.5 2.5 0 0 1 21 8.5v9A2.5 2.5 0 0 1 18.5 20h-13A2.5 2.5 0 0 1 3 17.5z"/><circle cx="12" cy="12.5" r="3.6"/></svg>' : '') +
        '</span><span class="row-dur num">' + fmt(to - from) + '</span></div>';
    }
    q(phone, '[data-rows]').innerHTML = rows;

    var btn = q(phone, '[data-notch]');
    btn.classList.toggle('paused', !P.running);
    q(phone, '[data-notch-hint]').textContent = P.running ? 'mark stage ' + (n + 1) : 'paused';
    btn.setAttribute('aria-label', P.running ? 'Notch: mark stage ' + (n + 1) : 'Notch (paused)');
    q(phone, '[data-mode]').textContent = P.running ? 'No recipe' : 'Paused';
    q(phone, '[data-pause-label]').textContent = P.running ? 'Pause' : 'Resume';
    q(phone, '[data-pause]').setAttribute('aria-label', P.running ? 'Pause' : 'Resume');
    q(phone, '[data-pause-icon]').innerHTML = P.running
      ? '<path d="M9 5v14M15 5v14"/>'
      : '<path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/>';

    if (P.toastUntil && Date.now() > P.toastUntil) hideToast();
  }

  if (phone) {
    q(phone, '[data-notch]').addEventListener('click', function () {
      if (!P.running) return;
      var t = pElapsed();
      if (t <= P.marks[P.marks.length - 1]) return;
      P.marks.push(t);
      if (P.marks.length > 12) { // keep the demo tidy
        P.marks = [0, 214, 341, 459]; P.photos = [250, 420]; P.start = Date.now() - 485000;
      } else {
        showToast('Stage ' + P.marks.length + ' at ' + fmt(t), 'mark', 5000);
      }
      renderPhone();
    });
    q(phone, '[data-photo]').addEventListener('click', function () {
      var t = pElapsed();
      P.photos.push(t);
      showToast('Photo pinned to ' + fmt(t), 'photo', 4000);
      renderPhone();
    });
    q(phone, '[data-pause]').addEventListener('click', function () {
      var now = Date.now();
      if (P.running) { P.running = false; P.pausedAt = now; }
      else { P.running = true; P.start += now - P.pausedAt; }
      renderPhone();
    });
    Array.prototype.forEach.call(phone.querySelectorAll('[data-back]'), function (b) {
      b.addEventListener('click', function () {
        var d = parseInt(b.getAttribute('data-back'), 10), ms = P.marks, k = ms.length - 1;
        if (k < 1) return;
        ms[k] = Math.max(ms[k - 1] + 1, ms[k] - d);
        showToast('Stage ' + (k + 1) + ' → ' + fmt(ms[k]), 'mark', 5000);
        renderPhone();
      });
    });
    q(phone, '[data-undo]').addEventListener('click', function () {
      if (P.toastKind === 'mark' && P.marks.length > 1) P.marks.pop();
      else if (P.toastKind === 'photo' && P.photos.length) P.photos.pop();
      hideToast();
      renderPhone();
    });
  }

  // ---------------------------------------------------------------- Apple Watch, cook from recipe (ring)
  var watch = document.getElementById('wdemo');
  var W = null;
  var PLAN = [214, 127, 118, 46, 89, 238];
  var NAMES = ['Preheat', 'Steak in', 'Flip', 'Edges', 'Butter & thyme', 'Rest'];

  function resetWatch(k, intoStage) {
    var before = 0;
    for (var i = 0; i < k; i++) before += PLAN[i];
    W = { k: k, stageStart: Date.now() - intoStage * 1000, before: before };
  }

  function baseLayout(plan, total) {
    var sum = plan.reduce(function (a, b) { return a + b; }, 0), pos = 0;
    return plan.map(function (p) { var len = p / sum * total, s = { start: pos, length: len }; pos += len; return s; });
  }

  // Shared/CookMath.ringLayout: the current stage takes half the ring, centred on its own base centre.
  function ringLayout(plan, k) {
    var b = baseLayout(plan, 360), n = b.length;
    if (k < 0 || k >= n) return b;
    var c = b[k].start + b[k].length / 2, f = 180 / (360 - b[k].length), out = b.slice(), pos = c + 90, j;
    out[k] = { start: c - 90, length: 180 };
    for (j = k + 1; j < n; j++) { out[j] = { start: pos, length: b[j].length * f }; pos += b[j].length * f; }
    for (j = 0; j < k; j++) { out[j] = { start: pos - 360, length: b[j].length * f }; pos += b[j].length * f; }
    return out;
  }

  function ringGradient(lay, cur, frac, tickFrac) {
    var gap = 2.6, parts = [], tickAt = null;
    for (var j = 0; j < lay.length; j++) {
      var a = lay[j].start;
      while (a < 0) a += 360;
      while (a >= 360) a -= 360;
      var a1 = a + gap / 2, b1 = a + lay[j].length - gap / 2;
      if (b1 <= a1) continue;
      if (j === cur && tickFrac) {
        tickAt = a1 + (b1 - a1) * tickFrac;
        parts.push([a1, tickAt, '#FF7A1A']);
        for (var x = tickAt, qn = 0; x < b1; x += 4, qn++) parts.push([x, Math.min(b1, x + 4), qn % 2 ? '#FFB27A' : '#FF7A1A']);
      } else if (j === cur) {
        var mid = a1 + (b1 - a1) * Math.min(1, frac);
        parts.push([a1, mid, '#FF7A1A']);
        if (b1 > mid) parts.push([mid, b1, '#5C2C0C']);
      } else {
        parts.push([a1, b1, j < cur ? '#5A5A60' : '#2C2C30']);
      }
    }
    // Split anything that crosses 360° so the gradient stops stay ascending.
    var flat = [];
    parts.forEach(function (p) {
      if (p[1] <= 360) flat.push(p);
      else { flat.push([p[0], 360, p[2]]); flat.push([0, p[1] - 360, p[2]]); }
    });
    flat.sort(function (p, r) { return p[0] - r[0]; });
    var stops = [], at = 0;
    flat.forEach(function (p) {
      if (p[0] > at) stops.push('#000 ' + at.toFixed(2) + 'deg ' + p[0].toFixed(2) + 'deg');
      stops.push(p[2] + ' ' + p[0].toFixed(2) + 'deg ' + p[1].toFixed(2) + 'deg');
      at = Math.max(at, p[1]);
    });
    if (at < 360) stops.push('#000 ' + at.toFixed(2) + 'deg 360deg');
    return { bg: 'conic-gradient(' + stops.join(', ') + ')', tick: tickAt };
  }

  function renderWatch() {
    var k = W.k, pl = PLAN[k], el = Math.max(0, Math.floor((Date.now() - W.stageStart) / 1000));
    var over = el > pl;
    // Ambient demo: after a short overrun the "cook" notches on its own; a tap does it at once.
    if (over && el - pl > 8) { advanceWatch(); return; }
    var lay = ringLayout(PLAN, k);
    var g = ringGradient(lay, k, el / pl, over ? pl / el : 0);
    q(watch, '[data-ring]').style.background = g.bg;
    var tick = q(watch, '[data-tick]');
    tick.style.display = g.tick === null ? 'none' : 'block';
    if (g.tick !== null) tick.style.transform = 'rotate(' + g.tick.toFixed(2) + 'deg)';

    var big = q(watch, '[data-wbig]');
    roll(big, over ? '+' + fmt(el - pl) : fmt(pl - el), over ? 'up' : 'down');
    big.style.color = over ? '#FFB27A' : '#FF9A4D';
    q(watch, '[data-wcap]').textContent = over ? 'over plan' : 'in';
    q(watch, '[data-wsmall]').textContent = fmt(el) + ' of ' + fmt(pl);
    q(watch, '[data-wstage]').textContent = (k + 1) + ' · ' + NAMES[k];
    q(watch, '[data-wtotal]').textContent = fmt(W.before + el);
    var last = k === PLAN.length - 1;
    q(watch, '[data-wbtn]').textContent = last ? 'Done' : 'Notch';
    q(watch, '[data-wsub]').textContent = last ? 'finish the cook' : 'next: ' + NAMES[k + 1];
    q(watch, '[data-wnotch]').setAttribute('aria-label', last ? 'Done: finish the cook' : 'Notch, next stage: ' + NAMES[k + 1]);
    q(watch, '[data-ring-label]').setAttribute('aria-label',
      'Stage ' + (k + 1) + ' of ' + PLAN.length + ': ' + spoken(el) + ' of ' + spoken(pl));
  }

  function advanceWatch() {
    if (W.k >= PLAN.length - 1) resetWatch(0, 20);
    else {
      var el = Math.floor((Date.now() - W.stageStart) / 1000);
      W.before += el; W.k += 1; W.stageStart = Date.now();
    }
    renderWatch();
  }

  if (watch) {
    resetWatch(1, 55); // stage 2 "Steak in", 0:55 of 2:07
    q(watch, '[data-wnotch]').addEventListener('click', advanceWatch);
  }

  function tick() {
    var c = clockText();
    Array.prototype.forEach.call(document.querySelectorAll('[data-clock]'), function (e) { e.textContent = c; });
    if (phone) renderPhone();
    if (watch) renderWatch();
  }
  tick();
  setInterval(tick, 250);

  // ---------------------------------------------------------------- screenshots
  var section = document.querySelector('[data-shots-section]');
  if (section) {
    Array.prototype.forEach.call(section.querySelectorAll('img[data-shot]'), function (img) {
      var fig = img.closest('figure');
      function ok() { section.hidden = false; }
      function gone() { if (fig && fig.parentNode) fig.parentNode.removeChild(fig); }
      if (img.complete) { if (img.naturalWidth > 0) ok(); else gone(); }
      img.addEventListener('load', ok);
      img.addEventListener('error', gone);
    });
  }
})();
