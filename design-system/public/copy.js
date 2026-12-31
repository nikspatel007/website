const control=document.querySelector('.copy')
if(navigator.clipboard&&control){
  let timer
  const original=control.getAttribute('href')
  control.textContent='Copy Markdown'
  control.addEventListener('click',async event=>{
    if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return
    event.preventDefault()
    const url=new URL(original,location.href)
    try{
      const load=fetch(url).then(r=>{if(!r.ok)throw Error();return r.text()}).then(s=>{
        if(!s.startsWith('# '))throw Error()
        return s
      })
      if(typeof ClipboardItem!=='undefined'&&navigator.clipboard.write){
        await navigator.clipboard.write([new ClipboardItem({'text/plain':load.then(s=>new Blob([s],{type:'text/plain'}))})])
      }else{
        await navigator.clipboard.writeText(await load)
      }
      clearTimeout(timer)
      control.textContent='Copied'
      timer=setTimeout(()=>control.textContent='Copy Markdown',1700)
    }catch{
      location.assign(url.href)
    }
  })
}
