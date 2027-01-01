import {readFileSync,writeFileSync} from 'node:fs'

// The source sheet is lettered A, B, C. Teach the three uses in B, A, C order.
const plate='/studies/time-and-change.webp'
const cases=[
  {
    name:'Iteration',y:500,height:510,
    use:'Compare two versions of the same work to show what improved.',
    alt:'An open sketchbook pairs a red pixel heart with a strawberry of the same shape.',
    note:'In Lumen’s first sketch, a second AI saw a heart. In the sixth, it saw a strawberry.'
  },
  {
    name:'Learning',y:0,height:486,
    use:'Show the learner applying a lesson to a new problem without a prompt.',
    alt:'A human hand circles the blue loop. A pixel hand uses the same pen to circle one lit window in a skyline.',
    note:'Imagined scene. Lumen decides what deserves a second look in a different painting.'
  },
  {
    name:'Compounding',y:1024,height:512,
    use:'Show how one result can produce more results of its own.',
    alt:'A Garba student in a red scarf follows a turn, then leads two new dancers through it.',
    note:'Imagined scene. Follow the red scarf. The student is now the teacher.'
  }
]
const pathFor=example=>'/studies/'+example.name.toLowerCase()+'.svg'
function view({y,height,alt},source){
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 ${y} 1024 ${height}" width="1024" height="${height}" overflow="hidden" role="img" aria-label="${alt}">
    <image href="${source}" width="1024" height="1536" aria-hidden="true"/>
  </svg>`
}

// HTML shares one image. Each Markdown illustration can also be opened on its own.
export function writeChangeViews(){
  const art=readFileSync('public'+plate)
  writeFileSync('dist'+plate,art)
  const source='data:image/webp;base64,'+art.toString('base64')
  for(const example of cases)writeFileSync('dist'+pathFor(example),view(example,source)+'\n')
}

export function changeStudy(){
  const figures=cases.map(example=>`<figure>
    <figcaption><h4>${example.name}</h4>${example.use}</figcaption>
    ${view(example,plate)}
    <p>${example.note}</p>
  </figure>`)
  const notes=cases.map(example=>[
    '#### '+example.name,example.use,`![${example.alt}](${pathFor(example)})`,example.note
  ].join('\n\n'))
  return {html:'<div id="time-and-change">'+figures.join('')+'</div>',md:notes.join('\n\n')}
}
