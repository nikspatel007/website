import {icon} from './icons.mjs'
import {htmlText} from '../writing.mjs'

export const navigationRoute='/design/navigation/'
const destinations=new Map([['Blog','blog'],['Lens','lens'],['Pursuits','pursuits'],['Contact','contact']])

function options(name,legend,selected,choices){
  return '<fieldset><legend>'+legend+'</legend>'+choices.map(([key,text])=>
    '<label><input type="radio" name="'+name+'" value="'+key+'"'+(key===selected?' checked':'')+'><span>'+text+'</span></label>'
  ).join('')+'</fieldset>'
}

// One set of ordinary links. Keep the words accessible even when only the drawing is visible.
export function destinationLinks(links,{compare=false}={}){
  const items=links.map(([label,url])=>{
    const key=destinations.get(label)
    if(!key||!(url==='#'+key||/^\/(?!\/)/.test(url)))throw Error('Check navigation for '+label)
    return '<a href="'+htmlText(url).replaceAll('"','&quot;')+'">'+icon(key)+'<span>'+label+'</span></a>'
  })
  const controls=compare?'<div class="nav-choices">'+
    options('layout','Mobile navigation','icons',[['icons','A · Icons'],['labels','B · Labeled'],['words','C · Words']])+
    options('tone','Icon color','detail',[['ink','Ink'],['lake','Lake blue'],['detail','Red detail']])+
    '</div>':''
  return '<div class="destinations"><nav aria-label="Explore">'+items.join('')+'</nav>'+controls+'</div>'
}
