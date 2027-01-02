import {study} from './study.mjs'

export const plate='/lumen-strawberry.png'
// The two 16 × 16 grids in the published plate use 30 source pixels per cell.
// Keep the original pixels and make the printed descriptions selectable.
export const sketches=[
  {number:1,x:35,alt:'A red heart shape.',quote:'A red pixel heart'},
  {number:6,x:655,alt:'A strawberry with a blue loop above its leaves.',quote:'A red strawberry with green leaves, slightly shifting.'}
]

// Markdown keeps the original plate. The viewer puts the same words under
// the drawings so a slider never cuts through the reviewer’s description.
export function strawberryStudy({href}){
  if(href!==plate)return
  const [first,last]=sketches
  const frame=(which,sketch)=>'<div class="strawberry '+which+'"><img src="'+plate+
    '" alt="Sketch '+sketch.number+'. '+sketch.alt+'"></div>'
  return '<div id="sketches">'+study(frame('last',last),frame('first',first),{
    name:'Lumen’s strawberry sketches',
    labels:[last,first].map(sketch=>'Sketch '+sketch.number),
    captions:[last,first].map(sketch=>'“'+sketch.quote+'”')
  })+'</div>'
}
