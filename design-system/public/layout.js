// Keep a comparison shareable. Native radio controls and CSS work without script.
const review=document.querySelector('.review')
if(review){
  const url=new URL(location.href)
  for(const group of review.querySelectorAll('fieldset')){
    const options=[...group.querySelectorAll('input')]
    const name=options[0].name
    const initial=options.find(item=>item.value===url.searchParams.get(name))
    if(initial)initial.checked=true
    group.addEventListener('change',()=>{
      const selected=options.find(item=>item.checked)
      if(selected.defaultChecked)url.searchParams.delete(name)
      else url.searchParams.set(name,selected.value)
      history.replaceState(null,'',url)
    })
  }
}
