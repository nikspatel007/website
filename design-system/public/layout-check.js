// This guide-only inspector measures rendered geometry, not pixel color.
// Nothing is sent off the device. Each baseline is scoped to one viewport.
const form=document.querySelector('.layout-settings')
const stage=document.querySelector('.frame-space')
const status=document.querySelector('[data-report]')
const review=document.querySelector('[data-sweep]')
const remember=document.querySelector('[data-baseline]')
const {view,width,large,plain}=form.elements
let frame,baseline
const options=()=>({route:view.value,size:Number(width.value),zoom:large.checked,basic:plain.checked})
function fit(){
  if(!frame)return
  const scale=Math.min(1,stage.clientWidth/Number(frame.width))
  frame.style.transform='scale('+scale+')'
  stage.style.height=Math.ceil(Number(frame.height)*scale)+'px'
}
function load({route,size,zoom,basic}){
  return new Promise((ok,fail)=>{
    const el=document.createElement('iframe')
    const timeout=setTimeout(()=>fail(Error('The page took too long to load.')),10000)
    el.width=size
    el.height=760
    el.title='Preview at '+size+' pixels'
    if(basic)el.setAttribute('sandbox','allow-same-origin')
    el.addEventListener('load',async()=>{
      try{
        const doc=el.contentDocument
        if(!doc?.querySelector('h1'))throw Error('Page unavailable.')
        if(zoom)doc.documentElement.style.fontSize='200%'
        for(const image of doc.images)image.loading='eager'
        await Promise.all(Array.from(doc.images,img=>img.decode().catch(()=>null)))
        doc.documentElement.getBoundingClientRect()
        await doc.fonts.ready
        const root=doc.documentElement
        const overflow=Math.max(0,root.scrollWidth-root.clientWidth)
        const markers=[...doc.querySelectorAll('h1,h2,summary,.bar,.trials,footer,.study,.photo-row,.story-list,.archive-link')].filter(node=>node.getClientRects().length)
        const geometry=[root.scrollHeight,...markers.map(node=>{
          const rect=node.getBoundingClientRect()
          return [rect.x,rect.y,rect.width,rect.height].map(Math.round)
        })]
        ok({overflow,geometry,missing:[...doc.images].some(i=>!i.naturalWidth)})
      }catch(error){fail(error)}finally{clearTimeout(timeout)}
    },{once:true})
    el.src=route
    frame=el
    stage.replaceChildren(el)
    fit()
  })
}
function message(result){
  if(result.missing)return 'Image missing'
  return result.overflow?'Overflows by '+result.overflow+' px':'Fits the page width'
}
async function check(all=false){
  const current=options()
  const controls=[...form.elements,review,remember]
  controls.forEach(el=>el.disabled=true)
  const list=document.querySelector('.layout-results')
  list.replaceChildren()
  let summary=''
  let ready=false
  try{
    if(all){
      const problems=[]
      let total=0
      stage.classList.add('testing')
      stage.setAttribute('aria-hidden','true')
      for(const entry of view.options){
        for(const size of [320,390,1280]){
          const spec={...current,route:entry.value,size}
          status.textContent='Checking '+entry.text+' at '+size+' px'
          const result=await load(spec)
          if(result.missing||result.overflow)problems.push(entry.text+' · '+size+' px · '+message(result))
          total++
        }
      }
      for(const text of problems){
        const li=document.createElement('li')
        li.textContent=text
        list.append(li)
      }
      summary=(total-problems.length)+' of '+total+' layouts fit. '
    }
    stage.classList.remove('testing')
    const result=await load(current)
    const key='nik:guide:geometry:'+JSON.stringify(current)
    baseline={key,data:JSON.stringify(result.geometry)}
    let comparison='No saved layout on this device.'
    try{
      const previous=localStorage.getItem(key)
      if(previous)comparison=previous===baseline.data?'Matches the saved layout.':'Position or size changed since the saved layout.'
      ready=true
    }catch{comparison='Local storage unavailable.'}
    status.textContent=summary+message(result)+'. '+comparison
  }catch(error){status.textContent='Check failed. '+error.message}
  finally{
    stage.classList.remove('testing')
    stage.removeAttribute('aria-hidden')
    controls.forEach(el=>el.disabled=false)
    remember.disabled=!ready
  }
}
remember.addEventListener('click',()=>{
  try{
    localStorage.setItem(baseline.key,baseline.data)
    status.textContent='Layout saved for this page and view on this device.'
  }catch{status.textContent='Could not save this layout. Local storage is unavailable.'}
})
form.addEventListener('change',()=>check())
review.addEventListener('click',()=>check(true))
new ResizeObserver(fit).observe(stage)
document.querySelector('.layout-review').hidden=false
check()
