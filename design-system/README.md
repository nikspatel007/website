# Nik Patel · Design system

The design system for Nik-Patel.com. Start here to see which decisions are settled, try the working controls, or propose a change before building a new page.

| Area | Decision | Status |
| --- | --- | --- |
| [Principles](#principles) | Keep the first view simple. Let the illustration carry a personal detail. | Reviewing one at a time |
| [Identity](#identity) | Signature, Gujarati kite, Chicago skyline | Approved |
| [Foundations](#foundations) | Newsreader, DM Sans, ink, white, red on interaction, balanced spacing | Approved for the homepage |
| [Icons](#icons) | Six interface icons and three social marks | Social labels under review |
| [Contact](#contact) | Email, copy action, LinkedIn, X and GitHub | Interaction pattern in place |
| [Reading](#reading) | Blog, Lens and Pursuits | Navigation and Blog layout approved |

## Run the guide

From the repository root with Node 20 or later and Python 3 available, run these commands.

```sh
npm ci --prefix design-system
npm test --prefix design-system
python3 -m http.server 4174 --bind 127.0.0.1 --directory design-system/dist
```

Open [the guide](http://127.0.0.1:4174/design/) or [compare social icons](http://127.0.0.1:4174/design/#icons). Try the email copy button, keyboard navigation and Escape. The first three navigation links jump to the relevant patterns in the guide. Contact opens a working dialog with a standalone fallback.

The guide builds separately from the website. Running `npm run build --prefix design-system` updates only the ignored `design-system/dist/` folder. Serve that directory as its own root. The production site continues to use its [existing publishing workflow](../PERSONAL-SITE.md).

| Change | Source |
| --- | --- |
| Decision and rationale | This README |
| Guide wording and working examples | [Guide text](content/design.md) and [renderer](src/design/guide.mjs) |
| Values for CSS and automation | [JSON tokens](tokens.json) and [CSS generator](src/design/tokens.mjs) |
| Nine individual SVG exports | [Icon definitions](src/design/icons.mjs) and [brand marks](src/design/brands/) |
| Contact | [Markup](src/design/contact.mjs), [behavior](public/contact.js) and [published links](../content/profile.md) |
| Identity and motion | [Artwork placement](src/identity.mjs), [kite illustration](public/kite.webp) and [motion](public/kite-motion.js) |
| Type, layout and feedback | [Shared styles](public/style.css) and [guide styles](public/guide.css) |
| Checks | [Tests](src/design.test.mjs) |

## Principles

Keep the greeting short. Let a reader meet Nik through a choice he made, something he built or an activity he keeps returning to. Give each element a job.

The first review is **restraint**. In Contact, keep the address readable and compare the social marks with and without permanent names. A useful test is whether someone on a phone can confidently choose the right destination before tapping.

Review one tradeoff at a time. Record what changed, why it helps and where the rule applies. Keep trial defaults separate from approved decisions. Check the working example with a keyboard, touch input, reduced motion and a narrow screen before applying a change.

## Identity

The vermilion kite above Lake Michigan connects Ahmedabad and Chicago. The handwritten mark has a tall N, a dot above the i and a single rising stroke joining the i and k. Preserve its proportions.

The public guide uses the unsigned kite illustration. The 1536 × 1024 signature master stays outside the repository. The identity module supports a signed rendering when the host supplies the approved image at `/nik-ink.png`. Never commit the original drawing or private review links.

### Signature placement · approved

**Homepage.** The long pen stroke becomes the kite string. Anchor the foot of the N at the waterline. The handwriting and Chicago skyline stay still while the kite moves. Keep the name beneath the illustration as selectable text.

**Essays.** Sign once after the last paragraph or example, before the reading tools. Leave a little space above the signature. Keep it still and left aligned. The essay template adds it automatically, so the author only writes Markdown. The copied text stays clean.

Use the same drawing in both places. Keep the Blog index, Lens, Pursuits, Work and Contact pages free of extra signatures.

### My roots · inside the illustration

Tap or click the picture on the homepage to reveal the story of Ahmedabad, Gujarat and Chicago in place of the introduction. Keep this story out of the navigation, the three collections and the homepage Markdown.

Use the whole illustration as a native disclosure. Its accessible name is “My roots”. Enter or Space toggles it. Tapping the picture again, pressing Escape or choosing Back returns to the homepage. The picture still opens when reduced motion is enabled. With JavaScript off, the picture alone toggles the story.

## Foundations

### Typography

Set “Nik Patel” in upright Newsreader as selectable text. Keep both words in the same style.

- Homepage name uses weight 455, optical size 66 and letter spacing of −0.048 em.
- Reading page header uses weight 505 and letter spacing of −0.045 em.
- Body text and navigation use DM Sans. Keep the reading column within 38rem.

### Color · approved

The kite is the only red element on the resting homepage. Artwork inside posts retains its original colors. Keep text, links, selected tabs and underlines neutral. Give links, icons and tabs a red accent on pointer hover or press. For keyboard navigation, use a visible red outline. Keep ordinary links underlined so readers can recognize them before interacting.

Edit [tokens.json](tokens.json) to change the shared values. The darker red keeps small text legible on white while the illustrated kite retains its watercolor tones.

| Token | Value | Use |
| --- | --- | --- |
| `--paper` | `#FFFFFF` | Page background |
| `--ink` | `#212224` | Name, navigation, selected tab and its underline |
| `--muted` | `#616365` | Secondary labels, inactive tabs and footer links |
| `--interaction` | `#B93223` | Hover, press and keyboard focus |

On touchscreens use the press state. Limit hover color to devices with a fine pointer that supports hover. When focus leaves or the press ends, restore the resting colors. Preserve a selected tab’s underline until the selection changes.

### Homepage spacing · approved

Use balanced spacing. Keep the name and introduction close together. Leave the largest gap below the illustration and a smaller break above the links. Each navigation link has a minimum height of 44 px.

Use the default spacing scale of 1. Values come from the home group in [tokens.json](tokens.json).

| Gap | CSS token | Desktop | Up to 640 px wide | Landscape up to 490 px tall |
| --- | --- | --- | --- | --- |
| Illustration to name | `--art-gap` | `clamp(30px, 4.6svh, 55px)` | 2.4rem | 15px |
| Name to introduction | `--bio-gap` | 0.65rem | 0.3rem | 0px |
| Introduction to navigation | `--nav-gap` | 1.45rem | 1.1rem | 10px |

The landscape rule takes precedence when both conditions apply.

### Motion · approved

Give the kite an irregular breeze every 20–40 seconds. Keep the signature, skyline, water and typography still. Let the string follow the kite.

#### Preview behavior

The homepage pattern starts with a gentle lift once the illustration loads. Each breeze lasts 4.6 seconds and settles back to the exact resting position. Measure the interval from the start of one breeze to the next. Vary the strength between 80% and 100% of the original movement.

- Use the separate motion control at the top right of the picture to pause, replay or resume a breeze. Reveal it on pointer hover or keyboard focus, or open My roots to find it on touchscreens.
- Keep the picture and motion control independent. Replaying a breeze resets the timer so the animations never overlap.
- With reduced motion enabled, show the still illustration and hide the motion control.
- Cancel animation and timers in background tabs. When the page becomes visible, wait a fresh interval. Preserve a manual pause.

## Icons

**A** shows the social marks alone with names on hover or keyboard focus. **B** also keeps the names visible beneath the marks. The example uses A while the choice is open.

Use text for Blog, Lens, Pursuits and Contact. Keep the kite and signature as personal artwork. Reserve icons for recognizable actions and services.

| Purpose | Symbols | Rendering |
| --- | --- | --- |
| Send, copy and confirm | Email, Copy, Copied | 20 px at the default text size |
| Dismiss | Close | Two simple strokes, distinct from the X logo |
| Control the breeze | Play, Pause | 16 px at the default text size |
| Reach Nik elsewhere | LinkedIn, X, GitHub | 20 px monochrome marks with original proportions |

Draw interface symbols on a 24-unit grid with rounded ends and a 1.75-unit stroke. Use the surrounding text color. Each interactive icon gets at least 44 × 44 CSS pixels. The surrounding link or button carries the accessible name. Hide its SVG from assistive technology to avoid repeated announcements. Brand artwork comes from Bootstrap Icons. Keep the [license](public/credits.txt) with the assets.

## Contact

Keep **Contact** last on the homepage and beside Copy Markdown on reading pages. The shared panel includes an envelope, the full email address, a copy control and three profile links. Keep the homepage free of a second row of links.

| Action | Expected result |
| --- | --- |
| Open Contact | Focus enters the panel. Tab moves through its controls. |
| Choose the address | The reader’s email app opens a draft. |
| Copy the address | A check replaces the copy symbol briefly. Show “Copied” and announce “Email address copied”. |
| Clipboard access fails | Select the address and offer manual copying. Hide the copy control when the browser has no clipboard support. |
| Press Escape, use Close or click outside | Return focus to the control that opened the panel. |

The [site profile](../content/profile.md) supplies each destination once. The panel, examples and standalone page read those same links. Links and the visible address work without JavaScript. An unfamiliar service keeps a text label until a mark is available.

## Reading

Keep **Blog · Lens · Pursuits · Contact** in that order. Blog holds stories and essays. Lens offers a perspective under “Through my lens”. Pursuits describes ongoing work and interests. Contact is an action.

Render each Lens entry and pursuit in full. Set entry headings in Newsreader at 1.5rem and body text in DM Sans at 1.0625rem. Leave 1.85rem between entries. Preserve each entry’s anchor when editing. Link a pursuit to a longer story where it adds context.

### Blog · approved layout

Use the first sentence as a preview. Each title links to its essay. The first sentence sits underneath, giving the reader a taste of Nik’s voice before they click.

**Publishing.** Write the essay once in Markdown. The [opening sentence helper](src/writing.mjs) takes the opening sentence from the first paragraph of prose, skipping headings, cover images and code blocks. It keeps the words inside links and emphasis. If there is no prose, show the title alone. Copy Markdown includes the same title links and opening sentences.

**Layout.** Set each opening sentence in DM Sans at 1rem with a line height of 1.55 and a maximum width of 48ch. Allow the sentence to wrap. Leave 0.45rem between the title and its opening line, and 1.65rem between entries.

### Work page · approved direction

Open Work with a decision Nik made. Show why it mattered, what he weighed and what happened. When the outcome is still open, name the next question or the measure he wants to track. Keep the short professional background below the story. Put profile links in the shared Contact panel. Leave the essay list on the Blog page.

**Quotation.** Use a Markdown blockquote for Nik’s exact words when they reveal his reasoning. The preview sets the quote in upright Newsreader with a 2 px neutral rule, 1.12rem of inset and 1.6rem of space above and below. It stays still and uses the same text in Copy Markdown.

## Publishing and maintenance

Keep writing in Markdown and omit presentation markup from the copyable version. Use the first person for personal writing. Explain a choice through the details that shaped it. Use examples only after editorial review. Follow [AGENTS.md](../AGENTS.md) for website changes.

When updating these files, test the example and its fallback, run the design checks and review the generated Markdown. This repository is public. Keep unpublished essays, private files and operational details out of pull requests.
