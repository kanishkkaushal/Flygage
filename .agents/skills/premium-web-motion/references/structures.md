# Page structures, and one idea through six layers

Using the same order of sections every time makes sites look related. Choose a structure for the content, or invent one. Do not default to hero, three features, big image, call to action.

## Six structures

| Structure | Shape | Suits |
|---|---|---|
| **One take** | A single continuous scene; copy passes in front; ordinary sections only at the end | One product, a place |
| **Walkthrough** | The object pinned while its states change; short chapters | Devices, tools, processes |
| **Gallery** | Works at very different sizes with wide gaps; almost no copy; detail views do the talking | Portfolios, fashion, art |
| **Essay** | A strong text column with pictures that break out of it; margin notes | Studios, causes, craft |
| **Index** | A large plain list is the first screen; pointing at a line shows its picture; opening it is the page transition | Agencies, archives, menus |
| **Day** | Time, distance or temperature orders the page and its colour | Hospitality, food, travel |

Vary at least three of these from the last thing you built: first screen, text position, order, density, where the signature falls, how the page ends.

## At least one transition made for this site
The kit's `cover`, `expand` and `theme` are a base. Make one that belongs to the subject. All are a scrubbed timeline on `clip-path` or `transform`:

- **Waterline**: the next section rises behind a wavy edge.
  `clip-path: polygon(...)` with 24 points along the top, y = level + sine; tween `level`, drift the phase a little.
- **Shutter**: 6-10 vertical slats open in sequence.
  Next section over the current one, masked with `repeating-linear-gradient` whose stop is a registered `@property --open` going 0% to 100%.
- **Shared edge**: a line in one section becomes the structure of the next: horizon to table edge, underline to divider, window frame to image frame. Same element, pinned, only its scale and position change.
- **Pass through**: the camera, or a scaled image, moves into a dark or light area until it fills the screen; that colour is the next background.

Check the frame at 50%. If it is not good as a still, choose another.

## Worked example: "the day goes and the lamp stays"

| Layer | From the idea |
|---|---|
| Section transition | Window light fades from dusk to night across chapters; the last section is the colour of lamplight |
| Page transition | The 3D frame itself becomes the picture at the top of the repair guide |
| Parallax | The camera leans a few centimetres, as when you shift in your chair |
| Scroll | Moving closer to the lamp as the evening goes on; then it opens into parts |
| Cursor | "Drag to dim" over the lamp, "Pick up" over the cup, a grabbing hand while carrying |
| Micro | The slider's track fills with lamp colour; its handle glows; "Turn on the lamp" becomes "Turn it off". The curtain stirs as you pass, the cup can be moved and its tea slops, the lamp rocks when touched |

Do this table for every project before coding. A row that says "standard fade" is a row to think about again, or to leave out.
