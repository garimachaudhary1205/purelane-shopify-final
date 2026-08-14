(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- reveal on scroll ---------- */
  var revs = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && !reduce) {
    var ro = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
    revs.forEach(function (el) { ro.observe(el); });
  } else {
    revs.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- scene crossfade (scroll driven, deterministic) ---------- */
  var scenes = [].slice.call(document.querySelectorAll('.scene'));
  var zones = [].slice.call(document.querySelectorAll('[data-scene]'));
  var stage = document.getElementById('scenes');
  var current = 0;
  function setScene(n) {
    if (n === current) return;
    current = n;
    scenes.forEach(function (s, i) { s.classList.toggle('on', i + 1 === n); });
    if (stage) stage.setAttribute('data-d', String(n));
  }
  function pickScene() {
    var focus = window.scrollY + window.innerHeight * 0.5, n = 1;
    for (var i = 0; i < zones.length; i++) {
      var z = zones[i], top = 0, el = z;
      while (el) { top += el.offsetTop; el = el.offsetParent; }
      if (top <= focus) n = parseInt(z.getAttribute('data-scene'), 10) || n;
    }
    setScene(n);
  }

  /* ---------- rail sync ---------- */
  var railLinks = [].slice.call(document.querySelectorAll('.rail a'));
  var targets = railLinks.map(function (a) { return document.querySelector(a.getAttribute('href')); });
  function syncRail() {
    var mid = window.scrollY + window.innerHeight * 0.42, idx = 0;
    targets.forEach(function (t, i) { if (t && t.offsetTop <= mid) idx = i; });
    railLinks.forEach(function (a, i) { a.classList.toggle('on', i === idx); });
  }

  /* ---------- parallax + header ---------- */
  var hdr = document.getElementById('hdr');
  var prod = document.getElementById('heroProd');
  var raf = null, mx = 0, my = 0;

  function frame() {
    raf = null;
    var y = window.scrollY || window.pageYOffset;
    if (hdr) hdr.classList.toggle('up', y > 90);
    if (!reduce) {
      var wl = document.querySelectorAll('#water .wl');
      for (var i = 0; i < wl.length; i++) {
        var d = [0.05, 0.09, 0.03, 0.02][i] || 0.05;
        wl[i].style.setProperty('--px', (mx * d * 130).toFixed(1) + 'px');
        wl[i].style.setProperty('--py', (-y * d + my * d * 90).toFixed(1) + 'px');
      }
      if (prod) {
        var f = Math.min(y / 700, 1);
        prod.style.transform = 'translate3d(' + (mx * -16).toFixed(2) + 'px,' + (-f * 54 + my * -10).toFixed(2) + 'px,0) scale(' + (1 - f * 0.06).toFixed(3) + ')';
        prod.style.opacity = (1 - f * 0.55).toFixed(3);
      }
    }
    syncRail();
    pickScene();
  }
  function onScroll() { if (!raf) raf = requestAnimationFrame(frame); }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);

  if (!reduce && window.matchMedia('(min-width: 1024px)').matches) {
    window.addEventListener('mousemove', function (e) {
      mx = (e.clientX / window.innerWidth - 0.5) * 2;
      my = (e.clientY / window.innerHeight - 0.5) * 2;
      onScroll();
    }, { passive: true });
  }

  /* ---------- ambient drift on the hero product ---------- */
  if (!reduce && prod) {
    prod.animate(
      [{ filter: 'drop-shadow(0 34px 54px rgba(2,20,19,.6))' },
       { filter: 'drop-shadow(0 42px 68px rgba(2,20,19,.68))' },
       { filter: 'drop-shadow(0 34px 54px rgba(2,20,19,.6))' }],
      { duration: 7000, iterations: Infinity, easing: 'ease-in-out' }
    );
  }

  /* ---------- hero stage: 1 -> 2 -> 3 products ---------- */
  var hstage = document.getElementById('hstage');
  if (hstage) {
    var hs = [].slice.call(hstage.querySelectorAll('.hslide'));
    var hd = [].slice.call(document.querySelectorAll('#hdots button'));
    var hi = 0, htimer = null;
    function hgo(n) {
      hi = (n + hs.length) % hs.length;
      hs.forEach(function (s, i) { s.classList.toggle('on', i === hi); });
      hd.forEach(function (d, i) { d.classList.toggle('on', i === hi); });
    }
    function hplay() { if (!htimer && !reduce) htimer = setInterval(function () { hgo(hi + 1); }, 3800); }
    function hstop() { if (htimer) { clearInterval(htimer); htimer = null; } }
    hd.forEach(function (d, i) {
      d.addEventListener('click', function () { hstop(); hgo(i); hplay(); });
    });
    hstage.addEventListener('mouseenter', hstop);
    hstage.addEventListener('mouseleave', hplay);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { e.isIntersecting ? hplay() : hstop(); });
      }, { threshold: 0.2 }).observe(hstage);
    } else { hplay(); }
  }

  /* ---------- product rotator ---------- */
  var rot = document.getElementById('rot');
  if (rot) {
    var rimgs = [].slice.call(rot.querySelectorAll('.frame .pimg'));
    var rdots = [].slice.call(rot.querySelectorAll('.dots i'));
    var rcapB = rot.querySelector('.cap b');
    var rcapS = rot.querySelector('.cap span');
    var ri = 0, rtimer = null;
    function rstep() {
      rimgs[ri].classList.remove('on');
      if (rdots[ri]) rdots[ri].classList.remove('on');
      ri = (ri + 1) % rimgs.length;
      rimgs[ri].classList.add('on');
      if (rdots[ri]) rdots[ri].classList.add('on');
      rcapB.innerHTML = rimgs[ri].getAttribute('data-name');
      rcapS.textContent = rimgs[ri].getAttribute('data-note');
    }
    if (!reduce) {
      var rio = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting && !rtimer) rtimer = setInterval(rstep, 2900);
          else if (!e.isIntersecting && rtimer) { clearInterval(rtimer); rtimer = null; }
        });
      }, { threshold: 0.25 });
      rio.observe(rot);
    }
  }

  /* ---------- pause ambient animation when tab is hidden (saves battery/CPU) ---------- */
  document.addEventListener('visibilitychange', function () {
    var els = document.querySelectorAll('#water .wl, .bub span');
    var state = document.hidden ? 'paused' : 'running';
    for (var i = 0; i < els.length; i++) els[i].style.animationPlayState = state;
  });

  frame();
})();