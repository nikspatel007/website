import {icon} from './icons.mjs'
import {htmlText} from '../writing.mjs'

export const navigationRoute='/design/navigation/'
const destinations=new Map([['Blog','blog'],['Lens','lens'],['Pursuits','pursuits'],['Contact','contact']])
const readingLinks=new Map([['/writing/','Blog'],['/lens/','Lens'],['/pursuits/','Pursuits'],['/contact/','Contact']])

function options(name,legend,selected,choices){
  return '<fieldset><legend>'+legend+'</legend>'+choices.map(([key,text])=>
    '<label><input type="radio" name="'+name+'" value="'+key+'"'+(key===selected?' checked':'')+'><span>'+text+'</span></label>'
  ).join('')+'</fieldset>'
}

// A single link keeps its text name for screen readers and unstyled HTML.
function destination(label,url,standalone=false){
  const key=destinations.get(label)
  if(!key||!(url==='#'+key||/^\/(?!\/)/.test(url)))throw Error('Check navigation for '+label)
  const cls=standalone?' class="destination"':''
  return '<a'+cls+' href="'+htmlText(url).replaceAll('"','&quot;')+'">'+icon(key)+'<span>'+label+'</span></a>'
}

// A specific pursuit such as Pilot still needs its own name in the return link.
export function readingDestination(label,url){
  if(readingLinks.get(url)===label)return destination(label,url,true)
  if(!/^\/(?!\/)/.test(url))throw Error('Check return link for '+label)
  return '<a href="'+htmlText(url).replaceAll('"','&quot;')+'">'+htmlText(label)+'</a>'
}

export function destinationLinks(links,{compare=false}={}){
  const items=links.map(([label,url])=>destination(label,url))
  const controls=compare?'<div class="nav-choices">'+
    options('layout','Navigation','icons',[['icons','A · Icons'],['labels','B · Labeled'],['words','C · Words']])+
    options('tone','Icon color','detail',[['ink','Ink'],['lake','Lake blue'],['detail','Red detail']])+
    '</div>':''
  return '<div class="destinations"><nav aria-label="Explore">'+items.join('')+'</nav>'+controls+'</div>'
}
