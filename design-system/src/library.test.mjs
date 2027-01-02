import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {inventory} from './design/inventory.mjs'
import {bars,trail,choice,callout,textarea,sheet} from './design/blocks.mjs'
import {archive,indexedRow} from './design/discovery.mjs'
import {matches} from '../public/discovery.js'
import {storyList} from './design/stories.mjs'
import {renderMarkdown} from './design/prose.mjs'
import {copyCode} from '../public/prose.js'
import {firstLine} from './writing.mjs'

const read=file=>readFileSync(file,'utf8')
const guide=(route='',ext='html')=>read('dist/design/library/'+route+'index.'+ext)
const library=JSON.parse(guide('','json'))

test('The guide links all families, assets, examples and handoff instructions',()=>{
  assert.equal(library.schemaVersion,1)
  assert.equal(library.status,'in review')
  assert.equal(library.families.length,12)
  assert.deepEqual(library.families,inventory)
  assert.equal(new Set(inventory.map(f=>f.key)).size,inventory.length)
  assert.equal(read('dist'+library.usage),read(library.sourceGuide).replace('../.agents/skills/nik-patel-design/references/decisions.md','/design/#decisions'))
  assert.ok(guide('usage/').includes('href="/design/#decisions"'))
  for(const family of library.families){
    const section=guide().split('id="'+family.key+'"')[1].split('class="check"')[0]
    assert.ok(section.includes('class="example"')&&!section.includes('undefined'))
    for(const text of [family.name,family.rule,family.check,...family.components]){
      assert.ok(guide().includes(text)&&guide('','md').includes(text),text)
    }
    for(const file of [...family.sources,...family.modules,...family.styles]){
      assert.ok(existsSync(file)&&guide('','md').includes(file),file)
      if(file.startsWith('public/'))assert.equal(read('dist/'+file.slice(7)),read(file))
    }
  }
  for(const sample of library.examples){
    const html=read('dist'+sample.href+'index.html')
    assert.ok(html.includes('content="noindex,nofollow"'))
    assert.ok(guide().includes(sample.href)&&guide('','md').includes(sample.href))
    assert.ok(read('dist'+sample.href+'index.md').startsWith('# '))
    assert.doesNotMatch(html,/<style\b|autoplay|src="https?:/)
  }
})

test('A contributor can assemble three examples without page-specific assets',()=>{
  for(const key of ['flight-studies','canvas-sizes','a-closer-look']){
    const page=guide(key+'/')
    assert.doesNotMatch(page,/library\.(?:css|js)|<script>|<style>/)
    assert.ok(page.includes('href="index.md"'))
  }
  assert.ok(guide('flight-studies/').indexOf('>Pilot<')<guide('flight-studies/').indexOf('>Motion<'))
  const canvas=guide('canvas-sizes/')
  assert.match(canvas,/&lt;canvas/)
  assert.doesNotMatch(canvas,/<canvas\b/)
  assert.match(canvas,/width:50%/)
  assert.ok(guide('canvas-sizes/','md').includes('| Wide | 32 |'))
  assert.equal(guide('a-closer-look/').match(/<img /g).length,2)
  assert.match(guide('a-closer-look/'),/class="photo-technique"/)
})

test('The technical study keeps the map before the example and preserves the image and source',()=>{
  for(const view of ['html','md']){
    const book=guide('essay/',view)
    assert.ok(book.indexOf('/studies/lumen-map.svg')>0)
    assert.ok(book.indexOf('/lumen-strawberry.png')>book.indexOf('/studies/lumen-map.svg'))
    assert.ok(book.includes('https://nik-patel.com/writing/2026-12-06-the-blue-loop/'))
  }
  const html=guide('essay/')
  for(const label of ['On this page','<figcaption>','Sketch 6','Sketch 1','>Compare<','Copy code','href="#note-1"','<table>'])
    assert.ok(html.includes(label),label)
})

test('A story list preserves editorial order and rejects unsafe or repeated destinations',()=>{
  const a={title:'Two & three',href:'/work/two/'},b={title:'One',href:'/work/one/'}
  const result=storyList([a,b],'https://nik-patel.com')
  assert.match(result.html,/Two &amp; three/)
  assert.ok(result.md.startsWith('- [Two & three](https://nik-patel.com/work/two/)'))
  assert.throws(()=>storyList([]))
  assert.throws(()=>storyList([a,a]))
  assert.throws(()=>storyList([{...a,href:'//outside/'}]))
  assert.match(guide('pilot/'),/class="story-list"/)
  assert.match(guide('three-clicks/'),/Read the film/)
})

test('Accessible data retains zero, order, quantities and explicit emphasis in both formats',()=>{
  const sample=bars('Samples',[['One',0],['Two',8]],{unit:'items',source:'Demo',emphasis:'One'})
  assert.match(sample.html,/width:0%/)
  assert.match(sample.html,/width:100%/)
  for(const body of [sample.md,sample.html])assert.ok(body.includes('Selected · One')&&body.includes('Demo'))
  assert.match(sample.md,/\| One \| 0 \|/)
  for(const value of [-1,Infinity,NaN])assert.throws(()=>bars('Counts',[['A',value]],{}))
  assert.throws(()=>bars('Counts',[['A',1],['A',2]],{}))
  assert.throws(()=>bars('Counts',[['A',1]],{emphasis:'B'}))
})

test('New controls retain native names, safe visible text and a script-free path',()=>{
  assert.match(callout('Title','<open>'),/&lt;open&gt;/)
  assert.throws(()=>trail([['Bad','//bad/'],['Here']]))
  assert.equal((choice('column','Which?',['A','B']).match(/ checked/g)||[]).length,1)
  assert.match(textarea('message','Message','Short'),/aria-describedby="message-hint"/)
  assert.match(sheet('notes','Notes','<p>Source</p>'),/^<details.*<summary>Notes/)
  assert.throws(()=>sheet('bad id','Bad',''))
  assert.throws(()=>archive([], '',{perPage:0}))
  assert.match(indexedRow(['a&quot;b']),/a&amp;quot;b/)
  assert.ok(!indexedRow(['" onload="']).includes('" onload="'))
})

test('Search uses every word, an exact topic and predictable page boundaries',()=>{
  const rows=Array.from({length:41},(_,i)=>({text:'photo '+i+' resume',tags:[i%2?'Art':'Work']}))
  const result=(q='',t='',page=1)=>matches(rows,q,t,page,8)
  assert.equal(result().pages,6)
  assert.deepEqual(result('','',99).visible,[rows[40]])
  assert.equal(result(' Résumé PHOTO ','Art',-3).count,20)
  assert.equal(result('','Ar').count,0)
  assert.equal(result('empty','',15).current,1)
  assert.deepEqual(result('empty').visible,[])
  assert.equal(result('','Work',2).visible[0],rows[16])
  assert.deepEqual(Array.from({length:6},(_,i)=>result('','',i+1).visible).flat(),rows)
  assert.ok(guide('archive/').includes('role="search"'))
})

test('Markdown keeps captions, invokes comparison only for a matching pair and preserves real code',()=>{
  assert.match(renderMarkdown('![A](/x.jpg "A & B")'),/<figcaption>A &amp; B/)
  assert.doesNotMatch(renderMarkdown('![A](/x.jpg)'),/<figcaption>/)
  const pair=renderMarkdown('![A](/a.jpg "Polished")\n![B](/b.jpg "Raw")')
  assert.match(pair,/data-view="split"/)
  assert.doesNotMatch(pair,/prose-figure/)
  const code=renderMarkdown('~~~txt\n[^test]: untouched\n~~~')
  assert.match(code,/\[\^test\]: untouched/)
  assert.doesNotMatch(code,/prose-notes/)
  assert.match(renderMarkdown('## A\n\n## A\n\n## B'),/href="#a-2"/)
  assert.doesNotMatch(renderMarkdown('## A\n\n## B'),/On this page/)
})

test('Notes round trip to every reference and use the normal Markdown safety checks',()=>{
  const source='Here.[^one] Again.[^one]\n\n[^one]: [Source](/writing/).'
  const body=renderMarkdown(source)
  assert.equal(firstLine(source),'Here.')
  assert.match(body,/href="#note-ref-1-2"/)
  assert.equal((body.match(/href="#note-1"/g)||[]).length,2)
  assert.throws(()=>renderMarkdown('[^bad]'),/Missing note/)
  assert.throws(()=>renderMarkdown(source+'\n\n[^one]: Repeated'),/Duplicate note/)
  assert.throws(()=>renderMarkdown('[^one]: Unused'),/Unused note/)
  assert.throws(()=>renderMarkdown('Text[^a]\n\n[^a]: [X](javascript:alert)'),/Unsafe/)
  assert.throws(()=>renderMarkdown('Text[^a]\n\n[^a]: <script>x</script>'),/Raw HTML/)
})

test('Code copy falls back to the exact selection on clipboard denial',async()=>{
  const node={textContent:'  unchanged\nvalue < 2\n'}
  let copied,selected
  assert.equal(await copyCode(node,{writeText:async text=>{copied=text}}),'Copied')
  assert.equal(copied,node.textContent)
  assert.match(await copyCode(node,{writeText:async()=>{throw Error()}},el=>{selected=el}),/selected/)
  assert.equal(selected,node)
})

test('Layout compares the same profile, artwork and destinations in three reading orders',()=>{
  const html=read('dist/design/layout/index.html')
  const bio=firstLine(read('../content/profile.md'))
  assert.ok(guide().includes('href="/design/layout/"')&&guide('','md').includes('(/design/layout/)'))
  assert.ok(read('dist/design/layout/index.md').includes(bio))
  const samples=html.split('<section class="plan"').slice(1).map(part=>part.split('</section>')[0])
  assert.equal(samples.length,3)
  for(const [index,sample] of samples.entries()){
    assert.ok(sample.includes(bio))
    assert.equal(sample.indexOf('class="name"')<sample.indexOf('class="sky"'),index===2)
    assert.equal(sample.match(/data-kite/g).length,1)
    for(const [,id] of sample.matchAll(/url\(#(.*?)\)/g))assert.ok(sample.includes('id="'+id+'"'))
    for(const key of ['blog','lens','pursuits','contact'])assert.ok(sample.includes('icon-'+key+'"'))
    assert.deepEqual([...sample.matchAll(/<a href="(.*?)"/g)].map(m=>m[1]),
      ['/design/#blog','/design/#lens','/design/#pursuits','/contact/'])
  }
  assert.ok(html.includes('name="view" value="a" checked')&&html.includes('name="nav" value="icons" checked'))
  assert.ok(samples[0].includes('Centered<small>Approved</small>'))
  assert.doesNotMatch(html,/value="auto"|above 40 rem/)
  for(const name of ['view','nav'])assert.equal(html.match(new RegExp('name="'+name+'" value="[^"]+" checked','g')).length,1)
  for(const key of ['measure','flow','cluster','pair','grid','rule'])assert.ok(html.includes(key+'"'))
  assert.doesNotMatch(html,/nik-signature|data-breeze|<iframe|<style>/)
})

test('The type review keeps the Blue Loop excerpt, caption and six roles identical',()=>{
  const html=read('dist/design/typography/index.html')
  const md=read('dist/design/typography/index.md')
  const opening=read('../content/posts/2026-12-06-the-blue-loop.md').trim().split(/\r?\n\r?\n/).slice(1,4).join('\n\n')
  assert.ok(guide().includes('href="/design/typography/"')&&guide('','md').includes('(/design/typography/)'))
  assert.ok(md.includes(opening)&&md.includes('In review'))
  assert.match(html,/02 of 12/)
  assert.ok(html.includes('name="view" value="all" checked')&&html.includes('name="sample" value="essay" checked'))
  const versions=html.split('<section class="plan"').slice(1).map(part=>part.split('<article>')[1].split('</section>')[0])
  assert.equal(versions.length,3)
  assert.equal(new Set(versions).size,1)
  assert.ok(versions[0].includes(renderMarkdown(opening))&&versions[0].includes('href="/lumen-strawberry.png"'))
  const roles=[...versions[0].matchAll(/<dt>([^<]*)<\/dt>/g)].map(m=>m[1].toLowerCase())
  assert.deepEqual(roles,inventory.find(f=>f.key==='type').components.map(name=>name.toLowerCase()))
  assert.doesNotMatch(html,/<style|autoplay|id="sketches"/)
})
