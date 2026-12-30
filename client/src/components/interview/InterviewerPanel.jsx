import femaleVideo from '../../assets/videos/female-ai.mp4'
import maleVideo from '../../assets/videos/male-ai.mp4'
import Timer from '../Timer'

function InterviewerPanel({ videoRef, voiceGender, subtitle, isSpeaking, timeLeft, timeLimit, number, total }) {
  const source = voiceGender === 'male' ? maleVideo : femaleVideo

  return (
    <div className='w-full lg:w-[35%] bg-white flex flex-col items-center p-6 space-y-6 border-r border-gray-200'>
      <div className='w-full max-w-md rounded-2xl overflow-hidden shadow-xl'>
        <video key={source} src={source} ref={videoRef} muted playsInline preload='auto' className='w-full h-auto object-cover' />
      </div>

      {subtitle && (
        <div className='w-full max-w-md bg-gray-50 border border-gray-200 rounded-xl p-4 shadow-sm'>
          <p className='text-gray-700 text-sm sm:text-base font-medium text-center leading-relaxed'>{subtitle}</p>
        </div>
      )}

      <div className='w-full max-w-md bg-white border border-gray-200 rounded-2xl shadow-md p-6 space-y-5'>
        <div className='flex justify-between items-center'>
          <span className='text-sm text-gray-500'>Interview Status</span>
          {isSpeaking && <span className='text-sm font-semibold text-emerald-600'>AI Speaking</span>}
        </div>
        <div className='h-px bg-gray-200' />
        <div className='flex justify-center'>
          <Timer timeLeft={timeLeft} totalTime={timeLimit} />
        </div>
        <div className='h-px bg-gray-200' />
        <div className='grid grid-cols-2 gap-6 text-center'>
          <div>
            <p className='text-2xl font-bold text-emerald-600'>{number}</p>
            <p className='text-xs text-gray-400'>Current question</p>
          </div>
          <div>
            <p className='text-2xl font-bold text-emerald-600'>{total}</p>
            <p className='text-xs text-gray-400'>Total questions</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default InterviewerPanel
