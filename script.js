/* Solabizzz Energy — shared script */
(function () {
  'use strict';

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- Sticky header shadow ---------- */
  var header = $('header.site');
  var toTop = $('.to-top');
  function onScroll() {
    var y = window.scrollY || document.documentElement.scrollTop;
    if (header) header.classList.toggle('scrolled', y > 20);
    if (toTop) toTop.classList.toggle('show', y > 600);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

  /* ---------- Mobile menu ---------- */
  var burger = $('.burger');
  var menu = $('.menu');
  var scrim = $('.scrim');
  function closeMenu() {
    if (!menu) return;
    menu.classList.remove('open');
    burger.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
    if (scrim) scrim.classList.remove('show');
    document.body.style.overflow = '';
  }
  if (burger && menu) {
    burger.addEventListener('click', function () {
      var open = menu.classList.toggle('open');
      burger.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (scrim) scrim.classList.toggle('show', open);
      document.body.style.overflow = open ? 'hidden' : '';
    });
    if (scrim) scrim.addEventListener('click', closeMenu);
    $$('a', menu).forEach(function (a) { a.addEventListener('click', closeMenu); });
    window.addEventListener('resize', function () { if (window.innerWidth > 820) closeMenu(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
  }

  /* ---------- Scroll reveal ---------- */
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- Counters ---------- */
  var counters = $$('[data-count]');
  function runCounter(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var dur = 1800, start = null;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.floor(target * eased).toLocaleString('en-IN');
      if (p < 1) requestAnimationFrame(step); else el.textContent = target.toLocaleString('en-IN');
    }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { runCounter(en.target); co.unobserve(en.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { co.observe(c); });
  } else {
    counters.forEach(function (c) { c.textContent = c.getAttribute('data-count'); });
  }

  /* ---------- FAQ accordion ---------- */
  $$('.qa').forEach(function (qa) {
    var btn = $('button', qa);
    var ans = $('.ans', qa);
    btn.addEventListener('click', function () {
      var isOpen = qa.classList.contains('open');
      $$('.qa.open').forEach(function (o) {
        if (o !== qa) { o.classList.remove('open'); $('.ans', o).style.maxHeight = null; $('button', o).setAttribute('aria-expanded', 'false'); }
      });
      qa.classList.toggle('open', !isOpen);
      btn.setAttribute('aria-expanded', !isOpen ? 'true' : 'false');
      ans.style.maxHeight = !isOpen ? ans.scrollHeight + 'px' : null;
    });
  });

  /* ---------- Project filter ---------- */
  var fbtns = $$('.filters button');
  if (fbtns.length) {
    fbtns.forEach(function (b) {
      b.addEventListener('click', function () {
        fbtns.forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        var f = b.getAttribute('data-filter');
        $$('.proj').forEach(function (p) {
          var show = f === 'all' || p.getAttribute('data-cat') === f;
          p.classList.toggle('hide', !show);
          if (show) { p.classList.remove('pop'); void p.offsetWidth; p.classList.add('pop'); }
        });
      });
    });
  }

  /* ---------- Testimonial slider ---------- */
  var slider = $('.tslider');
  if (slider) {
    var prev = $('.tnav .prev'), next = $('.tnav .next');
    function scrollBy(dir) {
      var card = $('.tcard', slider);
      var w = card.getBoundingClientRect().width + 24;
      var atEnd = slider.scrollLeft + slider.clientWidth >= slider.scrollWidth - 8;
      if (dir > 0 && atEnd) slider.scrollTo({ left: 0, behavior: 'smooth' });
      else slider.scrollBy({ left: dir * w, behavior: 'smooth' });
    }
    if (prev) prev.addEventListener('click', function () { scrollBy(-1); });
    if (next) next.addEventListener('click', function () { scrollBy(1); });
    var timer = setInterval(function () { scrollBy(1); }, 5500);
    slider.addEventListener('mouseenter', function () { clearInterval(timer); });
    slider.addEventListener('touchstart', function () { clearInterval(timer); }, { passive: true });
  }

  /* ---------- Savings calculator ---------- */
  var bill = $('#bill'), roof = $('#roof');
  if (bill && roof) {
    var fmt = function (n) { return '₹' + Math.round(n).toLocaleString('en-IN'); };
    var rate = 7;            // ₹ per unit (approx.)
    var unitsPerKw = 105;    // units generated per kW per month (approx.)
    var costPerKw = 64300;   // installed cost per kW (approx.)
    var yearlyUnitsPerKw = 1500;
    function subsidy(kw) {
      if (kw >= 3) return 78000;
      if (kw >= 2) return 60000;
      if (kw >= 1) return 30000;
      return 0;
    }
    function model(kw) {
      if (kw < 2) return 'RADIA 1.5 P';
      if (kw < 3) return 'RADIA 2.5 P';
      if (kw < 4) return 'RADIA 3.3 P';
      if (kw < 6) return 'RADIA 5 P';
      if (kw < 8) return 'RADIA 7 P';
      return 'RADIA 10 P+';
    }
    function calc() {
      var b = +bill.value, r = +roof.value;
      $('#billOut').textContent = fmt(b);
      $('#roofOut').textContent = r.toLocaleString('en-IN') + ' sq.ft';
      var need = (b / rate) / unitsPerKw;
      var cap = r / 70;
      var kw = Math.max(1, Math.min(need, cap));
      kw = Math.round(kw * 10) / 10;
      var sub = subsidy(kw);
      var gross = kw * costPerKw;
      var net = Math.max(gross - sub, 0);
      var save = kw * yearlyUnitsPerKw * 6.5;
      $('#rModel').textContent = model(kw);
      $('#rSize').textContent = kw.toFixed(1) + ' kW';
      $('#rSub').textContent = fmt(sub);
      $('#rNet').textContent = fmt(net);
      $('#rSave').textContent = fmt(save);
      $('#rPay').textContent = (net / save).toFixed(1) + ' yrs';
    }
    bill.addEventListener('input', calc);
    roof.addEventListener('input', calc);
    calc();
  }

  /* ---------- Contact form -> WhatsApp / email ---------- */
  var form = $('#enquiryForm');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = new FormData(form);
      var text =
        'Namaste Solabizzz Energy,%0A' +
        'Name: ' + encodeURIComponent(d.get('name')) + '%0A' +
        'Phone: ' + encodeURIComponent(d.get('phone')) + '%0A' +
        'Email: ' + encodeURIComponent(d.get('email') || '-') + '%0A' +
        'Service: ' + encodeURIComponent(d.get('service')) + '%0A' +
        'City: ' + encodeURIComponent(d.get('city') || '-') + '%0A' +
        'Message: ' + encodeURIComponent(d.get('message') || '-');
      var msg = $('.form-msg', form);
      msg.style.display = 'block';
      msg.textContent = 'Thank you! Opening WhatsApp so you can send your enquiry…';
      window.open('https://wa.me/918516900022?text=' + text, '_blank', 'noopener');
      form.reset();
    });
  }

  /* ---------- Footer year ---------- */
  $$('.yr').forEach(function (y) { y.textContent = new Date().getFullYear(); });
})();


/* ===== v2 additions ===== */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* Preloader */
  var pre = $('.preloader');
  function hidePre() { if (pre) { pre.classList.add('done'); setTimeout(function () { pre.remove(); }, 800); } }
  window.addEventListener('load', function () { setTimeout(hidePre, 350); });
  setTimeout(hidePre, 3500); // safety

  /* Scroll progress bar */
  var bar = $('.progress');
  function prog() {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.width = (h > 0 ? (window.scrollY / h) * 100 : 0) + '%';
  }
  window.addEventListener('scroll', prog, { passive: true }); prog();

  /* Rotating word in hero */
  var rot = $('.rot');
  if (rot) {
    var words = rot.getAttribute('data-words').split(','), i = 0;
    setInterval(function () {
      rot.classList.add('out');
      setTimeout(function () { i = (i + 1) % words.length; rot.textContent = words[i]; rot.classList.remove('out'); }, 400);
    }, 2600);
  }

  /* Hero parallax */
  var hb = $('.hero-bg');
  if (hb && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.addEventListener('scroll', function () {
      var y = window.scrollY; if (y < 900) hb.style.marginTop = (y * 0.25) + 'px';
    }, { passive: true });
  }

  /* 3D tilt on cards (desktop pointers only) */
  if (window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
    $$('[data-tilt]').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transition = 'transform .08s';
        el.style.transform = 'perspective(900px) rotateX(' + (-y * 7) + 'deg) rotateY(' + (x * 7) + 'deg) translateY(-8px)';
      });
      el.addEventListener('mouseleave', function () {
        el.style.transition = 'transform .5s'; el.style.transform = '';
      });
    });
  }
})();
