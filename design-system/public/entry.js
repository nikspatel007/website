// A native cancellation is final. Never copy a link or open another prompt after it.
export async function shareEntry(payload,platform=navigator){
  if(!platform.share)return 'fallback'
  try{
    if(platform.canShare&&!platform.canShare(payload))return 'fallback'
    await platform.share(payload)
    return 'shared'
  }catch(error){
    return error.name==='AbortError'?'cancelled':'fallback'
  }
}

// Start the clipboard operation during the tap, even when the Markdown is in flight.
export async function copyEntry(url,{load=fetch,clipboard=navigator.clipboard,Item=globalThis.ClipboardItem}={}){
  const source=Promise.resolve().then(()=>load(url)).then(async response=>{
    if(!response.ok)return null
    const text=await response.text()
    return text.startsWith('# ')?text:null
  }).catch(()=>null)
  try{
    if(Item&&clipboard?.write){
      const blob=source.then(text=>{
        if(text===null)throw Error('Unavailable Markdown')
        return new Blob([text],{type:'text/plain'})
      })
      // The browser can reject write before it reads a promised item.
      blob.catch(()=>{})
      await clipboard.write([new Item({'text/plain':blob})])
      await blob
    }else{
      const text=await source
      if(text===null)return {state:'unavailable'}
      await clipboard.writeText(text)
    }
    return {state:'copied'}
  }catch{
    const text=await source
    return text===null?{state:'unavailable'}:{state:'manual',text}
  }
}

function sheetController(sheet){
  const heading=sheet.querySelector('h2')
  const message=sheet.querySelector('p')
  const value=sheet.querySelector('textarea')
  const copy=sheet.querySelector('button[type=button]')
  const link=sheet.querySelector('a')
  let revision=0
  sheet.addEventListener('close',()=>{revision++})
  copy.addEventListener('click',async()=>{
    const ticket=revision
    try{
      await navigator.clipboard.writeText(value.value)
      if(ticket===revision)message.textContent='Link copied'
    }catch{
      if(ticket!==revision)return
      message.textContent='Copy the selected link.'
      value.focus()
      value.select()
    }
  })
  return (state,title,content)=>{
    revision++
    const share=state==='share'
    const missing=state==='unavailable'
    heading.textContent=share?'Share “'+title+'”':'Copy Markdown'
    message.textContent=share?'':missing?'The text could not be loaded.':'Copy the selected Markdown.'
    copy.hidden=!share
    link.hidden=!share&&!missing
    link.textContent=share?'Email':'Open Markdown'
    link.href=share?'mailto:?subject='+encodeURIComponent(title)+'&body='+encodeURIComponent(content):missing?content:'#'
    value.hidden=missing
    value.rows=share?2:6
    value.value=missing?'':content
    value.setAttribute('aria-label',share?'Link to '+title:'Markdown for '+title)
    sheet.showModal()
    if(!share&&!missing){value.focus();value.select()}
  }
}

export function enableEntryTools(list,sheet){
  if(!list||!sheet?.showModal)return
  const open=sheetController(sheet)
  let active=0
  // A pursuit and a film inside it each own their Share and Copy targets.
  for(const row of list.querySelectorAll('.entry-tools')){
    const title=row.dataset.title
    const status=row.querySelector('.entry-status')
    for(const anchor of row.querySelectorAll('[data-action]')){
      const share=anchor.dataset.action==='share'
      const label=share?'Share':'Copy Markdown'
      const url=anchor.href
      const button=document.createElement('button')
      button.type='button'
      button.setAttribute('aria-label',label+' · '+title)
      button.append(...anchor.childNodes)
      const hint=button.querySelector('span')
      hint.textContent=label
      anchor.replaceWith(button)
      let timer
      button.addEventListener('click',async()=>{
        const ticket=++active
        clearTimeout(timer)
        status.textContent=''
        button.removeAttribute('data-done')
        hint.textContent=label
        if(share){
          const result=await shareEntry({title,url})
          if(ticket===active&&result==='fallback')open('share',title,url)
          return
        }
        const result=await copyEntry(url)
        if(ticket!==active)return
        if(result.state!=='copied'){
          open(result.state,title,result.text??url)
          return
        }
        hint.textContent='Copied'
        status.textContent='Markdown copied'
        button.dataset.done=''
        timer=setTimeout(()=>{
          button.removeAttribute('data-done')
          hint.textContent=label
          status.textContent=''
        },1800)
      })
    }
  }
}

if(typeof document!=='undefined'){
  enableEntryTools(document.querySelector('.reading-list, .page-actions'),document.querySelector('.entry-sheet'))
  const picker=document.querySelector('.mark-study')
  if(picker){
    const url=new URL(location.href)
    const option=[...picker.elements].find(item=>item.value===url.searchParams.get('marks'))
    if(option)option.checked=true
    function reflect(){
      const value=picker.querySelector(':checked').value
      document.querySelector('.reading-list').dataset.marks=value
      for(const link of document.querySelectorAll('.study-collections a')){
        const next=new URL(link.href)
        next.searchParams.set('marks',value)
        link.href=next.href
      }
    }
    reflect()
    picker.addEventListener('change',()=>{
      reflect()
      url.searchParams.set('marks',picker.querySelector(':checked').value)
      history.replaceState(null,'',url)
    })
  }
}
