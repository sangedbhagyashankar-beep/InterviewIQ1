import { lazy, Suspense, useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { Route, Routes } from 'react-router-dom'
import { api } from './api'
import ProtectedRoute from './components/ProtectedRoute'
import Auth from './pages/Auth'
import Home from './pages/Home'
import { setUserData } from './redux/userSlice'

// These pages pull in charts and speech code, so they load only when opened.
const InterviewPage = lazy(() => import('./pages/InterviewPage'))
const InterviewHistory = lazy(() => import('./pages/InterviewHistory'))
const InterviewReport = lazy(() => import('./pages/InterviewReport'))
const Credits = lazy(() => import('./pages/Credits'))

const protect = (page) => <ProtectedRoute>{page}</ProtectedRoute>

function App() {
  const dispatch = useDispatch()

  useEffect(() => {
    api.get('/user/current-user')
      .then((result) => dispatch(setUserData(result.data)))
      .catch(() => dispatch(setUserData(null)))
  }, [dispatch])

  return (
    <Suspense fallback={<p className='min-h-screen flex items-center justify-center text-gray-500'>Loading...</p>}>
      <Routes>
        <Route path='/' element={<Home />} />
        <Route path='/auth' element={<Auth />} />
        <Route path='/interview' element={protect(<InterviewPage />)} />
        <Route path='/history' element={protect(<InterviewHistory />)} />
        <Route path='/credits' element={protect(<Credits />)} />
        <Route path='/report/:id' element={protect(<InterviewReport />)} />
        <Route path='*' element={<Home />} />
      </Routes>
    </Suspense>
  )
}

export default App
