# Nik Patel · Design system

The design system for Nik-Patel.com. Start here to see which decisions are settled, try the working controls, or propose a change before building a new page.

| Area | Decision | Status |
| --- | --- | --- |
| [Component library](BUILDING.md) | Twelve families with use cases, working examples and portable sources | Release candidate · review the proposed treatments individually |
| [Component reference](#component-reference) | Reusable controls, color pairs, page templates and acceptance checks | Working HTML, Markdown and JSON |
| [Principles](#principles) | Keep the first view simple. Let the illustration carry a personal detail. | In use. Review new patterns individually. |
| [Identity](#identity) | Signature, Gujarati kite, Chicago skyline | Approved |
| [Foundations](#foundations) | Newsreader, DM Sans, ink, white, restrained red accents, balanced spacing | Approved for the homepage |
| [Homepage layout](#homepage-spacing--approved) | Center the kite, name, introduction and destinations | Approved · A |
| [Navigation](#navigation) | Four ink drawings with red details at every width | Approved · Icons |
| [Icons](#icons) | Ink and one red signature dot on each drawing, control and service link | Approved color treatment. Review new drawings individually |
| [Photography](#photography) | Story first, optional technique underneath | Field notes approved · D. Pairs and single frames in use |
| [Humanity](#humanity) | Polished first, one-tap comparison on phones | Approved |
| [Diagrams and illustrations](#diagrams-and-illustrations) | Trace a process with a diagram. Show a consequence with an illustration. | Approved · C |
| [Visual metaphors](#visual-metaphors) | Start with a gesture. Let an object carry the idea when the story gives it a second use. | Approved · A first, B second |
| [Time and change](#time-and-change) | Keep one detail recognizable while the work, the learner or the reach of a lesson changes. | Approved · B, A, C |
| [Technical architecture](#technical-architecture) | Show the system map, then follow a real example through it. | Approved |
| [Contact](#contact) | Email, copy action, LinkedIn, X and GitHub | Interaction pattern in place |
| [Reading actions](#reading-actions) | Share an entry or copy its Markdown | Separate controls and entry drawings approved |
| [Reading](#reading) | Blog, Lens and Pursuits | Navigation and Blog layout approved |
| [Lens](#lens) | Let the wording reflect how sure Nik is. | B · Conviction and C · Reflection approved |
| [Pursuits](#pursuits) | Ask what brings Nik back and who shares the experience. | Garba approved · B, personal and reflective. Review each entry separately. |
| [Link previews](#link-previews) | Match the picture to the destination | Approved |
| [Reader studies](#reader-studies) | Keep the sketch comparison and the signature ending. | Optional close-up and follow-up link in the guide only |
| [Editorial voice](#editorial-voice) | Write complete, connected thoughts in plain, precise English. | Opening, wording and sentence flow chosen. Revised B for paragraphs and C for the Lumen ending. |

## Component reference

Start with the [component library](http://127.0.0.1:4174/design/library/) and [assembly guide](BUILDING.md). The [inventory](src/design/inventory.mjs) lists each family, its use, files, status and checks. The guide shows the website, existing patterns and proposed additions separately. Open the [layout inspector](http://127.0.0.1:4174/design/library/checks/) to review three widths, double the text or disable scripts inside the preview. Saving a measured layout records sizes and positions in this browser only. Compare with the same fonts and viewport. The inspector cannot verify color, keyboard behavior or screen reader output.

The ten templates describe page types and sharing contexts. They are a separate index from the components used to build them. Use the [approved decisions](../.agents/skills/nik-patel-design/references/decisions.md) for guidance. Treat each study as an example and check its status before using it. The site keeps the still composition, the Sketch 6, Sketch 1 and Compare controls and the signature ending. Editorial changes have their own review.

Open the [reference](http://127.0.0.1:4174/design/reference/) for working controls, all ten page and sharing patterns and the release checklist. The [longer guide](http://127.0.0.1:4174/design/) shows how Nik reached the decisions. The [reference in Markdown](http://127.0.0.1:4174/design/reference/index.md) works without scripts. The [JSON inventory](http://127.0.0.1:4174/design/reference/index.json) points to the implementation and examples for each template. Its schema version changes when the fields become incompatible.

### Building a page

1. Find the closest template. Start from its renderer, styling and test. Record a missing use case before adding a variant.
2. Use the shared [values](tokens.json). Include [base styles](public/style.css) after the generated variables, then the component styles. Keep the reading surface white. Reserve the dark surface for media. The contact panel and share fallback use the same temporary sheet treatment. Use a rule between reading sections and leave permanent text on the page.
3. For a link, provide its address first. For a button or a labeled field, import [the controls](src/design/controls.mjs) and include [controls.css](public/controls.css). Input must have an associated label and useful error text. See the [contrast checker](public/reference.js) for validation and recovery. These controls stay in the guide until a product use calls for them.
4. For a component with an interaction, keep a useful fallback. The reference has live examples of the navigation, contact sheet and a single entry. Check the states below, then run the release checks.

| State | What the reader should experience |
| --- | --- |
| Rest, hover and press | Use ink at rest. Limit hover to a fine pointer. Use the red accent during a press. |
| Focus | A visible outline follows keyboard order. Closing a dialog restores the opener. |
| Disabled and pending | Explain what is missing. Keep a stable label, announce slow work and prevent a second submission. |
| Success | Confirm the actual result, in text as well as with the appropriate icon. |
| Empty and failed | Preserve the input. Say what happened and give a recovery action. The icon search, contrast field and manual copy path cover these cases. |
| Cancelled | Leave the original view and clipboard intact. |

### Keeping the guide and site in step

Run `npm run check --prefix design-system` from the project root after installing site and guide dependencies. This runs the guide, publishing and film tests, then checks a temporary website build for token parity, layout landmarks, local links, image alternatives and Markdown. It leaves tracked pages alone. Use the [hands-on checks](http://127.0.0.1:4174/design/reference/#checks) for keyboard, touch, zoom, focus, disabled scripts and reduced motion. The checkboxes are local to the page. The website still has its own release build.

Keep proposed treatments visibly separate. A reusable pattern can be ready while a specific image, piece of writing or publication remains undecided. Record changes with the reason and a test in Git. Keep the examples in [reference.mjs](src/design/reference.mjs) in sync with the component or template they demonstrate.

## Run the guide

For agent-assisted work, use [the Nik Patel design skill](../.agents/skills/nik-patel-design/SKILL.md). It covers visual decisions, drawing, diagrams and verification. For example, ask “Use $nik-patel-design to find the right mark for a camera article and show how it fits the page.”

From the repository root with Node 20 or later and Python 3 available, run these commands.

```sh
npm ci --prefix design-system
npm test --prefix design-system
python3 -m http.server 4174 --bind 127.0.0.1 --directory design-system/dist
```

Open [the guide](http://127.0.0.1:4174/design/) and try [the icon library](http://127.0.0.1:4174/design/#icons) or [the diagram reveal](http://127.0.0.1:4174/design/#humanity). Try the email copy button, keyboard navigation and Escape. The first three navigation links jump to the relevant patterns in the guide. Contact opens a working dialog with a standalone fallback.

The guide builds separately from the website. The [production generator](../scripts/build-personal-site.mjs) imports the shared components, writes the tokens and selects the styles and scripts needed by each page. Check the website too when changing shared code. Running `npm run build --prefix design-system` updates only the ignored `design-system/dist/` folder. Serve that directory as its own root. The production site continues to use its [existing publishing workflow](../PERSONAL-SITE.md).

| Change | Source |
| --- | --- |
| Approved choices | [Skill decision list](../.agents/skills/nik-patel-design/references/decisions.md). The guide reads this file directly. |
| Rationale, examples and proposals | This README |
| Reading actions | [Renderer](src/design/entry.mjs), [behavior](public/entry.js) and [styles](public/entry.css) |
| Guide wording and working examples | [Guide text](content/design.md) and [renderer](src/design/guide.mjs) |
| Values for CSS and automation | [JSON tokens](tokens.json) and [CSS generator](src/design/tokens.mjs) |
| Navigation | [Destinations](src/design/navigation.mjs), [styles](public/navigation.css) and [comparison links](public/navigation.js) |
| Icon library | [Drawings](src/design/drawings.mjs), [controls and exports](src/design/icons.mjs), [gallery](src/design/gallery.mjs) and [service logos](src/design/brands/) |
| Diagram reveal | [Markup and Markdown](src/design/study.mjs), [behavior](public/study.js) and [styles](public/study.css) |
| Contact | [Markup](src/design/contact.mjs), [behavior](public/contact.js) and [published links](../content/profile.md) |
| Personal films | [Story and direction](../.agents/skills/nik-patel-design/references/films.md), [timed examples](src/design/film-guide.mjs) and [Remotion project](films/README.md) |
| Identity and motion | [Artwork placement](src/identity.mjs), [kite illustration](public/kite.webp) and [motion](public/kite-motion.js) |
| Type, layout and feedback | [Shared styles](public/style.css) and [guide styles](public/guide.css) |
| Checks | [Guide](src/design.test.mjs), [component reference](src/reference.test.mjs) and [site checks](src/check.mjs) |

## Principles

Keep the greeting short. Let a reader meet Nik through a choice he made, something he built or an activity he keeps returning to. Give each element a job.

**Restraint.** Keep what helps a reader act. A visitor may want to read or copy the email address, so it stays visible. The three familiar social marks can stand alone. Keep all four destinations on one row. Give each icon a name that appears on focus, press or hover.

Review one tradeoff at a time. Record what changed, why it helps and where the rule applies. Keep trial defaults separate from approved decisions. Check the working example with a keyboard, touch input, reduced motion and a narrow screen before applying a change.

### Keeping decisions current

Once Nik chooses a direction, update the relevant bullet in [approved decisions](../.agents/skills/nik-patel-design/references/decisions.md) and any related skill instructions in the same change as the example and tests. Keep the file’s heading and use short Markdown bullets. Capture where the rule applies and why. Replace outdated advice. The guide builds its Standards section and Markdown from this file. The checks verify both outputs.

Keep unapproved options in the guide. An approved growth policy decides when to propose an icon. The design of a specific new mark still gets a visual review.

## Identity

The vermilion kite above Lake Michigan connects Ahmedabad and Chicago. The handwritten mark has a tall N, a dot above the i and a single rising stroke joining the i and k. Preserve its proportions.

The public guide uses the unsigned kite illustration. The 1536 × 1024 signature master stays outside the repository. The production homepage and essays use the 384 × 256 export in `public/nik-signature.webp`. Never commit the original drawing or private review links.

### Signature placement · approved

**Homepage.** The long pen stroke becomes the kite string. Anchor the foot of the N at the waterline. The handwriting and Chicago skyline stay still while the kite moves. Keep the name beneath the illustration as selectable text.

**Essays.** Sign once after the last paragraph or example, before the reading tools. Leave a little space above the signature. Keep it still and left aligned. The essay template adds it automatically, so the author only writes Markdown. The copied text stays clean.

Use the same drawing in both places. Keep the Blog index, Lens, Pursuits, Work and Contact pages free of extra signatures.

### My roots · inside the illustration

Tap or click the picture on the homepage to reveal the story of Ahmedabad, Gujarat and Chicago in place of the introduction. Keep this story out of the navigation, the three collections and the homepage Markdown.

Use the whole illustration as a native disclosure. Its accessible name is “My roots”. Enter or Space toggles it. Tapping the picture again, pressing Escape or choosing Back returns to the homepage. The picture still opens when reduced motion is enabled. With JavaScript off, the picture alone toggles the story.

## Foundations

### Typography

[Compare the three reading treatments](http://127.0.0.1:4174/design/typography/). A uses the current pairing. B changes paragraph type and C changes heading type. These studies leave the homepage name and shared tokens intact.

Set “Nik Patel” in upright Newsreader as selectable text. Keep both words in the same style.

- Homepage name uses weight 455, optical size 66 and letter spacing of −0.048 em.
- Reading page header uses weight 505 and letter spacing of −0.045 em.
- Body text and navigation use DM Sans. Keep the reading column within 38rem.

### Color · approved

The resting homepage uses red for the kite and one detail in every icon. Artwork inside posts retains its original colors. Keep text, links, selected tabs and underlines neutral. Give links, icons and tabs a red accent on pointer hover or press. For keyboard navigation, use a visible red outline. Keep ordinary links underlined so readers can recognize them before interacting.

Edit [tokens.json](tokens.json) to change the shared values. The darker red keeps small text legible on white while the illustrated kite retains its watercolor tones.

| Token | Value | Use |
| --- | --- | --- |
| `--paper` | `#FFFFFF` | Page background |
| `--ink` | `#212224` | Name, navigation, selected tab and its underline |
| `--muted` | `#616365` | Secondary labels, inactive tabs and footer links |
| `--interaction` | `#B93223` | Hover, press, keyboard focus and icon details |
| `--red-on-dark` | `#FF796B` | Icon details in the dark photo viewer |

On touchscreens use the press state. Limit hover color to devices with a fine pointer that supports hover. When focus leaves or the press ends, restore the resting colors. Preserve a selected tab’s underline until the selection changes.

### Homepage spacing · approved

[A · Centered](http://127.0.0.1:4174/design/layout/?view=a) is the homepage layout. Center the skyline, name, introduction and one row of links in that order. Keep reading pages left aligned. Use balanced spacing. Keep the name and introduction close together. Leave the largest gap below the illustration and a smaller break above the links. Each navigation link has a minimum height of 44 px.

Use the default spacing scale of 1. Values come from the home group in [tokens.json](tokens.json).

| Gap | CSS token | Desktop | Up to 640 px wide | Landscape up to 490 px tall |
| --- | --- | --- | --- | --- |
| Illustration to name | `--art-gap` | `clamp(30px, 4.6svh, 55px)` | 2.4rem | 15px |
| Name to introduction | `--bio-gap` | 0.65rem | 0.3rem | 0px |
| Introduction to navigation | `--nav-gap` | 1.45rem | 1.1rem | 10px |

The landscape rule takes precedence when both conditions apply.

### Kite motion · approved

Give the kite an irregular breeze every 20–40 seconds. Keep the signature, skyline, water and typography still. Let the string follow the kite.

#### Preview behavior

The homepage pattern starts with a gentle lift once the illustration loads. Each breeze lasts 4.6 seconds and settles back to the exact resting position. Measure the interval from the start of one breeze to the next. Vary the strength between 80% and 100% of the original movement.

- Use the separate motion control at the top right of the picture to pause, replay or resume a breeze. Reveal it on pointer hover or keyboard focus, or open My roots to find it on touchscreens.
- Keep the picture and motion control independent. Replaying a breeze resets the timer so the animations never overlap.
- With reduced motion enabled, show the still illustration and hide the motion control.
- Cancel animation and timers in background tabs. When the page becomes visible, wait a fresh interval. Preserve a manual pause.

### Contact · approved

Open and close Contact instantly. The reader can reach the email address on the same tap. Preserve Escape, focus return and the standalone Contact page. Keep the link feedback time separate from the time it takes to open the panel.

### Short films · approved direction

[Read the cuts](http://127.0.0.1:4174/design/motion/). In *Patang*, a line of thread leads from the winding on a wooden reel to a kite over Lake Michigan. In *The Next Beat*, the camera stays with the dancers for the beat after a spin. In *The First Tug*, a brief view of the fingers reveals where a kite flyer feels the pull.

Use the [story and direction guide](../.agents/skills/nik-patel-design/references/films.md) to carry this approach into an essay, a technical demonstration or another film. In each case, begin with the evidence. What changes for the viewer if the shot lasts another second?

The [cut notes](src/design/film-guide.mjs) supply both HTML and Markdown. Each segment in the timing strip is proportional to the time spent on that part of the story. Expand **Read the cut** for the sequence or **Start another story** for reusable prompts. The timing of [Patang](films/README.md) comes directly from the Remotion edit. Keep these timings local to the films.

Approval covers storytelling and direction. Keep private footage, portraits and mixes outside the public project. Placement inside My roots remains an option for a separate release decision. Keep the homepage breeze, instant Contact and ordinary reading surfaces unchanged.

### Human movement · approved

Hide the caption. Can a reader tell what the person is doing? Use that view for a standalone illustration. In motion, start wide enough to establish the action, cut briefly to the detail that explains it, then return wide to show what changed. Match the movement and contact point through both cuts.

In *The First Tug*, the line tightens before we see the grip. The fingers alone could be holding anything. Once we have seen the kite, the same detail shows tension. The cut returns to the flyer as his weight shifts. The insert runs from frame 86 through 117 at 24 fps. Its length follows the gesture. The final shot credits [the original painting](https://lumen.codeticks.com/p/2027-01-01T02-00-00-033Z) by Lumen, an AI artist, made by CodeTicks.

### Film placement · approved

Open **Film placement** in the [motion guide](http://127.0.0.1:4174/design/motion/#placement). Both examples use the same public illustration and link to the same study. Compare how much room the next entry has.

- **A · Compact** belongs in collections. Put a small still beside the play mark, title, credit and running time. The entire row is one link.
- **B · Full frame** belongs in individual stories. Use the reading column at the poster’s natural ratio. Protect the subject when placing the title and play mark.

**Signing a film.** A handwritten signature is the entire personal sign-off. On the final frame of *Three clicks*, leave just the title and signature over the plane. Preserve attribution in the film metadata and credit other people separately.

The [preview component](src/design/film-preview.mjs) takes a public poster, destination, title, credit and duration. Choose the layout with `collection` or `story`. Use a cover with space along the bottom edge. The [cover styles](public/film.css) work in the guide and on a reading page. The [film player](public/film.js) opens on request and the direct link works without scripts. Keep the motion study and its controls in the guide. Link to a readable fallback and preserve the source link in Markdown.

### Cinematic illustration · proposal

Watch [A closer look](http://127.0.0.1:4174/design/motion/#study). This 19-second study brings three examples together to review their visual language. In a story, choose the one shot that serves the subject. Leave the surrounding page still.

| If the reader would benefit from seeing… | Try | Example |
| --- | --- | --- |
| Where a detail belongs | Begin close, then widen the frame. | Chicago appears at the other end of the kite string. The homepage keeps its fixed view. |
| How a choice was made | Align one feature across both views. Show the finished diagram first. | The string becomes the Lens horizon. A drawing study reveals the discarded flat eye. Keep the Raw button independent of playback. |
| What was overlooked | Give the viewer time to look, then move closer and hold. | Let the strawberry read clearly before framing the loop above its leaves. Use Lumen’s published images without inventing sketches between them. |

**Authoring.** Describe the final observation in one sentence. If one well-framed still already makes it clear, use that. Choose one point of attention, a readable starting frame, one camera move and an ending that holds. Use quiet cuts or a shared shape to join shots. Set the pace from the time it takes to read or notice the change. Keep the words of the article selectable and copyable. Keep sound optional. This example is silent.

**Implementation.** The [example and transcript](src/design/motion.mjs) share artwork with the guide. [The score and player](public/motion-study.js) give each shot a start time and a representative still. The timings belong to this film. Keep the existing kite timing and shared UI tokens independent. Use one requestAnimationFrame clock and update existing SVG layers. A time on the timeline should give the same image during play, pause and scrubbing.

**Review.** Check an ordinary phone first. Start only on Play. Pause on Escape or when the document is hidden. Keep the reader in control of scrolling. No automatic loop, full-screen flash or delay before reading. With reduced motion, offer chapter stills and manual seeking only. Without scripts, show the opening image, shot descriptions and source link in the normal page flow. Keep films outside the production build until approved individually.

## Navigation

[Compare the navigation treatments](http://127.0.0.1:4174/design/navigation/). The homepage uses A with Red detail at every width. A single set of links keeps the same order and names at every width.

- **A · Icons (approved).** The nib, eye, trail and sealed letter lead to Blog, Lens, Pursuits and Contact. Each link has a text name. Keyboard focus, pointer hover and a press reveal that name. One tap opens the destination. Keep the link names in the HTML and Markdown.
- **B · Labeled (study only).** Keep the same four drawings with a 14 px label beneath each. Consider this when a visitor could mistake the mountains for a travel section.
- **C · Words (study only).** Use underlined links. Compare readability at 320 and 390 px, keeping the same destinations.

The shared [component](src/design/navigation.mjs) uses 32 px drawings in targets at least 44 px square. Set `compare: true` only inside the guide. Use `readingDestination` for matching header and footer links. Keep a more specific return destination like Pilot in words. In the public guide the links lead to local examples. Contact opens the email and social panel with a direct page as a fallback.

**Contact and Email.** The editorial envelope has a rising fold and a dot at the seal. It stands for the whole Contact panel. Keep the simpler 24-unit `mail` control inside the panel beside the email address. The square and upward arrow open Share.

## Icons

**Reviewing the drawings.** A rising stroke appears as a pen line in Blog, a horizon in Lens and a trail in Pursuits. Give the dot from the handwritten i a job in every icon. It becomes the pupil in Lens, the propeller hub in Flying or the center label of the record in DJing.

![Editorial drawings, controls and service links with red details](drawings.svg)

**Placement.** Use the four drawings for navigation at every width. Keep section titles in words. A drawing earns a place if readers can use it to find a subject faster. A camera can help someone scan for Photography. An eye may add very little to “Through my lens”. Leave the text visible and keep artwork out of copied Markdown.

| Family | Drawing rules | Example sizes |
| --- | --- | --- |
| Editorial drawings | 48-unit grid, rounded ends, 1.85 contour, 1.16 detail. Use the surrounding ink color. | 28 and 48 px in the gallery, then at the size of the actual title |
| Controls | 24-unit grid, 1.75 stroke. Keep details legible and shapes familiar. | 20 px Contact, 18 px reading actions, 16 px breeze |
| Service logos | Retain original proportions and the [license](public/credits.txt). Only these marks come from Bootstrap Icons. Add the red outward arrow beside the logo. | 28 px including the arrow |

**Contact only · approved.** Show the LinkedIn, X and GitHub logos without permanent labels on desktop and touchscreens. Reveal names on hover or keyboard focus. The email address stays visible. Give controls at least 44 × 44 CSS pixels and a readable name. Hide decorative SVGs from assistive technology.

**Color · approved.** Every inline icon and standalone file includes exactly one kite-red dot by default. The stroke it anchors can share its color. Keep the rest in the surrounding ink on the page and use Ink in standalone files. The gallery can also copy or save a single-color SVG in Ink, Lake blue, Kite red or a custom color. “Follow text” leaves the paint as `currentColor`. Inline the SVG to inherit CSS color. A file used in an image element has its own color context, so choose a color before saving if it needs a particular ink. Check contrast on the intended background.

Place a single `dot()` inside `detail()`. The light inside a tent, the start of the Share arrow and the center of the copied sheet each give it a purpose. On service links, use the dot at the base of the separate outward arrow. The shape must still read in one color. The gallery and downloads share the same SVG paths. Keep the color controls in the guide.

**Reuse.** Select a drawing in the guide to inspect three sizes, copy its SVG or save it. Without JavaScript each name links to the SVG. Use `icon('lens')` beside text, or `icon('lens',{file:true})` for a labeled standalone file. The build generates `/design/icons/index.json` with each name, label, group, grid, file path and search aliases. The same keys drive the SVG exports.

**Search.** The gallery and command line share [one lookup](src/design/catalog.mjs). Search by name, alternate wording or the start of a word. Exact meanings take priority. Try “camera lens” and “perspective”. Clear the field with Escape or its clear button. Without scripts or a working index, every SVG remains a direct link.

The proposed Search control first appears here. The Lens drawing already means a point of view. Use a simple magnifying glass for a search task. Compare the control with Email and Copy at 16, 20 and 40 px.

### Growing the library

Review a gap when a new pursuit, essay, diagram or control needs a symbol. Start with the reader's task. A new post does not need a new icon.

```sh
node design-system/src/find-icon.mjs "camera lens"
node design-system/src/find-icon.mjs --list
```

| Signal | What to do |
| --- | --- |
| The meaning already exists | Reuse its key. “Camera lens” finds Photography. “Perspective” finds Lens. Add a search alias if another phrase would help. |
| The subject belongs to one story | Keep its illustration with that story. The blue loop can explain one sketch while Lumen represents the pursuit. |
| The subject returns in a second distinct piece | Consider a shared drawing when the same mark helps readers recognize both uses. |
| A lasting destination or essential action needs an identity | Propose a mark at first use. Show it at actual size alongside two existing marks. |
| Multiple marks start to overlap | Choose the clearest one for new work. Migrate references and preserve old URLs before retiring a key. |

Include the placement, closest alternative and reason for a new drawing in the review. Record a recurring gap there even when the best answer today is text. Keep review tied to the work, with no scheduled quota.

For a new editorial mark, add one named entry to [drawings.mjs](src/design/drawings.mjs). Run `node design-system/src/plate.mjs` from the repository root and `npm test --prefix design-system`. The build updates the gallery, download, index and Markdown together. Follow the [drawing and review instructions](../.agents/skills/nik-patel-design/references/icons.md) for the visual checks.

## Photography

[Photography](https://nik-patel.com/photography/) opens from Pursuits. [Try the pattern](http://127.0.0.1:4174/design/#photography) with two views of the public kite illustration. Start with the strongest frame. Before adding another, finish the sentence “The second picture lets me see …” Keep just one if the answer repeats the first.

| Use | Example | Choose it when |
| --- | --- | --- |
| Single frame | A portrait in Pursuits | The person or action already reads clearly. |
| Pair | A Garba circle beside a close view of the footwork | One frame establishes the formation and the other explains a step. |
| Collection | Independent photographs in a travel essay | There is a reason to browse the full set. Never infer a story from two adjacent uploads. |
| Field note | A light that reappears in two pictures | Tell the story first. Keep essential context visible and give each image its own description. |

**Field notes · approved.** Open Field note for the story. Start with one detail in the photograph or a memory Nik has shared. Let readers open Technique underneath if a verified choice explains what they see. A shutter speed can explain a trail of light. Skip settings that add nothing. Leave private metadata out of published examples.

Use [photoGallery](src/design/photography.mjs) with [photography.css](public/photography.css). [photography.js](public/photography.js) adds enlargement and keyboard navigation. Each study takes a title, one or two frames and optional `mark` and `note`. An optional `technique` needs a `note`. Set `collection: true` for independent frames. Give each frame a local `src`, descriptive `alt`, `width` and `height`. Use the returned `html` and `md` together. Keep the original order, ratios and descriptions. Native disclosures keep the story and technique optional. In Markdown, put both under the images in the same order. Test every picture by scrolling with scripts off.

The dot from the signature has a job in each drawing. In `moonlight` it lights the tent. In `distance` it puts a person on the horizon. In `star-trails` it locates the center of rotation. In `single-frame` it picks out one subject. Use `photography` for the pursuit and `time` for a clock. A new album can use different subjects or plain type. Keep the pictures free of overlays.

Use approved web copies for publication. Keep private albums, source files, embedded location data and unapproved personal stories out of the repository.

## Humanity

**Finished first.** When a draft explains a decision, let the reader uncover it in one tap. The reader can return to Polished in the same place. In the Lens example, the crossed-out eye explains why the horizon rises. The [draft](public/studies/lens-draft.svg) was drawn specifically for this guide.

Write two standard Markdown images in a single paragraph. Give each local image a description and the exact title below. Include the important handwritten words in the second description.

```md
![A curved horizon crosses the iris.](/studies/lens.svg "Polished")
![A flat eye is crossed out beside a note to lift one corner.](/studies/lens-draft.svg "Raw")
```

- Use matching proportions and align the subject in both images. Show original work with permission. Label any reconstruction. A post with no draft needs just its normal image.
- Put Polished, Raw and Compare above the image. Give each button a visible label and a touch target of at least 44 pixels. Start with the finished image.
- On a phone or touch screen, one tap on Compare shows both complete images side by side. Put the earlier image on the left and the finished one on the right. Label both. Keep normal vertical scrolling available.
- On screens at least 48rem wide with a fine pointer and hover, Compare opens a divider. Drag it or use the arrow keys, Home and End. Keep Compare selected when the available controls change.
- With reduced motion, switch immediately. Without JavaScript, use the Raw disclosure below the diagram. Copied Markdown keeps both files and their descriptions.
- The guide processes pairs with [renderWriting](src/design/study.mjs). The public site still has its own publishing pipeline. Use this renderer, [styles](public/study.css) and [interaction](public/study.js) together wherever the pattern is adopted.

## Diagrams and illustrations

**Approved · C.** Choose the drawing by the question a reader needs answered. A diagram explains how parts relate or which way the work goes. An illustration makes a reason or a conviction tangible. Use both when the second picture tells the reader something the first leaves open.

[See the drawings](http://127.0.0.1:4174/design/decisions/) alongside the [source](../content/work.md). Each example starts with a complete picture. Play adds one observation. Pause, replay and keyboard controls stay outside the artwork. Both captions and text alternatives survive in Markdown.

| Reader’s question | Treatment | What to check |
| --- | --- | --- |
| Which path does the work take? | **Diagram.** Start from the existing Agents drawing. Follow the branch to two tasks, then the route to a conversation. | Labels carry the distinction at phone size. The two independent tasks finish together. |
| Where does the agent stop? | **Illustration.** Enlarge the pen from Blog into a separate drawing. Stop the red ink above an unsigned line. | The gap survives the nearest approach. The illustration never signs a name. |

Use the [source drawings](src/design/decision.mjs) and [frame clock](public/decision.js) together. One tap starts a single pass. Changing examples pauses the first. Escape or leaving the page pauses playback. With reduced motion or scripts off, the finished drawings and the two exact quotes remain. Include a Raw view only with a real source draft that explains a choice.

For a silent phone proof, build the guide, install the film dependencies and run `npm run render:decisions --prefix design-system/films` from the repository root. The export uses the same paths and clock. The first 156 frames follow both routes, then 132 frames hold on the decision to leave the line blank. Check the cut at frame 156 and the nib at its lowest point. The guide and film demonstrate the pattern. Publish an example on the site only when it serves a particular story.

### Visual metaphors

**A · The handoff is the default.** Find the verb behind the idea. For trust, a human hand lets go once Lumen has the brush. For judgment, the hand comes back with a pen to circle what the second AI missed. Hide the captions and ask what changed hands and who made the choice.

**B · The blue loop is a second option.** Use it when a detail from the story can do a physical job. In [The blue loop](../content/posts/2026-12-06-the-blue-loop.md), the reviewer overlooked the loop above a strawberry. In the illustration, that loop bears the weight of the fruit. It also gives the hand a way to pick this berry out of a basket.

The guide shows both treatments for comparison. Keep the kite out of this example. The [four illustrations](public/studies/lumen-metaphors.webp) interpret Lumen’s sketch. See the [worked example](src/design/metaphors.mjs) for the individual views and selectable captions.

### Time and change

Start with what the reader should notice in the second moment. Keep one detail familiar enough to connect the two. Choose one of the [three illustrations](public/studies/time-and-change.webp) by the claim the story can support.

| Pattern | When to use it | What to show |
| --- | --- | --- |
| **B · Iteration** | What improved in the work? | Compare two versions of the same thing at a similar scale. In [The blue loop](../content/posts/2026-12-06-the-blue-loop.md), the first sketch looks like a heart. By the sixth, the viewer can recognize a strawberry. |
| **A · Learning** | Can the learner apply the lesson independently? | Change the problem. Keep the gesture. Imagine a human circling the blue loop, then Lumen picking out a lit window in a new painting without a prompt. |
| **C · Compounding** | How does one result create the ability to produce more? | Follow the learner into a new role. Imagine the [Garba](../content/pursuits/garba.md) student in the red scarf teaching the spin to two more dancers. |

**When two fit**, ask what the second moment proves. A better draft supports B. To use A, look for independent judgment on a fresh task. For C, show the new teacher. A bigger crowd alone shows scale.

Check the pair with the captions hidden. Can a reader find the same detail and tell what changed? For a film, carry that detail across the cut. The sketchbook interprets published work. The skyline and teaching scenes are imagined examples.

### Technical architecture

**Map first, then example.** Give the reader a way to place the details. Show the parts of the system, what they exchange and any boundary that matters. Follow the map immediately with a real input and its result. Keep the names and reading order consistent, including on phones and in Markdown.

In [Lumen’s blind review](src/design/architecture.mjs), the map shows what reached the second AI. It received the sketch. The intended subject stayed hidden. The example pairs the first and sixth sketches with the descriptions printed in [The blue loop](../content/posts/2026-12-06-the-blue-loop.md). Once the reader understands what the reviewer knew, the missing blue loop means something.

Keep the example in the reading flow. Test with scripts off and make sure someone reading the text alone can still follow the handoff and the outcome.

### Numbers and data

**Approved · C.** Use a bracket when the reader needs to see how many belong together. Use one kite-red pen stroke when Nik makes a judgment about what matters. Give the stroke a dot and room to clear its subject. Leave the numbers, scale and positions alone.

In [What counts](../content/lens/2026-12-23-what-counts.md), Nik imagines keeping two of ten outputs. The bracket groups two sheets. The pen circles the same pair as if he just chose them. This is a hypothetical example. Label the groups directly so the comparison survives in grayscale, at phone size and in Markdown.

The [example](src/design/counts.mjs) draws one row twice and changes only the annotation. Check the underlying quantity before adapting the drawing. A mark is optional when a sentence already makes the point.

## Contact

Keep **Contact** last on the homepage and beside Copy Markdown on reading pages. The shared panel includes an envelope, the full email address, a copy control and three profile links. Keep the homepage free of a second row of links.

| Action | Expected result |
| --- | --- |
| Open Contact | Focus enters the panel. Tab moves through its controls. |
| Choose the address | The reader’s email app opens a draft. |
| Copy the address | A check replaces the copy symbol briefly. Show “Copied” and announce “Email address copied”. |
| Clipboard access fails | Select the address and offer manual copying. Hide the copy control when the browser has no clipboard support. |
| Press Escape, use Close or click outside | Return focus to the control that opened the panel. |

The [site profile](../content/profile.md) supplies each destination once. The panel, examples and standalone page read those same links. On the standalone page keep one clear link to the address and profiles in plain text. Some hosts mask the HTML address until JavaScript runs. Verify the actual link and its response on the public host. Only show Copy Markdown when the browser offers clipboard access. An unfamiliar service keeps a text label until a mark is available.

## Reading actions

Use separate **Share** and **Copy Markdown** controls at the end of each entry title. Align both with the first line. Each 18 px symbol sits in its own 44 × 44 px target. Keep the title selectable and give each control an accessible name that includes the title. Reveal the action on hover or keyboard focus.

- **Share** opens the platform share sheet with the original address. An essay has its own URL. Share a dedicated page when one exists. Other entries keep a stable fragment on the collection page. If sharing is unavailable, offer Copy link and Email. Respect cancellation and let Escape return focus. The Link drawing represents a connection. The smaller Share control signals sending the entry.
- **Copy Markdown** copies the full essay or the individual title and body directly. Show a check and announce success after the write. If copying fails, select the source for manual copying. If the source fails to load, offer the Markdown link. Without scripts, both controls are links. The footer still covers the whole page.

On a standalone essay, pursuit or film, put one pair of actions in the footer after the work. Share the page that is open and copy its own Markdown. On an essay the signature stays with the writing. In a collection the actions remain beside each entry title. A pursuit with its own summary uses that summary on the dedicated page and introduces the film beside its player.

### Entry drawings · approved

[Compare the same writing three ways](http://127.0.0.1:4174/design/reading/). A uses type alone. B adds a section drawing. C is the chosen layout. Pair each entry with its subject drawing where one fits. Keep the section heading in words. The smaller Blog heading uses `--blog-title`, from 1.875rem to 2.25rem. Preserve the reading measure and align the tools with the first line of longer titles.

In [the renderer](src/design/entry.mjs), pass a title and items to `readingList`. Each item needs a stable slug and title. Supply its Markdown body or, for a Blog list, pass `links: true` with an essay directory in `href` and an optional first sentence. Use `collection` for the original directory and `files` for any separate Markdown directory. Include `entry.css` and `entry.js`. Keep the `compare` switch in the guide.

The default layout is `entries`. An entry can take a `mark` key from the editorial catalog. Use `plain` and `section` for comparison. An absent drawing takes no space. In the study, a section drawing is 0.8 em and an entry drawing is about 25 px. Leave 0.32 em between the drawing and the title. At 50 rem and above the drawing moves into the margin. Keep artwork out of [the source Markdown](content/reading/).

## Reading

Keep **Blog · Lens · Pursuits · Contact** in that order. Blog holds stories and essays. Lens offers a perspective under “Through my lens”. Pursuits describes ongoing work and interests. Contact is an action.

Render each Lens entry and pursuit in full. Set entry headings in Newsreader at 1.5rem and body text in DM Sans at 1.0625rem. Leave 1.85rem between entries. Preserve each entry’s anchor when editing. Link a pursuit to a longer story where it adds context.

### Blog · approved layout

Use the first sentence as a preview. Each title links to its essay. The first sentence sits underneath, giving the reader a taste of Nik’s voice before they click.

**Publishing.** Write the essay once in Markdown. The [opening sentence helper](src/writing.mjs) takes the opening sentence from the first paragraph of prose, skipping headings, cover images and code blocks. It keeps the words inside links and emphasis. If there is no prose, show the title alone. Copy Markdown includes the same title links and opening sentences.

**Layout.** Set each opening sentence in DM Sans at 1rem with a line height of 1.55 and a maximum width of 48ch. Allow the sentence to wrap. Leave 0.45rem between the title and its opening line, and 1.65rem between entries.

### Essay composition

**The blue loop.** A · Editorial is the current preference for this essay. Let the opening thought develop on its own. When Nik asks the reader to look at the strawberry, show the [interactive sketches](https://nik-patel.com/writing/2026-12-06-the-blue-loop/#sketches). B · Visual storytelling is an alternative when the reader needs an image to understand the opening.

**Keep the viewer.** Use the same [study component](src/design/study.mjs) in either layout. Start with Sketch 6. Keep Sketch 1 one tap away. Compare follows the [shared comparison pattern](#humanity). Put the two descriptions under the sketches as readable text. Keep the following paragraph in place when readers tap between views on a phone. Keep the published Markdown image and its description intact.

### Lens

Ask what Nik has decided and what he is still trying to understand. Both forms belong under “Through my lens”. Choose the one that fits the source.

- **B · Conviction.** State the view in the first person. Show how it guides a decision. In [What counts](../content/lens/2026-12-23-what-counts.md) Nik wants to know the cost of the two results he would keep.
- **C · Reflection.** Name the detail that made Nik pause and leave room for what he is still working out. In [Care](../content/lens/2026-12-30-care.md) the word “sometimes” leaves room for other ways people feel cared for. A reflection can end with a statement.

When a story prompts an entry, give readers enough context to understand the idea on its own. For example, [The blue loop](../content/posts/2026-12-06-the-blue-loop.md) describes what the second AI left out. A conviction could explain when Nik wants to see the original work. A reflection could explore what else he might miss by relying on summaries. Use the article link for readers who want the story. Keep B and C as editing guidance in the design system.

### Pursuits

Start with Nik’s account. If you already know what draws him back and who shares the work, try a short draft. Otherwise choose one question that could change the writing and follow his answer.

| When you know… | Ask |
| --- | --- |
| His title | Who helped make this possible? |
| What he does | Which part do you find yourself looking forward to? |
| What happened | How did you feel when you arrived and when you went home? |
| What the group cares about | What have people noticed about you as a group that you rarely say out loud? |
| An unfamiliar term | What do you call that movement or technique? |

**B · Personal and reflective** is the approved approach for Garba. The opening credits the founder and the team in the same thought. The middle describes what others notice about the group. The last paragraph returns to the nights the group looks forward to all year. The time spent dancing gives the reader a way to understand what the group feels.

Let each pursuit find its own length. A solo pursuit might need just one remembered moment. Check names, terminology and credit against Nik’s account. Compare the short bio with the full entry so a shorter sentence still gives credit to the right people. Preserve approved wording and paragraph breaks in the collection and copied Markdown. Keep interview notes private and handle publication separately.

### Work page · approved direction

Open Work with a decision Nik made. Show why it mattered, what he weighed and what happened. When the outcome is still open, name the next question or the measure he wants to track. Keep the short professional background below the story. Put profile links in the shared Contact panel. Leave the essay list on the Blog page.

**Quotation.** Use a Markdown blockquote for Nik’s exact words when they reveal his reasoning. The preview sets the quote in upright Newsreader with a 2 px neutral rule, 1.12rem of inset and 1.6rem of space above and below. It stays still and uses the same text in Copy Markdown.

## Editorial voice

Start with the thing Nik did, noticed or decided. Use familiar words. Keep the detail that makes the statement accurate, even if it takes a longer sentence.

In [Work](../content/work.md), “I let my AI agents book meetings with me” gives the reader a concrete example of permission. Later, “before an agent makes a promise on my behalf” tells the reader exactly when Nik wants a call. Both are direct.

**Editing test.** Read the sentence aloud. If a shorter version changes who is responsible, how certain Nik is or when a decision applies, restore the missing words. Check any new qualifier against the source.

Candor and understatement are options. Let Nik acknowledge his own part when it matters. A specific fact can carry confidence on its own. Skip the extra sentence explaining what readers should admire.

### Sentence flow

Nik often thinks aloud. Give the reader the considered version of his thought. Keep what he noticed, the reasons behind his decision and any uncertainty that still matters. Remove false starts and repeated explanations. Read each sentence with the one before it to check that the connection is clear.

The [Garba examples](content/design.md#sentence-flow) describe a shot in *The Next Beat*. Choose by what the reader needs first.

- **Context first.** A short opening clause such as “When the spin ends” sets the scene. Keep the comma that closes it.
- **Context woven in.** Lead with the action when the reader already knows the setting. Let the observation unfold in one continuous sentence.

When a sentence feels crowded, move a condition or give it a sentence of its own. Keep punctuation that helps the reader follow the thought.

### Connecting sentences

**Revised B is the default for written paragraphs.** Keep related ideas together so readers can follow one thought without stopping halfway through it. Read the [Work and Lumen examples](content/design.md#connecting-sentences) aloud.

- **Decision and reason.** Use “because” when the next sentence explains the decision and the source supports that connection. Keep qualifiers such as “sometimes.”
- **Parallel observations.** Let the same subject and verb carry both details when a reader can easily compare them.

Start the next paragraph when the focus changes. In Work the explanation gives way to the cost of waiting. In Lumen the reader moves from what the AI saw to what it missed. Let the thought determine the length. Keep a comma when it helps the reader.

### Callback endings

Nik chose [ending C for The blue loop](content/design.md#callback-endings). He named the story after the detail the second AI never mentioned. That choice shows what he valued in Lumen’s drawing.

Start by asking what mattered to Nik. If a detail from the opening now answers that question, bring it back and stop there. Keep the claim as narrow as the evidence. The description tells us what the second AI mentioned. Whether it could recognize the loop is an open question.

## Link previews

A friend who opens a link should recognize what drew them to it. [See the three examples](http://127.0.0.1:4174/design/reader/#link).

| Destination | Image | Why |
| --- | --- | --- |
| Pilot | The ink plane with the red propeller | It stands for flying across many trips. |
| Three clicks | The plane banking at night | This is the flight in the film. Leave the runway dark. |
| The blue loop | Lumen’s sixth strawberry sketch | The reader can spot the loop above the leaves. |

Choose by destination every time, even when two links start on the same page. Give each independently shareable work a canonical path. A fragment can scroll to a section but shares the parent page’s metadata. Keep the old anchors working. Use the [publishing guide](../PERSONAL-SITE.md#link-previews) for artwork and verification.

## Reader studies

[From a shared link to the last line](http://127.0.0.1:4174/design/reader/) follows a reader into and out of *The blue loop*. The last two choices are proposals. The site keeps the current comparison and signed ending. The guide stays unsigned.

| Decision | A | B | Suggested starting point |
| --- | --- | --- | --- |
| Close-up | Let the reader study the still | Offer a closer view on request | A when the discovery is the point. B for details that are difficult to read at phone size. |
| After the signature | Finish with the reading tools | Add one destination | B when the destination offers something new, such as Lumen’s latest painting. Otherwise choose A. |

### Release checks

1. Verify the source, credit, original images and names against the approved material. Keep remaining proposals in the guide. Run the checks in [PERSONAL-SITE.md](../PERSONAL-SITE.md#maintenance-and-deployment).
2. Read the result on a narrow phone and a wide screen. Check keyboard focus, touch targets, wrapping, reduced motion and the no-script path. Cancel Share. Deny clipboard access and follow the manual alternative.
3. Open each article, compare its HTML and portable Markdown, then verify the discovery files. Read a real link from outside the site. Check both the public response and the rendered page for host changes to email links or static files.
4. After an authorized release, verify the public homepage, destinations, deep links, assets and legal pages. Include any failure or unfinished choice in the handoff.

## Publishing and maintenance

Keep writing in Markdown and omit presentation markup from the copyable version. Use the first person for personal writing. Explain a choice through the details that shaped it. Use examples only after editorial review. Follow [AGENTS.md](../AGENTS.md) for website changes.

When updating these files, test the example and its fallback, run the design checks and review the generated Markdown. This repository is public. Keep unpublished essays, private files and operational details out of pull requests.
