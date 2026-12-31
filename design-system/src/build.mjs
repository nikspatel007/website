import {destinationLinks,navigationRoute} from './design/navigation.mjs'
import {renderSkyline} from './identity.mjs'
import {readingList,reviewRoute} from './design/entry.mjs'
import {readFileSync, writeFileSync, mkdirSync, copyFileSync, rmSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {marked} from 'marked'
import {contactComponent} from './design/contact.mjs'
import {guide, writeAssets} from './design/guide.mjs'

// Never write into the site's production output, even when invoked from its root.
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const read=path=>readFileSync(path,'utf8').trim()
const connections=new Map()
marked.walkTokens(marked.lexer(read('../content/profile.md')), token=>{
  if(token.type==='link') connections.set(token.text,token.href)
})
function contactLink(name) {
  const url=connections.get(name)
  if(!url)throw Error('Missing '+name+' in content/profile.md')
  const address=new URL(url)
  if(address.protocol!==(name==='Email'?'mailto:':'https:'))throw Error('Check the link for '+name)
  return '['+(name==='Email'?address.pathname:name)+']('+url+')'
}
const contactMD='# Contact\n\n'+contactLink('Email')+'\n\n'+
  ['LinkedIn','X','GitHub'].map(name=>'- '+contactLink(name)).join('\n')
const {details,dialog}=contactComponent(contactMD)
const links=[['Blog','#blog'],['Lens','#lens'],['Pursuits','#pursuits'],['Contact','/contact/']]
const nav='<nav aria-label="Explore">'+links.map(([name,url])=>'<a href="'+url+'">'+name+'</a>').join('')+'</nav>'
const navMarkdown=links.map(([name,url])=>'['+name+']('+url+')').join(' · ')
const decisions=read('../.agents/skills/nik-patel-design/references/decisions.md')
const system=guide(read('content/design.md'),{details,nav,navMarkdown,decisions})

rmSync('dist',{recursive:true,force:true})
writeAssets()
for (const asset of ['navigation.css','navigation.js','entry.js','entry.css','style.css','gallery.js','study.js','study.css','studies/lens-draft.svg','guide.css','copy.js','contact.js','kite-motion.js','kite.webp']) {
  copyFileSync('public/'+asset,'dist/'+asset)
}
const licenses=[read('public/credits.txt')]
for(const [family,file] of [['newsreader','news'], ['dm-sans','sans']]){
  const root='node_modules/@fontsource-variable/'+family+'/'
  copyFileSync(root+'files/'+family+'-latin-standard-normal.woff2','dist/'+file+'.woff2')
  licenses.push(read(root+'LICENSE'))
}
writeFileSync('dist/credits.txt',licenses.join('\n\n')+'\n')

function render(folder,title,body,md) {
  const isGuide=folder==='design'
  const isStudy='/'+folder+'/'===reviewRoute
  const dir='dist/'+folder+'/'
  mkdirSync(dir,{recursive:true})
  writeFileSync(dir+'index.md',md.trim()+'\n')
  writeFileSync(dir+'index.html',[
    '<!doctype html><html lang="en"><head><meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width,initial-scale=1">',
    '<meta name="robots" content="noindex,nofollow">',
    '<title>'+title+' · Nik Patel</title>',
    '<link rel="alternate" type="text/markdown" href="index.md">',
    '<link rel="stylesheet" href="/design/tokens.css">',
    '<link rel="stylesheet" href="/style.css">',
    isStudy?'<link rel="stylesheet" href="/entry.css"><script type="module" src="/entry.js"></script>':'',
    isGuide?'<link rel="stylesheet" href="/guide.css"><link rel="stylesheet" href="/study.css">':'',
    '</head><body class="interior'+(isGuide?' guide':isStudy?' reading-study':'')+'"><main class="reading">',
    '<header><a class="return" href="/design/">Nik Patel</a>'+
    (isStudy?'<a href="/design/#patterns">Design system</a>':'<a href="index.md">View Markdown</a>')+'</header>',
    '<article>'+body+'</article>',
    '<footer><a class="copy" aria-live="polite" href="index.md">Markdown</a>',
    isGuide||isStudy?'<a href="/contact/">Contact</a>':'<a href="/design/">Design system</a>',
    '</footer></main>', isGuide?dialog:'',
    '<script src="/copy.js" defer></script><script src="/contact.js" type="module"></script>',
    isGuide?'<script type="module" src="/gallery.js"></script><script type="module" src="/study.js"></script>':'',
    '</body></html>'
  ].join('\n'))
}
render('design','Design system',system.html,system.md)
// The public component guide uses an unsigned skyline and its own local anchors.
const navDir='dist'+navigationRoute
mkdirSync(navDir,{recursive:true})
const guideLinks=links.map(([text,path])=>[text,path.startsWith('#')?'/design/'+path:path])
writeFileSync(navDir+'index.md','# Nik Patel\n\n'+guideLinks.map(([name,path])=>'['+name+']('+path+')').join(' · ')+'\n')
writeFileSync(navDir+'index.html',[
  '<!doctype html><html lang="en"><head><meta charset="utf-8">',
  '<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">',
  '<title>Mobile navigation · Nik Patel</title><link rel="alternate" type="text/markdown" href="index.md">',
  '<link rel="stylesheet" href="/design/tokens.css"><link rel="stylesheet" href="/style.css">',
  '<link rel="stylesheet" href="/navigation.css"></head><body class="landing nav-study">',
  '<main class="home"><div class="portrait">'+renderSkyline()+'</div><div class="intro"><h1>Nik Patel</h1></div>',
  destinationLinks(guideLinks,{compare:true}),'<a class="guide-link" href="/design/#components">Design system</a></main>',
  dialog,'<script type="module" src="/navigation.js"></script><script type="module" src="/contact.js"></script>',
  '</body></html>'
].join('\n'))
const examples=['breeze','horizon','garba'].map(slug=>{
  const [heading,...body]=read('content/reading/'+slug+'.md').split('\n')
  return {slug,title:heading.slice(2),body:body.join('\n').trim(),mark:slug==='horizon'?'lens':slug}
})
const review=readingList({title:'Through my lens',mark:'lens',items:examples,compare:true})
render(reviewRoute.slice(1,-1),'Through my lens',review.html,review.md)
render('contact','Contact','<h1>Contact</h1>'+details,contactMD)
writeFileSync('dist/index.html','<!doctype html><html lang="en"><meta charset="utf-8"><title>Nik Patel</title><meta http-equiv="refresh" content="0;url=/design/"><a href="/design/">Design system</a></html>\n')
