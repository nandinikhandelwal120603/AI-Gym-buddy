// tts.js — speech synthesis wrapper

let voice = null

// Pre-load preferred voice
window.speechSynthesis.onvoiceschanged = () => {
  const voices = window.speechSynthesis.getVoices()
  voice =
    voices.find((v) => v.name.includes('Google') && v.lang.startsWith('en')) ||
    voices.find((v) => v.lang.startsWith('en')) ||
    voices[0] ||
    null
}

/**
 * Speak text. Cancels any current speech first.
 * @param {string} text
 */
export function speak(text) {
  if (!window.speechSynthesis) return
  window.speechSynthesis.cancel()
  const utter = new SpeechSynthesisUtterance(String(text))
  utter.voice = voice
  utter.rate = 1.1
  utter.pitch = 1.0
  utter.volume = 1.0
  window.speechSynthesis.speak(utter)
}
