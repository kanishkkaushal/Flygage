/* motion.js — behaviour for the data-attributes in motion.css.
   Needs gsap + ScrollTrigger + SplitText (all free). Lenis is optional. */
(function (root) {
  const html = document.documentElement;
  const all = (s, c = document) => Array.from(c.querySelectorAll(s));
  const OUT = 'expo.out';
  const skip = (el) => {
    if (!played.has(el) && !back && !(late && el.getBoundingClientRect().top < innerHeight)) return false;
    el.classList.add('is-ready'); played.add(el); return true;
  };
  const tempo = () => {
    const raw = getComputedStyle(html).getPropertyValue('--m-reveal');
    const val = parseFloat(raw) || 600;
    return (/\dms/.test(raw) ? val : val * 1000) / 900;
  };
  const enter = (el, at) => (el.getBoundingClientRect().top + scrollY < innerHeight ? `top ${at}` : `clamp(top ${at})`);
  const played = new WeakSet();
  let late = false, back = false;
  let base = null, mm, lenis, libs, themeTriggers = [], stories = new Map();

  function init(given) {
    libs = Object.assign({ gsap: root.gsap, ScrollTrigger: root.ScrollTrigger, SplitText: root.SplitText, Lenis: root.Lenis }, libs, given);
    const { gsap, ScrollTrigger, SplitText } = libs;
    if (!gsap || !ScrollTrigger) { html.classList.remove('motion'); return; }
    if (html.dataset.motionLate !== undefined) { late = true; delete html.dataset.motionLate; }
    gsap.registerPlugin(...[ScrollTrigger, SplitText].filter(Boolean));
    if (ScrollTrigger.config) ScrollTrigger.config({ ignoreMobileResize: true });
    destroy();
    themes(ScrollTrigger);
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
    document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
  }

  function destroy() {
    if (mm) mm.revert();
    themeTriggers.forEach((t) => t.kill());
    themeTriggers = [];
    if (base) html.dataset.theme = base;
  }

  function smooth() {
    const { gsap, ScrollTrigger, Lenis } = libs;
    lenis = new Lenis({ lerp: 0.14, anchors: true, allowNestedScroll: true, stopInertiaOnNavigate: true });
    const raf = (t) => lenis && lenis.raf(t * 1000);
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    return () => { gsap.ticker.remove(raf); lenis.destroy(); lenis = null; };
  }

  function splits() {
    const { gsap, SplitText } = libs;
    all('[data-split]').forEach((el) => {
      if (!SplitText) { el.classList.add('is-ready'); return; }
      if (skip(el)) return;
      SplitText.create(el, {
        type: 'lines', mask: 'lines', linesClass: 'm-line', autoSplit: true,
        onSplit(self) {
          el.classList.add('is-ready');
          return gsap.from(self.lines, {
            yPercent: 112,
            duration: 0.85 * tempo(),
            ease: OUT,
            stagger: 0.06,
            onStart: () => played.add(el),
            scrollTrigger: { trigger: el, start: enter(el, '88%'), once: true },
          });
        },
      });
    });
  }

  function reveals() {
    const { gsap } = libs;
    all('[data-reveal="mask"]').forEach((el) => {
      if (skip(el)) return;
      gsap.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, {
        clipPath: 'inset(0% 0% 0% 0%)',
        duration: 1.0 * tempo(),
        ease: 'expo.inOut',
        onStart: () => played.add(el),
        scrollTrigger: { trigger: el, start: enter(el, '85%'), once: true },
        clearProps: 'clipPath',
      });
      el.classList.add('is-ready');
    });
    all('[data-reveal="group"]').forEach((el) => {
      if (skip(el)) return;
      gsap.fromTo(el.children, { opacity: 0, y: 14 }, {
        opacity: 1,
        y: 0,
        duration: 0.55 * tempo(),
        ease: OUT,
        stagger: 0.05,
        onStart: () => played.add(el),
        clearProps: 'opacity,transform',
        scrollTrigger: { trigger: el, start: enter(el, '88%'), once: true },
      });
      el.classList.add('is-ready');
    });
  }

  function parallax(wide) {
    const { gsap } = libs, k = wide ? 1 : 0.5;
    all('[data-parallax]').forEach((el) => {
      const a = Math.min(parseFloat(el.dataset.parallax) || 8, 16) * k, m = el.firstElementChild;
      if (m) gsap.fromTo(m, { yPercent: -a, scale: 1 + (2 * a) / 100 }, {
        yPercent: a, scale: 1 + (2 * a) / 100, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
      });
    });
    all('[data-drift]').forEach((el) => {
      const d = (parseFloat(el.dataset.drift) || 0) * k;
      gsap.fromTo(el, { y: -d }, {
        y: d, ease: 'none',
        scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
      });
    });
  }

  function covers(on, off) {
    const { gsap, ScrollTrigger } = libs;
    all('.m-cover').forEach((wrap) => {
      const under = wrap.querySelector('.m-cover__under'), over = wrap.querySelector('.m-cover__over'), inner = wrap.querySelector('.m-cover__inner');
      if (!under || !over) return;
      const fit = () => under.style.setProperty('--m-stick', Math.min(0, innerHeight - under.offsetHeight) + 'px');
      fit();
      ScrollTrigger.addEventListener('refreshInit', fit);
      if (inner) gsap.to(inner, { scale: 0.94, opacity: 0.55, ease: 'none', scrollTrigger: { trigger: over, start: 'top bottom', end: 'top top', scrub: true } });
      on(under, 'focusin', (e) => {
        const r = e.target.getBoundingClientRect();
        if (over.getBoundingClientRect().top < r.bottom) {
          const top = wrap.getBoundingClientRect().top + scrollY;
          const y = Math.min(top + (r.top - under.getBoundingClientRect().top) - innerHeight * 0.3, Math.max(top, top + under.offsetHeight - innerHeight));
          lenis ? lenis.scrollTo(y, { immediate: true }) : scrollTo({ top: y, behavior: 'instant' });
        }
      });
      let timer;
      const ro = new ResizeObserver(() => { fit(); clearTimeout(timer); timer = setTimeout(() => ScrollTrigger.refresh(), 200); });
      ro.observe(under);
      off.push(() => { ScrollTrigger.removeEventListener('refreshInit', fit); ro.disconnect(); clearTimeout(timer); });
    });
  }

  function expands() {
    const { gsap } = libs;
    all('[data-expand]').forEach((el) => {
      gsap.fromTo(el, { clipPath: 'inset(7% 10% 7% 10% round 10px)' }, {
        clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none',
        scrollTrigger: { trigger: el, start: 'top 82%', end: 'top 14%', scrub: true },
      });
    });
  }

  function themes(ScrollTrigger) {
    if (base === null) base = html.dataset.theme || '';
    const apply = () => {
      const live = themeTriggers.filter((t) => t.isActive).pop();
      const next = live ? live.trigger.dataset.themeTo : base;
      if (next) html.dataset.theme = next; else delete html.dataset.theme;
    };
    themeTriggers = all('[data-theme-to]').map((el) => {
      const under = el.closest('.m-cover__under'), over = under && under.parentElement.querySelector('.m-cover__over');
      return ScrollTrigger.create({ trigger: el, start: 'top 55%', endTrigger: over || el, end: over ? 'top 5%' : 'bottom 55%', onToggle: apply, onRefresh: apply });
    });
  }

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
    const h = document.querySelector('[data-header]');
    if (!h) return;
    let last = scrollY;
    h.classList.remove('is-away');
    on(root, 'scroll', () => {
      const y = scrollY;
      if (Math.abs(y - last) < 6) return;
      h.classList.toggle('is-away', y > last && y > innerHeight * 0.65);
      last = y;
    }, { passive: true });
  }

  function magnetic(on) {
    const { gsap } = libs;
    all('[data-magnetic]').forEach((el) => {
      const pull = parseFloat(el.dataset.magnetic) || 0.22;
      const x = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3' });
      const y = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3' });
      const cap = (v) => Math.max(-10, Math.min(10, v));
      on(el, 'pointermove', (e) => {
        const r = el.getBoundingClientRect(), gx = gsap.getProperty(el, 'x'), gy = gsap.getProperty(el, 'y');
        x(cap((e.clientX - (r.left - gx) - r.width / 2) * pull));
        y(cap((e.clientY - (r.top - gy) - r.height / 2) * pull));
      });
      on(el, 'pointerleave', () => { x(0); y(0); });
    });
  }

  function cursor(on) {
    if (!document.querySelector('[data-cursor], [data-cursor-live]')) return;
    const { gsap } = libs;
    const el = document.createElement('div'), dot = document.createElement('div');
    el.className = 'm-cursor';
    dot.className = 'm-cursor__dot';
    el.setAttribute('aria-hidden', 'true');
    el.append(dot);
    document.body.append(el);
    const x = gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3' });
    const y = gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3' });
    let live = false, moved = false;
    const check = (t, e) => {
      const hit = t && t.closest && t.closest('[data-cursor]');
      if (hit) { dot.textContent = hit.dataset.cursor; if (!live && e) { x(e.clientX, e.clientX); y(e.clientY, e.clientY); } }
      live = !!hit;
      el.classList.toggle('is-on', live);
    };
    let px = 0, py = 0;
    on(root, 'pointermove', (e) => { moved = true; px = e.clientX; py = e.clientY; check(e.target, e); x(px); y(py); }, { passive: true });
    on(root, 'scroll', () => moved && check(document.elementFromPoint(px, py)), { passive: true });
    on(html, 'pointerleave', () => { live = false; el.classList.remove('is-on'); });
    return () => el.remove();
  }

  async function go(update, { from, to, focus, back: returning = false, top = !returning } = {}) {
    const run = async () => {
      if (from) from.style.viewTransitionName = '';
      destroy();
      try { await update(); } catch (err) { init(); throw err; }
      back = returning;
      if (top) scrollTo({ top: 0, behavior: 'instant' });
      if (to && to()) to().style.viewTransitionName = 'm-shared';
      html.classList.add('motion-arrived');
      init();
      const f = focus && focus();
      if (f) { f.tabIndex = -1; f.focus({ preventScroll: true }); }
    };
    if (!document.startViewTransition || !html.classList.contains('motion')) return run();
    if (from) from.style.viewTransitionName = 'm-shared';
    const vt = document.startViewTransition(run);
    vt.ready.catch(() => {});
    vt.finished.catch(() => {});
    await vt.updateCallbackDone;
    await vt.finished.catch(() => {});
    if (to && to()) to().style.viewTransitionName = '';
  }

  root.Motion = {
    init,
    destroy,
    go,
    story: (sel, fn) => { stories.set(sel, fn); },
    stop: () => lenis && lenis.stop(),
    start: () => lenis && lenis.start(),
    refresh: () => libs && libs.ScrollTrigger && libs.ScrollTrigger.refresh(),
  };
  if (!root.gsap && document.currentScript) html.classList.remove('motion');
  if (root.gsap) document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', () => init()) : init();
})(window);
