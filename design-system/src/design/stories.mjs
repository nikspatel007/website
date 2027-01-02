import {filmPreview} from './film-preview.mjs'
import {htmlText,markdownText} from '../writing.mjs'

// An item can point to a film page or a text story. Keep the order the author
// gave us. Downloading the subject as Markdown includes the same destinations.
export function storyList(items,origin=''){
  const paths=new Set()
  if(!items.length)throw Error('A story list needs an item')
  const covers=items.map(({title,href,credit,seconds,poster})=>{
    if(!/^\/(?:[a-z0-9-]+\/)+$/.test(href)||paths.has(href)||!title?.trim())throw Error('Check story title and unique local address')
    paths.add(href)
    if(poster)return filmPreview({title,href,credit,seconds,poster},'collection')
    return '<a class="story-link" href="'+href+'">'+htmlText(title)+'</a>'
  })
  const many=items.length>1
  return {
    html:many?'<nav class="story-list" aria-label="Stories">'+covers.join('')+'</nav>':covers[0],
    md:items.map(({title,href})=>(many?'- ':'')+'['+markdownText(title)+']('+origin+href+')').join('\n')
  }
}
