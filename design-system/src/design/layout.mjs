import {readFileSync} from 'node:fs'
import {renderSkyline} from '../identity.mjs'
import {firstLine,htmlText} from '../writing.mjs'
import {destinationLinks} from './navigation.mjs'
import {writeReview} from './review.mjs'
import {icon} from './icons.mjs'

const layouts=[
  ['a','Centered','Approved','The kite leads the eye down to your name.'],
  ['b','Left aligned','','Your name and introduction share a left edge.'],
  ['c','Name first','','Your name comes first. The kite gives it room.']
]
const display=[...layouts.map(([key])=>[key,key.toUpperCase()]),['all','Compare']]
const nav=[['icons','Icons'],['both','Icons + names'],['words','Words']]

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
  const bio=firstLine(profile)
  writeReview('layout',{
    status:'A approved',styles:['blocks','navigation'],
    controls:[['view','Layout',display],['nav','Navigation',nav]],
    plans:layouts.map(row=>study(row,bio,links)).join(''),
    after:'<p class="hint-line">A is approved with icons at every width. Compare shows the earlier alternatives.</p>'+anatomy(),
    notes:['## Homepage',bio,...layouts.map(([key,title,status,caption])=>
      key.toUpperCase()+' · '+title+(status?' (approved)':'')+' — '+caption),
      'Keep the four icons visible at every width. Other treatments on this page are for comparison only.',
      '## On a reading page',...rules.map(row=>row.join(' — '))]
  })
}
