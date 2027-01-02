import {mkdirSync, readFileSync, writeFileSync,copyFileSync} from 'node:fs'
import {inventory,libraryRoot as root,version} from './inventory.mjs'
import {icon,catalog} from './icons.mjs'
import {page} from './shell.mjs'
import {renderMarkdown} from './prose.mjs'
import {field} from './controls.mjs'
import {bars,callout,choice,credits,disclosure,metric,quote,sheet,switcher,textarea,timeline,trail} from './blocks.mjs'
import {readingExample} from './entry.mjs'
import {photoGallery} from './photography.mjs'
import {distanceStudy} from './guide.mjs'
import {writeExamples} from './examples.mjs'

const trials=[
  ['pilot','flying','Pilot','One pursuit, several stories'],
  ['essay','lumen','Lumen','From diagram to evidence'],
  ['archive','search','Archive','Search and filter the library']
]
const handoff=[
  ['flight-studies','Flight studies'],['canvas-sizes','Canvas sizes'],['a-closer-look','A closer look']
]
const demos=()=>{
  const [title,...lines]=readFileSync('content/reading/horizon.md','utf8').split('\n')
  const gallery=photoGallery([distanceStudy],{level:3})
  return {
    layout:`<div class="pair">${metric('Body width','38 rem')}${metric('Page edge','22 px')}</div>
      <hr class="rule"><div class="cluster">${icon('diagram')}<span>A pair stacks when the labels need room.</span></div>
      <a href="/design/layout/">A · Centered homepage · Approved</a>`,
    type:`<h3>The blue loop</h3><p class="byline">By Nik Patel · December 6, 2026</p>
      <p>Lumen decided a strawberry was a good place to put a strand of DNA.</p>
      <a href="/design/typography/">Compare three reading styles</a>`,
    actions:readingExample({title:title.slice(2),body:lines.join('\n').trim(),mark:'lens',slug:'horizon'}),
    navigation:trail([['Design system','/design/'],['Library',root],['Navigation']])+
      switcher('Choose a view',[['Collection','<p>Start with the subject and a compact cover.</p>'],
        ['Story','<p>Give the film the full reading width. Put the transcript within reach.</p>']]),
    inputs:`<div data-draft hidden class="flow">
      ${field('draft-title','Title',{value:'Distance',hint:'Use a short, specific title.'})}
      ${textarea('draft-note','Field note','Use a detail visible in the frame.')}
      ${choice('layout','Layout',['Single frame','Pair'])}
      ${choice('note','Caption',['Include field note'],{multiple:true})}
      <output aria-label="Local caption preview"></output></div>
      <p class="sample-line">Preview only. Nothing leaves this page.</p>`,
    feedback:`<div data-task hidden>${choice('inspection','Before sharing',['Title','Artwork','Link'],{multiple:true,selected:-1})}
       <div class="cluster"><progress max="3" value="0" aria-label="Checks complete"></progress><output></output></div></div>
       <a href="/design/reference/#foundations">Test invalid input and recovery</a>`,
    overlays:`<div class="flow">${disclosure('Field note',distanceStudy.note)}
      ${sheet('view-credits','View credits',credits([['Work','Three clicks'],['Format','Illustrated film']]))}</div>`,
    editorial:quote('Lumen had 256 pixels to work with and still found room for a strand of DNA.','Nik Patel · The blue loop')+
      callout('A detail worth keeping','The second AI described the strawberry and missed the blue loop.'),
    media:gallery.html,
    data:switcher('Data views',[
      ['Scale',bars('Canvas width',[['Square',16],['Wide',32]],{unit:'pixels',source:'Two example canvases of equal height.'}).html],
      ['Time',timeline([['Sketch 1','The reviewer sees a heart.'],['Sketch 6','The reviewer sees a strawberry.']])],
      ['Judgment','<img src="/studies/count-pen.svg" alt="A pen stroke circles two kept sheets out of ten. Eight are discarded.">']
    ])+'<a href="'+root+'canvas-sizes/">Read the canvas example</a>',
    discovery:`<div class="flow"><p>Find a drawing by name or narrow the list to a single topic.</p>
      <a class="action" href="${root}archive/">${icon('search')}Browse the archive</a></div>`,
    identity:`<div class="mark-sample">${icon('kite')}<span>Three clicks</span></div>`+
      credits([['Story','Nik Patel'],['Format','Illustrated film']])+'<a href="/design/motion/">View the film direction</a>'
  }
}

function family(row,demo){
  return `<details class="family" id="${row.key}">
    <summary>${icon(row.mark)}<span><strong>${row.name}</strong><small>${row.components.join(' · ')}</small></span></summary>
    <div class="family-body"><span class="proof">${row.status}</span><p>${row.rule}</p>
    <div class="example">${demo}</div><p class="check">${row.check}</p></div>
  </details>`
}

export function writeLibrary(){
  const folder='dist'+root
  mkdirSync(folder,{recursive:true})
  for(const name of ['blocks','discovery','prose','library','layout-check']){
    for(const ext of ['css','js'])copyFileSync('public/'+name+'.'+ext,'dist/'+name+'.'+ext)
  }
  copyFileSync('public/film.js','dist/film.js')
  const heading='Component library'
  const samples=demos()
  const link=([slug,name])=>'<a href="'+root+slug+'/">'+name+'</a>'
  const release='Each example uses shared components without adding its own styles or scripts.'
  const body=`<div class="library">
    <p class="lede">Try a complete page or find a part to reuse.</p>
    <div class="trials">${trials.map(([slug,key,name,hint])=>
      `<a href="${root}${slug}/">${icon(key)}<strong>${name}</strong><span>${hint}</span></a>`).join('')}</div>
    <div data-families class="find-component" role="search" hidden>${icon('search')}
      <input type="search" placeholder="Find a component" aria-label="Find a component">
      <button type="button" hidden>Clear</button><output></output></div>
    ${inventory.map(row=>family(row,samples[row.key])).join('')}
    <div class="release" id="handoff"><h2>Built from the guide</h2><p>${release}</p>
      <nav class="jump" aria-label="Independent examples">${handoff.map(link).join('')}</nav>
      <h2>Release candidate</h2><p class="sample-line">${version} · Under review</p>
      <p>“Current site” marks patterns in the website build. “Guide study” marks a proposed treatment. Mixed families include both.</p>
      <nav class="jump" aria-label="Maintainers"><a href="checks/">Layout checks</a><a href="usage/">Usage guide</a><a href="index.json">Inventory JSON</a><a href="/design/reference/#checks">Release checks</a></nav>
    </div></div>`
  const html=page({title:heading,home:true,body,styles:['entry','controls','photography','blocks','library'],
    scripts:['blocks','entry','photography','library']})
  const md=['# '+heading,version+' · Under review','[A · Centered homepage · Approved](/design/layout/)',
    '[Compare three reading styles](/design/typography/)',
    ...trials.map(([slug,,name,hint])=>'['+name+']('+root+slug+'/) · '+hint),
    ...inventory.map(f=>['## ['+f.name+']('+f.example+')',f.status+' · '+f.components.join(', '),f.rule,f.check,
      'Source · '+[...f.sources,...f.styles,...f.modules].map(x=>'`'+x+'`').join(', ')].join('\n\n')),
    '## Built from the guide',release,...handoff.map(([slug,name])=>'['+name+']('+root+slug+'/)'),
    '[Layout checks]('+root+'checks/) · [Usage guide]('+root+'usage/) · [JSON]('+root+'index.json) · [Checks](/design/reference/#checks)'].join('\n\n')
  writeFileSync(folder+'index.html',html)
  writeFileSync(folder+'index.md',md+'\n')
  const examples=[...trials.map(([key,,name])=>[key,name]),...handoff].map(([key,name])=>({name,href:root+key+'/'}))
  writeFileSync(folder+'index.json',JSON.stringify({schemaVersion:1,version,status:'in review',iconCount:catalog.length,
    baseStyles:['public/style.css','tokens.json'],families:inventory,examples,usage:root+'usage/index.md',sourceGuide:'BUILDING.md'},null,2)+'\n')
  const usage=readFileSync('BUILDING.md','utf8').replace('../.agents/skills/nik-patel-design/references/decisions.md','/design/#decisions')
  const [headingLine,...bodyLines]=usage.split('\n')
  mkdirSync(folder+'usage',{recursive:true})
  writeFileSync(folder+'usage/index.md',usage)
  writeFileSync(folder+'usage/index.html',page({title:headingLine.slice(2),
    body:renderMarkdown(bodyLines.join('\n'),{maxH1:0}),styles:['prose'],scripts:['prose']}))
  writeExamples()
}
