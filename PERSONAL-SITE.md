# Nik-Patel.com: Markdown-first publishing

## Edit the website

- Profile, work, now, and hobbies: edit `content/profile.md`. The writing list is inserted automatically at `{{writing}}`.
- Historical article references: `content/writing/archive.json`. Mark a link verified only after checking the original URL. Unverified archive links are never promoted as locally published articles.
- Visual style: `src/pages/personal/personal.css`. `src/pages/personal/home.html` is generated; never edit it manually.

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
| `/llms-full.txt` | Markdown profile and all locally published articles |
| `/content.json` | Structured article title, summary, dates, tags, author, canonical and Markdown URLs, and recommended citation |
| `/feed.xml` | RSS feed of locally published articles |
| `/sitemap.xml` | Canonical personal pages and articles |
| `/robots.txt` | Public crawler access and sitemap |

ProfilePage/Person and BlogPosting JSON-LD plus canonical URLs and social metadata identify the author and sources. This makes the content accessible and citable; it does not guarantee inclusion or ranking in any AI answer engine. `llms.txt` is a proposed discovery convention, not a ranking signal.

Agents can read `content.json`, select relevant local articles, retrieve their Markdown, and cite/share the canonical URL. Check link status and source quotes. Do not treat unverified archive references as new articles or imply endorsement. Share only when genuinely useful; do not fabricate results, keyword-stuff or spam.

## Maintenance and deployment

- Preserve public legal/deletion URLs, existing legacy SPA routes, domain email/DNS and the separate corporate CodeTicks website. The Vite application remains the fallback for legacy routes; production static files should take priority over fallback on the host.
- Check availability, canonical URLs, sitemap, feed, new published writing, and broken links weekly. Submit draft PRs for approved public updates; do not merge or deploy without approval.
- Before launch: confirm the correct hosting app and branch, ensure static `/writing/<slug>/` and Markdown/text/JSON files are served before fallback, run content tests, lint and production build, and smoke-test on desktop/mobile and without JavaScript. Verify existing legal URLs. Check blog archive availability and approve photo/copy. Verify Search Console sitemap submission and crawler access after go-live.
- Existing lint failures in unrelated legacy components should be tracked separately from the Markdown pipeline.
