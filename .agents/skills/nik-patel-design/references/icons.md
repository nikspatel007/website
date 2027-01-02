# Drawing for Nik-Patel.com

## Decide whether a mark earns a place

Start when a page needs a destination, a recognizable action or a recurring idea. Name the reader's task and the intended size. Skip a mark if it would just repeat a heading or fill space.

Run these commands from the website repository. They read the source catalog without installing packages or building the site.

```sh
node design-system/src/find-icon.mjs "camera lens"
node design-system/src/find-icon.mjs "photography"
node design-system/src/find-icon.mjs --list
```

Search for the concept, a synonym and a possible visual metaphor. Try the same terms in the guide’s Icons section. Verify an empty search, a miss and clearing the field. Check the returned family and the actual drawing in `design-system/drawings.svg`. An empty result means only that the words didn't match. Review nearby silhouettes before drawing.

| Situation | Preferred action |
| --- | --- |
| Existing meaning | Use the stable key. “Camera lens” belongs to `photography`. Keep `lens` for a perspective. |
| Existing meaning under another name | Add the missing search term to the existing tuple. Keep one file and one canonical key. |
| Detail specific to a single story | Use an inline illustration or a Polished / Raw pair. Leave the global collection alone. |
| New lasting pursuit, recurring destination or essential action | Propose the smallest useful addition at its first real placement. Text is a good fallback for unfamiliar actions. |
| An idea returns in a second distinct piece | Compare both uses. Promote a shared, recognizable idea if the same drawing clarifies both. Two mentions alone do not justify a new icon. |
| New logo | Keep a text link until approved artwork and attribution are available. Keep service marks separate from original drawings. |

Treat the second use as a review prompt. Grow with the work and avoid quotas. Follow a direct design request even when there is only one placement. Record open gaps in the change summary with the closest existing key and the concrete use. When preparing the next related change, check that history. Keep private drafts out of public examples.

## Compose the mark

1. Choose two neighbors from the same family. Identify a silhouette a reader can recognize at the smallest intended size. For a Garba spin, follow the sweep of the skirt. For an idea like a decision, follow the fork in the path.
2. Draw one dominant contour. Add a lighter detail only if it explains something. The rising line in Nik’s signature can become a trail or horizon. Use the red dot from the handwritten i exactly once. It can become a pupil, a dancer’s head or the end of a path. Adjust the contour until the dot belongs. Keep the rising stroke optional and avoid a repeated corner badge.
3. Use original paths in `design-system/src/design/drawings.mjs`. Use the existing `line`, `fine`, `ink`, `circle` and `dot` helpers. Use `detail(dot(x,y,r))` or include that same dot with a related stroke in one `detail()` group. Let `icon()` supply the round joins, caps and color. Keep open counters, clear edges and comparable visual weight. Avoid filters, extra colors, stock sets and embedded images.
4. Register one entry in the closest existing group as `key: [label, paths, aliases]`. Use a short lowercase key with hyphens, a readable label and distinct search phrases. Keep the keys stable. Look up an alias before assigning it. Add a group only when readers would browse it as a separate subject.
5. For controls, use the Controls group in `design-system/src/design/icons.mjs`. Draw a clear action using simple geometry. For a two-stroke control, use `action(base, accent, x, y)` with the dot centered on the action at `x, y`. Keep services in their own group, preserve the logo paths and licenses, and use `brand()` for the outward arrow.

| Family | Grid and strokes | Check in context |
| --- | --- | --- |
| Editorial | 48 units, 1.85 main stroke, 1.16 detail | Inspect at 28 and 48 px. Check the actual title with its type and spacing as well. |
| Controls | 24 units, 1.75 stroke | 16, 18 and 20 px inside a minimum 44 × 44 px target |
| Services | Original logo proportions | 28 px including the red arrow, accessible service name and visible feedback |

For a published entry, map the stable filename in `scripts/collections.mjs` or use a matching Pursuits key. Leave an unfamiliar subject in type. Verify the actual link and its Markdown target in the production build. For reading titles, pass an optional `mark` key such as `photography` to the heading renderer. Try the subject beside the words at phone width and in the margin on desktop. Keep the same left edge for all body text. Compare with type alone. For other components use `icon('photography')` beside visible text. Keep decorative SVGs hidden from assistive technology. Give the parent a name when there is no visible text. Use `icon('photography',{file:true})` for the labeled standalone SVG. Keep presentation markup out of Markdown.

## Navigation and color

Use `blog`, `lens`, `pursuits` and `contact` in that order for homepage navigation. At every width use the ink drawings with red on the pen stroke, pupil, trail and seal. Set each drawing to 32 px with a target of at least 44 px square. Show each name on focus, press and hover. Reuse these marks for the same links on reading pages. Keep specific story names and page titles in words. Keep each link’s name in the HTML and Markdown. Test whether a reader can identify Pursuits without a hint. The sealed letter opens Contact. Keep `mail` for the email address and `share` for sharing the entry.

Start every icon with the surrounding ink and a kite-red dot. On service links the dot anchors the separate outbound arrow. Check that the dot stays visible at the smallest intended size. Let red identify a subject, movement or action. The Share arrow takes the accent while its box stays in ink. Use the shared interaction token and the brighter red on the dark viewer. Keep each silhouette readable in one color. Verify Red detail, Follow text and a custom color in the gallery, pasted SVG and saved file. Standalone SVGs must show both colors without a stylesheet.

## Review and maintain

Render a focused comparison from the source, even before the gallery build. Pass keys from the same grid. Put the proposed key in the middle. Save the result outside the tracked source and inspect it at 100% zoom.

```sh
node design-system/src/plate.mjs --compare garba running photography > "${TMPDIR:-/tmp}/nik-icon-review.svg"
```

- For edited drawings, regenerate the GitHub sheet with `node design-system/src/plate.mjs`. Never edit generated paths or the build output by hand.
- Run `npm test --prefix design-system` and repeat the search. Verify the result in the gallery, the generated JSON and the SVG. Check the source diff for an accidental replacement of an existing key, even within a single object literal.
- Compare at actual size with the two neighbors, both with and without labels. Check for clipping, muddled details and meanings too similar to existing marks. Automated checks catch conflicting terms and identical path markup. Visual similarity still needs judgment.
- For the review, include the use, closest alternative, reason, key and an in-context visual when possible. Identify what remains unverified. Keep proposals distinct from approvals.
- At a related change, redirect new uses of redundant symbols to the preferred key. Before removing an old key, audit callers, exported URLs and Markdown links. Preserve existing URLs through a compatibility mapping or retain the original until migration is safe. Never reuse an old key for a new meaning.
- As collections get longer, split sources and review sheets by family. Retain one searchable catalog and stable download URLs. Load only the artwork used by the page.
