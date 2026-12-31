import {mkdirSync,writeFileSync} from 'node:fs'
import {icon} from './icons.mjs'
import {htmlText} from '../writing.mjs'
import {frameAt,previewTime,endTime,fadeTime} from '../../public/motion-study.js'

// Small inert diagrams use the same glyphs as Contact. No modal, links or focus
// changes inside the demonstration, even when scripts are disabled.
export function contactDrawing(address){
  const mark=(name,x,y,size)=>icon(name).replace(/class="[^"]+"/,'').replace(/width="\d+" height="\d+"/,
    'x="'+x+'" y="'+y+'" width="'+size+'" height="'+size+'"')
  return '<svg class="sheet-picture" viewBox="0 0 180 98" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">'+
    '<rect x=".5" y=".5" width="179" height="97" rx="9" fill="white" stroke="#dcdedf"/>'+
    '<text x="14" y="28" font-family="Newsreader, Georgia, serif" font-size="20" fill="currentColor">Contact</text>'+
    mark('close',155,11,13)+mark('mail',14,40,12)+
    '<text x="32" y="50" font-family="DM, sans-serif" font-size="11.5" fill="currentColor">'+htmlText(address)+'</text>'+
    mark('copy',153,40,12)+'<path stroke="#e4e6e7" d="M14 62H166"/>'+
    mark('linkedin',28,73,13)+mark('x',84,73,12)+mark('github',139,73,13)+'</svg>'
}

export function motionStudy(source){
  const path='dist/design/motion/'
  mkdirSync(path,{recursive:true})
  const address=source.match(/\(mailto:([^)]+)\)/)?.[1]
  if(!address)throw Error('Contact needs an email address')
  const options=[
    ['a','Instant','Always visible','Live today'],
    ['b','Fade','Appears in place',fadeTime+' ms'],
    ['c','Slide up','Enters from below',endTime+' ms']
  ]
  const {fade,slide}=frameAt(previewTime)
  const rows=options.map(([key,title,detail,time])=>
    '<div class="motion-row" data-case="'+key+'"><div class="treatment"><div class="timing">'+key.toUpperCase()+' · '+time+'</div>'+
    '<h2>'+title+'</h2><p>'+detail+'</p></div>'+
    '<div class="stage" aria-hidden="true">'+contactDrawing(address)+'</div></div>'
  )
  writeFileSync(path+'index.md',['# Opening Contact','The first panel stays visible. Compare the other two on one timeline.',
    ...options.map(([key,title,detail,time])=>key.toUpperCase()+' · '+title+' — '+detail+' ('+time+')'),
    '[Contact](/contact/) · [Design system](/design/)'].join('\n\n')+'\n')
  writeFileSync(path+'index.html',[
    '<!doctype html><html lang="en"><head><meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">',
    '<title>Opening Contact · Nik Patel</title><link rel="alternate" type="text/markdown" href="index.md">',
    '<link rel="stylesheet" href="/design/tokens.css"><link rel="stylesheet" href="/style.css">',
    '<link rel="stylesheet" href="/motion-study.css"></head><body class="interior">',
    '<main class="reading motion-study"><header><a class="return" href="/">Nik Patel</a><a href="/design/">Design system</a></header>',
    '<article><h1>Opening Contact</h1>',
    '<div class="player" hidden><div class="speeds"><button type="button" data-rate="8">Play slowly <span>⅛×</span></button>',
    '<button type="button" data-rate="1">Real time</button></div>',
    '<div class="track"><input type="range" aria-label="Time into opening" min="0" max="'+endTime+'" value="'+previewTime+'">'+
    '<span aria-hidden="true" class="clock">'+previewTime+' ms</span></div></div>',
    '<p class="explanation">All three at '+previewTime+' ms.</p>',
    '<section aria-label="Contact opening comparison" style="--fade:'+fade+';--slide:'+slide+'%">'+rows.join('')+'</section>',
    '<p class="footnote">A stays visible for reference. <a href="/contact/">Contact page</a></p>',
    '</article></main><script type="module" src="/motion-study.js"></script></body></html>'
  ].join('\n'))
}
