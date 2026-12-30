import { useState } from 'react'
import { motion } from "motion/react"
import { FaUserTie, FaBriefcase } from "react-icons/fa"
import { useDispatch, useSelector } from 'react-redux'
import { api, errorMessage } from '../api'
import { setUserData } from '../redux/userSlice'
import ResumeUpload from './interview/ResumeUpload'
import SetupIntro from './interview/SetupIntro'

function Step1SetUp({ onStart }) {
    const { userData } = useSelector((state) => state.user)
    const dispatch = useDispatch()
    const [role, setRole] = useState("")
    const [experience, setExperience] = useState("")
    const [mode, setMode] = useState("Technical")
    const [resumeFile, setResumeFile] = useState(null)
    const [analysis, setAnalysis] = useState(null)
    const [analyzing, setAnalyzing] = useState(false)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")

    const handleAnalyze = async () => {
        if (!resumeFile || analyzing) return
        setAnalyzing(true)
        setError("")
        const formData = new FormData()
        formData.append("resume", resumeFile)
        try {
            const { data } = await api.post("/interview/resume", formData)
            setRole(data.role || role)
            setExperience(data.experience || experience)
            setAnalysis(data)
        } catch (err) {
            setError(errorMessage(err, "Could not analyze the resume"))
        } finally {
            setAnalyzing(false)
        }
    }

    const handleStart = async () => {
        setLoading(true)
        setError("")
        try {
            const { projects, skills, resumeText } = analysis ?? {}
            const { data } = await api.post("/interview/generate-questions", { role, experience, mode, projects, skills, resumeText })
            if (userData) dispatch(setUserData({ ...userData, credits: data.creditsLeft }))
            onStart(data)
        } catch (err) {
            setError(errorMessage(err, "Could not start the interview"))
            setLoading(false)
        }
    }

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
            className='min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200 px-4'>

            <div className='w-full max-w-6xl bg-white rounded-3xl shadow-2xl grid md:grid-cols-2 overflow-hidden'>
                <SetupIntro />

                <motion.div
                    initial={{ x: 80, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ duration: 0.7 }}
                    className="p-6 sm:p-12 bg-white">

                    <h2 className='text-3xl font-bold text-gray-800 mb-8'>Interview Setup</h2>

                    <div className='space-y-6'>
                        <div className='relative'>
                            <FaUserTie className='absolute top-4 left-4 text-gray-400' />

                            <input type='text' placeholder='Enter role'
                                className='w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none transition'
                                onChange={(e) => setRole(e.target.value)} value={role} />
                        </div>


                        <div className='relative'>
                            <FaBriefcase className='absolute top-4 left-4 text-gray-400' />

                            <input type='text' placeholder='Experience (e.g. 2 years)'
                                className='w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none transition'
                                onChange={(e) => setExperience(e.target.value)} value={experience} />



                        </div>

                        <select value={mode}
                            onChange={(e) => setMode(e.target.value)}
                            className='w-full py-3 px-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none transition'>

                            <option value="Technical">Technical Interview</option>
                            <option value="HR">HR Interview</option>

                        </select>

                        <ResumeUpload resumeFile={resumeFile} analysis={analysis} analyzing={analyzing}
                            onPick={setResumeFile} onAnalyze={handleAnalyze} />

                        {error && <p role="alert" className="text-red-600 text-sm">{error}</p>}

                        <motion.button
                        onClick={handleStart}
                            disabled={!role || !experience || loading}
                            whileHover={{ scale: 1.03 }}
                            whileTap={{ scale: 0.95 }}
                            className='w-full disabled:bg-gray-600 bg-green-600 hover:bg-green-700 text-white py-3 rounded-full text-lg font-semibold transition duration-300 shadow-md'>
                            {loading ? "Starting...":"Start Interview"}


                        </motion.button>
                    </div>
                </motion.div>
            </div>
        </motion.div>
    )
}

export default Step1SetUp
