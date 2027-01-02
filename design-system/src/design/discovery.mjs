import {icon} from './icons.mjs'

export const pageSize=8
const attr=value=>value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')

// The server emits the full ordered list. Only enhancement hides other pages.
export function indexedRow(tags=[]){
  return ' data-item data-topics="'+attr(JSON.stringify([...new Set(tags)]))+'"'
}
export function archive(items,list,{label='Search writing',perPage=pageSize}={}){
  if(!Number.isSafeInteger(perPage)||perPage<1)throw Error('Use a positive archive page size')
  const tags=[...new Set(items.flatMap(row=>row.tags??[]))].sort((a,b)=>a.localeCompare(b,'en'))
  return '<div class="archive" data-page-size="'+perPage+'">'+
    '<div class="find" role="search" aria-label="'+attr(label)+'" hidden>'+
    '<label>'+icon('search')+'<input type="search" aria-label="'+attr(label)+'" placeholder="'+attr(label)+'"></label>'+
    (tags.length?'<label><select aria-label="Topic"><option value="">All topics</option>'+
      tags.map(t=>'<option value="'+attr(t)+'">'+attr(t)+'</option>').join('')+'</select></label>':'')+
    '<button type="button" data-clear>Reset</button></div>'+
    '<p class="match-count" tabindex="-1" role="status" hidden></p>'+list+
    '<nav aria-label="Result pages" hidden><button type="button" data-prev>Previous</button>'+
    '<span></span><button type="button" data-next>Next</button></nav></div>'
}
