import { createSlice } from '@reduxjs/toolkit'

const userSlice = createSlice({
  name: 'user',
  // "checked" stays false until the first session check, so protected pages do not redirect too early.
  initialState: { userData: null, checked: false },
  reducers: {
    setUserData: (state, action) => {
      state.userData = action.payload
      state.checked = true
    },
  },
})

export const { setUserData } = userSlice.actions
export default userSlice.reducer
