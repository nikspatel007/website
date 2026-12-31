import { mkdirSync, readFileSync, readdirSync, writeFileSync, existsSync, rmSync, copyFileSync } from 'node:fs'
import { resolve, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Marked } from 'marked'
import { parseDocument } from 'yaml'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
export const ORIGIN = 'https://nik-patel.com'
const NAME = 'Nik Patel'
const DESCRIPTION = 'Nik Patel is the founder of CodeTicks, an engineer and AI practitioner. Explore his work, writing and technical experiments.'
const PERSON_ID = ORIGIN + '/#person'
const PROFILE_URL = ORIGIN + '/'
const SOCIALS = ['https://www.linkedin.com/in/nik-patel-architect/', 'https://github.com/nikspatel007', 'https://x.com/patelnik7']
const H = (value) => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
const J = (value) => JSON.stringify(value).replace(/[<>&\u2028\u2029]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'))
const MD = (value) => String(value).replace(/[\\`*_{}\[\]()<>#!|]/g, '\\$&').replace(/[\r\n]+/g, ' ')
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const cleanLine = (value, field) => {
  if (typeof value !== 'string' || !value.trim() || /[\r\n\u0000-\u001f]/.test(value)) throw new Error('Invalid ' + field)
  return value.trim()
}
const dateValue = (value, field) => {
  const s = cleanLine(value, field)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s) || Number.isNaN(Date.parse(s)) || new Date(s).toISOString().slice(0, 10) !== s) throw new Error('Invalid ' + field + ': ' + s)
  return s
}
function safeHref(href) {
  if (typeof href !== 'string' || /[\s\\\u0000-\u001f]/.test(href)) return false
  if (/^https:\/\//i.test(href)) {
    try { const u = new URL(href); return u.protocol === 'https:' && Boolean(u.hostname) && !u.username && !u.password } catch { return false }
  }
  return /^\/(?!\/)/.test(href) || /^#[\w-]+$/.test(href) || /^mailto:[^@/?#]+@[^@/?#]+$/i.test(href)
}
export function renderMarkdown(markdown, { maxH1 = 1 } = {}) {
  const usedIds = new Set()
  let h1 = 0
  const marked = new Marked({
    gfm: true,
    walkTokens(token) {
      if (token.type === 'html') throw new Error('Raw HTML is not allowed in repository Markdown')
      if (token.type === 'heading' && token.depth === 1 && ++h1 > maxH1) throw new Error('Unexpected H1 heading')
      if (['link', 'image'].includes(token.type) && !safeHref(token.href)) throw new Error('Unsafe or unsupported Markdown URL: ' + token.href)
    },
    renderer: {
      heading({ tokens, depth, text }) {
        const base = text.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section'
        let id = base
        let suffix = 2
        while (usedIds.has(id)) id = base + '-' + suffix++
        usedIds.add(id)
        return '<h' + depth + ' id="' + H(id) + '">' + this.parser.parseInline(tokens) + '</h' + depth + '>\n'
      },
    },
  })
  return marked.parse(markdown)
}
export function parsePost(filename, raw) {
  const slug = filename.replace(/\.md$/, '')
  if (!slugPattern.test(slug)) throw new Error('Invalid article slug: ' + filename)
  const front = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/.exec(raw)
  if (!front) throw new Error(filename + ': missing YAML front matter')
  const doc = parseDocument(front[1], { uniqueKeys: true })
  if (doc.errors.length) throw new Error(filename + ': invalid front matter: ' + doc.errors[0].message)
  const info = doc.toJS({ maxAliasCount: 0 })
  if (!info || typeof info !== 'object' || Array.isArray(info)) throw new Error(filename + ': front matter must be a mapping')
  if (info.draft === true) return null
  if (info.draft !== false) throw new Error(filename + ': explicitly set draft: false to publish')
  const title = cleanLine(info.title, 'title')
  const description = cleanLine(info.description, 'description')
  const date = dateValue(info.date, 'date')
  const updated = info.updated === undefined ? date : dateValue(info.updated, 'updated')
  if (updated < date) throw new Error(filename + ': updated is older than date')
  if (info.tags !== undefined && (!Array.isArray(info.tags) || info.tags.some(tag => typeof tag !== 'string' || !tag.trim()))) throw new Error(filename + ': tags must be a list of strings')
  const tags = [...new Set((info.tags ?? []).map(tag => cleanLine(tag, 'tag')))]
  const body = front[2].trim()
  if (!body) throw new Error(filename + ': article body is empty')
  const html = renderMarkdown(body, { maxH1: 0 })
  const canonical = ORIGIN + '/writing/' + slug + '/'
  const markdownUrl = canonical + 'index.md'
  const citation = NAME + '. (' + date + '). ' + title + '. ' + canonical
  const markdown = '# ' + MD(title) + '\n\nBy ' + NAME + ' · ' + date + (updated !== date ? ' · Updated ' + updated : '') + '\n\n' + MD(description) + '\n\n' + body + '\n'
  return { slug, title, description, date, updated, tags, body, html, markdown, canonical, markdownUrl, citation }
}
function loadArchive(contentDir) {
  const archive = JSON.parse(readFileSync(join(contentDir, 'writing/archive.json'), 'utf8'))
  if (!Array.isArray(archive)) throw new Error('Archive must be an array')
  return archive.map(entry => {
    const title = cleanLine(entry.title, 'archive title')
    const date = cleanLine(entry.date, 'archive date')
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(date)) throw new Error('Archive date must be YYYY-MM')
    if (!/^https:\/\//.test(entry.url) || !safeHref(entry.url)) throw new Error('Unsafe archive URL')
    if (!['verified', 'unverified'].includes(entry.linkStatus)) throw new Error('Archive requires linkStatus')
    return { title, date, url: entry.url, linkStatus: entry.linkStatus }
  })
}
function articleList(posts, archive, limit = posts.length) {
  let result = posts.slice(0, limit).map(p => '- [' + MD(p.title) + '](' + p.canonical + ') — ' + p.date + '\n').join('')
  if (archive.length) {
    const verified = archive.filter(p => p.linkStatus === 'verified')
    const unverified = archive.filter(p => p.linkStatus === 'unverified')
    if (verified.length) result += '\nEarlier writing:\n\n' + verified.map(p => '- [' + MD(p.title) + '](' + p.url + ') — ' + p.date + '\n').join('')
    if (unverified.length) result += '\nEarlier writing (original links not yet verified):\n\n' + unverified.map(p => '- [' + MD(p.title) + '](' + p.url + ') — ' + p.date + '\n').join('')
  }
  return result.trim() || 'New articles will appear here.'
}
function layout({ body, markdown, markdownPath, canonical, article = false }) {
  return '<a class="np-skip" href="#np-main">Skip to content</a>\n' +
    '<div class="np-shell"><header class="np-top"><a class="np-brand" href="/" aria-label="Nik Patel home">nik<b>.</b></a>' +
    '<nav class="np-nav" aria-label="Navigation"><a href="/#work">Work</a><a href="/writing/">Writing</a><a href="/#outside-work">Life</a><a href="/#connect">Contact</a></nav></header>' +
    '<div class="np-toolbar" aria-label="Page formats and sharing"><a href="' + H(markdownPath) + '">Markdown ↗</a>' +
    '<button type="button" data-np-copy="markdown" hidden>Copy Markdown</button><button type="button" data-np-copy="link" hidden>Copy link</button><span class="np-status" data-np-status role="status" aria-live="polite"></span></div>' +
    '<main id="np-main" class="np-prose' + (article ? ' np-article' : '') + '">' + body + '</main>' +
    '<footer class="np-footer"><span>© ' + NAME + '</span><nav aria-label="Site resources"><a href="/feed.xml">RSS</a><a href="/llms.txt">Agent index</a><a href="/content.json">Content API</a><a href="/privacy-policy/">Privacy</a><a href="/terms/">Terms</a></nav></footer></div>' +
    '<script type="application/json" id="np-copy-source">' + J({ markdown, canonical }) + '</script>'
}
function legacyLoader(legacyShell) {
  if (!legacyShell) return ''
  const entry = [...legacyShell.matchAll(/<script\s[^>]*type="module"[^>]*src="([^"]+)"[^>]*><\/script>/g)].map(m => m[1])
  const sheets = [...legacyShell.matchAll(/<link\s[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g)].map(m => m[1])
  if (entry.length !== 1 || !entry[0].startsWith('/assets/')) throw new Error('Vite entry script not found: cannot preserve legacy routes')
  return '<script type="module">if(!["/","/index.html"].includes(location.pathname)){document.documentElement.classList.add("np-legacy");document.querySelectorAll("[data-np-meta]").forEach(el=>el.remove());document.getElementById("root").replaceChildren();for(const href of ' +
    J(sheets) + '){const link=document.createElement("link");link.rel="stylesheet";link.href=href;document.head.append(link)}await import(' + J(entry[0]) + ')}</script>'
}
function page({ title, description, canonical, markdownPath, markup, schema, legacyShell, kind = 'website' }) {
  return '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>' + H(title) + '</title><meta name="description" content="' + H(description) + '" data-np-meta>' +
    '<link rel="canonical" href="' + H(canonical) + '" data-np-meta><meta name="theme-color" content="#f8f8f2">' +
    '<meta property="og:title" content="' + H(title) + '" data-np-meta><meta property="og:description" content="' + H(description) + '" data-np-meta><meta property="og:type" content="' + H(kind) + '" data-np-meta><meta property="og:url" content="' + H(canonical) + '" data-np-meta>' +
    '<meta name="twitter:card" content="summary" data-np-meta><link rel="alternate" type="text/markdown" href="' + H(ORIGIN + markdownPath) + '" data-np-meta>' +
    '<link rel="alternate" type="application/rss+xml" title="Nik Patel — Writing" href="' + ORIGIN + '/feed.xml" data-np-meta>' +
    '<script type="application/ld+json" data-np-meta>' + J(schema) + '</script><link rel="stylesheet" href="/personal.css"><script src="/personal-copy.js" defer></script>' +
    '<style>body{margin:0}.np-legacy .np-site{display:none}</style></head><body><div id="root"><div class="np-site">' + markup + '</div></div>' + legacyLoader(legacyShell) + '</body></html>\n'
}
function write(path, content) {
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, content)
}
const person = { '@type': 'Person', '@id': PERSON_ID, name: NAME, url: PROFILE_URL, jobTitle: 'Founder and President', worksFor: { '@type': 'Organization', name: 'CodeTicks', url: 'https://www.codeticks.com/' }, sameAs: SOCIALS }
export function buildPersonal({ contentDir, outDir, cssPath, copyPath, legacyShell } = {}) {
  contentDir ??= join(ROOT, 'content')
  outDir ??= join(ROOT, '.personal-preview')
  cssPath ??= join(ROOT, 'src/pages/personal/personal.css')
  copyPath ??= join(ROOT, 'public/personal-copy.js')
  const posts = readdirSync(join(contentDir, 'posts')).filter(f => f.endsWith('.md')).map(f => parsePost(f, readFileSync(join(contentDir, 'posts', f), 'utf8'))).filter(Boolean).sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug))
  const archive = loadArchive(contentDir)
  const template = readFileSync(join(contentDir, 'profile.md'), 'utf8').trim()
  if (template.split('{{writing}}').length !== 2) throw new Error('Profile requires exactly one {{writing}} token')
  const homeMd = template.replace('{{writing}}', articleList(posts, archive, 5) + (posts.length > 5 ? '\n\n[All writing](' + ORIGIN + '/writing/)' : '')) + '\n'
  const writingMd = '# Writing\n\n' + articleList(posts, archive) + '\n'
  const home = layout({ body: renderMarkdown(homeMd), markdown: homeMd, canonical: PROFILE_URL, markdownPath: '/index.md' })
  const homePage = page({ title: NAME + ' — AI, work and writing', description: DESCRIPTION, canonical: PROFILE_URL, markdownPath: '/index.md', markup: home, schema: { '@context': 'https://schema.org', '@type': 'ProfilePage', url: PROFILE_URL, mainEntity: person }, legacyShell })
  const writingUrl = ORIGIN + '/writing/'
  const writingPage = page({ title: 'Writing — ' + NAME, description: 'Articles by Nik Patel on AI, engineering, entrepreneurship, and practical experiments.', canonical: writingUrl, markdownPath: '/writing/index.md', markup: layout({ body: renderMarkdown(writingMd), markdown: writingMd, canonical: writingUrl, markdownPath: '/writing/index.md' }), schema: { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Writing', url: writingUrl, author: person, mainEntity: { '@type': 'ItemList', itemListElement: posts.map((p, index) => ({ '@type': 'ListItem', position: index + 1, url: p.canonical, name: p.title })) } } })
  mkdirSync(outDir, { recursive: true })
  // This directory is owned by this generator. Remove stale article files on unpublish.
  rmSync(join(outDir, 'writing'), { recursive: true, force: true })
  write(join(outDir, 'index.html'), homePage)
  write(join(outDir, 'index.md'), homeMd)
  write(join(outDir, 'writing/index.html'), writingPage)
  write(join(outDir, 'writing/index.md'), writingMd)
  copyFileSync(cssPath, join(outDir, 'personal.css'))
  copyFileSync(copyPath, join(outDir, 'personal-copy.js'))
  for (const p of posts) {
    const articleMarkup = '<h1>' + H(p.title) + '</h1><p class="np-article-meta">By <a href="/">' + NAME + '</a> · <time datetime="' + p.date + '">' + p.date + '</time>' + (p.updated !== p.date ? ' · Updated <time datetime="' + p.updated + '">' + p.updated + '</time>' : '') + '</p><p>' + H(p.description) + '</p>' + p.html
    const pathname = '/writing/' + p.slug + '/index.md'
    const schema = { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: p.description, datePublished: p.date, dateModified: p.updated, author: person, mainEntityOfPage: p.canonical, url: p.canonical, keywords: p.tags }
    const markup = layout({ body: articleMarkup, markdown: p.markdown, markdownPath: pathname, canonical: p.canonical, article: true })
    write(join(outDir, 'writing', p.slug, 'index.html'), page({ title: p.title + ' — ' + NAME, description: p.description, canonical: p.canonical, markdownPath: pathname, markup, schema, kind: 'article' }))
    write(join(outDir, 'writing', p.slug, 'index.md'), p.markdown)
  }
  const catalog = {
    schemaVersion: 1,
    site: ORIGIN, author: { name: NAME, url: PROFILE_URL, links: SOCIALS },
    profile: { title: NAME, url: PROFILE_URL, markdown: PROFILE_URL + 'index.md', description: DESCRIPTION },
    writing: { url: writingUrl, markdown: writingUrl + 'index.md', feed: ORIGIN + '/feed.xml' },
    articles: posts.map(p => ({ slug: p.slug, title: p.title, summary: p.description, published: p.date, updated: p.updated, tags: p.tags, author: NAME, url: p.canonical, markdown: p.markdownUrl, citation: p.citation })),
    archiveReferences: archive.map(p => ({ title: p.title, date: p.date, url: p.url, linkStatus: p.linkStatus })),
  }
  write(join(outDir, 'content.json'), JSON.stringify(catalog, null, 2) + '\n')
  const llms = '# ' + NAME + '\n\n> ' + DESCRIPTION + '\n\n## Profile and work\n\n- [Profile in Markdown](' + ORIGIN + '/index.md): background, work, interests, and contact.\n- [Writing index](' + writingUrl + 'index.md): published writing and marked archive references.\n- [Content catalog](' + ORIGIN + '/content.json): article URLs, authorship, dates, tags, and citation metadata.\n- [RSS feed](' + ORIGIN + '/feed.xml): locally published articles.\n\n## Published articles\n\n' +
    (posts.length ? posts.map(p => '- [' + MD(p.title) + '](' + p.markdownUrl + '): ' + p.date + ' — ' + MD(p.description)).join('\n') : 'No local articles published yet. See the writing index for earlier references.') +
    '\n\n## Optional\n\n- [Full Markdown collection](' + ORIGIN + '/llms-full.txt): profile and locally published articles. Cite original canonical pages rather than this collection.\n'
  write(join(outDir, 'llms.txt'), llms)
  write(join(outDir, 'llms-full.txt'), homeMd + '\n' + posts.map(p => '---\n\nCanonical: ' + p.canonical + '\n\n' + p.markdown).join('\n'))
  const paths = [{ url: PROFILE_URL }, { url: writingUrl }, ...posts.map(p => ({ url: p.canonical, updated: p.updated }))]
  write(join(outDir, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + paths.map(p => '<url><loc>' + H(p.url) + '</loc>' + (p.updated ? '<lastmod>' + p.updated + '</lastmod>' : '') + '</url>').join('') + '</urlset>\n')
  const items = posts.map(p => '<item><title>' + H(p.title) + '</title><link>' + H(p.canonical) + '</link><guid isPermaLink="true">' + H(p.canonical) + '</guid><description>' + H(p.description) + '</description><pubDate>' + new Date(p.date + 'T00:00:00Z').toUTCString() + '</pubDate><dc:creator>' + NAME + '</dc:creator>' + p.tags.map(t => '<category>' + H(t) + '</category>').join('') + '</item>')
  write(join(outDir, 'feed.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/"><channel><title>Nik Patel — Writing</title><link>' + writingUrl + '</link><description>' + H(DESCRIPTION) + '</description><language>en-us</language><atom:link href="' + ORIGIN + '/feed.xml" rel="self" type="application/rss+xml"/>' + items.join('') + '</channel></rss>\n')
  write(join(outDir, 'robots.txt'), 'User-agent: *\nAllow: /\n\nSitemap: ' + ORIGIN + '/sitemap.xml\n')
  return { homeMarkup: home, homeMd, homePage, posts, archive, catalog }
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const mode = process.argv[2]
  if (mode === '--prepare') {
    const outDir = join(ROOT, '.personal-preview')
    const result = buildPersonal({ outDir })
    write(join(ROOT, 'src/pages/personal/home.html'), '<!-- Generated by npm run content:build. Edit content/profile.md instead. -->\n' + result.homeMarkup + '\n')
    console.log('Generated preview and ' + result.posts.length + ' published articles.')
  } else if (mode === '--finalize') {
    const outDir = join(ROOT, 'dist')
    const original = join(outDir, 'index.html')
    if (!existsSync(original)) throw new Error('Run Vite build first')
    const legacyShell = readFileSync(original, 'utf8')
    // Legacy SPA continues to be served on fallback routes. Public legal
    // files are never rewritten. The original shell is retained explicitly.
    write(join(outDir, 'legacy.html'), legacyShell)
    const result = buildPersonal({ outDir, legacyShell })
    console.log('Generated crawlable homepage, writing pages, and discovery files (' + result.posts.length + ' articles).')
  } else {
    console.error('Usage: node scripts/build-personal-site.mjs --prepare|--finalize')
    process.exit(1)
  }
}
