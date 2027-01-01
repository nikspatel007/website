import {mkdirSync, readFileSync, writeFileSync} from 'node:fs'
import {icon} from './icons.mjs'
import {tokens} from './tokens.mjs'
import {htmlText} from '../writing.mjs'

const {ink,muted,interaction:red,paper}=tokens.colors
const subject='When should an agent call me?'
const work='https://nik-patel.com/work/'

// Preserve the original drawings, including their dots, at their native aspect ratio.
function mark(name,x,y,size){
  return icon(name).replace(/class="icon [^"]+" /,'').replace(/width="\d+" height="\d+"/,'x="'+x+'" y="'+y+'" width="'+size+'" height="'+size+'"')
}
const line=(d,w=2,color=ink)=>'<path d="'+d+'" stroke="'+color+'" stroke-width="'+w+'"/>'
const solid=(d,color=ink)=>'<path d="'+d+'" fill="'+color+'"/>'
const svg=(label,art)=>'<svg viewBox="0 0 640 368" role="img" aria-label="'+htmlText(label)+'" xmlns="http://www.w3.org/2000/svg" fill="none" color="'+ink+'" stroke-linecap="round" stroke-linejoin="round">'+art+'</svg>'

// Each timed trace follows the actual ink line. The solid line remains visible at rest.
function trace(d,start,finish){
  const [,x,y]=d.match(/^M(\d+) (\d+)/)
  return '<g data-trace="'+start+' '+finish+'">'+line(d,2.3)+
    '<path d="'+d+'" stroke="'+red+'" stroke-width="3" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/>'+
    '<circle cx="'+x+'" cy="'+y+'" r="7" fill="'+red+'" opacity="0"/></g>'
}
const label=(y,caption,answer)=>
  '<text x="368" y="'+y+'" font-family="DM, sans-serif" font-size="26" fill="'+muted+'">'+caption+'</text>'+
  '<text x="366" y="'+(y+50)+'" font-family="Newsreader, Georgia, serif" font-size="46" font-weight="455" letter-spacing="-1.7" fill="'+ink+'">'+answer+'</text>'

function diagram(){
  return svg('An agent can run independent tasks in parallel. Making a promise on Nik’s behalf requires a call.',
    mark('agents',4,139,90)+
    '<text x="49" y="258" font-family="DM, sans-serif" text-anchor="middle" font-size="26" fill="'+muted+'">Agent</text>'+
    trace('M101 184H140',0,400)+
    trace('M140 184C189 184 173 88 235 88',400,1340)+
    trace('M235 88C269 88 258 56 292 56',1340,1920)+
    trace('M235 88C269 88 258 120 292 120',1340,1920)+
    '<circle cx="235" cy="88" r="4.5" fill="'+ink+'"/>'+
    mark('check',300,33,46)+mark('check',300,97,46)+
    trace('M140 184C200 184 163 278 270 278',2420,3800)+
    '<circle cx="140" cy="184" r="5.5" fill="'+paper+'" stroke="'+ink+'" stroke-width="2.4"/>'+
    mark('conversation',277,242,72)+label(73,'Independent tasks','Do both.')+label(262,'A promise','Call me first.'))
}

// One pen, all coordinates relative to the tip. The gap below it carries the idea.
function fountainPen(){
  const hatch=Array.from({length:12},(_,i)=>{
    const y=-87+i*4,x=36-i*1.75
    return line('M'+x+' '+y+'l-8 -6',1.15)
  }).join('')
  const handle=solid('M-32-215C-31-278-33-395-23-424Q-18-444 0-451Q21-445 26-419C33-390 33-267 32-215Z')+
    solid('M-22-232Q-23-379-15-414Q-12-425-7-430Q-16-391-15-236Z',paper)+
    line('M-7-298Q-8-383-4-398M23-303Q24-338 21-376',1.4,paper)+
    line('M-29-352Q0-363 30-352M-29-360Q0-371 30-360',2.6,paper)+
    line('M-16-430Q3-440 18-431',1.4,paper)+
    solid('M-30-220Q-27-164-39-123Q-1-134 38-123Q26-169 30-220Z')+
    solid('M-21-210Q-19-171-27-135L-19-138Q-14-172-16-211Z',paper)+
    line('M-33-216Q0-227 33-216M-33-209Q0-220 33-209M-37-131Q-5-142 37-131',2,paper)+
    line('M-32-223Q0-234 32-223M-33-218Q0-229 33-218',2.7)
  const nib=line('M0 0C-12-31-23-57-41-89Q-31-102-30-125Q0-134 30-125Q32-105 41-89C24-56 10-30 0 0Z',3)+
    line('M-9-38Q-22-78-33-89Q-25-103-24-119Q1-126 24-119Q24-104 33-89L20-62',1.45)+
    line('M-16-92Q0-110 16-92Q0-75-16-92ZM-10-92H10M0-85V-99',1.65)+
    hatch+line('M0-52V0',2.2)+'<circle cx="0" cy="-59" r="6.5" stroke="'+ink+'" stroke-width="2.8"/>'+
    solid('M-6-16L0 3L6-16L0-11Z')
  return '<g data-pen transform="translate(160 286) rotate(58)">'+nib+handle+'</g>'
}
function illustration(){
  const shadow=Array.from({length:14},(_,i)=>line('M'+(197+i*19)+' '+(297-i*.4)+'l'+(11+Math.sin(i/4)*7).toFixed(2)+' -2',1.35,'#bec0c1')).join('')
  return svg('A fountain pen holds a bead of red ink above an unsigned line. The pen stops before it signs.',
    '<g data-shadow>'+shadow+'</g>'+
    line('M73 308L90 326M92 306L71 327',2.8)+
    line('M110 326Q338 324 576 326',2.25)+
    fountainPen()+'<circle data-ink cx="160" cy="296" r="10" fill="'+red+'"/>')
}

export function decisionStudy(source){
  const quotes=[
    'If both can move forward independently, why ask me to prioritize them? Do the work.',
    'I do want a call before an agent makes a promise on my behalf.'
  ]
  if(quotes.some(q=>!source.includes(q)))throw Error('Verify the selected quotations against Work')
  const examples=[
    {key:'diagram',label:'A · Diagram',art:diagram(),quote:quotes[0],duration:4300},
    {key:'illustration',label:'B · Illustration',art:illustration(),quote:quotes[1],duration:3400}
  ]
  const html=examples.map(({key,label,art,quote,duration})=>
    '<section class="example" data-example="'+key+'" data-duration="'+duration+'" aria-labelledby="label-'+key+'">'+
    '<header><h2 id="label-'+key+'">'+label+'</h2><button type="button" hidden>'+icon('play')+icon('pause')+'<span>Play</span></button></header>'+
    '<figure>'+art+'<blockquote cite="'+work+'">“'+htmlText(quote)+'”</blockquote></figure></section>').join('')
  const md='# '+subject+'\n\n'+examples.map(e=>'## '+e.label+'\n\n'+e.art.match(/aria-label="([^"]+)"/)[1]+'\n\n> '+e.quote).join('\n\n')+'\n\n[Nik Patel · Work]('+work+')\n'
  return {subject,html,md,examples}
}

export function writeDecisionStudy(){
  const dir='dist/design/decisions/'
  const {subject,html,md}=decisionStudy(readFileSync('../content/work.md','utf8'))
  mkdirSync(dir,{recursive:true})
  writeFileSync(dir+'index.md',md)
  writeFileSync(dir+'index.html','<!doctype html><html lang="en"><head><meta charset="utf-8">'+
    '<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">'+
    '<title>'+subject+' · Nik Patel</title><link rel="stylesheet" href="/design/tokens.css"><link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/decision.css"></head>'+
    '<body><main class="decisions"><h1>'+subject.replace('an agent','an&nbsp;agent')+'</h1><div class="examples">'+html+'</div>'+
    '<footer><a href="'+work+'">Nik Patel · Work</a><a href="index.md">Markdown</a></footer></main>'+
    '<script type="module">import {enableDecisions} from "/decision.js";enableDecisions(document)</script></body></html>\n')
}
