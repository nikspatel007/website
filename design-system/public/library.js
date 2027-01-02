const search=document.querySelector('[data-families]')
if(search){
  const input=search.querySelector('input')
  const clear=search.querySelector('button')
  const message=search.querySelector('output')
  const items=[...document.querySelectorAll('details.family')]
  function filter(){
    const query=input.value.trim().toLowerCase()
    let count=0
    for(const item of items){
      item.hidden=!item.querySelector('summary').textContent.toLowerCase().includes(query)
      if(!item.hidden)count++
    }
    message.textContent=!count?'No matches. Try “code” or clear the search.':query?count+(count===1?' family':' families'):''
    clear.hidden=!input.value
  }
  function locate(){
    const item=items.find(el=>el.id===location.hash.slice(1))
    if(!item)return
    input.value=''
    filter()
    item.open=true
    item.scrollIntoView({block:'start'})
  }
  input.addEventListener('input',filter)
  clear.addEventListener('click',()=>{input.value='';filter();input.focus()})
  window.addEventListener('hashchange',locate)
  search.hidden=false
  filter()
  locate()
}

const edit=document.querySelector('[data-draft]')
if(edit){
  const title=edit.querySelector('input'),hint=edit.querySelector('small')
  const initial=hint.textContent
  const sample=edit.querySelector('output')
  function update(){
    const valid=!!title.value.trim()
    const note=edit.querySelector('textarea').value.trim()
    title.setAttribute('aria-invalid',String(!valid))
    hint.textContent=valid?initial:'Give the preview a title.'
    sample.textContent=valid?[title.value.trim(),edit.querySelector('[type=radio]:checked').value,
      edit.querySelector('[type=checkbox]').checked?note:''].filter(Boolean).join(' · '):''
  }
  edit.addEventListener('input',update)
  edit.hidden=false
  update()
}

const task=document.querySelector('[data-task]')
if(task){
  const progress=task.querySelector('progress')
  const message=task.querySelector('output')
  const fields=[...task.querySelectorAll('input')]
  function review(){
    const n=fields.filter(field=>field.checked).length
    progress.value=n
    message.textContent=n===fields.length?'All three checks complete.':n+' of '+fields.length+' checked'
  }
  task.addEventListener('change',review)
  task.hidden=false
  review()
}
