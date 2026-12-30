# Space and hierarchy

Expensive pages spend space unevenly. Cheap ones pad everything the same.

## Decide importance first
List the page's content and rank it 1 to n. Then give it size, space and motion in that order:

| Rank | Size | Space | Motion |
|---|---|---|---|
| 1 | Largest type or full-bleed media | A whole screen to itself | The signature |
| 2-4 | Section headline, large media | Generous, asymmetric | Section transition or masked reveal |
| Rest | Body scale | Grouped tightly | None, or micro interactions |

If two things on a screen look equally important, one of them is wrong. Squint at a screenshot: one shape should win.

## Space
- Section padding: `clamp(6rem, 14vw, 13rem)`. Vary it: more before a change of subject, less within one.
- Page gutter: `clamp(1.25rem, 5vw, 5.5rem)`.
- Contrast is the point. Keep related things close (0.5-1.5rem) and unrelated things far (6rem and up). Medium gaps everywhere read as a template.
- Leave whole columns empty. On a 12-column grid, put content in 5-8 and let the rest be.
- Avoid the opposite failure: a screen of pure emptiness reads as "the page has ended". At every scroll stop something meaningful, or the edge of the next thing, is visible. Keep empty stretches below about 60% of the screen height, less on phones.

## Type
- Four sizes are usually enough: display, heading, lead, body. Make steps obvious, at least 1.5x between display and heading.
- Display: `clamp(3.4rem, 10vw, 11rem)`, line-height .95-1.05, letter-spacing about -.03em, `text-wrap: balance`. Limit it to 2-7 words.
- Body: 1.0625-1.25rem, line-height 1.5-1.65, measure 36-65 characters.
- Contrast comes from size and space before weight and colour.

## Layout
- Alternate density: full, quiet, dense, quiet. A sequence of similar bands is the strongest template signal after repeated fade-ups.
- Vary image sizes and crops. Offset one element from the grid, not all.
- One accent colour, used for action and little else.
- Imagery carries most of the perceived quality. Use the user's; otherwise make something specific to the subject (SVG, canvas, type as image, a real product drawing). Do not ship grey boxes, and tell the user which images are stand-ins.

## Usability that stays intact
- Primary action visible on the first screen and always reachable from the header.
- Navigation in the expected place with plain names.
- Text contrast 4.5:1 or better (3:1 for large), checked in every theme and against moving images.
- Targets at least 44px on touch.
