import { useCallback, useEffect, useRef } from 'react'

// Speech-to-text where the browser supports it (Chrome and Edge). Typing always works.
export function useSpeechRecognition(onText) {
  const recognition = useRef(null)
  const listening = useRef(false)
  const handler = useRef(onText)

  useEffect(() => {
    handler.current = onText
  }, [onText])

  useEffect(() => {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!Recognition) return
    const instance = new Recognition()
    instance.lang = 'en-US'
    instance.continuous = true
    instance.interimResults = false
    instance.onresult = (event) => handler.current(event.results[event.results.length - 1][0].transcript)
    // Chrome stops after a silence, so restart while the answer is still open.
    instance.onend = () => {
      if (listening.current) {
        try { instance.start() } catch { /* already running */ }
      }
    }
    instance.onerror = (event) => {
      if (event.error === 'not-allowed') listening.current = false
    }
    recognition.current = instance
    return () => {
      listening.current = false
      instance.abort()
    }
  }, [])

  const start = useCallback(() => {
    listening.current = true
    try { recognition.current?.start() } catch { /* already running */ }
  }, [])

  const stop = useCallback(() => {
    listening.current = false
    recognition.current?.stop()
  }, [])

  return { start, stop }
}
