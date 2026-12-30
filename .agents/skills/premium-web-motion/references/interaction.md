# Cursor and micro interactions

## Cursor
```html
<a href="…" data-cursor="View">…</a>
<a class="m-btn" data-magnetic href="…">…</a>
```
- The companion tells people what a target does when it is not obvious: View, Drag, Play, Expand. If the target already says it, leave it off.
- Never set `cursor: none`. A replaced cursor ignores the size and contrast people set in their system, and any lag feels like a slow computer.
- The same information must be available without a pointer (visible caption or accessible name).
- `.m-btn` sets no size: keep the site's own, and make sure touch targets are at least 44px high.
- `.m-btn` draws its label with `--m-btn-ink`. Set it to the button's text colour on every filled button, or the label will not match.
- **Choose the form that fits**, with `<html data-cursor-form="…">`: `caption` (plain words beside the pointer; the quiet default), `ring` (a thin circle with the word), `disc` (solid; common on agency sites, so choose it knowingly). Or write your own under `.m-cursor__dot`.
- Magnetic pull on one to three primary buttons. The kit caps it at 10px, so the target never escapes the click.
- **Light that follows**, as a recipe: set `--x` and `--y` on the section from `pointermove`, and reveal a second, lit version of the image with `mask: radial-gradient(circle 18rem at var(--x) var(--y), #000, transparent)`. Park it on the subject by default, so touch visitors see it too.
- One pointer-reactive scene per page can be a signature: light that follows, a surface that tilts up to 6 degrees, an image revealed by position. Give it a good resting state for touch.
- Skip trailing dots, blend-mode blobs and particle trails. They are the cursor version of fade-up.

## Micro interactions
Each needs a trigger, an immediate response and a settled state.

| Control | Response | Time |
|---|---|---|
| Button hover / focus | Label roll, fill or icon shift. Pick one for the whole site | 200-420ms |
| Button press | `scale: .97` | 100-160ms |
| Text link | Underline leaves right, returns from left | 300-400ms |
| Card | One change inside the card (image scale 1.03-1.05, or reveal of detail), never lift plus shadow plus scale | 500-900ms |
| Menu open | Panel by clip, items staggered 30-50ms; closes about 30% faster | 250-450ms |
| Accordion | Height plus icon turn (`.m-acc`) | 300-400ms |
| Field | Label moves, line draws; error text appears beside the field, no shaking | 150-250ms |
| Submit | Label → progress → done, in the same button at the same width | instant start |
| Toggle, tabs, filters | Marker travels to the new position | 200-300ms |
| Copy, save, add | Icon changes and the wording confirms it: "Copied" | 200ms, hold 1.5s |

Principles:
- Ease out for arrivals, ease in-out for travel. No default `ease-in`, no bounce unless the brand is playful.
- Use CSS transitions, not keyframes, for states: they can reverse midway.
- Name the properties. `transition: all` animates things you did not intend.
- Pop-ups grow from the control that opened them, starting at `scale(.96)`, never from zero.
- Hover effects go inside `@media (hover: hover) and (pointer: fine)`, and `:focus-visible` gets an equal response.
- Announce results with `aria-live="polite"`.

## The world answers the hand
This is what separates a very good site from the best ones. In a scene, visitors try things: they brush past the curtain, they reach for the cup. If the scene is a picture, it stays a picture. If the curtain moves and the cup lifts, it becomes a place.

List everything in the scene and ask what it would do in life:

| Kind | Examples | Response |
|---|---|---|
| **Light things** | Curtain, leaves, paper, hanging cord, water | Move when the pointer passes, more when it passes faster, then settle |
| **Small loose things** | Cup, dish, pencil, fruit, tool | Pick up, carry, put down |
| **Mechanical things** | Lamp, drawer, lid, dial, switch | Work as the real one does |
| **Fixed things** | Desk, wall, window | Nothing. They make the others believable |

Three to six responsive things are enough; one of them must be the product. In 2D the same idea holds: a headline whose letters lean away, a photo that tilts by weight, cards that can be thrown and gathered, paper that lifts at the corner.

What makes it feel real:
- **Weight.** A thing trails behind the hand, leans, drops and rocks once. A cup does not float to its place.
- **Consequences.** Its shadow moves and softens as it lifts. The tea slops, the beads roll. One such second-order detail per thing is what people remember.
- **Speed matters.** A slow pass stirs, a fast one swings. A fixed animation on hover feels like a button.
- **Rules of the place.** Things cannot pass through each other, land on a stack only if they fit, and slide to the nearest free spot when dropped somewhere impossible.
- **Rest.** Everything comes to complete stillness. No idle bobbing.
- **A way back.** A quiet "Tidy the desk" button appears once something has moved.
- **One hint, once.** A small label beside one object ("Pick me up") until the first try, then never again. The cursor label covers the rest.
- **Never in the way.** Nothing needed for buying or reading depends on it. On touch, a finger on a thing carries it; anywhere else it scrolls.

For 3D scenes all of this is in `assets/touch.js`; see `3d.md`.

## Submit button that keeps its width
```js
async function submit(btn, work) {
  if (btn.hasAttribute('aria-busy') || btn.style.width) return;   // already sending, or still showing the result
  const label = btn.querySelector('.m-btn__label'), set = (t) => { label.textContent = t; label.dataset.label = t; };
  const before = label.textContent; btn.style.width = btn.offsetWidth + 'px'; btn.setAttribute('aria-busy', 'true');
  set('Sending');
  try { await work(); set('Sent'); } catch { set('Try again'); } finally { btn.removeAttribute('aria-busy'); }
  setTimeout(() => { set(before); btn.style.width = ''; }, 1800);
}
```

## Details that reward attention
Pick two or three: selection colour in the accent; header that leaves on scroll down and returns on scroll up (`data-header`); a considered 404; tabular numerals on anything that changes; a footer with one quiet surprise; the favicon or title responding to state.
