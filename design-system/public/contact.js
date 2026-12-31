const panel = document.querySelector('#contact')

// Modified clicks and browsers without dialogs keep the standalone page.
if (panel?.showModal) {
  for (const trigger of document.querySelectorAll('nav a[href="/contact/"], footer a[href="/contact/"]')) {
    trigger.setAttribute('aria-haspopup', 'dialog')
    trigger.setAttribute('aria-controls', panel.id)
    trigger.addEventListener('click', event => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
      event.preventDefault()
      panel.showModal()
    })
  }
  panel.addEventListener('click', event => {
    if (event.target === panel) panel.close()
  })
}

function enableCopy(details) {
  const email = details.querySelector('.address span')
  const button = details.querySelector('.copy-email')
  const hint = button?.querySelector('.hint')
  const status = details.querySelector('.copy-status')
  if (!email || !button || !navigator.clipboard?.writeText) return
  button.hidden = false
  let timer
  function reset() {
    clearTimeout(timer)
    button.removeAttribute('data-copied')
    hint.textContent = 'Copy'
    status.textContent = ''
    status.classList.remove('manual')
  }
  details.closest('dialog')?.addEventListener('close', reset)
  button.addEventListener('click', async () => {
    reset()
    try {
      await navigator.clipboard.writeText(email.textContent.trim())
      button.setAttribute('data-copied', '')
      hint.textContent = 'Copied'
      status.textContent = 'Email address copied'
    } catch {
      const selection = window.getSelection()
      const range = document.createRange()
      range.selectNodeContents(email)
      selection?.removeAllRanges()
      selection?.addRange(range)
      status.classList.add('manual')
      status.textContent = 'Copy the selected address manually.'
    }
    timer = setTimeout(reset, 2600)
  })
}
document.querySelectorAll('.contact-details').forEach(enableCopy)
