// Select the opening treatment before contact.js shows the native dialog.
// Dismissal and focus return stay immediate, even for rapid keyboard use.
const dialog=document.querySelector('#contact')
for(const link of document.querySelectorAll('a[data-motion]')){
  link.addEventListener('click',()=>{dialog.dataset.motion=link.dataset.motion},{capture:true})
}
