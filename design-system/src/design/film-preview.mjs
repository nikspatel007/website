import {icon} from './icons.mjs'
import {htmlText,markdownText} from '../writing.mjs'

const movie=/^\/films\/[a-z0-9-]+\.mp4$/

// The same public source can appear in two reading contexts. Keep a single
// native link so the destination remains available without the player script.
export function filmPreview({title,credit,seconds,poster,href},context,{titled=false}={}){
  if(!['collection','story'].includes(context))throw Error('Choose collection or story')
  if(!title?.trim()||!credit?.trim()||!Number.isFinite(seconds)||seconds<=0)
    throw Error('Supply a title, credit and duration')
  const localFilm=movie.test(href)
  const page=/^(?:\/(?!\/)[\w/-]*)?(?:#[a-z][\w-]*)?$/.test(href)
  if(!/^\/(?!\/)[\w/-]+\.(?:avif|webp|png|jpe?g)$/.test(poster)||
    !href||(!localFilm&&!page))
    throw Error('Use a public local poster and destination')
  const label=htmlText(title).replaceAll('"','&quot;')
  const attrs=localFilm?' data-title="'+label+'" aria-label="Play '+label+' · '+seconds+' seconds"':''
  return `<a class="film-preview" data-context="${context}" href="${href}"${attrs}>
    <img src="${poster}" alt="" loading="lazy">
    <span class="film-label">${localFilm||href.startsWith('#')?icon('play'):''}<span>${titled?'':'<span>'+htmlText(title)+'</span>'}
      <small>${htmlText(credit)} · ${seconds} s</small></span></span>
  </a>`
}

// A direct link before enhancement. Include the description in portable text,
// but let readers choose when to open it beside the player.
export function collectionFilm(film,origin,{context='collection',tools=''}={}){
  const {href,title,credit,seconds,description}=film
  if(!movie.test(href)||!description?.trim())
    throw Error('Supply a local film and a description')
  const cover=filmPreview(film,context,{titled:context==='story'})
  const html=(tools?'<div class="film-row">'+cover+tools+'</div>':cover)+
    '<details class="film-text"><summary>Read the film</summary><p>'+htmlText(description)+'</p></details>'
  const md='['+markdownText(title)+']('+origin+href+') · '+markdownText(credit)+' · '+seconds+' s\n\n'+markdownText(description)
  return {html,md}
}

export function placementExample(seconds){
  const study={title:'A closer look',credit:'Illustration study',seconds,poster:'/kite.webp',href:'#study'}
  const sign='Three clicks ends with its title and handwritten signature. The signature takes the place of a typed name.'
  const options=[
    ['collection','A · Compact','In a collection, leave room for the next entry.'],
    ['story','B · Full frame','In an individual story, give the film the width of the text.']
  ]
  return {
    html:`<details id="placement" class="new-film"><summary>Film placement</summary>
      ${options.map(([key,title,text])=>`<h3>${title}</h3><p>${text}</p>${filmPreview(study,key)}`).join('')}
      <p>${sign}</p>
    </details>`,
    md:['## Film placement',...options.map(([,title,text])=>'**'+title+'** '+text),
      '['+study.title+'](/design/motion/'+study.href+') · '+study.credit+' · '+seconds+' s',sign].join('\n\n')
  }
}
