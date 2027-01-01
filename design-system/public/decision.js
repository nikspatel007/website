// The same clock drives the interactive study and frame-by-frame exports.
const clamp=n=>Math.min(1,Math.max(0,n))
const ease=n=>n*n*(3-2*n)
export function decisionFrame(root,ms){
  for(const group of root.querySelectorAll('[data-trace]')){
    const [start,end]=group.dataset.trace.split(' ').map(Number)
    const [,line,bead]=group.children
    const t=clamp((ms-start)/(end-start))
    const point=line.getPointAtLength(line.getTotalLength()*t)
    line.setAttribute('stroke-dashoffset',1-t)
    line.setAttribute('opacity',1-ease(clamp((ms-end)/500)))
    bead.setAttribute('cx',point.x)
    bead.setAttribute('cy',point.y)
    bead.setAttribute('opacity',ms>=start && ms<end?1:0)
  }
  const nib=root.querySelector('[data-pen]')
  if(!nib)return
  // The tip approaches the paper, hesitates, then pulls away. It cannot sign.
  const reach=ease(clamp(ms/1650)),lift=ease(clamp((ms-2240)/920))
  const x=148+12*reach,y=251+50*reach-15*lift,radius=6+4*reach
  nib.setAttribute('transform','translate('+x+' '+y+') rotate('+(60-2*reach)+')')
  const dot=root.querySelector('[data-ink]')
  dot.setAttribute('cx',x)
  dot.setAttribute('cy',y+radius)
  dot.setAttribute('r',radius)
  root.querySelector('[data-shadow]').setAttribute('opacity',.35+.65*reach)
}

export function enableDecisions(host){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let playing
  for(const item of host.querySelectorAll('[data-example]')){
    const button=item.querySelector('button'),art=item.querySelector('figure svg')
    const duration=Number(item.dataset.duration)
    const poster=art.cloneNode(true)
    let elapsed=0,frame=0,start=0
    function pause(){
      cancelAnimationFrame(frame)
      if(playing===pause)playing=null
      button.removeAttribute('data-playing')
      button.querySelector('span').textContent=elapsed>=duration?'Replay':elapsed?'Resume':'Play'
    }
    function tick(now){
      elapsed=Math.min(duration,now-start)
      decisionFrame(art,elapsed)
      if(elapsed>=duration)pause()
      else frame=requestAnimationFrame(tick)
    }
    button.onclick=()=>{
      if(playing===pause)return pause()
      playing?.()
      playing=pause
      if(elapsed>=duration)elapsed=0
      start=performance.now()-elapsed
      button.setAttribute('data-playing','')
      button.querySelector('span').textContent='Pause'
      tick(performance.now())
    }
    function reset(){
      elapsed=0
      pause()
      art.replaceChildren(...poster.cloneNode(true).childNodes)
      button.hidden=reduced.matches
    }
    button.hidden=reduced.matches
    reduced.addEventListener('change',reset)
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)playing?.()})
  document.addEventListener('keydown',event=>{if(event.key==='Escape')playing?.()})
}
