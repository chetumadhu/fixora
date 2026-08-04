import { createContext, useContext, useState } from 'react'
import api from '../api/axios'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('fixora_user')
    return stored ? JSON.parse(stored) : null
  })

  const login = async (email, password) => {
    const { data } = await api.post('/api/auth/login', { email, password })
    localStorage.setItem('fixora_token', data.access_token)
    const userObj = { name: data.name, role: data.role, user_id: data.user_id }
    localStorage.setItem('fixora_user', JSON.stringify(userObj))
    setUser(userObj)
    return userObj
  }

  const registerCustomer = async (payload) => {
    const { data } = await api.post('/api/auth/register/customer', payload)
    localStorage.setItem('fixora_token', data.access_token)
    const userObj = { name: data.name, role: data.role, user_id: data.user_id }
    localStorage.setItem('fixora_user', JSON.stringify(userObj))
    setUser(userObj)
    return userObj
  }

  const registerTechnician = async (payload) => {
    const { data } = await api.post('/api/auth/register/technician', payload)
    return data
  }

  const logout = () => {
    localStorage.removeItem('fixora_token')
    localStorage.removeItem('fixora_user')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, registerCustomer, registerTechnician, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
