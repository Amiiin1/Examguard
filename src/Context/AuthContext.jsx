import { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)

const USERS_KEY = 'examguard_users'
const SESSION_KEY = 'examguard_session'

const readJSON = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readJSON(SESSION_KEY, null))

  const startSession = (account) => {
    // Never keep the password in the session
    const session = {
      id: account.id,
      name: account.name,
      email: account.email,
      role: account.role,
    }
    localStorage.setItem(SESSION_KEY, JSON.stringify(session))
    setUser(session)
  }

  const signup = async ({ name, email, password, role }) => {
    await wait(600)
    const users = readJSON(USERS_KEY, [])
    const cleanEmail = email.trim().toLowerCase()

    if (users.some((u) => u.email === cleanEmail)) {
      throw new Error('An account with this email already exists.')
    }

    const newUser = {
      id: `user_${Date.now()}`,
      name: name.trim(),
      email: cleanEmail,
      password, // DEMO ONLY: a real backend must hash passwords
      role, // 'student' or 'instructor'
    }

    localStorage.setItem(USERS_KEY, JSON.stringify([...users, newUser]))
    startSession(newUser)
  }

  const login = async ({ email, password }) => {
    await wait(600)
    const users = readJSON(USERS_KEY, [])
    const cleanEmail = email.trim().toLowerCase()

    const found = users.find((u) => u.email === cleanEmail)
    if (!found || found.password !== password) {
      throw new Error('Incorrect email or password.')
    }
    startSession(found)
  }

  const logout = () => {
    localStorage.removeItem(SESSION_KEY)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>')
  return context
}