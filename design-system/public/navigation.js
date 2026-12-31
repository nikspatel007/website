// The controls also work without script. Keep a comparison link reproducible.
const choices=document.querySelector('.nav-choices')
if(choices){
  const url=new URL(location.href)
  for(const input of choices.querySelectorAll('input')){
    if(url.searchParams.get(input.name)===input.value)input.checked=true
  }
  choices.addEventListener('change',()=>{
    for(const input of choices.querySelectorAll(':checked'))url.searchParams.set(input.name,input.value)
    history.replaceState(null,'',url)
  })
}
