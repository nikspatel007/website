// One text-free plate. Each row pairs trust with judgment.
const plate='/studies/lumen-metaphors.webp'
const side=627
const ideas=['Trust','Judgment']
const pairs=[
  {
    name:'The handoff',
    drawings:[
      {alt:'An open hand releases a brush into a hand made of pixels.',caption:'Give Lumen the brush.'},
      {alt:'A pen circles the blue loop above the strawberry leaves.',caption:'Mark what the second AI missed.'}
    ]
  },
  {
    name:'The blue loop',
    drawings:[
      {alt:'The pixel strawberry hangs from a pin by its blue loop.',caption:'Let the loop hold the weight.'},
      {alt:'Fingers lift the pixel strawberry by its loop from a basket of ordinary berries.',caption:'Pick the one with the loop.'}
    ]
  }
]

export function metaphorStudy(){
  const rows=pairs.map(({name,drawings},row)=>`<div class="metaphor-pair">
    <h4>${name}</h4>
    ${drawings.map(({alt,caption},col)=>`<figure>
      <svg viewBox="${col*side} ${row*side} ${side} ${side}" width="${side}" height="${side}" overflow="hidden" role="img" aria-label="${alt}">
        <image href="${plate}" width="${2*side}" height="${2*side}" aria-hidden="true"/>
      </svg>
      <figcaption><strong>${ideas[col]}</strong> ${caption}</figcaption>
    </figure>`).join('')}
  </div>`)
  const alt=pairs.flatMap(pair=>pair.drawings.map(d=>d.alt)).join(' ')
  const notes=pairs.map(({name,drawings})=>'#### '+name+'\n\n'+drawings.map(
    ({caption},col)=>'- **'+ideas[col]+'.** '+caption
  ).join('\n'))
  return {
    html:'<div class="metaphors" id="visual-metaphors">'+rows.join('')+'</div>',
    md:[`![${alt}](${plate})`,...notes].join('\n\n')
  }
}
