import {readFileSync} from 'node:fs'
import {tokens} from './tokens.mjs'
import {drawings,detail,dot} from './drawings.mjs'
import {indexIcons} from './catalog.mjs'

// Service logos stay recognizable. Only these three have external artwork.
const logo = file => readFileSync(new URL('./brands/'+file+'.svg',import.meta.url),'utf8')
  .match(/<svg[^>]*>([\s\S]+)<\/svg>/)[1].trim()

// Leave the service artwork intact. The separate arrow signals an external link.
const brand = file => '<g transform="translate(.12 5.42) scale(.65)">'+logo(file)+'</g>'+
  detail('<path d="M10.75 .85h4.4v4.4M15 .95l-3 3" fill="none" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/>'+dot(12,3.95,1.18))
const action = (base,accent,x,y,r=1.7) => '<path d="'+base+'"/>'+detail('<path d="'+accent+'"/>'+dot(x,y,r))

const groups={
  ...drawings,
  Controls: {
    search:['Search','<circle cx="10.15" cy="10.15" r="6.8"/>'+detail('<path d="M15.1 14.7Q17.45 18.55 21 20.8"/>'+dot(10.15,10.15,1.8)), ['find','lookup','magnifier','magnifying glass']],
    mail:['Email',action('M5 5h14q3 0 3 3v9q0 2-3 2H5q-3 0-3-2V8q0-3 3-3Z','M3 6l8 6q1 1 2 0l8-6',12,12.5), ['envelope','email address']],
    share:['Share',action('M8 9H5.75Q4 9 4 10.75v9.5Q4 22 5.75 22h12.5Q20 22 20 20.25v-9.5Q20 9 18.25 9H16','M12 15.25V2m-4 4 4-4 4 4',12,15.25), ['send','share link','share entry']],
    copy:['Copy','<rect x="8.5" y="8.5" width="12.5" height="13" rx="2.25"/>'+
      detail('<path d="M15.5 5V4.75a2.25 2.25 0 0 0-2.25-2.25h-8A2.25 2.25 0 0 0 3 4.75v8A2.25 2.25 0 0 0 5.25 15H5.5"/>'+dot(14.75,15,1.7)), ['clipboard','copy address','copy markdown','copy svg']],
    check:['Copied',action('M3.5 12l5.6 5.6','M9.1 17.6Q14 11 21 6',9.1,17.6), ['confirmation','success','checkmark']],
    close:['Close',action('M5 5l14 14','M5 19L19 5',12,12,2.15), ['dismiss','cancel']],
    previous:['Previous',action('M20.5 12H3.75','M10.75 5l-7 7 7 7',20.5,12), ['previous photo','arrow left']],
    next:['Next',action('M3.5 12h16.75','M13.25 5l7 7-7 7',3.5,12), ['next photo','arrow right']],
    play:['Play',action('M13.5 6.85L8 3.65a1 1 0 0 0-1.5.85v15a1 1 0 0 0 1.5.85l5.5-3.2','M13.5 6.85l7.25 4.3a1 1 0 0 1 0 1.7l-7.25 4.3',12,12), ['replay','resume','start']],
    pause:['Pause',action('M7.5 4v16','M16.5 8.5V20',16.5,4), ['hold']]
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
  const size=grid===48?48:grid===16?28:20
  const width=tokens.controls[grid===48?'drawing-stroke':'icon-stroke']
  const paint=grid===16?'fill="currentColor"':
    'fill="none" stroke="currentColor" stroke-width="'+width+'" stroke-linecap="round" stroke-linejoin="round"'
  const props=file?'color="'+tokens.colors.ink+'" role="img" aria-label="'+label+'"':'class="icon '+(grid===48?'drawing ':grid===16?'service ':'')+'icon-'+name+'" aria-hidden="true" focusable="false"'
  return '<svg xmlns="http://www.w3.org/2000/svg" '+props+' width="'+size+'" height="'+size+'" viewBox="0 0 '+grid+' '+grid+'" '+paint+'>'+paths+'</svg>'
}
