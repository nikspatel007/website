---
name: nik-patel-design
description: Design, extend or review Nik-Patel.com and its personal design system. Use for site editorial voice, original SVG icons, visual identity, tokens, typography, spacing, interface states, the kite, cinematic illustration, personal film storylines and direction, Blog, Lens, Pursuits, Contact, Markdown reading layouts, Polished / Raw diagrams and production checks for these components. Scope this to Nik Patel’s personal site and its reusable assets. Skip unrelated company sites, infrastructure and off-site prose edits.
---

# Nik Patel design

Make the work easy to read and distinctly personal. Let a concrete decision, an original drawing or a small interaction reveal the person behind it. Give every element a job.

## Start with the source

Work from the website repository root. Read `AGENTS.md`, [approved decisions](references/decisions.md) and the relevant section of `design-system/README.md`. Check `design-system/tokens.json`, the related example in `design-system/content/design.md` and its implementation before editing. Use the current code for exact values and the guide for intent. Flag discrepancies rather than silently changing an approved choice.

For a critique, show the tradeoff using the actual page or artwork. For a design decision, show a small visual comparison, recommend one option and ask one question at a time. For an implementation, use the approved direction and test the smallest complete change. Keep exploratory work in the guide unless the request includes integration.

## Choose the right work

| Task | How to proceed |
| --- | --- |
| Write or edit site copy | Follow [editorial voice](../../../design-system/README.md#editorial-voice). Find the point Nik reached while thinking aloud. Arrange the supporting details in the order the reader needs them. Write complete sentences in plain, precise English. For [sentence flow](../../../design-system/README.md#sentence-flow), try a short opening clause with its comma or weave the context into the observation. Use [Revised B](../../../design-system/README.md#connecting-sentences) for written paragraphs. Keep a decision with its reason or let two observations share a verb. Break when the focus shifts. Try a [callback](../../../design-system/README.md#callback-endings) when a detail from the opening can show what Nik values. Preserve genuine uncertainty and check claims against the source. |
| Draw, select or maintain icons | Follow [the icon workflow](references/icons.md). Search by meaning first. Distinguish reusable symbols, one-off illustrations, controls and service marks. Use named originals from the catalog. |
| Adjust type, color, spacing or component states | Use the semantic tokens, `design-system/public/style.css` and the shared component in `design-system/src/design/`. Keep guide-only layout in `public/guide.css` under the design system. Demonstrate behavior in the guide. |
| Change the identity or motion | Check `design-system/src/identity.mjs` and `design-system/public/kite-motion.js`. Retain the original signature proportions and the connection from the pen stroke to the thread. Keep the skyline still. |
| Explore story motion | Start with a question a still image leaves open. Read the motion section in the guide. Use an existing illustration or published detail. Plan what the reader sees first, what changes and what they notice at the end. Keep the experiment in the guide. |
| Shape a story | Use the [story and direction guide](references/films.md). Start with the source and the audience. Give the reader one detail that changes meaning. Keep exact words, proposed copy and unknowns distinct. |
| Direct a short film | Follow the [film workflow](references/films.md) and [approved cuts](../../../design-system/src/design/film-guide.mjs). Use the [Patang project](../../../design-system/films/README.md) for a working Remotion example. Check the export on a phone. Keep source media, portraits, private sound and release decisions separate from the design guide. |
| Place a film | Use [film previews](../../../design-system/src/design/film-preview.mjs). A · Compact keeps a collection scannable. B · Full frame gives an individual story the width of the reading column. Read the [placement rules](references/films.md#placement) and check the no-script and reduced-motion paths. |
| Explain a process or a point of view | Use [diagrams and illustrations](../../../design-system/README.md#diagrams-and-illustrations). Draw the sequence, branch or handoff when readers need to understand how something works. For a conviction, choose one concrete consequence and illustrate it. Combine the two only for distinct questions. Verify the still first, then add optional motion if timing teaches something. |
| Illustrate an abstract idea | Follow [visual metaphors](../../../design-system/README.md#visual-metaphors). Name the action first. Sketch a gesture and hide the caption. Use a story detail instead when its physical role adds meaning. Check that the action reads at phone size. Keep the kite out of unrelated stories. |
| Show progress over time | Use [time and change](../../../design-system/README.md#time-and-change). Pick the pair that supports the point. B shows the same work improving. A shows a learner using the lesson on a new problem without prompting. C shows the effect multiplying as a learner teaches others. Keep one detail recognizable across both moments. Label imagined outcomes. |
| Explain a technical system | Put the [system map before the example](../../../design-system/README.md#technical-architecture). Name the parts and label what crosses each boundary. Then show a verified input and result using the same names. Keep both visible in that order on mobile, without scripts and in Markdown. |
| Show numbers | Follow [numbers and data](../../../design-system/README.md#numbers-and-data). Use a bracket for measured groups and one red pen stroke for Nik’s own observation. Keep the mark clear of the values. Check the counts, scale and labels against the source. Identify hypothetical examples. |
| Design a reading pattern | Check `design-system/src/design/entry.mjs`, `design-system/src/writing.mjs`, `design-system/src/design/study.mjs` and the guide’s Reading and Humanity sections. Read `PERSONAL-SITE.md` before working on production templates or content. |

## Protect the character of the site

- Keep the homepage to the kite illustration, selectable name, short introduction and Blog · Lens · Pursuits · Contact in that order. Let the illustration reveal My roots on demand. Keep the signature at the illustration and the end of essays.
- Use upright Newsreader for names and headings, DM Sans for body and navigation, ink on white and a comfortable reading measure. Preserve the balanced spacing. Give every icon one kite-red dot from Nik’s handwritten i and keep resting text neutral. Give focus, press and hover a clear accent.
- Let the kite move subtly. Keep ordinary reading surfaces still. Respect reduced motion. Retain manual pause and keyboard access.
- Let Blog lead with the first sentence. For [Lens](../../../design-system/README.md#lens), choose B · Conviction for a view Nik holds or C · Reflection for a question he is still considering. Keep the detail that shaped the thought. Read the entry without its links to check it stands alone.
- Before writing [Pursuits](../../../design-system/README.md#pursuits), check Nik’s latest account for credit, terminology and what keeps him coming back. Ask only the most useful unanswered question. For a shared pursuit like Garba, use “I” for Nik’s contribution and “we” for what the group built. Let an observation reveal a value and a remembered moment show what the experience gives them. For a solo pursuit, follow the detail Nik cares about. Keep interview notes private.
- Preserve approved wording and paragraph breaks when preparing an entry. For Garba, keep the team’s role clear in short references too. Use “spin” for the movement. Check the profile, collection and Markdown together before release.
- Open and close Contact instantly. Keep the email readable, its copy state clear and its social icons individually named for screen readers.
- Use the shared reading heading. Use a square with an upward arrow for Share. Keep Share and Copy Markdown separate at the right of each entry. Share the original address. Copy the full essay or the individual entry. Preserve working links without scripts and test clipboard denial and cancelled shares.
- Keep the section title in words. Use the entries layout for Blog, Lens and Pursuits. Draw beside the individual entry when it helps a reader recognize a subject. Leave unfamiliar subjects in type. Use the smaller Blog heading token. Check a long title at phone width.
- Use `currentColor` for the main SVG. Put one `dot()` in the red `detail()` group at the focal point or on the action stroke. On service links the dot anchors the outward arrow beside the intact logo. Check the default two-color result and optional single-color versions in copied and saved files. Use `destinationLinks` for homepage navigation. At container widths up to 40rem, show just the four icons with red details. Above 40rem, show the words. Preserve link names in HTML and Markdown and reveal them on focus, press and hover. Keep comparison controls in the guide.
- For [photography](../../../design-system/README.md#photography), put the story in `note`. Use a visible detail or Nik’s own words. Offer a useful, verified `technique` underneath when available. Keep the same order in Markdown. Test all photos by scrolling with scripts off. Use `content/photography.json` for the approved gallery under Pursuits. Publish only named, metadata-free web copies. Keep other personal media private unless approved.
- Show a finished diagram first. Offer Raw in one tap above it when a real draft adds insight. Provide Compare on suitable desktops, with keyboard access. Preserve the disclosure fallback. Use consecutive Markdown images titled `Polished` and `Raw` as shown in the guide. Never fabricate raw notes, handwriting or personal claims. Identify an illustrative study as such.
- Keep guide controls and experiments out of production. The site imports approved modules from the design system. Preserve useful Markdown, canonical links and the existing discovery files. Keep private drafts, the signature master, credentials and private preview links out of the public repository.

## Follow the release path

- The production entry is `scripts/build-personal-site.mjs`. It reads the opening of `content/profile.md` and renders the signed homepage. Use `public/nik-signature.webp` for the web. Keep the master private. Leave `src/pages/personal/home.html` to the generator.
- For Blog use `content/posts/` and the publication checks in `PERSONAL-SITE.md`. For Lens and Pursuits edit one Markdown file per entry in `content/lens/` or `content/pursuits/`. Keep file names stable for links and copy actions. Use `scripts/collections.mjs` for editorial icon assignments.
- Keep the guide unsigned. Check that the built homepage, reading pages and contact panel use the same approved components as the guide. Preview content and comparison controls stay out of the public build. Do not infer permission to publish drafts from a design approval.
- Keep the existing 4.6 second homepage breeze. A cinematic study can use a wider view to establish place, follow one line between illustrations or move in to reveal a detail. At `/design/motion/`, see the three examples in “A closer look”. These are proposals. Preserve the finished diagram and one-tap Raw view outside the film.
- For a film, keep the page usable before play and after pause. Provide intentional playback, an accessible timeline, still frames and the same meaning in Markdown. Keep motion within the illustration. Avoid flashing backgrounds, automatic replay, scroll capture and animated article text. With reduced motion offer manual frames. Test Escape, hidden tabs, script-free reading and immediate Contact focus return.
- Keep rendered films, scores and their dependencies separate from the site build. For the Patang proposal, run `npm ci`, `npm test` and `npm run proof` from `design-system/films`. Keep My roots behind the picture. Release and placement need their own decision.
- For human movement, follow [The First Tug](references/films.md#direction). Establish the action wide, cut briefly to the telling detail, then return wide on the same movement to show its effect. Use the wide view alone for a still. Test it without the caption. For real performances, use supplied footage and preserve the original timing of contact and release. Label illustrations clearly. Check physical anchors through both cuts and keep private media out of Git.

## Record a decision

When Nik approves a choice, edit the relevant bullet in [approved decisions](references/decisions.md) in the same change as the implementation. State the rule, its scope and why it helps. The guide renders that file directly in HTML and Markdown. Keep it a short list of current defaults. Git records the history. Update the relevant skill instructions, guide rationale, working example and checks together. Retire superseded advice.

Keep proposals in the guide and out of approved decisions. Approval of a process leaves individual candidates open for review. If a change introduces an icon, name the placement and closest alternative. Check both the gallery and the command line with the same search phrase.

## Verify and hand off

Use the repository's Node version. Install missing dependencies with `npm ci` in each affected package. Run `npm test --prefix design-system`. Serve the built guide with `python3 -m http.server 4174 --bind 127.0.0.1 --directory design-system/dist` and inspect `/design/` when changing visible work.

Check phone and desktop widths, keyboard focus, reduced motion, the no-script path, copy feedback and meaningful failure states as applicable. Inspect the Markdown counterpart. Run `npm run test:content` and `npm run build` from the root for shared code. Check `npm run preview` at phone and desktop widths. Test Contact with Escape and without JavaScript. For a guide-only change, check that production output stays unchanged. Follow the root repository checks for a PR.

Report the design choice, where to see it, relevant checks and any open decision. Keep publication, merging and deployment separate from design review.
