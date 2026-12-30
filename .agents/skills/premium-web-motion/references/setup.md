# Setup

## Plain HTML
```html
<html lang="en" data-theme="day">
<head>
  <script src="motion-head.js"></script>              <!-- not deferred -->
  <link rel="stylesheet" href="motion.css">
  <link rel="stylesheet" href="site.css">             <!-- yours, after the kit -->
  <script defer src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
  <script defer src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/ScrollTrigger.min.js"></script>
  <script defer src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/SplitText.min.js"></script>
  <script defer src="https://cdn.jsdelivr.net/npm/lenis@1.3.32/dist/lenis.min.js"></script>  <!-- optional -->
  <script defer src="motion.js"></script>
  <script defer src="site.js"></script>               <!-- Motion.story(...) goes here; motion.js starts at DOMContentLoaded -->
</head>
```
For a single self-contained file, paste the three kit files inline and keep the library links. All GSAP plugins are free, including for commercial use.

`motion.css` gives `body` the colours `--bg` and `--ink` unless your CSS sets them; define both if you use themes. Set `--m-accent` for focus rings.

## React, Next, Vue, Svelte
- `npm i gsap lenis`. Put `motion-head.js` in the document head as a blocking script (Next: `<Script strategy="beforeInteractive">` in the root layout; add `suppressHydrationWarning` to `<html>`).
- After mount and after every route change: `Motion.init({ gsap, ScrollTrigger, SplitText, Lenis })`. On unmount: `Motion.destroy()`. `init` cleans up after itself, so calling it twice is safe.
- SplitText changes the DOM inside its element. Give it static text, or key the element by its text so the framework replaces it whole.
- Page transitions: use the framework's own View Transition support where it exists (Astro, React's `<ViewTransition>`, SvelteKit `onNavigate`) and keep the kit's CSS for the look.
- If the project already uses Motion (Framer Motion), keep it. Apply the concept, timings and limits here with that library, and do not run two scroll engines.

## With 3D
`npm i three`, import from `scene.js` in a module and bundle it (`npx esbuild main.js --bundle --minify`), or use an import map to `https://cdn.jsdelivr.net/npm/three@0.188.0/build/three.module.js`. Give the canvas a size in CSS. In React use React Three Fiber if the project has it, otherwise call `createStage` after mount and `stage.dispose()` on unmount. `touch.js` is used the same way. Models and textures need a web server: a page opened straight from disk cannot load them, so for a single file bundle them in with `--loader:.glb=dataurl --loader:.webp=dataurl`.

## Without libraries
Scroll-driven CSS covers parallax, expand and progress. It reached every major browser in late 2026, so guard it:
```css
@media (prefers-reduced-motion: no-preference) { @supports (animation-timeline: view()) {
  .frame > img { animation: drift linear both; animation-timeline: view(); }
  @keyframes drift { from { transform: translateY(-8%) scale(1.16) } to { transform: translateY(8%) scale(1.16) } }
} }
```
Put `animation-timeline` after the `animation` shorthand, which resets it. For run-once reveals use IntersectionObserver.

## Troubleshooting
| Symptom | Cause |
|---|---|
| Sticky does nothing | An ancestor has `overflow: hidden/auto`. Use `clip` |
| Triggers fire at the wrong place | Height changed after load. Give media `aspect-ratio`; call `ScrollTrigger.refresh()` after inserting content |
| Content never appears | Element is inside a sticky footer or a closed panel, so its trigger is never crossed. Remove the reveal |
| Jitter while scrubbing | A CSS `transition` on the property being scrubbed. Remove it |
| Descenders cut off in headlines | Increase the padding on `.m-line` |
| Transformed parent breaks `position: fixed` child | Move the fixed element out to `body` |
