import {breeze,breezeMs} from './kite-motion.js'

// Editorial timing for this short only. The reader can inspect any frame.
// The two Lumen pictures are windows on the original, published diptych.
export const duration=19000
export const shots=[
  {name:'Kite',start:0,still:3730},
  {name:'Lens',start:4700,still:6880},
  {name:'Lumen',start:10500,still:14300}
]
const mix=(a,b,f)=>a+(b-a)*f
const smooth=f=>f*f*(3-2*f)
const bound=f=>Math.max(0,Math.min(1,f))

export function frameAt(time){
  const cue=(a,b)=>smooth(bound((time-a)/(b-a)))
  const hold=(a,b,c,d)=>cue(a,b)*(1-cue(c,d))
  // Pull back along the tether. The wind acts on the kite, never the city.
  const wind=breeze(time/breezeMs)
  const pull=cue(650,3310),size=mix(.90,.268,pull)
  const x=mix(213,278,pull)-1016*size,y=mix(133,127,pull)-367*size
  const sky='translate('+x+' '+y+') scale('+size+')'
  // Match the end points and both handles to the horizon in the Lens plate.
  const cord=[451,716,640,598,897+wind.x*.6,539+wind.y*.55+wind.bow,998+wind.x,437+wind.y]
  const horizon=[92,240,136,204.8,197.6,226.8,268,165.2]
  const align=cue(4410,5650)
  const line=cord.map((p,i)=>mix((i%2?y:x)+p*size,horizon[i],align))
  const plate=cue(5920,6530)
  const turn=hold(7120,8260,9300,10050)
  const aperture=cue(9930,11000)
  const pan=cue(12500,13700),detail=cue(15150,17300)
  // Keep the original square pixels. First frame is centred at 275,265,
  // sixth at 895,265. The loop itself is slightly off the berry's axis.
  const zoom=.434+.012*cue(10700,14800)+.77*detail
  const cx=mix(275,895,pan)+60*detail,cy=mix(265,115,detail)
  return {
    skyline:{transform:sky,opacity:1-cue(3970,4670)},
    patang:{transform:'translate('+wind.x+' '+wind.y+') rotate('+wind.roll+' 998 437)'},
    string:{d:'M'+line.slice(0,2).join(' ')+'C'+line.slice(2).join(' '),
      'stroke-width':mix(.85,5.104,align),opacity:1-plate},
    quiet:{opacity:1-cue(1450,1870)},
    breeze:{opacity:hold(2520,2920,4270,4780)},
    eye:{'stroke-dashoffset':1-cue(5110,5950),opacity:hold(5080,5250,6300,6580)},
    ring:{'stroke-dashoffset':1-cue(5420,6060),opacity:hold(5390,5600,6300,6580)},
    dot:{r:14.74*cue(5610,5990),opacity:1-plate},
    plate:{opacity:plate},
    paper:{width:360*turn},
    note:{opacity:hold(7660,8170,9270,9600)},
    pupil:{r:14.74+280*aperture,opacity:cue(9830,10050)},
    pictures:{transform:'translate(180 148) scale('+zoom+') translate('+(-cx)+' '+(-cy)+')',
      opacity:cue(10700,11300)},
    heart:{opacity:hold(10850,11480,12540,13070)},
    fruit:{opacity:hold(13150,13770,15190,15700)},
    shade:{opacity:cue(15400,16000)},
    ending:{opacity:cue(16050,16780)}
  }
}

export const clock=ms=>'0:'+String(Math.floor(ms/1000)).padStart(2,'0')
export function draw(layers,ms){
  for(const [name,values] of Object.entries(frameAt(ms))){
    for(const [key,value] of Object.entries(values))layers[name].setAttribute(key,value)
  }
}

// This controller only owns the inline illustration. It never locks the scroll,
// opens a modal, changes focus on playback or restarts when a tab comes back.
export function preview(root,win=window){
  const doc=root.ownerDocument, reduced=win.matchMedia('(prefers-reduced-motion: reduce)')
  const controls=root.querySelector('[data-controls]'),play=controls.querySelector('[data-play]')
  const label=play.querySelector('span'),bar=controls.querySelector('input')
  const time=controls.querySelector('time'),note=root.querySelector('[data-reduced]')
  const jumps=Array.from(controls.querySelectorAll('[data-jump]'))
  const layers=Object.fromEntries(Array.from(root.querySelectorAll('[data-layer]'),node=>[node.dataset.layer,node]))
  let frame=null,position=0
  function status(){
    const text=frame!==null?'Pause':position===duration?'Replay':position>0?'Resume':'Play'
    if(label.textContent===text&&play.dataset.running!==undefined)return
    play.dataset.running=String(frame!==null)
    label.textContent=text
  }
  function show(ms){
    position=Math.max(0,Math.min(duration,Math.round(ms)))
    draw(layers,position)
    bar.value=position
    const shot=shots.findLast(s=>s.start<=position)
    const elapsed=clock(position)
    const display=elapsed+' / '+clock(duration)
    if(time.textContent!==display)time.textContent=display
    bar.setAttribute('aria-valuetext',shot.name+', '+elapsed+' of '+clock(duration))
    for(const button of jumps){
      const current=String(button.dataset.jump===shot.name)
      if(button.getAttribute('aria-current')!==current)button.setAttribute('aria-current',current)
    }
    status()
  }
  function stop(){
    if(frame!==null)win.cancelAnimationFrame(frame)
    frame=null
    status()
  }
  function toggle(){
    if(frame!==null){stop();return}
    if(reduced.matches||doc.hidden)return
    // Dissolve the dark end frame into the opening on replay.
    const closing=position===duration?frameAt(duration):null
    const origin=closing?0:position
    let start
    function tick(now){
      start??=now
      const elapsed=now-start
      if(closing&&elapsed<540){
        show(0)
        const opacity=1-smooth(elapsed/540)
        for(const key of ['pupil','pictures','shade','ending']){
          const attrs=closing[key]
          for(const [name,value] of Object.entries(attrs))layers[key].setAttribute(name,name==='opacity'?opacity:value)
        }
      }else show(origin+elapsed-(closing?540:0))
      if(position===duration)stop()
      else frame=win.requestAnimationFrame(tick)
    }
    frame=win.requestAnimationFrame(tick)
    status()
  }
  function preference(){
    stop()
    play.hidden=reduced.matches
    note.hidden=!reduced.matches
    controls.hidden=false
  }
  play.addEventListener('click',toggle)
  bar.addEventListener('pointerdown',stop)
  bar.addEventListener('input',()=>{stop();show(Number(bar.value))})
  jumps.forEach((button,i)=>button.addEventListener('click',()=>{stop();show(shots[i].still)}))
  doc.addEventListener('visibilitychange',()=>{if(doc.hidden)stop()})
  doc.addEventListener('keydown',event=>{if(event.key==='Escape')stop()})
  reduced.addEventListener('change',preference)
  show(0)
  preference()
}

if(typeof document!=='undefined'){
  const root=document.querySelector('.motion-study')
  if(root){
    preview(root)
    const player=root.querySelector('[data-play]')
    const slider=root.querySelector('.transport input')
    const placement=root.querySelector('#placement')
    function openPlacement(){
      if(location.hash==='#placement')placement.open=true
    }
    openPlacement()
    window.addEventListener('hashchange',openPlacement)
    let origin
    for(const link of placement.querySelectorAll('a[href="#study"]')){
      link.addEventListener('click',event=>{
        if(event.button!==0||event.ctrlKey||event.altKey||event.metaKey||event.shiftKey)return
        event.preventDefault()
        origin=link
        root.querySelector('#study').scrollIntoView({block:'start'})
        const control=player.hidden?slider:player
        control.focus({preventScroll:true})
        if(!player.hidden&&player.dataset.running!=='true')player.click()
      })
    }
    root.querySelector('[data-controls]').addEventListener('keydown',event=>{
      if(event.key==='Escape'&&origin){
        origin.focus()
        origin=null
      }
    })
  }
}
