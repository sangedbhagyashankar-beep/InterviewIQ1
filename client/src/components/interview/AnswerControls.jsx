import { motion } from "motion/react"
import { BsArrowRight } from 'react-icons/bs'
import { FaMicrophone, FaMicrophoneSlash } from 'react-icons/fa'

function AnswerControls({ feedback, isLast, canSubmit, isSubmitting, isMicOn, onToggleMic, onSubmit, onNext }) {
  if (feedback) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className='mt-6 bg-emerald-50 border border-emerald-200 p-5 rounded-2xl shadow-sm'>
        <p className='text-emerald-700 font-medium mb-4'>{feedback}</p>
        <button onClick={onNext} disabled={isSubmitting}
          className='w-full bg-gradient-to-r from-emerald-600 to-teal-500 text-white py-3 rounded-xl shadow-md hover:opacity-90 transition flex items-center justify-center gap-1'>
          {isLast ? 'Finish Interview' : 'Next Question'} <BsArrowRight size={18} />
        </button>
      </motion.div>
    )
  }

  return (
    <div className='flex items-center gap-4 mt-6'>
      <motion.button onClick={onToggleMic} whileTap={{ scale: 0.9 }}
        aria-label={isMicOn ? 'Turn microphone off' : 'Turn microphone on'}
        className='w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center rounded-full bg-black text-white shadow-lg'>
        {isMicOn ? <FaMicrophone size={20} /> : <FaMicrophoneSlash size={20} />}
      </motion.button>
      <motion.button onClick={onSubmit} disabled={!canSubmit || isSubmitting} whileTap={{ scale: 0.95 }}
        className='flex-1 bg-gradient-to-r from-emerald-600 to-teal-500 text-white py-3 sm:py-4 rounded-2xl shadow-lg hover:opacity-90 transition font-semibold disabled:opacity-60'>
        {isSubmitting ? 'Submitting...' : 'Submit Answer'}
      </motion.button>
    </div>
  )
}

export default AnswerControls
