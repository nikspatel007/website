# Personal website maintenance

This is a draft refresh of the Nik Patel homepage, not a change to the separate CodeTicks corporate website.

- Edit personal content in `src/pages/personal/home.html`; keep markup static and repository-authored. Do not inject fetched or user-controlled data.
- Update styles in `src/pages/personal/personal.css`.
- Keep current work, writing, experiments, and hobbies accurate. Use published sources or explicit approval.
- Only link public articles and projects. Verify links and publication dates. Do not publish client information, health metrics, family details, unpublished drafts, private strategy, or confidential code.
- Replace the initials with a real, owner-approved photo when available. Never substitute a generated portrait.
- Preserve existing public legal and deletion pages (including the Meta application URLs), existing routes and domain email DNS records.
- Before merge: confirm DigitalOcean app, domain, branch and deployment settings; review the blog archive (currently not verified), approve public copy, test desktop/mobile and keyboard, run npm ci, npm run lint, npm run build, check legacy routes and legal URLs.
- Deploy only after review and approval, confirm the production domain serves the personal homepage, and check health and redirects. Revert the commit if smoke checks fail.
- Review weekly: check website availability, links, new public writing, current projects; propose small PRs for content changes. Do not auto-merge publishing or production infrastructure changes; get approval.
