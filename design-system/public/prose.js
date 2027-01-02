export async function copyCode(code,clipboard,select){
  try{
    await clipboard.writeText(code.textContent)
    return 'Copied'
  }catch{
    select(code)
    return 'Code selected. Use Copy.'
  }
}
if(typeof document!=='undefined')for(const block of document.querySelectorAll('.prose-code')){
  const button=block.querySelector('button'),message=block.querySelector('[role=status]')
  const code=block.querySelector('code')
  button.hidden=false
  button.addEventListener('click',async()=>{
    if(button.hasAttribute('aria-busy'))return
    button.setAttribute('aria-busy','true')
    message.textContent='Copying…'
    try{
      message.textContent=await copyCode(code,navigator.clipboard,el=>{
        const range=document.createRange()
        range.selectNodeContents(el)
        const selected=window.getSelection()
        selected.removeAllRanges()
        selected.addRange(range)
      })
    }finally{button.removeAttribute('aria-busy')}
  })
}
