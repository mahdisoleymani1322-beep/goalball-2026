/* ============================================================
   صفحهٔ فروش دوره — حرکت صفحه (D34)
   یک لحظهٔ به‌یادماندنی: ماسکات. بقیه آرام و بی‌ادعا.
   Lenis + GSAP ScrollTrigger؛ ویدیوی اسکرول‌محور فقط در سکشن خودش.
   ============================================================ */
(function () {
  'use strict';

  var FRAME_COUNT = 169;
  var FRAME_DIR = window.matchMedia('(max-width: 900px)').matches ? 'frames-sm/' : 'frames/';
  var FRAME_STEP = FRAME_DIR === 'frames-sm/' ? 2 : 1;
  var FRAME_PATH = function (i) { return FRAME_DIR + 'frame_' + String(i + 1).padStart(4, '0') + '.webp'; };

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var saveData = !!(navigator.connection && navigator.connection.saveData);
  var hasGsap = !!(window.gsap && window.ScrollTrigger);

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var lenis = null;

  /* ---------- مهلت تخفیف وبینار: بعد از مهلت، قیمت کامل خودکار (واقعی، نه شمارش معکوس) ---------- */
  var dl = $('.deadline');
  if (dl && Date.now() > Date.parse(dl.dataset.until)) {
    $$('.price-opt[data-full]').forEach(function (o) {
      var old = $('.po-old', o), now = $('.po-now', o);
      if (old) old.remove();
      if (now) now.textContent = o.dataset.full;
    });
    dl.remove();
  }

  /* ---------- منوی موبایل ---------- */
  var header = $('.site-header');
  var navToggle = $('.nav-toggle');
  var nav = $('#main-nav');
  function closeNav() {
    if (!nav) return;
    nav.classList.remove('open');
    if (navToggle) navToggle.setAttribute('aria-expanded', 'false');
  }
  if (navToggle && nav) {
    navToggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open && header) header.classList.remove('hide');
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && nav.classList.contains('open')) { closeNav(); navToggle.focus(); }
    });
    document.addEventListener('click', function (ev) {
      if (!nav.classList.contains('open')) return;
      if (ev.target.closest && ev.target.closest('.site-header')) return;
      closeNav();
    });
  }

  /* ---------- هدر: پایین‌رفتن پنهان، بالا‌آمدن پیدا ---------- */
  if (header) {
    var lastY = window.scrollY;
    window.addEventListener('scroll', function () {
      var y = window.scrollY, d = y - lastY;
      if (Math.abs(d) < 6) return;
      var hide = d > 0 && y > 160 && !(nav && nav.classList.contains('open')) && !header.contains(document.activeElement);
      header.classList.toggle('hide', hide);
      lastY = y;
    }, { passive: true });
  }

  /* ---------- اعداد فارسی ---------- */
  var fa = function (n) { return String(n).replace('.', '٫').replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; }); };

  /* ---------- FAQ: فقط یکی باز + رفرش موقعیت‌ها ---------- */
  var refreshT;
  $$('.faq details').forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (d.open) $$('.faq details').forEach(function (o) { if (o !== d) o.open = false; });
      clearTimeout(refreshT);
      refreshT = setTimeout(function () { if (hasGsap && !reduced) ScrollTrigger.refresh(); }, 120);
    });
  });

  /* ---------- بوم ویدیو ---------- */
  var canvas = $('#canvas');
  var videoStage = $('.video-stage');
  var progressBar = $('#video-progress-bar');
  var ctx = canvas ? canvas.getContext('2d', { alpha: false }) : null;
  var frames = new Array(FRAME_COUNT);
  var currentFrame = -1;

  function sizeCanvas() {
    if (!canvas) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
  }
  function drawFrame(i) {
    var img = frames[i];
    if (!ctx || !img) return;
    var cw = canvas.width, ch = canvas.height, iw = img.naturalWidth, ih = img.naturalHeight;
    var s = Math.max(cw / iw, ch / ih), dw = iw * s, dh = ih * s;
    ctx.fillStyle = '#0B1026';
    ctx.fillRect(0, 0, cw, ch);
    ctx.drawImage(img, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
  }
  function loadFrame(i, cb) {
    var img = new Image();
    img.onload = function () { frames[i] = img; if (cb) cb(); };
    img.onerror = function () { if (cb) cb(); };
    img.src = FRAME_PATH(i);
  }

  if (ctx) {
    sizeCanvas();
    ctx.fillStyle = '#0B1026';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    var first = reduced ? 84 : 0;
    loadFrame(first, function () { if (currentFrame < 0) currentFrame = first; drawFrame(currentFrame); });
    if (reduced && progressBar) progressBar.style.width = '50%';

    if (!reduced && !saveData && videoStage) {
      var bulk = false;
      var preloadAll = function () {
        if (bulk) return;
        bulk = true;
        for (var i = FRAME_STEP; i < FRAME_COUNT; i += FRAME_STEP) loadFrame(i, null);
      };
      if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (en) {
          if (en.some(function (e) { return e.isIntersecting; })) { preloadAll(); io.disconnect(); }
        }, { rootMargin: '200% 0%' });
        io.observe(videoStage);
      } else setTimeout(preloadAll, 250);
    }

    var resizeT;
    window.addEventListener('resize', function () {
      clearTimeout(resizeT);
      resizeT = setTimeout(function () {
        sizeCanvas();
        drawFrame(Math.max(currentFrame, 0));
        if (hasGsap && !reduced) ScrollTrigger.refresh();
      }, 200);
    });
  }

  /* ---------- بدون حرکت یا بدون کتابخانه: صفحه ایستا و کامل ---------- */
  if (reduced || !hasGsap) {
    document.documentElement.classList.add('static-motion');
    $$('.count').forEach(function (el) { el.textContent = fa(el.dataset.to); });
    $$('[data-target]').forEach(function (a) { a.addEventListener('click', closeNav); });
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  /* ---------- Lenis ---------- */
  if (window.Lenis) {
    lenis = new Lenis({
      duration: 1.15,
      easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
      smoothWheel: true
    });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  /* ---------- ورود هیرو: یک سکانس هماهنگ ---------- */
  var heroBits = ['.hero-badge', '.hero-title', '.hero-sub', '.hero-meta', '.hero-cta', '.hero-note'].filter(function (s) { return $(s); });
  gsap.set(heroBits, { y: 18, opacity: 0 });
  gsap.timeline({ defaults: { ease: 'power3.out', duration: .6 }, delay: .1 })
    .to('.hero-badge', { y: 0, opacity: 1, duration: .45 })
    .to('.hero-title', { y: 0, opacity: 1, duration: .75 }, '-=.2')
    .to(['.hero-sub', '.hero-meta'], { y: 0, opacity: 1, stagger: .1 }, '-=.4')
    .to(['.hero-cta', '.hero-note'], { y: 0, opacity: 1, stagger: .08, duration: .5 }, '-=.3');

  /* ---------- اعداد: شمارش یک‌بار ---------- */
  $$('.count').forEach(function (el) {
    var to = parseFloat(el.dataset.to), dec = String(el.dataset.to).indexOf('.') > -1 ? 1 : 0, o = { v: 0 };
    ScrollTrigger.create({
      trigger: el, start: 'top 92%', once: true,
      onEnter: function () {
        el.textContent = fa((0).toFixed(dec));
        gsap.to(o, { v: to, duration: 1.1, ease: 'power2.out', onUpdate: function () { el.textContent = fa(o.v.toFixed(dec)); } });
      }
    });
  });

  /* ---------- ماسکات‌ها: از قاب بیرون می‌آیند (D35) ----------
     قاب کمی بزرگ می‌شود و کاراکتر از داخل آن بالا می‌آید؛ یک بار.
     بعد با اسکرول کاراکتر کمی جلوتر از قاب حرکت می‌کند (عمق)،
     و در دسکتاپ با موس کج می‌شود (فنری، نه لحظه‌ای). */
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  $$('.mascot').forEach(function (m) {
    var img = $('img', m);
    if (!img || m.classList.contains('missing')) return;
    gsap.set(m, { transformPerspective: 900 });
    gsap.set(img, { z: 50, transformOrigin: '50% 100%' });

    gsap.timeline({ scrollTrigger: { trigger: m, start: 'top 85%', once: true } })
      .from(m, { scale: .95, opacity: 0, duration: .45, ease: 'power2.out' })
      .from(img, { yPercent: 22, scale: .9, opacity: 0, duration: .75, ease: 'back.out(1.5)' }, '-=.25');

    gsap.to(img, {
      yPercent: -7, ease: 'none',
      scrollTrigger: { trigger: m, start: 'top bottom', end: 'bottom top', scrub: .5 }
    });

    if (!finePointer) return;
    var rx = gsap.quickTo(m, 'rotationX', { duration: .6, ease: 'power3.out' });
    var ry = gsap.quickTo(m, 'rotationY', { duration: .6, ease: 'power3.out' });
    var ix = gsap.quickTo(img, 'x', { duration: .6, ease: 'power3.out' });
    m.addEventListener('pointermove', function (e) {
      var r = m.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
      ry(px * 14); rx(-py * 10); ix(px * 10);
    });
    m.addEventListener('pointerleave', function () { rx(0); ry(0); ix(0); });
  });

  /* ---------- فصل‌های سرفصل: نوار «خروجی» باز می‌شود ---------- */
  $$('.out-bar').forEach(function (b) {
    gsap.from(b, {
      clipPath: 'inset(0 0 0 100%)', duration: .9, ease: 'power3.inOut',
      scrollTrigger: { trigger: b, start: 'top 92%', once: true }
    });
  });

  /* فهرست جلسه‌ها: ردیف جلسهٔ در حال خواندن هایلایت می‌شود */
  var ovRows = $$('.ov-row');
  $$('.chapter').forEach(function (ch) {
    var row = ovRows.filter(function (r) { return r.getAttribute('href') === '#' + ch.id; })[0];
    if (!row) return;
    ScrollTrigger.create({
      trigger: ch, start: 'top 55%', end: 'bottom 55%',
      onToggle: function (self) { row.classList.toggle('on', self.isActive); }
    });
  });

  /* ---------- ویدیو: ورود کارت و اسکراب فریم‌ها ---------- */
  if (videoStage && ctx) {
    gsap.fromTo('.video-sticky', { scale: .9 }, {
      scale: 1, ease: 'none',
      scrollTrigger: { trigger: videoStage, start: 'top bottom', end: 'top top', scrub: true }
    });
    ScrollTrigger.create({
      trigger: videoStage, start: 'top top', end: 'bottom bottom', scrub: true,
      onUpdate: function (self) {
        var i = Math.min(Math.floor(self.progress * FRAME_COUNT), FRAME_COUNT - 1);
        i -= i % FRAME_STEP;
        if (i !== currentFrame) {
          currentFrame = i;
          if (frames[i]) requestAnimationFrame(function () { drawFrame(currentFrame); });
          else loadFrame(i, function () { if (i === currentFrame) drawFrame(i); });
        }
        if (progressBar) progressBar.style.width = (self.progress * 100) + '%';
      }
    });
  }

  /* ---------- کارت قیمت: مهر تخفیف کمی دیرتر «می‌خورد» ---------- */
  $$('.price-opt .off').forEach(function (o, k) {
    gsap.from(o, {
      scale: 1.6, rotation: -12, opacity: 0, duration: .5, delay: .25 + k * .12, ease: 'back.out(2.2)',
      scrollTrigger: { trigger: '.price-card', start: 'top 80%', once: true }
    });
  });

  /* ---------- لینک‌های داخلی: اسکرول نرم + فوکوس ---------- */
  function goTo(sec, offset) {
    var done = function () {
      if (!sec.hasAttribute('tabindex')) sec.setAttribute('tabindex', '-1');
      requestAnimationFrame(function () { sec.focus({ preventScroll: true }); });
    };
    if (lenis) lenis.scrollTo(sec, { offset: offset, duration: 1.25, onComplete: done });
    else { sec.scrollIntoView({ behavior: 'smooth' }); done(); }
  }
  $$('[data-target]').forEach(function (link) {
    link.addEventListener('click', function (ev) {
      var sec = document.getElementById(link.dataset.target);
      if (!sec) return;
      ev.preventDefault();
      closeNav();
      history.replaceState(null, '', '#' + sec.id);
      goTo(sec, -80);
    });
  });
  $$('a.ov-row, a.after-bar').forEach(function (a) {
    a.addEventListener('click', function (ev) {
      var t = document.querySelector(a.getAttribute('href'));
      if (!t) return;
      ev.preventDefault();
      goTo(t, -90);
    });
  });
  var mark = $('.brand-mark');
  if (mark) mark.addEventListener('click', function (ev) {
    ev.preventDefault();
    if (lenis) lenis.scrollTo(0, { duration: 1.1 }); else window.scrollTo(0, 0);
  });

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
