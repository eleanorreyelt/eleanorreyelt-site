// Small bits of interactivity: mobile menu, sliders, the full-screen image viewer,
// and pre-filling the contact form subject from a shop link.
(function () {
  // mobile menu
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('nav');
  if (toggle) toggle.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open);
  });

  // sliders
  document.querySelectorAll('.slider').forEach(function (s) {
    var track = s.querySelector('.track');
    var prev = s.querySelector('.sl-prev'), next = s.querySelector('.sl-next');
    function update() {
      prev.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
    }
    prev.addEventListener('click', function () { track.scrollBy({ left: -track.clientWidth * 0.8 }); });
    next.addEventListener('click', function () { track.scrollBy({ left: track.clientWidth * 0.8 }); });
    track.addEventListener('scroll', update);
    window.addEventListener('resize', update);
    window.addEventListener('load', update);
    update();
  });

  // lightbox
  var lb = document.querySelector('.lightbox');
  var items = Array.prototype.slice.call(document.querySelectorAll('.lb-item'));
  var media = lb.querySelector('.lb-media'), text = lb.querySelector('.lb-text');
  var current = -1, lastFocus = null;
  function show(i) {
    current = (i + items.length) % items.length;
    var it = items[current];
    var img = document.createElement('img');
    img.src = it.getAttribute('data-full');
    var inner = it.querySelector('img');
    img.alt = inner ? inner.alt : '';
    media.innerHTML = ''; media.appendChild(img);
    var tpl = it.parentElement.querySelector('template.lb-desc');
    text.innerHTML = tpl ? tpl.innerHTML : '';
    var many = items.length > 1;
    lb.querySelector('.lb-prev').hidden = !many;
    lb.querySelector('.lb-next').hidden = !many;
  }
  function open(i) { lastFocus = document.activeElement; show(i); lb.hidden = false; document.body.style.overflow = 'hidden'; lb.querySelector('.lb-close').focus(); }
  function close() { lb.hidden = true; document.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); }
  items.forEach(function (it, i) { it.addEventListener('click', function () { open(i); }); });
  lb.querySelector('.lb-close').addEventListener('click', close);
  lb.querySelector('.lb-prev').addEventListener('click', function () { show(current - 1); });
  lb.querySelector('.lb-next').addEventListener('click', function () { show(current + 1); });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(current - 1);
    if (e.key === 'ArrowRight') show(current + 1);
  });

  // contact form: ?subject=... from the shop's "Order this print" button
  var subj = document.getElementById('subject');
  var m = location.search.match(/[?&]subject=([^&]*)/);
  if (subj && m) subj.value = 'Print order: ' + decodeURIComponent(m[1].replace(/\+/g, ' '));
})();
