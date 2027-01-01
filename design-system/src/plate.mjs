import {writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {catalog,icon} from './design/icons.mjs'
import {tokens} from './design/tokens.mjs'

const stamp=(name,x,y,size)=>icon(name,{file:true})
  .replace('<svg ','<svg x="'+(x-size/2)+'" y="'+y+'" ')
  .replace(/width="\d+" height="\d+"/,'width="'+size+'" height="'+size+'"')

// GitHub cannot run the guide. Render a static proof from the same paths.
export function plate(){
  let y=28
  const rows=[]
  for(const group of new Set(catalog.map(item=>item.group))){
    const icons=catalog.filter(item=>item.group===group)
    const columns=group==='Sections'?icons.length:group==='Controls'?5:
      Math.ceil(icons.length/Math.ceil(icons.length/6))
    if(rows.length)rows.push('<path d="M24 '+(y-8)+'H936" stroke="'+tokens.colors.rule+'"/>')
    for(let i=0;i<icons.length;i++){
      if(i&&i%columns===0)y+=128
      const {label,name}=icons[i]
      const x=24+(i%columns+.5)*912/columns
      const size=group==='Sections'?80:group==='Controls'?36:group==='Services'?42:56
      const art=stamp(name,x,y+12,size)
      rows.push(art,'<text x="'+x+'" y="'+(y+size+42)+'" font-size="'+(size===80?24:18)+'">'+label+'</text>')
    }
    y+=group==='Sections'?164:140
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" width="960" height="'+y+'" viewBox="0 0 960 '+y+'" color="'+tokens.colors.ink+
    '" fill="currentColor" font-family="DM Sans,Arial,sans-serif" text-anchor="middle">\n'+
    '<title>Nik Patel · Drawings, controls and social links</title>\n<rect width="100%" height="100%" fill="#fff"/>\n'+rows.join('\n')+'\n</svg>\n'
}

// Compare a proposal with its neighbors before regenerating the full sheet.
// Use the source catalog directly so a new path can be inspected immediately.
export function comparison(names){
  const items=names.map(name=>catalog.find(item=>item.name===name))
  if(!items.length||items.includes(undefined))throw Error('Choose existing icon keys with find-icon.mjs')
  if(items.some(item=>item.grid!==items[0].grid))throw Error('Compare marks on the same grid')
  const sizes=items[0].grid===48?[28,48,96]:[16,20,40]
  const width=96+items.length*168
  const rows=[]
  let y=24
  for(const size of sizes){
    const mid=y+size/2
    rows.push('<text x="46" y="'+(mid+5)+'" fill="'+tokens.colors.muted+'">'+size+' px</text>')
    items.forEach(({name},i)=>rows.push(stamp(name,172+168*i,y,size)))
    y+=size+40
  }
  items.forEach(({label},i)=>rows.push('<text x="'+(172+168*i)+'" y="'+y+'">'+label+'</text>'))
  return '<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+(y+24)+
    '" color="'+tokens.colors.ink+'" fill="currentColor" font-family="DM Sans,Arial,sans-serif" font-size="16" text-anchor="middle">\n'+
    '<title>Icon comparison at actual sizes</title>\n<rect width="100%" height="100%" fill="#fff"/>\n'+rows.join('\n')+'\n</svg>\n'
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [option,...names]=process.argv.slice(2)
  if(!option)writeFileSync(new URL('../drawings.svg',import.meta.url),plate())
  else if(option==='--compare')process.stdout.write(comparison(names))
  else throw Error('Use --compare followed by icon keys, or no arguments to rebuild the sheet')
}
