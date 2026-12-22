// The site's moving parts: menus, sliders, videos, the big-picture viewer and the contact form.
(function () {
  var all = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  // ---------- menus ----------
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('nav');
  function setMenu(open) {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open);
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.classList.toggle('menu-open', open);
  }
  toggle.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
  function setSub(li, open) {
    li.classList.toggle('open', open);
    li.querySelector('.sub-toggle').setAttribute('aria-expanded', open);
  }
  var subs = all('.has-sub', nav);
  subs.forEach(function (li) {
    li.querySelector('.sub-toggle').addEventListener('click', function () { setSub(li, !li.classList.contains('open')); });
  });
  document.addEventListener('click', function (e) {
    subs.forEach(function (li) { if (!li.contains(e.target) && !nav.classList.contains('open')) setSub(li, false); });
  });

  // ---------- videos in the page: play silently while on screen ----------
  var lb = document.querySelector('.lightbox');
  var visible = [];
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function play(v) { var p = v.play(); if (p) p.catch(function () {}); }
  var watcher = !calm && 'IntersectionObserver' in window && new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      visible = visible.filter(function (v) { return v !== en.target; });
      if (en.isIntersecting) { visible.push(en.target); if (lb.hidden) play(en.target); }
      else en.target.pause();
    });
  }, { threshold: 0.25 });
  function watch(root) {
    if (watcher) all('.slide video', root).forEach(function (v) { v.muted = true; watcher.observe(v); });
  }
  watch(document);

  // ---------- sliders: they repeat forever, and snap a picture to the middle ----------
  all('.slider').forEach(function (s) {
    var track = s.querySelector('.track');
    var prev = s.querySelector('.sl-prev'), next = s.querySelector('.sl-next');
    var originals = all('.slide', track);
    originals.forEach(function (el, i) { el.dataset.index = i; });
    function fill() {
      if (originals.length < 2) return;
      while (track.scrollWidth - track.scrollLeft < track.clientWidth * 3) {
        var before = track.scrollWidth;
        var box = document.createDocumentFragment();
        originals.forEach(function (el) {
          var c = el.cloneNode(true);
          c.tabIndex = -1;
          c.setAttribute('aria-hidden', 'true');
          box.appendChild(c);
          var v = c.querySelector('video');
          if (v && watcher) { v.muted = true; watcher.observe(v); }
        });
        track.appendChild(box);
        if (track.scrollWidth <= before) break;
      }
    }
    function update() {
      fill();
      if (prev) prev.hidden = track.scrollLeft <= 2;
    }
    // Where the track must scroll to so that a slide sits in the middle.
    function target(el) { return Math.max(0, el.offsetLeft + el.offsetWidth / 2 - track.clientWidth / 2); }
    function step(dir) {
      var slides = all('.slide', track), mid = track.scrollLeft + track.clientWidth / 2, near = 0, best = Infinity;
      slides.forEach(function (el, i) {
        var d = Math.abs(el.offsetLeft + el.offsetWidth / 2 - mid);
        if (d < best) { best = d; near = i; }
      });
      var i = near + dir;
      while (slides[i] && (target(slides[i]) - track.scrollLeft) * dir <= 2) i += dir;
      track.scrollTo({ left: slides[i] ? target(slides[i]) : 0, behavior: calm ? 'auto' : 'smooth' });
    }
    if (prev) prev.addEventListener('click', function () { step(-1); });
    if (next) next.addEventListener('click', function () { step(1); });
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    window.addEventListener('load', update);
    update();
  });

  // ---------- big-picture viewer ----------
  var media = lb.querySelector('.lb-media'), text = lb.querySelector('.lb-text');
  var btnPrev = lb.querySelector('.lb-prev'), btnNext = lb.querySelector('.lb-next');
  var btnClose = lb.querySelector('.lb-close'), btnExpand = lb.querySelector('.lb-expand');
  var pageTitle = document.title, pageName = pageTitle.split(' | ')[0];
  var items = [], current = 0, lastFocus = null;

  // Each picture gets its own address: painting/beach-babe, textile/lolly, or print.html?item=... in the rows.
  // The <base> keeps the page's own files and links working while the address bar shows a picture's address.
  var home = location.href.split(/[?#]/)[0], folder = '';
  var base = document.createElement('base');
  base.href = home;
  document.head.appendChild(base);
  function idOf(it) { return (it.dataset.full || it.dataset.video).split('/').pop().replace(/\.\w+$/, ''); }
  function setAddress(id) {
    var name = encodeURIComponent(id);
    var url = !id ? home : folder ? new URL(folder + '/' + name, home).href : home + '?item=' + name;
    try { history.replaceState(null, '', url); } catch (e) {}
  }
  function show(i) {
    current = i;
    var it = items[i], el;
    if (it.dataset.video) {
      el = document.createElement('video');
      el.controls = true; el.playsInline = true; el.poster = it.dataset.poster; el.src = it.dataset.video;
    } else {
      var thumb = it.querySelector('img');
      el = document.createElement('img');
      el.alt = thumb ? thumb.alt : '';
      el.src = it.dataset.full;
    }
    media.replaceChildren(el);
    if (it.dataset.video) play(el);
    var tpl = it.querySelector('template') || (it.closest('figure') && it.closest('figure').querySelector('template'));
    text.innerHTML = tpl ? tpl.innerHTML : '';
    text.scrollTop = 0;
    lb.classList.toggle('has-text', !!tpl);
    lb.classList.toggle('is-video', !!it.dataset.video);
    btnPrev.hidden = i === 0;
    btnNext.hidden = i === items.length - 1;
    var h = text.querySelector('h2');
    document.title = (h ? h.textContent + ' | ' : '') + pageName;
    setAddress(idOf(it));
  }
  function go(dir) { if (items[current + dir]) show(current + dir); }
  function open(gallery, i) {
    lastFocus = document.activeElement;
    items = all('.lb-item:not([aria-hidden])', gallery);
    folder = gallery.dataset.path || '';
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
    visible.forEach(function (v) { v.pause(); });
    show(i);
    btnClose.focus();
  }
  function expand(on) {
    lb.classList.toggle('full', on);
    btnExpand.setAttribute('aria-label', on ? 'Exit fullscreen' : 'Open in fullscreen');
    if (on && lb.requestFullscreen) lb.requestFullscreen().catch(function () {});
    if (!on && document.fullscreenElement) document.exitFullscreen();
  }
  function close() {
    expand(false);
    lb.hidden = true;
    media.replaceChildren();
    document.body.style.overflow = '';
    document.title = pageTitle;
    setAddress('');
    visible.forEach(play);
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }
  all('.gallery').forEach(function (g) {
    var own = all('.lb-item:not([aria-hidden])', g);
    g.addEventListener('click', function (e) {
      var it = e.target.closest('.lb-item');
      if (it) open(g, it.dataset.index ? +it.dataset.index : own.indexOf(it));
    });
  });
  btnClose.addEventListener('click', close);
  btnPrev.addEventListener('click', function () { go(-1); });
  btnNext.addEventListener('click', function () { go(1); });
  btnExpand.addEventListener('click', function () { expand(!lb.classList.contains('full')); });
  document.addEventListener('fullscreenchange', function () { if (!document.fullscreenElement && !lb.hidden) expand(false); });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) {
      if (e.key === 'Escape') { setMenu(false); subs.forEach(function (li) { setSub(li, false); }); }
      return;
    }
    if (e.key === 'Escape') { if (lb.classList.contains('full')) expand(false); else close(); }
    if (e.target.tagName !== 'VIDEO') {
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === 'ArrowRight') go(1);
    }
    if (e.key === 'Tab') { // keep keyboard focus inside the viewer
      var f = all('button:not([hidden]), video', lb).filter(function (b) { return b.offsetParent; });
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  // swipe between pictures on touch screens
  var x0 = null, y0;
  media.addEventListener('touchstart', function (e) { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; y0 = e.touches[0].clientY; }, { passive: true });
  media.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1);
  }, { passive: true });

  // open straight away if the address names a picture
  var wanted = new URLSearchParams(location.search).get('item');
  if (wanted) all('.gallery').some(function (g) {
    var own = all('.lb-item:not([aria-hidden])', g);
    var i = own.findIndex(function (it) { return idOf(it) === wanted; });
    if (i >= 0) open(g, i);
    return i >= 0;
  });

  // ---------- contact form: send without leaving the page ----------
  all('.form').forEach(function (form) {
    var status = form.querySelector('.form-status'), btn = form.querySelector('.btn');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (/YOUR_FORM_ID/.test(form.action)) {
        status.textContent = 'This form isn’t connected yet. Please reach out on Instagram for now.';
        return;
      }
      btn.disabled = true;
      status.textContent = '';
      fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
        .then(function (r) {
          if (!r.ok) throw new Error('not sent');
          form.reset();
          status.textContent = 'Thanks for submitting!';
        })
        .catch(function () { status.textContent = 'Sorry, that didn’t send. Please try again.'; })
        .then(function () { btn.disabled = false; });
    });
  });
})();
