#!/usr/bin/env python3
"""Check a motion-heavy page in a real browser.

  python audit.py http://localhost:8000/ --out shots/      (or a path to an .html file)

Needs: pip install playwright && playwright install chromium   (an installed Chrome or Edge is used if that browser is missing)
Prints PASS/WARN/FAIL lines and saves screenshots, including mid-scroll frames, to look at.
Also writes report.md: a text map of every screen with sizes and contrast, for agents that cannot view images.
Exit code 1 if anything FAILs. It cannot judge taste: open the screenshots."""
import argparse, os, pathlib, re, sys
try: from playwright.sync_api import sync_playwright
except ImportError: sys.exit('Playwright is missing. Run: pip install playwright && playwright install chromium')

# Text that a visitor should be able to read but cannot: invisible, or fully clipped by a reveal mask.
HIDDEN = r"""(firstScreen) => {
  const out = []; let seen = 0;
  for (const el of document.querySelectorAll('h1,h2,h3,p,li,a,button,img,figure')) {
    if (el.closest('[inert],[hidden],dialog:not([open]),[aria-hidden=true],details:not([open]),.m-story__step,template')) continue;
    if (!el.textContent.trim() && !/IMG|FIGURE/.test(el.tagName)) continue;
    const box = el.getBoundingClientRect();
    if (firstScreen && (box.top > innerHeight * .8 || box.bottom < 0)) continue;
    seen++;
    let n = el, why = '';
    while (n && n !== document.documentElement) {
      const s = getComputedStyle(n);
      if (s.display === 'none') { why = 'skip'; break }
      if (+s.opacity < .35) why = 'opacity ' + s.opacity;
      if (s.visibility === 'hidden') why = 'visibility hidden';
      if (/inset\((100%|.* 100%)/.test(s.clipPath)) why = 'clip-path ' + s.clipPath;
      if (why) break; n = n.parentElement;
    }
    // split text parked outside its overflow mask
    if (!why) for (const c of el.querySelectorAll('*')) {
      if (!c.textContent.trim() || c.closest('[aria-hidden=true]') || !/hidden|clip/.test(getComputedStyle(c.parentElement).overflowY)) continue;
      const a = c.getBoundingClientRect(), m = c.parentElement.getBoundingClientRect();
      if (a.height && m.height && (a.top >= m.bottom - 1 || a.bottom <= m.top + 1)) { why = 'text stuck outside its mask'; break }
    }
    if (why && why !== 'skip') out.push(el.tagName.toLowerCase() + ' "' + el.textContent.trim().slice(0, 40) + '" ' + why);
  }
  return seen ? [...new Set(out)] : ['no content found at all'];
}"""
# A screen in words: what fills it, what dominates, how text sits. # media  T text  B control  . empty
MAP = r"""() => {
  const W = innerWidth, H = innerHeight, cols = 48, rows = 18, vis = e => { const s = getComputedStyle(e); return s.visibility !== 'hidden' && +s.opacity > .1 };
  const texts = [], walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) { const n = walk.currentNode, e = n.parentElement; if (!n.data.trim() || !e || /SCRIPT|STYLE|TEMPLATE|NOSCRIPT/.test(e.tagName) || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    const r = document.createRange(); r.selectNodeContents(n); for (const b of r.getClientRects()) if (b.width > 1 && b.bottom > 0 && b.top < H && b.right > 0 && b.left < W) texts.push({ e, b, t: n.data.trim() }) }
  const boxes = (sel) => [...document.querySelectorAll(sel)].filter(vis).map(e => ({ e, b: e.getBoundingClientRect() })).filter(o => o.b.width > 8 && o.b.height > 8 && o.b.bottom > 0 && o.b.top < H);
  const media = boxes('img,video,canvas,svg,picture'), ctl = boxes('a,button,input,select,textarea,[role=button]'), inn = (b, x, y) => x >= b.left && x <= b.right && y >= b.top && y <= b.bottom;
  let map = '', empty = 0; for (let r = 0; r < rows; r++) { for (let c = 0; c < cols; c++) { const x = (c + .5) * W / cols, y = (r + .5) * H / rows; let k = '.';
    if (media.some(o => inn(o.b, x, y))) k = '#'; if (texts.some(o => inn(o.b, x, y))) k = 'T'; if (k !== 'T' && ctl.some(o => o.b.height < 120 && inn(o.b, x, y))) k = 'B'; if (k === '.') empty++; map += k } map += '\n' }
  const rgb = s => { const m = s.match(/[\d.]+/g); return m && /^rgb/.test(s) ? m.map(Number) : null }, lum = c => { const f = c.slice(0, 3).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2] };
  const low = [], over = [], sizes = {}; for (const o of texts) { const s = getComputedStyle(o.e), px = parseFloat(s.fontSize); sizes[Math.round(px)] = (sizes[Math.round(px)] || 0) + 1;
    const cx = (o.b.left + o.b.right) / 2, cy = (o.b.top + o.b.bottom) / 2; let bg = null, n = o.e, pic = false;
    while (n && !bg) { const q = getComputedStyle(n), c = rgb(q.backgroundColor); if (q.backgroundImage.includes('url(')) pic = true; if (c && (c.length < 4 || c[3] > .95)) bg = c; n = n.parentElement }
    if (pic || media.some(m => !m.e.contains(o.e) && m.b.width > 200 && m.b.height > 120 && inn(m.b, cx, cy))) { over.push(o.t.slice(0, 30)); continue }
    const fg = rgb(s.color); bg = bg || [255, 255, 255]; if (!fg || (fg.length > 3 && fg[3] < .5)) continue; const a = lum(fg), b = lum(bg), ratio = (Math.max(a, b) + .05) / (Math.min(a, b) + .05); if (ratio < (px >= 24 ? 3 : 4.5)) low.push(`"${o.t.slice(0, 30)}" ${ratio.toFixed(1)}:1`) }
  const big = texts.slice().sort((a, b) => parseFloat(getComputedStyle(b.e).fontSize) - parseFloat(getComputedStyle(a.e).fontSize))[0], pic = media.slice().sort((a, b) => b.b.width * b.b.height - a.b.width * a.b.height)[0];
  return { map, empty: Math.round(empty / rows / cols * 100), sizes: Object.keys(sizes).map(Number).sort((a, b) => b - a), low: [...new Set(low)], over: [...new Set(over)], big: big ? `"${big.t.slice(0, 50)}" at ${Math.round(parseFloat(getComputedStyle(big.e).fontSize))}px` : 'none', pic: pic ? `${pic.e.tagName.toLowerCase()} ${Math.round(Math.min(pic.b.right, W) - Math.max(pic.b.left, 0))}x${Math.round(Math.min(pic.b.bottom, H) - Math.max(pic.b.top, 0))}` : 'none' } }"""
OVERFLOW = "() => document.documentElement.scrollWidth - document.documentElement.clientWidth"
VITALS = """() => { window.__cls = 0; window.__lcp = 0;
  new PerformanceObserver(l => l.getEntries().forEach(e => { if (!e.hadRecentInput) __cls += e.value })).observe({type:'layout-shift', buffered:true});
  new PerformanceObserver(l => l.getEntries().forEach(e => { __lcp = e.startTime })).observe({type:'largest-contentful-paint', buffered:true}); }"""

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('url'); ap.add_argument('--out', default='shots'); ap.add_argument('--frames', type=int, default=12)
    ap.add_argument('--click', help='CSS selector of a link or button that changes the view: films the transition and checks the result')
    ap.add_argument('--gl', action='store_true', help='page uses WebGL: enable software rendering')
    a = ap.parse_args(); out = pathlib.Path(a.out); out.mkdir(parents=True, exist_ok=True)
    url = a.url if '://' in a.url else pathlib.Path(a.url).resolve().as_uri()
    fails = 0; notes = ['# Page in words', '', '`#` media, `T` text, `B` control, `.` empty. One map per scroll stop.', ''
        'Look for: one clear focal point per screen, space around it, different shapes from screen to screen, no screen that is all `.` or all `T`.', '']; low = set(); over = set()
    def say(level, msg):
        nonlocal fails; fails += level == 'FAIL'; print(f'{level:4}  {msg}')
    def report(name, items):
        say('FAIL' if items else 'PASS', f'{name}: ' + ('; '.join(items[:6]) + (f' (+{len(items)-6})' if len(items) > 6 else '') if items else 'all content visible'))
    with sync_playwright() as p:
        exe = os.environ.get('CHROME_PATH'); b = None; args = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] if a.gl else []
        for kw in ([{'executable_path': exe}] if exe else [{}, {'channel': 'chrome'}, {'channel': 'msedge'}]):
            try: b = p.chromium.launch(args=args, **kw); break
            except Exception as e: err = str(e).splitlines()[0]
        if not b: sys.exit(f'No browser could be started ({err}). Run: playwright install chromium, or set CHROME_PATH. In a sandbox, ask for permission to start a browser.')
        for label, size, mobile in (('desktop', (1440, 900), False), ('mobile', (390, 844), True)):
            ctx = b.new_context(viewport={'width': size[0], 'height': size[1]}, has_touch=mobile, is_mobile=mobile)
            pg = ctx.new_page(); errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)[:140])); pg.on('console', lambda m: errs.append(m.text[:140]) if m.type == 'error' else None)
            pg.add_init_script(f'({VITALS})()'); pg.goto(url, wait_until='load'); pg.wait_for_timeout(250)
            pg.screenshot(path=out / f'{label}-00-first-250ms.png'); pg.wait_for_timeout(1800)
            report(f'{label} first screen after 2s', pg.evaluate(HIDDEN, True))
            lcp = pg.evaluate('__lcp')  # before scrolling: later images would count otherwise
            h = pg.evaluate('document.documentElement.scrollHeight') - size[1]
            for i in range(a.frames):
                y = round(h * i / max(1, a.frames - 1)); cur = pg.evaluate('scrollY')
                for s in range(1, 9):  # travel in steps so every trigger fires, as in real scrolling
                    pg.evaluate(f"scrollTo({{top:{cur + (y - cur) * s / 8},behavior:'instant'}})"); pg.wait_for_timeout(40)
                pg.wait_for_timeout(350); pg.screenshot(path=out / f'{label}-{i+1:02}.png')
                m = pg.evaluate(MAP); low.update(m['low']); over.update(m['over'])
                notes += [f'## {label}, stop {i+1} of {a.frames} ({y}px)', '```', m['map'].rstrip(), '```', f"Empty {m['empty']}%. Largest text: {m['big']}. Largest media: {m['pic']}. Text sizes: {m['sizes']}", '']
            say('WARN' if low else 'PASS', f'{label} text contrast: ' + ('; '.join(sorted(low)[:4]) if low else 'fine on plain backgrounds'))
            if over: say('NOTE', f'{label} text over pictures, judge by eye: ' + '; '.join(sorted(over)[:5]))
            low.clear(); over.clear(); pg.wait_for_timeout(1200)
            report(f'{label} after full scroll', pg.evaluate(HIDDEN, False))
            o = pg.evaluate(OVERFLOW); say('FAIL' if o > 1 else 'PASS', f'{label} horizontal overflow: {o}px')
            cls = pg.evaluate('__cls')
            say('PASS' if cls < .1 else 'FAIL', f'{label} layout shift (CLS): {cls:.3f}')
            say('PASS' if lcp < 2500 else 'WARN', f'{label} largest paint (LCP, this machine): {lcp:.0f}ms')
            say('FAIL' if errs else 'PASS', f'{label} console: ' + ('; '.join(errs[:4]) if errs else 'no errors'))
            if not mobile:
                bad = pg.evaluate("""() => [...document.querySelectorAll('a,button,input,select,textarea')].filter(e => getComputedStyle(e).cursor === 'none').length""")
                say('FAIL' if bad else 'PASS', f'native cursor hidden on {bad} controls')
                css = pg.evaluate("""() => [...document.styleSheets].map(s => { try { return [...s.cssRules].map(r => r.cssText).join('\\n') } catch { return '' } }).join('\\n')""")
                n = len(re.findall(r'transition(?:-property)?:\s*all\b', css)); say('WARN' if n else 'PASS', f'"transition: all" used {n} times')
                n = len(re.findall(r'\binfinite\b', css)); say('WARN' if n else 'PASS', f'infinite animations: {n} (each needs a pause control if it runs over 5s)')
            if a.click and not mobile:
                el = pg.locator(a.click).first
                pg.evaluate("s => document.querySelector(s).scrollIntoView({block:'center', behavior:'instant'})", a.click); pg.wait_for_timeout(1400)
                el.click(); cdp = ctx.new_cdp_session(pg); cdp.send('Animation.enable')
                cdp.send('Animation.setPlaybackRate', {'playbackRate': .1})  # slow the transition down so that its middle can be photographed
                for i in range(3): pg.wait_for_timeout(900); pg.screenshot(path=out / f'{label}-click-{i+1}.png')
                cdp.send('Animation.setPlaybackRate', {'playbackRate': 1}); pg.wait_for_timeout(2500); pg.screenshot(path=out / f'{label}-click-4-settled.png')
                report('after click, first screen', pg.evaluate(HIDDEN, True)); o = pg.evaluate(OVERFLOW); say('FAIL' if o > 1 else 'PASS', f'after click, horizontal overflow: {o}px')
            ctx.close()
        for label, kw in (('reduced motion', {'reduced_motion': 'reduce'}), ('JavaScript off', {'java_script_enabled': False})):
            ctx = b.new_context(viewport={'width': 1440, 'height': 900}, **kw); pg = ctx.new_page(); pg.goto(url, wait_until='load'); pg.wait_for_timeout(600)
            report(label, pg.evaluate(HIDDEN, False)); pg.screenshot(path=out / f"{label.replace(' ', '-').lower()}.png", full_page=True); ctx.close()
        b.close()
    (out / 'report.md').write_text('\n'.join(notes), encoding='utf-8')
    print(f'\nScreenshots in {out}/ - look at them before calling the page done. Cannot view images? Read {out}/report.md'); sys.exit(bool(fails))
main()
