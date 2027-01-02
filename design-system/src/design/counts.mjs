import {tokens} from './tokens.mjs'

const {ink,interaction:red,paper,muted}=tokens.colors
const stroke=(d,color,width)=>'<path d="'+d+'" stroke="'+color+'" stroke-width="'+width+'"/>'
const dot=(x,y)=>'<circle cx="'+x+'" cy="'+y+'" r="4" fill="'+red+'"/>'

// Keep the ten sheets in the same positions in both readings of “What counts”.
function sheet(i){
  const kept=i>=8
  const color=kept?ink:'#898d90'
  const edge=stroke('M-11-16H3L11-8V16H-11ZM3-16V-8H11',color,kept?1.84:1.27)
  const lines=stroke('M-5-2H5M-5 3H5M-5 8H'+[0,3,-1,1,0,2,0,-1,2,0][i],color,kept?1.35:1.05)
  return '<g data-sheet="'+(i+1)+'" transform="translate('+(40+43*i+(kept?12:0))+' 0)">'+edge+lines+'</g>'
}
const sheets=Array.from({length:10},(_,i)=>sheet(i)).join('')
function bracket(left,right,color,width){
  const center=(left+right)/2
  return stroke('M'+left+' 26v3q0 4 4 4H'+(center-8)+'q8 0 8 7q0-7 8-7H'+(right-4)+'q4 0 4-4v-3',color,width)
}

// Two edges give the loop a taper. Its overlap clears both page corners.
const pen='<path fill="'+red+'" d="M397 31C367 27 359 5 374-13C389-31 422-38 446-30'+
  'C465-23 472-4 460 12C446 32 410 39 383 31C366 26 360 12 366-3C372-20 393-30 415-34'+
  'Q425-36 435-34Q417-34 403-28C384-22 373-15 368-3C362 10 369 24 384 29'+
  'C409 37 445 29 458 11C469-5 462-21 445-28C421-36 391-29 375-12C360 5 369 26 397 31Z"/>'+dot(435,-34)
const group=bracket(384,451,red,1.9)+dot(417.5,40)

function sample(key,description,mark){
  const alt='Ten outputs, eight discarded and two kept. '+description
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="10 -48 464 133" width="464" height="133" '+
    'role="img" aria-label="'+alt+'" fill="none" stroke-linecap="round" stroke-linejoin="round">'+
    '<rect x="10" y="-48" width="464" height="133" fill="'+paper+'"/>'+
    sheets+bracket(29,352,'#878b8e',1.25)+mark+
    '<g font-family="DM, sans-serif" text-anchor="middle" font-size="20">'+
    '<text x="190.5" y="70" fill="'+muted+'">8 discarded</text>'+
    '<text x="417.5" y="70" fill="'+ink+'">2 kept</text></g></svg>'
  return {key,svg,alt,href:'/studies/count-'+key+'.svg'}
}
export const counts=[
  sample('bracket','A bracket groups the two kept sheets.',group),
  sample('pen','A pen stroke circles the two sheets Nik would keep.',pen)
]
