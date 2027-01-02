import {mkdirSync, writeFileSync, readFileSync, copyFileSync} from 'node:fs'
import {page} from './shell.mjs'
import {storyList} from './stories.mjs'
import {collectionFilm} from './film-preview.mjs'
import {renderMarkdown} from './prose.mjs'
import {catalog,icon} from './icons.mjs'
import {lumenMap} from './architecture.mjs'
import {archive,indexedRow} from './discovery.mjs'
import {bars} from './blocks.mjs'
import {photoGallery} from './photography.mjs'
import {distanceStudy} from './guide.mjs'
import {libraryRoot as root} from './inventory.mjs'
import {htmlText} from '../writing.mjs'

function example(slug,title,{html,md},styles=[],scripts=[]){
  const folder='dist'+root+slug+'/'
  mkdirSync(folder,{recursive:true})
  writeFileSync(folder+'index.html',page({title,body:html,styles,scripts}))
  writeFileSync(folder+'index.md','# '+title+'\n\n'+md.trim()+'\n')
}

// Reproduce the independent contributor's three assemblies with shared code.
function contributorExamples(){
  example('flight-studies','Flight studies',storyList([
    {title:'Pilot',href:root+'pilot/'},{title:'Motion',href:'/design/motion/'}
  ]),['film'])
  const widths=[['Square',16],['Wide',32]]
  const code=widths.map(([,width])=>'<canvas width="'+width+'" height="16"></canvas>').join('\n')
  const introduction='Both canvases are 16 pixels tall. Doubling the width gives each row twice as many pixels and increases the total from 256 to 512.\n\n```html\n'+code+'\n```'
  const chart=bars('Canvas width',widths,{unit:'pixels',source:'The widths come from the two canvas elements above.'})
  const closing='For an example of drawing on a small grid, compare the heart and the strawberry.[^sketches]\n\n[^sketches]: See [the two sketches](/design/#sketches).'
  example('canvas-sizes','Canvas sizes',{
    html:renderMarkdown(introduction)+chart.html+renderMarkdown(closing),
    md:[introduction,chart.md,closing].join('\n\n')
  },['blocks','prose'],['prose'])
  example('a-closer-look','A closer look',photoGallery([distanceStudy]),['photography'],['photography'])
}

function pilot(){
  // Only use the already published clip. The second link is a design study.
  const flying=JSON.parse(readFileSync('../content/films.json','utf8')).flying
  const film=(Array.isArray(flying)?flying:[flying]).find(f=>f?.story==='three-clicks')
  if(!film||film.href!=='/films/three-clicks.mp4'||film.poster!=='/films/three-clicks.webp')
    throw Error('Replace the guide film fixture with approved media.')
  mkdirSync('dist/films',{recursive:true})
  for(const file of [film.poster,film.href])copyFileSync('../public'+file,'dist'+file)
  const list=storyList([{...film,href:root+'three-clicks/'},{title:'The Pilot drawing',href:root+'pilot-drawing/'}])
  const note='One film and a study of the artwork used when someone shares Pilot.'
  example('pilot','Pilot',{
    html:'<div class="trial-heading">'+icon('flying')+'<p>'+htmlText(film.topicDescription)+'</p></div>'+list.html+'<p class="eyebrow">'+note+'</p>',
    md:film.topicDescription+'\n\n'+list.md+'\n\n'+note
  },['film','library'])
  const lead=film.lead||readFileSync('../content/pursuits/flying.md','utf8').trim().split('\n\n').slice(1).join('\n\n')
  const clip=collectionFilm(film,'https://nik-patel.com',{context:'story'})
  const up='[Pilot]('+root+'pilot/)'
  example('three-clicks',film.title,{
    html:renderMarkdown(lead)+clip.html+renderMarkdown(up),md:[lead,clip.md,up].join('\n\n')
  },['film'],['film'])
  const mark='![A small plane drawn in ink with a red propeller.](/previews/pilot.png "The red dot sits at the hub of the propeller.")'
  const text='The drawing identifies the pursuit. A frame from the night flight identifies the film.'
  example('pilot-drawing','The Pilot drawing',{
    html:renderMarkdown([mark,text,up].join('\n\n')),md:[mark,text,up].join('\n\n')
  },['prose'])
}

function technical(){
  const source='https://nik-patel.com/writing/2026-12-06-the-blue-loop/'
  const md=[
    'Lumen drew a strawberry. A second AI described each sketch without knowing what Lumen meant to draw.[^essay]',
    '## What the reviewer received',
    '![The second AI received the sketch and a request for a description. The intended subject stayed hidden.]('+lumenMap.href+' "The reviewer saw the sketch alone.")',
    '## What changed',
    '![Lumen’s first sketch looks like a heart. A blue loop rises above the leaves in Sketch 6.](/lumen-strawberry.png)',
    '| Sketch | What the reviewer recognized |\n| --- | --- |\n| 1 | A heart |\n| 6 | A strawberry |',
    '## What it missed',
    'The reviewer recognized the strawberry but missed the blue loop. Lumen drew it on a canvas with just 256 pixels.',
    '```js\nconst pixels = 16 * 16\n```',
    '[Read The blue loop]('+source+')',
    '[^essay]: Nik Patel, [The blue loop]('+source+'). December 6, 2026.'
  ].join('\n\n')
  example('essay','What the reviewer saw',{
    html:'<span class="eyebrow">Lumen · Technical layout study</span>'+renderMarkdown(md,{maxH1:0}),
    md:'Lumen · Technical layout study\n\n'+md
  },['prose','study','library'],['study','prose'])
}

function archiveStudy(){
  const items=catalog.filter(row=>row.group!=='Services').map(row=>({...row,tags:[row.group]}))
  const body=items.map(({name,label,group,tags,href})=>
    '<a class="archive-link" href="'+href+'"'+indexedRow(tags)+'>'+icon(name)+'<strong>'+htmlText(label)+'</strong> <span>'+htmlText(group)+'</span></a>').join('')
  const intro=items.length+' drawings and controls. Choose a name to open its SVG.'
  example('archive','Archive',{
    html:'<p class="eyebrow">'+intro+'</p>'+archive(items,body,{label:'Search the archive'}),
    md:intro+'\n\n'+items.map(item=>'- ['+item.label+']('+item.href+') · '+item.group).join('\n')
  },['discovery','library'],['discovery'])
}

export function writeExamples(){
  pilot()
  technical()
  archiveStudy()
  contributorExamples()
  layoutReview()
}

function layoutReview(){
  const routes=[['','Library'],['pilot/','Pilot'],['three-clicks/','Film'],['essay/','Lumen'],['archive/','Archive'],
    ['flight-studies/','Flight studies'],['canvas-sizes/','Canvas sizes'],['a-closer-look/','A closer look']]
  const text='Check the page width and images. Save a layout to compare sizes and positions in this browser after an edit. Review color and artwork by eye.'
  const ui='<div class="layout-review" hidden><div class="flow"><form class="layout-settings">'+
    '<label>Page<select name="view">'+routes.map(([key,title])=>'<option value="'+root+key+'">'+title+'</option>').join('')+'</select></label>'+
    '<label>Width<select name="width"><option>320</option><option selected>390</option><option>1280</option></select></label>'+
    '<label><input type="checkbox" name="large">200% text</label><label><input type="checkbox" name="plain">Without scripts</label></form>'+
    '<div class="cluster"><button class="action" type="button" data-sweep>Check all widths</button>'+
    '<button class="action" type="button" data-baseline>Save layout locally</button></div></div>'+
    '<output data-report role="status"></output><ul class="layout-results"></ul><div class="frame-space"></div></div>'
  example('checks','Layout checks',{html:ui+'<p>'+text+'</p><noscript>Open each example separately to review it.</noscript>',
    md:text+'\n\n'+routes.map(([key,title])=>'- ['+title+']('+root+key+')').join('\n')},['blocks','controls','layout-check'],['layout-check'])
}
