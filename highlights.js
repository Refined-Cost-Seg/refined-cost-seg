/* The "recent studies" reel on the home page (2026-12-21).
 *
 * Reads /assets/highlights.json and scrolls it. That file is written by our intake system (rcs-bridge,
 * src/Highlights.js) from delivered studies: anonymous totals, one vague card a featured study (a kind of
 * property and a region that at least three clients share, banded figures) and, since 2026-12-22, a short
 * quote from a public Google review with the reviewer's first name and last initial. It never carries a
 * client's address, city or exact figure. Do not edit the JSON by hand: the next delivery rewrites it.
 * An empty or unreadable file leaves the banner hidden.
 *
 * Accessibility: the strip moves, so it has a Pause button, stops on hover and on keyboard focus, and
 * does not move at all under prefers-reduced-motion (it becomes a list you can scroll sideways).
 */
(function () {
  'use strict';
  var root = document.getElementById('rcs-reel');
  if (!root || !window.fetch) return;
  var track = root.querySelector('.reel-track');
  var viewport = root.querySelector('.reel-viewport');
  var pauseBtn = root.querySelector('.reel-pause');
  var asOf = root.querySelector('.reel-asof');
  if (!track || !viewport) return;

  var SRC = '/assets/highlights.json';
  var SPEED = 55;                 // pixels a second
  var REFRESH_MS = 15 * 60 * 1000;
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var lastText = '';
  var paused = false;

  function str(v, max) { return typeof v === 'string' ? v.slice(0, max) : ''; }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  /** One item of the file → one list item. Text only: nothing in the file is ever treated as markup. */
  function card(item) {
    if (!item || (item.kind !== 'total' && item.kind !== 'study' && item.kind !== 'review')) return null;
    var big = str(item.big, 24), label = str(item.label, 40), text = str(item.text, item.kind === 'review' ? 220 : 160);
    if (!big || !text) return null;
    var li = el('li', 'reel-item reel-' + item.kind);
    var tag = item.kind === 'study' ? str(item.tag, 120) : '';
    if (tag) li.appendChild(el('span', 'reel-tag', tag));
    var line = el('span', 'reel-line');
    line.appendChild(el('span', 'reel-big', big));
    if (label) line.appendChild(el('span', 'reel-label', label));
    li.appendChild(line);
    li.appendChild(el('span', 'reel-text', text));
    var more = Array.isArray(item.more) ? item.more.slice(0, 3).map(function (m) { return str(m, 60); }).filter(Boolean) : [];
    var when = item.kind === 'study' ? str(item.when, 24) : '';
    if (more.length || when) li.appendChild(el('span', 'reel-more', more.concat(when ? [when] : []).join(' \u00b7 ')));
    return li;
  }

  function render(data) {
    var items = (data && data.v === 1 && Array.isArray(data.items)) ? data.items.slice(0, 40) : [];
    var cards = items.map(card).filter(Boolean);
    track.textContent = '';
    track.style.animation = 'none';
    if (!cards.length) { root.hidden = true; return; }
    root.hidden = false;
    cards.forEach(function (c) { track.appendChild(c); });
    if (asOf) asOf.textContent = str(data.as_of, 24) ? ', as of ' + str(data.as_of, 24) : '';
    if (still) { root.classList.add('reel-still'); return; }
    // Fill the width, then lay the same run down twice: sliding one run's width is a seamless loop.
    var one = track.scrollWidth, need = Math.max(1, Math.ceil((viewport.clientWidth || 1200) / Math.max(one, 1)));
    var copy = function () {
      cards.forEach(function (c) { var d = c.cloneNode(true); d.setAttribute('aria-hidden', 'true'); track.appendChild(d); });
    };
    for (var i = 1; i < need; i++) copy();
    for (var j = 0; j < need; j++) copy();
    void track.offsetWidth;
    track.style.animation = '';
    track.style.animationDuration = Math.max(20, Math.round((one * need) / SPEED)) + 's';
    setPaused(paused);
  }

  function setPaused(on) {
    paused = !!on;
    root.classList.toggle('reel-paused', paused);
    if (pauseBtn) {
      pauseBtn.setAttribute('aria-pressed', paused ? 'true' : 'false');
      pauseBtn.textContent = paused ? 'Play' : 'Pause';
    }
  }

  function load() {
    fetch(SRC, { cache: 'no-cache' })
      .then(function (r) { return r.ok ? r.text() : ''; })
      .then(function (text) {
        if (!text || text === lastText) return;
        var data = JSON.parse(text);
        lastText = text;
        render(data);
      })
      .catch(function () { /* the banner stays as it is: hidden on a first failure */ });
  }

  if (pauseBtn) {
    if (still) pauseBtn.hidden = true;
    pauseBtn.addEventListener('click', function () { setPaused(!paused); });
  }
  var resizeT = null;
  window.addEventListener('resize', function () {
    clearTimeout(resizeT);
    resizeT = setTimeout(function () { if (lastText) { try { render(JSON.parse(lastText)); } catch (e) { /* keep */ } } }, 250);
  });
  load();
  setInterval(function () { if (!document.hidden) load(); }, REFRESH_MS);
})();
