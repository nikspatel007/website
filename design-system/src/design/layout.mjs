import {mkdirSync,readFileSync,writeFileSync,copyFileSync} from 'node:fs'
import {renderSkyline} from '../identity.mjs'
import {firstLine,htmlText} from '../writing.mjs'
import {destinationLinks} from './navigation.mjs'
import {inventory} from './inventory.mjs'
import {icon} from './icons.mjs'

const layouts=[
  ['a','Centered','Current','The kite leads the eye down to your name.'],
  ['b','Left aligned','','Your name and introduction share a left edge.'],
  ['c','Name first','','Your name comes first. The kite gives it room.']
]
const display=[['all','Compare'],...layouts.map(([key])=>[key,key.toUpperCase()])]
const nav=[['auto','Auto'],['icons','Icons'],['both','Icons + names'],['words','Words']]

function switcher(name,label,values){
  return '<fieldset><legend>'+label+'</legend>'+values.map(([value,text],index)=>
    '<label><input type="radio" name="'+name+'" value="'+value+'"'+(index?'':' checked')+'><span>'+text+'</span></label>'
  ).join('')+'</fieldset>'
}

function study([key,title,status,caption],bio,links){
  // Each instance owns its clip paths, including when a sibling is hidden.
  const drawing=renderSkyline().replaceAll('id="','id="'+key+'-').replaceAll('url(#','url(#'+key+'-')
  const picture='<div class="sky">'+drawing+'</div>'
  const name='<p class="name">Nik Patel</p>'
  return `<section class="plan" data-plan="${key}" aria-labelledby="title-${key}">
    <h2 id="title-${key}"><span>${key.toUpperCase()}</span>${title}${status?'<small>'+status+'</small>':''}</h2>
    <div class="home">
      ${key==='c'?name+picture:picture+name}
      <div class="intro"><p>${htmlText(bio)}</p></div>
      ${destinationLinks(links).replace('aria-label="Explore"','aria-label="Explore · '+title+'"')}
    </div>
    <p class="caption">${caption}</p>
  </section>`
}

const rules=[
  ['Measure & stack','Keep lines short enough to find the next one. Leave a consistent gap between paragraphs.'],
  ['Cluster & pair','Keep a drawing beside its title. Let two stories stack once the titles need more room.'],
  ['Divider & grid','A fine line marks a change of subject. The grid fits as many pursuits as the width allows.']
]
function anatomy(){
  const line=(mark,text)=>'<div class="cluster">'+icon(mark)+'<span>'+text+'</span></div>'
  const note=key=>readFileSync('content/reading/'+key+'.md','utf8').trim().split(/\n\n+/)
  const [title,paragraph]=note('breeze')
  const label=n=>'<p class="key"><strong>'+rules[n][0]+'</strong> '+rules[n][1]+'</p>'
  return `<section class="anatomy measure">
    <h2>On a reading page</h2>
    ${label(0)}
    <div class="flow"><h3>${htmlText(title.slice(2))}</h3><p>${htmlText(paragraph)}</p></div>
    ${label(1)}
    <div class="pair">${line('lens',htmlText(note('horizon')[0].slice(2)))}${line('garba',htmlText(note('garba')[0].slice(2)))}</div>
    ${label(2)}
    <hr class="rule"><div class="grid">${line('flying','Pilot')}${line('photography','Photography')}${line('lumen','Lumen')}</div>
    <footer><a href="/design/library/#layout">Layout in the library</a><a href="index.md">Markdown</a></footer>
  </section>`
}

export function writeLayout(links,profile){
  const folder='dist/design/layout/'
  const family=inventory.find(row=>row.key==='layout')
  const bio=firstLine(profile)
  const count=String(inventory.indexOf(family)+1).padStart(2,'0')+' of '+inventory.length
  const html=`<!doctype html><html lang="en"><head><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
    <title>Layout · Nik Patel</title><link rel="alternate" type="text/markdown" href="index.md">
    ${['design/tokens','style','blocks','navigation','layout'].map(name=>'<link rel="stylesheet" href="/'+name+'.css">').join('')}
    </head><body><main class="review">
    <header><a href="/design/library/#layout">Component library</a><span>${count}</span></header>
    <div class="tools"><h1>Layout</h1>
      ${switcher('view','Layout',display)}${switcher('nav','Navigation',nav)}
    </div>
    <div class="plans">${layouts.map(row=>study(row,bio,links)).join('')}</div>
    <p class="hint-line">Auto shows icons up to 640 px at the default text size. Choose A, B or C to see a single layout.</p>
    ${anatomy()}
    </main><script type="module" src="/layout.js"></script></body></html>\n`
  const md=['# Layout',count+' · In review',family.components.join(' · '),family.rule,
    '## Homepage',bio,...layouts.map(([key,title,status,caption])=>key.toUpperCase()+' · '+title+(status?' (current)':'')+' — '+caption),
    'Navigation follows the width of its container. The overrides on this page are for comparison only.',
    '## On a reading page',...rules.map(row=>row.join(' — ')),'[Component library]('+family.example+')']
  mkdirSync(folder,{recursive:true})
  for(const ext of ['css','js'])copyFileSync('public/layout.'+ext,'dist/layout.'+ext)
  writeFileSync(folder+'index.html',html)
  writeFileSync(folder+'index.md',md.join('\n\n')+'\n')
}
