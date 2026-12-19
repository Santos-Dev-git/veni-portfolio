/* Brands page: spotlight on cards + counting stats. Plain JS, no dependencies. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* Spotlight: gold light follows the pointer inside each card. */
  if (fine && !reduce) {
    document.querySelectorAll('.bcard').forEach(function (card) {
      var rect = null;
      var frame = 0;
      var x = 0, y = 0;
      card.addEventListener('pointerenter', function () { rect = card.getBoundingClientRect(); });
      card.addEventListener('pointermove', function (e) {
        if (!rect) rect = card.getBoundingClientRect();
        x = e.clientX - rect.left;
        y = e.clientY - rect.top;
        if (frame) return;
        frame = requestAnimationFrame(function () {
          frame = 0;
          card.style.setProperty('--mx', x + 'px');
          card.style.setProperty('--my', y + 'px');
        });
      });
    });
  }

  /* Count up: hero numbers animate when they enter view. */
  document.querySelectorAll('.br-stats dd').forEach(function (el) {
    var m = el.textContent.trim().match(/^(\d+)(.*)$/);
    if (!m) return;
    var end = parseInt(m[1], 10);
    var tail = m[2];
    el.textContent = '0' + tail;
    if (reduce) { el.textContent = end + tail; return; }
    var io = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      io.disconnect();
      var t0 = performance.now();
      function step(now) {
        var p = Math.min((now - t0) / 1100, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(end * eased) + tail;
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }, { threshold: 0.6 });
    io.observe(el);
  });
})();

/* Click spark: small gold sparks fly from a click. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (reduce || !fine) return;
  var sparks = document.createElement('div');
  sparks.className = 'br-sparks';
  sparks.setAttribute('aria-hidden', 'true');
  document.body.appendChild(sparks);
  document.addEventListener('pointerdown', function (e) {
    if (e.button !== 0) return;
    for (var i = 0; i < 8; i++) {
      var s = document.createElement('i');
      var ang = (Math.PI * 2 * i) / 8 + Math.random() * 0.5;
      var dist = 18 + Math.random() * 18;
      s.style.left = e.clientX + 'px';
      s.style.top = e.clientY + 'px';
      sparks.appendChild(s);
      s.animate([
        { transform: 'translate(-50%, -50%) scale(1)', opacity: 1 },
        { transform: 'translate(calc(-50% + ' + Math.cos(ang) * dist + 'px), calc(-50% + ' + Math.sin(ang) * dist + 'px)) scale(.2)', opacity: 0 }
      ], { duration: 460 + Math.random() * 160, easing: 'cubic-bezier(.2,.7,.2,1)' }).onfinish = (function (el) {
        return function () { el.remove(); };
      })(s);
    }
  });
})();
