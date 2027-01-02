import {copyFileSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs'
import {marked} from 'marked'
import {tokens,tokenCSS} from './tokens.mjs'
import {catalog,icon} from './icons.mjs'
import {gallery,lensStudy} from './gallery.mjs'
import {photoGallery} from './photography.mjs'
import {counts} from './counts.mjs'
import {architectureStudy,lumenMap} from './architecture.mjs'
import {metaphorStudy} from './metaphors.mjs'
import {changeStudy,writeChangeViews} from './time-and-change.mjs'
import {renderWriting} from './study.mjs'
import {plate,strawberryStudy} from './strawberry.mjs'
import {renderSkyline} from '../identity.mjs'
import {breezeMs} from '../../public/kite-motion.js'

const palette = {paper:'Paper',ink:'Ink',muted:'Muted',interaction:'Interaction'}
const colorValue = name => tokens.colors[name].toUpperCase()
const typeSample = '<div class="type-sample"><span>Newsreader<small>Names and titles</small></span><span>DM Sans<small>Body and links</small></span></div>'
const swatches = '<ul class="swatches">'+Object.entries(palette).map(([key,label])=>
  '<li><i style="background:var(--'+key+')" aria-hidden="true"></i>'+label+'<small>'+colorValue(key)+'</small></li>'
).join('')+'</ul>'
const states = '<ul class="states">'+[['share','Share'],['copy','Copy'],['check','Copied'],['mail','Email'],['close','Close']].map(
  ([name,label])=>'<li>'+icon(name)+label+'</li>'
).join('')+'</ul>'

export function writeAssets(){
  mkdirSync('dist/design/icons',{recursive:true})
  copyFileSync(new URL('./catalog.mjs',import.meta.url),'dist/design/icons/lookup.js')
  writeFileSync('dist/design/tokens.json',JSON.stringify(tokens,null,2)+'\n')
  writeFileSync('dist/design/tokens.css',tokenCSS)
  writeFileSync('dist/design/icons/index.json',JSON.stringify(catalog,null,2)+'\n')
  for (const {name,href} of catalog)writeFileSync('dist'+href,icon(name,{file:true})+'\n')
  mkdirSync('dist/studies',{recursive:true})
  copyFileSync('public/studies/lumen-metaphors.webp','dist/studies/lumen-metaphors.webp')
  writeChangeViews()
  writeFileSync('dist'+lumenMap.href,lumenMap.svg+'\n')
  for (const {href,svg} of counts)writeFileSync('dist'+href,svg+'\n')
  writeFileSync('dist/studies/lens.svg',lensStudy())
  // The public example shows the construction of an existing illustration.
  // Keep the detail local so its Markdown image works outside the guide.
  const kite=readFileSync('public/kite.webp').toString('base64')
  writeFileSync('dist/studies/kite-detail.svg',
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="829 201 375 250" width="990" height="660">'+
    '<title>The curved spar across the kite</title><image width="1536" height="1024" href="data:image/webp;base64,'+kite+'"/></svg>')
}

// Paired HTML and plain Markdown keep the guide usable without any artwork.
export const distanceStudy={
    title:'Distance',mark:'distance',
    frames:[
      {src:'/kite.webp',width:1536,height:1024,alt:'A long thread connects a red kite to the Chicago skyline.'},
      {src:'/studies/kite-detail.svg',width:990,height:660,alt:'A bowed spar stretches between the corners of the paper kite.'}
    ],
    note:'From the city, the kite looks like a red diamond. Up close, you can see the bow that holds the paper taut.',
    technique:'Both views come from one illustration. The second frames a 375 × 250 area around the curved spar.'
  }

export function guide(source,{nav,navMarkdown,details,decisions}){
  const [decisionTitle,...rules]=decisions.trim().split('\n')
  if(decisionTitle!=='# Approved decisions'||!rules.some(line=>line.startsWith('- ')))throw Error('Check the approved decision list')
  const specs=[
    'Set entry titles at '+tokens.type['entry-title']+' and body text at '+tokens.type['entry-text']+'.',
    'Limit the reading column to '+tokens.space.measure+'. Allow '+tokens.space['entry-gap']+' between Lens entries and pursuits.',
    'Share and Copy use '+tokens.controls['action-size']+' symbols in separate '+tokens.controls.target+' targets. Align both with the first line of the title.',
    'Leave '+tokens.space['mark-gap']+' between a drawing and its entry title. Put the drawing in the margin on wide screens.',
    'The Blog heading ranges from 1.875rem to 2.25rem. Give each mobile drawing a '+tokens.controls.target+' or larger touch target.',
    'Use words on wide screens. At 40rem and below, use four drawings with a small red detail. Keep each link’s name available to assistive technology.',
    'Each breeze lasts '+breezeMs/1000+' seconds. Keep the skyline, signature and text still.'
  ].map(line=>'- '+line).join('\n')
  const photography=photoGallery([distanceStudy],{level:3})
  const architecture=architectureStudy()
  const metaphors=metaphorStudy()
  const change=changeStudy()
  const specimens={
    sketches:[strawberryStudy({href:plate}),'![Sketch 1 resembles a heart. In Sketch 6 a blue loop rises above the strawberry’s leaves.]('+plate+')'],
    change:[change.html,change.md],
    metaphors:[metaphors.html,metaphors.md],
    architecture:[architecture.html,architecture.md],
    ...Object.fromEntries(counts.map(({key,href,alt})=>[key,[
      '<img src="'+href+'" alt="'+alt+'" width="464" height="133">',
      '!['+alt+']('+href+')'
    ]])),
    photography:[photography.html,photography.md],
    decisions:['<details id="decisions" class="assets specs"><summary>'+decisionTitle.slice(2)+'</summary>'+marked.parse(rules.join('\n'))+'</details>', '##'+decisions],
    type:[typeSample,'Newsreader for names and headings. DM Sans for navigation and body text.'],
    specs:['<details class="assets specs"><summary>Type, spacing and motion</summary>'+marked.parse(specs)+'</details>',specs],
    colors:[swatches,Object.entries(palette).map(([key,label])=>'- '+label+' · '+colorValue(key)).join('\n')],
    contact:[details,'[Open Contact](/contact/)'],
    icons:gallery(),
    navigation:['<div class="nav-example">'+nav+'</div>',navMarkdown],
    states:[states,'Share, Copy, Copied, Email and Close share the same outline style.']
  }
  function render(text,index){
    return text.replace(/<!-- specimen (\w+) -->/g,(_,key)=>specimens[key][index])
  }
  const [title,...sections]=source.trim().split(/^## /m)
  const toc=[],markup=[]
  for(const section of sections){
    const [label,...rest]=section.trim().split('\n')
    const id=label.toLowerCase().replaceAll(' ','-')
    toc.push('<a href="#'+id+'">'+label+'</a>')
    const content=render(renderWriting(rest.join('\n'))
      .replace(/<h3>(Blog|Lens|Pursuits)<\/h3>/g,(_,text)=>'<h3 id="'+text.toLowerCase()+'">'+text+'</h3>'),0)
    markup.push('<section aria-labelledby="'+id+'"><h2 id="'+id+'">'+label+'</h2><div>'+content+'</div></section>')
  }
  const files='[Component reference](/design/reference/) · [Design tokens](/design/tokens.json) · [CSS variables](/design/tokens.css)'
  const intro='<div class="guide-title"><h1>'+title.replace(/^# /,'').trim()+'</h1>'+renderSkyline()+'</div>'+
    '<nav class="section-links" aria-label="Design system sections"><a href="/design/reference/">Reference</a>'+toc.join('')+'</nav>'
  const end='<div class="files">'+marked.parseInline(files)+'</div>'
  return {html:intro+markup.join('')+end,md:render(source,1)+'\n\n'+files}
}
