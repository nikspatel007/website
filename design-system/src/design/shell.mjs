import {htmlText} from '../writing.mjs'

export function page({title,body,styles=[],scripts=[],home=false}){
  if(!title?.trim()||!body?.trim()||[...styles,...scripts].some(file=>!/^[a-z][a-z-]*$/.test(file)))throw Error('Supply a page title, body and local asset names')
  const label=htmlText(title)
  return '<!doctype html><html lang="en"><head><meta charset="utf-8">'+
    '<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">'+
    '<title>'+label+' · Design system</title><link rel="alternate" type="text/markdown" href="index.md">'+
    '<link rel="preload" href="/news.woff2" as="font" crossorigin><link rel="preload" href="/sans.woff2" as="font" crossorigin>'+
    '<link rel="stylesheet" href="/design/tokens.css">'+
    [...new Set(['style',...styles])].map(name=>'<link rel="stylesheet" href="/'+name+'.css">').join('')+
    '</head><body class="interior guide-page"><main class="reading"><header>'+
    (home?'<a class="return" href="/design/">Design system</a><a href="/design/reference/">Reference</a>':
      '<a class="return" href="/design/library/">Library</a><a href="/design/">Design system</a>')+
    '</header><article><h1>'+label+'</h1>'+body+
    '</article><footer><a class="copy" href="index.md" aria-live="polite">Markdown</a><a href="/design/reference/">Reference</a></footer></main>'+
    [...new Set(['copy',...scripts])].map(name=>'<script type="module" src="/'+name+'.js"></script>').join('')+'</body></html>\n'
}
