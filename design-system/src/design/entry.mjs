import {archive,indexedRow,pageSize} from './discovery.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import {icon,catalog} from './icons.mjs'
import {renderWriting} from './study.mjs'
import {htmlText} from '../writing.mjs'

export const reviewRoute='/design/reading/'
const editorial=new Set(catalog.filter(item=>item.grid===48).map(item=>item.name))
function checkDirectory(path){
  if(!/^\/(?:[a-z0-9-]+\/)*$/.test(path))throw Error('Use a local directory path')
}
const modes=['plain','section','entries']
const attr=s=>htmlText(s).replaceAll('"','&quot;')

const fullText=({body,film})=>body+(film?'\n\n'+film.md:'')

// The visible title is also the accessible title. Only the two tools are actions.
export function heading(title,{mark,slug,href,tools=''}={}){
  const level=slug?'h2':'h1'
  if(!title.trim())throw Error('A reading title needs words')
  if(slug&&!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))throw Error('Check entry slug '+slug)
  if(mark&&!editorial.has(mark))throw Error('Use an editorial drawing for '+title)
  if(href)checkDirectory(href)
  const label=href?'<a href="'+attr(href)+'">'+htmlText(title)+'</a>':htmlText(title)
  return '<div class="reading-heading '+(slug?'subject':'section-title')+'">'+
    (mark?icon(mark):'')+'<'+level+(slug?' id="'+slug+'"':'')+'>'+label+'</'+level+'>'+tools+'</div>'
}

export function actions(title,link,file){
  // Each link works by itself. Enhancement replaces them with native buttons.
  const action=(type,label,href)=>'<a data-action="'+type+'" href="'+attr(href)+'" aria-label="'+label+' · '+attr(title)+'">'+
    icon(type)+(type==='copy'?icon('check'):'')+'<span aria-hidden="true">'+label+'</span></a>'
  return '<div class="entry-tools" data-title="'+attr(title)+'" role="group" aria-label="Actions for '+attr(title)+'">'+
    action('share','Link',link)+action('copy','Markdown',file)+'<span class="entry-status" role="status"></span></div>'
}

// A standalone story has one destination. Leave the heading clear and
// offer the same actions where the reader finishes the story.
export function pageActions(title,route){
  checkDirectory(route)
  return '<div class="page-actions">'+actions(title,route,route+'index.md')+'</div>'+fallback()
}

// One fallback for the entire page, opened only when the platform needs it.
function fallback(){
  return '<dialog class="entry-sheet" aria-labelledby="entry-sheet-title">'+
    '<form method="dialog"><button aria-label="Close" autofocus>'+icon('close')+'</button></form>'+
    '<h2 id="entry-sheet-title"></h2><p class="entry-message" role="status"></p>'+
    '<textarea readonly rows="2" aria-label="Text to copy"></textarea>'+
    '<div><button type="button">Copy link</button><a>Email</a></div></dialog>'
}

export function entry({slug,title,body,mark,href,permalink,first,film,tags},{collection=reviewRoute,files=collection,showMark=true}={}){
  if(typeof slug!=='string'||!slug)throw Error('Missing entry slug')
  checkDirectory(collection)
  checkDirectory(files)
  const linked=Boolean(href)
  const link=href||permalink||collection+'#'+slug
  const file=linked?href+'index.md':files+slug+'.md'
  const head=heading(title,{slug,href:href||permalink,mark:showMark?mark:undefined,tools:actions(title,link,file)})
  const prose=linked?(first?'<p>'+htmlText(first)+'</p>':''):renderWriting(body)
  const tag=linked?'li':'section'
  const html='<'+tag+(tags?indexedRow(tags):'')+' class="single-entry" aria-labelledby="'+slug+'">'+head+prose+(film?.html??'')+'</'+tag+'>'
  return {html,markdown:linked?null:'# '+title+'\n\n'+fullText({body,film})+'\n'}
}

// A single interactive row can also sit under an existing page heading.
export function readingExample(item,options){
  const {html}=entry(item,options)
  return '<div class="reading-list"><div class="collection">'+html+'</div></div>'+fallback()
}

// Compare one variable. The index, destinations, reading measure and actions stay fixed.
function picker(layout){
  return '<fieldset class="mark-study"><legend>Where should the drawing go?</legend>'+
    ['A · Type only','B · Section','C · Entries'].map((label,i)=>
      '<label><input type="radio" name="marks" value="'+modes[i]+'"'+(modes[i]===layout?' checked':'')+'><span>'+label+'</span></label>'
    ).join('')+'</fieldset>'
}

export function readingList({title,mark,items,collection=reviewRoute,files=collection,layout='entries',compare=false,links=false,outDir='dist'}){
  if(!modes.includes(layout))throw Error('Unknown reading layout')
  checkDirectory(files)
  const dir=outDir+files
  if(!links)mkdirSync(dir,{recursive:true})
  const keys=new Set()
  const blocks=items.map(item=>{
    if(keys.has(item.slug)||item.slug==='index')throw Error('Duplicate or reserved entry '+item.slug)
    if(Boolean(item.href)!==links)throw Error('Use one type of entry per collection')
    keys.add(item.slug)
    const block=entry(item,{collection,files,showMark:compare||layout==='entries'})
    if(!links)writeFileSync(dir+item.slug+'.md',block.markdown)
    return block.html
  })
  const head=heading(title,{mark:compare||layout==='section'?mark:undefined})
  const listing=links?'<ul class="essay-list">'+blocks.join('\n')+'</ul>':'<div class="collection">'+blocks.join('\n')+'</div>'
  const body=links&&items.length>pageSize&&items.every(item=>item.tags)?archive(items,listing):listing
  const html=(compare?picker(layout):'')+'<div class="reading-list"'+(links?' data-essays':'')+' data-marks="'+layout+'">'+head+body+'</div>'+fallback()
  const md=links?null:['# '+title,...items.map(item=>'## '+item.title+'\n\n'+fullText(item))].join('\n\n')
  return {html,md}
}
