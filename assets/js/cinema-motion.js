/* ==========================================================================
   Emcee Veni Kowshika — Code-Driven Cinematic Motion Engine (cinema-motion.js)
   - Lightweight GPU-composited <canvas>: sweeping volumetric stage spotlights,
     3-depth golden dust & twinkling bokeh particles, pointer-reactive aura
   - Single rAF-throttled passive scroll-scrubbed kinetic typography,
     depth parallax, and top laser progress rail
   - Auto-pauses offscreen & on hidden tabs; dynamic prefers-reduced-motion
   ========================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  var fineMQ = window.matchMedia('(hover: hover) and (pointer: fine)');
  var prefersReduced = reduceMQ.matches;

  /* Add entrance choreography class only when motion is allowed */
  if (!prefersReduced) {
    root.classList.add('cine-enter');
  }

  /* ---------- 1. Volumetric Stage Canvas (Spotlights + Dust + Bokeh) ---------- */
  var canvas = document.getElementById('stageCanvas');
  var hero = document.querySelector('.hero');
  var ctx = canvas && canvas.getContext ? canvas.getContext('2d', { alpha: true }) : null;

  var cw = 0;
  var ch = 0;
  var dpr = 1;
  var particles = [];
  var canvasVisible = true;
  var tabVisible = !document.hidden;
  var canvasRaf = null;
  var pointerXNorm = 0;
  var targetPointerX = 0;

  function buildParticles() {
    var isMobile = window.innerWidth <= 768;
    var count = isMobile ? 28 : 58;
    particles = [];
    for (var i = 0; i < count; i++) {
      var roll = Math.random();
      /* 3 depth tiers: distant specks, drifting gold motes, soft bokeh orbs */
      var tier = roll < 0.56 ? 0 : (roll < 0.88 ? 1 : 2);
      var r = tier === 0 ? (0.8 + Math.random() * 1.1)
        : tier === 1 ? (1.6 + Math.random() * 2.1)
        : (6 + Math.random() * 11);
      particles.push({
        x: Math.random() * cw,
        y: Math.random() * ch,
        r: r,
        tier: tier,
        vy: tier === 0 ? -(0.1 + Math.random() * 0.16)
          : tier === 1 ? -(0.22 + Math.random() * 0.28)
          : -(0.14 + Math.random() * 0.18),
        vx: (Math.random() - 0.5) * (tier === 2 ? 0.18 : 0.12),
        phase: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.008 + Math.random() * 0.018,
        baseAlpha: tier === 0 ? (0.16 + Math.random() * 0.2)
          : tier === 1 ? (0.28 + Math.random() * 0.34)
          : (0.045 + Math.random() * 0.065),
        gold: Math.random() < 0.78
      });
    }
  }

  function resizeCanvas() {
    if (!canvas || !hero || !ctx) return;
    var rect = hero.getBoundingClientRect();
    cw = Math.max(1, Math.round(rect.width));
    ch = Math.max(1, Math.round(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildParticles();
    if (prefersReduced) drawFrame(0, true);
  }

  function drawBeam(originX, originY, angleRad, spreadRad, length, alpha, warmTint) {
    ctx.save();
    ctx.translate(originX, originY);
    ctx.rotate(angleRad);
    var halfW = Math.tan(spreadRad) * length;
    var grad = ctx.createLinearGradient(0, 0, 0, length);
    if (warmTint) {
      grad.addColorStop(0, 'rgba(245, 213, 224, ' + (alpha * 1.25).toFixed(4) + ')');
      grad.addColorStop(0.42, 'rgba(102, 103, 171, ' + (alpha * 0.72).toFixed(4) + ')');
      grad.addColorStop(1, 'rgba(123, 51, 126, 0)');
    } else {
      grad.addColorStop(0, 'rgba(102, 103, 171, ' + (alpha * 1.35).toFixed(4) + ')');
      grad.addColorStop(0.48, 'rgba(123, 51, 126, ' + (alpha * 0.65).toFixed(4) + ')');
      grad.addColorStop(1, 'rgba(33, 6, 53, 0)');
    }
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-26, 0);
    ctx.lineTo(26, 0);
    ctx.lineTo(halfW, length);
    ctx.lineTo(-halfW, length);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawFrame(now, isStatic) {
    if (!ctx) return;
    ctx.clearRect(0, 0, cw, ch);

    var t = now * 0.001;
    pointerXNorm += (targetPointerX - pointerXNorm) * 0.05;
    var pShift = pointerXNorm * 0.11;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    /* 3 volumetric sweeping stage beams (zero CSS blur) */
    var beamLen = Math.hypot(cw, ch) * 1.05;
    drawBeam(
      cw * 0.18,
      -40,
      -0.34 + Math.sin(t * 0.24) * 0.12 + pShift * 0.6,
      0.17,
      beamLen,
      0.068,
      true
    );
    drawBeam(
      cw * 0.84,
      -40,
      0.34 + Math.cos(t * 0.19) * 0.11 + pShift * 0.5,
      0.18,
      beamLen,
      0.058,
      false
    );
    drawBeam(
      cw * 0.5,
      -60,
      Math.sin(t * 0.14) * 0.08 + pShift * 0.4,
      0.15,
      beamLen * 0.92,
      0.048,
      true
    );

    /* Subtle upper horizon ambient stage wash behind portrait */
    var haloX = cw * 0.5 + pointerXNorm * 34;
    var haloY = ch * 0.44;
    var haloR = Math.min(cw, ch) * 0.52;
    var halo = ctx.createRadialGradient(haloX, haloY, 0, haloX, haloY, haloR);
    halo.addColorStop(0, 'rgba(245, 213, 224, 0.085)');
    halo.addColorStop(0.45, 'rgba(102, 103, 171, 0.075)');
    halo.addColorStop(0.75, 'rgba(123, 51, 126, 0.055)');
    halo.addColorStop(1, 'rgba(33, 6, 53, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, cw, ch);

    /* Particles: golden dust specks & soft glowing bokeh orbs */
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      if (!isStatic) {
        p.y += p.vy;
        p.x += p.vx + Math.sin(t * 0.6 + p.phase) * 0.14;
        if (p.y < -p.r * 2) {
          p.y = ch + p.r * 2;
          p.x = Math.random() * cw;
        }
        if (p.x < -p.r * 2) p.x = cw + p.r * 2;
        if (p.x > cw + p.r * 2) p.x = -p.r * 2;
      }

      var twinkle = 0.65 + 0.35 * Math.sin(t * (p.twinkleSpeed * 60) + p.phase);
      var a = p.baseAlpha * twinkle;
      var px = p.x + pointerXNorm * (p.tier === 2 ? -22 : p.tier === 1 ? -10 : -4);

      if (p.tier === 2) {
        var orb = ctx.createRadialGradient(px, p.y, 0, px, p.y, p.r);
        if (p.gold) {
          orb.addColorStop(0, 'rgba(245, 213, 224, ' + (a * 1.45).toFixed(4) + ')');
          orb.addColorStop(0.5, 'rgba(123, 51, 126, ' + (a * 0.58).toFixed(4) + ')');
        } else {
          orb.addColorStop(0, 'rgba(102, 103, 171, ' + (a * 1.6).toFixed(4) + ')');
          orb.addColorStop(0.5, 'rgba(123, 51, 126, ' + (a * 0.45).toFixed(4) + ')');
        }
        orb.addColorStop(1, 'rgba(33, 6, 53, 0)');
        ctx.fillStyle = orb;
        ctx.beginPath();
        ctx.arc(px, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = p.gold
          ? 'rgba(245, 213, 224, ' + a.toFixed(4) + ')'
          : 'rgba(102, 103, 171, ' + (a * 1.15).toFixed(4) + ')';
        ctx.beginPath();
        ctx.arc(px, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  function startCanvasLoop() {
    if (!ctx || canvasRaf !== null || prefersReduced || !canvasVisible || !tabVisible) return;
    canvasRaf = window.requestAnimationFrame(canvasLoop);
  }

  function stopCanvasLoop() {
    if (canvasRaf !== null) {
      window.cancelAnimationFrame(canvasRaf);
      canvasRaf = null;
    }
  }

  function canvasLoop(now) {
    canvasRaf = null;
    if (prefersReduced || !canvasVisible || !tabVisible) return;
    drawFrame(now, false);
    canvasRaf = window.requestAnimationFrame(canvasLoop);
  }

  if (ctx && hero) {
    resizeCanvas();
    var resizeTimer = null;
    window.addEventListener('resize', function () {
      if (resizeTimer) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resizeCanvas, 120);
    }, { passive: true });

    if (fineMQ.matches) {
      window.addEventListener('pointermove', function (e) {
        if (prefersReduced || !canvasVisible) return;
        targetPointerX = ((e.clientX / (window.innerWidth || 1)) - 0.5) * 2;
      }, { passive: true });
    }

    if ('IntersectionObserver' in window) {
      var heroObs = new IntersectionObserver(function (entries) {
        canvasVisible = entries[0].isIntersecting;
        if (canvasVisible) startCanvasLoop();
        else stopCanvasLoop();
      }, { threshold: 0.01 });
      heroObs.observe(hero);
    }

    document.addEventListener('visibilitychange', function () {
      tabVisible = !document.hidden;
      if (tabVisible) startCanvasLoop();
      else stopCanvasLoop();
    });

    if (prefersReduced) drawFrame(0, true);
    else startCanvasLoop();
  }

  /* ---------- 2. Scroll-Scrubbed Kinetic Typography, Parallax & Progress Rail ---------- */
  var progressBar = document.getElementById('cineProgress');
  var heroLeft = document.querySelector('.hero-left');
  var heroRight = document.querySelector('.hero-right');
  var exploreDial = document.getElementById('exploreDial');
  var statementLines = document.querySelectorAll('.statement-line > span');
  var portraitSlot = document.querySelector('.portrait-slot');
  var eventsHeading = document.getElementById('events-heading');

  var scrollTargets = [heroLeft, heroRight, portraitSlot, eventsHeading];
  for (var st = 0; st < scrollTargets.length; st++) {
    if (scrollTargets[st]) scrollTargets[st].classList.add('cine-scrub');
  }
  for (var sl = 0; sl < statementLines.length; sl++) {
    statementLines[sl].classList.add('cine-scrub');
  }

  var scrollTicking = false;

  function clamp(v, min, max) {
    return v < min ? min : (v > max ? max : v);
  }

  function updateScrollChoreography() {
    scrollTicking = false;
    var scrollY = window.scrollY || 0;
    var vh = window.innerHeight || 800;
    var maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);

    if (progressBar) {
      progressBar.style.transform = 'scaleX(' + clamp(scrollY / maxScroll, 0, 1).toFixed(4) + ')';
    }

    if (prefersReduced) return;

    /* Hero depth parallax exit (leaves portrait-rig alone for home.js cursor tilt) */
    var heroP = clamp(scrollY / (vh * 0.95), 0, 1);
    if (heroLeft) {
      heroLeft.style.transform = 'translate3d(0, ' + (heroP * -42).toFixed(1) + 'px, 0)';
      heroLeft.style.opacity = (1 - heroP * 0.52).toFixed(3);
    }
    if (heroRight) {
      heroRight.style.transform = 'translate3d(0, ' + (heroP * -26).toFixed(1) + 'px, 0)';
      heroRight.style.opacity = (1 - heroP * 0.44).toFixed(3);
    }
    if (exploreDial) {
      exploreDial.style.opacity = (1 - heroP * 0.72).toFixed(3);
    }

    /* Section 01 kinetic typography: opposing horizontal slide on scroll */
    var isNarrow = window.innerWidth <= 640;
    var maxShift = isNarrow ? 16 : 38;
    if (statementLines.length >= 3) {
      var sRect = statementLines[0].parentElement.getBoundingClientRect();
      var sp = clamp((vh * 0.92 - sRect.top) / (vh * 1.15), 0, 1) - 0.5;
      statementLines[0].style.transform = 'translate3d(' + (sp * -maxShift).toFixed(1) + 'px, 0, 0)';
      statementLines[1].style.transform = 'translate3d(' + (sp * maxShift * 1.25).toFixed(1) + 'px, 0, 0)';
      statementLines[2].style.transform = 'translate3d(' + (sp * -maxShift * 0.7).toFixed(1) + 'px, 0, 0)';
    }

    /* Subtle depth drift on the 01 portrait placeholder frame */
    if (portraitSlot && !isNarrow) {
      var pRect = portraitSlot.getBoundingClientRect();
      var pp = clamp((vh - pRect.top) / (vh + pRect.height), 0, 1) - 0.5;
      portraitSlot.style.transform = 'translate3d(0, ' + (pp * -28).toFixed(1) + 'px, 0)';
    } else if (portraitSlot && isNarrow) {
      portraitSlot.style.transform = '';
    }

    /* Explore Events kinetic heading glide */
    if (eventsHeading) {
      var eRect = eventsHeading.getBoundingClientRect();
      var ep = clamp((vh * 0.95 - eRect.top) / (vh * 0.75), 0, 1);
      eventsHeading.style.transform = 'translate3d(' + ((1 - ep) * (isNarrow ? 14 : 34)).toFixed(1) + 'px, 0, 0)';
    }
  }

  function requestScrollFrame() {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(updateScrollChoreography);
    }
  }

  updateScrollChoreography();
  window.addEventListener('scroll', requestScrollFrame, { passive: true });
  window.addEventListener('resize', requestScrollFrame, { passive: true });

  /* ---------- 3. Live Reduced-Motion Change Listener ---------- */
  function onMotionChange(e) {
    prefersReduced = e.matches;
    if (prefersReduced) {
      stopCanvasLoop();
      root.classList.remove('cine-enter');
      drawFrame(0, true);
      if (heroLeft) { heroLeft.style.transform = ''; heroLeft.style.opacity = ''; }
      if (heroRight) { heroRight.style.transform = ''; heroRight.style.opacity = ''; }
      if (exploreDial) exploreDial.style.opacity = '';
      for (var i = 0; i < statementLines.length; i++) statementLines[i].style.transform = '';
      if (portraitSlot) portraitSlot.style.transform = '';
      if (eventsHeading) eventsHeading.style.transform = '';
    } else {
      startCanvasLoop();
      requestScrollFrame();
    }
  }
  if (typeof reduceMQ.addEventListener === 'function') {
    reduceMQ.addEventListener('change', onMotionChange);
  } else if (typeof reduceMQ.addListener === 'function') {
    reduceMQ.addListener(onMotionChange);
  }
})();
