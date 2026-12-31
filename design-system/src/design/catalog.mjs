// The catalog is built from the source drawings, so lookup works before a build.
const normalize=term=>term.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()

export function indexIcons(groups){
  const marks=new Map(), terms=new Map(), artwork=new Map(), catalog=[]
  for(const [group,entries] of Object.entries(groups)){
    const grid=group==='Services'?16:group==='Controls'?24:48
    for(const [name,[label,paths,aliases=[]]] of Object.entries(entries)){
      if(!/^[a-z]+(?:-[a-z]+)*$/.test(name))throw Error('Invalid icon key '+name)
      if(marks.has(name))throw Error('Duplicate icon '+name)
      if(!Array.isArray(aliases)||/[<>&"]/.test(label))throw Error('Invalid icon metadata for '+name)
      for(const term of [name,label,...aliases]){
        const key=typeof term==='string'&&normalize(term)
        if(!key)throw Error('Empty icon term for '+name)
        const existing=terms.get(key)
        if(existing&&existing!==name)throw Error('Icon term "'+key+'" already belongs to '+existing+' (conflicts with '+name+')')
        terms.set(key,name)
      }
      // Catch exact copies even if the author changed the label or whitespace.
      // Related silhouettes still need a visual review.
      const shape=grid+' '+paths.trim().replace(/\s+/g,' ')
      if(artwork.has(shape))throw Error('Duplicate artwork for '+name+' and '+artwork.get(shape))
      artwork.set(shape,name)
      const info={name,label,group,grid,href:'/design/icons/'+name+'.svg',aliases}
      catalog.push(info)
      marks.set(name,{...info,paths})
    }
  }
  return {catalog,marks}
}

// Prefer a direct meaning over an incidental match, e.g. "camera lens" over
// the Lens section. Also support typing the start of a word. Single-letter service names
// still win exactly, and substrings inside a word never match.
export function findIcons(catalog,query){
  const key=normalize(query)
  if(!key)return []
  const exact=[],related=[]
  const words=key.split(' ').filter(word=>word.length>1||key.length===1)
  for(const item of catalog){
    const terms=[item.name,item.label,...item.aliases].map(normalize)
    if(terms.includes(key))exact.push(item)
    else if(terms.some(term=>term.split(' ').some(word=>words.some(prefix=>word.startsWith(prefix))))
      ||normalize(item.group)===key)related.push(item)
  }
  return exact.length?exact:related
}
