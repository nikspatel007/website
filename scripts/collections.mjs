import {readFileSync,readdirSync} from 'node:fs'
import {catalog} from '../design-system/src/design/icons.mjs'

// A dated filename sorts newest first. Undated essays retain their stable URLs.
// Keep the original pursuits together, then sort additional files by name.
const pursuits=['work','tinkering','lumen','garba','running','photography','flying','djing']
const dated=/^\d{4}-\d{2}-\d{2}-/
function order(folder,slug){
  if(folder!=='pursuits')return dated.test(slug)?0:1
  const i=pursuits.indexOf(slug)
  return i===-1?pursuits.length:i
}
export function entriesFrom(folder,root='content'){
  const dir=root+'/'+folder+'/'
  return readdirSync(dir).filter(file=>/\.md$/i.test(file)).map(file=>{
    if(!/^[a-z0-9-]+\.md$/.test(file))throw Error('Use lowercase letters, numbers and hyphens for '+dir+file)
    const slug=file.slice(0,-3)
    const md=readFileSync(dir+file,'utf8').replaceAll('\r\n','\n').trim()
    const parts=md.match(/^# ([^\n]+)\n\s*\n([\s\S]+)$/)
    if(!parts)throw Error('Add a title, blank line and body in '+dir+file)
    return {slug,md,title:parts[1].trim(),body:parts[2].trim()}
  }).sort((a,b)=>order(folder,a.slug)-order(folder,b.slug)||
    (folder!=='pursuits'&&dated.test(a.slug)?b.slug.localeCompare(a.slug):a.slug.localeCompare(b.slug)))
}

// Drawings are editorial choices, kept out of the Markdown. New pieces work as text.
const knownPursuits=new Set(catalog.filter(item=>item.group==='Pursuits').map(item=>item.name))
const subjects=new Map([
  ['2026-12-31-simplicity','kite'],['2026-12-30-care','care'],
  ['2026-12-23-what-counts','agents'],['2026-11-12-the-reason','team'],
  ['2026-12-06-the-blue-loop','lumen']
])
export function subject(folder,slug){
  return folder==='pursuits'?(knownPursuits.has(slug)?slug:undefined):subjects.get(slug)
}
