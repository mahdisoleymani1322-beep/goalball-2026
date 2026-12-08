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

  /* ---------- دکمهٔ ثبت‌نام چسبان موبایل: بعد از هیرو پیدا، کنار قیمت و پایان پنهان ---------- */
  var mcta = $('#m-cta');
  if (mcta && 'IntersectionObserver' in window) {
    var seen = {};
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { seen[e.target.id] = e.isIntersecting; });
      var show = !seen.hero && !seen.price && !seen.contact && !seen.services && !seen.foot && seen.hero !== undefined;
      mcta.classList.toggle('show', show);
      var a = $('a', mcta); if (a) a.tabIndex = show ? 0 : -1;
    }, { threshold: 0 });
    ['hero', 'price', 'contact', 'services'].forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
    var ft = $('.site-footer'); if (ft) { ft.id = ft.id || 'foot'; io.observe(ft); }
  }

  /* ---------- کپی ایمیل پرداخت ---------- */
  $$('.copy[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = b.dataset.copy, done = function () { b.textContent = 'کپی شد ✓'; b.classList.add('ok'); setTimeout(function () { b.textContent = 'کپی'; b.classList.remove('ok'); }, 1800); };
      if (navigator.clipboard) navigator.clipboard.writeText(t).then(done, function () {}); 
    });
  });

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
      header.classList.toggle('scrolled', y > 40);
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
  var heroBits = ['.hero .hero-badge', '.hero-title', '.hero-sub', '.hero-cta', '.hero-proof'].filter(function (s) { return $(s); });
  gsap.set(heroBits, { y: 18, opacity: 0 });
  gsap.timeline({ defaults: { ease: 'power3.out', duration: .6 }, delay: .1 })
    .to('.hero .hero-badge', { y: 0, opacity: 1, duration: .45 })
    .to('.hero-title', { y: 0, opacity: 1, duration: .75 }, '-=.2')
    .to('.hero-sub', { y: 0, opacity: 1 }, '-=.4')
    .to(['.hero-cta', '.hero-proof'], { y: 0, opacity: 1, stagger: .1, duration: .5 }, '-=.3');

  /* ---------- نوار پیشرفت خواندن (حرکت کنترل‌شده با اسکرول) ---------- */
  var sp = $('.scroll-progress');
  if (sp) gsap.to(sp, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: .3 } });

  /* هیرو موقع رفتن کمی عقب می‌کشد؛ آرام، بدون محو کامل */
  gsap.to('.hero-in', { yPercent: -10, opacity: .35, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: .4 } });

  /* منو: بخش فعلی روشن می‌شود */
  $$('.main-nav a:not(.pill)[data-target]').forEach(function (a) {
    var sec = document.getElementById(a.dataset.target);
    if (!sec) return;
    ScrollTrigger.create({ trigger: sec, start: 'top 45%', end: 'bottom 45%', onToggle: function (self) { a.classList.toggle('is-active', self.isActive); } });
  });

  /* ظاهر شدن آرام متن‌ها و کارت‌ها: محتوا بدون JS هم دیده می‌شود؛ این فقط لایهٔ ورود است */
  var revealSel = '.course-in > *, .sec-title, .sec-sub, .letter-title, .letter p, .ch-head, .bullets li, .have-list li, .why-list li, .time-grid li, .fit-grid > div, .bonus li, .faq-list details, .stat, .proj-list li, .after-list li, .guarantee, .get, .work-cell, .final-copy > *, .svc-step, .svc-ctas, .svc-row, .about-photo, .footer-word';
  var revealEls = $$(revealSel).filter(function (el) { return !el.closest('.hero'); });
  gsap.set(revealEls, { opacity: 0, y: 18 });
  /* سرتیترها: کمی محو تا واضح، همراه همان ورود (blur کوچک، فقط روی تیترها) */
  gsap.set(revealEls.filter(function (el) { return el.matches('.sec-title, .course-title, .final-title'); }), { filter: 'blur(6px)' });
  ScrollTrigger.batch(revealEls, {
    start: 'top 90%', once: true,
    onEnter: function (b) { gsap.to(b, { opacity: 1, y: 0, filter: 'blur(0px)', duration: .8, ease: 'expo.out', stagger: .06, overwrite: true, clearProps: 'filter' }); }
  });

  /* نوار پایین موبایل: بیرون از بخش دوره «سفارش ویدیو»، داخل بخش دوره «ثبت‌نام» */
  if (mcta && $('#course') && $('#faq')) {
    var mB = $('.m-cta-note b', mcta), mS = $('.m-cta-note span', mcta), mA = $('a', mcta), mL = $('.m-cta-label', mcta);
    var setMode = function (course) {
      mcta.classList.add('swap');
      setTimeout(function () {
        mB.textContent = course ? 'شروع ۲۴ آذر' : 'ایده‌ت رو بفرست';
        mS.textContent = course ? 'ظرفیت محدود' : 'ویدیو برای برندت';
        mL.textContent = course ? 'ثبت‌نام در دوره' : 'سفارش ویدیو';
        mA.dataset.target = course ? 'price' : 'services'; mA.setAttribute('href', course ? '#price' : '#services');
        mcta.classList.remove('swap');
      }, 160);
    };
    ScrollTrigger.create({ trigger: '#course', endTrigger: '#faq', start: 'top 60%', end: 'bottom 40%', onToggle: function (self) { setMode(self.isActive); } });
  }

  /* خدمات: خط بین قدم‌ها وقتی دیده شد کشیده می‌شود */
  var steps = $('.svc-steps');
  if (steps) {
    document.documentElement.classList.add('js-motion');
    ScrollTrigger.create({ trigger: steps, start: 'top 80%', once: true, onEnter: function () { steps.classList.add('is-in'); } });
  }

  /* D41: زیر هر مورد «آخر دوره» خط زرد؛ خط بالای «چرا» با اسکرول؛ نوار دوره کمی پارالاکس */
  document.documentElement.classList.add('js-motion');
  ScrollTrigger.batch('.have-list li', { start: 'top 85%', once: true, onEnter: function (b) { b.forEach(function (li, i) { setTimeout(function () { li.classList.add('is-in'); }, i * 90); }); } });
  var whyL = $('.why-list');
  if (whyL) ScrollTrigger.create({ trigger: whyL, start: 'top 90%', end: 'top 45%', scrub: .4, onUpdate: function (self) { whyL.style.setProperty('--why-p', self.progress.toFixed(3)); } });
  if ($('.course-band')) gsap.fromTo('.course-in', { y: 24 }, { y: -24, ease: 'none', scrollTrigger: { trigger: '.course-band', start: 'top bottom', end: 'bottom top', scrub: .5 } });

  /* FAQ: جواب آرام ظاهر می‌شود */
  $$('.faq details').forEach(function (d) {
    d.addEventListener('toggle', function () { if (d.open) gsap.from($('p', d), { opacity: 0, y: -6, duration: .4, ease: 'expo.out' }); });
  });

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
     کاراکتر یک بار وارد می‌شود.
     بعد با اسکرول کاراکتر کمی جلوتر از قاب حرکت می‌کند (عمق)،
     و در دسکتاپ با موس کج می‌شود (فنری، نه لحظه‌ای). */
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  $$('.mascot').forEach(function (m) {
    var img = $('img', m);
    if (!img || m.classList.contains('missing')) return;
    gsap.set(m, { transformPerspective: 900 });
    gsap.set(img, { z: 50, transformOrigin: '50% 100%' });

    /* ورود متناسب با جا: ماسکات فصل‌ها از سمت خودشان، بقیه از پایین. بدون فنر (impeccable). */
    var ch = m.closest('.chapter');
    var from = ch ? { x: (ch.classList.contains('flip') ? -1 : 1) * 48, opacity: 0 } : { y: 40, scale: .96, opacity: 0 };
    from.duration = .9; from.ease = 'expo.out';
    gsap.timeline({ scrollTrigger: { trigger: m, start: 'top 85%', once: true } }).from(img, from);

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
      ry(px * 10); rx(-py * 6); ix(px * 8);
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
      scale: 1.3, rotation: -8, opacity: 0, duration: .5, delay: .25 + k * .12, ease: 'expo.out',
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


  // Work gallery: muted loops play only while on screen; tap opens the full cut with sound
  (function () {
    var loops = $$('.work-loop');
    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var modal = document.getElementById('work-modal');
    var full = modal ? modal.querySelector('video') : null;
    var open = false;
    if ('IntersectionObserver' in window && !still) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          var v = e.target;
          if (e.isIntersecting && !open) { v.preload = 'auto'; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
          else v.pause();
        });
      }, { rootMargin: '120px 0px', threshold: 0.25 });
      loops.forEach(function (v) { io.observe(v); });
    }
    if (!modal || !full || typeof modal.showModal !== 'function') return;
    var opener = null;
    function close() { if (modal.open) modal.close(); }
    $$('.work-play').forEach(function (b) {
      b.addEventListener('click', function () {
        opener = b; open = true;
        loops.forEach(function (v) { v.pause(); });
        full.src = b.dataset.full;
        modal.showModal();
        if (lenis) lenis.stop();
        var p = full.play(); if (p && p.catch) p.catch(function () {});
      });
    });
    /* خدمات: «نمونه‌ش رو ببین» همان نمونه‌کار را باز می‌کند */
    $$('.svc-see[data-open]').forEach(function (s) {
      var target = $('.work-play[data-full$="/' + s.dataset.open + '.mp4"]');
      if (!target) { s.hidden = true; return; }
      s.addEventListener('click', function () { target.click(); opener = s; });
    });
    modal.querySelector('.work-close').addEventListener('click', close);
    modal.addEventListener('click', function (ev) { if (ev.target === modal) close(); });
    modal.addEventListener('close', function () {
      full.pause(); full.removeAttribute('src'); full.load();
      open = false;
      if (lenis) lenis.start();
      if (opener) opener.focus({ preventScroll: true });
    });
  })();


  // Mobile: each syllabus chapter folds to its title + output bar; tap the title to open
  (function () {
    var mq = window.matchMedia('(max-width: 860px)');
    var chapters = $$('.chapter');
    if (!chapters.length) return;
    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function setOpen(ch, open, animate) {
      var body = ch.querySelector('.ch-body');
      var head = ch.querySelector('.ch-head');
      if (!body || !head) return;
      ch.classList.toggle('is-open', open);
      head.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (!animate || still || !window.gsap) {
        body.style.height = open ? '' : '0px';
        body.style.opacity = open ? '' : '0';
        ScrollTrigger.refresh();
        return;
      }
      if (open) {
        gsap.fromTo(body, { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: 0.5, ease: 'expo.out', clearProps: 'height,opacity', onComplete: function () { ScrollTrigger.refresh(); } });
      } else {
        gsap.to(body, { height: 0, opacity: 0, duration: 0.35, ease: 'power2.out', onComplete: function () { ScrollTrigger.refresh(); } });
      }
    }
    function setup() {
      var on = mq.matches;
      chapters.forEach(function (ch, i) {
        var head = ch.querySelector('.ch-head');
        var body = ch.querySelector('.ch-body');
        if (!head || !body) return;
        if (!body.id) body.id = ch.id + '-body';
        if (on) {
          ch.classList.add('ch-fold');
          head.setAttribute('role', 'button');
          head.setAttribute('tabindex', '0');
          head.setAttribute('aria-controls', body.id);
          setOpen(ch, i === 0, false);
        } else {
          ch.classList.remove('ch-fold', 'is-open');
          head.removeAttribute('role'); head.removeAttribute('tabindex');
          head.removeAttribute('aria-controls'); head.removeAttribute('aria-expanded');
          body.style.height = ''; body.style.opacity = '';
        }
      });
      ScrollTrigger.refresh();
    }
    chapters.forEach(function (ch) {
      var head = ch.querySelector('.ch-head');
      if (!head) return;
      function toggle() { if (ch.classList.contains('ch-fold')) setOpen(ch, !ch.classList.contains('is-open'), true); }
      head.addEventListener('click', toggle);
      head.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); toggle(); }
      });
    });
    // Jumping to a chapter from the overview opens it
    $$('a.ov-row').forEach(function (a) {
      a.addEventListener('click', function () {
        var ch = document.querySelector(a.getAttribute('href'));
        if (ch && ch.classList.contains('ch-fold') && !ch.classList.contains('is-open')) setOpen(ch, true, false);
      });
    });
    setup();
    if (mq.addEventListener) mq.addEventListener('change', setup);
  })();

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
