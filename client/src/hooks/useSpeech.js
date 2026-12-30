import { useCallback, useEffect, useRef, useState } from 'react'

const synth = () => (typeof window !== 'undefined' ? window.speechSynthesis : undefined)

const pickVoice = (voices) => {
  const named = (names) => voices.find((voice) => names.some((name) => voice.name.toLowerCase().includes(name)))
  const female = named(['zira', 'samantha', 'female'])
  if (female) return { voice: female, gender: 'female' }
  const male = named(['david', 'mark', 'male'])
  if (male) return { voice: male, gender: 'male' }
  return { voice: voices[0] ?? null, gender: 'female' }
}

// Browsers load voices late, so wait for them briefly before giving up.
const loadVoices = () => new Promise((resolve) => {
  const voices = synth().getVoices()
  if (voices.length) return resolve(voices)
  const done = () => resolve(synth().getVoices())
  synth().addEventListener?.('voiceschanged', done, { once: true })
  setTimeout(done, 1000)
})

export function useSpeech(videoRef) {
  const [subtitle, setSubtitle] = useState('')
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [voiceGender, setVoiceGender] = useState('female')
  const mounted = useRef(true)

  const cancel = useCallback(() => synth()?.cancel(), [])

  // Always resolves, even without speech support, so the interview can never get stuck.
  const speak = useCallback(async (text) => {
    if (!synth() || !window.SpeechSynthesisUtterance) return
    const voices = await loadVoices()
    if (!voices.length || !mounted.current) return

    const { voice, gender } = pickVoice(voices)
    setVoiceGender(gender)
    synth().cancel()

    await new Promise((resolve) => {
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.voice = voice
      utterance.rate = 0.92
      utterance.pitch = 1.05

      // Some browsers never fire "end", so a timeout is the safety net.
      const timeout = setTimeout(finish, 3000 + text.length * 90)
      function finish() {
        clearTimeout(timeout)
        const video = videoRef.current
        if (video) {
          video.pause()
          video.currentTime = 0
        }
        setIsSpeaking(false)
        setSubtitle('')
        resolve()
      }

      utterance.onstart = () => {
        setIsSpeaking(true)
        videoRef.current?.play()?.catch(() => {})
      }
      utterance.onend = finish
      utterance.onerror = finish
      setSubtitle(text)
      synth().speak(utterance)
    })
  }, [videoRef])

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      cancel()
    }
  }, [cancel])

  return { speak, cancel, subtitle, isSpeaking, voiceGender }
}
