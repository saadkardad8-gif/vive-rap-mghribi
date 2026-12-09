import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { api, post } from './api.js'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined) // undefined : on ne sait pas encore

  const refresh = useCallback(() => api('/auth/me').then((d) => setUser(d.user), () => setUser(null)), [])
  useEffect(() => { refresh() }, [refresh])

  const login = async (body) => setUser((await post('/auth/login', body)).user)
  const register = async (body) => setUser((await post('/auth/register', body)).user)
  const logout = async () => {
    await post('/auth/logout')
    setUser(null)
  }

  return <AuthContext value={{ user, login, register, logout, refresh }}>{children}</AuthContext>
}
