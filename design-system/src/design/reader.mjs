import {copyFileSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs'
import {icon} from './icons.mjs'
import {plate,sketches} from './strawberry.mjs'
import {counts} from './counts.mjs'
import {htmlText} from '../writing.mjs'

const base='https://nik-patel.com'
const essay=base+'/writing/2026-12-06-the-blue-loop/'
const artist='https://lumen.codeticks.com/'

// Frame the published sixth sketch. The surrounding matte belongs to the
// study. No caption, pen mark or new pixels are painted into the source.
const berry=`<svg class="berry" viewBox="0 0 1180 620" role="img" aria-label="${sketches[1].alt}">
  <svg x="290" y="43" width="600" height="534" overflow="hidden">
    <image x="-600" y="0" href="${plate}" width="1200" height="674" image-rendering="pixelated"/>
  </svg>
</svg>`

const examples=[
  {title:'The blue loop',url:essay,mark:'lumen',art:berry,description:'The sixth sketch puts the loop in plain sight.'},
  {title:'Three clicks',url:base+'/pursuits/#flying',mark:'flying',art:'<img src="/studies/night.webp" alt="A small plane at night with a red light on its tail.">',description:'The plane is visible. The runway stays dark.'},
  {title:'What counts',url:base+'/lens/#2026-12-23-what-counts',mark:'agents',art:counts.find(c=>c.key==='pen').svg,description:'In this hypothetical example, the pen picks out the two results worth keeping.'}
]

function pair({title,url,mark,art,description}){
  function preview(key,label,visual){
    return `<div><h3>${label}</h3><a class="sample-link" href="${url}">
      <span class="cover ${key}">${visual}</span>
      <span class="preview-label"><b>${title}</b><small>nik-patel.com</small></span></a></div>`
  }
  return `<div class="case"><div class="pair">${preview(mark,'A · The original',art)}${preview('symbol','B · The mark',icon(mark))}</div><p class="case-note">${description}</p></div>`
}

const opening='Imagine a friend sends you this link. Which image makes you want to open it?'
const reveal='Let the reader find the loop. Offer a closer look if the detail is hard to see at phone size.'
const close='Does the ending need a link? Try the same last paragraph with and without an invitation to visit Lumen.'
const words=[
  'A uses the work itself. B uses its ink drawing. Start with A when the picture tells the story.',
  'A leaves the sketch still. B lets readers move in on the leaves. Start with A when spotting the detail matters.',
  'A stops at the signature. B adds a single invitation to see what Lumen is painting now. Try B here because the painting changes every hour.'
]
export function writeReaderStudy(){
  const path='dist/design/reader/'
  const source=readFileSync('../content/posts/2026-12-06-the-blue-loop.md','utf8').trim()
  const last=source.split('\n\n').at(-1)
  if(!source.includes(artist)||!source.includes(plate)||!last.startsWith('It never mentioned'))throw Error('Review the Lumen study against the published story')
  mkdirSync(path,{recursive:true})
  copyFileSync('../public/films/three-clicks.webp','dist/studies/night.webp')
  const nav=[['link','Sharing'],['detail','Detail'],['ending','Ending']]
  const home='<a href="/design/">Design system</a>'
  const heading=(i,title)=>`<div class="chapter"><small>0${i+1}</small><h2>${title}</h2></div>`
  const choice=(group,i,label)=>`<label><input type="radio" name="${group}" value="${i}"${i===0?' checked':''}><span>${label}</span></label>`
  const html=`<!doctype html><html lang="en"><head><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
    <title>From a shared link to the last line · Nik Patel</title><link rel="alternate" type="text/markdown" href="index.md">
    <link rel="stylesheet" href="/design/tokens.css"><link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/reader.css">
    </head><body><main class="review">
    <header>${home}<span>Under review</span></header>
    <h1>From a shared link to the last line</h1>
    <nav aria-label="Reading decisions">${nav.map(([id,title])=>'<a href="#'+id+'">'+title+'</a>').join('')}</nav>
    <section id="link">${heading(0,'What should a link show?')}
    <p>${opening}</p>
    <fieldset class="cases"><legend>Choose an example</legend>
      <div class="options">${examples.map(({title},i)=>choice('example',i,title)).join('')}</div>
      ${examples.map(pair).join('')}
    </fieldset>
    <p class="rationale"><strong>Try A</strong> when the picture tells the story. Keep B for a piece with no original image. The title appears once, below the art.</p>
    <details><summary>How these previews work</summary><p>These are studies of the image and title. The receiving app decides how to display them. A shared section link such as Pilot still uses the metadata of its parent page. Give it a separate page before promising it an individual preview.</p></details>
    </section>
    <section id="detail">${heading(1,'Who finds the loop?')}
    <p>${reveal}</p>
    <div class="detail-grid">
      <div><h3>A · Still</h3><a class="cover lumen" href="${essay}#sketches">${berry}</a><p class="case-note">Compare Sketch 1 with Sketch 6 in the essay.</p></div>
      <div><h3>B · On request</h3><label class="optical">
        <input type="checkbox" aria-label="Magnify the blue loop" checked><span class="cover lumen">${berry}</span>
        <span class="magnify">${icon('search')}<span>Look closer</span><span>Show the whole sketch</span></span>
      </label></div>
    </div>
    <p class="rationale"><strong>Try A</strong> for this essay. Finding the loop is part of the pleasure. B is useful when a small detail explains how something works.</p>
    <a class="motion-link" href="/design/motion/#study">Watch the 19-second study</a>
    </section>
    <section id="ending">${heading(2,'What comes after the signature?')}
    <p>${close}</p>
    <fieldset class="endings"><legend>Choose an ending</legend>
      <div class="options">${choice('ending',0,'A · End here')}${choice('ending',1,'B · One more link')}</div>
      <div class="passage"><p>${htmlText(last)}</p>
      <div class="sign-space"></div>
      <a class="follow" href="${artist}">${icon('lumen')}<span>See what Lumen is painting</span></a>
      <div class="tools"><a href="${essay}index.md">Markdown</a><a href="${base}/contact/">Contact</a></div></div>
    </fieldset>
    <p class="rationale"><strong>Try B</strong> here. A new painting appears every hour. That gives someone a reason to visit Lumen after reading about the strawberry.</p>
    </section>
    <footer>${home}<a href="index.md">View Markdown</a></footer>
  </main></body></html>`
  const md=['# From a shared link to the last line','Under review',
    nav.map(([id,label])=>'['+label+'](#'+id+')').join(' · '),
    '## Link',opening,words[0],...examples.map(({title,url,description})=>'['+title+']('+url+') · '+description),
    '## Detail',reveal,words[1],'[Open the sketches]('+essay+'#sketches) · [Motion study](/design/motion/#study)',
    '## Ending',close,last,words[2],'[See what Lumen is painting]('+artist+')']
  writeFileSync(path+'index.html',html+'\n')
  writeFileSync(path+'index.md',md.join('\n\n')+'\n')
}
