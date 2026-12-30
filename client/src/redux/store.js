import { configureStore } from '@reduxjs/toolkit'
import userReducer from './userSlice'

export const createStore = () => configureStore({ reducer: { user: userReducer } })

export default createStore()
