import { useSelector } from 'react-redux'
import { Navigate } from 'react-router-dom'

function ProtectedRoute({ children }) {
  const { userData, checked } = useSelector((state) => state.user)
  if (!checked) return <p className='min-h-screen flex items-center justify-center text-gray-500'>Loading...</p>
  return userData ? children : <Navigate to='/auth' replace />
}

export default ProtectedRoute
