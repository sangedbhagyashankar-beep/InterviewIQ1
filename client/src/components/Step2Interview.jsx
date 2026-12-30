import { useRef } from 'react'
import { useInterview } from '../hooks/useInterview'
import AnswerControls from './interview/AnswerControls'
import InterviewerPanel from './interview/InterviewerPanel'

function Step2Interview({ interviewData, onFinish }) {
  const videoRef = useRef(null)
  const interview = useInterview({ interviewData, onFinish, videoRef })
  const { question, index, total, feedback, error, started, isIntro } = interview

  return (
    <div className='min-h-screen bg-linear-to-br from-emerald-50 via-white to-teal-100 flex items-center justify-center p-4 sm:p-6'>
      <div className='w-full max-w-350 min-h-[80vh] bg-white rounded-3xl shadow-2xl border border-gray-200 flex flex-col lg:flex-row overflow-hidden'>
        <InterviewerPanel videoRef={videoRef} voiceGender={interview.voiceGender} subtitle={interview.subtitle}
          isSpeaking={interview.isSpeaking} timeLeft={interview.timeLeft} timeLimit={question.timeLimit}
          number={index + 1} total={total} />

        <div className='flex-1 flex flex-col p-4 sm:p-6 md:p-8'>
          <h2 className='text-xl sm:text-2xl font-bold text-emerald-600 mb-6'>AI Smart Interview</h2>

          {!isIntro && (
            <div className='mb-6 bg-gray-50 p-4 sm:p-6 rounded-2xl border border-gray-200 shadow-sm'>
              <p className='text-xs sm:text-sm text-gray-400 mb-2'>Question {index + 1} of {total}</p>
              <p className='text-base sm:text-lg font-semibold text-gray-800 leading-relaxed'>{question.question}</p>
            </div>
          )}

          <textarea
            aria-label='Your answer'
            placeholder='Type your answer here...'
            maxLength={3000}
            readOnly={Boolean(feedback)}
            value={interview.answer}
            onChange={(event) => interview.setAnswer(event.target.value)}
            className='flex-1 min-h-40 bg-gray-100 p-4 sm:p-6 rounded-2xl resize-none outline-none border border-gray-200 focus:ring-2 focus:ring-emerald-500 transition text-gray-800' />

          {error && (
            <p role='alert' className='text-red-600 text-sm mt-3'>
              {error} {!started && <button onClick={interview.retry} className='underline'>Retry</button>}
            </p>
          )}

          <AnswerControls feedback={feedback} isLast={index + 1 === total} canSubmit={started}
            isSubmitting={interview.isSubmitting} isMicOn={interview.isMicOn}
            onToggleMic={interview.toggleMic} onSubmit={interview.submit} onNext={interview.next} />
        </div>
      </div>
    </div>
  )
}

export default Step2Interview
