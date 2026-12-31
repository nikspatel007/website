// The gap is measured from the start of one breeze to the start of the next.
export const breezeMs = 4600
const minIntervalMs = 20_000
const maxIntervalMs = 40_000
const anchor = { x: 724.5, y: 552 }
const bridle = { x: 998, y: 437 }

export function breeze(fraction, strength = 1) {
  const t = Math.min(1, Math.max(0, fraction))
  if (t === 0 || t === 1 || !Number.isFinite(t)) return {x:0, y:0, roll:0, bow:0}
  // Slow acceleration and a damped return. Roll leads the tether slightly.
  const q = Math.PI * t
  const envelope = strength * Math.sin(q) ** 2
  const wave = envelope * Math.sin(2.26*q - 0.24)
  const angle = -.078 * wave
  const roll = -4.6 * envelope * Math.sin(2.26*q + .22)
  const dx = bridle.x-anchor.x, dy = bridle.y-anchor.y
  // Keep the bridle a constant distance from the tip of the signature.
  const x = dx * (Math.cos(angle)-1) - dy * Math.sin(angle)
  const y = dx * Math.sin(angle) + dy * (Math.cos(angle)-1)
  return {x,y,roll,bow:6*envelope*Math.sin(2.26*q-.65)}
}

export function thread({x, y, bow}) {
  return 'M'+anchor.x+' '+anchor.y+' C757 530 '+(891+x*.6)+' '+(545+y*.55+bow)+' '+(bridle.x+x)+' '+(bridle.y+y)
}

export function animateKite(host, win=window, random=Math.random) {
  const craft=host.querySelector('[data-kite]')
  const string=host.querySelector('[data-thread]')
  const control=host.querySelector('.breeze-control')
  const still=win.matchMedia('(prefers-reduced-motion: reduce)')
  const doc=host.ownerDocument
  let raf=null, start=null, timer=null
  let paused=false, ready=false, strength=1
  const allowed=()=>ready&&!paused&&!still.matches&&!doc.hidden
  function draw(t){
    const state=breeze(t,strength)
    if(t===0||t===1) craft.removeAttribute('transform')
    else craft.setAttribute('transform','translate('+state.x+' '+state.y+') rotate('+state.roll+' '+bridle.x+' '+bridle.y+')')
    string.setAttribute('d',thread(state))
  }
  function rest(){
    if(timer!==null) win.clearTimeout(timer)
    timer=null
    if(raf!==null) win.cancelAnimationFrame(raf)
    raf=null
    start=null
    draw(0)
    control.setAttribute('aria-label',paused?'Resume kite breezes':'Replay kite breeze')
  }
  function schedule(elapsed=0){
    if(!allowed()||timer!==null||raf!==null)return
    const interval=minIntervalMs+Math.round(random()*(maxIntervalMs-minIntervalMs))
    timer=win.setTimeout(()=>{
      timer=null
      play(.8+.2*random())
    },interval-elapsed)
  }
  function tick(now){
    if(!allowed()){rest();return}
    if(start===null) start=now
    const t=(now-start)/breezeMs
    if(t>=1){
      rest()
      schedule(breezeMs)
      return
    }
    draw(t)
    raf=win.requestAnimationFrame(tick)
  }
  function play(amount=1){
    if(!allowed()||raf!==null)return
    if(timer!==null) win.clearTimeout(timer)
    timer=null
    strength=amount
    control.setAttribute('aria-label','Pause kite breezes')
    raf=win.requestAnimationFrame(tick)
  }
  function sync(){
    control.hidden=still.matches
    if(!allowed())rest()
    else schedule()
  }
  function loaded(){
    ready=true
    play()
  }
  control.hidden=still.matches
  still.addEventListener('change',sync)
  doc.addEventListener('visibilitychange',sync)
  win.addEventListener('pagehide',rest)
  win.addEventListener('pageshow',sync)
  control.addEventListener('click',()=>{
    paused=raf!==null
    if(paused)rest()
    else play()
  })
  // Greet the visitor once. Background tabs never queue missed breezes.
  if(doc.readyState==='complete')loaded()
  else win.addEventListener('load',loaded,{once:true})
}

export function enableStory(roots){
  const summary=roots.querySelector('summary')
  const back=roots.querySelector('.close-roots')
  function close(){
    roots.open=false
    summary.focus({preventScroll:true})
  }
  back.hidden=false
  back.addEventListener('click',close)
  roots.ownerDocument.addEventListener('keydown',event=>{
    if(roots.open&&event.key==='Escape'&&!event.defaultPrevented)close()
  })
}

if(typeof document!=='undefined'){
  const art=document.querySelector('[data-breeze]')
  if(art){
    enableStory(art.querySelector('.roots'))
    animateKite(art)
  }
}
