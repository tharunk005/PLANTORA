import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from './contexts.js'
import { apiRequest } from '../lib/api.js'

function responseUser(response) {
  if (!response || !Object.hasOwn(response, 'user')) {
    throw new Error('The API returned an invalid sign-in response.')
  }
  return response.user
}

async function fetchCurrentUser() {
  return responseUser(await apiRequest('/api/auth/me'))
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [authError, setAuthError] = useState('')

  const refreshUser = useCallback(async () => {
    try {
      const currentUser = await fetchCurrentUser()
      setUser(currentUser)
      setAuthError('')
      return currentUser
    } catch (error) {
      setUser(null)
      setAuthError(error instanceof Error ? error.message : 'Unable to check your sign-in status.')
      throw error
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    fetchCurrentUser()
      .then((currentUser) => {
        if (!active) return
        setUser(currentUser)
        setAuthError('')
      })
      .catch((error) => {
        if (!active) return
        setUser(null)
        setAuthError(error instanceof Error ? error.message : 'Unable to check your sign-in status.')
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const login = useCallback(async (email, password) => {
    const response = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: { email, password },
    })
    const signedInUser = responseUser(response)
    setUser(signedInUser)
    setAuthError('')
    return signedInUser
  }, [])

  const signup = useCallback(async (name, email, password) => {
    const response = await apiRequest('/api/auth/signup', {
      method: 'POST',
      body: { name, email, password },
    })
    const signedUpUser = responseUser(response)
    setUser(signedUpUser)
    setAuthError('')
    return signedUpUser
  }, [])

  const loginWithGoogle = useCallback(async (credential) => {
    if (typeof credential !== 'string' || !credential) {
      throw new Error('Google did not return an ID token. Please try again.')
    }
    const response = await apiRequest('/api/auth/google', {
      method: 'POST',
      body: { credential },
    })
    const signedInUser = responseUser(response)
    setUser(signedInUser)
    setAuthError('')
    return signedInUser
  }, [])

  const logout = useCallback(async () => {
    await apiRequest('/api/auth/logout', { method: 'POST' })
    setUser(null)
    setAuthError('')
  }, [])

  const updateUser = useCallback((profile) => {
    setUser((current) => (current ? { ...current, ...profile } : current))
  }, [])

  const value = useMemo(
    () => ({
      user,
      isLoading,
      authError,
      login,
      signup,
      loginWithGoogle,
      logout,
      refreshUser,
      updateUser,
    }),
    [user, isLoading, authError, login, signup, loginWithGoogle, logout, refreshUser, updateUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
