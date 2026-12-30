import { useState } from 'react'
import { BsRobot } from 'react-icons/bs'
import { useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { api, errorMessage } from '../api'
import { setUserData } from '../redux/userSlice'

const inputStyle = 'w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-green-500'

function Auth({ isModel = false }) {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [isRegister, setIsRegister] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value })

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      const path = isRegister ? '/auth/register' : '/auth/login'
      const result = await api.post(path, form)
      dispatch(setUserData(result.data))
      if (!isModel) navigate('/', { replace: true })
    } catch (err) {
      setError(errorMessage(err, 'Cannot reach the server'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={isModel ? 'w-full py-4' : 'min-h-screen bg-[#f3f3f3] flex items-center justify-center px-6'}>
      <form onSubmit={handleSubmit} className='w-full max-w-md bg-white p-8 rounded-3xl shadow-2xl border border-gray-200 space-y-4'>
        <div className='flex items-center justify-center gap-3'>
          <div className='bg-black text-white p-2 rounded-lg'><BsRobot size={18} /></div>
          <h2 className='font-semibold text-lg'>InterviewIQ.AI</h2>
        </div>
        <h1 className='text-2xl font-semibold text-center'>{isRegister ? 'Create your account' : 'Sign in'}</h1>

        {isRegister && <input name='name' placeholder='Name' required maxLength={60} value={form.name} onChange={update} className={inputStyle} />}
        <input name='email' type='email' placeholder='Email' required value={form.email} onChange={update} className={inputStyle} />
        <input name='password' type='password' placeholder='Password (8+ characters)' required minLength={8} value={form.password} onChange={update} className={inputStyle} />

        {error && <p role='alert' className='text-red-600 text-sm'>{error}</p>}

        <button type='submit' disabled={loading} className='w-full py-3 bg-black text-white rounded-full disabled:bg-gray-500'>
          {loading ? 'Please wait...' : isRegister ? 'Register' : 'Sign in'}
        </button>
        <button type='button' onClick={() => { setIsRegister(!isRegister); setError('') }} className='w-full text-sm text-gray-600'>
          {isRegister ? 'Already have an account? Sign in' : 'New here? Create an account'}
        </button>
      </form>
    </div>
  )
}

export default Auth
