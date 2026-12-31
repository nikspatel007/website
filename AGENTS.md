# Nik Patel personal website

See `PERSONAL-SITE.md` for the publishing contract.

For Nik-Patel.com visual work, use [$nik-patel-design](.agents/skills/nik-patel-design/SKILL.md). If your agent does not discover skills, read that file directly. Start with the [design system](design-system/README.md). Search for existing symbols with `node design-system/src/find-icon.mjs "camera"`. Run `npm test --prefix design-system` for guide changes. The guide is built separately. Production imports its shared code and assets. Check both builds when changing shared pieces.

Grow the library when the work calls for it. Reuse an existing key for synonyms. For a design choice approved by Nik, update [the skill’s approved decisions](.agents/skills/nik-patel-design/references/decisions.md), the applicable instructions, the guide, the working example and its checks in one change. That file supplies the HTML and Markdown guides. Keep proposals separate.

- Use `content/profile.md`, `content/posts/*.md`, `content/lens/*.md`, `content/pursuits/*.md`, `content/work.md`, `content/roots.md` and `content/writing/archive.json` as sources. Generated homepage HTML is not hand-edited.
- To propose a new article, prepare one factual Markdown file using `content/post-template.md`. Use a stable descriptive slug, an accurate title/date/summary and relevant tags. Drafts are not private once committed to this public repository.
- Never invent facts or attribute a draft to Nik without approval. No confidential client material, private strategy, personal health or family details. Do not publish unapproved writing.
- Run `npm run test:content`, `npm run build`, and `npm run preview`. Verify generated Markdown, HTML, JSON catalog, sitemap, RSS, legal paths, all four navigation destinations and the no-script fallback. Use the small signature in `public/`. Keep private drafts and the original signature out of Git.
- Open a draft PR; no automatic merge or deployment. Avoid changing unrelated legacy components or the separate CodeTicks corporate site.
- For discovery/promotion, use public `/content.json` and the listed Markdown and canonical URLs. Share a source only when relevant and cite it accurately.
