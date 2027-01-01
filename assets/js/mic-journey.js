/* ==========================================================================
   Single-Source-of-Truth Wavy Gold SVG Path + 2D Fallback Mic Runner
   - Exposes window.__micTrack so mic-3d.js follows the EXACT same curve
     pixel-for-pixel (binary search on monotonic-Y Bezier -> <0.05px error!)
   - Drives self-drawing stroke-dashoffset directly to the mic center
   - Zero WebKit offset-path quirks, ResizeObserver auto-rebuild on filter/resize
   ========================================================================== */
(function () {
  'use strict';

  var main = document.getElementById('main');
  var journey = document.getElementById('micJourney');
  var svg = document.getElementById('micWaveSvg');
  var trackBase = document.getElementById('micTrackBase');
  var trackDraw = document.getElementById('micTrackDraw');
  var runner = document.getElementById('micRunner');

  if (!main || !journey || !svg || !trackBase || !trackDraw || !runner) return;

  var reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  var prefersReduced = reduceMQ.matches;

  var totalLen = 0;
  var mainW = 0;
  var mainH = 0;
  var startYGlobal = 118;
  var endYGlobal = 800;
  var managedBy3D = false;

  var targetProgress = 0;
  var currentProgress = 0;
  var rafId = null;
  var resizeTimer = null;

  /* Strictly monotonic-in-Y cubic-Bezier wave weaving down outer gutters */
  function buildWavePath(w, h) {
    var isMobile = w <= 768;
    startYGlobal = isMobile ? 96 : 112;
    endYGlobal = Math.max(startYGlobal + 320, h - 72);
    var span = endYGlobal - startYGlobal;

    var segHeight = isMobile ? 420 : 520;
    var segments = Math.max(5, Math.round(span / segHeight));
    var step = span / segments;

    if (isMobile) {
      var amp = Math.min(26, w * 0.068);
      var xRightM = w - 22;
      var xLeftM = xRightM - amp;
      var md = 'M ' + xRightM.toFixed(1) + ' ' + startYGlobal.toFixed(1);
      for (var m = 0; m < segments; m++) {
        var y0 = startYGlobal + m * step;
        var y1 = y0 + step;
        var goingL = m % 2 === 0;
        var fx = goingL ? xRightM : xLeftM;
        var tx = goingL ? xLeftM : xRightM;
        md += ' C ' + fx.toFixed(1) + ' ' + (y0 + step * 0.42).toFixed(1) + ', '
            + tx.toFixed(1) + ' ' + (y0 + step * 0.58).toFixed(1) + ', '
            + tx.toFixed(1) + ' ' + y1.toFixed(1);
      }
      return md;
    }

    var cx = w * 0.5;
    var ampD = Math.min(w * 0.44, 620);
    var xLeft = cx - ampD;
    var xRight = cx + ampD;
    var d = 'M ' + xRight.toFixed(1) + ' ' + startYGlobal.toFixed(1);
    for (var i = 0; i < segments; i++) {
      var sy = startYGlobal + i * step;
      var ey = sy + step;
      var goingLeft = i % 2 === 0;
      var fromX = goingLeft ? xRight : xLeft;
      var toX = goingLeft ? xLeft : xRight;
      d += ' C ' + fromX.toFixed(1) + ' ' + (sy + step * 0.42).toFixed(1) + ', '
         + toX.toFixed(1) + ' ' + (sy + step * 0.58).toFixed(1) + ', '
         + toX.toFixed(1) + ' ' + ey.toFixed(1);
    }
    return d;
  }

  /* Binary search exact arc distance whose SVG y === targetDocY */
  function getPointAtDocY(targetDocY) {
    if (!totalLen) return { dist: 0, x: mainW * 0.85, y: startYGlobal, tiltDeg: 0 };
    var clampedY = Math.max(startYGlobal, Math.min(endYGlobal, targetDocY));
    var lo = 0;
    var hi = totalLen;
    var mid = 0;
    var pt = null;
    for (var i = 0; i < 16; i++) {
      mid = (lo + hi) * 0.5;
      pt = trackDraw.getPointAtLength(mid);
      if (pt.y < clampedY) lo = mid;
      else hi = mid;
    }
    var dist = (lo + hi) * 0.5;
    pt = trackDraw.getPointAtLength(dist);

    var step = Math.min(8, totalLen * 0.005);
    var p1 = trackDraw.getPointAtLength(Math.max(0, dist - step));
    var p2 = trackDraw.getPointAtLength(Math.min(totalLen, dist + step));
    var rawDeg = Math.atan2(p2.y - p1.y, p2.x - p1.x) * (180 / Math.PI) - 90;
    var tiltDeg = Math.max(-36, Math.min(36, rawDeg * 0.48));
    var dx = p2.x - p1.x;
    var dy = Math.max(0.001, p2.y - p1.y);
    var slope = dx / dy;

    return { dist: dist, x: pt.x, y: pt.y, tiltDeg: tiltDeg, slope: slope };
  }

  function setDrawDist(dist) {
    if (!totalLen) return;
    var clamped = Math.max(0, Math.min(totalLen, dist));
    trackDraw.style.strokeDashoffset = (totalLen - clamped).toFixed(1);
  }

  function computeFallbackProgress() {
    var scrollY = window.scrollY || 0;
    var vh = window.innerHeight || 800;
    var mainTop = main.getBoundingClientRect().top + scrollY;
    var anchorFrac = Math.min(1, Math.max(0, scrollY / Math.max(1, mainH - vh)));
    var docY = (scrollY - mainTop) + (0.28 + anchorFrac * 0.44) * vh;
    return Math.max(0, Math.min(1, (docY - startYGlobal) / Math.max(1, endYGlobal - startYGlobal)));
  }

  function place2DMicAtDocY(docY) {
    var info = getPointAtDocY(docY);
    setDrawDist(info.dist);
    runner.style.transform =
      'translate3d(' + info.x.toFixed(1) + 'px,' + info.y.toFixed(1) + 'px,0) rotate(' + info.tiltDeg.toFixed(1) + 'deg)';
  }

  function updateDimensions() {
    var rect = main.getBoundingClientRect();
    mainW = Math.max(320, Math.round(rect.width));
    mainH = Math.max(640, Math.round(main.scrollHeight));

    /* Exact 1:1 pixel viewBox so SVG coordinates match CSS pixels with 0px drift */
    svg.setAttribute('viewBox', '0 0 ' + mainW + ' ' + mainH);
    svg.setAttribute('width', String(mainW));
    svg.setAttribute('height', String(mainH));

    var d = buildWavePath(mainW, mainH);
    trackBase.setAttribute('d', d);
    trackDraw.setAttribute('d', d);

    totalLen = trackDraw.getTotalLength();
    trackDraw.style.strokeDasharray = totalLen.toFixed(1) + ' ' + totalLen.toFixed(1);

    if (prefersReduced) {
      trackDraw.style.strokeDashoffset = '0';
      if (!managedBy3D) place2DMicAtDocY(startYGlobal + 80);
    } else if (!managedBy3D) {
      var p = computeFallbackProgress();
      currentProgress = p;
      targetProgress = p;
      place2DMicAtDocY(startYGlobal + p * (endYGlobal - startYGlobal));
    }

    if (typeof window.__onMicTrackRebuild === 'function') {
      window.__onMicTrackRebuild();
    }
  }

  function tick2D() {
    rafId = null;
    if (prefersReduced || managedBy3D) return;
    currentProgress += (targetProgress - currentProgress) * 0.14;
    if (Math.abs(targetProgress - currentProgress) < 0.0005) {
      currentProgress = targetProgress;
    }
    place2DMicAtDocY(startYGlobal + currentProgress * (endYGlobal - startYGlobal));
    if (Math.abs(targetProgress - currentProgress) >= 0.0005) {
      rafId = window.requestAnimationFrame(tick2D);
    }
  }

  function onScroll() {
    if (prefersReduced || managedBy3D) return;
    targetProgress = computeFallbackProgress();
    if (rafId === null) rafId = window.requestAnimationFrame(tick2D);
  }

  function scheduleRebuild() {
    if (resizeTimer) window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(updateDimensions, 100);
  }

  /* Public API consumed by mic-3d.js so 3D mic follows the EXACT SVG wave */
  window.__micTrack = {
    getMain: function () { return main; },
    getTotalLength: function () { return totalLen; },
    getStartY: function () { return startYGlobal; },
    getEndY: function () { return endYGlobal; },
    getMainHeight: function () { return mainH; },
    getMainWidth: function () { return mainW; },
    getPointAtDocY: getPointAtDocY,
    setDrawDist: setDrawDist,
    setManagedBy3D: function (flag) {
      managedBy3D = Boolean(flag);
      if (managedBy3D && rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    }
  };

  updateDimensions();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', scheduleRebuild, { passive: true });

  if ('ResizeObserver' in window) {
    var lastH = mainH;
    var ro = new ResizeObserver(function () {
      var nextH = Math.round(main.scrollHeight);
      if (Math.abs(nextH - lastH) > 12) {
        lastH = nextH;
        scheduleRebuild();
      }
    });
    ro.observe(main);
  }

  function handleReduceChange(e) {
    prefersReduced = e.matches;
    if (prefersReduced) {
      if (rafId !== null) { window.cancelAnimationFrame(rafId); rafId = null; }
      trackDraw.style.strokeDashoffset = '0';
      if (!managedBy3D) place2DMicAtDocY(startYGlobal + 80);
    } else if (!managedBy3D) {
      onScroll();
    }
  }
  if (typeof reduceMQ.addEventListener === 'function') {
    reduceMQ.addEventListener('change', handleReduceChange);
  } else if (typeof reduceMQ.addListener === 'function') {
    reduceMQ.addListener(handleReduceChange);
  }
})();
