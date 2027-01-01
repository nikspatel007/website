import {marked} from 'marked'
import {cards,cut,frames,rate} from '../../films/src/cut.mjs'

// Public direction notes only. No media lookup, playback URLs or private source paths.
// Frame numbers refer to the edits. They are not shared interface timing tokens.
export const films=[
  {
    title:'Patang',rate,frames,
    question:'How do two places fit in a single frame?',
    line:cards[0].lines.join(' '),
    direction:'Follow the thread from the reel to the kite. Wait for Chicago to appear before naming Gujarat.',
    beats:[
      [cut.reel,'Reel','Start close enough to see the grain of the wood. A pluck quickens the reel.'],
      [cut.joint,'Knot','Follow the red thread across the cut to the knot in the bamboo.'],
      [cut.sail,'Paper','Light comes through the paper. Let the viewer recognize a sail by its curve.'],
      [cut.flight,'Flight','Open the view to Lake Michigan. Hold the skyline and let the words arrive.']
    ]
  },
  {
    title:'The Next Beat',rate:24,frames:504,
    question:'What does a teacher see after the turn?',
    line:'When I’m teaching a turn, I watch what happens on the next beat.',
    direction:'Let the viewer watch a turn before finishing the sentence. Stay for the landing and the next beat.',
    beats:[
      [0,'Mirror','Start with a small mirror in the embroidery. Use its reflection to enter the room.'],
      [72,'Room','Establish the class at ordinary speed. Give the viewer the first half of the sentence.'],
      [162,'Hands','Slow the real frames. Trace the hands briefly so the path becomes visible.'],
      [252,'Landing','Let the marks disappear. Watch the faster turns, then stay with the teacher and the class.'],
      [412,'Return','Pull back through the mirror. Give the portrait and credit a quiet hold.']
    ]
  },
  {
    title:'The First Tug',rate:24,frames:312,
    question:'Where does the flyer feel the pull?',
    direction:'Establish the action without words. Cut briefly to the grip, then go wide again to show what the pull does. The wide view works alone as a still.',
    source:'[Original painting](https://lumen.codeticks.com/p/2027-01-01T02-00-00-033Z) by Lumen, an AI artist, made by CodeTicks.',
    beats:[
      [0,'Wide','Show the illustrated flyer, the line and the kite together. Watch the slack disappear.'],
      [86,'Grip','Keep the red dot where the fingers pinch the line. Hold just long enough to see the pull begin.'],
      [118,'Wide','Return during the pull. The flyer leans back, his feet stay planted and the kite climbs.'],
      [216,'Painting','Hold on the original painting, its title and credit. The entire cut is silent.']
    ]
  }
]

export const briefs=[
  ['Write the story','Who is listening? Start with one thing I noticed in the material. Show what I did or saw next. Keep my words where they work. Give others their credit. Leave an unknown result open. End on a detail the reader can see.'],
  ['Direct the film','What changes if we keep watching? Plan the shots around that moment. Give each shot a source, duration, action, sound or silence, and a reason to cut. Keep one thing in focus. Make the story clear on a muted phone.']
]

export function second(frame,rate){
  return Number((frame/rate).toFixed(2))+' s'
}

export function filmNotes(){
  const opening='Start with something Nik notices. Give the viewer time to discover it too.'
  const heading='Short films'
  const status='Approved direction'
  const guide=films.map(({title,rate,frames,line,question,direction,beats,source})=>{
    const length=second(frames,rate)
    // A silent study gets an editorial question, never a fabricated quote.
    const lead=line?'“'+line+'”':question
    const steps=beats.map(([frame,label,action])=>[second(frame,rate),label,action])
    // Segment widths reflect the real time each moment occupies in the cut.
    const rail=beats.map(([frame],i)=>{
      const count=(beats[i+1]?.[0]??frames)-frame
      return '<i style="flex:'+count+'"></i>'
    }).join('')
    const rows=steps.map(([start,label,action])=>
      '<li><span>'+start+'</span><div><strong>'+label+'</strong> '+action+'</div></li>').join('')
    return {
      html:`<section class="cut">
        <h2>${title} <small>${length}</small></h2>
        <p>${lead}</p>
        <p>${direction}</p>
        <details><summary>Read the cut<span aria-hidden="true" class="rail">${rail}</span><span class="cut-name"> for ${title}</span></summary>
        <ol>${rows}</ol>${source?marked.parse(source):''}</details></section>`,
      md:['## '+title+' · '+length,lead,direction,
        steps.map(([start,label,action])=>'- '+start+' · **'+label+'** '+action).join('\n'),
        source].filter(Boolean).join('\n\n')
    }
  })
  const next=briefs.map(([label,copy])=>'### '+label+'\n\n'+copy).join('\n\n')
  return {
    html:`<h1>${heading}</h1><p class="subtitle">${status}</p><p>${opening}</p>
      ${guide.map(g=>g.html).join('')}
      <details class="new-film"><summary>Start another story</summary>${marked.parse(next)}</details>`,
    md:['# '+heading,status,opening,...guide.map(g=>g.md),'## Start another story',next].join('\n\n')
  }
}
