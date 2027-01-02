function tabs(root,index){
  const panels=[...root.querySelectorAll(':scope > [data-panel]')]
  const list=document.createElement('div')
  list.setAttribute('role','tablist')
  list.setAttribute('aria-label',root.dataset.label)
  function activate(i){
    panels.forEach((panel,j)=>{
      const active=i===j
      panel.hidden=!active
      list.children[j].tabIndex=active?0:-1
      list.children[j].setAttribute('aria-selected',String(active))
    })
  }
  panels.forEach((panel,i)=>{
    const title=panel.querySelector('h3')
    const tab=document.createElement('button')
    tab.type='button'
    tab.textContent=title.textContent
    title.hidden=true
    panel.id='panel-'+index+'-'+i
    tab.id=panel.id+'-tab'
    panel.tabIndex=0
    panel.setAttribute('role','tabpanel')
    panel.setAttribute('aria-labelledby',tab.id)
    tab.setAttribute('role','tab')
    tab.setAttribute('aria-controls',panel.id)
    tab.addEventListener('click',()=>activate(i))
    tab.addEventListener('keydown',event=>{
      const n=panels.length
      const target={ArrowRight:(i+1)%n,ArrowLeft:(i+n-1)%n,Home:0,End:n-1}[event.key]
      if(typeof target!=='number')return
      event.preventDefault()
      activate(target)
      list.children[target].focus()
    })
    list.append(tab)
  })
  root.prepend(list)
  activate(0)
}
function upgradeSheet(details){
  if(!globalThis.HTMLDialogElement?.prototype.showModal)return
  const dialog=document.createElement('dialog')
  dialog.className='sheet-dialog'
  dialog.setAttribute('aria-labelledby',details.id+'-label')
  dialog.append(details.querySelector('div'))
  const opener=document.createElement('button')
  opener.className='action'
  opener.type='button'
  opener.id=details.id
  opener.textContent=details.querySelector('summary').textContent
  opener.setAttribute('aria-haspopup','dialog')
  const form=document.createElement('form')
  form.method='dialog'
  const close=document.createElement('button')
  close.autofocus=true
  close.textContent='Close'
  close.className='action'
  form.append(close)
  dialog.append(form)
  opener.addEventListener('click',()=>dialog.showModal())
  dialog.addEventListener('close',()=>opener.focus())
  details.replaceWith(opener,dialog)
}
document.querySelectorAll('.switcher').forEach(tabs)
document.querySelectorAll('details.sheet').forEach(upgradeSheet)
