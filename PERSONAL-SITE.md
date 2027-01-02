# Nik-Patel.com: Markdown-first publishing

## Edit the website

- The title and first paragraph of `content/profile.md` appear on the homepage. Its Connect links supply the Contact panel. Keep `{{writing}}` in the extended Markdown profile.
- Edit `content/roots.md` for the story under the kite and `content/work.md` for the longer Work page.
- Use one file in `content/lens/` or `content/pursuits/` for each entry. Give it a single H1, a blank line and a body. Use a lowercase, hyphenated filename. Start a Lens filename with the date in YYYY-MM-DD format. Keep names stable for sharing and Markdown links. Treat every committed entry as public. See `scripts/collections.mjs` for order and icon choices.
- Historical article references: `content/writing/archive.json`. Mark a link verified only after checking the original URL. Unverified archive links are never promoted as locally published articles.
- Use the shared components in `design-system/src/` and styles in `design-system/public/`. Run `npm run content:build` after changes. The generator owns `src/pages/personal/home.html`. The public build includes the small web signature. Keep its master, sample copy, experiments and private preview links out of the release.

## Place a film in Pursuits

Write the lead-in in the existing pursuit’s Markdown file. Put only its approved web MP4 and poster in `public/films/`. Add one record in `content/films.json` under the stable pursuit slug. See `flying` for the Pilot entry. Keep a brief description of the picture and sound for readers who choose “Read the film”. The site generates the cover, video metadata, direct link and portable text from that record. Keep the project, source media and audio masters private.

## Link previews

Match the image to the page a reader shares. Set a stable `story` slug in a film record to give the pursuit and the film separate pages. For example, Pilot uses `/pursuits/flying/` and Three clicks uses `/pursuits/flying/three-clicks/`. Preserve the collection anchor and its Markdown file. Ordinary entries keep their existing links.

Add an approved 1200 × 630 PNG or JPEG in `content/previews/`. In `content/previews.json` key the image path and its description by the exact page path, including the trailing slash. Only mapped images for published pages are copied. Keep Photography’s first frame as its default. Leave a story without suitable art text-only until its image is ready.

- Pilot uses the existing 420 px flying SVG centered on white. Three clicks uses a wide crop of the poster before the lights appear. The blue loop uses the right-hand sketch from the original plate without the caption. Re-export the relevant preview when its source changes.
- Check the title and image at thumbnail size. Test both Share actions and the copy fallback. Fetch the shared page without JavaScript and verify its canonical URL, social image, alt text and actual image response. The receiving app controls the final crop and cache.

## Publish photographs

[Pursuits](content/pursuits/photography.md) links to [Photography](https://nik-patel.com/photography/). The gallery uses the order in `content/photography.json`. Group related frames deliberately. Set `collection` to true for independent pictures. Keep the subject, alt text and original aspect ratio of each frame. Use a short `note` for the story and an optional `technique` for verified details. The gallery, Markdown and discovery metadata come from this single list.

Only commit approved web copies. Remove embedded location, device and personal metadata before adding a photograph. Put each web copy in `content/photography/` and set its public `src` to `/photography/filename.jpg`. Keep private sources outside Git. The builder copies only listed images. Test from Pursuits with scripts on and off and scroll to the last frame on a narrow screen.

## Publish an article

1. Create one Markdown file: `npm run new:post -- descriptive-slug`. Or copy `content/post-template.md`.
2. Edit YAML front matter: title, description (one useful sentence), date (YYYY-MM-DD), tags, and optional updated date. Write Markdown below it.
3. Use headings beginning at H2, links, lists, images with meaningful alt text and HTTPS or root-relative URLs, tables, quotes, and fenced code. Raw HTML, unsafe URLs, and duplicate article H1 headings are rejected.
4. Keep drafts private outside this public Git repository. A checked-in file marked `draft: true` is excluded from all output but is still visible to GitHub visitors. Set `draft: false` only after approval for public publication.
5. Run `npm run test:content` then `npm run build` and `npm run preview`. Open a pull request. Keep the filename stable after publication; it is the canonical URL.
6. Once approved and merged, the hosting build publishes the article and automatically updates the writing list, RSS, sitemap, Markdown and agent indexes.

Example metadata (the slug comes from filename):

```yaml
---
title: "What a review loop taught me about agents"
description: "A concrete lesson from an AI engineering experiment."
date: "2027-01-04"
tags: [ai, agents, engineering]
draft: true
---
```

## Public discovery surface

Every local article is present as **server-delivered static HTML** at `/writing/<slug>/` and clean Markdown at `/writing/<slug>/index.md`. The homepage is also static HTML at `/` and Markdown at `/index.md`. These are generated from the same source. Copy Markdown and Copy link are progressive enhancements; normal selection and a raw Markdown link require no JavaScript.

| URL | Purpose |
| --- | --- |
| `/writing/` | All writing and clearly marked archive references |
| `/writing/index.md` | Markdown writing index |
| `/llms.txt` | Agent-friendly entry points and published article URLs |
| `/lens/`, `/pursuits/` | Collections with per-entry anchors and `<slug>.md` files |
| `/photography/` | Photographs, field notes, ImageGallery metadata and portable `index.md` |
| `/work/`, `/contact/` | Standalone pages with matching `index.md` |
| `/llms-full.txt` | Markdown profile, public sections and all locally published articles |
| `/content.json` | Structured article title, summary, dates, tags, author, canonical and Markdown URLs, and recommended citation |
| `/feed.xml` | RSS feed of locally published articles |
| `/sitemap.xml` | Canonical personal pages and articles |
| `/robots.txt` | Public crawler access and sitemap |

ProfilePage/Person and BlogPosting JSON-LD plus canonical URLs and social metadata identify the author and sources. This makes the content accessible and citable; it does not guarantee inclusion or ranking in any AI answer engine. `llms.txt` is a proposed discovery convention, not a ranking signal.

Agents can read `content.json`, select relevant local articles, retrieve their Markdown, and cite/share the canonical URL. Check link status and source quotes. Do not treat unverified archive references as new articles or imply endorsement. Share only when genuinely useful; do not fabricate results, keyword-stuff or spam.

## Maintenance and deployment

Run `npm ci` at the repository root and `npm ci --prefix design-system` for the guide. Run `npm run test:content`, `npm test --prefix design-system`, `npm run build` and `npm run preview`. Serve the root `dist/` directory. The guide has its own separate output. After an authorized release, verify the homepage and all four destinations on Nik-Patel.com, then check a Markdown response, the JSON catalog, RSS, sitemap and existing legal pages. A merge confirms only GitHub state.

- Preserve public legal/deletion URLs, existing legacy SPA routes, domain email/DNS and the separate corporate CodeTicks website. The Vite application remains the fallback for legacy routes; production static files should take priority over fallback on the host.
- Check availability, canonical URLs, sitemap, feed, new published writing, and broken links weekly. Submit draft PRs for approved public updates; do not merge or deploy without approval.
- Before launch: confirm the correct hosting app and branch, ensure static `/writing/<slug>/` and Markdown/text/JSON files are served before fallback, run content tests, lint and production build, and smoke-test on desktop/mobile and without JavaScript. Verify existing legal URLs. Check blog archive availability and approve photo/copy. Verify Search Console sitemap submission and crawler access after go-live.
- Existing lint failures in unrelated legacy components should be tracked separately from the Markdown pipeline.
