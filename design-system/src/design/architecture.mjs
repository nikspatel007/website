import {icon} from './icons.mjs'
import {tokens} from './tokens.mjs'

const {ink,muted,interaction:red}=tokens.colors
const source='https://nik-patel.com/writing/2026-12-06-the-blue-loop/'
const plate='/lumen-strawberry.png'
const title='Lumen’s blind review'
const alt='Lumen sends each sketch to a second AI for a description. The intended subject stays hidden.'
const href='/studies/lumen-map.svg'

function actor(key,x,size){
  return icon(key,{file:true}).replace('width="48" height="48"',
    'x="'+(x-size/2)+'" y="'+(48-size/2)+'" width="'+size+'" height="'+size+'"')
}

const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 446 126" width="446" height="126" role="img" aria-label="${alt}">
  <g aria-hidden="true">
    ${actor('lumen',38,51)}${actor('agents',254,50)}${actor('quote',385,44)}
    <g fill="none" stroke="${ink}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
      <path d="M70 48C89 48 84 34 105 34H219m-7-5 7 5-7 5M290 48H350m-7-6 7 6-7 6"/>
      <path d="M70 48C89 48 84 62 105 62H198" stroke="${muted}"/>
      <path d="M198 53V71" stroke="${red}"/>
      <circle cx="198" cy="62" r="3.6" fill="${red}" stroke="none"/>
    </g>
    <g text-anchor="middle" font-family="DM, sans-serif" font-size="19" fill="${ink}">
      <text x="38" y="111">Lumen</text><text x="254" y="111">Second AI</text>
      <text x="385" y="111">Description</text><text x="143" y="19">Sketch</text>
      <text x="142" y="86" font-size="18" fill="${muted}">Intent withheld</text>
    </g>
  </g>
</svg>`
export const lumenMap={href,svg}

// The two 16 × 16 grids in the published plate use 30 source pixels per cell.
// Keep the original pixels and make the printed descriptions selectable.
const sketches=[
  {number:1,x:35,alt:'A red heart shape.',quote:'A red pixel heart'},
  {number:6,x:655,alt:'A strawberry with a blue loop above its leaves.',quote:'A red strawberry with green leaves, slightly shifting.'}
]
const ending='It never mentioned the blue loop.'
const arrow='<svg width="30" height="16" viewBox="0 0 30 16" aria-hidden="true"><path d="M1 8H29m-7-6 7 6-7 6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
const pen=`<svg viewBox="0 0 100 15" aria-hidden="true"><path d="M2 12C29 7 82 17 95 4" fill="none" stroke="${red}" stroke-width="1.8" stroke-linecap="round"/><circle cx="95" cy="4" r="3.5" fill="${red}"/></svg>`

export function architectureStudy(){
  const rows=sketches.map(({number,x,alt,quote})=>`<div>
    <dt><span>Sketch ${number}</span>
      <svg viewBox="${x} 25 480 480" width="80" height="80" overflow="hidden" role="img" aria-label="${alt}">
        <image href="${plate}" width="1200" height="674" style="image-rendering:pixelated"/>
      </svg>
    </dt>
    <dd>${arrow}<span>“${quote}”</span></dd>
  </div>`).join('')
  return {
    html:`<figure class="architecture" id="technical-architecture">
      <figcaption>${title}</figcaption>
      ${svg}
      <dl>${rows}</dl>
      <p>${ending.replace('blue loop.',`<span>blue loop.${pen}</span>`)}</p>
      <a href="${source}">Read The blue loop</a>
    </figure>`,
    md:[`**${title}**`,`![${alt}](${href})`,
      `![${sketches.map(({number,alt})=>'Sketch '+number+' — '+alt).join(' ')}](${plate})`,
      sketches.map(({number,quote})=>`- Sketch ${number} → “${quote}”`).join('\n'),
      ending,`[Read The blue loop](${source})`].join('\n\n')
  }
}
