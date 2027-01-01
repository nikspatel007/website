// Enhance the existing pictures in place. The whole sequence, headings and
// native field notes stay readable when scripts or dialogs are unavailable.
function enableViewer(gallery){
  const viewer=gallery.querySelector('.photo-viewer')
  if(!viewer?.showModal)return
  const pictures=Array.from(gallery.querySelectorAll('.photo-row img'))
  const stage=viewer.querySelector('.photo-stage')
  const position=viewer.querySelector('[role="status"]')
  let index=0,opener
  function show(next){
    index=(next+pictures.length)%pictures.length
    stage.replaceChildren(pictures[index].cloneNode())
    position.textContent=(index+1)+' / '+pictures.length
  }
  if(pictures.length===1)viewer.querySelector('.photo-controls').hidden=true
  viewer.querySelector('.photo-previous').onclick=()=>show(index-1)
  viewer.querySelector('.photo-next').onclick=()=>show(index+1)
  viewer.querySelector('.photo-close').onclick=()=>viewer.close()
  viewer.onkeydown=event=>{
    if(!['ArrowLeft','ArrowRight'].includes(event.key))return
    event.preventDefault()
    show(index+(event.key==='ArrowRight'?1:-1))
  }
  stage.onclick=event=>{if(event.target===stage)viewer.close()}
  viewer.onclose=()=>{
    stage.replaceChildren()
    opener?.focus({preventScroll:true})
  }
  pictures.forEach((picture,i)=>{
    const button=document.createElement('button')
    button.type='button'
    button.setAttribute('aria-haspopup','dialog')
    button.setAttribute('aria-label','Enlarge image '+(i+1)+'. '+picture.alt)
    button.onclick=()=>{
      opener=button
      show(i)
      viewer.showModal()
    }
    picture.replaceWith(button)
    button.appendChild(picture)
  })
}
document.querySelectorAll('.photo-gallery').forEach(enableViewer)
