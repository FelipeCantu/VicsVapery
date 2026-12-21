// Saltglass Pool & Spa: mobile menu, scroll reveals and a demo quote form (nothing is sent).
(function () {
  var header = document.querySelector('.site-header');
  var btn = document.querySelector('.menu-btn');
  if (btn) btn.addEventListener('click', function () {
    var open = header.classList.toggle('is-open');
    btn.setAttribute('aria-expanded', String(open));
    btn.textContent = open ? 'Close' : 'Menu';
  });
  var items = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e, i) { if (e.isIntersecting) { setTimeout(function () { e.target.classList.add('is-in'); }, i * 70); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else items.forEach(function (el) { el.classList.add('is-in'); });
  var form = document.querySelector('.qform');
  if (form) form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var name = form.querySelector('#q-name'), phone = form.querySelector('#q-phone'), need = form.querySelector('#q-plan');
    var missing = [name, phone, need].filter(function (f) { return !f.value; });
    missing.forEach(function (f) { f.setAttribute('aria-invalid', 'true'); });
    var status = form.querySelector('.form-status');
    if (missing.length) { status.innerHTML = '<p class="notice">Add your name, mobile and the plan you are leaning toward.</p>'; missing[0].focus(); return; }
    status.innerHTML = '<div class="form-done"><p><strong>Thanks, ' + name.value.replace(/[<>&"]/g, '') + '.</strong> On a real site the crew would text you a route day. This is a design study, so nothing was sent.</p></div>';
  });
})();
