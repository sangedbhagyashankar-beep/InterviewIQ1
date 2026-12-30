function Stat({ label, value }) {
  return (
    <div>
      <p className='text-2xl font-bold text-emerald-600'>{value}</p>
      <p className='text-xs text-gray-500'>{label}</p>
    </div>
  )
}

// Shows where the user stands across interviews and what to practise next.
function ProgressSummary({ progress }) {
  if (!progress?.completed) return null
  const { completed, averageScore, bestScore, change, skills, focus } = progress

  return (
    <section aria-label='Your progress' className='bg-white rounded-2xl shadow-md border border-gray-100 p-6 mb-6 space-y-5'>
      <div className='grid grid-cols-2 sm:grid-cols-4 gap-4'>
        <Stat label='Completed' value={completed} />
        <Stat label='Average score' value={`${averageScore}/10`} />
        <Stat label='Best score' value={`${bestScore}/10`} />
        <Stat label='Since last interview' value={change === null ? '—' : `${change > 0 ? '+' : ''}${change}`} />
      </div>
      {focus && (
        <div className='bg-emerald-50 border border-emerald-200 rounded-xl p-4'>
          <p className='font-semibold text-gray-800'>
            {focus.skill ? `Practise next: ${focus.skill} (${skills[focus.skill]}/10)` : 'Practise next'}
          </p>
          <p className='text-sm text-gray-600 mt-1'>{focus.tip}</p>
        </div>
      )}
    </section>
  )
}

export default ProgressSummary
