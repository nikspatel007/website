import {marked} from 'marked'
import {icon} from './icons.mjs'

// When a host masks the address, the standalone Markdown still has the exact text.
export const contactTextLabel='Email and profiles in plain text'
const services = new Map([['linkedin.com','linkedin'],['x.com','x'],['github.com','github']])
const escape = text => text.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')

// Map contact links to recognizable symbols while preserving the source text.
// A new service stays readable even before an icon has been chosen for it.
function link({href,text}) {
  const url=new URL(href)
  const start='<a href="'+escape(href)+'"'
  const label=escape(text)
  if(url.protocol==='mailto:'){
    return start+' class="address">'+icon('mail')+'<span>'+label+'</span></a>'+
      '<button class="copy-email" type="button" aria-label="Copy email address" hidden>'+
      icon('copy')+icon('check')+'<span class="hint" aria-hidden="true">Copy</span></button>'+
      '<span class="copy-status" role="status"></span>'
  }
  if(url.protocol!=='https:')throw new Error('Use an HTTPS or mailto link in contact.md')
  const service=services.get(url.hostname.replace(/^www\./,''))
  if(!service)return start+'>'+label+'</a>'
  return start+' class="profile">'+icon(service)+'<span class="hint">'+label+'</span></a>'
}

export function contactComponent(source){
  const [title,...body]=source.split('\n')
  const heading=escape(title.replace(/^# /,''))
  const renderer=new marked.Renderer()
  renderer.link=link
  const details='<div class="contact-details">'+marked.parse(body.join('\n').trim(),{renderer})+'</div>'
  const dialog='<dialog id="contact" aria-labelledby="contact-title"><div class="contact-sheet">'+
    '<form method="dialog"><button type="submit" aria-label="Close contact panel">'+icon('close')+'</button></form>'+
    '<h2 id="contact-title">'+heading+'</h2>'+details+'</div></dialog>'
  return {heading,details,dialog}
}
