// Enhance direct links only after their copy controls are ready.
export function enableEntryTools(container,picker,write=text=>navigator.clipboard.writeText(text)){
  const doc=container.ownerDocument
  const controls=[...container.querySelectorAll('.entry-tools')].map(root=>{
    const fallback=root.querySelector('.entry-fallback')
    const link=fallback.querySelector('a').href
    const trigger=root.querySelector('.entry-trigger')
    const actions=root.querySelector('.entry-actions')
    const status=root.querySelector('[role=status]')
    const manual=root.querySelector('textarea')
    const markdown=manual.defaultValue
    let revision=0,timer,lastAction

    function reset(){
      ++revision
      clearTimeout(timer)
      manual.hidden=true
      status.textContent=''
      root.removeAttribute('data-result')
    }
    function close(){
      trigger.setAttribute('aria-expanded','false')
      actions.hidden=!trigger.hidden
    }
    function layout(menu){
      reset()
      trigger.hidden=!menu
      close()
      fallback.hidden=true
    }
    trigger.addEventListener('click',()=>{
      const opening=actions.hidden
      controls.forEach(item=>{item.close();item.reset()})
      if(opening){
        trigger.setAttribute('aria-expanded','true')
        actions.hidden=false
      }
    })
    for(const button of actions.querySelectorAll('button')){
      button.addEventListener('click',async()=>{
        reset()
        lastAction=button
        const ticket=revision
        const isLink=button.dataset.copy==='link'
        const text=isLink?link:markdown
        let success=true
        try{await write(text)}catch{success=false}
        if(ticket!==revision)return
        const restore=!trigger.hidden&&root.contains(doc.activeElement)
        close()
        if(success){
          root.dataset.result=button.dataset.copy
          status.textContent=isLink?'Link copied':'Markdown copied'
          if(restore)trigger.focus({preventScroll:true})
          timer=setTimeout(reset,1800)
        }else{
          root.dataset.result='manual'
          status.textContent='Copy the selected text below.'
          manual.value=text
          manual.hidden=false
          manual.focus()
          manual.select()
        }
      })
    }
    root.addEventListener('keydown',event=>{
      if(event.key!=='Escape'||(manual.hidden&&(trigger.hidden||actions.hidden)))return
      event.preventDefault()
      close()
      reset()
      if(trigger.hidden)lastAction.focus()
      else trigger.focus()
    })
    return {root,layout,close,reset}
  })
  function setLayout(){
    const menu=picker ? picker.querySelector(':checked').value==='menu' : container.dataset.entryLayout==='menu'
    container.dataset.entryLayout=menu?'menu':'inline'
    controls.forEach(item=>item.layout(menu))
  }
  function dismiss(event){
    for(const item of controls){
      if(item.root.contains(event.target))continue
      item.close()
      item.reset()
    }
  }
  doc.addEventListener('click',dismiss)
  doc.addEventListener('focusin',dismiss)
  if(picker){
    picker.addEventListener('change',setLayout)
    picker.hidden=false
  }
  setLayout()
}
if(typeof document!=='undefined'){
  const container=document.querySelector('[data-entry-layout]')
  if(container)enableEntryTools(container,document.querySelector('.placement'))
}
