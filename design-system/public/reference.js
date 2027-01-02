// Only opaque sRGB pairs have an unambiguous contrast ratio here.
function luminance(color){
  if(typeof color!=='string'||!/^#([a-f\d]{3}|[a-f\d]{6})$/i.test(color.trim()))return null
  let hex=color.trim().slice(1)
  if(hex.length===3)hex=Array.from(hex,digit=>digit.repeat(2)).join('')
  const channel=i=>{
    const n=parseInt(hex.slice(i,i+2),16)/255
    return n<=.04045?n/12.92:((n+.055)/1.055)**2.4
  }
  return .2126*channel(0)+.7152*channel(2)+.0722*channel(4)
}
export function contrast(foreground,background){
  const a=luminance(foreground),b=luminance(background)
  if(a===null||b===null)return null
  return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)
}
export function describe(ratio){
  const number=(Math.floor(ratio*100)/100).toFixed(2)
  return number+' to 1 · '+(ratio>=4.5?'Passes for body text.':ratio>=3?'Use only for large text or control outlines.':'Too little contrast for text or controls.')
}

export function enableChecker(form){
  const [fg,bg]=form.querySelectorAll('input')
  const [check,reset]=form.querySelectorAll('button')
  const result=form.querySelector('output')
  function resetError(input){
    input.removeAttribute('aria-invalid')
    input.nextElementSibling.textContent=''
  }
  function changed(){
    result.textContent=''
    check.disabled=!fg.value.trim()||!bg.value.trim()
    reset.disabled=[fg,bg].every(input=>input.value===input.defaultValue)
  }
  for(const input of [fg,bg])input.addEventListener('input',()=>{
    resetError(input)
    changed()
  })
  form.addEventListener('submit',event=>{
    event.preventDefault()
    const errors=[fg,bg].filter(input=>luminance(input.value)===null)
    if(errors.length){
      for(const input of errors){
        input.setAttribute('aria-invalid','true')
        input.nextElementSibling.textContent='Enter a hex color such as #212224.'
      }
      result.textContent=''
      errors[0].focus()
      return
    }
    result.textContent=describe(contrast(fg.value,bg.value))
  })
  reset.addEventListener('click',()=>{
    form.reset()
    for(const input of [fg,bg])resetError(input)
    changed()
    result.textContent=describe(contrast(fg.value,bg.value))
    fg.focus()
  })
  changed()
  result.textContent=describe(contrast(fg.value,bg.value))
  form.hidden=false
}

if(typeof document!=='undefined'){
  const checker=document.querySelector('[data-checker]')
  if(checker)enableChecker(checker)
  const list=document.querySelector('[data-checks]')
  const report=list?.querySelector('output')
  if(report){
    const all=[...list.querySelectorAll('input')]
    function update(){
      report.textContent=all.filter(el=>el.checked).length+' of '+all.length+' checked'
    }
    list.addEventListener('change',update)
    window.addEventListener('pageshow',update)
    update()
  }
}
