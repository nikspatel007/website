import {icon, catalog} from './icons.mjs'
import {htmlText, markdownText} from '../writing.mjs'

const attr = text => htmlText(text).replaceAll('"','&quot;')
const description = text => typeof text==='string' && text.trim() && !/[\r\n]/.test(text)

function photograph({src,alt,width,height}){
  if(!description(alt) || !/^\/(?!\/)[\w/-]+\.(?:avif|webp|png|jpe?g|svg)$/.test(src))
    throw Error('Provide a local image and a description')
  if(![width,height].every(n=>Number.isSafeInteger(n)&&n>0))
    throw Error('Use the original width and height')
  return {
    html:'<img src="'+src+'" alt="'+attr(alt)+'" width="'+width+'" height="'+height+'">',
    md:'!['+markdownText(alt)+']('+src+')',
    ratio:width/height
  }
}

// The author decides whether two images belong together. Neighbors in a
// collection share a row only for layout and remain separate in Markdown.
function study({title,mark,note,technique,frames,collection=false},level){
  if(!description(title) || (note!==undefined && !description(note)))
    throw Error('Use plain text for the title and optional field note')
  if(technique!==undefined && (!note || !description(technique)))
    throw Error('Technique needs a field note and a plain text description')
  if(mark && !catalog.some(item=>item.name===mark && item.grid===48))
    throw Error('Choose an editorial drawing or omit the mark')
  if(!Array.isArray(frames)||!frames.length||(!collection&&frames.length>2))
    throw Error('Choose a single frame, a pair or an explicit collection')
  const images=frames.map(photograph)
  const rows=[]
  for(let i=0;i<images.length;i+=2){
    const row=images.slice(i,i+2)
    const columns=row.map(image=>image.ratio+'fr').join(' ')
    rows.push('<div class="photo-row" style="--columns:'+columns+'">'+row.map(image=>image.html).join('')+'</div>')
  }
  const heading='<h'+level+' class="photo-title">'+(mark?icon(mark):'')+htmlText(title)+'</h'+level+'>'
  const how=technique?'<details class="photo-technique"><summary aria-label="Technique for '+attr(title)+'">Technique</summary><p>'+htmlText(technique)+'</p></details>':''
  const context=note?'<details class="photo-note"><summary aria-label="Field note for '+attr(title)+'">Field note</summary><p>'+htmlText(note)+'</p>'+how+'</details>':''
  const html='<div class="photo-study">'+heading+context+rows.join('')+'</div>'
  const md=['#'.repeat(level)+' '+markdownText(title),images.map(image=>image.md).join(collection?'\n\n':'\n'),
    note?'**Field note** '+markdownText(note):'',
    technique?'**Technique** '+markdownText(technique):''].filter(Boolean).join('\n\n')
  return {html,md}
}

export function photoGallery(studies,{level=2}={}){
  if(![2,3].includes(level)||!Array.isArray(studies)||!studies.length)throw Error('Check the gallery and heading level')
  const entries=studies.map(item=>study(item,level))
  const viewer='<dialog class="photo-viewer" aria-label="Enlarged image">'+
    '<button type="button" class="photo-close" aria-label="Close" autofocus>'+icon('close')+'</button>'+
    '<div class="photo-stage"></div><div class="photo-controls">'+
    '<button type="button" class="photo-previous">'+icon('previous')+'Previous</button>'+
    '<span role="status"></span><button type="button" class="photo-next">Next'+icon('next')+'</button></div></dialog>'
  return {
    html:'<div class="photo-gallery">'+entries.map(entry=>entry.html).join('')+viewer+'</div>',
    md:entries.map(entry=>entry.md).join('\n\n')
  }
}
