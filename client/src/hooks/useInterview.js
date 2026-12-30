import { useCallback, useEffect, useRef, useState } from 'react'
import { api, errorMessage } from '../api'
import { useCountdown } from './useCountdown'
import { useSpeech } from './useSpeech'
import { useSpeechRecognition } from './useSpeechRecognition'

// Runs one interview: ask a question, time the answer, show feedback, move on.
export function useInterview({ interviewData, onFinish, videoRef }) {
  const { interviewId, questions, userName } = interviewData
  const [index, setIndex] = useState(0)
  const [answer, setAnswer] = useState('')
  const [feedback, setFeedback] = useState('')
  const [error, setError] = useState('')
  const [deadline, setDeadline] = useState(null)
  const [isIntro, setIsIntro] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isMicOn, setIsMicOn] = useState(true)
  const [attempt, setAttempt] = useState(0)
  const micWanted = useRef(true)
  const introDone = useRef(false)
  const busy = useRef(false)

  const { speak, cancel, subtitle, isSpeaking, voiceGender } = useSpeech(videoRef)
  const mic = useSpeechRecognition(useCallback((text) => setAnswer((old) => `${old} ${text}`.trim()), []))
  const { start: startMic, stop: stopMic } = mic
  const question = questions[index]

  useEffect(() => {
    let cancelled = false
    const ask = async () => {
      if (!introDone.current) {
        await speak(`Hi ${userName}, it's great to meet you today. I'll ask you a few questions. Let's begin.`)
        if (cancelled) return
        introDone.current = true
      }
      setIsIntro(false)
      await speak(question.question)
      if (cancelled) return
      try {
        // The server starts its own clock here.
        const { data } = await api.post('/interview/start-question', { interviewId, questionIndex: index })
        if (cancelled) return
        setDeadline(Date.now() + data.timeLeft * 1000)
        if (micWanted.current) startMic()
      } catch (err) {
        if (!cancelled) setError(errorMessage(err, 'Could not start the question'))
      }
    }
    ask()
    return () => {
      cancelled = true
      cancel()
      stopMic()
    }
  }, [index, attempt, interviewId, question, userName, speak, cancel, startMic, stopMic])

  const submit = async () => {
    if (busy.current || feedback || !deadline) return
    busy.current = true
    setIsSubmitting(true)
    setError('')
    stopMic()
    try {
      const { data } = await api.post('/interview/submit-answer', { interviewId, questionIndex: index, answer })
      setFeedback(data.feedback)
      speak(data.feedback)
    } catch (err) {
      setError(errorMessage(err, 'Could not submit. Please try again.'))
    } finally {
      busy.current = false
      setIsSubmitting(false)
    }
  }

  const secondsLeft = useCountdown(feedback ? null : deadline, submit)

  const finish = async () => {
    if (busy.current) return
    busy.current = true
    setIsSubmitting(true)
    setError('')
    cancel()
    try {
      const { data } = await api.post('/interview/finish', { interviewId })
      onFinish(data)
    } catch (err) {
      setError(errorMessage(err, 'Could not finish. Please try again.'))
      busy.current = false
      setIsSubmitting(false)
    }
  }

  const next = () => {
    if (index + 1 >= questions.length) return finish()
    cancel()
    setAnswer('')
    setFeedback('')
    setError('')
    setDeadline(null)
    setIndex(index + 1)
  }

  const retry = () => {
    setError('')
    setAttempt((value) => value + 1)
  }

  const toggleMic = () => {
    micWanted.current = !micWanted.current
    setIsMicOn(micWanted.current)
    if (micWanted.current && deadline) startMic()
    else stopMic()
  }

  return {
    question, index, total: questions.length, answer, setAnswer, feedback, error, isIntro,
    isSubmitting, isMicOn, subtitle, isSpeaking, voiceGender,
    started: deadline !== null,
    // Before the clock starts, and after feedback, show the full time for the question.
    timeLeft: secondsLeft ?? question.timeLimit,
    submit, next, toggleMic, retry,
  }
}
