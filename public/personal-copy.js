/* Progressive enhancement. Raw Markdown and ordinary links are usable without JS. */
(() => {
  function enable() {
    for (const button of document.querySelectorAll('[data-np-copy]')) button.hidden = false
  }
  enable()
  new MutationObserver(enable).observe(document.documentElement, { childList: true, subtree: true })
  document.addEventListener('click', async (event) => {
    const button = event.target.closest?.('[data-np-copy]')
    if (!button) return
    const status = document.querySelector('[data-np-status]')
    const data = document.getElementById('np-copy-source')
    if (!data) return
    let text
    try {
      const source = JSON.parse(data.textContent)
      text = button.dataset.npCopy === 'link' ? source.canonical : source.markdown
      if (!text) throw new Error('No copy content')
      if (navigator.clipboard?.writeText) {
        try {
          await navigator.clipboard.writeText(text)
        } catch {
          fallback(text)
        }
      } else {
        fallback(text)
      }
      if (status) status.textContent = button.dataset.npCopy === 'link' ? 'Link copied.' : 'Markdown copied.'
    } catch {
      if (status) status.textContent = 'Copy unavailable. Open the Markdown link and copy manually.'
    }
  })
  function fallback(text) {
    const input = document.createElement('textarea')
    input.value = text
    input.setAttribute('readonly', '')
    input.style.cssText = 'position:fixed;left:-9999px;top:0;'
    document.body.append(input)
    input.select()
    const ok = document.execCommand('copy')
    input.remove()
    if (!ok) throw new Error('Clipboard unavailable')
  }
})()
