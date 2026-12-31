import {mkdirSync, writeFileSync} from 'node:fs'
import {marked} from 'marked'
import {tokens,tokenCSS} from './tokens.mjs'
import {icon,names} from './icons.mjs'
import {renderSkyline} from '../identity.mjs'
import {breezeMs} from '../../public/kite-motion.js'

const palette = {paper:'Paper',ink:'Ink',muted:'Muted',interaction:'Interaction'}
const colorValue = name => tokens.colors[name].toUpperCase()
const iconPath = key => '/design/icons/'+key+'.svg'
const typeSample = '<div class="type-sample"><span>Newsreader<small>Names and titles</small></span><span>DM Sans<small>Body and links</small></span></div>'
const swatches = '<ul class="swatches">'+Object.entries(palette).map(([key,label])=>
  '<li><i style="background:var(--'+key+')" aria-hidden="true"></i>'+label+'<small>'+colorValue(key)+'</small></li>'
).join('')+'</ul>'
const downloads = '<ul class="downloads">'+Object.entries(names).map(([key,label])=>
  '<li><a href="'+iconPath(key)+'" download="'+key+'.svg">'+icon(key)+label+'</a></li>'
).join('')+'</ul>'
const states = '<ul class="states">'+[['copy','Copy'],['check','Copied'],['mail','Email'],['close','Close']].map(
  ([name,label])=>'<li>'+icon(name)+label+'</li>'
).join('')+'</ul>'

export function writeAssets(){
  mkdirSync('dist/design/icons',{recursive:true})
  writeFileSync('dist/design/tokens.json',JSON.stringify(tokens,null,2)+'\n')
  writeFileSync('dist/design/tokens.css',tokenCSS)
  for (const key of Object.keys(names)){
    writeFileSync('dist'+iconPath(key),icon(key,{file:true})+'\n')
  }
}

// Paired HTML and plain Markdown keep the guide usable without any artwork.
export function guide(source,{nav,navMarkdown,details}){
  const comparisons=['A · Icons','B · Icons and names'].map((caption,i)=>
    '<figure class="treatment'+(i?' with-labels':'')+'"><figcaption>'+caption+'</figcaption>'+details+'</figure>'
  ).join('')
  const px=value=>Number.parseFloat(value)*16+' px'
  const policy='Use '+px(tokens.controls['icon-size'])+' for contact icons and '+px(tokens.controls['icon-small'])+
    ' for the breeze control at the default text size. Give each icon control at least '+tokens.controls.target.replace('px',' px')+' in both directions.'
  const specs=[
    'Set entry titles at '+tokens.type['entry-title']+' and body text at '+tokens.type['entry-text']+'.',
    'Limit the reading column to '+tokens.space.measure+'. Allow '+tokens.space['entry-gap']+' between Lens entries and pursuits.',
    'Reserve red for the kite, hover, press and keyboard focus.',
    'Each breeze lasts '+breezeMs/1000+' seconds. Keep the skyline, signature and text still.'
  ].map(line=>'- '+line).join('\n')
  const specimens={
    type:[typeSample,'Newsreader for names and headings. DM Sans for navigation and body text.'],
    specs:['<details class="assets specs"><summary>Type, spacing and motion</summary>'+marked.parse(specs)+'</details>',specs],
    colors:[swatches,Object.entries(palette).map(([key,label])=>'- '+label+' · '+colorValue(key)).join('\n')],
    contact:['<div class="treatments">'+comparisons+'</div>','Compare icons alone with icons and names in the [Contact study](/design/#icons).'],
    icons:['<details class="assets"><summary>Download individual icons</summary>'+downloads+
      '<p>'+policy+'</p><a href="/credits.txt">Credits and licenses</a></details>',
      policy+'\n\n'+Object.entries(names).map(([key,label])=>'- ['+label+']('+iconPath(key)+')').join('\n')+'\n\n[Credits and licenses](/credits.txt)'],
    navigation:['<div class="nav-example">'+nav+'</div>',navMarkdown],
    states:[states,'Email, Copy, Copied and Close share the same outline style.']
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
    const content=render(marked.parse(rest.join('\n')),0)
      .replace(/<h3>(Blog|Lens|Pursuits)<\/h3>/g,(_,text)=>'<h3 id="'+text.toLowerCase()+'">'+text+'</h3>')
    markup.push('<section aria-labelledby="'+id+'"><h2 id="'+id+'">'+label+'</h2><div>'+content+'</div></section>')
  }
  const files='[Design tokens](/design/tokens.json) · [CSS variables](/design/tokens.css)'
  const intro='<div class="guide-title"><h1>'+title.replace(/^# /,'').trim()+'</h1>'+renderSkyline()+'</div>'+
    '<nav class="section-links" aria-label="Design system sections">'+toc.join('')+'</nav>'
  const end='<div class="files">'+marked.parseInline(files)+'</div>'
  return {html:intro+markup.join('')+end,md:render(source,1)+'\n\n'+files}
}
