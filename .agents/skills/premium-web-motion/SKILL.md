---
name: premium-web-motion
description: Design and build websites that look and feel expensive, from calm quiet-luxury pages to Apple-style product stories and real 3D scenes, using section and page transitions, parallax, scroll animation, cursor and micro interactions with generous white space. Use whenever someone wants a landing page, portfolio, brand, product or marketing site; wants a site to feel premium, polished, cinematic, immersive, 3D or not templated; wants animations or transitions added to an existing site; or wants an existing site redesigned around the same logo and colours. Works from a blank start too, by asking a few guided questions. Not for dashboards or internal tools beyond micro interactions.
compatibility: Works in any coding agent that reads files and runs commands. Page checks need Python 3 with Playwright. Full 3D rooms need Blender or its Python package. Everything else is plain HTML, CSS and JavaScript.
metadata:
  version: "4.0"
---

# Premium web motion

A site feels cheap when it is static, or when its only movement is a button hover and every block fading up as you scroll. It feels expensive when movement appears **directed**: one idea, carried through the page, with calm space around it. More effects do not get you there. Six layers that share one idea do.

**Default taste: quiet luxury.** Slow, spacious, one precious thing at a time. Go bold when the user asks for it. Quiet does not mean flat: a real 3D scene with a calm camera is the high end of quiet luxury.

The order matters: composition first, motion second. If the still page looks ordinary, motion will only make it look like an ordinary page with effects.

## Working in any agent

This skill assumes no particular agent, model or tool. All paths here are relative to the folder that holds this file, not to the project you are working in. **Copy** kit files from `assets/` into the project; **run** scripts by their full path; read references only at the step that names them.

Use what your environment offers, and fall back like this:

| If you cannot | Do this |
|---|---|
| Ask with a choice dialog | Ask in chat, numbered, with lettered options, so that "1a 2c" is a full answer. Then stop and wait |
| Get an answer (unattended run) | Take the defaults, state them first, build |
| View images | Run `scripts/audit.py` and read `report.md` in its output folder: a text map of every screen, sizes, contrast. Tell the user which screenshots deserve a human look |
| Open a browser or install packages | Say so and ask for permission if your sandbox allows asking. Otherwise walk the final checklist against the code, and say plainly that the page was not checked in a browser |
| Run commands longer than your time limit | Start them in the background with output to a log file, and poll the log. Baking a room is the only long one |
| Reach a CDN | Install the libraries from npm and bundle them |

**Keep a `motion-plan.md` in the project** with the user's answers, the idea, the score and the six layers. Reread it before each step. It carries the design across long sessions, new chats and different agents.

`python` means whichever command starts Python 3 on this machine (`python3`, `python` or `py`).

## What ships with this skill

| File | Use |
|---|---|
| `assets/motion-head.js` | Copy into the project. Blocking script in `<head>`. |
| `assets/motion.css` | Copy. Motion tokens and behaviour; no look of its own. |
| `assets/motion.js` | Copy. Drives everything from `data-` attributes. |
| `assets/scene.js` | Copy when using 3D. Camera path on scroll, picking, labels, baked light, fallbacks. |
| `assets/touch.js` | Copy with `scene.js` for full scenes. Things to pick up and put down, a curtain and plants that react to the pointer. |
| `assets/room-example.py` | A complete Blender room to copy materials and helpers from. |
| `scripts/bake.py` | Bakes a Blender scene into textures the browser can mix live. |
| `scripts/audit.py` | Run on the finished page: hidden content, overflow, contrast, layout shift, reduced motion, screenshots, and a text map of each screen. |
| `references/intake.md` | Read in step 0, always. |
| `references/visual-design.md` | Colour, type and the habits that make a page look generated. Read in step 1, always. |
| `references/space-and-hierarchy.md` | Read in step 1, always. |
| `references/imagery.md` | Read in step 1 unless the user supplies every image. |
| `references/structures.md` | Page structures, custom transitions, a worked example. Read in step 2. |
| `references/3d.md` | Read in step 2 for any 3D, object or place. |
| `references/transitions.md` | Section and page transitions. Read in step 3. |
| `references/scroll.md` | Parallax, reveals, pinned stories. Read in step 3. |
| `references/interaction.md` | Cursor and micro interactions. Read in step 4. |
| `references/setup.md` | Install, React/Next/Vue, no-library version, troubleshooting. Read before wiring up. |

Use the kit rather than rewriting it: it already handles late fonts, sections taller than the screen, keyboard focus under sticky layers, touch, blocked CDNs and reduced motion. Extend it freely.

## Step 0. Find the starting point

Read `references/intake.md`. Look at whatever exists, decide which of four people you are helping, and ask that person's questions, always with suggestions:

1. **Blank start**: knows nothing yet. Three easy questions, then a first draft.
2. **Vague idea**: has some material. Reflect it back, offer directions built from it, ask what only they can answer.
3. **Add motion**: has a site they like. Audit it, propose a section-by-section map, change nothing else.
4. **New look, same brand**: has a site they do not like. Lock logo and colours, ask what may change, guide them to a direction.

This also settles ambition (refined, dimensional, a place), who makes the visuals, and the stack.

Routes 3 and 4 use the steps below on what already exists: route 3 starts at step 2; route 4 starts at step 1 with the brand locked.

**Scale to the site.** Everything below is written for a site that wants to impress. For a small, plain or purely practical page (a clinic, a price list, a contact page) use one idea, one signature moment and a complete micro-interaction layer, and leave out the layers that have nothing to act on. In route 3 only the rows the user accepted count. Say which layers you skipped and why.

## Step 1. Compose the still page

Read `references/visual-design.md` and `references/space-and-hierarchy.md`. If the project has its own design system or brand rules, those win. Build the full page with real copy and imagery and no motion, then screenshot it (or run the audit and read its text map). Continue only when it holds up as a still.

## Step 2. Write the motion concept

Before any animation code, write this into `motion-plan.md` (and show the user if they are around):

1. **The idea**, one sentence drawn from the subject. A lamp maker: "the page goes from day to night and the lamp comes on". A bakery: "everything rises". An archive: "drawers slide". If the sentence would suit any other company, it is not an idea yet.
2. **The signature**: the single moment people will describe to someone else. Usually one pinned story or one section transition. It gets most of the effort.
3. **The tempo**, which sets the tokens in `motion.css`:

| Character | Reveal | UI | Curve | Suits |
|---|---|---|---|---|
| Crisp | 600ms | 260ms | `.16,1,.3,1` | technology, finance, tools |
| Calm | 900ms | 380ms | `.16,1,.3,1` | hospitality, interiors, wellness |
| Weighted | 1100ms | 420ms | `.77,0,.175,1` | fashion, architecture, automotive |

4. **The structure**, from `references/structures.md`, and different from the last site you made.
5. **The score**: one row per section, giving its job, its transition in, and what moves. Leave some rows still. Stillness is what makes the signature land.
6. **The six layers**: one line each on how the idea shows there, as in the worked example.

If the subject is an object or a place, consider 3D now (`references/3d.md`), since it changes the page's structure. For a baked scene, settle composition and light in quick preview stills before anything else.

## Step 3. Build the large movements

Read `references/setup.md`, `references/transitions.md` and `references/scroll.md`.

- **Section transitions**: two or three kinds per page, on purpose, at the points where the subject changes. Kit: `cover`, `expand`, `theme`; add at least one made for this site.
- **Page transitions**: every internal navigation is continuous, and the clicked thing becomes the next page's hero. On a single page, apply this to opening a detail view, gallery item or menu.
- **Parallax**: depth inside image frames, plus at most one or two drifting layers.
- **Scroll animation**: headlines reveal by masked line, important media by clip. Body text is simply there.

## Step 4. Build the small movements

Read `references/interaction.md`.

- **Cursor**: a companion that says something ("View", "Drag", "Play") over the targets that need it. The native cursor stays.
- **Micro interactions**: every control responds to hover, focus, press, and where relevant loading, success and error. This layer is felt most and noticed least, so finish it completely.
- **The world answers the hand**: objects in the scene react as real ones would. The curtain stirs, the cup can be picked up. This is the difference between a premium site and a top-tier one; for any 3D place it is required, and in 2D find the equivalent.

## Step 5. Look, then cut

```bash
python scripts/audit.py http://localhost:8000/ --out shots/ --click "a.product"    # --click also films that page transition; add --gl for 3D
```

Fix every FAIL. Then open the screenshots (or `report.md` if you cannot view images), because the script cannot see ugliness, and check the frames caught **halfway** through a transition. Finally remove the weakest single effect on the page. There always is one. All six layers stay; the number of effects inside them goes down.

## Limits, and why

These protect the experience. Break one only for a reason you can state.

- **One scroll-linked event per screen.** Two compete, and neither is seen.
- **Never the same entrance on every section.** Repetition is what makes scroll animation look like a template.
- **Reveals run once and are readable within about half a second.** People scan; usability testing shows they scroll past slow fades and resent repeats.
- **Never take over the wheel.** Pin with `position: sticky`, keep scrolling native. Pinned stretches stay under about four screens, below the first screen, with little text and no sideways travel from vertical scrolling.
- **The largest first-screen element is painted at once.** Starting it at `opacity: 0` delays Largest Contentful Paint. Move it instead of fading it (`data-hero-media`, `data-hero-text`). No preloader unless something truly has to load.
- **Animate `transform`, `opacity`, `clip-path`.** Other properties cause layout work and stutter. Blur is expensive; keep it small and static.
- **Frequent actions stay fast.** Controls under 300ms, larger panels under 500ms. The long, cinematic timings belong to things seen once.
- **Everything survives without motion.** Hidden states live under `html.motion`, which exists only when JavaScript runs and the visitor accepts motion. Reduced motion keeps colour and opacity changes and drops travel.
- **Touch gets its own version**: no cursor, half the parallax, no hover-only information, shorter pins.
- **Anything that moves by itself for over 5 seconds has a pause control.**

## Before you call it done

- [ ] All six layers present (or skipped for a stated reason), each traceable to the idea in step 2
- [ ] Defaults and stand-in images named to the user
- [ ] Every screen has one obvious focal point and room around it
- [ ] In a scene: reach for everything a visitor would reach for. Does it answer, with weight, and come to rest?
- [ ] The signature is clearly the best moment on the page
- [ ] Tab through the page: focus is visible and never hidden behind a layer
- [ ] Audit passes; desktop and mobile frames reviewed by eye, or through `report.md` with that said to the user
- [ ] Main action reachable at any moment without waiting for an animation
