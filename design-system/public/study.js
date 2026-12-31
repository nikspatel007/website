// Every figure starts polished. A reader can always use the two buttons
// instead of dragging. Compare adds a keyboard-operable native range.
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
  function show(mode){
    const compare=mode==='split'
    figure.dataset.mode=mode
    for(const button of buttons)button.setAttribute('aria-pressed',String(button.dataset.view===mode))
    range.hidden=!compare
    if(compare){
      range.value=50
      position()
    }else{
      figure.style.setProperty('--reveal',mode==='raw'?'100%':'0%')
      polished.setAttribute('aria-hidden',String(mode==='raw'))
      raw.setAttribute('aria-hidden',String(mode==='polished'))
    }
  }
  function adjust(){
    if(!fine.matches&&figure.dataset.mode==='split')show(range.valueAsNumber>50?'raw':'polished')
    buttons[2].hidden=!fine.matches
  }
  raw.open=true
  show('polished')
  adjust()
  fine.addEventListener('change',adjust)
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
