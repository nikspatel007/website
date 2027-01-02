import {existsSync} from 'node:fs'
import {join} from 'node:path'
import {collectionFilm} from '../design-system/src/design/film-preview.mjs'

// The original single object may be an inline player without a story page.
// Each additional story owns its introduction. Never reuse another flight's lead.
export function filmsFor(value,assetRoot){
  const list=Array.isArray(value)?value:[value]
  if(!list.length)throw Error('Remove an empty film collection')
  const seen=new Set()
  for(const [index,film] of list.entries()){
    if(!film||typeof film!=='object')throw Error('Expected a film object')
    if(film.story!==undefined||list.length>1){
      if(typeof film.story!=='string'||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(film.story)||seen.has(film.story))
        throw Error('Each film needs a unique story slug')
      seen.add(film.story)
    }
    if(index||film.lead!==undefined){
      if(typeof film.lead!=='string'||!film.lead.trim())throw Error('Add a lead for '+film.story)
    }
    if(index&&film.topicDescription!==undefined&&film.topicDescription!==list[0].topicDescription)
      throw Error('Keep one description for the pursuit')
    collectionFilm(film,'')
    for(const path of [film.href,film.poster]){
      if(path.split('/').includes('..')||!existsSync(join(assetRoot,path)))throw Error('Missing film asset '+path)
    }
  }
  return list
}
