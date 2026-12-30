import { useState } from 'react'
import { FaArrowLeft } from 'react-icons/fa'
import { useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { api, errorMessage } from '../api'
import { setUserData } from '../redux/userSlice'

function Credits() {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { userData } = useSelector((state) => state.user)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const claim = async () => {
    setLoading(true)
    setMessage('')
    setError('')
    try {
      const { data } = await api.post('/credits/claim')
      dispatch(setUserData(data.user))
      setMessage(data.message)
    } catch (err) {
      setError(errorMessage(err, 'Could not claim credits'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='min-h-screen bg-gradient-to-br from-gray-50 to-emerald-50 py-16 px-6'>
      <div className='max-w-md mx-auto'>
        <button onClick={() => navigate('/')} aria-label='Back to home' className='mb-6 p-3 rounded-full bg-white shadow hover:shadow-md transition'>
          <FaArrowLeft className='text-gray-600' />
        </button>

        <div className='bg-white rounded-3xl shadow-md border border-gray-200 p-8 text-center'>
          <h1 className='text-3xl font-bold text-gray-800'>Free Credits</h1>
          <p className='text-gray-500 mt-3'>Claim 150 credits every 24 hours. No payment needed.</p>
          <p className='text-4xl font-bold text-emerald-600 mt-8'>{userData?.credits ?? 0}</p>
          <p className='text-gray-500 text-sm'>Your credits (one interview costs 50)</p>

          {message && <p role='status' className='text-emerald-700 text-sm mt-6'>{message}</p>}
          {error && <p role='alert' className='text-red-600 text-sm mt-6'>{error}</p>}

          <button onClick={claim} disabled={loading}
            className='w-full mt-6 py-3 rounded-xl font-semibold bg-emerald-600 text-white hover:opacity-90 transition disabled:opacity-60'>
            {loading ? 'Please wait...' : 'Claim free credits'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default Credits
