// screenLock.js — fullscreen lock + keyboard block

const BLOCKED_KEYS = new Set(['Escape', 'F5', 'F11'])

function blockKey(e) {
  if (BLOCKED_KEYS.has(e.key)) {
    e.preventDefault()
    e.stopPropagation()
    return false
  }
  // Block Cmd/Ctrl + W, R, Tab
  if ((e.metaKey || e.ctrlKey) && ['w', 'r', 't'].includes(e.key.toLowerCase())) {
    e.preventDefault()
    e.stopPropagation()
  }
  // Block Alt+F4
  if (e.altKey && e.key === 'F4') {
    e.preventDefault()
    e.stopPropagation()
  }
}

/**
 * Lock screen: enter fullscreen, show overlay, block keys.
 */
export function lockScreen() {
  const el = document.documentElement
  const rfs =
    el.requestFullscreen ||
    el.webkitRequestFullscreen ||
    el.mozRequestFullScreen ||
    el.msRequestFullscreen

  if (rfs) {
    try { rfs.call(el) } catch (_) { /* user gesture may be required */ }
  }

  document.getElementById('lock-overlay').classList.remove('hidden')
  document.addEventListener('keydown', blockKey, true)
}

/**
 * Unlock screen: exit fullscreen, hide overlay, flash green, re-enable keys.
 */
export function unlockScreen() {
  document.removeEventListener('keydown', blockKey, true)
  document.getElementById('lock-overlay').classList.add('hidden')

  // Green flash
  document.body.classList.add('unlock-flash')
  setTimeout(() => document.body.classList.remove('unlock-flash'), 700)

  const efs =
    document.exitFullscreen ||
    document.webkitExitFullscreen ||
    document.mozCancelFullScreen ||
    document.msExitFullscreen

  if (efs && document.fullscreenElement) {
    try { efs.call(document) } catch (_) {}
  }
}
