# Nik Patel personal website

See `PERSONAL-SITE.md` for the publishing contract.

For Nik-Patel.com visual work, use [$nik-patel-design](.agents/skills/nik-patel-design/SKILL.md). If your agent does not discover skills, read that file directly. Start with the [design system](design-system/README.md). Search for existing symbols with `node design-system/src/find-icon.mjs "camera"`. Run `npm test --prefix design-system` for guide changes. The guide is built separately from production.

- Source of truth: `content/profile.md`, `content/posts/*.md`, and `content/writing/archive.json`. Generated homepage HTML is not hand-edited.
- To propose a new article, prepare one factual Markdown file using `content/post-template.md`. Use a stable descriptive slug, an accurate title/date/summary and relevant tags. Drafts are not private once committed to this public repository.
- Never invent facts or attribute a draft to Nik without approval. No confidential client material, private strategy, personal health or family details. Do not publish unapproved writing.
- Run `npm run test:content`, `npm run build`, and `npm run preview`. Verify generated Markdown, HTML, JSON catalog, sitemap, RSS, and legal paths.
- Open a draft PR; no automatic merge or deployment. Avoid changing unrelated legacy components or the separate CodeTicks corporate site.
- For discovery/promotion, use public `/content.json` and the listed Markdown and canonical URLs. Share a source only when relevant and cite it accurately.
