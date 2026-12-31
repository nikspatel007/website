import {mkdirSync,writeFileSync} from 'node:fs'
import {icon} from './icons.mjs'
import {renderWriting} from './study.mjs'
import {htmlText} from '../writing.mjs'

export const reviewRoute='/design/reading/'

// The same content and addresses drive both placements. A real collection can
// supply its existing permalinks, keeping the comparison out of shared URLs.
export function entry({slug,title,body},{collection=reviewRoute,files=reviewRoute}={}){
  if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))throw Error('Check entry slug '+slug)
  const markdown='# '+title+'\n\n'+body+'\n'
  const name=htmlText(title)
  const id='tools-'+slug
  const html='<section class="single-entry" aria-labelledby="'+slug+'">'+
    '<h2 id="'+slug+'">'+name+'</h2>'+renderWriting(body)+
    '<div class="entry-tools">'+
      '<div class="entry-fallback"><a href="'+collection+'#'+slug+'">Link</a><a href="'+files+slug+'.md">Markdown</a></div>'+
      '<button class="entry-trigger" type="button" aria-expanded="false" aria-controls="'+id+'" hidden>'+
        icon('copy')+icon('check')+'<span class="entry-sr">Copy options for '+name+'</span></button>'+
      '<div class="entry-actions" id="'+id+'" role="group" aria-labelledby="'+slug+'" hidden>'+
        '<button type="button" data-copy="link">Copy link</button>'+
        '<button type="button" data-copy="markdown">Copy Markdown</button></div>'+
      '<span class="entry-result" role="status"></span>'+
      '<textarea aria-label="Select and copy manually" readonly hidden>'+markdown.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</textarea>'+
    '</div></section>'
  return {html,markdown}
}

export function readingStudy(title,mark,items,collection=reviewRoute){
  const dir='dist'+reviewRoute
  mkdirSync(dir,{recursive:true})
  const keys=new Set()
  const blocks=items.map(item=>{
    if(keys.has(item.slug)||item.slug==='index')throw Error('Duplicate or reserved entry '+item.slug)
    keys.add(item.slug)
    const block=entry(item,{collection})
    writeFileSync(dir+item.slug+'.md',block.markdown)
    return block.html
  })
  const chooser='<fieldset class="placement" hidden><legend>Copy one entry</legend>'+
    '<label><input type="radio" name="layout" value="menu" checked><span>A · One icon</span></label>'+
    '<label><input type="radio" name="layout" value="inline"><span>B · Two links</span></label></fieldset>'
  const html=chooser+'<div class="chapter">'+icon(mark)+'<h1>'+htmlText(title)+'</h1></div>'+
    '<div class="collection" data-entry-layout="menu">'+blocks.join('\n')+'</div>'
  const md=['# '+title,...items.map(item=>'## '+item.title+'\n\n'+item.body)].join('\n\n')
  return {html,md}
}
