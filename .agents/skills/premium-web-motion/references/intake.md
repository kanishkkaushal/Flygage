# Intake: find the starting point, then ask well

People rarely know how to describe a look. They are good at reacting to one. So look first, suggest always, and let every question be answered with a tap or a letter.

## Rules for every route
- **Look before asking.** Read attached files, the open project, a given URL (code and a screenshot). Never ask what can be seen.
- **Every question carries 2-4 suggestions**, best one first and marked "(Recommended)", each in plain words with its consequence. "Choose for me" is always acceptable.
- **Ask in rounds** (called a card below), at most 4 questions each. If your environment has a question or choice dialog, use it. Otherwise number the questions in chat and letter the options, so that "1a 2c" is a full answer. After asking, stop and wait: do not start building on guesses in the same turn.
- **Speak their language.** Say "colours shift from day to night as you scroll", not "scrubbed theme transition". Use technical terms only if they do.
- **Skip what they already answered**, in this chat or in their files.
- **Write the answers down** in `motion-plan.md`, so they never have to be asked twice.
- **Say the defaults out loud** in one line before building: "Going with quiet luxury, plain HTML, visuals made by me."
- **Nobody there to answer?** Take the defaults, state them at the top, build.

## Which route?

| What you see | Route |
|---|---|
| No site, no material, "make me a website" | **1. Blank start** |
| No finished site, but notes, a name, a logo, a sketch, references, a half-built page | **2. Vague idea** |
| A working site, and they want it livelier, smoother, animated | **3. Add motion** |
| A working site, and they want it to look different, keeping logo and colours | **4. New look, same brand** |

If a site exists and the request is just "make it better" or "make it premium", ask one question first: *"Keep the design and add movement, or give it a new look around your logo and colours?"* Suggest an answer from what you saw: a sound layout with no movement points to 3; a dated or template layout points to 4.

---

## Route 1. Blank start
They do not know what they want, so questions must be few and easy. **One card, 3 questions, then build.** A draft teaches them more than a fourth question.

1. **What is it for?** Suggest from any hint they gave, otherwise: *Sell a product · Show my work · Bring in clients for a service · Launch something new*. Ask them to add the name and one line about it.
2. **What should people feel?** Describe, do not label:
   - *Calm and precious: lots of space, slow light, one beautiful thing at a time* (Recommended; quiet luxury)
   - *Bold and cinematic: big type, dramatic changes, a show*
   - *Precise and technical: crisp, engineered, exact*
   - *Warm and handmade: texture, imperfect edges, human*
3. **How far should it go?** The ambition question below, with *"Choose for me, matched to your subject"* (Recommended) as the first option, since you do not know the subject yet.

Everything else takes defaults. After the draft, ask for reactions, not specifications: *"What feels right, what feels off, what is missing?"*

## Route 2. Vague idea
They have pieces and would like to be understood. **Show that you looked, then ask 4-6 questions that could only be asked of them**, in one or two cards.

1. Reflect it back in two sentences: what you think it is, for whom, and the most promising thing in their material.
2. Offer **two or three directions** built from that material, each with: a name, the motion idea in one sentence, the signature moment, and what the first screen shows. Recommend one.
3. Ask what the material leaves open. Turn each gap into a question about *their* thing:
   - Not "What is your brand personality?" but "Your notes mention the family recipe twice and the price never. Lead with the story (Recommended), the product, or the shop?"
   - Not "Any preferences for colours?" but "Your logo is a deep green. Build the page around it (Recommended), or keep it for buttons only?"
4. Then what the material cannot tell you: the feeling (as in route 1, unless obvious), ambition with a recommendation for their subject, and assets and stack where relevant (below). Optional last one: *"Is there a site you wish were yours?"*
5. Keep their words, names and sketches wherever they work. Say what you changed and why.

## Route 3. Add motion to an existing site
The design is theirs and stays. **Do the audit, propose a map, let them edit it.**

1. Screenshot every section, desktop and phone. Note the stack, animation libraries already in use, sticky or overflow traps, slow images.
2. Send a **motion map**: one row per section.

   | Section | Now | Suggestion | Why | Size |
   |---|---|---|---|---|
   | Hero | Static photo | Photo settles in; headline rises by line | First impression | S |
   | Features | Three equal cards | Pinned: one product, three states | Your signature moment | L |
   | Pricing | Table | Leave still; polish hover, toggle | People are comparing | S |

   Number the rows. Always recommend some sections stay still, and say which one is the signature.
3. Ask, on one card:
   - *"Which rows?"* *All of it (Recommended) · Only the small touches · I'll pick*, and for the last, "reply with row numbers".
   - *"How much movement?"* *Barely there · Calm (Recommended) · Lively*. Do not offer the ambition table here: a 3D place is a redesign. If one section would truly gain from a 3D object, offer it as a row in the map.
   - *"Which section matters most to your visitors?"* with your guess first.
   - Page transitions if there are several pages, or the assets question if motion would show up weak images. At most four in all.
4. Change only what motion needs. Fix spacing or hierarchy only where it breaks the effect, and list those edits. Do not restyle uninvited, and keep sizes and positions the same: compare before and after screenshots with motion off. Mention other design problems, phone bugs included, in one short list and offer to fix them.
5. Work in their stack and their animation library. Keep a copy of the original files or use a branch.

## Route 4. New look, same brand
The logo and colours are fixed; most other things are open. **Lock, unlock, direct.**

1. **Lock.** Extract the logo file and exact colour values from their code and show them: *"Keeping: this logo, #0F3D3E, #E8B04A. Correct?"* The logo includes any name set beside the mark. Never redraw, recolour or distort it. New neutrals and tints may be derived from their colours.
2. **Unlock**, on one card in the first turn, together with the lock:
   - *"What may change?"* *Everything except logo and colours (Recommended) · Look and layout, keep my wording · Only certain parts, I'll say which*
   - *"What should people feel that they do not feel now?"* the four feelings of route 1, best guess first
   - *"How far should it go?"* ambition, with a recommendation
   - Assets, if the site has images. Otherwise: *"Anything visitors or your team would miss?"*
3. **Direct**, in the second turn, now that feeling and depth are known. Show two or three first-screen directions made with their real logo, colours and content: quick stills, not descriptions, if you can. Recommend one and say what it does for their business.
4. Build the chosen one in full.
5. Carry over all content, URLs, page titles, descriptions, forms, analytics and legal pages. Tell them about anything dropped.
6. Deliver with before and after screenshots at the same scroll positions.

---

## Shared questions

### Ambition
Depends on the subject. Recommend one:

| Choice, as you would say it | What gets built |
|---|---|
| **Refined**: beautiful stills, elegant movement | All six layers in 2D |
| **Dimensional**: one real 3D object that turns and responds as you scroll (Recommended for physical products) | A 3D object in a designed setting |
| **A place**: a full 3D scene, like a real room, that the page moves through | A 3D world with baked light, `references/3d.md` |

Say the trade in one line: more depth means a heavier page and a longer build. A baked place needs roughly half an hour to an hour of computing on a small machine before the first full version, so offer a still of the scene to approve first. **Quiet luxury and 3D go together**: calm describes the pace and the space, not the technique. Default: *Dimensional* or *A place* when the subject is an object, space or craft and the user has said nothing; *Refined* for services, text and tools.

### Assets
Ask only if they already have photos, renders, video, illustrations or 3D files:
*"You already have 6 product photos. Should I: make new visuals to go with them (Recommended) · improve the ones you have · use only yours, exactly as they are?"*
- **Make new** (default, and always when they have nothing): follow `references/imagery.md`; match their palette and lighting.
- **Improve**: crop, colour, background, consistency, resolution. Show before and after. Never change what a product looks like, or alter people's faces or bodies.
- **Only theirs**: design around what they have. If something is too small or weak for its place, say so and give it a smaller one.

### Stack
In an existing project, use what is there and do not ask. Otherwise ask what they are comfortable with, and suggest:

| Situation | Suggest |
|---|---|
| Not technical, one page, or "just show me" | **One HTML file**: opens anywhere, hosts anywhere (default) |
| Several pages, blog, SEO matters | **Astro**: fast pages, page transitions built in |
| Accounts, app features, a React team | **Next.js** with React Three Fiber for 3D |
| Must be edited by non-developers | Their CMS (WordPress, Shopify, Webflow) with the kit added to the theme |

To someone not technical, ask it as: *"Do you have a developer or an existing setup I should match, or shall I choose?"*
