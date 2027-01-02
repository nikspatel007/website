import {mkdirSync,writeFileSync,copyFileSync} from 'node:fs'
import {inventory} from './inventory.mjs'

function switcher([name,label,values]){
  return '<fieldset><legend>'+label+'</legend>'+values.map(([value,text],index)=>
    '<label><input type="radio" name="'+name+'" value="'+value+'"'+(index?'':' checked')+'><span>'+text+'</span></label>'
  ).join('')+'</fieldset>'
}

// One guide shell keeps numbering, keyboard controls and shareable review URLs consistent.
export function writeReview(key,{slug=key,status,styles,controls,plans,after,notes}){
  const family=inventory.find(row=>row.key===key)
  const title=family.name
  const count=String(inventory.indexOf(family)+1).padStart(2,'0')+' of '+inventory.length
  const folder='dist/design/'+slug+'/'
  const html=`<!doctype html><html lang="en"><head><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
    <title>${title} · Nik Patel</title><link rel="alternate" type="text/markdown" href="index.md">
    ${['design/tokens','style','layout',...styles].map(name=>'<link rel="stylesheet" href="/'+name+'.css">').join('')}
    </head><body><main class="review review-${key}">
    <header><a href="${family.example}">Component library</a><span>${count}</span></header>
    <div class="tools"><h1>${title}</h1>${controls.map(switcher).join('')}</div>
    <div class="plans">${plans}</div>${after}
    </main><script type="module" src="/layout.js"></script></body></html>\n`
  const md=['# '+title,count+' · '+status,family.components.join(' · '),family.rule,
    ...notes,'[Component library]('+family.example+')']
  mkdirSync(folder,{recursive:true})
  writeFileSync(folder+'index.html',html)
  writeFileSync(folder+'index.md',md.join('\n\n')+'\n')
}

export function writeReviewAssets(){
  for(const file of ['layout.css','layout.js','typography.css'])copyFileSync('public/'+file,'dist/'+file)
}
