import {mkdirSync,writeFileSync} from 'node:fs'
import {icon} from './icons.mjs'

// Only the guide imports this comparison. Each choice opens the same real contact panel.
export function motionStudy(dialog){
  const path='dist/design/motion/'
  mkdirSync(path,{recursive:true})
  const options=[
    ['a','Instant','No transition','0 ms'],
    ['b','Fade','Appears in place','140 ms'],
    ['c','Lift','Rises 4 px as it appears','180 ms']
  ]
  const rows=options.map(([key,title,detail,time])=>
    '<a href="/contact/" data-motion="'+key+'"><span class="letter">'+key.toUpperCase()+'</span>'+
    '<span class="choice">'+title+'<small>'+detail+'</small></span><span class="time">'+time+'</span></a>'
  )
  const copy='Tap a row to open the same contact panel. Close it to try another.'
  writeFileSync(path+'index.md',['# Opening Contact',copy,
    ...options.map(([key,title,detail,time])=>key.toUpperCase()+' · '+title+' — '+detail+' ('+time+')'),
    '[Contact](/contact/) · [Design system](/design/)'].join('\n\n')+'\n')
  writeFileSync(path+'index.html',[
    '<!doctype html><html lang="en"><head><meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">',
    '<title>Opening Contact · Nik Patel</title><link rel="alternate" type="text/markdown" href="index.md">',
    '<link rel="stylesheet" href="/design/tokens.css"><link rel="stylesheet" href="/style.css">',
    '<link rel="stylesheet" href="/motion-study.css"></head><body class="interior">',
    '<main class="reading motion-study"><header><a class="return" href="/">Nik Patel</a><a href="/design/">Design system</a></header>',
    '<article>'+icon('contact')+'<h1>Opening Contact</h1><p>'+copy+'</p>',
    '<p class="still">Reduced motion is on. All three open instantly.</p>',
    '<nav aria-label="Compare opening transitions">'+rows.join('')+'</nav></article></main>',
    dialog,'<script type="module" src="/motion-study.js"></script><script type="module" src="/contact.js"></script></body></html>'
  ].join('\n'))
}
