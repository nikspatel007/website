import {test} from 'node:test'
import {execFileSync} from 'node:child_process'
import {findIcons,indexIcons} from './design/catalog.mjs'
import {runInNewContext} from 'node:vm'
import {tokens} from './design/tokens.mjs'
import {contactComponent} from './design/contact.mjs'
import {renderWriting,study} from './design/study.mjs'
import {photoGallery} from './design/photography.mjs'
import {catalog,icon,names} from './design/icons.mjs'
import assert from 'node:assert/strict'
import {readFileSync,existsSync,readdirSync} from 'node:fs'
import {animateKite,breeze,breezeMs,thread,enableStory} from '../public/kite-motion.js'

import {firstLine,htmlText,markdownText} from './writing.mjs'

import {artwork, renderSkyline, signoff} from './identity.mjs'
const read=path=>readFileSync('dist/'+path,'utf8')
const paths=readdirSync('dist',{recursive:true}).filter(path=>path.endsWith('/index.html'))

test('The native story can be closed with Back and Escape independently of motion',()=>{
  const listeners={}, roots={open:true,ownerDocument:{addEventListener:(key,fn)=>listeners[key]=fn}}
  let focused=0
  const back={hidden:true,addEventListener:(key,fn)=>listeners[key]=fn}
  roots.querySelector=selector=>selector==='summary'?{focus:()=>focused++}:back
  enableStory(roots)
  assert.equal(back.hidden,false)
  listeners.keydown({key:'Enter'})
  assert.equal(roots.open,true)
  listeners.click()
  assert.equal(roots.open,false)
  listeners.keydown({key:'Escape'})
  assert.equal(focused,1)
  roots.open=true
  listeners.keydown({key:'Escape'})
  assert.equal(roots.open,false)
  assert.equal(focused,2)
})

test('Openings skip media, code blocks and links while keeping readable text',()=>{
  const md='# Title\n\n![Cover.](photo.jpg)\n\n    ignored code\n\nRead **[the field notes](https://example.com)**  \nfrom *Chicago*. Next line.'
  assert.equal(firstLine(md),'Read the field notes from Chicago.')
  assert.equal(firstLine('# Title\n\nWhat took 2.5 hours? A follow-up.'),'What took 2.5 hours?')
  assert.equal(firstLine('# Title\n\n![Just an image](photo.jpg)'), '')
  assert.equal(firstLine('# Title\n\nA standalone thought'),'A standalone thought')
  assert.equal(firstLine('I <em>remember</em> this. Second.'),'I remember this.')
  assert.equal(htmlText('A &amp; B < C & D'),'A &amp; B &lt; C &amp; D')
  assert.equal(markdownText('[literal](link)'), '\\[literal\\](link)')
})
test('Kite red stays legible on white, with a brighter detail for the dark viewer',()=>{
  const styles=read('design/tokens.css')+read('style.css')
  const token=name=>styles.match(new RegExp('--'+name+':#([a-f0-9]+)'))[1]
  function luminance(hex){
    if(hex.length===3)hex=[...hex].map(c=>c+c).join('')
    const [r,g,b]=hex.match(/../g).map(c=>parseInt(c,16)/255)
      .map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4)
    return .2126*r+.7152*g+.0722*b
  }
  const contrast=(luminance(token('paper'))+.05)/(luminance(token('interaction'))+.05)
  assert.ok(contrast>=4.5)
  assert.ok((luminance(token('red-on-dark'))+.05)/(luminance('0b0b0c')+.05)>=4.5)
  assert.ok(read('photography.css').includes('.photo-viewer .icon [data-detail]{color:var(--red-on-dark)}'))
  for(const sheet of [styles,read('guide.css'),read('study.css'),read('entry.css'),read('navigation.css')]){
    for(const [,selectors,rule] of sheet.matchAll(/([^{}]+)\{([^{}]+)\}/g)){
      if(!rule.includes('var(--interaction)'))continue
      if(selectors.trim()==='.destinations nav'&&rule.startsWith('--nav-detail:var(--interaction);'))continue
      for(const selector of selectors.split(','))assert.match(selector,/:(?:hover|focus-visible|active)\b/)
    }
  }
  assert.match(styles,/@media \(hover:hover\) and \(pointer:fine\)\{\s*a:hover/)
  assert.match(styles,/\[aria-selected=true\]\{color:var\(--ink\)/)
})

test('The bridle follows a short arc. Its tether meets the pen stroke at every frame',()=>{
  assert.deepEqual(breeze(0),breeze(1))
  const radius=Math.hypot(273.5,-115)
  let amplitude=0
  for(let i=0;i<=460;i++){
    const state=breeze(i/460)
    const {x,y,roll}=state
    assert.ok(Math.abs(Math.hypot(273.5+x,-115+y)-radius)<1e-9)
    assert.ok(Math.abs(roll)<5)
    amplitude=Math.max(amplitude,Math.hypot(x,y))
    assert.ok(thread(state).startsWith('M724.5 552 C'))
    assert.ok(thread(state).endsWith(' '+(998+x)+' '+(437+y)))
  }
  assert.ok(amplitude>10&&amplitude<24)
})
function fixture(reduce=false,values=[],readyState='complete'){
  let frame=null, timer=null
  const events={}, button={}, kite={}, string={}
  for(const target of [button,kite,string]){
    target.setAttribute=(k,v)=>target[k]=v
    target.removeAttribute=k=>delete target[k]
  }
  const listen=(event,handler)=>events[event]=handler
  button.addEventListener=listen
  const media={matches:reduce,addEventListener:listen}
  const doc={readyState,hidden:false,addEventListener:listen}
  const win={
    matchMedia:()=>media,addEventListener:listen,
    requestAnimationFrame:f=>{assert.equal(frame,null);frame=f;return 1},
    cancelAnimationFrame:()=>frame=null,
    setTimeout:(f,ms)=>{assert.equal(timer,null);timer={f,ms};return 2},
    clearTimeout:()=>timer=null
  }
  animateKite({querySelector:s=>({'[data-kite]':kite,'[data-thread]':string,'.breeze-control':button})[s],ownerDocument:doc},win,()=>values.shift()??.5)
  return {button,kite,string,events,media,doc,running:()=>!!frame,
    tick:time=>{const f=frame;frame=null;f(time)},
    waitMs:()=>timer?.ms??null,
    fire:()=>{const {f}=timer;timer=null;f()}
  }
}
test('Automatic breezes start 20–40 seconds apart with variations in strength',()=>{
  const f=fixture(false,[0,0,.25,.75,1,1,.6,.5])
  let now=0
  const shapes=new Set()
  for(const interval of [20000,25000,40000,32000]){
    f.tick(now)
    f.tick(now+1030)
    shapes.add(f.kite.transform)
    f.tick(now+breezeMs)
    assert.equal(f.kite.transform,undefined)
    assert.equal(f.string.d,thread(breeze(0)))
    assert.ok(!f.running())
    assert.equal(f.waitMs()+breezeMs,interval)
    now+=interval
    f.fire()
    assert.ok(f.running())
    assert.equal(f.waitMs(),null)
  }
  assert.ok(shapes.size>1)
})
test('Manual replay replaces the timer. Pause lasts until explicitly resumed',()=>{
  const f=fixture()
  assert.equal(f.button['aria-label'],'Pause kite breezes')
  f.tick(50)
  f.tick(1300)
  assert.match(f.kite.transform,/rotate/)
  assert.notEqual(f.string.d,thread(breeze(0)))
  f.tick(50+breezeMs)
  assert.equal(f.kite.transform,undefined)
  assert.equal(f.string.d,thread(breeze(0)))
  assert.ok(!f.running())
  assert.equal(f.button['aria-label'],'Replay kite breeze')
  f.events.click()
  assert.ok(f.running())
  assert.equal(f.waitMs(),null)
  f.events.click()
  assert.ok(!f.running())
  assert.equal(f.button['aria-label'],'Resume kite breezes')
  f.events.pagehide()
  f.events.pageshow()
  assert.equal(f.waitMs(),null)
  assert.ok(!f.running())
  f.events.click()
  assert.ok(f.running())
  f.doc.hidden=true
  f.events.visibilitychange()
  assert.ok(!f.running())
  assert.equal(f.waitMs(),null)
})
test('Background and cached pages cancel timers and resume without catching up',()=>{
  const f=fixture(false,[],'interactive')
  assert.ok(!f.running())
  f.events.load()
  f.events.pageshow()
  f.tick(0)
  f.tick(breezeMs)
  assert.ok(f.waitMs()>0)
  f.doc.hidden=true
  f.events.visibilitychange()
  assert.equal(f.waitMs(),null)
  f.doc.hidden=false
  f.events.visibilitychange()
  f.events.pageshow()
  assert.equal(f.waitMs(),30000)
  f.events.pagehide()
  assert.equal(f.waitMs(),null)
  f.events.pageshow()
  assert.equal(f.waitMs(),30000)
  assert.ok(!f.running())
})
test('Reduced motion prevents and cancels scheduled and active breezes',()=>{
  const f=fixture(true)
  assert.ok(f.button.hidden)
  assert.ok(!f.running())
  assert.equal(f.waitMs(),null)
  f.media.matches=false
  f.events.change()
  assert.ok(!f.button.hidden)
  assert.ok(f.waitMs()>0)
  f.media.matches=true
  f.events.change()
  assert.equal(f.waitMs(),null)
  f.media.matches=false
  f.events.change()
  f.events.click()
  f.tick(0)
  f.tick(1100)
  f.media.matches=true
  f.events.change()
  assert.ok(f.button.hidden)
  assert.ok(!f.running())
  assert.equal(f.waitMs(),null)
  assert.equal(f.kite.transform,undefined)
})

test('The guide uses shared tokens, icons and controls',()=>{
  const html=read('design/index.html'),md=read('design/index.md')
  const css=read('design/tokens.css')
  assert.deepEqual(JSON.parse(read('design/tokens.json')),tokens)
  assert.equal(tokens.controls.target,'44px')
  assert.match(read('style.css'),/min-width:var\(--target\);min-height:var\(--target\)/)
  for(const [name,group] of Object.entries(tokens)){
    if(name==='home')continue
    for(const [key,value] of Object.entries(group))assert.ok(css.includes('--'+key+':'+value+';'),key)
  }
  for(const path of paths)assert.ok(read(path).includes('href="/design/tokens.css"'))
  for(const id of ['foundations','icons','components','patterns','standards']){
    assert.ok(html.includes('href="#'+id+'"')&&html.includes('id="'+id+'"'))
  }
  assert.doesNotMatch(md+html,/<!-- specimen/)
  assert.doesNotMatch(md,/<svg|class=|<button/)
  for(const name of Object.keys(names)){
    const file='design/icons/'+name+'.svg'
    assert.ok(html.includes('href="/'+file+'"')&&md.includes('](/'+file+')'))
    assert.equal(read(file).trim(),icon(name,{file:true}))
    assert.match(icon(name),/aria-hidden="true" focusable="false"/)
    assert.ok(html.includes(icon(name)))
  }
  const nav=html.match(/<nav aria-label="Explore">(.*?)<\/nav>/)[1]
  const destinations=[['#blog','Blog'],['#lens','Lens'],['#pursuits','Pursuits'],['/contact/','Contact']]
  assert.equal(nav,destinations.map(([href,label])=>'<a href="'+href+'">'+icon(label.toLowerCase())+'<span>'+label+'</span></a>').join(''))
  assert.ok(html.includes('href="/navigation.css"'))
  assert.doesNotMatch(html,/nav-choices|src="\/navigation.js"/)
  // One live example and the dialog share the same icon-only links.
  const details=read('contact/index.html').match(/<div class="contact-details">.*?<\/div>/s)[0]
  assert.equal(html.split(details).length-1,2)
  assert.doesNotMatch(html+md+read('guide.css'),/with-labels|Icons and names|treatments/)
  const styles=read('style.css')
  assert.match(styles,/[.]hint\{[^}]*opacity:0/)
  assert.match(styles,/[.]profile:hover [.]hint,[^{]+\{opacity:1/)
  assert.match(styles,/[.]profile:focus-visible [.]hint,[^{]+\{opacity:1/)
  assert.throws(()=>icon('unknown'))
})

test('Contact labels are readable by assistive technology and remain plain in Markdown',()=>{
  const details=read('contact/index.html')
  for(const name of ['linkedin','x','github']){
    assert.ok(details.includes(icon(name)+'<span class="hint">'+names[name]+'</span></a>'))
  }
  assert.ok(details.includes('aria-label="Copy email address" hidden'))
  assert.ok(details.includes('role="status"'))
  const future=contactComponent('# Contact\n\n[Social](https://social.example/nik)')
  assert.match(future.details,/<a href="https:\/\/social.example\/nik">Social<\/a>/)
  assert.throws(()=>contactComponent('# Contact\n\n[Bad](javascript:bad)'))
})

test('Copy confirms the actual address, selects it on failure, and hides if unsupported',async()=>{
  const listeners={},attrs={},hint={},email={textContent:'me@nik-patel.com'}
  const button={hidden:true,querySelector:()=>hint,addEventListener:(key,f)=>listeners[key]=f,
    setAttribute:key=>attrs[key]=true,removeAttribute:key=>delete attrs[key]}
  const status={classList:new Set()};status.classList.remove=key=>status.classList.delete(key)
  const details={querySelector:key=>({'.address span':email,'.copy-email':button,'.copy-status':status})[key],
    closest:()=>({addEventListener:(key,f)=>listeners[key]=f})}
  let selected=null,copied=null
  const env={
    navigator:{},
    document:{querySelector:()=>null,querySelectorAll:()=>[details],createRange:()=>({selectNodeContents:el=>selected=el})},
    window:{getSelection:()=>({removeAllRanges(){},addRange(){}})},clearTimeout(){},setTimeout(){}
  }
  runInNewContext(read('contact.js'),{...env})
  assert.equal(button.hidden,true)
  env.navigator.clipboard={writeText:async value=>{copied=value}}
  runInNewContext(read('contact.js'),{...env})
  assert.equal(button.hidden,false)
  await listeners.click()
  assert.equal(copied,'me@nik-patel.com')
  assert.equal(hint.textContent,'Copied')
  assert.ok(attrs['data-copied'])
  assert.equal(status.textContent,'Email address copied')
  listeners.close()
  assert.equal(status.textContent,'')
  env.navigator.clipboard.writeText=async()=>{throw new Error('disabled')}
  await listeners.click()
  assert.equal(selected,email)
  assert.ok(status.classList.has('manual'))
  assert.equal(attrs['data-copied'],undefined)
  assert.match(status.textContent,/manual/)
})

test('Guide and standalone contact links and anchors resolve locally',()=>{
  assert.deepEqual(paths.sort(),['contact/index.html','design/decisions/index.html','design/index.html',
    'design/layout/index.html','design/typography/index.html','design/library/index.html',...['a-closer-look','archive','canvas-sizes','checks','essay','flight-studies','pilot','pilot-drawing','three-clicks','usage'].map(key=>'design/library/'+key+'/index.html'),
    'design/motion/index.html','design/navigation/index.html','design/reader/index.html','design/reading/index.html','design/reference/index.html'].sort())
  for(const path of paths){
    const html=read(path)
    const base='https://localhost/'+path
    assert.equal(html.split('<h1>').length,2)
    const anchors=Array.from(html.matchAll(/\sid="([^"]+)"/g), m=>m[1])
    assert.equal(new Set(anchors).size,anchors.length)
    for(const [,ref] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
      const url=new URL(ref,base)
      if(url.origin!=='https://localhost')continue
      const target=url.pathname.slice(1)+(url.pathname.endsWith('/')?'index.html':'')
      assert.ok(existsSync('dist/'+target),ref)
      if(url.hash)assert.ok(read(target).includes('id="'+url.hash.slice(1)+'"'),ref)
    }
  }
})

test('Visual metaphors lead with the handoff and keep all four captions in Markdown',()=>{
  for(const page of [read('design/index.html'),read('design/index.md')]){
    const study=page.split('Visual metaphors')[1].split('Technical architecture')[0]
    assert.ok(page.includes('Visual metaphors.'))
    assert.ok(study.includes('https://nik-patel.com/writing/2026-12-06-the-blue-loop/'))
    const captions=['The handoff','Give Lumen the brush.','Mark what the second AI missed.',
      'The blue loop','Let the loop hold the weight.','Pick the one with the loop.']
    let previous=-1
    for(const caption of captions){
      const index=study.indexOf(caption,previous+1)
      assert.ok(index>previous,caption)
      previous=index
    }
    assert.deepEqual(study.match(/Trust|Judgment/g),['Trust','Judgment','Trust','Judgment'])
    assert.doesNotMatch(study,/kite|<button|<details/i)
  }
})

test('The four Lumen views share a single plate and retain their descriptions',()=>{
  const file='studies/lumen-metaphors.webp'
  assert.deepEqual(readFileSync('dist/'+file),readFileSync('public/'+file))
  const html=read('design/index.html').split('id="visual-metaphors"')[1].split('Technical architecture')[0]
  const md=read('design/index.md')
  const views=[...html.matchAll(/<svg viewBox="([^"]+)"[^>]+role="img" aria-label="([^"]+)"/g)]
  assert.deepEqual(views.map(v=>v[1]),['0 0 627 627','627 0 627 627','0 627 627 627','627 627 627 627'])
  assert.equal(html.split('<image href="/'+file+'" width="1254" height="1254"').length-1,4)
  assert.equal(new Set(views.map(v=>v[2])).size,4)
  assert.ok(md.includes('!['+views.map(v=>v[2]).join(' ')+'](/'+file+')'))
})

test('The technical map precedes the worked example in both HTML and Markdown',()=>{
  const html=read('design/index.html'),md=read('design/index.md')
  const svg=read('studies/lumen-map.svg').trim()
  const alt=svg.match(/aria-label="([^"]+)"/)[1]
  assert.match(alt,/Lumen sends each sketch to a second AI.*intended subject stays hidden/i)
  assert.ok(svg.includes('Intent withheld'))
  assert.ok(md.includes('**Technical architecture.**'))
  for(const [page,map] of [[html,svg],[md,'!['+alt+'](/studies/lumen-map.svg)']]){
    const example=page.split('Lumen’s blind review')[1].split('Numbers and data')[0]
    let previous=-1
    for(const part of [map,'Sketch 1','A red pixel heart','Sketch 6',
      'A red strawberry with green leaves, slightly shifting.','It never mentioned the',
      'https://nik-patel.com/writing/2026-12-06-the-blue-loop/']){
      const index=example.indexOf(part,previous+1)
      assert.ok(index>previous,'Missing or out of order: '+part.slice(0,48))
      previous=index
    }
  }
})

test('Both Lumen sketches use the original grids from The blue loop',()=>{
  const post=readFileSync('../content/posts/2026-12-06-the-blue-loop.md','utf8')
  assert.ok(post.includes('I asked a second AI to describe each sketch without telling it what Lumen was trying to draw.'))
  assert.ok(post.includes('It never mentioned the blue loop above the leaves.'))
  const plate=readFileSync('dist/lumen-strawberry.png')
  assert.deepEqual(plate,readFileSync('../public/lumen-strawberry.png'))
  assert.deepEqual([plate.readUInt32BE(16),plate.readUInt32BE(20)],[1200,674])
  const figure=read('design/index.html').split('id="technical-architecture"')[1].split('</figure>')[0]
  assert.deepEqual([...figure.matchAll(/viewBox="(\d+) 25 480 480"/g)].map(m=>m[1]),['35','655'])
  assert.equal(figure.match(/<image href="\/lumen-strawberry.png"/g).length,2)
  assert.match(read('design/index.md'),/!\[Sketch 1 .*Sketch 6 .*blue loop.*\]\(\/lumen-strawberry\.png\)/)
})

test('Time and change distinguishes an observed revision from two imagined outcomes',()=>{
  const post=readFileSync('../content/posts/2026-12-06-the-blue-loop.md','utf8')
  assert.ok(post.includes('It saw a heart in the first sketch and a strawberry by the sixth.'))
  for(const page of [read('design/index.html'),read('design/index.md')]){
    assert.ok(page.includes('Time and change.'))
    const study=page.split('Time and change')[1].split('Components')[0]
    const titles=[...study.matchAll(/(?:<h4>|#### )(\w+)/g)].map(m=>m[1])
    assert.deepEqual(titles,['Iteration','Learning','Compounding'])
    const [work,learner,teacher]=study.split(/(?:<h4>|#### )\w+/).slice(1)
    assert.match(work,/same work.*improved/)
    assert.match(work,/first sketch.*heart.*sixth.*strawberry/)
    assert.doesNotMatch(work,/Imagined scene/)
    assert.match(learner,/new problem without a prompt/)
    assert.match(learner,/Imagined scene.*Lumen/)
    assert.match(teacher,/Imagined scene.*red scarf.*teacher/)
    assert.doesNotMatch(study,/<script|<button|<details/)
  }
})

test('The three standalone Markdown illustrations match the guide views and reading order',()=>{
  const plate='studies/time-and-change.webp'
  const data=readFileSync('dist/'+plate)
  assert.deepEqual(data,readFileSync('public/'+plate))
  const html=read('design/index.html').split('id="time-and-change"')[1].split('Components')[0]
  const md=read('design/index.md').split('### Time and change')[1].split('## Components')[0]
  const matches=[...md.matchAll(/!\[([^\]]+)\]\(\/studies\/(\w+)\.svg\)/g)]
  assert.deepEqual(matches.map(m=>m[2]),['iteration','learning','compounding'])
  const views=[...html.matchAll(/<svg [^>]+>[\s\S]*?<\/svg>/g)]
  assert.equal(views.length,3)
  const source='data:image/webp;base64,'+data.toString('base64')
  matches.forEach(([,alt,key],i)=>{
    const svg=read('studies/'+key+'.svg').trim()
    assert.ok(svg.includes('aria-label="'+alt+'"'))
    assert.ok(svg.includes('viewBox="0 '+['500 1024 510','0 1024 486','1024 1024 512'][i]+'"'))
    assert.ok(svg.includes('href="'+source+'"'))
    assert.equal(svg.replace(source,'/'+plate),views[i][0])
  })
})

test('What counts changes only the mark and preserves the ten outputs in both formats',()=>{
  const source=readFileSync('../content/lens/2026-12-23-what-counts.md','utf8')
  assert.match(source,/ten things and I throw eight away, I got two results/)
  const html=read('design/index.html'),md=read('design/index.md')
  assert.ok(md.includes('**Numbers and data.**'))
  const rows=['bracket','pen'].map(key=>{
    const path='studies/count-'+key+'.svg'
    const svg=read(path)
    const alt=svg.match(/aria-label="([^"]+)"/)[1]
    assert.ok(html.includes('src="/'+path+'" alt="'+alt+'"'))
    assert.ok(md.includes('!['+alt+'](/'+path+')'))
    assert.equal(svg.match(/data-sheet=/g).length,10)
    assert.equal(svg.match(/<circle /g).length,1)
    assert.ok(svg.includes(tokens.colors.interaction))
    assert.match(svg,/>8 discarded<.*>2 kept</)
    return svg
  })
  const sheets=svg=>svg.match(/<g data-sheet="\d+".*?<\/g>/g)
  assert.deepEqual(sheets(rows[0]),sheets(rows[1]))
  assert.ok(rows[0].includes('M384 26v3'))
  assert.ok(rows[1].includes('M397 31C367 27'))
})

test('Approved diagrams and illustrations answer different questions and work without scripts',async()=>{
  const {decisionStudy}=await import('./design/decision.mjs')
  const source=readFileSync('../content/work.md','utf8')
  const html=read('design/decisions/index.html')
  const md=read('design/decisions/index.md')
  const {examples}=decisionStudy(source)
  assert.ok(read('design/index.html').includes('href="/design/decisions/"'))
  assert.deepEqual(examples.map(e=>e.label),['Diagram','Illustration'])
  const guide=read('design/index.md')
  assert.ok(guide.includes('**Diagrams and illustrations.**'))
  assert.ok(guide.includes('Use both when they answer different questions.'))
  assert.match(md,/## Diagram\n\nAn agent can run independent tasks/)
  assert.match(md,/## Illustration\n\nA fountain pen/)
  for (const {art,quote} of examples){
    assert.ok(html.includes(art)&&html.includes(quote))
    assert.ok(source.includes(quote)&&md.includes('> '+quote))
    assert.ok(md.includes(art.match(/aria-label="([^"]+)"/)[1]))
  }
  assert.equal(html.match(/<button type="button" hidden>/g).length,2)
  assert.doesNotMatch(md,/<(?:script|svg|button)/)
  assert.throws(()=>decisionStudy('An invented quotation.'),/Verify/)
})

test('The ink stays on the nib and clear of the paper even when seeking to the closest point',async()=>{
  const {decisionFrame}=await import('../public/decision.js')
  const mark=()=>({setAttribute(key,value){this[key]=value}})
  const ink=mark(),nib=mark(),shadow=mark()
  const root={querySelectorAll:()=>[],querySelector:q=>({'[data-ink]':ink,'[data-pen]':nib,'[data-shadow]':shadow})[q]}
  for(let ms=0;ms<=3400;ms+=10){
    decisionFrame(root,ms)
    assert.ok(ink.cy+ink.r<324)
    const [,x,y]=nib.transform.match(/translate\((\S+) ([^)]+)\)/)
    assert.equal(ink.cx,Number(x))
    assert.equal(ink.cy,Number(y)+ink.r)
  }
  assert.equal(ink.cy,296)
  for(const ms of [2240,1650,1800]){
    decisionFrame(root,ms)
    assert.equal(ink.cy+ink.r,321)
    assert.equal(nib.transform,'translate(160 301) rotate(58)')
  }
})

test('Contact has a plain Markdown fallback and uses the published profile',()=>{
  const page=read('contact/index.html')
  assert.match(page,/href="index.md">Email and profiles in plain text<\/a>/)
  const fragment=page.match(/<div class="contact-details">.*?<\/div>/s)[0]
  const md=read('contact/index.md')
  const profile=readFileSync('../content/profile.md','utf8')
  assert.ok(read('design/index.html').includes(fragment))
  assert.doesNotMatch(page,/<dialog /)
  assert.doesNotMatch(md,/<svg|<script|<button/)
  const links=Array.from(md.matchAll(/\]\(([^)]+)\)/g),m=>m[1])
  assert.equal(links.length,4)
  for(const url of links)assert.ok(profile.includes(']('+url+')')&&fragment.includes('href="'+url+'"'))
})

test('Unsigned artwork renders independently of the private signature',()=>{
  assert.match(renderSkyline(),/href="\/kite.webp"/)
  assert.doesNotMatch(renderSkyline()+read('design/index.html'),/nik-ink\.png|aria-label="[^"]*handwritten name/)
  assert.ok(!existsSync('dist/nik-ink.png'))
  const signed=artwork('<p>Example</p>',{signed:true})
  assert.match(signed,/aria-label="My roots"/)
  assert.match(signed,/href="\/nik-signature\.webp"/)
  assert.match(signoff,/aria-label="Signed, Nik"/)
  for(const key of ['play','pause'])assert.ok(signed.includes(icon(key)))
})

test('The icon catalog exposes every drawing, control and social logo once',()=>{
  const list=JSON.parse(read('design/icons/index.json'))
  assert.deepEqual(list,catalog)
  assert.equal(new Set(list.map(x=>x.name)).size,list.length)
  assert.equal(new Set(list.map(x=>x.href)).size,list.length)
  const html=read('design/index.html')
  assert.equal((html.match(/data-drawing=/g)||[]).length,list.length)
  for(const {name,label,group,grid,href} of list){
    const svg=read(href.slice(1))
    assert.match(name,/^[a-z-]+$/)
    assert.ok(svg.includes('role="img" aria-label="'+label+'"'))
    assert.ok(svg.includes('viewBox="0 0 '+grid+' '+grid+'"'))
    assert.doesNotMatch(svg,/<script|<image|<foreignObject|href=|\son\w+=/)
    assert.equal(grid,group==='Controls'?24:group==='Services'?16:48)
  }
  assert.deepEqual(list.filter(x=>x.group==='Sections').map(x=>x.name),['blog','lens','pursuits','contact'])
  assert.ok(list.filter(x=>x.grid===48).length>=25)
  assert.deepEqual(list.filter(x=>x.grid===16).map(x=>x.name),['linkedin','x','github'])
  assert.ok(read('studies/lens.svg').includes(icon('lens').match(/<path .*(?=<\/svg>)/)[0]))
  assert.ok(html.includes('src="/gallery.js"'))
  assert.ok(html.includes('href="#humanity"'))
})

test('The photo guide demonstrates story before technique using public artwork',()=>{
  const html=read('design/index.html').split('id="photography">Photography</h2>')[1].split('</section>')[0]
  const md=read('design/index.md').split('## Photography\n')[1].split('## Standards')[0]
  assert.match(html,/Pairing frames/)
  assert.ok(html.includes('href="https://nik-patel.com/photography/"'))
  assert.ok(html.includes(icon('distance')))
  assert.match(html,/<details class="photo-note"><summary[^>]*>Field note<\/summary>/)
  assert.match(html,/<p>From the city[^<]*<\/p><details class="photo-technique"><summary aria-label="Technique for Distance">Technique<\/summary>/)
  assert.doesNotMatch(html,/<details[^>]+ open/)
  assert.equal(html.match(/<img /g).length,2)
  assert.ok(html.indexOf('</details>')<html.indexOf('<img '))
  assert.ok(html.indexOf('<img ')<html.indexOf('<dialog '))
  assert.doesNotMatch(html,/<(?:img|div)[^>]* hidden/)
  assert.match(md,/kite\.webp\)\n!\[.*kite-detail\.svg\)/)
  assert.match(md,/\*\*Field note\*\* From the city[^\n]*\n\n\*\*Technique\*\* Both views/)
  assert.doesNotMatch(md,/<(?:svg|dialog|details|img|button)/)
  assert.equal(read('studies/kite-detail.svg').split('base64,')[1].split('"')[0],readFileSync('public/kite.webp').toString('base64'))
})

test('A story can stand alone and a technique always belongs to a story',()=>{
  const study={title:'"Dusk"',frames:[{src:'/a.jpg',width:90,height:60,alt:'A tent'}]}
  const note='A glow at the door.'
  const story=photoGallery([{...study,note}])
  assert.equal(story.html.match(/<details /g).length,1)
  assert.doesNotMatch(story.md,/Technique/)
  const technique='Light & shadow < 1 second'
  const pair=photoGallery([{...study,note,technique}])
  assert.match(pair.html,/aria-label="Technique for &quot;Dusk&quot;"/)
  assert.match(pair.html,/Light &amp; shadow &lt; 1 second<\/p><\/details><\/details><div class="photo-row"/)
  for(const bad of [{technique},{note,technique:' '},{note,technique:'A\nB'},{note,technique:42}])
    assert.throws(()=>photoGallery([{...study,...bad}]),/Technique/)
})

test('Photographs keep reading order and intrinsic ratios with or without a drawing',()=>{
  const frame={src:'/a.jpg',width:900,height:600,alt:'A "red" kite & its thread'}
  const single=photoGallery([{title:'Sky',frames:[frame]}])
  assert.match(single.html,/alt="A &quot;red&quot; kite &amp; its thread" width="900" height="600"/)
  assert.doesNotMatch(single.html,/<details|icon drawing/)
  const frames=[frame,{...frame,src:'/b.jpg',width:450},{...frame,src:'/c.jpg'}]
  const group=photoGallery([{title:'Views',collection:true,frames}])
  assert.deepEqual(Array.from(group.html.matchAll(/<img src="([^"]+)"/g),m=>m[1]),frames.map(f=>f.src))
  assert.equal(group.md.split('\n\n![').length,4)
  assert.match(group.html,/--columns:1.5fr 0.75fr/)
  assert.equal(group.html.match(/class="photo-row"/g).length,2)
  assert.throws(()=>photoGallery([{title:'Views',frames}]),/collection/)
  for(const bad of [{alt:' '},{width:0},{height:NaN},{src:'//host/a.jpg'},{src:'/../private.jpg'}])
    assert.throws(()=>photoGallery([{title:'View',frames:[{...frame,...bad}]}]))
  assert.throws(()=>photoGallery([{title:'View',mark:'play',frames:[frame]}]),/editorial/)
})

test('Pilot and DJ searches find the corresponding Pursuits drawings',()=>{
  for(const [term,key] of Object.entries({'private pilot':'flying',aviation:'flying',plane:'flying',
    DJ:'djing',vinyl:'djing',turntable:'djing',mixing:'djing'})){
    const hits=findIcons(catalog,term)
    assert.deepEqual(hits.map(i=>i.name),[key])
    assert.equal(hits[0].group,'Pursuits')
    assert.equal(hits[0].grid,48)
  }
})

test('Photo cues have distinct meanings from camera, duration and viewer controls',()=>{
  for(const [term,name] of Object.entries({camera:'photography',duration:'time',light:'moonlight',scale:'distance',
    'long exposure':'star-trails',viewfinder:'single-frame','previous photo':'previous','next photo':'next'})){
    assert.deepEqual(findIcons(catalog,term).map(m=>m.name),[name])
  }
})

test('An isolated Polished and Raw image pair is a progressive enhancement to Markdown',()=>{
  const final='![A & B](/studies/lens.svg "Polished")'
  const draft='![Initial line](/studies/lens-draft.svg "Raw")'
  const pair=final+'\n'+draft
  const html=renderWriting(pair)
  assert.match(html,/^<figure class="study">/)
  assert.match(html,/class="views"[^>]* hidden>/)
  assert.match(html,/data-view="polished" aria-pressed="true">Polished/)
  assert.match(html,/<details class="draft"><summary>Raw<\/summary>/)
  assert.match(html,/alt="A &amp; B"/)
  assert.match(html,/<input type="range"[^>]* hidden>/)
  for(const source of [final,draft,final+'\n\n'+draft,'Text '+pair,draft+'\n'+final,
    pair.replace('Initial line',''),pair.replace('/studies/','https://other.test/')]){
    assert.doesNotMatch(renderWriting(source),/<figure/)
  }
  const md=read('design/index.md')
  assert.match(md,/lens.svg "Polished"\)\n!\[.+lens-draft.svg "Raw"\)/)
  assert.doesNotMatch(md,/<(?:input|script|figure|dialog|svg)/)
  assert.match(read('design/index.html'),/class="study"/)
  assert.match(read('study.css'),/\.study\[data-mode=split\] \.divider::after/)
})

test('Compare keeps the draft on the left and escapes labels and captions',()=>{
  const figure=study('<img src="last.png">','<img src="first.png">',{
    labels:['Fin<ish','D&raft'], captions:['<last>','first & early']
  })
  assert.match(figure,/<figcaption[^>]*>.*D&amp;raft.*first &amp; early.*Fin&lt;ish.*&lt;last&gt;/)
  assert.doesNotMatch(figure,/<last>/)
  assert.match(read('study.css'),/\.study\[data-mode=pair\] \.layers[^}]+grid-template-columns:/)
  assert.ok(figure.indexOf('class="finish"')<figure.indexOf('class="draft"'),'no-script fallback opens on the finished image')
})

test('One tap compares both images on touch while desktop keeps a keyboard-operable divider',()=>{
  const control=()=>{
    const el={listeners:{},setAttribute(key,value){this[key]=value},
      addEventListener(key,handler){this.listeners[key]=handler}}
    return el
  }
  const buttons=['polished','raw','split'].map(view=>({...control(),dataset:{view},textContent:view,hidden:false}))
  const views={querySelectorAll:()=>buttons}
  const rawImage={...control(),complete:true,naturalWidth:360}
  const raw={...control(),querySelector:()=>rawImage}
  const media={...control(),matches:false}
  const range={...control(),get valueAsNumber(){return Number(this.value)},focus(){this.focused=true}}
  const art=control()
  const order=[art,raw]
  art.before=el=>{order.splice(order.indexOf(el),1);order.unshift(el)}
  const figure={dataset:{},style:{setProperty(key,val){this[key]=val}},
    querySelector:selector=>({'.views':views,'.finish':art,'.draft':raw,'input':range})[selector]}
  runInNewContext(read('study.js'),{document:{querySelectorAll:()=>[figure]},matchMedia:()=>media})
  assert.equal(figure.dataset.mode,'polished')
  assert.equal(views.hidden,false)
  assert.equal(buttons[2].hidden,false)
  assert.equal(range.hidden,true)
  assert.equal(raw['aria-hidden'],'true')
  buttons[1].listeners.click()
  assert.equal(figure.style['--reveal'],'100%')
  assert.equal(art['aria-hidden'],'true')
  assert.equal(buttons[1]['aria-pressed'],'true')
  assert.equal(raw['aria-hidden'],'false')
  function checkPair(){
    assert.equal(order[0],raw,'the earlier drawing comes first in reading order')
    assert.equal(order[1],art)
    assert.equal(figure.dataset.mode,'pair')
    assert.equal(buttons[2].hidden,false)
    assert.deepEqual(buttons.map(b=>b['aria-pressed']),['false','false','true'])
    assert.equal(range.hidden,true)
    assert.equal(raw['aria-hidden'],'false')
    assert.equal(art['aria-hidden'],'false')
  }
  buttons[2].listeners.click()
  checkPair()
  assert.ok(!range.focused)
  buttons[0].listeners.click()
  assert.equal(figure.dataset.mode,'polished')
  assert.equal(raw['aria-hidden'],'true')
  buttons[2].listeners.click()
  checkPair()
  media.matches=true
  media.listeners.change()
  assert.equal(figure.dataset.mode,'split')
  assert.equal(range.hidden,false)
  buttons[2].listeners.click()
  assert.equal(range.focused,true)
  assert.equal(range.hidden,false)
  assert.equal(figure.style['--reveal'],'50%')
  range.value=73
  range.listeners.input()
  assert.equal(figure.style['--reveal'],'73%')
  assert.equal(range['aria-valuetext'],'73% raw, 27% polished')
  range.value=100
  range.listeners.input()
  assert.equal(art['aria-hidden'],'true')
  media.matches=false
  media.listeners.change()
  checkPair()
  buttons[1].listeners.click()
  assert.equal(figure.dataset.mode,'raw')
  media.matches=true
  media.listeners.change()
  assert.equal(figure.dataset.mode,'raw')
  assert.equal(range.hidden,true)
  rawImage.listeners.error()
  assert.equal(figure.dataset.mode,'polished')
  assert.equal(views.hidden,true)
})

test('The GitHub proof stays in sync with the original drawings',async()=>{
  const {plate}=await import('./plate.mjs')
  assert.equal(readFileSync('drawings.svg','utf8'),plate(),'Run node design-system/src/plate.mjs from the repository root')
})

test('Aliases resolve to existing SVGs and partial matches start at a word boundary',()=>{
  const rows=JSON.parse(read('design/icons/index.json'))
  const search=text=>findIcons(rows,text).map(row=>row.name)
  for(const {name,label,aliases} of rows){
    for(const query of [name,label,...aliases])assert.deepEqual(search(query),[name],query)
  }
  assert.deepEqual(search('Camera LENS'),['photography'])
  assert.deepEqual(search('perspective'),['lens'])
  assert.deepEqual(search('FIELD-notes'),['note'])
  const subset=rows.filter(item=>['x','mail','copy'].includes(item.name))
  assert.deepEqual(findIcons(subset,'copy the email address').map(item=>item.name).sort(),['copy','mail'])
  assert.deepEqual(findIcons(subset,'example'),[])
  assert.deepEqual(search(''),[])
  assert.deepEqual(search('!!!'),[])
})

test('Agent lookup reads the same catalog as the build and needs no shell parsing',()=>{
  const lookup=(...args)=>JSON.parse(execFileSync(process.execPath,['src/find-icon.mjs',...args],{encoding:'utf8'}))
  assert.deepEqual(lookup('--list'),catalog)
  assert.deepEqual(lookup('camera','lens').map(item=>item.href),['/design/icons/photography.svg'])
  assert.deepEqual(lookup('!!!'),[])
})

test('Reject conflicting keys, terms and copies before writing assets',()=>{
  const first=['Field note','<path d="M1 2L3 4"/>',['notebook']]
  const second=['Journal','<path d="M5 6L7 8"/>']
  const attempt=other=>indexIcons({Writing:{note:first},Ideas:other})
  assert.throws(()=>attempt({note:second}),/Duplicate icon note/)
  assert.throws(()=>attempt({'bad/key':second}),/Invalid icon key/)
  assert.throws(()=>attempt({'field-note':second}),/already belongs to note/)
  assert.throws(()=>attempt({journal:[...second,['NoteBOOK']]}),/already belongs to note/)
  assert.throws(()=>attempt({journal:[...second,[' ']]}),/Empty icon term/)
  assert.throws(()=>attempt({journal:['Journal','<path  d="M1 2L3 4"/>']}),/Duplicate artwork/)
  assert.equal(attempt({journal:second}).catalog.length,2)
})

test('Review sheets use the source paths at actual editorial and control sizes',async()=>{
  const {comparison}=await import('./plate.mjs')
  const proof=comparison(['garba','running','photography'])
  for(const size of [28,48,96]){
    assert.equal(proof.split('width="'+size+'" height="'+size+'"').length-1,3)
  }
  const detail=icon('running').match(/<path .*(?=<\/svg>)/)[0]
  assert.equal(proof.split(detail).length-1,3)
  assert.ok(comparison(['copy','mail']).includes('width="16" height="16"'))
  assert.ok(comparison(['linkedin']).includes('viewBox="0 0 16 16"'))
  assert.throws(()=>comparison(['close','lens']),/same grid/)
  assert.throws(()=>comparison(['missing/icon']),/existing icon keys/)
})

test('The composition notes in HTML and Markdown point to the working sketch viewer',()=>{
  const sketch=read('design/index.html').split('id="sketches">')[1].split('</figure>')[0]
  assert.match(sketch,/data-view="polished" aria-pressed="true">Sketch 6/)
  assert.match(sketch,/data-view="raw" aria-pressed="false">Sketch 1/)
  assert.match(sketch,/data-view="split" aria-pressed="false">Compare/)
  assert.match(sketch,/<figcaption.*“A red pixel heart”.*“A red strawberry with green leaves, slightly shifting.”/)
  assert.equal(sketch.match(/src="\/lumen-strawberry.png"/g).length,2)
  for(const page of [read('design/index.html'),read('design/index.md')]){
    const blog=page.split(/<h3 id="blog">Blog<\/h3>|### Blog\n/)[1].split(/<h3 id="lens">|### Lens\n/)[0]
    assert.ok(blog.includes('https://nik-patel.com/writing/2026-12-06-the-blue-loop/#sketches'))
    for(const label of ['Sketch 6','Sketch 1','Compare'])assert.ok(blog.includes(label))
  }
})

test('Lens pairs conviction and reflection with the published entries in both guides',()=>{
  const md=read('design/index.md').split('### Lens\n')[1].split('\n### Pursuits')[0]
  const html=read('design/index.html').split('<h3 id="lens">Lens</h3>')[1].split('<h3 id="pursuits">')[0]
  for(const [form,slug] of [
    ['B · Conviction','2026-12-23-what-counts'],
    ['C · Reflection','2026-12-30-care']
  ]){
    const [heading,body]=readFileSync('../content/lens/'+slug+'.md','utf8').trim().split('\n\n')
    const title=heading.slice(2), href='https://nik-patel.com/lens/#'+slug
    assert.ok(md.includes('**'+form+'** · ['+title+']('+href+')\n\n> '+body))
    assert.ok(html.includes('<strong>'+form+'</strong> · <a href="'+href+'">'+title+'</a>'))
    assert.ok(html.split('<strong>'+form+'</strong>')[1].split('<strong>')[0].includes('<blockquote>\n<p>'+body+'</p>'))
  }
})

test('Editorial voice uses the same published Work excerpts in HTML and Markdown',()=>{
  const work=readFileSync('../content/work.md','utf8')
  const md=read('design/index.md').split('## Editorial voice\n')[1].split('\n## ')[0]
  const html=read('design/index.html').split('<section aria-labelledby="editorial-voice">')[1].split('</section>')[0]
  const examples=[...md.matchAll(/^> (.+)$/gm)].map(match=>match[1])
  assert.equal(examples.length,2)
  assert.deepEqual([...html.matchAll(/<blockquote>\s*<p>(.+?)<\/p>/g)].map(match=>match[1]),examples)
  for(const line of examples)assert.ok(work.split('\n').includes(line),line)
  for(const page of [md,html])assert.ok(page.includes('https://nik-patel.com/work/'))
})

test('Pursuits shows how to ask about credit, values and experience in both guides',()=>{
  const patterns=read('design/index.md').split('## Patterns\n')[1].split('\n## ')[0]
  const md=patterns.split('### Pursuits\n')[1]
  const html=read('design/index.html').split('<h3 id="pursuits">')[1].split('</section>')[0]
  const prompts=[...md.matchAll(/^\*\*(Credit|Values|Experience)\.\*\* (.+\?)$/gm)]
  assert.deepEqual(prompts.map(([,topic])=>topic),['Credit','Values','Experience'])
  for(const [,topic,question] of prompts)assert.ok(html.includes('<strong>'+topic+'.</strong> '+question))
  for(const example of [md,html]){
    assert.ok(example.includes('Garba · B · Personal and reflective'))
    assert.match(example,/“I” for starting the group and “we” for what the team built/)
    assert.match(example,/What happens to the rest of your day once the music starts\?/)
  }
})

test('A multi-paragraph pursuit keeps the same wording and breaks in HTML and copied Markdown',async()=>{
  const {entry}=await import('./design/entry.mjs')
  const {copyEntry}=await import('../public/entry.js')
  const paragraphs=['One person starts a group.','The group grows together.','They look forward to the next dance.']
  const body=paragraphs.join('\n\n')
  const {html,markdown}=entry({title:'Garba',slug:'garba',body,mark:'garba'},{collection:'/pursuits/'})
  assert.deepEqual([...html.matchAll(/<p>(.*?)<\/p>/g)].map(([,text])=>text),paragraphs)
  const url='/pursuits/garba.md'
  assert.ok(html.includes('data-action="copy" href="'+url+'"'))
  const writes=[]
  const result=await copyEntry(url,{
    load:async path=>({ok:path===url,text:async()=>markdown}),
    clipboard:{writeText:async value=>writes.push(value)}
  })
  assert.equal(result.state,'copied')
  assert.deepEqual(writes,['# Garba\n\n'+body+'\n'])
})

test('The voice guide teaches both sentence structures from the Garba film in HTML and Markdown',()=>{
  const md=read('design/index.md').split('### Sentence flow\n')[1].split('\n## ')[0]
  const html=read('design/index.html').split('<h3>Sentence flow</h3>')[1].split('</section>')[0]
  for(const example of [md,html]){
    assert.ok(example.includes('/design/motion/')&&example.includes('The Next Beat'))
    assert.match(example,/Context first[\s\S]*Context woven in/)
    assert.doesNotMatch(example,/Preferred phrasing/i)
    assert.match(example,/When the spin ends, the camera stays with the dancers for one more beat[.]/)
    assert.match(example,/The camera stays with the dancers for one more beat after the spin[.]/)
  }
})

test('Connected sentences are editing examples in both guides and preserve the source details',()=>{
  const work=readFileSync('../content/work.md','utf8')
  const story=readFileSync('../content/posts/2026-12-06-the-blue-loop.md','utf8')
  assert.ok(work.includes('Sometimes I’m the one holding things up.'))
  assert.ok(story.includes('It saw a heart in the first sketch and a strawberry by the sixth.'))
  const md=read('design/index.md').split('### Connecting sentences\n')[1].split('\n## ')[0]
  const html=read('design/index.html').split('<h3>Connecting sentences</h3>')[1].split('</section>')[0]
  for(const example of [md,html]){
    assert.ok(example.includes('https://nik-patel.com/work/'))
    assert.ok(example.includes('https://nik-patel.com/writing/2026-12-06-the-blue-loop/'))
    assert.ok(example.includes('Revised B · Approved for written paragraphs.'))
    assert.doesNotMatch(example,/^> |<blockquote>/m)
  }
  const paragraphs=[...html.matchAll(/<p>(.*?)<\/p>/gs)].map(m=>m[1])
  for(const [first,next] of [
    ['Nik lets his AI agents book time with him because sometimes he’s the one holding things up.',
     'A decision they can talk through in ten or fifteen minutes shouldn’t have to wait until he remembers to check in.'],
    ['The second AI saw a heart in the first sketch and a strawberry by the sixth.',
     'It never mentioned the blue loop above the leaves. Nik would have missed his favorite part if he’d only asked whether the drawing looked like a strawberry.']
  ]){
    assert.ok(md.includes(first+'\n\n'+next))
    const index=paragraphs.indexOf(first)
    assert.ok(index>=0)
    assert.equal(paragraphs[index+1],next)
  }
})

test('The Lumen callback matches the published ending in both guides',()=>{
  const story=readFileSync('../content/posts/2026-12-06-the-blue-loop.md','utf8')
  assert.ok(story.includes('a strawberry was a good place to put a strand of DNA.'))
  assert.ok(story.includes('16 pixels wide and 16 pixels tall'))
  const ending='It never mentioned the blue loop above the leaves. Lumen had 256 pixels to work with and still found room for a strand of DNA.'
  assert.equal(story.trim().split('\n\n').at(-1),ending)
  const md=read('design/index.md').split('### Callback endings\n')[1].split('\n## ')[0]
  const html=read('design/index.html').split('<h3>Callback endings</h3>')[1].split('</section>')[0]
  assert.ok(md.split('\n\n').includes(ending))
  assert.ok(html.includes('<p>'+ending+'</p>'))
  for(const guide of [md,html]){
    assert.ok(guide.includes('https://nik-patel.com/writing/2026-12-06-the-blue-loop/'))
    assert.doesNotMatch(guide,/^> |<blockquote>/m)
  }
})

test('Guide and agent use the same approved decision list',()=>{
  const rules=readFileSync('../.agents/skills/nik-patel-design/references/decisions.md','utf8').trim()
  const skill=readFileSync('../.agents/skills/nik-patel-design/SKILL.md','utf8')
  assert.ok(skill.includes('](references/decisions.md)'))
  assert.ok(read('design/index.md').includes('##'+rules))
  const html=read('design/index.html')
  assert.ok(html.includes('<summary>Approved decisions</summary>'))
  for(const [,name] of rules.matchAll(/^- \*\*(.*?)\*\*/gm)){
    assert.ok(html.includes('<strong>'+name+'</strong>'))
  }
})

test('Icon search shares the command-line lookup and preserves the unfiltered fallback',()=>{
  const html=read('design/index.html')
  assert.ok(html.includes('role="search" aria-label="Icon library" hidden'))
  assert.match(html,/aria-controls="icon-results"/)
  assert.doesNotMatch(read('guide.css'),/\.icon-search\b/)
  assert.equal(read('design/icons/lookup.js'),readFileSync('src/design/catalog.mjs','utf8'))
  assert.ok(read('gallery.js').includes('[28,48,96]'))
  const search=term=>findIcons(catalog,term).map(item=>item.name)
  assert.deepEqual(search('taking pictures'),['photography'])
  assert.deepEqual(search('camera lens'),['photography'])
  assert.deepEqual(search('find'),['search'])
  assert.ok(search('danc').includes('garba'))
  for(const word of ['spin','spins'])assert.deepEqual(search(word),['garba'])
  assert.ok(search('photogra').includes('photography'))
  assert.deepEqual(search('zzzzzzzz'),[])
  assert.ok(!read('contact/index.html').includes('gallery.js'))
})

test('Heading drawings are optional, keep the title and never stand in for tools',async()=>{
  const {entry,heading,readingList}=await import('./design/entry.mjs')
  assert.match(heading('Through my lens'),/section-title"><h1>Through my lens<\/h1>/)
  assert.ok(heading('Through my lens',{mark:'lens'}).includes(icon('lens')+'<h1>Through my lens</h1>'))
  assert.throws(()=>heading('Title',{mark:'share'}),/editorial/)
  assert.throws(()=>heading('   ',{mark:'lens'}),/words/)
  const item={title:'A & B',slug:'something',body:'A [link](/) and `</textarea>`.',mark:'care'}
  for(const slug of ['','../a','a#b'])assert.throws(()=>entry({...item,slug}),/slug/)
  assert.throws(()=>entry({...item,href:'//another.test/'}),/directory/)
  assert.throws(()=>readingList({title:'Lens',items:[],files:'/../'}),/directory/)
  const {html,markdown}=entry(item,{collection:'/lens/'})
  assert.ok(html.includes(icon('care')+'<h2 id="something">A &amp; B</h2>'))
  assert.match(html,/aria-label="Actions for A &amp; B"/)
  assert.doesNotMatch(html,/<\/textarea>/)
  assert.equal(markdown,'# A & B\n\n'+item.body+'\n')
  const post={title:'Post',slug:'post',mark:'garba',href:'/writing/post/',first:'First line.'}
  const blog={title:'Blog',mark:'blog',items:[post],links:true}
  for(const layout of ['plain','section','entries']){
    const {html}=readingList({...blog,layout})
    assert.equal(html.includes(icon('blog')),layout==='section')
    assert.equal(html.includes(icon('garba')),layout==='entries')
    assert.match(html,/<h2 id="post"><a href="\/writing\/post\/">Post<\/a><\/h2>/)
    assert.ok(html.includes('data-action="share" href="/writing/post/"'))
    assert.ok(html.includes('data-action="copy" href="/writing/post/index.md"'))
    assert.doesNotMatch(html,/fieldset|mark-study/)
  }
  assert.throws(()=>readingList({...blog,items:[post,post]}),/Duplicate/)
})

test('One study changes only the drawings. The two links stand on their own without scripts',async()=>{
  const {reviewRoute}=await import('./design/entry.mjs')
  const html=read('design/reading/index.html'), md=read('design/reading/index.md')
  assert.match(html,/name="marks" value="entries" checked/)
  for(const pick of ['section','plain'])assert.ok(html.includes('name="marks" value="'+pick+'"'))
  assert.doesNotMatch(html,/entry-trigger|entry-actions|name="layout"/)
  assert.doesNotMatch(md,/Copy link|Copy Markdown|<button|<svg|placement|A · |B · |C · /)
  const files=readdirSync('content/reading')
  assert.equal(html.split('class="entry-tools"').length-1,files.length)
  assert.equal(html.split('class="entry-sheet"').length,2)
  for(const name of ['share','copy'])assert.equal(html.split(icon(name)).length-1,files.length)
  for(const file of files){
    const slug=file.slice(0,-3)
    const source=readFileSync('content/reading/'+file,'utf8').trim()
    assert.equal(read('design/reading/'+file).trim(),source)
    assert.ok(html.includes('data-action="share" href="'+reviewRoute+'#'+slug+'"'))
    assert.ok(html.includes('data-action="copy" href="'+reviewRoute+file+'"'))
    assert.ok(md.includes('#'+source))
  }
  assert.deepEqual(findIcons(catalog,'send').map(i=>i.name),['share'])
  assert.ok(read('entry.css').includes('min-width:var(--target);min-height:var(--target)'))
})

test('Sharing targets the original entry and respects native cancellation',async()=>{
  const {shareEntry}=await import('../public/entry.js')
  const payload={title:'Entry',url:'https://example.test/lens/#entry'}
  const sent=[]
  const share=async value=>sent.push(value)
  assert.equal(await shareEntry(payload,{share}),'shared')
  assert.equal(await shareEntry(payload,{}),'fallback')
  assert.equal(await shareEntry(payload,{share,canShare:()=>false}),'fallback')
  for(const [name,result] of [['AbortError','cancelled'],['NotAllowedError','fallback']]){
    assert.equal(await shareEntry(payload,{share(){throw new DOMException('Unavailable',name)}}),result)
  }
  assert.deepEqual(sent,[payload])
})

test('Copy writes only source Markdown, starts in the tap and keeps a manual fallback',async()=>{
  const {copyEntry}=await import('../public/entry.js')
  const md='# Title\n\nA [link](/design/) and *emphasis*.\n'
  const url='/lens/item.md', response={ok:true,text:async()=>md}
  const load=async()=>response
  const writes=[]
  const clipboard={writeText:async value=>writes.push(value)}
  assert.deepEqual(await copyEntry(url,{load,clipboard}),{state:'copied'})
  let deliver,started=false
  const pending=new Promise(resolve=>{deliver=resolve})
  class Item{constructor(data){this.data=data}}
  const copying=copyEntry(url,{load:()=>pending,Item,clipboard:{async write([item]){
    started=true
    const file=await item.data['text/plain']
    writes.push(await file.text())
  }}})
  assert.ok(started)
  deliver(response)
  assert.deepEqual(await copying,{state:'copied'})
  for(const disabled of [null,{writeText(){throw Error('Denied')}},{write(){throw Error('Denied')}}]){
    assert.deepEqual(await copyEntry(url,{load,clipboard:disabled,Item}),{state:'manual',text:md})
  }
  for(const fail of [async()=>({ok:false}),async()=>({ok:true,text:async()=>'<html>Sign in</html>'}),async()=>{throw Error('Offline')}]){
    assert.deepEqual(await copyEntry(url,{load:fail,clipboard}),{state:'unavailable'})
    assert.deepEqual(await copyEntry(url,{load:fail,Item,clipboard:{write(){throw Error('Denied')}}}),{state:'unavailable'})
  }
  assert.deepEqual(writes,[md,md])
})

test('Navigation uses four named links in the same order with optional visible labels',async()=>{
  const {destinationLinks,readingDestination}=await import('./design/navigation.mjs')
  const study=read('design/navigation/index.html')
  const md=read('design/navigation/index.md')
  const nav=study.match(/<nav aria-label="Explore">(.+?)<\/nav>/)[1]
  const links=Array.from(md.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g),match=>match.slice(1))
  assert.deepEqual(links.map(([label])=>label),['Blog','Lens','Pursuits','Contact'])
  assert.equal(nav.split('<a ').length-1,4)
  for(const [label,href] of links){
    const drawing=icon(label.toLowerCase())
    assert.ok(nav.includes('<a href="'+href+'">'+drawing+'<span>'+label+'</span></a>'))
    assert.ok(drawing.includes('aria-hidden="true"'))
  }
  assert.match(study,/name="layout" value="icons" checked/)
  assert.match(study,/name="tone" value="detail" checked/)
  assert.doesNotMatch(md,/<svg|input|nav-choices|data-detail/)
  assert.equal(destinationLinks(links),'<div class="destinations"><nav aria-label="Explore">'+nav+'</nav></div>')
  assert.throws(()=>destinationLinks([['Blog','#lens']]),/navigation/)
  assert.doesNotMatch(read('design/index.html'),/class="nav-choices"/)
  assert.throws(()=>destinationLinks([['Contact','//example.test']]),/navigation/)
  assert.throws(()=>readingDestination('Lens','//example.test'),/return link/)
  assert.ok(readingDestination('Lens','/lens/').includes('icon-lens'))
  assert.equal(readingDestination('Pilot','/pursuits/flying/'),'<a href="/pursuits/flying/">Pilot</a>')
  assert.ok(read('design/index.html').includes('href="/design/navigation/"'))
  const style=read('navigation.css')
  const base=style.split('/* Alternatives')[0]
  assert.doesNotMatch(base,/@container|(?:min|max)-width:\s*\d+rem\)|\.icon\s*\{display:none/)
  assert.match(base,/\.destinations nav \.icon,\.reading a\.destination \.icon\{\s*display:block;width:var\(--nav-drawing\)/)
  assert.ok(base.includes('a:hover span')&&base.includes('a.destination:is(:active,:focus-visible) span{opacity:1}'))
  assert.ok(base.includes('min-width:var(--target);min-height:var(--target)'))
  assert.ok(style.includes('.nav-study .destinations:has([value="words"]:checked) nav .icon{display:none}'))
  assert.ok(read('design/index.md').includes('at every width'))
})
test('Every drawing, control and service link has one red signature dot on the page, sheet and file',()=>{
  const plate=readFileSync('drawings.svg','utf8')
  for(const {name,href,grid} of catalog){
    const svg=read(href.slice(1))
    assert.ok(svg.includes('color="'+tokens.colors.ink+'"'),name)
    for(const version of [svg,icon(name)]){
      assert.doesNotMatch(version,/(?:stroke|fill)="#/i)
      assert.equal(version.split('data-detail=').length,2,name)
      const detail=version.match(/<g data-detail="accent" color="(#[a-f0-9]+)"[^>]*>(.*?)<\/g>/)
      assert.equal(detail?.[1],tokens.colors.interaction,name)
      const dots=[...detail[2].matchAll(/<circle cx="([^"]+)" cy="([^"]+)" r="([^"]+)" fill="currentColor" stroke="none"\/>/g)]
      assert.equal(dots.length,1,name)
      const [x,y,r]=dots[0].slice(1).map(Number)
      assert.ok(r>={48:1.9,24:1.7,16:1}[grid],name)
      assert.ok([x,y].every(c=>c>=r && c+r<=grid),name)
      assert.match(version.replace(detail[0],''),/<(?:path|circle|rect) /,name)
    }
    assert.ok(plate.includes(svg.slice(svg.indexOf('>')+1,svg.indexOf('</svg>'))),name)
  }
  assert.equal(plate.split('data-detail=').length-1,catalog.length)
  assert.ok(read('design/index.html').includes('value="detail" selected'))
  assert.ok(read('style.css').includes('forced-colors:active'))
  assert.notEqual(icon('contact'),icon('mail'))
  assert.match(icon('share'),/M8 9H5.75/)
  assert.equal(icon('share').match(/<circle /g).length,1)
  assert.match(icon('share'),/M12 15.25V2/)
  const guide=read('design/index.html')
  for(const value of [tokens.colors.ink,tokens.colors.lake,tokens.colors.interaction,'custom','detail','inherit']){
    assert.ok(guide.includes('value="'+value+'"'))
  }
})

test('The outbound arrow stays separate from each original service logo',()=>{
  for(const [name,file] of [['linkedin','linkedin'],['x','twitter-x'],['github','github']]){
    const logo=readFileSync('src/design/brands/'+file+'.svg','utf8').match(/<svg[^>]*>([\s\S]+)<\/svg>/)[1].trim()
    assert.ok(icon(name).includes(logo+'</g><g data-detail='))
  }
})

test('Contact opens and dismisses in the same event without timing the panel',()=>{
  const events={}
  const trigger={setAttribute(){},addEventListener(_,f){events.open=f}}
  let visible=false,prevented=false
  const panel={id:'contact',showModal(){visible=true},close(){visible=false},addEventListener(_,f){events.dismiss=f}}
  runInNewContext(read('contact.js'),{document:{
    querySelector:()=>panel,querySelectorAll:key=>key.startsWith('nav ')?[trigger]:[]
  }})
  events.open({metaKey:true})
  assert.equal(visible,false)
  events.open({preventDefault(){prevented=true}})
  assert.ok(visible&&prevented)
  events.dismiss({target:panel})
  assert.equal(visible,false)
  assert.doesNotMatch(read('style.css'),/(?:#contact|\.contact-sheet)(?:::[\w-]+|\[open\])?\s*\{[^}]*\b(?:animation|transition)\s*:\s*(?!none)/)
  assert.match(read('design/index.md'),/Open and close instantly/)
})

test('Approved cuts share timed direction in HTML and Markdown without embedding private media',async()=>{
  const {films,briefs,second}=await import('./design/film-guide.mjs')
  const html=read('design/motion/index.html'),md=read('design/motion/index.md')
  const guide=read('design/index.md')
  assert.deepEqual(films.map(f=>[f.title,f.frames/f.rate]),[['Patang',18],['The Next Beat',21],['The First Tug',13]])
  const quotes={'Patang':'roots'}
  const dance=films.find(f=>f.title==='The Next Beat')
  assert.equal(dance.line,undefined)
  assert.match(dance.question,/after a spin/)
  for(const film of films){
    const {title,rate,frames,line,beats}=film
    if(quotes[title]){
      const original=readFileSync('../content/'+quotes[title]+'.md','utf8')
      assert.ok(original.toLowerCase().includes(line.toLowerCase()))
    }
    const lead=line?'“'+line+'”':film.question
    assert.ok(md.includes(lead)&&html.includes(lead))
    assert.ok(guide.includes(title))
    assert.equal(beats[0][0],0)
    for(const [j,[start,label,action]] of beats.entries()){
      assert.ok(Number.isInteger(start)&&start<(beats[j+1]?.[0]??frames))
      for(const text of [second(start,rate),label,action,title]){
        assert.ok(md.includes(text)&&html.includes(text),text)
      }
    }
    assert.ok(html.includes('for '+title+'</span></summary>'))
  }
  for(const [label,copy] of briefs){
    for(const text of [label,copy])assert.ok(md.includes(text)&&html.includes(text))
  }
  assert.ok(html.includes('<details class="new-film">'))
  assert.ok(html.includes('id="study">A closer look</h2><p class="subtitle">Illustration study · Under review'))
  assert.ok(guide.includes('Approved decisions')&&guide.includes('**Short films.**'))
  assert.doesNotMatch(html+md,/<video|data:video|\.(mp4|mov|wav|zip)\b|file:\/\/|\/mnt\//i)
})

test('The First Tug stays wide around the 32-frame insert and closes with the source credit',async()=>{
  const {films}=await import('./design/film-guide.mjs')
  const cut=films.find(f=>f.title==='The First Tug')
  assert.equal(cut.line,undefined)
  assert.equal(cut.rate,24)
  assert.deepEqual(cut.beats.map(([start,label])=>[start,label]),
    [[0,'Wide'],[86,'Grip'],[118,'Wide'],[216,'Painting']])
  const timing=cut.beats.map(([start],i)=>(cut.beats[i+1]?.[0]??cut.frames)-start)
  assert.deepEqual(timing,[86,32,98,96])
  assert.ok(read('design/motion/index.html').includes(timing.map(n=>'<i style="flex:'+n+'"></i>').join('')))
  for(const page of ['design/motion/index.html','design/motion/index.md']){
    const content=read(page)
    assert.ok(content.includes('https://lumen.codeticks.com/p/2027-01-01T02-00-00-033Z'))
    assert.ok(content.includes('Lumen, an AI artist, made by CodeTicks.'))
    assert.ok(!content.includes('“'+cut.question+'”'))
    assert.ok(content.includes(cut.direction))
  }
})

test('Collection and story previews preserve the same public destination and credit',async()=>{
  const {filmPreview}=await import('./design/film-preview.mjs')
  const html=read('design/motion/index.html'),md=read('design/motion/index.md')
  const links=Array.from(html.matchAll(/<a class="film-preview" data-context="(\w+)" href="#study">([\s\S]+?)<\/a>/g))
  assert.deepEqual(links.map(m=>m[1]),['collection','story'])
  assert.equal(links[0][2],links[1][2])
  assert.match(links[0][2],/src="\/kite\.webp" alt=""/)
  assert.match(links[0][2],/Illustration study · 19 s/)
  assert.ok(md.includes('[A closer look](/design/motion/#study) · Illustration study · 19 s'))
  for(const label of ['A · Compact','B · Full frame']){
    for(const guide of [html,md,read('design/index.md')])assert.ok(guide.includes(label))
  }
  const source={title:'A < B',credit:'Lee & Jo',poster:'/still.jpg',href:'/writing/example/',seconds:18}
  const cover=filmPreview(source,'story')
  assert.ok(cover.includes('A &lt; B')&&cover.includes('Lee &amp; Jo'))
  assert.throws(()=>filmPreview(source,'other'))
  for(const override of [{title:''},{credit:''},{seconds:0},{href:'//example.com'},{poster:'../private.png'}]){
    assert.throws(()=>filmPreview({...source,...override},'collection'))
  }
})

test('The film is optional, described in Markdown and isolated from ordinary reading',async()=>{
  const page=read('design/motion/index.html'),md=read('design/motion/index.md')
  const {frameAt,shots}=await import('../public/motion-study.js')
  assert.deepEqual(Array.from(page.matchAll(/data-jump="([^"]+)"/g),m=>m[1]),shots.map(s=>s.name))
  const layers=Array.from(page.matchAll(/data-layer="([^"]+)"/g),m=>m[1])
  assert.deepEqual(layers.sort(),Object.keys(frameAt(0)).sort())
  for(const name of ['kite.webp','studies/lens.svg','studies/lens-draft.svg','lumen-strawberry.png']){
    assert.ok(page.includes('href="/'+name+'"')&&existsSync('dist/'+name))
  }
  for(const line of ['I want a quiet page.','an illustrative sketch','It never mentioned the blue loop.']){
    assert.ok(page.includes(line)&&md.includes(line))
  }
  assert.doesNotMatch(md,/<(?:svg|button|script)/)
  assert.match(page,/data-controls hidden/)
  assert.match(page,/aria-label="Film position" type="range"/)
  assert.ok(page.includes('href="/contact/"')&&page.includes('src="/motion-study.js"'))
  assert.doesNotMatch(page,/<dialog|autofocus|autoplay|nik-ink|nik-signature/)
  assert.doesNotMatch(read('motion-study.css'),/::backdrop|animation:|position:fixed|infinite/)
  assert.ok(read('design/index.md').includes('](/design/motion/)'))
  for(const path of paths)if(path!=='design/motion/index.html')assert.doesNotMatch(read(path),/motion-study\.(?:js|css)/)
})

test('The string meets the Lens horizon, polished precedes the sketch and the loop holds',async()=>{
  const {frameAt,shots,duration}=await import('../public/motion-study.js')
  assert.equal(frameAt(shots[0].still).skyline.opacity,1)
  assert.equal(frameAt(5900).string.d,'M92 240C136 204.8 197.6 226.8 268 165.2')
  const polished=frameAt(shots[1].still)
  assert.equal(polished.plate.opacity,1)
  assert.equal(polished.paper.width,0)
  assert.equal(frameAt(8700).paper.width,360)
  assert.equal(frameAt(11800).heart.opacity,1)
  assert.equal(frameAt(shots[2].still).fruit.opacity,1)
  assert.equal(frameAt(duration).ending.opacity,1)
  assert.deepEqual(frameAt(duration-1300),frameAt(duration))
  for(let t=0;t<=duration;t+=125){
    for(const attrs of Object.values(frameAt(t))){
      for(const value of Object.values(attrs))assert.doesNotMatch(String(value),/NaN|undefined|Infinity/)
      if('opacity' in attrs)assert.ok(attrs.opacity>=0&&attrs.opacity<=1)
    }
  }
})

test('The reader controls play, pause, stills, reduced motion and replay',async()=>{
  const {preview,frameAt,shots,duration}=await import('../public/motion-study.js')
  const element=(data={})=>({dataset:data,addEventListener(key,fn){this[key]=fn},
    setAttribute(key,val){this[key]=val},getAttribute(key){return this[key]}})
  const doc=element(),media=element(),bar=element(),play=element(),label={},time={},note={}
  const jumps=shots.map(s=>element({jump:s.name}))
  const layers=Object.keys(frameAt(0)).map(layer=>element({layer}))
  const controls={querySelectorAll:()=>jumps,querySelector:key=>({'[data-play]':play,'input':bar,'time':time})[key]}
  play.querySelector=()=>label
  let tick=null
  const win={matchMedia:()=>media,requestAnimationFrame(next){tick=next;return 0},cancelAnimationFrame(){tick=null}}
  const step=ms=>{const run=tick;tick=null;run(ms)}
  media.matches=false
  preview({ownerDocument:doc,querySelector:key=>key==='[data-controls]'?controls:note,querySelectorAll:()=>layers},win)
  assert.equal(tick,null)
  assert.equal(bar.value,0)
  play.click();step(0);step(600)
  assert.equal(label.textContent,'Pause')
  play.click()
  assert.equal(tick,null)
  play.click();step(900);step(1300)
  assert.equal(bar.value,1000)
  doc.keydown({key:'Escape'})
  assert.equal(tick,null)
  play.click();bar.value=2000;bar.input()
  assert.equal(tick,null)
  assert.equal(bar.value,2000)
  play.click();media.matches=true;media.change()
  assert.equal(tick,null)
  assert.ok(play.hidden&&!note.hidden)
  play.click()
  assert.equal(tick,null)
  jumps[1].click()
  assert.equal(bar.value,shots[1].still)
  assert.equal(jumps[1]['aria-current'],'true')
  media.matches=false;media.change();play.click()
  doc.hidden=true;doc.visibilitychange()
  doc.hidden=false;doc.visibilitychange()
  assert.equal(tick,null)
  play.click();step(0);step(duration)
  assert.equal(label.textContent,'Replay')
  assert.equal(tick,null)
  play.click();step(0);step(270)
  assert.equal(layers.find(l=>l.dataset.layer==='ending').opacity,.5)
  step(1040)
  assert.equal(bar.value,500)
  bar.pointerdown()
  assert.equal(tick,null)
})

test('Signed films keep the name off the closing artwork and have a direct text alternative',async()=>{
  const {collectionFilm}=await import('./design/film-preview.mjs')
  for(const file of ['design/motion/index.html','design/motion/index.md']){
    assert.ok(read(file).includes('The signature takes the place of a typed name.'))
  }
  assert.ok(read('design/index.md').includes('**Film signature.**'))
  const film={title:'An "evening" flight',poster:'/films/plane.webp',seconds:21.5,
    credit:'Illustrated film',href:'/films/flight.mp4',description:'A plane crosses a runway.'}
  const {html,md}=collectionFilm(film,'https://nik-patel.com')
  assert.ok(html.includes('data-title="An &quot;evening&quot; flight"'))
  assert.ok(html.includes('<details')&&html.includes(film.description))
  assert.ok(md.includes('https://nik-patel.com/films/flight.mp4')&&md.includes(film.description))
  for(const change of [{href:'//host/movie.mp4'},{href:'/films/../bad.mp4'},{href:'/films/movie.exe'},{description:''}]){
    assert.throws(()=>collectionFilm({...film,...change},'https://nik-patel.com'))
  }
})


test('The destination selects one preview while the close-up and ending stay under review',()=>{
  const html=read('design/reader/index.html'),md=read('design/reader/index.md')
  const original=readFileSync('../content/posts/2026-12-06-the-blue-loop.md','utf8').trim()
  const ending=original.split('\n\n').at(-1)
  for(const page of [html,md]){
    for(const text of ['review','The blue loop','Three clicks','Pilot',ending])assert.ok(page.includes(text),text)
    for(const key of ['link','detail','ending'])assert.ok(page.includes('#'+key))
  }
  assert.match(html,/name="robots" content="noindex,nofollow"/)
  assert.match(html,/01 · Approved/)
  assert.equal(html.match(/Under review/g).length,2)
  assert.doesNotMatch(html+md,/A · The original|B · The mark|name="example"/)
  assert.match(read('design/index.md'),/\*\*Link previews\.\*\* Show what the link opens/)
  for(const file of ['pilot.png','three-clicks.jpg','blue-loop.png']){
    for(const page of [html,md])assert.ok(page.includes('/previews/'+file))
    assert.deepEqual(readFileSync('dist/previews/'+file),readFileSync('../content/previews/'+file))
  }
  assert.match(html,/href="\/lumen-strawberry.png"/)
  assert.match(html,/class="optical"/)
  assert.ok(read('reader.css').includes('prefers-reduced-motion:no-preference'))
  assert.ok(read('design/index.md').includes('](/design/reader/#link)'))
  assert.doesNotMatch(html+md,/nik-signature|<video|autoplay|<script|<form/)
  assert.doesNotMatch(md,/<svg|<input|<div/)
})
