(function() {
  'use strict';

  // ─── Mobile nav toggle ───
  var navToggle = document.querySelector('.rcs-embed .mobile-toggle');
  var navLinks  = document.getElementById('rcs-navlinks');
  if (navToggle && navLinks) {
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-controls', 'rcs-navlinks');
    navToggle.addEventListener('click', function() {
      var open = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    navLinks.querySelectorAll('a').forEach(function(a) {
      a.addEventListener('click', function() { navLinks.classList.remove('open'); });
    });
  }

  // ─── Nav scroll state ───
  var topnav = document.getElementById('rcs-topnav');
  if (topnav) {
    window.addEventListener('scroll', function() {
      if (window.scrollY > 30) topnav.classList.add('scrolled');
      else topnav.classList.remove('scrolled');
    }, { passive: true });
  }

  // ─── FAQ accordion ───
  document.querySelectorAll('.rcs-embed .faq-item').forEach(function(item, i) {
    var q = item.querySelector('.q-row');
    var a = item.querySelector('.a');
    if (!q) return;
    q.setAttribute('role', 'button');
    q.setAttribute('tabindex', '0');
    q.setAttribute('aria-expanded', 'false');
    if (a) { a.id = a.id || ('faq-panel-' + i); q.setAttribute('aria-controls', a.id); }
    function toggle() {
      var open = item.classList.toggle('open');
      q.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    item.addEventListener('click', toggle);
    q.addEventListener('keydown', function(e) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); e.stopPropagation(); toggle(); }
    });
  });

  // ─── Scroll reveal (IntersectionObserver) ───
  if ('IntersectionObserver' in window) {
    var obs = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -50px 0px' });
    document.querySelectorAll('.rcs-embed .reveal').forEach(function(el) { obs.observe(el); });
  } else {
    document.querySelectorAll('.rcs-embed .reveal').forEach(function(el) { el.classList.add('in'); });
  }

  // ─── Savings estimator ───
  // Must agree with the order form. The form shows three tiers — Conservative,
  // Balanced, Upper-Range — and it is the number the client actually buys on, two
  // clicks after this one. One method, one set of numbers: change the form's q16 to
  // q18 and this block in the same hour, never one without the other.
  //
  // 2026-12-23 (Ethan: "Fix it"): the tiers are MEASURED. They replace the 15/25/35%
  // industry band (and the separate 40/60/70% on renovations) that the 2026-10-29 note
  // said to replace "after 10-20 studies". Source: ledger tab Study_Stats, the eleven
  // studies delivered through 2026-12-16. Share of depreciable basis reclassified,
  // improvements included: 5.3, 8.1, 9.8, 10.0, 10.4, 11.3, 11.4, 11.4, 12.9, 17.2,
  // 19.3 percent.
  //   Conservative 8%  - ten of the eleven came in above it
  //   Balanced    11%  - the middle study (median 11.3%)
  //   Upper-Range 17%  - two of the eleven reached it
  // Renovations since purchase are part of the same basis now, at the same rates: the
  // measured share already includes each file's improvements, and a back-test on the
  // ten delivered studies that carry a Step-1 estimate put the old Balanced figure at a
  // median 2.5 times what the study delivered (nine of ten landed under the old
  // Conservative figure), against a median 14% miss for this set with seven of ten
  // inside the Conservative-to-Upper range. Land is still never depreciated and a
  // renovation contains no land, so renovation dollars are added after land comes off.
  // Re-measure at twenty delivered studies (Study_Stats texts the owner at the 20th).
  var TIERS = { low: 0.08, mid: 0.11, high: 0.17 };
  var LAND_SHARE = 0.20;               // land defaults to 20% of price until the client says otherwise
  var $ = function(id) { return document.getElementById(id); };
  var pV = $('rcs-propValue'), lV = $('rcs-landValue'), tR = $('rcs-taxRate');
  var rMid = $('rcs-resultValue'), rLow = $('rcs-resultLow'), rHigh = $('rcs-resultHigh');
  var landEdited = false;
  // Whole dollars with separators, exactly as the form prints them. The old
  // rounded "31K" shorthand could not be visibly tied out against the form.
  function money(n) { return Math.round(n).toLocaleString('en-US'); }
  // The renovation input is created here rather than in index.html so the field and the
  // arithmetic that depends on it live in one file and cannot drift apart.
  var rV = $('rcs-renoValue');
  if (!rV && lV && lV.parentNode && lV.parentNode.parentNode) {
    var wrap = document.createElement('div');
    wrap.className = lV.parentNode.className;   // matches the land field exactly
    wrap.innerHTML = '<label for="rcs-renoValue">Renovations since purchase (optional)</label>' +
      '<input type="number" id="rcs-renoValue" value="0" min="0" step="5000">';
    lV.parentNode.parentNode.insertBefore(wrap, lV.parentNode.nextSibling);
    rV = $('rcs-renoValue');
  }

  // The printed label names the method. With renovations entered the basis is larger
  // than price minus land, so the label says so - a stated method that is quietly
  // wrong is worse than no method at all.
  var resLabel = document.querySelector('.calc-result .res-label');
  var resLabelBase = resLabel ? resLabel.textContent : '';

  function calcSavings() {
    if (!pV || !lV || !tR) return;
    var price = parseFloat(pV.value) || 0;
    var land  = parseFloat(lV.value);
    if (isNaN(land) || land < 0) land = 0;
    var reno  = rV ? parseFloat(rV.value) : 0;
    if (isNaN(reno) || reno < 0) reno = 0;
    var rate  = (parseFloat(tR.value) || 0) / 100;
    var basis = Math.max(price - land, 0);   // depreciable basis: land is never depreciated
    function tier(k) { return (basis + reno) * TIERS[k] * rate; }
    if (rLow)  rLow.textContent  = money(tier('low'));
    if (rMid)  rMid.textContent  = money(tier('mid'));
    if (rHigh) rHigh.textContent = money(tier('high'));
    if (resLabel) {
      resLabel.textContent = reno > 0
        ? 'Estimated first-year tax savings · Balanced (11% of basis, renovations included)'
        : resLabelBase;
    }
  }
  function trackLand() {
    if (landEdited || !pV || !lV) return;
    lV.value = Math.round((parseFloat(pV.value) || 0) * LAND_SHARE);
  }
  if (pV) pV.addEventListener('input', function() { trackLand(); calcSavings(); });
  if (lV) lV.addEventListener('input', function() { landEdited = true; calcSavings(); });
  if (rV) rV.addEventListener('input', calcSavings);
  if (tR) tR.addEventListener('input', calcSavings);
  calcSavings(); // initial run

  // ─── Journal listing: progressive disclosure ("show more") ───
  var listing = document.querySelector('.rcs-embed .listing-grid');
  if (listing) {
    var cards = listing.querySelectorAll('.blog-card');
    var total = cards.length;
    var STEP  = 9;
    var shown = STEP;

    if (total > STEP) {
      if (!listing.id) listing.id = 'journal-listing';

      var moreWrap = document.createElement('div');
      moreWrap.className = 'listing-more';

      var counter = document.createElement('p');
      counter.className = 'listing-count';
      counter.setAttribute('role', 'status');
      counter.setAttribute('aria-live', 'polite');

      var moreBtn = document.createElement('button');
      moreBtn.type = 'button';
      moreBtn.className = 'btn btn-ghost';
      moreBtn.setAttribute('aria-controls', listing.id);

      var moreLabel = document.createElement('span');
      var moreArrow = document.createElement('span');
      moreArrow.className = 'arrow';
      moreArrow.setAttribute('aria-hidden', 'true');
      moreArrow.textContent = '↓';

      moreBtn.appendChild(moreLabel);
      moreBtn.appendChild(moreArrow);
      moreWrap.appendChild(counter);
      moreWrap.appendChild(moreBtn);
      listing.parentNode.insertBefore(moreWrap, listing.nextSibling);

      var renderListing = function() {
        for (var i = 0; i < total; i++) {
          cards[i].style.display = i < shown ? 'flex' : 'none';
        }
        counter.textContent = 'Showing ' + shown + ' of ' + total + ' essays';
        if (shown >= total) {
          moreBtn.hidden = true;
          moreBtn.style.display = 'none';
        } else {
          var next = Math.min(STEP, total - shown);
          moreLabel.textContent = 'Show ' + next + ' more ' + (next === 1 ? 'essay' : 'essays');
        }
      };

      moreBtn.addEventListener('click', function() {
        var firstNew = shown;
        shown = Math.min(shown + STEP, total);
        renderListing();
        var target = cards[firstNew];
        if (target) {
          target.setAttribute('tabindex', '-1');
          try { target.focus({ preventScroll: true }); } catch (e) { target.focus(); }
        }
      });

      renderListing();
    }
  }

})();
