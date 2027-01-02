const fold=s=>s.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase()
export function matches(rows,query,topic,page,size){
  const words=fold(query).trim().split(/\s+/)
  const found=rows.filter(row=>(!topic||row.tags.includes(topic))&&words.every(word=>row.text.includes(word)))
  const count=found.length
  const pages=Math.max(1,Math.ceil(count/size))
  const current=Math.min(pages,Math.max(1,Math.trunc(Number(page))||1))
  const offset=(current-1)*size
  return {current,pages,count,visible:found.slice(offset,offset+size)}
}

export function setupArchive(root){
  const one=selector=>root.querySelector(selector)
  const input=one('input'),select=one('select'),reset=one('[data-clear]')
  const nav=one('nav'),prev=one('[data-prev]'),next=one('[data-next]'),status=one('.match-count')
  const rows=Array.from(root.querySelectorAll('[data-item]'),el=>{
    const tags=JSON.parse(el.dataset.topics)
    const title=el.querySelector('h2')||el
    const summary=el.querySelector('p')
    return {el,tags,text:fold([title.textContent,summary?.textContent,...tags].join(' '))}
  })
  let current=1
  function show(page,move=false,write=true){
    const query=input.value,topic=select?.value||''
    const result=matches(rows,query,topic,page,Number(root.dataset.pageSize))
    current=result.current
    for(const row of rows)row.el.hidden=!result.visible.includes(row)
    status.textContent=result.count
      ?result.count+(result.count===1?' result':' results')+(result.pages>1?' · Page '+current+' of '+result.pages:'')
      :'No results. Try another word or reset the filters.'
    nav.hidden=result.pages<2
    nav.querySelector('span').textContent=current+' / '+result.pages
    prev.disabled=current===1
    next.disabled=current===result.pages
    reset.disabled=!query&&!topic&&current===1
    if(write){
      const url=new URL(location.href)
      for(const [name,value] of Object.entries({q:query,topic,page:current>1?current:''})){
        if(value)url.searchParams.set(name,value)
        else url.searchParams.delete(name)
      }
      url.hash=''
      try{history.replaceState(history.state,'',url)}catch{/* Filtering also works offline. */}
    }
    if(move){status.focus({preventScroll:true});root.scrollIntoView({block:'start'})}
  }
  function restore(){
    const url=new URL(location.href)
    input.value=url.searchParams.get('q')||''
    if(select){select.value=url.searchParams.get('topic')||'';if(select.selectedIndex<0)select.selectedIndex=0}
    const index=rows.findIndex(({el})=>el.querySelector('h2')?.id===url.hash.slice(1))
    if(index>=0){
      input.value=''
      if(select)select.selectedIndex=0
      show(1+Math.floor(index/Number(root.dataset.pageSize)),false,false)
    }else show(url.searchParams.get('page'),false,false)
  }
  one('.find').hidden=false
  status.hidden=false
  input.addEventListener('input',()=>show(1))
  select?.addEventListener('change',()=>show(1))
  reset.addEventListener('click',()=>{
    input.value=''
    if(select)select.selectedIndex=0
    show(1)
    input.focus()
  })
  prev.addEventListener('click',()=>show(current-1,true))
  next.addEventListener('click',()=>show(current+1,true))
  window.addEventListener('popstate',restore)
  window.addEventListener('hashchange',restore)
  restore()
}
if(typeof document!=='undefined')document.querySelectorAll('.archive[data-page-size]').forEach(setupArchive)
