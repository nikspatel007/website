import {mkdirSync,writeFileSync} from 'node:fs'
import {marked} from 'marked'
import {icon} from './icons.mjs'
import {tokens} from './tokens.mjs'
import {filmNotes} from './film-guide.mjs'
import {placementExample} from './film-preview.mjs'
import {frameAt,shots,duration,clock} from '../../public/motion-study.js'

const notes=`## Three ways to use motion

**Place.** A red kite lifts. As the view widens, Chicago appears at the end of the string. “I want a quiet page. I still want the kite to catch a little breeze.”

**Process.** The string becomes the horizon in Lens. The finished mark gives way to an illustrative sketch. The crossed-out eye shows why the curve matters.

**Discovery.** A second AI saw a heart in Lumen’s first sketch and a strawberry in the sixth. The view moves up to the leaves. “It never mentioned the blue loop.”

[Read The blue loop](https://nik-patel.com/writing/2026-12-06-the-blue-loop/)`

// Render a complete opening shot even when scripting is unavailable. The animation
// updates attributes on these same layers and never swaps the image sources.
function film(){
  const frame=frameAt(0)
  const layer=name=>'data-layer="'+name+'" '+Object.entries(frame[name]).map(([k,v])=>k+'="'+v+'"').join(' ')
  const kite='<image href="/kite.webp" width="1536" height="1024"/>'
  const outline=icon('lens').match(/<path d="([^"]+)"/)[1]
  return `<svg class="film" viewBox="0 0 360 400" xmlns="http://www.w3.org/2000/svg"
      role="img" aria-label="A red kite over Chicago, the making of the Lens mark and the blue loop in Lumen’s strawberry. The three shots are described below.">
    <defs>
      <clipPath id="shore"><path d="M0 562H431V717L457 716V706L465 705V715L475 713V710H502V717H1536V1024H0Z"/></clipPath>
      <clipPath id="patang"><path d="M905 243H1123V465H1000L979 454 975 438 905 385Z"/></clipPath>
      <clipPath id="sketch"><rect ${layer('paper')} height="400"/></clipPath>
      <clipPath id="pixels"><rect width="1200" height="500"/></clipPath>
      <linearGradient id="shade" x2="0" y2="1">
        <stop offset="0" stop-color="#12141b" stop-opacity="0"/>
        <stop offset="1" stop-color="#12141b"/>
      </linearGradient>
    </defs>
    <rect width="360" height="400" fill="white"/>
    <g ${layer('skyline')}>
      <g clip-path="url(#shore)">${kite}</g>
      <g ${layer('patang')}><g clip-path="url(#patang)">${kite}</g></g>
    </g>
    <path ${layer('string')} fill="none" stroke="currentColor" stroke-linecap="round"/>
    <g class="caption" fill="currentColor">
      <text ${layer('quiet')} x="180" y="339">I want a quiet page.</text>
      <text ${layer('breeze')} x="180" y="310">I still want the kite to catch<tspan x="180" dy="29">a little breeze.</tspan></text>
    </g>
    <g transform="translate(74.4 86) scale(4.4)" stroke="currentColor" fill="none" stroke-width="1.19">
      <path ${layer('eye')} d="${outline}" pathLength="1" stroke-dasharray="1" stroke-linecap="round"/>
      <circle ${layer('ring')} cx="24" cy="23.25" r="10" pathLength="1" stroke-dasharray="1"/>
    </g>
    <circle ${layer('dot')} cx="180" cy="181.92" fill="${tokens.colors.interaction}"/>
    <image ${layer('plate')} href="/studies/lens.svg" y="74" width="360" height="236"/>
    <g clip-path="url(#sketch)">
      <rect width="360" height="400" fill="#fcfbf8"/>
      <image href="/studies/lens-draft.svg" y="74" width="360" height="236"/>
    </g>
    <text ${layer('note')} class="credit" x="180" y="352" fill="#515459">Illustrative sketch</text>
    <circle ${layer('pupil')} cx="180" cy="181.92" fill="#12141b"/>
    <g ${layer('pictures')}>
      <g clip-path="url(#pixels)">
        <image href="/lumen-strawberry.png" width="1200" height="674" style="image-rendering:pixelated"/>
      </g>
    </g>
    <g class="caption" fill="white">
      <g ${layer('heart')}>
        <text class="credit" x="180" y="299" fill="#bcc3ce">Lumen · Sketch 1</text>
        <text x="180" y="337">A second AI saw a heart.</text>
      </g>
      <g ${layer('fruit')}>
        <text class="credit" x="180" y="299" fill="#bcc3ce">Lumen · Sketch 6</text>
        <text x="180" y="337">Then a strawberry.</text>
      </g>
      <g ${layer('shade')}>
        <rect y="211" width="360" height="87" fill="url(#shade)"/>
        <rect y="297" width="360" height="103" fill="#12141b"/>
      </g>
      <g ${layer('ending')}>
        <text x="180" y="318">It never mentioned<tspan x="180" dy="30" fill="#56d9ed">the blue loop.</tspan></text>
      </g>
    </g>
  </svg>`
}

export function motionStudy(){
  const path='dist/design/motion/'
  mkdirSync(path,{recursive:true})
  const guide=filmNotes(),placement=placementExample(duration/1000)
  const intro='Illustration study · Under review'
  const rule='Contact opens instantly. The homepage keeps its quiet breeze. This short film explores where an illustration could carry part of a story.'
  writeFileSync(path+'index.md',[guide.md,placement.md,'## A closer look',intro,rule,notes,
    '[Contact page](/contact/) · [Design system](/design/)'].join('\n\n')+'\n')
  writeFileSync(path+'index.html',`<!doctype html><html lang="en"><head><meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
  <title>Short films · Nik Patel</title><link rel="alternate" type="text/markdown" href="index.md">
  <link rel="stylesheet" href="/design/tokens.css"><link rel="stylesheet" href="/style.css">
  <link rel="stylesheet" href="/motion-study.css"></head><body class="interior">
  <main class="reading motion-study"><header><a class="return" href="/">Nik Patel</a><a href="/design/">Design system</a></header>
  <article>${guide.html}${placement.html}
  <h2 id="study">A closer look</h2><p class="subtitle">${intro}</p>
  <figure>${film()}
    <div data-controls hidden>
      <div class="transport">
        <button type="button" data-play>${icon('play')}${icon('pause')}<span>Play</span></button>
        <input aria-label="Film position" type="range" min="0" max="${duration}" step="10" value="0">
        <time datetime="PT${duration/1000}S">0:00 / ${clock(duration)}</time>
      </div>
      <div class="shots" role="group" aria-label="Jump to a still frame">
        ${shots.map(s=>'<button type="button" data-jump="'+s.name+'">'+s.name+'</button>').join('')}
      </div>
    </div>
    <figcaption hidden data-reduced>Reduced motion is on. Choose a still or use the timeline.</figcaption>
    <noscript><p>The opening frame is shown. Read all three shots below.</p></noscript>
  </figure>
  <p>${rule}</p>${marked.parse(notes)}</article>
  <footer><a href="index.md">View Markdown</a><a href="/contact/">Contact page</a></footer></main>
  <script type="module" src="/motion-study.js"></script></body></html>\n`)
}
