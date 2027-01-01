import {readFileSync} from 'node:fs'
import {tokens} from './tokens.mjs'
import {drawings} from './drawings.mjs'
import {indexIcons} from './catalog.mjs'

// Service logos stay recognizable. Only these three have external artwork.
const brand = (file) => readFileSync(new URL('./brands/'+file+'.svg',import.meta.url),'utf8')
  .match(/<svg[^>]*>([\s\S]+)<\/svg>/)[1].trim()

const groups={
  ...drawings,
  Controls: {
    search:['Search','<circle cx="10.15" cy="10" r="6.8"/><path d="M15.1 14.7Q17.45 18.55 21 20.8"/>', ['find','lookup','magnifier','magnifying glass']],
    mail:['Email','<path d="M5 5h14q3 0 3 3v9q0 2-3 2H5q-3 0-3-2V8q0-3 3-3ZM3 6l8 6q1 1 2 0l8-6"/>', ['envelope','email address']],
    share:['Share','<path d="M8 9H5.75Q4 9 4 10.75v9.5Q4 22 5.75 22h12.5Q20 22 20 20.25v-9.5Q20 9 18.25 9H16M12 15.25V2m-4 4 4-4 4 4"/>', ['send','share link','share entry']],
    copy:['Copy','<rect x="8.5" y="8.5" width="12.5" height="13" rx="2.25"/><path d="M15.5 5V4.75a2.25 2.25 0 0 0-2.25-2.25h-8A2.25 2.25 0 0 0 3 4.75v8A2.25 2.25 0 0 0 5.25 15H5.5"/>', ['clipboard','copy address','copy markdown','copy svg']],
    check:['Copied','<path d="m3.5 12 5.6 5.6Q14 11 21 6"/>', ['confirmation','success','checkmark']],
    close:['Close','<path d="m5 5 14 14M5 19 19 5"/>', ['dismiss','cancel']],
    previous:['Previous','<path d="M20.5 12H3.75M10.75 5l-7 7 7 7"/>', ['previous photo','arrow left']],
    next:['Next','<path d="M3.5 12h16.75M13.25 5l7 7-7 7"/>', ['next photo','arrow right']],
    play:['Play','<path d="M6.5 4.5a1 1 0 0 1 1.5-.85l12 7.5a1 1 0 0 1 0 1.7l-12 7.5a1 1 0 0 1-1.5-.85z"/>', ['replay','resume','start']],
    pause:['Pause','<path d="M7.5 4v16m9-16v16"/>', ['hold']]
  },
  Services: {
    linkedin:['LinkedIn',brand('linkedin'), ['linked in']],
    x:['X',brand('twitter-x'), ['twitter']],
    github:['GitHub',brand('github'), ['git hub']]
  }
}
const {catalog,marks}=indexIcons(groups)
export {catalog}
export const names=Object.fromEntries(catalog.map(item=>[item.name,item.label]))

export function icon(name,{file=false}={}){
  const mark=marks.get(name)
  if(!mark)throw new Error('Unregistered icon '+name)
  const {grid,paths,label}=mark
  const size=grid===48?48:20
  const width=tokens.controls[grid===48?'drawing-stroke':'icon-stroke']
  const paint=grid===16?'fill="currentColor"':
    'fill="none" stroke="currentColor" stroke-width="'+width+'" stroke-linecap="round" stroke-linejoin="round"'
  const props=file?'role="img" aria-label="'+label+'"':'class="icon '+(grid===48?'drawing ':'')+'icon-'+name+'" aria-hidden="true" focusable="false"'
  return '<svg xmlns="http://www.w3.org/2000/svg" '+props+' width="'+size+'" height="'+size+'" viewBox="0 0 '+grid+' '+grid+'" '+paint+'>'+paths+'</svg>'
}
