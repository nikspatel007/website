import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cpSync, mkdirSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildPersonal, parsePost, renderMarkdown, ORIGIN } from './build-personal-site.mjs'

const root = fileURLToPath(new URL('..', import.meta.url))
const fixture = `---
title: "Reliable agents: what I learned"
description: "A practical experiment with a review step."
date: "2026-12-30"
updated: "2027-01-01"
tags: [ai, agents]
draft: false
---

## Results

Here is **the evidence** and [the repository](https://github.com/nikspatel007).

| Step | Result |
| --- | --- |
| Review | Passed |

\`\`\`js
console.log("<safe code>")
\`\`\`

- Item one
- Item two
`
const draft = fixture.replace('draft: false', 'draft: true').replace('Reliable agents: what I learned', 'DRAFT_SECRET_DO_NOT_PUBLISH')
test('publish is explicit; validates dates, slugs, tags, and headings', () => {
  assert.equal(parsePost('draft.md', draft), null)
  assert.throws(() => parsePost('bad.md', fixture.replace('draft: false', 'draft: no')))
  assert.throws(() => parsePost('bad.md', fixture.replace('2026-12-30', '2026-02-30')))
  assert.throws(() => parsePost('../oops.md', fixture))
  assert.throws(() => parsePost('bad.md', fixture.replace('tags: [ai, agents]', 'tags: ai')))
  assert.throws(() => parsePost('bad.md', fixture.replace('## Results', '# Results')))
  const post = parsePost('reliable-agents.md', fixture)
  assert.equal(post.canonical, ORIGIN + '/writing/reliable-agents/')
  assert.equal(post.markdownUrl, post.canonical + 'index.md')
  assert.match(post.html, /<strong>the evidence<\/strong>/)
  assert.match(post.html, /<table>/)
  assert.match(post.html, /<pre><code/)
  assert.match(post.markdown, /^# Reliable agents/)
})
test('rejects raw HTML and unsafe links; unique heading ids', () => {
  for (const input of ['<script>alert(1)</script>', '[bad](javascript:alert%281%29)', '![bad](data:text/html,x)', '[bad](//evil.example)']) {
    assert.throws(() => renderMarkdown(input), /Raw HTML|Unsafe/)
  }
  const html = renderMarkdown('## A\n\n## A\n\n## A-2\n\n## A')
  assert.equal(new Set([...html.matchAll(/id="([^"]+)"/g)].map(x => x[1])).size, 4)
  assert.match(renderMarkdown('[ok](https://example.com/a)\n\n[internal](/writing/)'), /href="https:\/\/example.com\/a"/)
})
test('one Markdown file generates HTML, Markdown, feeds, sitemap, catalog and agent index; drafts never enter any output', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'nik-content-'))
  const contentDir = join(tmp, 'content')
  const outDir = join(tmp, 'out')
  try {
    cpSync(join(root, 'content'), contentDir, { recursive: true })
    // Keep the fixture independent of real posts, including the first one.
    rmSync(join(contentDir, 'posts'), { recursive: true })
    mkdirSync(join(contentDir, 'posts'))
    writeFileSync(join(contentDir, 'posts/reliable-agents.md'), fixture)
    writeFileSync(join(contentDir, 'posts/draft.md'), draft)
    const result = buildPersonal({ contentDir, outDir })
    assert.equal(result.posts.length, 1)
    const html = readFileSync(join(outDir, 'writing/reliable-agents/index.html'), 'utf8')
    const md = readFileSync(join(outDir, 'writing/reliable-agents/index.md'), 'utf8')
    assert.match(html, /<h1>Reliable agents: what I learned<\/h1>/)
    assert.match(html, /"@type":"BlogPosting"/)
    assert.match(html, /"datePublished":"2026-12-30"/)
    assert.ok(html.includes('data-action="copy" href="/writing/reliable-agents/index.md"'))
    assert.ok(html.includes('data-action="share" href="/writing/reliable-agents/"'))
    assert.ok(html.includes('src="/entry.js"'))
    assert.equal(md,result.posts[0].markdown)
    const indexHtml = readFileSync(join(outDir, 'index.html'), 'utf8')
    assert.match(indexHtml, /<h1 id="nik-patel">Nik Patel<\/h1>/)
    assert.match(indexHtml, /"@type":"ProfilePage"/)
    const catalog = JSON.parse(readFileSync(join(outDir, 'content.json'), 'utf8'))
    assert.equal(catalog.articles.length, 1)
    assert.equal(catalog.articles[0].markdown, ORIGIN + '/writing/reliable-agents/index.md')
    assert.equal(catalog.archiveReferences[0].linkStatus, 'unverified')
    for (const file of ['index.html','index.md','writing/index.html','writing/index.md','llms.txt','llms-full.txt','content.json','sitemap.xml','feed.xml','robots.txt']) {
      const text = readFileSync(join(outDir, file), 'utf8')
      assert.ok(!text.includes('DRAFT_SECRET_DO_NOT_PUBLISH'), file)
    }
    for (const file of ['llms.txt','content.json','sitemap.xml','feed.xml']) {
      assert.match(readFileSync(join(outDir, file), 'utf8'), /writing\/reliable-agents\//)
    }
    assert.ok(!existsSync(join(outDir, 'writing/draft/index.html')))
    writeFileSync(join(contentDir, 'posts/reliable-agents.md'), fixture.replace('draft: false', 'draft: true'))
    buildPersonal({ contentDir, outDir })
    assert.ok(!existsSync(join(outDir, 'writing/reliable-agents/index.html')), 'unpublishing clears stale output')
    assert.equal(JSON.parse(readFileSync(join(outDir, 'content.json'), 'utf8')).articles.length, 0)
  } finally { rmSync(tmp, { recursive: true, force: true }) }
})
test('legacy fallback preserves the original Vite dependency entry without loading it on homepage', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'nik-legacy-'))
  try {
    const result = buildPersonal({ outDir: tmp, legacyShell: '<script type="module" crossorigin src="/assets/index-test.js"></script><link rel="stylesheet" crossorigin href="/assets/index-test.css">' })
    assert.match(result.homePage, /if\(!\["\/","\/index.html"\].includes\(location.pathname\)\)/)
    assert.match(result.homePage, /await import\("\/assets\/index-test.js"\)/)
    assert.match(result.homePage, /"\/assets\/index-test.css"/)
  } finally { rmSync(tmp, { recursive: true, force: true }) }
})

test('photography ships complete HTML, portable Markdown and only the listed images', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'nik-gallery-'))
  const contentDir = join(tmp,'content')
  const outDir = join(tmp,'dist')
  const read = path => readFileSync(join(outDir,path),'utf8')
  try {
    cpSync(join(root,'content'),contentDir,{recursive:true})
    const studies = JSON.parse(readFileSync(join(contentDir,'photography.json'),'utf8'))
    const frames = studies.flatMap(s=>s.frames)
    writeFileSync(join(contentDir,'photography/unlisted.jpg'),'unlisted')
    buildPersonal({contentDir,outDir})
    const html = read('photography/index.html')
    const md = read('photography/index.md')
    const schema = JSON.parse(html.match(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/)[1])
    assert.equal(schema['@type'],'ImageGallery')
    assert.equal(schema.image.length,frames.length)
    assert.ok(frames.length>2)
    assert.deepEqual([...html.matchAll(/<img src="([^"]+)"/g)].map(m=>m[1]),frames.map(f=>f.src))
    assert.equal(html.split('class="photo-technique"').length-1,studies.filter(s=>s.technique).length)
    assert.match(html,/property="og:image" content="https:\/\/nik-patel\.com\/photography\//)
    assert.match(html,/href="\/pursuits\/"/)
    assert.doesNotMatch(html+md,/icloud\.com|data:image|file:\/\//i)
    for (const [i,frame] of frames.entries()) {
      assert.equal(schema.image[i].contentUrl,ORIGIN+frame.src)
      assert.equal(schema.image[i].description,frame.alt)
      assert.ok(md.includes(']('+ORIGIN+frame.src+')'))
      assert.deepEqual(readFileSync(join(outDir,frame.src)),readFileSync(join(contentDir,frame.src)))
    }
    assert.ok(!existsSync(join(outDir,'photography/unlisted.jpg')))
    assert.ok(read('llms-full.txt').includes(md.trim()))
    assert.doesNotMatch(read('index.html'),/photography\.(?:css|js|jpg)/)
  } finally { rmSync(tmp,{recursive:true,force:true}) }
})

test('signed homepage, four destinations, entry links and discovery ship without guide controls', () => {
  const outDir = mkdtempSync(join(tmpdir(), 'nik-pages-'))
  const read = path => readFileSync(join(outDir, path), 'utf8')
  try {
    const {catalog} = buildPersonal({outDir})
    const home = read('index.html')
    assert.match(home,/data-breeze/)
    assert.match(home,/class="roots"/)
    assert.ok(home.includes('/nik-signature.webp'))
    assert.doesNotMatch(home, /nik-ink|nav-choices|noindex|mark-study|\/design\//)
    assert.doesNotMatch(read('index.md'), /My roots|Ahmedabad|<svg/)
    const links = [...home.matchAll(/<a href="(.*?)"><svg[^>]+>.*?<\/svg><span>([^<]+)<\/span><\/a>/g)]
    assert.deepEqual(links.slice(0,4).map(m=>m.slice(1)), [['/writing/','Blog'],['/lens/','Lens'],['/pursuits/','Pursuits'],['/contact/','Contact']])
    assert.equal(catalog.sections.length,8)
    for (const section of catalog.sections) {
      const route = new URL(section.url).pathname
      assert.ok(read(route+'index.html').includes('rel="canonical" href="'+section.url+'"'))
      assert.ok(read('sitemap.xml').includes(section.url))
      assert.ok(read('llms.txt').includes(section.markdown))
      assert.ok(read(route+'index.md').startsWith('# '))
    }
    assert.ok(read('writing/index.html').includes('data-essays'))
    assert.match(read('pursuits/index.html'),/href="\/photography\/"/)
    assert.ok(read('pursuits/photography.md').includes('](/photography/)'))
    const pursuits = read('pursuits/index.html')
    const description = catalog.sections.find(s=>s.url===ORIGIN+'/pursuits/').description
    for(const [slug,title,keyword] of [['flying','Pilot','private pilot'],['djing','DJing','DJ']]){
      const entry = read('pursuits/'+slug+'.md')
      assert.ok(entry.startsWith('# '+title+'\n\n'))
      assert.ok(pursuits.includes('class="icon drawing icon-'+slug+'"'))
      const destination=slug==='flying'?'/pursuits/flying/':'/pursuits/#'+slug
      const label=slug==='flying'?'<a href="'+destination+'">'+title+'</a>':title
      assert.ok(pursuits.includes('id="'+slug+'">'+label+'</h2>'))
      assert.ok(pursuits.includes(ORIGIN+destination))
      assert.ok(read('pursuits/index.md').includes('#'+entry.trim()))
      assert.ok(read('llms-full.txt').includes('#'+entry.trim()))
      assert.ok(read('index.md').includes(keyword))
      assert.ok(description.includes(keyword))
      assert.doesNotMatch(entry,/<(?:svg|button|span)/)
    }
    for (const folder of ['lens','pursuits']) {
      const page = read(folder+'/index.html')
      const ids = [...page.split('<dialog')[0].matchAll(/<h2 id="([^"]+)">([^<]+)<\/h2>/g)]
      assert.ok(ids.length)
      for (const [,slug,title] of ids) {
        assert.ok(page.includes('href="/'+folder+'/#'+slug+'"'))
        assert.ok(page.includes('href="/'+folder+'/'+slug+'.md"'))
        assert.ok(read(folder+'/'+slug+'.md').startsWith('# '+title+'\n'))
      }
    }
    for(const post of catalog.articles){
      assert.ok(read('writing/index.html').includes('href="/writing/'+post.slug+'/index.md"'))
      assert.ok(read('feed.xml').includes(post.url))
      assert.ok(read('llms-full.txt').includes(post.url))
    }
    assert.ok(home.includes(read('contact/index.html').match(/<div class="contact-details">.*?<\/div>/s)[0]))
    assert.match(read('contact/index.html'), /href="\/contact\/index.md" aria-live="polite">Email and profiles in plain text<\/a>/)
    assert.match(read('contact/index.md'), /\[([^\]]+@[^\]]+)\]\(mailto:\1\)/)
    assert.ok(!existsSync(join(outDir,'design')))
  } finally {rmSync(outDir,{recursive:true,force:true})}
})

test('The blue loop keeps its viewer between the invitation and the second AI’s answer', () => {
  const filename = '2026-12-06-the-blue-loop.md'
  const { html, markdown } = parsePost(filename, readFileSync(join(root, 'content/posts', filename), 'utf8'))
  const viewer = html.match(/<div id="sketches"><figure class="study">([\s\S]*?)<\/figure>/)
  assert.ok(viewer)
  assert.ok(html.slice(0,viewer.index).includes('Look at the top of the strawberry'))
  assert.ok(html.slice(viewer.index + viewer[0].length).includes('I asked a second AI'))
  const buttons = [...viewer[1].matchAll(/aria-pressed="(true|false)">([^<]+)<\/button>/g)]
  assert.deepEqual(buttons.map(m => m.slice(1)), [['true','Sketch 6'],['false','Sketch 1'],['false','Compare']])
  assert.match(viewer[1], /<summary>Sketch 1<\/summary>/)
  assert.match(viewer[1], /type="range"/)
  assert.match(viewer[1], /<figcaption[^>]*>.*Sketch 1.*“A red pixel heart”.*Sketch 6.*“A red strawberry with green leaves, slightly shifting.”/)
  assert.doesNotMatch(markdown, /<figcaption|<button/)
  assert.match(markdown, /!\[.+\]\(\/lumen-strawberry\.png\)/)
})

test('a local Polished and Raw image pair gets one keyboard-friendly comparison', () => {
  const markup = renderMarkdown('![Drawing](/drawing.svg "Polished")\n![Notes](/notes.svg "Raw")')
  assert.ok(markup.includes('<details class="draft">'))
  assert.equal(markup.split('type="range"').length - 1,1)
  assert.throws(() => renderMarkdown('![Bad](//host/img.svg "Polished")\n![Notes](/notes.svg "Raw")'),/Unsafe/)
})

test('Pilot keeps the flying address and offers Three clicks on request', () => {
  const outDir = mkdtempSync(join(tmpdir(), 'nik-film-'))
  const read = path => readFileSync(join(outDir, path), 'utf8')
  try {
    buildPersonal({outDir})
    const page = read('pursuits/index.html')
    const pilot = page.split('aria-labelledby="flying">')[1].split('</section>')[0]
    const caption = JSON.parse(readFileSync(join(root,'content/films.json'),'utf8')).flying
    const media = ORIGIN + caption.href
    assert.ok(pilot.includes('id="flying"><a href="/pursuits/flying/">Pilot</a></h2>'))
    assert.ok(pilot.includes('data-action="share" href="/pursuits/flying/"'))
    assert.ok(pilot.includes('data-action="copy" href="/pursuits/flying.md"'))
    assert.ok(pilot.includes('data-action="share" href="/pursuits/flying/three-clicks/"'))
    assert.ok(pilot.includes('data-action="copy" href="/pursuits/flying/three-clicks/index.md"'))
    assert.match(pilot, /class="film-preview" data-context="collection" href="\/films\/three-clicks.mp4"/)
    assert.ok(pilot.includes('src="'+caption.poster+'"'))
    assert.ok(pilot.includes('Illustrated film · 21.5 s'))
    assert.ok(pilot.includes('<details class="film-text"><summary>Read the film</summary>'))
    assert.doesNotMatch(pilot.split('<details')[0], /runway|taxiway/i)
    assert.doesNotMatch(pilot, /<video|autoplay|Nik Patel/)
    assert.ok(page.includes('src="/film.js"') && page.includes('href="/film.css"'))
    const schema = JSON.parse(page.match(/ld\+json" data-np-meta>(.*?)<\/script>/)[1])
    assert.equal(schema.video[0].contentUrl,media)
    assert.equal(schema.video[0].duration,'PT21.5S')
    assert.equal(schema.video[0].description,caption.description)
    for (const file of ['pursuits/flying.md','pursuits/index.md','llms-full.txt']) {
      const md = read(file)
      assert.ok(md.includes('[Three clicks]('+media+') · Illustrated film · 21.5 s'))
      assert.ok(md.includes(caption.description))
    }
    for (const file of ['index.html','lens/index.html','writing/index.html','contact/index.html']) {
      assert.doesNotMatch(read(file), /film\.(?:css|js)|three-clicks\.mp4/)
    }
  } finally { rmSync(outDir,{recursive:true,force:true}) }
})

test('Share resolves to the pursuit, film or essay with its own static preview', () => {
  const outDir = mkdtempSync(join(tmpdir(), 'nik-destinations-'))
  const read = file => readFileSync(join(outDir,file),'utf8')
  try {
    buildPersonal({outDir})
    const topic = '/pursuits/flying/'
    const story = topic+'three-clicks/'
    const essay = '/writing/2026-12-06-the-blue-loop/'
    for (const [route,title,asset,alt] of [
      [topic,'Pilot','pilot.png','propeller'],
      [story,'Three clicks','three-clicks.jpg','night'],
      [essay,'The blue loop','blue-loop.png','strawberry'],
    ]) {
      const html = read(route+'index.html')
      const img = '/previews/'+asset
      const url = ORIGIN+route
      const index = read(route===essay?'writing/index.html':'pursuits/index.html')
      assert.ok(index.includes('data-action="share" href="'+route+'" aria-label="Link · '+title+'"'))
      assert.equal(html.split('property="og:image"').length-1,1)
      assert.ok(html.includes('rel="canonical" href="'+url+'"'))
      assert.ok(html.includes('property="og:url" content="'+url+'"'))
      assert.ok(html.includes('property="og:title" content="'+title+' · Nik Patel"'))
      const schema = JSON.parse(html.match(/ld\+json" data-np-meta>(.*?)<\/script>/)[1])
      assert.equal(schema.image.contentUrl,ORIGIN+img)
      assert.ok(schema.image.description.includes(alt))
      for (const tag of ['property="og:image','name="twitter:image']) {
        assert.ok(html.includes(tag+'" content="'+ORIGIN+img+'"'))
        assert.ok(html.includes(tag+':alt" content="'+schema.image.description+'"'))
      }
      assert.match(html, /name="twitter:card" content="summary_large_image"/)
      assert.deepEqual(readFileSync(join(outDir,img)),readFileSync(join(root,'content',img)))
    }
    assert.ok(read(topic+'index.html').includes('data-context="collection" href="'+story+'"'))
    assert.ok(read(story+'index.html').includes('data-context="story" href="/films/three-clicks.mp4"'))
    assert.ok(read(story+'index.html').includes('href="'+topic+'">Pilot</a>'))
    assert.ok(read(story+'index.md').startsWith('# Three clicks\n'))
    assert.ok(read(topic+'index.md').includes(']('+ORIGIN+story+')'))
    assert.equal(read('llms-full.txt').split('My instructor and I timed our night flight').length-1,1)
    assert.doesNotMatch(read('pursuits/index.html'),/property="og:image"/)
    assert.doesNotMatch(read(story+'index.html').split('<script type="application/ld+json"')[0],/runway|taxiway/)
  } finally {rmSync(outDir,{recursive:true,force:true})}
})

test('Unpublishing a story removes its preview without losing the collection or player', () => {
  const tmp=mkdtempSync(join(tmpdir(),'nik-previews-'))
  const contentDir=join(tmp,'content'),outDir=join(tmp,'out')
  try {
    cpSync(join(root,'content'),contentDir,{recursive:true})
    writeFileSync(join(contentDir,'previews/unlisted.png'),'unused')
    buildPersonal({contentDir,outDir})
    assert.ok(!existsSync(join(outDir,'previews/unlisted.png')))
    const source=join(contentDir,'films.json')
    const films=JSON.parse(readFileSync(source,'utf8'))
    delete films.flying.story
    writeFileSync(source,JSON.stringify(films))
    buildPersonal({contentDir,outDir})
    assert.ok(!existsSync(join(outDir,'pursuits/flying/')))
    assert.ok(!existsSync(join(outDir,'previews/three-clicks.jpg')))
    assert.ok(!existsSync(join(outDir,'previews/pilot.png')))
    const page=readFileSync(join(outDir,'pursuits/index.html'),'utf8')
    assert.ok(page.includes('data-action="share" href="/pursuits/#flying"'))
    assert.ok(page.includes('href="/films/three-clicks.mp4"'))
    const config=join(contentDir,'previews.json')
    writeFileSync(config,JSON.stringify({'/pursuits/':{src:'/previews/../private.png',alt:'Example'}}))
    assert.throws(()=>buildPersonal({contentDir,outDir}),/Check the link preview/)
  } finally {rmSync(tmp,{recursive:true,force:true})}
})

test('Standalone reading tools share and copy the open destination once, after the story', () => {
  const outDir = mkdtempSync(join(tmpdir(), 'nik-page-actions-'))
  const read = path => readFileSync(join(outDir, path),'utf8')
  try {
    const {catalog}=buildPersonal({outDir})
    const topic='/pursuits/flying/',story=topic+'three-clicks/'
    const sources=[topic, story, ...catalog.articles.map(post=>new URL(post.url).pathname)]
    for(const route of sources){
      const html=read(route+'index.html'), footer=html.split('<footer>')[1].split('</footer>')[0]
      assert.equal((html.match(/data-action="share"/g)??[]).length,1,route)
      assert.equal((html.match(/data-action="copy"/g)??[]).length,1,route)
      assert.equal((html.match(/class="entry-sheet"/g)??[]).length,1,route)
      assert.ok(footer.includes('data-action="share" href="'+route+'"'))
      assert.ok(footer.includes('data-action="copy" href="'+route+'index.md"'))
      assert.ok(footer.includes('href="/contact/"'))
      assert.ok(html.includes('src="/entry.js"')&&html.includes('href="/entry.css"'))
      assert.doesNotMatch(html, /class="copy"|src="\/copy.js"/)
      assert.ok(html.indexOf('</article>')<html.indexOf('<footer>'))
      assert.ok(read(route+'index.md').startsWith('# '))
    }
    for(const path of ['writing/','pursuits/','lens/']){
      const html=read(path+'index.html')
      assert.ok(html.includes('<a class="copy" href="/'+path+'index.md"'))
      assert.ok(html.includes('src="/copy.js"'))
    }
    const films=JSON.parse(readFileSync(join(root,'content/films.json'),'utf8'))
    const lead=readFileSync(join(root,'content/pursuits/flying.md'),'utf8').trim().split('\n\n')[1]
    for(const ext of ['html','md']){
      const pilot=read(topic+'index.'+ext)
      assert.ok(pilot.includes(films.flying.topicDescription))
      assert.ok(!pilot.includes(lead))
      assert.ok(read(story+'index.'+ext).includes(lead))
      assert.ok(read('pursuits/index.'+ext).includes(lead))
    }
  } finally {rmSync(outDir,{recursive:true,force:true})}
})

test('Multiple films stay distinct across the pursuit, story pages, feed and unpublishing',()=>{
  const temp=mkdtempSync(join(tmpdir(),'nik-series-'))
  const contentDir=join(temp,'content'),outDir=join(temp,'dist')
  const read=path=>readFileSync(join(outDir,path),'utf8')
  try{
    cpSync(join(root,'content'),contentDir,{recursive:true})
    const path=join(contentDir,'films.json')
    const settings=JSON.parse(readFileSync(path,'utf8'))
    const first=settings.flying
    const second={...first,title:'Second fixture',story:'second',lead:'Only the second introduction.',description:'Second transcript.'}
    const render=flying=>{
      writeFileSync(path,JSON.stringify({...settings,flying}))
      return buildPersonal({contentDir,outDir})
    }
    const {catalog}=render([first,second])
    const topic='pursuits/flying/',story=topic+'second/'
    const subject=read(topic+'index.html')
    assert.match(subject,/class="story-list"/)
    assert.ok(subject.indexOf('>Three clicks<')<subject.indexOf('>Second fixture<'))
    assert.equal((subject.match(/class="film-preview"/g)||[]).length,2)
    assert.match(read(topic+'index.md'),/Second fixture/)
    assert.match(read('pursuits/index.html'),/All 2 stories/)
    assert.equal((read('pursuits/index.html').match(/class="film-preview"/g)||[]).length,1)
    assert.doesNotMatch(read(story+'index.html'),/Three clicks|My instructor|pilot\.png|three-clicks\.jpg/)
    for(const ext of ['md','html']){
      const page=read(story+'index.'+ext)
      assert.ok(page.includes(second.lead)&&page.includes(second.description))
      assert.ok(!read(topic+'three-clicks/index.'+ext).includes(second.lead))
    }
    assert.equal(read('llms-full.txt').split(second.description).length,2)
    assert.equal(read('llms-full.txt').split(first.description).length,2)
    assert.ok(read(story+'index.html').includes('data-action="share" href="/'+story+'"'))
    assert.ok(read(story+'index.html').includes('data-action="copy" href="/'+story+'index.md"'))
    assert.ok(catalog.sections.some(s=>s.url===ORIGIN+'/'+story))
    assert.ok(read('sitemap.xml').includes(ORIGIN+'/'+story))
    render(first)
    assert.ok(!existsSync(join(outDir,story)))
    assert.ok(!read('llms-full.txt').includes(second.description))
    assert.throws(()=>render([first,first]),/unique story/)
    assert.throws(()=>render([first,{...second,lead:''}]),/lead/)
    assert.throws(()=>render([first,{...second,story:'../other'}]),/unique story/)
    assert.throws(()=>render([first,{...second,lead:'<b>Invalid</b>'}]),/Raw HTML/)
  }finally{rmSync(temp,{recursive:true,force:true})}
})

test('A short Blog stays quiet and 41 posts remain readable and searchable in their original order',()=>{
  const temp=mkdtempSync(join(tmpdir(),'nik-archive-'))
  const contentDir=join(temp,'content'),outDir=join(temp,'dist')
  const read=path=>readFileSync(join(outDir,path),'utf8')
  try{
    cpSync(join(root,'content'),contentDir,{recursive:true})
    const folder=join(contentDir,'posts')
    rmSync(folder,{recursive:true,force:true})
    mkdirSync(folder)
    for(let n=1;n<=41;n++){
      const source=fixture.replace('Reliable agents: what I learned','Case '+n)
      writeFileSync(join(folder,'case-'+n+'.md'),source+'\nSee the claim.[^proof]\n\n[^proof]: [Reference](/writing/).\n')
      if(n===8){
        buildPersonal({contentDir,outDir})
        assert.doesNotMatch(read('writing/index.html'),/data-page-size|discovery.js/)
      }
    }
    const {posts}=buildPersonal({contentDir,outDir})
    const html=read('writing/index.html')
    assert.match(html,/data-page-size="8"/)
    assert.match(html,/src="\/discovery.js"/)
    assert.match(html,/<option value="agents">/)
    assert.deepEqual([...html.matchAll(/<h2 id="(case-\d+)">/g)].map(m=>m[1]),posts.map(p=>p.slug))
    assert.equal(posts.length,41)
    assert.equal((html.match(/data-item data-topics=/g)||[]).length,41)
    assert.doesNotMatch(html,/data-item[^>]+hidden/)
    for(const post of posts){
      assert.ok(read('writing/index.md').includes(post.canonical))
      const page=read('writing/'+post.slug+'/index.html')
      assert.match(page,/prose.js/)
      assert.match(page,/href="#note-1"/)
      assert.ok(read('writing/'+post.slug+'/index.md').includes('[^proof]:'))
    }
  }finally{rmSync(temp,{recursive:true,force:true})}
})

test('The four destination drawings persist at every width, including on reading pages',()=>{
  const outDir = mkdtempSync(join(tmpdir(), 'nik-navigation-'))
  const read = path => readFileSync(join(outDir,path),'utf8')
  try {
    const {catalog}=buildPersonal({outDir})
    const home=read('index.html')
    assert.ok(home.indexOf('class="portrait"')<home.indexOf('class="intro"'))
    assert.ok(home.indexOf('class="intro"')<home.indexOf('class="destinations"'))
    for(const [url,label] of [['writing','Blog'],['lens','Lens'],['pursuits','Pursuits'],['contact','Contact']]){
      const link=home.split('<a href="/'+url+'/">')[1].split('</a>')[0]
      assert.ok(link.includes('icon-'+label.toLowerCase()+'"')&&link.endsWith('<span>'+label+'</span>'))
      assert.ok(read('index.md').includes('['+label+']('+ORIGIN+'/'+url+'/)'))
    }
    for(const item of [...catalog.articles,...catalog.sections]){
      const path=new URL(item.url).pathname
      const html=read(path+'index.html')
      if(path==='/contact/')continue
      assert.ok(html.includes('href="/navigation.css"'),path)
      assert.match(html,/<footer>.*<a class="destination" href="\/contact\/"><svg[^>]+icon-contact".*?<span>Contact<\/span><\/a><\/footer>/s)
      assert.doesNotMatch(html,/nav-choices/)
    }
    const essay=read('writing/2026-12-06-the-blue-loop/index.html')
    assert.match(essay,/<header>.*icon-blog".*<span>Blog<\/span><\/a><\/header>/)
    assert.match(read('photography/index.html'),/icon-pursuits".*<span>Pursuits<\/span><\/a><\/header>/)
    assert.ok(read('pursuits/flying/three-clicks/index.html').includes('href="/pursuits/flying/">Pilot</a>'))
  }finally{rmSync(outDir,{recursive:true,force:true})}
})
