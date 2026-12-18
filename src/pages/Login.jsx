import { useEffect, useRef, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/hooks.js'

function Login() {
  const { user, login, signup, loginWithGoogle, authError, isLoading } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const requestedPath = location.state?.from
  const returnPath =
    typeof requestedPath === 'string' && requestedPath.startsWith('/') && !requestedPath.startsWith('//')
      ? requestedPath
      : null
  const googleButtonRef = useRef(null)
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
  const [mode, setMode] = useState('signin')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (!googleClientId || !googleButtonRef.current) return undefined

    let active = true
    const renderGoogleButton = () => {
      if (!active || !googleButtonRef.current || !window.google?.accounts?.id) return

      googleButtonRef.current.replaceChildren()
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: async ({ credential }) => {
          setError('')
          try {
            const signedInUser = await loginWithGoogle(credential)
            navigate(returnPath || (signedInUser.role === 'admin' ? '/admin' : '/account'))
          } catch (signInError) {
            setError(
              signInError instanceof Error ? signInError.message : 'Google sign-in could not be completed.',
            )
          }
        },
      })
      window.google.accounts.id.renderButton(googleButtonRef.current, {
        theme: 'outline',
        size: 'large',
        shape: 'pill',
        text: 'continue_with',
        width: Math.min(460, googleButtonRef.current.clientWidth),
      })
    }

    let script = document.querySelector('script[data-plantora-google-identity]')
    if (!script && !window.google?.accounts?.id) {
      script = document.createElement('script')
      script.src = 'https://accounts.google.com/gsi/client'
      script.async = true
      script.defer = true
      script.dataset.plantoraGoogleIdentity = 'true'
      document.head.appendChild(script)
    }

    if (window.google?.accounts?.id) {
      renderGoogleButton()
    } else {
      script?.addEventListener('load', renderGoogleButton)
      script?.addEventListener(
        'error',
        () => setError('Google sign-in could not load. Check your connection and try again.'),
        { once: true },
      )
    }

    return () => {
      active = false
      script?.removeEventListener('load', renderGoogleButton)
    }
  }, [googleClientId, loginWithGoogle, navigate, returnPath])

  if (user) return <Navigate replace to={returnPath || (user.role === 'admin' ? '/admin' : '/account')} />

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      const signedInUser =
        mode === 'signup'
          ? await signup(name, email, password)
          : await login(email, password)
      navigate(returnPath || (signedInUser.role === 'admin' ? '/admin' : '/account'))
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Unable to continue. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const continueWithGoogle = async () => {
    setError('Set VITE_GOOGLE_CLIENT_ID in the frontend environment to enable Google sign-in.')
  }

  return (
    <main className="min-h-[75vh] bg-[#F3EFE6] px-5 pt-36 pb-20 text-[#1B2A22] sm:px-8">
      <section className="mx-auto max-w-[500px]">
        <h1 className="mt-4 font-display text-5xl font-medium sm:text-6xl">
          {mode === 'signin' ? 'Welcome back.' : 'Join Plantora.'}
        </h1>
        <p className="mt-4 font-sans text-sm leading-6 text-[#1B2A22]/65">
          {mode === 'signin' ? 'Sign in to tend to your account.' : 'Create an account for a more considered plant experience.'}
        </p>
        {authError && (
          <p aria-live="polite" className="mt-4 font-sans text-xs leading-5 text-[#8A3D32]">
            {authError}
          </p>
        )}

        <div className="mt-8 grid grid-cols-2 border-b border-[#1B2A22]/15">
          {[
            { id: 'signin', label: 'SIGN IN' },
            { id: 'signup', label: 'CREATE ACCOUNT' },
          ].map((tab) => (
            <button
              aria-pressed={mode === tab.id}
              className={`border-b pb-3 font-sans text-[10px] font-semibold tracking-[0.14em] transition-colors ${
                mode === tab.id ? 'border-[#1B2A22] text-[#1B2A22]' : 'border-transparent text-[#1B2A22]/45'
              }`}
              key={tab.id}
              onClick={() => {
                setMode(tab.id)
                setError('')
              }}
              type="button"
            >
              {tab.label}
            </button>
          ))}
        </div>

        <form className="mt-6 space-y-4" onSubmit={submit}>
          {mode === 'signup' && (
            <div>
              <label className="mb-2 block font-sans text-xs" htmlFor="login-name">Full name</label>
              <input
                autoComplete="name"
                className="h-12 w-full rounded-lg border border-[#1B2A22]/20 bg-white/25 px-4 font-sans text-sm outline-none transition-colors focus:border-[#1B2A22]/60"
                id="login-name"
                onChange={(event) => setName(event.target.value)}
                required
                value={name}
              />
            </div>
          )}
          <div>
            <label className="mb-2 block font-sans text-xs" htmlFor="login-email">Email address</label>
            <input
              autoComplete="email"
              className="h-12 w-full rounded-lg border border-[#1B2A22]/20 bg-white/25 px-4 font-sans text-sm outline-none transition-colors focus:border-[#1B2A22]/60"
              id="login-email"
              onChange={(event) => setEmail(event.target.value)}
              required
              type="email"
              value={email}
            />
          </div>
          <div>
            <label className="mb-2 block font-sans text-xs" htmlFor="login-password">Password</label>
            <input
              autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
              className="h-12 w-full rounded-lg border border-[#1B2A22]/20 bg-white/25 px-4 font-sans text-sm outline-none transition-colors focus:border-[#1B2A22]/60"
              id="login-password"
              onChange={(event) => setPassword(event.target.value)}
              required
              type="password"
              value={password}
            />
          </div>

          {error && (
            <p aria-live="polite" className="font-sans text-xs leading-5 text-[#8A3D32]">
              {error}
            </p>
          )}

          <button
            className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#1B2A22] px-5 font-sans text-[10px] font-semibold tracking-[0.16em] text-[#F3EFE6] transition-opacity hover:opacity-90 disabled:opacity-50"
            disabled={isSubmitting || isLoading}
            type="submit"
          >
            {isSubmitting || isLoading ? 'PLEASE WAIT' : mode === 'signin' ? 'SIGN IN' : 'CREATE ACCOUNT'}
            {!isSubmitting && !isLoading && <ArrowRight aria-hidden="true" size={14} />}
          </button>
        </form>

        <div className="my-5 flex items-center gap-4">
          <span className="h-px flex-1 bg-[#1B2A22]/15" />
          <span className="font-sans text-[10px] tracking-wide text-[#1B2A22]/45">OR</span>
          <span className="h-px flex-1 bg-[#1B2A22]/15" />
        </div>

        {googleClientId ? (
          <div aria-label="Continue with Google" className="flex justify-center" ref={googleButtonRef} />
        ) : (
          <button
            className="h-12 w-full rounded-full border border-[#1B2A22]/25 font-sans text-xs transition-colors hover:bg-white/30"
            onClick={continueWithGoogle}
            type="button"
          >
            Continue with Google
          </button>
        )}

        <p className="mt-6 text-center font-sans text-xs text-[#1B2A22]/60">
          Looking for plants?{' '}
          <Link className="underline underline-offset-4" to="/catalog">Explore the catalog</Link>
        </p>
      </section>
    </main>
  )
}

export default Login
