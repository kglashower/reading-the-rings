# Reading the Rings: design system

A sibling of the Family Tree and Something Versus Nothing systems. It shares their paper, ink, type, and theme toggle so the three sites read as one body of work.

## The idea

The tree showed what grew. The weather showed what surrounds it. This site cuts the trunk and reads the rings.

| | Family Tree | Something Versus Nothing | Reading the Rings |
| --- | --- | --- | --- |
| Governing shape | Circles in an organic tree | Horizontal bands, a horizon line | Concentric rings |
| Governing device | Solid navy outline | Solid, dashed, dotted stroke | Line weight |
| New color | Four branch colors | Oasis teal | None |

## The device: line weight

Three weights only, set as `--w-thick` (6px), `--w-med` (3px), `--w-hair` (1px). Thick means practice is thick; hairline means it is thin. They appear on the rings, the six marks, section rules, card and panel borders, and the title, where THICK THEOLOGY is set at weight 900 and THIN PRACTICE at weight 100.

## The disc

| Ring state | How it is drawn |
| --- | --- |
| Fits | Solid ink |
| Lags | Broken ink |
| Mixed | Top half solid, bottom half broken |
| Contradicts | A flame-colored scar across the ring |

Ring weights on the disc are 16, 8, and 2 units for thick, medium, and hairline. Each ring's weight, texture, and scar are set per lens in `extras.json`. No ring is drawn to scale, and the caption says so. Flame is used for scars and nowhere else.

The disc is a map of the six lens cards: choosing a ring scrolls to its card. There is no guessing step and nothing is stored about the reader.

## Color and type

Paper, ink, navy, cream, bark, soil, sand, taupe, and flame are copied from the first two sites, in light and dark. The accent for kickers and footnote marks is bark. Lato carries labels; Source Serif 4 carries text; IBM Plex Mono appears only in the ledger column of section 4.

## Inherited from Something Versus Nothing

The ten need chips keep that site's stroke device: solid for the inherited wineskin, dashed for the doctrine of the church, dotted for the mediated frontier. Each need links to its item there.

## Access

Verdicts are never shown by color alone: each has a texture and a word. Rings, quadrants, future rings, and chips are keyboard reachable, and touch targets are at least 44px. The theme key `ft-theme` is shared with the first two sites.
