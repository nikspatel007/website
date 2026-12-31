import {catalog,icon} from './icons.mjs'
import {tokens} from './tokens.mjs'

export function gallery(){
  const groups=[...new Set(catalog.map(item=>item.group))]
  let html='<div class="catalog-filter" role="search" aria-label="Icon library" hidden>'+
    icon('search')+'<input type="search" aria-label="Find an icon" placeholder="Find an icon" autocomplete="off" spellcheck="false" aria-controls="icon-results">'+
    '<span role="status" aria-atomic="true"></span>'+
    '<button type="button" aria-label="Clear search" hidden>'+icon('close')+'</button></div>'+
    '<div id="icon-results"><p hidden>No matches. Try another word or clear the search.</p>'
  let md=''
  for(const group of groups){
    const entries=catalog.filter(item=>item.group===group)
    const section=group==='Sections'
    const tiles=entries.map(({name,label,href})=>
      '<li><a href="'+href+'" data-drawing="'+name+'" aria-label="'+label+'">'+icon(name)+'<span>'+label+'</span></a></li>'
    )
    html+='<div class="plate'+(section?' first':'')+'">'+(section?'':'<h3>'+group+'</h3>')+
      '<ul aria-label="'+group+'">'+tiles.join('')+'</ul></div>'
    md+='### '+group+'\n\n'+entries.map(({href,label})=>'['+label+']('+href+')').join(' · ')+'\n\n'
  }
  html+='</div>'
  const files='[Icon index](/design/icons/index.json) · [Credits](/credits.txt)'
  html+='<div class="icon-files"><a href="/design/icons/index.json">Icon index</a><a href="/credits.txt">Credits</a></div>'
  html+='<dialog class="inspector" aria-labelledby="icon-label">'+
    '<form method="dialog"><button aria-label="Close icon preview" autofocus>'+icon('close')+'</button></form>'+
    '<h3 id="icon-label"></h3><div class="proof"></div>'+
    '<div class="paint"><label for="svg-color">Color</label><select id="svg-color">'+
    '<option value="inherit">Follow text</option><option value="'+tokens.colors.ink+'">Ink</option>'+
    '<option value="'+tokens.colors.lake+'">Lake blue</option><option value="'+tokens.colors.interaction+'">Kite red</option>'+
    '<option value="detail" data-color="'+tokens.colors.interaction+'" data-base="'+tokens.colors.ink+'">Red detail</option>'+
    '<option value="custom">Custom</option></select>'+
    '<input type="color" aria-label="Custom icon color" value="'+tokens.colors.lake+'" hidden></div>'+
    '<div class="icon-tools"><button type="button">Copy SVG</button><a download>Save SVG</a></div>'+
    '<p role="status"></p><textarea aria-label="SVG source" readonly hidden></textarea></dialog>'
  return [html,md+files]
}

// Use the same paths as the downloadable artwork. Thin construction lines
// and the three labels belong to the study only, never to the mark itself.
export function lensStudy(){
  const drawing=icon('lens',{file:true}).replace('<svg ','<svg x="74.4" y="12" ')
    .replace('width="48" height="48"','width="211.2" height="211.2"')
    .replace('stroke-width="'+tokens.controls['drawing-stroke']+'"','stroke-width="1.19"')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="472" viewBox="0 0 360 236" color="#212224" role="img" aria-labelledby="title">
  <title id="title">The Lens mark. The dot from the i sits above a rising horizon inside the curve of an eye.</title>
  <rect width="360" height="236" fill="white"/>
  <g fill="none" stroke="#d2d6da" stroke-width=".6">
    <circle cx="180" cy="114.3" r="59.8"/>
    <circle cx="180" cy="114.3" r="76"/>
    <path d="M57 132.2 303 96.4M180 20V202M106 12V189M254 55V197M70 60H224M106 167H313" stroke-dasharray="2.6 3.4"/>
    <path d="M104 114.3h152M176 38.3h8M176 190.3h8M81 114.3h12M267 114.3h12"/>
  </g>
  ${drawing}
  <g fill="none" stroke="#6c7276" stroke-width=".85">
    <path d="M24 50H94L165 99M261 50H333M261 50 231 70M28 189H111L142 145"/>
  </g>
  <g fill="#212224" stroke="#fff" stroke-width="1">
    <circle cx="165" cy="99" r="2.6"/><circle cx="231" cy="70" r="2.6"/><circle cx="142" cy="145" r="2.6"/>
  </g>
  <g font-family="Helvetica,Arial,sans-serif" font-size="17" letter-spacing="-.4" fill="currentColor">
    <text x="24" y="42">Dot</text><text x="333" y="42" text-anchor="end">Arc</text>
    <text x="28" y="207">Horizon</text>
  </g>
</svg>\n`
}
