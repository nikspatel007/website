const dialog=document.querySelector('.inspector')
if(dialog?.showModal){
  const label=dialog.querySelector('h3')
  const proof=dialog.querySelector('.proof')
  const save=dialog.querySelector('a')
  const copy=dialog.querySelector('.icon-tools button')
  const status=dialog.querySelector('[role=status]')
  const source=dialog.querySelector('textarea')
  for(const tile of document.querySelectorAll('[data-drawing]')){
    tile.setAttribute('aria-haspopup','dialog')
    tile.addEventListener('click',event=>{
      if(event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return
      event.preventDefault()
      const drawing=tile.querySelector('svg')
      label.textContent=tile.getAttribute('aria-label')
      save.href=tile.href
      save.download=tile.dataset.drawing+'.svg'
      const svg=drawing.cloneNode(true)
      for(const key of ['class','focusable','aria-hidden'])svg.removeAttribute(key)
      svg.setAttribute('role','img')
      svg.setAttribute('aria-label',label.textContent)
      source.value=new XMLSerializer().serializeToString(svg)
      status.textContent=''
      source.hidden=true
      const sizes=drawing.classList.contains('drawing')?[32,48,96]:[16,20,40]
      proof.replaceChildren(...sizes.map(px=>{
        const sample=document.createElement('span')
        const mark=drawing.cloneNode(true)
        mark.style.width=mark.style.height=px+'px'
        sample.append(mark,px+' px')
        return sample
      }))
      dialog.showModal()
    })
  }
  copy.addEventListener('click',async()=>{
    const value=source.value
    try{
      await navigator.clipboard.writeText(value)
      if(source.value===value)status.textContent=label.textContent+' SVG copied'
    }catch{
      if(source.value!==value)return
      status.textContent='Copy the selected SVG below.'
      source.hidden=false
      source.select()
    }
  })
  dialog.addEventListener('click',event=>{
    const rect=dialog.getBoundingClientRect()
    if(event.target===dialog&&(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom))dialog.close()
  })
}
