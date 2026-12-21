// Halfmoon Vapor: age check, menu, moon phases, shop filter, reveals. Nothing is sold or sent.
(function () {
  var h = document.documentElement, gate = document.querySelector('.gate');
  if (gate && h.classList.contains('gated')) { gate.hidden = false; var y = gate.querySelector('[data-gate=yes]'); y && y.focus(); }
  if (gate) gate.addEventListener('click', function (e) {
    var b = e.target.closest('[data-gate]'); if (!b) return;
    if (b.dataset.gate === 'yes') { try { localStorage.setItem('hm-21', 'yes'); } catch (x) {} h.classList.remove('gated'); gate.hidden = true; }
    else { gate.querySelector('.gate__btns').hidden = true; gate.querySelector('.gate__no').hidden = false; }
  });
  var hd = document.querySelector('.hd'), m = document.querySelector('.menu');
  if (m) m.addEventListener('click', function () { var o = hd.classList.toggle('open'); m.setAttribute('aria-expanded', String(o)); m.textContent = o ? 'Close' : 'Menu'; });
  var notes = { 'new': 'New · 0%. All the flavor, none of the nicotine.', crescent: 'Crescent · 2%. Light, for the last steps down.', half: 'Half · 3.5%. Our middle strength, for people stepping down from a higher one.', full: 'Full · 5%. Our highest strength.' };
  var moon = document.querySelector('.hero__moon'), note = document.querySelector('.phase-note');
  document.querySelectorAll('.phases button').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('.phases button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      moon.dataset.phase = b.dataset.p; if (note) note.textContent = notes[b.dataset.p];
    });
  });
  var fb = document.querySelectorAll('.filters button');
  function filt(f) { fb.forEach(function (x) { x.setAttribute('aria-pressed', String(x.dataset.f === f)); }); document.querySelectorAll('.grid [data-phase]').forEach(function (li) { li.hidden = !(f === 'all' || li.dataset.phase === f); }); }
  fb.forEach(function (b) { b.addEventListener('click', function () { filt(b.dataset.f); }); });
  if (fb.length && location.hash === '#new') filt('new');
  var els = document.querySelectorAll('[data-r]');
  if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (es) { es.forEach(function (e, i) { if (e.isIntersecting) { setTimeout(function () { e.target.classList.add('in'); }, i * 60); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' }); els.forEach(function (el) { io.observe(el); }); }
  else els.forEach(function (el) { el.classList.add('in'); });
})();
