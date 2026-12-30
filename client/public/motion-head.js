/* motion-head.js — load as a normal (blocking) script in <head>, before CSS paints.
   1. Adds html.motion only if motion is welcome. All "hidden until animated" CSS is scoped to that class,
      so no-JS, reduced-motion and failed-CDN visitors always get the full page.
   2. Names the shared element for cross-document page transitions. */
(function () {
  var d = document.documentElement;
  if (matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    d.classList.add('motion');
    // Failsafe: if motion.js has not started in 3s (blocked CDN, script error), show everything.
    setTimeout(function () {
      if (!d.classList.contains('motion-ready') && d.classList.contains('motion')) {
        d.classList.remove('motion');
        d.dataset.motionLate = '';
      }
    }, 3000);
  }
  // Apply saved theme before first paint to prevent flash.
  try {
    var saved = localStorage.getItem('flygage-theme');
    if (saved === 'dark' || (!saved && matchMedia('(prefers-color-scheme: dark)').matches)) {
      d.classList.add('dark');
    }
  } catch (e) {}
  // Shared element: list page has <a data-vt href="/work/x"><img></a>; detail page has [data-vt-target].
  var clicked = null;
  addEventListener('click', function (e) { clicked = e.target.closest && e.target.closest('a[data-vt]'); }, true);
  function key(u) { u = new URL(u, location.href); return u.pathname + u.search; }
  function name(url) {
    if (!url) return;
    var path = key(url), hit = null, links = Array.from(document.querySelectorAll('a[data-vt]'));
    if (clicked) links.unshift(clicked);
    links.forEach(function (a) {
      if (!hit && key(a.href) === path) hit = a.querySelector('img,video,svg,[data-vt-media]') || a;
    });
    if (hit) hit.style.viewTransitionName = 'm-shared';
    return hit;
  }
  addEventListener('pageswap', function (e) {
    if (e.viewTransition && e.activation && !document.querySelector('[data-vt-target]')) {
      var el = name(e.activation.entry.url);
      e.viewTransition.finished.finally(function () { if (el) el.style.viewTransitionName = ''; });
    }
  });
  addEventListener('pagereveal', function (e) {
    if (!e.viewTransition) return;
    d.classList.add('motion-arrived');
    if (window.navigation && navigation.activation && navigation.activation.from && !document.querySelector('[data-vt-target]')) {
      var el = name(navigation.activation.from.url);
      e.viewTransition.finished.finally(function () { if (el) el.style.viewTransitionName = ''; });
    }
  });
})();
