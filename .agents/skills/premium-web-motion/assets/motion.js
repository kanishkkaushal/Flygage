/* motion.js — behaviour for the data-attributes in motion.css.
   Needs gsap + ScrollTrigger + SplitText (all free). Lenis is optional.
   Script tags: load the libraries, then this file, all with `defer`; then it starts itself.
   Bundler: import './motion.js'; Motion.init({ gsap, ScrollTrigger, SplitText, Lenis }) */
(function (root) {
  const html = document.documentElement;
  const all = (s, c = document) => Array.from(c.querySelectorAll(s));
  const OUT = 'expo.out';
  // clamp() keeps triggers near the page end reachable, but a clamped start of 0 never fires at scroll 0,
  // so anything already on the first screen uses the plain position.
  const skip = (el) => {
    if (!played.has(el) && !back && !(late && el.getBoundingClientRect().top < innerHeight)) return false;
    el.classList.add('is-ready'); played.add(el); return true;
  };
  const tempo = () => (parseFloat(getComputedStyle(html).getPropertyValue('--m-reveal')) || 900) / 900 * (/\dms/.test(getComputedStyle(html).getPropertyValue('--m-reveal')) ? 1 : 1000);
  const enter = (el, at) => (el.getBoundingClientRect().top + scrollY < innerHeight ? `top ${at}` : `clamp(top ${at})`);
  const played = new WeakSet(); // entrances that already ran: never replay on resize or re-init
  let late = false, back = false; // late: libraries arrived after the failsafe showed the page. back: returning to a view
  let base = null, mm, lenis, libs, themeTriggers = [], stories = new Map();

  function init(given) {
    libs = Object.assign({ gsap: root.gsap, ScrollTrigger: root.ScrollTrigger, SplitText: root.SplitText, Lenis: root.Lenis }, libs, given);
    const { gsap, ScrollTrigger, SplitText } = libs;
    if (!gsap || !ScrollTrigger) { html.classList.remove('motion'); return; }
    if (html.dataset.motionLate !== undefined) { late = true; delete html.dataset.motionLate; }
    gsap.registerPlugin(...[ScrollTrigger, SplitText].filter(Boolean));
    destroy();
    themes(ScrollTrigger); // colour, not movement: runs for everyone, sections depend on it for contrast
    mm = gsap.matchMedia();
    mm.add({ ok: '(prefers-reduced-motion: no-preference)', fine: '(hover: hover) and (pointer: fine)', wide: '(min-width: 800px)', any: 'all' }, (c) => {
      const { ok, fine, wide } = c.conditions;
      html.classList.toggle('motion', ok);
      html.classList.add('motion-ready');
      if (!ok) return;
      const off = [];
      const on = (el, type, fn, o) => { el.addEventListener(type, fn, o); off.push(() => el.removeEventListener(type, fn, o)); };
      if (fine && libs.Lenis) off.push(smooth());
      covers(on, off); storySetup(); splits(); reveals(); parallax(wide); expands(); header(on);
      if (fine) { magnetic(on); off.push(cursor(on)); }
      return () => off.forEach((f) => f && f());
    });
    late = back = false;
    // Late fonts and images move everything below them.
    document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
  }

  function destroy() { if (mm) mm.revert(); themeTriggers.forEach((t) => t.kill()); themeTriggers = [];
    if (base) html.dataset.theme = base; }

  function smooth() {
    const { gsap, ScrollTrigger, Lenis } = libs;
    lenis = new Lenis({ lerp: 0.14, anchors: true, allowNestedScroll: true, stopInertiaOnNavigate: true });
    const raf = (t) => lenis && lenis.raf(t * 1000);
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(raf); gsap.ticker.lagSmoothing(0);
    return () => { gsap.ticker.remove(raf); lenis.destroy(); lenis = null; };
  }

  // Headline: lines rise out of a mask, once.
  function splits() {
    const { gsap, SplitText } = libs;
    all('[data-split]').forEach((el) => {
      if (!SplitText) { el.classList.add('is-ready'); return; }
      if (skip(el)) return;
      SplitText.create(el, {
        type: 'lines', mask: 'lines', linesClass: 'm-line', autoSplit: true,
        onSplit(self) {
          el.classList.add('is-ready');
          return gsap.from(self.lines, { yPercent: 115, duration: 0.95 * tempo(), ease: OUT, stagger: 0.08, onStart: () => played.add(el),
            scrollTrigger: { trigger: el, start: enter(el, '88%'), once: true } });
        },
      });
    });
  }

  function reveals() {
    const { gsap } = libs;
    all('[data-reveal="mask"]').forEach((el) => {
      if (skip(el)) return;
      gsap.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1 * tempo(), ease: 'expo.inOut', onStart: () => played.add(el),
        // the element is fully clipped, so its box still measures correctly
        scrollTrigger: { trigger: el, start: enter(el, '85%'), once: true }, clearProps: 'clipPath' });
      el.classList.add('is-ready');
    });
    all('[data-reveal="group"]').forEach((el) => {
      if (skip(el)) return;
      gsap.fromTo(el.children, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.6 * tempo(), ease: OUT, stagger: 0.06, onStart: () => played.add(el), clearProps: 'opacity,transform',
        scrollTrigger: { trigger: el, start: enter(el, '88%'), once: true } });
      el.classList.add('is-ready');
    });
  }

  // data-parallax="10": media travels ±10% of its frame. data-drift="-60": a layer drifts 60px against scroll.
  function parallax(wide) {
    const { gsap } = libs, k = wide ? 1 : 0.5;
    all('[data-parallax]').forEach((el) => {
      const a = Math.min(parseFloat(el.dataset.parallax) || 8, 16) * k, m = el.firstElementChild;
      if (m) gsap.fromTo(m, { yPercent: -a, scale: 1 + (2 * a) / 100 }, { yPercent: a, scale: 1 + (2 * a) / 100, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    all('[data-drift]').forEach((el) => {
      const d = (parseFloat(el.dataset.drift) || 0) * k;
      gsap.fromTo(el, { y: -d }, { y: d, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  }

  // Section transition: the next section slides over the current one, which recedes.
  function covers(on, off) {
    const { gsap, ScrollTrigger } = libs;
    all('.m-cover').forEach((wrap) => {
      const under = wrap.querySelector('.m-cover__under'), over = wrap.querySelector('.m-cover__over'), inner = wrap.querySelector('.m-cover__inner');
      if (!under || !over) return;
      // A section taller than the screen must scroll to its end before it sticks, or its bottom is unreachable.
      const fit = () => under.style.setProperty('--m-stick', Math.min(0, innerHeight - under.offsetHeight) + 'px');
      fit(); ScrollTrigger.addEventListener('refreshInit', fit);
      if (inner) gsap.to(inner, { scale: 0.93, opacity: 0.4, ease: 'none', scrollTrigger: { trigger: over, start: 'top bottom', end: 'top top', scrub: true } });
      // Browsers think a covered sticky element is on screen; bring it back when keyboard focus lands in it.
      on(under, 'focusin', (e) => {
        const r = e.target.getBoundingClientRect();
        if (over.getBoundingClientRect().top < r.bottom) {
          const top = wrap.getBoundingClientRect().top + scrollY;
          const y = Math.min(top + (r.top - under.getBoundingClientRect().top) - innerHeight * 0.3, Math.max(top, top + under.offsetHeight - innerHeight));
          lenis ? lenis.scrollTo(y, { immediate: true }) : scrollTo({ top: y, behavior: 'instant' });
        }
      });
      // Accordions and late content change the height: re-measure, or the end of the section becomes unreachable.
      let timer; const ro = new ResizeObserver(() => { fit(); clearTimeout(timer); timer = setTimeout(() => ScrollTrigger.refresh(), 200); });
      ro.observe(under);
      off.push(() => { ScrollTrigger.removeEventListener('refreshInit', fit); ro.disconnect(); clearTimeout(timer); });
    });
  }

  // Section transition: inset media opens to full bleed.
  function expands() {
    const { gsap } = libs;
    all('[data-expand]').forEach((el) => {
      gsap.fromTo(el, { clipPath: 'inset(9% 14% 9% 14% round 14px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none',
        scrollTrigger: { trigger: el, start: 'top 80%', end: 'top 10%', scrub: true } });
    });
  }

  // Section transition: page colour changes as [data-theme-to] crosses the middle of the screen.
  function themes(ScrollTrigger) {
    if (base === null) base = html.dataset.theme || '';
    const apply = () => {
      const live = themeTriggers.filter((t) => t.isActive).pop();
      const next = live ? live.trigger.dataset.themeTo : base;
      if (next) html.dataset.theme = next; else delete html.dataset.theme;
    };
    themeTriggers = all('[data-theme-to]').map((el) => {
      // Inside a cover, the under section stays visible until the next one has fully arrived.
      const under = el.closest('.m-cover__under'), over = under && under.parentElement.querySelector('.m-cover__over');
      return ScrollTrigger.create({ trigger: el, start: 'top 55%', endTrigger: over || el, end: over ? 'top 5%' : 'bottom 55%', onToggle: apply, onRefresh: apply });
    });
  }

  // Pinned story. Steps swap by class; register a scrubbed timeline with Motion.story(selector, (tl, stage) => {...}).
  function storySetup() {
    const { gsap, ScrollTrigger } = libs;
    all('.m-story').forEach((el) => {
      const stage = el.querySelector('.m-story__stage'), steps = all('.m-story__step', el);
      if (steps.length) el.style.setProperty('--steps', steps.length);
      const show = (p) => { const i = Math.min(steps.length - 1, Math.floor(p * steps.length)); steps.forEach((s, n) => s.classList.toggle('is-active', n === i)); };
      show(0);
      const st = { trigger: el, start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: (s) => show(s.progress), onRefresh: (s) => show(s.progress) };
      const build = [...stories].find(([sel]) => el.matches(sel));
      if (build) { const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: st }); build[1](tl, stage); }
      else ScrollTrigger.create(st);
    });
  }

  function header(on) {
    const h = document.querySelector('[data-header]'); if (!h) return;
    let last = scrollY; h.classList.remove('is-away');
    on(root, 'scroll', () => {
      const y = scrollY; if (Math.abs(y - last) < 6) return;
      h.classList.toggle('is-away', y > last && y > innerHeight * 0.5); last = y;
    }, { passive: true });
  }

  function magnetic(on) {
    const { gsap } = libs;
    all('[data-magnetic]').forEach((el) => {
      const pull = parseFloat(el.dataset.magnetic) || 0.25;
      const x = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3' }), y = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3' });
      const cap = (v) => Math.max(-10, Math.min(10, v));
      on(el, 'pointermove', (e) => {
        const r = el.getBoundingClientRect(), gx = gsap.getProperty(el, 'x'), gy = gsap.getProperty(el, 'y');
        x(cap((e.clientX - (r.left - gx) - r.width / 2) * pull)); y(cap((e.clientY - (r.top - gy) - r.height / 2) * pull));
      });
      on(el, 'pointerleave', () => { x(0); y(0); });
    });
  }

  // Appears only over [data-cursor="Label"]; adds information the target does not already show.
  function cursor(on) {
    if (!document.querySelector('[data-cursor], [data-cursor-live]')) return; // -live: labels set later by scene.js
    const { gsap } = libs, el = document.createElement('div'), dot = document.createElement('div');
    el.className = 'm-cursor'; dot.className = 'm-cursor__dot'; el.setAttribute('aria-hidden', 'true'); el.append(dot); document.body.append(el);
    const x = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3' }), y = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3' });
    let live = false, moved = false;
    const check = (t, e) => {
      const hit = t && t.closest && t.closest('[data-cursor]');
      if (hit) { dot.textContent = hit.dataset.cursor; if (!live && e) { x(e.clientX, e.clientX); y(e.clientY, e.clientY); } }
      live = !!hit; el.classList.toggle('is-on', live);
    };
    let px = 0, py = 0;
    on(root, 'pointermove', (e) => { moved = true; px = e.clientX; py = e.clientY; check(e.target, e); x(px); y(py); }, { passive: true });
    on(root, 'scroll', () => moved && check(document.elementFromPoint(px, py)), { passive: true });
    on(html, 'pointerleave', () => { live = false; el.classList.remove('is-on'); });
    return () => el.remove();
  }

  /* Same-document page/view change (SPA, filter, gallery → detail).
     Motion.go(() => render(), { from: clickedImg, to: () => newHeroImg, focus: () => newH1 })
     Going back to a view already seen: add back: true (entrances do not replay, scroll is left to you). */
  async function go(update, { from, to, focus, back: returning = false, top = !returning } = {}) {
    const run = async () => {
      if (from) from.style.viewTransitionName = '';
      destroy();
      try { await update(); } catch (err) { init(); throw err; } // a failed render must not leave the old view dead
      back = returning;
      if (top) scrollTo({ top: 0, behavior: 'instant' });
      if (to && to()) to().style.viewTransitionName = 'm-shared';
      html.classList.add('motion-arrived'); init();
      const f = focus && focus(); if (f) { f.tabIndex = -1; f.focus({ preventScroll: true }); }
    };
    if (!document.startViewTransition || !html.classList.contains('motion')) return run();
    if (from) from.style.viewTransitionName = 'm-shared';
    const vt = document.startViewTransition(run);
    vt.ready.catch(() => {}); vt.finished.catch(() => {}); // a newer transition may skip this one
    await vt.updateCallbackDone;
    await vt.finished.catch(() => {});
    if (to && to()) to().style.viewTransitionName = '';
  }

  root.Motion = { init, destroy, go, story: (sel, fn) => { stories.set(sel, fn); }, stop: () => lenis && lenis.stop(), start: () => lenis && lenis.start() };
  // Classic script without gsap means the library was blocked: show the page now, do not wait for the failsafe.
  if (!root.gsap && document.currentScript) html.classList.remove('motion');
  if (root.gsap) document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', () => init()) : init();
})(window);
