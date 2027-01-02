import { artwork, signoff } from '../design-system/src/identity.mjs'
import { contactMarkdown } from '../design-system/src/design/profile.mjs'
import { contactComponent, contactTextLabel } from '../design-system/src/design/contact.mjs'
import { destinationLinks } from '../design-system/src/design/navigation.mjs'
import { actions, pageActions, readingList } from '../design-system/src/design/entry.mjs'
import { linkPreviews } from './previews.mjs'
import { collectionFilm, filmPreview } from '../design-system/src/design/film-preview.mjs'
import { photoGallery } from '../design-system/src/design/photography.mjs'
import { studyRenderer } from '../design-system/src/design/study.mjs'
import { strawberryStudy } from '../design-system/src/design/strawberry.mjs'
import { tokenCSS } from '../design-system/src/design/tokens.mjs'
import { firstLine } from '../design-system/src/writing.mjs'
import { entriesFrom, subject } from './collections.mjs'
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
      paragraph: studyRenderer({imageExample:strawberryStudy}).paragraph,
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
// The design guide stays separate. Production only copies the assets it uses.
function publishAssets(outDir) {
  const source = join(ROOT, 'design-system/public')
  for (const name of ['kite.webp','style.css','entry.css','navigation.css','study.css',
    'film.css','film.js','copy.js','contact.js','entry.js','study.js','kite-motion.js','photography.css','photography.js']) {
    copyFileSync(join(source, name), join(outDir, name))
  }
  const credits = [readFileSync(join(source, 'credits.txt'), 'utf8')]
  for (const [family, file] of [['newsreader','news'], ['dm-sans','sans']]) {
    const folder = join(ROOT, 'node_modules/@fontsource-variable', family)
    copyFileSync(join(folder, 'files', family + '-latin-standard-normal.woff2'), join(outDir, file + '.woff2'))
    credits.push(readFileSync(join(folder, 'LICENSE'), 'utf8'))
  }
  write(join(outDir, 'credits.txt'), credits.join('\n\n'))
  write(join(outDir, 'tokens.css'), tokenCSS)
}

function legacyLoader(legacyShell) {
  if (!legacyShell) return ''
  const entry = [...legacyShell.matchAll(/<script\s[^>]*type="module"[^>]*src="([^"]+)"[^>]*><\/script>/g)].map(m => m[1])
  const sheets = [...legacyShell.matchAll(/<link\s[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g)].map(m => m[1])
  if (entry.length !== 1 || !entry[0].startsWith('/assets/')) throw new Error('Vite entry script not found: cannot preserve legacy routes')
  return '<script type="module">if(!["/","/index.html"].includes(location.pathname)){' +
    'document.body.className="";document.querySelectorAll("[data-np-meta]").forEach(el=>el.remove());' +
    'document.body.replaceChildren(Object.assign(document.createElement("div"),{id:"root"}));for(const href of ' +
    J(sheets) + '){const link=document.createElement("link");link.rel="stylesheet";link.href=href;document.head.append(link)}await import(' + J(entry[0]) + ')}</script>'
}
function page({ title, description, canonical, markdownPath, markup, schema, legacyShell, kind = 'website', home = false }) {
  const styles = ['tokens', 'style']
  const scripts = ['contact']
  if (home) { styles.push('navigation'); scripts.push('kite-motion') }
  else if (markup.includes('class="copy"')) scripts.push('copy')
  if (markup.includes('class="reading-list"') || markup.includes('class="page-actions"')) { styles.push('entry'); scripts.push('entry') }
  if (markup.includes('class="film-preview"')) { styles.push('film'); scripts.push('film') }
  if (markup.includes('class="study"')) { styles.push('study'); scripts.push('study') }
  const gallery = schema['@type'] === 'ImageGallery'
  const cover = gallery ? schema.image[0] : schema.image
  if (gallery) { styles.push('photography'); scripts.push('photography') }
  return '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">' +
    '<title>' + H(title) + '</title><meta name="description" content="' + H(description) + '" data-np-meta>' +
    '<link rel="canonical" href="' + H(canonical) + '" data-np-meta><meta name="theme-color" content="#ffffff">' +
    '<meta property="og:title" content="' + H(title) + '" data-np-meta><meta property="og:description" content="' + H(description) + '" data-np-meta><meta property="og:type" content="' + H(kind) + '" data-np-meta><meta property="og:url" content="' + H(canonical) + '" data-np-meta>' +
    (cover ? '<meta property="og:image" content="' + H(cover.contentUrl) + '" data-np-meta><meta property="og:image:alt" content="' + H(cover.description) + '" data-np-meta>' +
      '<meta property="og:image:width" content="' + cover.width + '" data-np-meta><meta property="og:image:height" content="' + cover.height + '" data-np-meta>' +
      '<meta name="twitter:image" content="' + H(cover.contentUrl) + '" data-np-meta><meta name="twitter:image:alt" content="' + H(cover.description) + '" data-np-meta>' : '') +
    '<meta name="twitter:card" content="' + (cover ? 'summary_large_image' : 'summary') + '" data-np-meta><link rel="alternate" type="text/markdown" href="' + H(ORIGIN + markdownPath) + '" data-np-meta>' +
    '<link rel="alternate" type="application/rss+xml" title="Nik Patel — Writing" href="' + ORIGIN + '/feed.xml" data-np-meta>' +
    '<script type="application/ld+json" data-np-meta>' + J(schema) + '</script>' +
    '<link rel="preload" as="font" type="font/woff2" crossorigin href="/news.woff2">' +
    styles.map(file => '<link data-np-meta rel="stylesheet" href="/' + file + '.css">').join('') +
    '</head><body class="' + (home ? 'landing' : 'interior') + '">' + markup + legacyLoader(legacyShell) +
    scripts.map(file => '<script type="module" src="/' + file + '.js"></script>').join('') + '</body></html>\n'
}

function readingPage({ body, route, dialog = '', article = false, back, actionTitle }) {
  const gallery = route === '/photography/'
  if (article) back = {route:'/writing/',title:'Blog'}
  if (route === '/work/' || gallery) back = {route:'/pursuits/',title:'Pursuits'}
  const parent = back ? '<a href="' + H(back.route) + '">' + H(back.title) + '</a>' : ''
  const tools = actionTitle ? pageActions(actionTitle,route) :
    '<a class="copy" href="' + route + 'index.md" aria-live="polite">' + (route === '/contact/' ? contactTextLabel : 'Markdown') + '</a>'
  return '<main class="reading' + (gallery ? ' photography' : '') + '"><header><a class="return" href="/">Nik Patel</a>' + parent + '</header>' +
    '<article>' + body + (article ? signoff : '') + '</article>' +
    '<footer>' + tools +
    (dialog ? '<a href="/contact/">Contact</a>' : '') + '</footer></main>' + dialog
}
function write(path, content) {
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, content)
}
const person = { '@type': 'Person', '@id': PERSON_ID, name: NAME, url: PROFILE_URL, jobTitle: 'Founder and President', worksFor: { '@type': 'Organization', name: 'CodeTicks', url: 'https://www.codeticks.com/' }, sameAs: SOCIALS }
export function buildPersonal({ contentDir, outDir, legacyShell } = {}) {
  contentDir ??= join(ROOT, 'content')
  outDir ??= join(ROOT, '.personal-preview')
  const read = name => readFileSync(join(contentDir, name + '.md'), 'utf8').replaceAll('\r\n','\n').trim()
  const posts = readdirSync(join(contentDir, 'posts')).filter(f => f.endsWith('.md')).map(f => parsePost(f, read('posts/' + f.slice(0, -3)))).filter(Boolean).sort((a,b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug))
  const archive = loadArchive(contentDir)
  const template = read('profile')
  if (template.split('{{writing}}').length !== 2) throw new Error('Profile requires exactly one {{writing}} token')
  renderMarkdown(template)
  const contact = contactMarkdown(template)
  const { details, dialog } = contactComponent(contact)
  const links = [['Blog','/writing/'],['Lens','/lens/'],['Pursuits','/pursuits/'],['Contact','/contact/']]
  const navMd = links.map(([label,url]) => '[' + label + '](' + ORIGIN + url + ')').join(' · ')
  const profile = template.replace('{{writing}}', articleList(posts, archive, 5) + (posts.length > 5 ? '\n\n[All writing](' + ORIGIN + '/writing/)' : ''))
  const homeMd = profile.replace('\n\n## ', '\n\n' + navMd + '\n\n## ') + '\n'
  const intro = template.split('\n\n').slice(0,2).join('\n\n')
  const home = '<main class="home">' + artwork(renderMarkdown(read('roots'), {maxH1:0}), {signed:true}) +
    '<div class="intro">' + renderMarkdown(intro) + '</div>' + destinationLinks(links) + '</main>' + dialog
  const homePage = page({title:NAME, description:DESCRIPTION, canonical:PROFILE_URL, markdownPath:'/index.md', home:true, markup:home,
    schema:{'@context':'https://schema.org','@type':'ProfilePage', url:PROFILE_URL, mainEntity:person}, legacyShell})
  mkdirSync(outDir, {recursive:true})
  publishAssets(outDir)
  write(join(outDir,'index.html'),homePage)
  write(join(outDir,'index.md'),homeMd)
  const sections = []
  const collected = new Set()
  const previewFor = linkPreviews(contentDir,outDir)
  function publish({ route, title, description, body, md, type = 'WebPage', data = {}, back, standalone = false }) {
    const canonical = ORIGIN + route
    const article = type === 'BlogPosting'
    const markup = readingPage({body,route,dialog:route === '/contact/' ? '' : dialog,article,back,actionTitle:article || standalone ? title : ''})
    const schema = {'@context':'https://schema.org','@type':type,name:title,url:canonical,author:person,...data}
    const preview = type === 'ImageGallery' ? null : previewFor(route)
    if (preview) {
      schema.image = {'@type':'ImageObject',contentUrl:ORIGIN+preview.src,description:preview.alt,width:1200,height:630}
    }
    const markupPage = page({title:title + ' · ' + NAME,description,canonical,markdownPath:route + 'index.md',markup,schema,kind:article?'article':'website'})
    write(join(outDir,route,'index.html'),markupPage)
    write(join(outDir,route,'index.md'),md.trim() + '\n')
    if (!article) sections.push({title, url:canonical, markdown:canonical + 'index.md',description})
  }
  // Own only generated directories. Unpublishing must remove each stale Markdown file too.
  for (const dir of ['writing','pursuits','lens','photography','previews']) rmSync(join(outDir, dir), {recursive:true,force:true})
  const itemList = items => ({'@type':'ItemList',itemListElement:items.map((item,i) =>
    ({'@type':'ListItem',position:i+1,url:item.url,name:item.title}))})
  const writingUrl = ORIGIN + '/writing/'
  const blogEntries = posts.map(p => ({slug:p.slug,title:p.title,href:'/writing/' + p.slug + '/',first:firstLine(p.body),mark:subject('posts',p.slug)}))
  const blog = readingList({title:'Blog',items:blogEntries,collection:'/writing/',links:true,outDir})
  const older = archive.filter(entry => entry.linkStatus === 'verified')
  const previous = older.length ? renderMarkdown('## Earlier writing\n\n' + older.map(a => '- [' + MD(a.title) + '](' + a.url + ')').join('\n')) : ''
  publish({route:'/writing/', title:'Blog', type:'CollectionPage', description:'Essays by Nik Patel on AI, engineering and the things he practices.',
    body:blog.html + previous + (blogEntries.length || older.length ? '' : '<p>New articles will appear here.</p>'),
    md:'# Blog\n\n' + articleList(posts,archive),data:{mainEntity:itemList(posts.map(p=>({title:p.title,url:p.canonical})))}})
  for (const p of posts) {
    const date = '<time datetime="' + p.date + '">' + p.date + '</time>' + (p.updated !== p.date ? ' · Updated <time datetime="' + p.updated + '">' + p.updated + '</time>' : '')
    publish({route:'/writing/' + p.slug + '/',title:p.title,description:p.description,md:p.markdown,type:'BlogPosting',
      body:'<h1>' + H(p.title) + '</h1><p class="byline">By Nik Patel · ' + date + '</p>' + p.html,
      data:{headline:p.title,description:p.description,datePublished:p.date,dateModified:p.updated,mainEntityOfPage:p.canonical,keywords:p.tags}})
  }
  const films = JSON.parse(readFileSync(join(contentDir,'films.json'),'utf8'))
  for (const [folder,title,description] of [
    ['lens','Through my lens','How Nik Patel thinks about care, leadership, simplicity and the results of AI work.'],
    ['pursuits','Pursuits','Nik Patel’s work, tinkering, Lumen, Garba, running, photography, flying as a private pilot and DJing.']
  ]) {
    const route = '/' + folder + '/'
    const video = []
    const entries = entriesFrom(folder,contentDir).map(item => {
      const lead = renderMarkdown(item.body,{maxH1:0})
      const entry = {...item,mark:subject(folder,item.slug)}
      const film = folder === 'pursuits' && Object.hasOwn(films,item.slug) && films[item.slug]
      if (film) {
        for (const path of [film.href,film.poster]) {
          if (!existsSync(join(ROOT,'public',path))) throw Error('Missing film asset '+path)
        }
        const clip = {'@type':'VideoObject',name:film.title,description:film.description,author:person,
          contentUrl:ORIGIN+film.href,thumbnailUrl:ORIGIN+film.poster,duration:'PT'+film.seconds+'S'}
        video.push(clip)
        if (!film.story) {
          entry.film = collectionFilm(film,ORIGIN)
          return entry
        }
        if (typeof film.story !== 'string' || !slugPattern.test(film.story)) throw Error('Invalid film story slug')
        // Keep the existing collection anchor, compact player and portable transcript.
        // A separate document for each subject lets a link unfurl without JavaScript.
        const topic = route + item.slug + '/'
        const story = topic + film.story + '/'
        entry.permalink = topic
        clip.url = ORIGIN + story
        entry.film = collectionFilm(film,ORIGIN,{tools:actions(film.title,story,story+'index.md')})
        const link = '['+MD(film.title)+']('+clip.url+')'
        // The collection already carries the lead-in and the complete transcript.
        collected.add(ORIGIN+topic)
        collected.add(clip.url)
        // Introduce the pursuit in its own words. Reserve the film opening for the player.
        const topicIntro = film.topicDescription?.trim()
        const overview = topicIntro ? '<p>'+H(topicIntro)+'</p>' : lead
        const topicMd = topicIntro ? '# '+MD(item.title)+'\n\n'+MD(topicIntro) : item.md
        publish({route:topic,title:item.title,description:topicIntro || firstLine(item.body),type:'CollectionPage',standalone:true,
          body:'<h1>'+H(item.title)+'</h1>'+overview+filmPreview({...film,href:story},'collection'),
          md:topicMd+'\n\n'+link,data:{mainEntity:itemList([{title:film.title,url:clip.url}])},back:{route,title}})
        const full = collectionFilm(film,ORIGIN,{context:'story'})
        publish({route:story,title:film.title,description:firstLine(item.body),standalone:true,
          body:'<h1>'+H(film.title)+'</h1>'+lead+full.html,
          md:'# '+MD(film.title)+'\n\n'+item.body+'\n\n'+full.md,
          data:{mainEntity:clip},back:{route:topic,title:item.title}})
      }
      return entry
    })
    const result = readingList({title,items:entries,collection:route,outDir})
    publish({route,title,description,md:result.md,body:result.html,type:'CollectionPage',
      data:{...(video.length ? {video} : {}),mainEntity:itemList(entries.map(item => ({title:item.title,url:ORIGIN + (item.permalink || route + '#' + item.slug)})))}})
  }
  const studies = JSON.parse(readFileSync(join(contentDir,'photography.json'),'utf8'))
  const gallery = photoGallery(studies)
  // Ship only the named web copies, never a directory of originals.
  mkdirSync(join(outDir,'photography'), {recursive:true})
  const image = studies.flatMap(study=>study.frames).map(({src,alt,width,height})=>{
    if (!/^\/photography\/[a-z0-9-]+\.(?:jpg|webp|avif)$/.test(src)) throw Error('Invalid photography asset ' + src)
    copyFileSync(join(contentDir,src),join(outDir,src))
    return {'@type':'ImageObject',contentUrl:ORIGIN + src,description:alt,width,height,creator:{'@id':PERSON_ID}}
  })
  publish({route:'/photography/',title:'Photography',type:'ImageGallery',
    description:'Photographs by Nik Patel, with field notes on light, distance and time.',
    body:'<h1>Photography</h1>' + gallery.html,
    md:'# Photography\n\n' + gallery.md.replaceAll('](/photography/','](' + ORIGIN + '/photography/'),
    data:{image}})
  const work = read('work')
  publish({route:'/work/',title:'Work',description:firstLine(work),body:renderMarkdown(work),md:work})
  publish({route:'/contact/',title:'Contact',description:'Email Nik Patel or find him on LinkedIn, X and GitHub.',type:'ContactPage',body:'<h1>Contact</h1>' + details,md:contact})
  const catalog = {
    schemaVersion: 1, sections,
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
  const readingIndex = sections.filter(s => s.url !== writingUrl).map(s => '- [' + s.title + '](' + s.markdown + '): ' + s.description).join('\n')
  write(join(outDir, 'llms.txt'), llms.replace('## Published articles','## More from Nik\n\n' + readingIndex + '\n\n## Published articles'))
  write(join(outDir, 'llms-full.txt'), homeMd + '\n' + sections.filter(s => s.url !== writingUrl && !collected.has(s.url)).map(s => readFileSync(join(outDir,new URL(s.markdown).pathname),'utf8')).join('\n') + '\n' + posts.map(p => '---\n\nCanonical: ' + p.canonical + '\n\n' + p.markdown).join('\n'))
  const paths = [{ url: PROFILE_URL }, ...sections.map(s => ({ url: s.url })), ...posts.map(p => ({ url: p.canonical, updated: p.updated }))]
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
