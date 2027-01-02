// The ordinary MP4 link also handles open-in-new-tab and script-free readers.
if (typeof HTMLDialogElement !== 'undefined' && HTMLDialogElement.prototype.showModal) {
  for (const link of document.querySelectorAll('a.film-preview[href$=".mp4"]')) {
    link.setAttribute('aria-haspopup', 'dialog')
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      openFilm(link)
    })
  }
}

function openFilm(link) {
  const title = link.dataset.title
  const player = document.createElement('dialog')
  player.className = 'film-viewer'
  player.setAttribute('aria-label', title)
  player.innerHTML = '<form method="dialog"><button autofocus>Close</button></form>' +
    '<video playsinline controls preload="none"></video>' +
    '<p hidden role="alert">This browser couldn’t play the film. <a>Open the MP4</a> or close this window and choose “Read the film”.</p>'
  player.querySelector('a').href = link.href
  const video = player.querySelector('video')
  video.setAttribute('aria-label', title)
  video.poster = link.querySelector('img').src
  const pause = () => video.pause()
  const onVisibility = () => { if (document.hidden) pause() }
  video.addEventListener('error', () => {
    video.hidden = true
    player.querySelector('p').hidden = false
  })
  player.addEventListener('click', event => {
    if (event.target === player) player.close()
  })
  player.addEventListener('close', () => {
    document.removeEventListener('visibilitychange', onVisibility)
    window.removeEventListener('pagehide', pause)
    pause()
    video.removeAttribute('src')
    video.load()
    player.remove()
    link.focus({preventScroll:true})
  })
  document.addEventListener('visibilitychange', onVisibility)
  window.addEventListener('pagehide', pause)
  document.body.append(player)
  player.showModal()
  video.src = link.href
  // If a browser declines playback, its native play control stays available.
  video.play().catch(() => {})
}
