import {icon} from './icons.mjs'
import {htmlText} from '../writing.mjs'

// The same public source can appear in two reading contexts. Keep a single
// native link so the destination remains available without the player script.
export function filmPreview({title,credit,seconds,poster,href},context){
  if(!['collection','story'].includes(context))throw Error('Choose collection or story')
  if(!title?.trim()||!credit?.trim()||!Number.isFinite(seconds)||seconds<=0)
    throw Error('Supply a title, credit and duration')
  if(!/^\/(?!\/)[\w/-]+\.(?:avif|webp|png|jpe?g)$/.test(poster)||
    !/^(?:\/(?!\/)[\w/-]*)?(?:#[a-z][\w-]*)?$/.test(href)||!href)
    throw Error('Use a public local poster and destination')
  return `<a class="film-preview" data-context="${context}" href="${href}">
    <img src="${poster}" alt="" loading="lazy">
    <span class="film-label">${icon('play')}<span>${htmlText(title)}
      <small>${htmlText(credit)} · ${seconds} s</small></span></span>
  </a>`
}

export function placementExample(seconds){
  const study={title:'A closer look',credit:'Illustration study',seconds,poster:'/kite.webp',href:'#study'}
  const options=[
    ['collection','A · Compact','In a collection, leave room for the next entry.'],
    ['story','B · Full frame','In an individual story, give the film the width of the text.']
  ]
  return {
    html:`<details id="placement" class="new-film"><summary>Film placement</summary>
      ${options.map(([key,title,text])=>`<h3>${title}</h3><p>${text}</p>${filmPreview(study,key)}`).join('')}
    </details>`,
    md:['## Film placement',...options.map(([,title,text])=>'**'+title+'** '+text),
      '['+study.title+'](/design/motion/'+study.href+') · '+study.credit+' · '+seconds+' s'].join('\n\n')
  }
}
