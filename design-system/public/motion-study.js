// Both animated examples use one clock. The instant reference never flashes off.
export const previewTime=40, fadeTime=140, endTime=220
export function frameAt(ms){
  const progress=duration=>Math.max(0,Math.min(1,ms/duration))
  const easeOut=t=>1-(1-t)**2
  return {fade:easeOut(progress(fadeTime)),slide:120*(1-easeOut(progress(endTime)))}
}

export function preview(root,win=window){
  const player=root.querySelector('.player'),stage=root.querySelector('section')
  const clock=root.querySelector('.clock'),bar=player.querySelector('input')
  const explanation=root.querySelector('.explanation'),speeds=root.querySelector('.speeds')
  const reduced=win.matchMedia('(prefers-reduced-motion: reduce)')
  let frame=null
  function show(ms){
    const {fade,slide}=frameAt(ms)
    stage.style.setProperty('--fade',fade)
    stage.style.setProperty('--slide',slide+'%')
    bar.value=Math.round(ms)
    bar.setAttribute('aria-valuetext',bar.value+(Number(bar.value)===1?' millisecond':' milliseconds'))
    clock.textContent=bar.value+' ms'
  }
  function stop(){
    if(frame!==null)win.cancelAnimationFrame(frame)
    frame=null
  }
  function play(rate){
    if(reduced.matches)return
    stop()
    const origin=Number(bar.value)
    // Ease back to the start, then hold briefly. No full-screen reset or loop.
    const reset=origin>0?260:0
    let start
    function tick(now){
      start??=now
      const elapsed=now-start
      const ms=elapsed<reset?origin*(1-elapsed/reset):
        Math.min(endTime,Math.max(0,elapsed-reset-180)/rate)
      show(ms)
      frame=ms<endTime?win.requestAnimationFrame(tick):null
    }
    frame=win.requestAnimationFrame(tick)
  }
  function preference(){
    stop()
    speeds.hidden=reduced.matches
    explanation.hidden=!reduced.matches
    if(reduced.matches)explanation.textContent='Reduced motion is on. Use the timeline to inspect a still frame.'
    show(previewTime)
    player.hidden=false
  }
  bar.addEventListener('input',()=>{stop();show(Number(bar.value))})
  bar.addEventListener('pointerdown',stop)
  for(const control of speeds.querySelectorAll('button')){
    control.addEventListener('click',()=>play(Number(control.dataset.rate)))
  }
  root.ownerDocument.addEventListener('visibilitychange',()=>{if(root.ownerDocument.hidden)stop()})
  root.ownerDocument.addEventListener('keydown',event=>{if(event.key==='Escape')stop()})
  reduced.addEventListener('change',preference)
  preference()
}
if(typeof document!=='undefined')preview(document.querySelector('.motion-study'))
