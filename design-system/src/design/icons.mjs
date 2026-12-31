import {readFileSync} from 'node:fs'
import {tokens} from './tokens.mjs'

// Interface marks share a 24-unit grid. Social marks retain their source
// geometry. Only these three Bootstrap Icons are bundled. See credits.txt.
const marks = {
  mail:'<rect x="2" y="4.5" width="20" height="15" rx="2.4"/><path d="m3 6 8 6a1.65 1.65 0 0 0 2 0l8-6"/>',
  copy:'<rect x="8.5" y="8.5" width="12.5" height="13" rx="2.25"/><path d="M15.5 5V4.75a2.25 2.25 0 0 0-2.25-2.25h-8A2.25 2.25 0 0 0 3 4.75v8A2.25 2.25 0 0 0 5.25 15H5.5"/>',
  check:'<path d="m3.5 12 5.6 5.6L20.5 6.2"/>',
  close:'<path d="m5 5 14 14M5 19 19 5"/>',
  play:'<path d="M6.5 4.5a1 1 0 0 1 1.5-.85l12 7.5a1 1 0 0 1 0 1.7l-12 7.5a1 1 0 0 1-1.5-.85z"/>',
  pause:'<path d="M7.5 4v16m9-16v16"/>'
}
const brands = {linkedin:'linkedin',x:'twitter-x',github:'github'}
for(const [name,file] of Object.entries(brands)){
  const svg=readFileSync(new URL('./brands/'+file+'.svg',import.meta.url),'utf8')
  marks[name]=svg.match(/<svg[^>]*>([\s\S]+)<\/svg>/)[1].trim()
}
export const names={mail:'Email',copy:'Copy',check:'Copied',close:'Close',play:'Play',pause:'Pause',linkedin:'LinkedIn',x:'X',github:'GitHub'}

export function icon(name,{file=false}={}){
  if(!Object.hasOwn(marks,name))throw new Error('Unregistered icon '+name)
  const paint=Object.hasOwn(brands,name)
    ? 'viewBox="0 0 16 16" fill="currentColor"'
    : 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+tokens.controls['icon-stroke']+'" stroke-linecap="round" stroke-linejoin="round"'
  const props=file?'role="img" aria-label="'+names[name]+'"':'class="icon icon-'+name+'" aria-hidden="true" focusable="false"'
  return '<svg xmlns="http://www.w3.org/2000/svg" '+props+' width="20" height="20" '+paint+'>'+marks[name]+'</svg>'
}
