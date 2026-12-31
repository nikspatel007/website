import {findIcons} from './design/icons/lookup.js'

// Keep every direct SVG link usable even if the index is unavailable.
const field=document.querySelector('.catalog-filter')
if(field)loadSearch(field).catch(()=>{field.hidden=true})

async function loadSearch(root){
  const res=await fetch('/design/icons/index.json')
  if(!res.ok)return
  const catalog=await res.json()
  const input=root.querySelector('input')
  const status=root.querySelector('[role=status]')
  const clear=root.querySelector('button')
  const results=document.getElementById(input.getAttribute('aria-controls'))
  const empty=results.querySelector('p')
  const groups=[...results.querySelectorAll('.plate')].map(group=>({
    group,tiles:[...group.querySelectorAll('[data-drawing]')]
  }))
  const keys=new Set(catalog.map(item=>item.name))
  if(!groups.every(({tiles})=>tiles.every(tile=>keys.has(tile.dataset.drawing))))return
  function filter(){
    const query=input.value.trim()
    const selected=query ? new Set(findIcons(catalog,query).map(item=>item.name)) : keys
    let count=0
    for(const {group,tiles} of groups){
      let visible=0
      for(const tile of tiles){
        const show=selected.has(tile.dataset.drawing)
        tile.parentElement.hidden=!show
        if(show)visible++
      }
      group.hidden=!visible
      count+=visible
    }
    empty.hidden=count>0
    clear.hidden=!input.value
    status.textContent=count+(count===1?' icon':' icons')
  }
  function reset(){
    input.value=''
    filter()
    input.focus()
  }
  input.addEventListener('input',filter)
  input.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&input.value){event.preventDefault();reset()}
  })
  clear.addEventListener('click',reset)
  filter()
  root.hidden=false
}

const dialog=document.querySelector('.inspector')
if(dialog?.showModal){
  const label=dialog.querySelector('h3')
  const proof=dialog.querySelector('.proof')
  const save=dialog.querySelector('a')
  const copy=dialog.querySelector('.icon-tools button')
  const status=dialog.querySelector('[role=status]')
  const source=dialog.querySelector('textarea')
  const color=dialog.querySelector('#svg-color')
  const custom=dialog.querySelector('input[type=color]')
  const accent=color.querySelector('[value=detail]')
  let active
  function paint(){
    const drawing=active.querySelector('svg')
    const shade=color.value
    custom.hidden=shade!=='custom'
    const ink=shade==='custom'?custom.value:shade==='detail'?accent.dataset.base:shade
    // Rebuild from the unmodified original. Downloads also work outside the page.
    const svg=drawing.cloneNode(true)
    for(const key of ['class','focusable','aria-hidden'])svg.removeAttribute(key)
    svg.setAttribute('role','img')
    svg.setAttribute('aria-label',label.textContent)
    if(ink!=='inherit')svg.setAttribute('color',ink)
    if(shade==='detail')svg.querySelector('[data-detail]').setAttribute('color',accent.dataset.color)
    source.value=new XMLSerializer().serializeToString(svg)
    save.href=shade==='inherit'?active.href:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(source.value)
    save.download=active.dataset.drawing+'.svg'
    source.hidden=true
    status.textContent=''
    const sizes=drawing.classList.contains('drawing')?[28,48,96]:[16,20,40]
    proof.replaceChildren(...sizes.map(px=>{
      const sample=document.createElement('span')
      const mark=svg.cloneNode(true)
      mark.setAttribute('aria-hidden','true')
      mark.setAttribute('width',px)
      mark.setAttribute('height',px)
      sample.append(mark,px+' px')
      return sample
    }))
  }
  color.addEventListener('change',paint)
  custom.addEventListener('input',paint)
  for(const tile of document.querySelectorAll('[data-drawing]')){
    tile.setAttribute('aria-haspopup','dialog')
    tile.addEventListener('click',event=>{
      if(event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return
      event.preventDefault()
      active=tile
      label.textContent=tile.getAttribute('aria-label')
      accent.disabled=accent.hidden=!tile.querySelector('[data-detail]')
      if(accent.disabled&&color.value==='detail')color.value='inherit'
      paint()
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
