# Section and page transitions

## Section transitions
A hard edge between two bands says "next block". A transition says "and therefore". Choose by meaning:

| Kind | Says | Use for |
|---|---|---|
| **Cover** | That is finished, now this | Changing subject; arriving at the final call to action |
| **Expand** | Step inside | Moving from describing to showing |
| **Theme** | The mood changed | A turn in the story: day/night, problem/solution |
| Plain cut | Same topic continues | Most other places |

### Cover: next section slides over, current one recedes
```html
<div class="m-cover" id="care">
  <section class="m-cover__under"><div class="m-cover__inner">…</div></section>
  <section class="m-cover__over">…</section>   <!-- opaque background -->
</div>
```
- Put link targets (`id`) for the first section on the wrapper. Browsers treat a stuck sticky element as already in view, so links to it do nothing.
- No ancestor may have `overflow: hidden`; it disables sticky. Use `overflow: clip`.
- Do not put scroll reveals in the last screen of the under section.

### Expand: inset media opens to full bleed
```html
<div data-expand style="height:100svh"><img src="…" alt="…"></div>
```
Media must be full width with its subject near the centre, since the edges start hidden.

### Theme: the whole page changes colour
```css
html[data-theme="day"]   { --bg: #…; --ink: #…; }
html[data-theme="night"] { --bg: #…; --ink: #…; }
```
```html
<html data-theme="day"> … <section data-theme-to="night">
```
Sections stay transparent and take colour from `--bg` and `--ink`. Set the starting theme on `<html>`. Limit to one or two changes. When combined with a cover, put `data-theme-to` on the under section or the wrapper; the kit holds the colour until the next section has arrived. It runs under reduced motion too, because text contrast depends on it.

### Making your own
Good ones come from the subject: a shutter, a page turn, a horizon line that becomes a table edge. Three parts: what the old section does, what the new one does, what they share. Scrub with `clip-path` and `transform`, check the halfway frame, and make sure either section is still readable for most of the travel.

## Page transitions
The kit uses the browser's View Transitions, so pages stay real pages.

**Separate pages (plain HTML, Astro, Rails, WordPress).** Include the kit on both pages; same origin only. For a shared element:
```html
<!-- list -->   <a href="/work/harbour" data-vt><img src="harbour.jpg" alt="Harbour"></a>
<!-- detail --> <img data-vt-target src="harbour.jpg" alt="Harbour">
```
It works forwards and on Back. Chrome, Edge and Safari animate; browsers without full support just navigate, which is fine. To guarantee that the target exists at first paint, add `<link rel="expect" href="#hero" blocking="render">` with that id on the target.

**One document (SPA, filters, gallery to detail).**
```js
Motion.go(() => render(next), { from: clickedImage, to: () => document.querySelector('#hero'), focus: () => document.querySelector('h1') });
```
Going back to a view already seen: pass `back: true` and restore the scroll position in `focus` or `update`. Name the frame around the image, not only the image, or the empty frame stays behind as a ghost.

`from`/`to` name the shared element, `focus` moves keyboard and screen reader users to the new view. Also update the URL and `document.title`.

**A full gallery-to-detail, in order:** on click, `await` the large image's `decode()` (cap 300ms); store `scrollY`; `Motion.go` with the frame as `from`; inside it swap the view, `history.pushState`, set the title. On `popstate` run the same with `back: true`, and in `focus` restore the scroll position and return focus to the item that was opened. Try: open, Back, open another, Back twice.

- Keep it at 400-650ms in total. A visitor may see it twenty times, so it must feel faster than a normal load, not slower.
- Keep the header still. The kit does this through `[data-header]`.
- Both images need a similar crop, or the morph looks like a glitch.
- Restyle `m-leave` and `m-enter` to fit the idea. Avoid the full-screen colour wipe with a logo: it hides the content and adds waiting.
- The first-load intro is skipped after a transition (`.motion-arrived`), so visitors never watch it twice.
