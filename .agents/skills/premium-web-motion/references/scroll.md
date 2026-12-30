# Parallax, reveals and pinned stories

## Parallax
Depth should be felt and not noticed. Participants in usability studies are mostly indifferent to strong parallax, and it can cause motion sickness.
```html
<figure data-parallax="8" style="aspect-ratio:4/5"><img src="…" alt="…"></figure>   <!-- media moves ±8% in its frame -->
<div data-drift="-50">…</div>                                                       <!-- layer travels from +50px to -50px -->
```
- 6-10 for images, 16 at most (the kit caps it, and halves it on small screens). Drift 30-80px.
- Never on text people need to read, and not on every image. Choose the ones with real depth.
- For a layered scene, move the far layer least against the page, the near one most, and keep one layer locked.

## Reveals
```html
<h2 data-split>Headline rises line by line</h2>
<figure data-reveal="mask"><img …></figure>
<ul data-reveal="group">…</ul>
```
- `data-split` for headlines only, one per section. It keeps text readable by screen readers and re-splits on resize.
- `mask` for the one or two images that matter. `group` once or twice per page, for a set that belongs together. Everything else is simply present.
- One kind of thing reveals at a time: headline or image, not both.
- First-screen media: `data-hero-media`. It settles from a slight zoom while fully visible, so load speed is unaffected. If the headline is the largest thing on the first screen, use `data-hero-text` on it (a short rise, visible from the first frame) and keep `data-split` for later headlines.

Other reveals that fit a subject better: a line drawing itself (`stroke-dashoffset`), type width or weight changing in a variable font, a number counting only if the number matters, words gaining ink as you read (short passages only).

## Pinned story: usually the signature
```html
<section class="m-story" aria-label="…">
  <div class="m-story__stage">
    <!-- the scene -->
    <div class="m-story__steps">
      <div class="m-story__step"><h3>…</h3><p>…</p></div>   <!-- 2 to 4 -->
    </div>
  </div>
</section>
```
```js
Motion.story('.m-story', (tl, stage) => {          // register before Motion.init(), or call Motion.init() again
  tl.to(stage.querySelector('.lid'), { yPercent: -80, duration: 1 }, 0);   // total timeline length maps to the scroll
});
```
- One object transforms; the text only names what changed. 15 words or fewer per step. No links inside steps.
- Vary the pacing: hold on the good moment. Constant-speed scrubbing feels mechanical.
- A story's own CSS start states (a closed lid, a dark room) must be scoped to `html.motion`, or the scene is stuck there without motion.
- Without motion the steps stack as ordinary content, so style that state as well: `@media (prefers-reduced-motion: reduce)` with the stage `height: auto`.
- For image sequences: canvas, 60-120 WebP frames, first frame as a plain `<img>`, load the rest when near.

## Smooth scrolling
Lenis is optional, for mouse users only. Use it when there are several scrubbed scenes, since a wheel mouse makes them step. Keep `lerp` at .12 or higher; lower feels like dragging. Leave it out for text-heavy pages. Call `Motion.stop()` / `Motion.start()` around modals.
