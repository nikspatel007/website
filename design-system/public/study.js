// Compare is always available. Only a wide screen with a precise pointer
// gets a draggable boundary. A touch reader sees both complete images.
function enableStudy(figure){
  const views=figure.querySelector('.views')
  const buttons=views.querySelectorAll('button')
  const polished=figure.querySelector('.finish')
  const raw=figure.querySelector('.draft')
  const range=figure.querySelector('input')
  const fine=matchMedia('(min-width: 48rem) and (hover: hover) and (pointer: fine)')
  const first=buttons[0].textContent
  const second=buttons[1].textContent
  const rawImage=raw.querySelector('img')
  const position=()=>{
    const amount=range.valueAsNumber
    figure.style.setProperty('--reveal',amount+'%')
    range.setAttribute('aria-valuetext',amount+'% '+second+', '+(100-amount)+'% '+first)
    raw.setAttribute('aria-hidden',String(amount===0))
    polished.setAttribute('aria-hidden',String(amount===100))
  }
  function show(view){
    const mode=view==='split'&&!fine.matches?'pair':view
    figure.dataset.mode=mode
    for(const button of buttons)button.setAttribute('aria-pressed',String(button.dataset.view===view))
    range.hidden=mode!=='split'
    if(mode==='split'){
      range.value=50
      position()
    }else{
      figure.style.setProperty('--reveal',mode==='raw'?'100%':'0%')
      polished.setAttribute('aria-hidden',String(mode==='raw'))
      raw.setAttribute('aria-hidden',String(mode==='polished'))
    }
  }
  // The draft appears on the left in both comparison modes. Align the
  // reading order with that view while keeping the no-script version finished first.
  polished.before(raw)
  raw.open=true
  show('polished')
  fine.addEventListener('change',()=>{
    // A change of input device or orientation should keep Compare selected.
    if(!['pair','split'].includes(figure.dataset.mode))return
    const focused=figure.ownerDocument?.activeElement===range
    show('split')
    if(focused&&range.hidden)buttons[2].focus({preventScroll:true})
  })
  for(const button of buttons)button.addEventListener('click',()=>{
    show(button.dataset.view)
    if(!range.hidden)range.focus({preventScroll:true})
  })
  range.addEventListener('input',position)
  views.hidden=false
  // Keep the finished drawing readable if a linked draft was removed.
  if(rawImage){
    const missing=()=>{
      show('polished')
      views.hidden=true
    }
    rawImage.addEventListener('error',missing,{once:true})
    if(rawImage.complete&&!rawImage.naturalWidth)missing()
  }
}
document.querySelectorAll('.study').forEach(enableStudy)
