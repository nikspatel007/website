import {writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {catalog,icon} from './design/icons.mjs'
import {tokens} from './design/tokens.mjs'

// GitHub cannot run the guide. Render a static proof from the same paths.
export function plate(){
  let y=28
  const rows=[]
  for(const group of new Set(catalog.filter(item=>item.grid===48).map(item=>item.group))){
    const icons=catalog.filter(item=>item.group===group)
    const columns=icons.length<=3?3:6
    if(rows.length)rows.push('<path d="M24 '+(y-8)+'H936" stroke="'+tokens.colors.rule+'"/>')
    for(let i=0;i<icons.length;i++){
      if(i&&i%columns===0)y+=128
      const {label,name}=icons[i]
      const x=24+(i%columns+.5)*912/columns
      const size=group==='Sections'?80:56
      const art=icon(name,{file:true}).replace('<svg ','<svg x="'+(x-size/2)+'" y="'+(y+12)+'" ')
        .replace('width="48" height="48"','width="'+size+'" height="'+size+'"')
      rows.push(art,'<text x="'+x+'" y="'+(y+size+42)+'" font-size="'+(size===80?24:18)+'">'+label+'</text>')
    }
    y+=group==='Sections'?164:140
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" width="960" height="'+y+'" viewBox="0 0 960 '+y+'" color="'+tokens.colors.ink+
    '" fill="currentColor" font-family="DM Sans,Arial,sans-serif" text-anchor="middle">\n'+
    '<title>Original drawings for Nik Patel</title>\n<rect width="100%" height="100%" fill="#fff"/>\n'+rows.join('\n')+'\n</svg>\n'
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  writeFileSync(new URL('../drawings.svg',import.meta.url),plate())
}
