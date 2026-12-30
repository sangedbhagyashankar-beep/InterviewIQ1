import { FaArrowLeft } from 'react-icons/fa'
import { useNavigate } from 'react-router-dom'
import OverallScore from './report/OverallScore'
import QuestionBreakdown from './report/QuestionBreakdown'
import ScoreTrend from './report/ScoreTrend'
import SkillBars from './report/SkillBars'

function Step3Report({ report }) {
  const navigate = useNavigate()
  const { finalScore = 0, confidence = 0, communication = 0, correctness = 0, questionWiseScore = [] } = report

  const chartData = questionWiseScore.map((question, index) => ({ name: `Q${index + 1}`, score: question.score || 0 }))
  const skills = [
    { label: "Confidence", value: confidence },
    { label: "Communication", value: communication },
    { label: "Correctness", value: correctness },
  ]

  // The PDF library is large, so it is downloaded only when the button is used.
  const handleDownload = async () => {
    const { downloadReportPdf } = await import('../utils/reportPdf')
    downloadReportPdf(report)
  }

  return (
    <div className='min-h-screen bg-linear-to-br from-gray-50 to-green-50 px-4 sm:px-6 lg:px-10 py-8'>
      <div className='mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4'>
        <div className='md:mb-10 w-full flex items-start gap-4 flex-wrap'>
          <button
            onClick={() => navigate("/history")}
            className='mt-1 p-3 rounded-full bg-white shadow hover:shadow-md transition'><FaArrowLeft className='text-gray-600' /></button>

          <div>
            <h1 className='text-3xl font-bold flex-nowrap text-gray-800'>
              Interview Analytics Dashboard
            </h1>
            <p className='text-gray-500 mt-2'>
              AI-powered performance insights
            </p>

          </div>
        </div>

        <button onClick={handleDownload} className='bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-xl shadow-md transition-all duration-300 font-semibold text-sm sm:text-base text-nowrap'>Download PDF</button>
      </div>


      <div className='grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8'>
        <div className='space-y-6'>
          <OverallScore score={finalScore} />
          <SkillBars skills={skills} />
        </div>

        <div className='lg:col-span-2 space-y-6'>
          <ScoreTrend data={chartData} />
          <QuestionBreakdown questions={questionWiseScore} />
        </div>
      </div>
    </div>
  )
}

export default Step3Report
