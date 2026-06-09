// cameraManager.js — enumerate devices, get stream

/**
 * Populate a <select> element with available video input devices.
 * @param {HTMLSelectElement} selectEl
 * @returns {Promise<void>}
 */
export async function populateCameraSelect(selectEl) {
  const devices = await navigator.mediaDevices.enumerateDevices()
  const cameras = devices.filter((d) => d.kind === 'videoinput')

  selectEl.innerHTML = ''
  cameras.forEach((cam, i) => {
    const opt = document.createElement('option')
    opt.value = cam.deviceId
    opt.textContent = cam.label || `Camera ${i + 1}`
    selectEl.appendChild(opt)
  })
}

/**
 * Start camera stream for a given deviceId.
 * @param {string} deviceId  from enumerateDevices
 * @param {HTMLVideoElement} videoEl
 * @returns {Promise<MediaStream>}
 */
export async function startCamera(deviceId, videoEl) {
  const constraints = {
    video: {
      deviceId: deviceId ? { exact: deviceId } : undefined,
      width: { ideal: 1280 },
      height: { ideal: 720 },
      facingMode: 'user',
    },
    audio: false,
  }

  const stream = await navigator.mediaDevices.getUserMedia(constraints)
  videoEl.srcObject = stream
  await new Promise((res) => (videoEl.onloadedmetadata = res))
  await videoEl.play()
  return stream
}

/**
 * Stop all tracks in a stream.
 * @param {MediaStream} stream
 */
export function stopCamera(stream) {
  if (!stream) return
  stream.getTracks().forEach((t) => t.stop())
}
