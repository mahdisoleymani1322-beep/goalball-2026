/* ============================================================
   GoalBall 2026 v2 — جریان عادی صفحه
   ویدیوی اسکرول‌محور فقط در سکشن خودش + reveal سکشن‌ها
   الگوهای framer-motion-animator با GSAP (D6)
   ============================================================ */
(function () {
  'use strict';

  var FRAME_COUNT = 169;
  /* موبایل: فریم‌های 640×360 (frames-sm) — همان breakpoint پریلودهای head (901px) */
  var FRAME_DIR = window.matchMedia('(max-width: 900px)').matches ? 'frames-sm/' : 'frames/';
  /* موبایل: فقط فریم‌های زوج (گام ۲) — نصف ترافیک و نصف حافظه بیت‌مپ دیکدشده (D31) */
  var FRAME_STEP = FRAME_DIR === 'frames-sm/' ? 2 : 1;
  var FRAME_PATH = function (i) { return FRAME_DIR + 'frame_' + String(i + 1).padStart(4, '0') + '.webp'; };

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* F1 ممیزی: connection در Firefox/Safari تعریف نشده — هرگز مستقیم dot نکن */
  var saveData = !!(navigator.connection && navigator.connection.saveData);

  var canvas = document.getElementById('canvas');
  var ctx = canvas.getContext('2d', { alpha: false });
  var videoStage = document.querySelector('.video-stage');
  var progressBar = document.getElementById('video-progress-bar');
  var frames = new Array(FRAME_COUNT);
  var currentFrame = -1;
  var lenis = null;

  /* m9: واکنش به تغییر ترجیح حرکت — فقط وقتی فرم دست‌نخورده است (m4) */
  window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', function () {
    var dirty = Array.prototype.some.call(
      document.querySelectorAll('#consult-form input, #consult-form select'),
      function (el) { return el.value && el.value.trim() !== ''; }
    );
    if (!dirty) location.reload();
  });

  /* ---------- منوی موبایل ---------- */
  var navToggle = document.querySelector('.nav-toggle');
  var navCluster = document.getElementById('main-nav');
  navToggle.addEventListener('click', function () {
    var open = navCluster.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && navCluster.classList.contains('open')) {
      navCluster.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
      navToggle.focus();
    }
  });
  function closeNav() {
    navCluster.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  }
  /* بستن منو با کلیک بیرون — از همان helper تا aria-expanded desync نشود (ممیزی B6)؛
     بدون جابه‌جایی فوکوس (برخلاف Escape) */
  document.addEventListener('click', function (ev) {
    if (!navCluster.classList.contains('open')) return;
    var t = ev.target;
    if (t && t.closest && (t.closest('.site-header') || t.closest('.mini-header'))) return;
    closeNav();
  });

  /* ---------- هدر مینی موبایل: نمایش با اسکرول به بالا (B1/D31) ---------- */
  var miniHeader = document.getElementById('mini-header');
  var miniBtn = miniHeader.querySelector('.mini-menu-btn');
  var miniShown = false;
  var lastScrollY = window.scrollY;
  var mobileMQ = window.matchMedia('(max-width: 900px)');
  function setMini(show) {
    if (show === miniShown) return;
    /* گارد ممیزی (WCAG 2.4.3): تا وقتی فوکوس داخل نوار است پنهان نشود */
    if (!show && miniHeader.contains(document.activeElement)) return;
    miniShown = show;
    miniHeader.classList.toggle('show', show);
    if (show) {
      miniHeader.removeAttribute('inert');
      miniHeader.removeAttribute('aria-hidden');
    } else {
      miniHeader.setAttribute('inert', '');
      miniHeader.setAttribute('aria-hidden', 'true');
    }
    /* WCAG 2.4.11: هدف‌های فوکوس/انکر زیر نوار ثابت نروند */
    document.documentElement.classList.toggle('mini-shown', show);
  }
  window.addEventListener('scroll', function () {
    if (!mobileMQ.matches) { setMini(false); return; }
    var y = window.scrollY;
    var delta = y - lastScrollY;
    if (Math.abs(delta) < 8) return;
    setMini(delta < 0 && y > window.innerHeight * 0.8);
    lastScrollY = y;
  }, { passive: true });
  miniBtn.addEventListener('click', function () {
    var openTop = function () {
      navCluster.classList.add('open');
      navToggle.setAttribute('aria-expanded', 'true');
      navToggle.focus(); /* ممیزی: فوکوس به دکمه واقعی منو منتقل شود، نه دکمه‌ای که پنهان می‌شود */
      setMini(false);
    };
    if (lenis && !reduced) lenis.scrollTo(0, { duration: .9, onComplete: openTop });
    else { window.scrollTo(0, 0); openTop(); }
  });

  /* ---------- بوم: رندر با DPR و حاشیه Navy (D16) ---------- */
  var IMAGE_SCALE = 0.9;
  function sizeCanvas() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
  }
  function drawFrame(index) {
    var img = frames[index];
    if (!img) return;
    var cw = canvas.width, ch = canvas.height;
    var iw = img.naturalWidth, ih = img.naturalHeight;
    var scale = Math.max(cw / iw, ch / ih) * IMAGE_SCALE;
    var dw = iw * scale, dh = ih * scale;
    ctx.fillStyle = '#0B1026';
    ctx.fillRect(0, 0, cw, ch);
    ctx.drawImage(img, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
  }

  /* ---------- پری‌لود بی‌صدای فریم‌ها (بدون لودر تمام‌صفحه) ---------- */
  function loadFrame(i, cb) {
    var img = new Image();
    img.onload = function () { frames[i] = img; if (cb) cb(); };
    img.onerror = function () { if (cb) cb(); };
    img.src = FRAME_PATH(i);
  }
  /* F5 ممیزی: بوم alpha:false تا اولین draw سیاه است — بلافاصله Navy پر شود */
  sizeCanvas();
  ctx.fillStyle = '#0B1026';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  loadFrame(0, function () { drawFrame(0); });
  if (!reduced && !saveData) {
    /* پری‌لود انبوه فقط وقتی کاربر به سکشن ویدیو نزدیک می‌شود؛ در saveData اصلاً نه
       (فریم‌ها حین اسکراب تنبل لود می‌شوند — F3/F4 ممیزی) */
    var bulkStarted = false;
    var preloadAll = function () {
      if (bulkStarted) return;
      bulkStarted = true;
      for (var i = FRAME_STEP; i < FRAME_COUNT; i += FRAME_STEP) loadFrame(i, null);
    };
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        for (var e = 0; e < entries.length; e++) {
          if (entries[e].isIntersecting) { preloadAll(); io.disconnect(); break; }
        }
      }, { rootMargin: '200% 0%' });
      io.observe(videoStage);
    } else {
      setTimeout(preloadAll, 250);
    }
  }

  /* ---------- فرم (نمایشی — D7) ---------- */
  initForm();

  /* F4: اگر هیرو (در زوم بالا/ویوپورت کوتاه) بلندتر از صفحه شد، top منفی
     تا همه محتوایش قبل از pin قابل دیدن باشد */
  var hero = document.querySelector('.hero');
  function setHeroTop() {
    hero.style.top = Math.min(0, window.innerHeight - hero.offsetHeight) + 'px';
  }

  /* ری‌سایز پایه: بوم همیشه هم‌اندازه بماند (m2 — در هر دو حالت) */
  var resizeT;
  window.addEventListener('resize', function () {
    clearTimeout(resizeT);
    resizeT = setTimeout(function () {
      sizeCanvas();
      drawFrame(Math.max(currentFrame, reduced ? 84 : 0));
      if (!reduced) {
        setHeroTop();
        if (window.ScrollTrigger) ScrollTrigger.refresh();
      }
    }, 200);
  });

  /* ---------- کاهش حرکت: ایستا ---------- */
  if (reduced) {
    document.body.classList.add('reduced');
    loadFrame(84, function () { currentFrame = 84; sizeCanvas(); drawFrame(84); });
    if (progressBar) progressBar.style.width = '50%';
    // بستن منوی موبایل پس از انتخاب لینک (m2) — پرش انکر بومی حفظ می‌شود
    document.querySelectorAll('[data-target]').forEach(function (link) {
      link.addEventListener('click', closeNav);
    });
    return; // بدون Lenis/GSAP — سکشن‌ها در جریان عادی دیده می‌شوند
  }

  gsap.registerPlugin(ScrollTrigger);

  /* ---------- Lenis ---------- */
  lenis = new Lenis({
    duration: 1.2,
    easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
    smoothWheel: true
  });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
  gsap.ticker.lagSmoothing(0);

  /* ---------- ورود هیرو: stagger کلمه‌به‌کلمه (بدون خروج/محو — D21) ---------- */
  gsap.set('.hero-heading .w', { yPercent: 60, opacity: 0 });
  gsap.set(['.hero-tagline', '.hero-cta', '.label-row', '.hero .section-badge'], { y: 24, opacity: 0 });
  gsap.timeline({ defaults: { ease: 'power3.out' } })
    .to('.hero .section-badge', { y: 0, opacity: 1, duration: .5 }, .15)
    .to('.hero-heading .w', { yPercent: 0, opacity: 1, duration: .7, stagger: .07, ease: 'back.out(1.4)' }, '-=.2')
    .to('.hero-tagline', { y: 0, opacity: 1, duration: .6 }, '-=.35')
    .to('.hero-cta', { y: 0, opacity: 1, duration: .5 }, '-=.3')
    .to('.label-row', { y: 0, opacity: 1, duration: .5 }, '-=.25');

  /* ---------- خروج هیرو: scale/rotate هنگام پوشیده‌شدن با ویدیو (D26 — اسکلت hero-scroll-animation) ---------- */
  setHeroTop();
  var heroCta = document.querySelector('.hero-cta');
  gsap.to(hero, {
    scale: .85, rotation: 4, transformOrigin: '50% 50%', ease: 'none',
    scrollTrigger: {
      trigger: videoStage,
      start: 'top bottom',
      end: 'top top',
      scrub: true,
      onUpdate: function (self) {
        // F1/F2: وقتی ویدیو کامل هیرو را پوشاند، CTA از ترتیب Tab خارج شود؛
        // h1 و بقیه محتوا در درخت دسترس‌پذیری می‌مانند
        if (self.progress >= 1) heroCta.setAttribute('tabindex', '-1');
        else heroCta.removeAttribute('tabindex');
      }
    }
  });
  gsap.fromTo('.video-sticky',
    { scale: .92, rotation: -3, transformOrigin: '50% 50%' },
    {
      scale: 1, rotation: 0, ease: 'none',
      scrollTrigger: { trigger: videoStage, start: 'top bottom', end: 'top top', scrub: true }
    });

  /* ---------- سکشن ویدیو: فریم‌ها فقط با اسکرول کاربر (D20) ---------- */
  ScrollTrigger.create({
    trigger: videoStage,
    start: 'top top',
    end: 'bottom bottom',
    scrub: true,
    onUpdate: function (self) {
      var index = Math.min(Math.floor(self.progress * FRAME_COUNT), FRAME_COUNT - 1);
      index -= index % FRAME_STEP; /* snap به گام فریم موبایل */
      if (index !== currentFrame) {
        currentFrame = index;
        if (frames[index]) {
          requestAnimationFrame(function () { drawFrame(currentFrame); });
        } else {
          /* F4 ممیزی: در حالت لود تنبل (saveData) فریم پس از رسیدن کشیده شود */
          loadFrame(index, function () { if (index === currentFrame) drawFrame(index); });
        }
      }
      if (progressBar) progressBar.style.width = (self.progress * 100) + '%';
    }
  });

  /* ---------- reveal سکشن‌ها (الگوهای framer-motion-animator، بدون scrub) ---------- */
  document.querySelectorAll('.reveal').forEach(function (sec) {
    var kids = sec.querySelectorAll(
      '.section-badge, .section-heading, .section-body, .section-note, .story-img, ' +
      '.cat-cell, .form-intro, .form-note, .field, .field-row, .form-submit, ' +
      '.contact-grid li, .footer-word, .footer-sign, .footer-legal, ' +
      '.stat, .week, .work-cell, .acc-list .acc, .check-list, .price-tag, .price-opt, .price-note'
    );
    var vars;
    switch (sec.dataset.animation) {
      case 'slide-right': vars = { x: 80, opacity: 0, stagger: .12, duration: .9, ease: 'power3.out' }; break;
      case 'fade-up':     vars = { y: 50, opacity: 0, stagger: .12, duration: .9, ease: 'power3.out' }; break;
      case 'stagger-up':  vars = { y: 60, opacity: 0, stagger: .15, duration: .8, ease: 'power3.out' }; break;
      case 'scale-up':    vars = { scale: .9, opacity: 0, stagger: .06, duration: .9, ease: 'power2.out', transformOrigin: '50% 60%' }; break;
      case 'rotate-in':   vars = { y: 40, rotation: 2.5, opacity: 0, stagger: .1, duration: .9, ease: 'power3.out' }; break;
      default:            vars = { y: 40, opacity: 0, stagger: .1, duration: .8, ease: 'power3.out' };
    }
    vars.scrollTrigger = {
      trigger: sec,
      start: 'top 82%',
      end: 'bottom 15%',
      /* ورود + خروج دوطرفه (الگوی useInView بدون once از framer-motion-animator).
         برخلاف M2 قدیمی، reverse فقط وقتی می‌خورد که سکشن تقریباً از دید خارج شده
         (باریکه ≤18٪ پایین یا ≤15٪ بالای ویوپورت) */
      toggleActions: 'play reverse play reverse'
    };
    var tween = gsap.from(kids, vars);
    /* گارد فوکوس (ممیزی — WCAG 2.4.7): اگر فوکوس وارد سکشن reversed شد،
       بلافاصله کامل دیده شود؛ مستقل از ارتفاع ویوپورت */
    sec.addEventListener('focusin', function () {
      if (tween.reversed()) { tween.reversed(false); tween.progress(1); }
    });
  });


  /* باز/بسته شدن آکاردئون ارتفاع صفحه را عوض می‌کند → موقعیت تریگرها تازه شود */
  var accT = 0;
  document.querySelectorAll('details.acc').forEach(function (d) {
    d.addEventListener('toggle', function () {
      clearTimeout(accT);
      accT = setTimeout(function () { ScrollTrigger.refresh(); }, 120);
    });
  });

  /* ---------- شمارش عددهای کلیدی (الزام video-to-website: عدد ایستا ظاهر نشود) ---------- */
  (function () {
    var fa = function (n) { return String(n).replace('.', '٫').replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; }); };
    document.querySelectorAll('.count').forEach(function (el) {
      var to = parseFloat(el.dataset.to), dec = String(el.dataset.to).indexOf('.') > -1 ? 1 : 0, obj = { v: 0 };
      gsap.to(obj, {
        v: to, duration: 1.4, ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 85%', once: true },
        onUpdate: function () { el.textContent = fa(obj.v.toFixed(dec)); }
      });
    });
  })();

  /* ---------- پارالاکس ملایم تصویر داستان — فقط دسکتاپ و بدون کاهش حرکت (A6) ---------- */
  if (window.matchMedia('(min-width: 901px)').matches) {
    gsap.fromTo('.story-img', { yPercent: -6 }, {
      yPercent: 6, ease: 'none',
      scrollTrigger: { trigger: '.story-img', start: 'top bottom', end: 'bottom top', scrub: true }
    });
  }

  /* ---------- marquee: حرکت با اسکرول ---------- */
  gsap.to('.marquee-text', {
    xPercent: -22,
    ease: 'none',
    scrollTrigger: {
      trigger: '.marquee-band',
      start: 'top bottom',
      end: 'bottom top',
      scrub: true
    }
  });

  /* ---------- خط سفر زرد + توپ غلتان (D25) — ترسیم با درصد اسکرول ---------- */
  var zone = document.querySelector('.journey-zone');
  var journeySvg = document.querySelector('.journey');
  var journeyPath = document.querySelector('.journey-path');
  var journeyBall = document.querySelector('.journey-ball');
  var journeyLen = 0;
  var journeyProgress = 0;

  function journeyX(el, zw) {
    if (el.classList.contains('align-right')) return zw * .18; // کارت راست → خط از دالان خالی چپ
    if (el.classList.contains('align-left')) return zw * .82;
    if (el.classList.contains('section-form')) return zw * .14; // کارت وسط → خط از کنارش رد می‌شود
    if (el.classList.contains('section-categories')) return zw * .94; // وسط‌چین → دالان کناری، نه روی بج/تیتر
    if (el.classList.contains('section-wide')) return zw * .03; // سکشن‌های پهن لندینگ → لبهٔ کناری
    if (el.classList.contains('section-contact')) return zw * .06;
    return zw * .5; // marquee — عبور از روی متن outline عمدی است
  }
  function drawJourney() {
    if (!journeyLen) return;
    journeyPath.style.strokeDashoffset = journeyLen * (1 - journeyProgress);
    var pt = journeyPath.getPointAtLength(journeyLen * journeyProgress);
    journeyBall.setAttribute('transform',
      'translate(' + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1) + ') rotate(' + (journeyProgress * 720).toFixed(1) + ')');
    journeyBall.style.opacity = 1;
  }
  function buildJourney() {
    var zw = zone.clientWidth, zh = zone.clientHeight;
    if (zw < 900 || !zh) { journeyLen = 0; return; } // CSS هم زیر ۹۰۰ مخفی می‌کند
    journeySvg.setAttribute('viewBox', '0 0 ' + zw + ' ' + zh);
    var pts = [[zw * .5, 24]];
    zone.querySelectorAll(':scope > section, :scope > .marquee-band').forEach(function (el) {
      pts.push([journeyX(el, zw), el.offsetTop + el.offsetHeight / 2]);
    });
    pts.push([zw * .5, zh - 24]);
    var d = 'M ' + pts[0][0] + ' ' + pts[0][1];
    for (var i = 1; i < pts.length; i++) {
      var midY = (pts[i - 1][1] + pts[i][1]) / 2;
      d += ' C ' + pts[i - 1][0] + ' ' + midY + ' ' + pts[i][0] + ' ' + midY + ' ' + pts[i][0] + ' ' + pts[i][1];
    }
    journeyPath.setAttribute('d', d);
    journeyLen = journeyPath.getTotalLength();
    journeyPath.style.strokeDasharray = journeyLen;
    drawJourney();
  }
  buildJourney();
  ScrollTrigger.create({
    trigger: zone,
    start: 'top 60%',
    end: 'bottom bottom',
    scrub: true,
    onUpdate: function (self) { journeyProgress = self.progress; drawJourney(); }
  });
  /* F5: تغییر ارتفاع ناحیه (پیام خطا/موفقیت فرم، لود فونت) مسیر را کهنه می‌کند */
  if ('ResizeObserver' in window) {
    var journeyRaf = 0;
    new ResizeObserver(function () {
      cancelAnimationFrame(journeyRaf);
      journeyRaf = requestAnimationFrame(buildJourney);
    }).observe(zone);
  }

  /* ---------- ناوبری: اسکرول نرم + مدیریت فوکوس (M6) ---------- */
  document.querySelectorAll('[data-target]').forEach(function (link) {
    link.addEventListener('click', function (ev) {
      var id = link.dataset.target;
      var sec = document.getElementById(id);
      if (!sec) return;
      ev.preventDefault();
      closeNav();
      history.replaceState(null, '', '#' + id);
      lenis.scrollTo(sec, {
        duration: 1.4,
        onComplete: function () {
          sec.setAttribute('tabindex', '-1');
          requestAnimationFrame(function () { sec.focus({ preventScroll: true }); });
        }
      });
    });
  });
  document.querySelectorAll('.brand-mark').forEach(function (mark) {
    mark.addEventListener('click', function (ev) {
      ev.preventDefault();
      lenis.scrollTo(0, { duration: 1.2 });
    });
  });

  /* ---------- فرم مشاوره ---------- */
  function initForm() {
    var form = document.getElementById('consult-form');
    if (!form) return;
    var nameEl = document.getElementById('f-name');
    var phoneEl = document.getElementById('f-phone');
    var errName = document.getElementById('err-name');
    var errPhone = document.getElementById('err-phone');
    var success = document.getElementById('form-success');
    var submit = form.querySelector('.form-submit');

    function faDigits(s) {
      return s.replace(/[۰-۹]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d); })
              .replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); });
    }
    function setError(input, box, msg) {
      box.textContent = msg || '';
      /* ورود آرام پیام (msg-in) — retrigger با reflow؛ فقط opacity/translate (ممیزی A4) */
      box.classList.remove('msg-in');
      if (msg) { void box.offsetWidth; box.classList.add('msg-in'); }
      input.classList.toggle('invalid', !!msg);
      input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    }
    function validate() {
      var ok = true;
      if (!nameEl.value.trim()) {
        setError(nameEl, errName, 'نام را بنویس تا بدانیم با چه کسی صحبت می‌کنیم.');
        ok = false;
      } else setError(nameEl, errName, '');
      var phone = faDigits(phoneEl.value).replace(/[\s−-]/g, '');
      if (!/^09\d{9}$/.test(phone)) {
        setError(phoneEl, errPhone, 'شماره موبایل را کامل وارد کن؛ مثل ۰۹۱۲۱۲۳۴۵۶۷.');
        ok = false;
      } else setError(phoneEl, errPhone, '');
      return ok;
    }
    nameEl.addEventListener('blur', validate);
    phoneEl.addEventListener('blur', validate);

    var pending = false;
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (pending) return;
      success.textContent = '';
      success.classList.remove('msg-in');
      if (!validate()) {
        var firstInvalid = form.querySelector('.invalid');
        if (firstInvalid) firstInvalid.focus();
        return;
      }
      // m3: به جای disabled از aria-disabled + گارد — فوکوس از دکمه نمی‌پرد
      pending = true;
      submit.setAttribute('aria-disabled', 'true');
      submit.classList.add('loading');
      setTimeout(function () { // نمایشی — بدون بک‌اند (D7)
        pending = false;
        submit.removeAttribute('aria-disabled');
        submit.classList.remove('loading');
        success.textContent = 'درخواستت ثبت شد! کارشناس گُل‌بال به‌زودی برای پیشنهاد توپ مناسب زمینت تماس می‌گیرد.';
        success.classList.add('msg-in');
        form.reset();
      }, 900);
    });
  }
})();
