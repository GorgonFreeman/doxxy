'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import React, { useState } from 'react'

export function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  return (
    <form
      className="loginForm"
      onSubmit={async (e) => {
        e.preventDefault()
        setError(null)
        setPending(true)
        try {
          const res = await fetch('/api/auth/docs-login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ password }),
          })
          const data = (await res.json()) as { error?: string; skipped?: boolean }
          if (!res.ok) {
            setError(data.error || 'Could not sign in')
            return
          }
          const next = searchParams.get('next') || '/docs'
          router.push(next.startsWith('/') ? next : '/docs')
          router.refresh()
        } finally {
          setPending(false)
        }
      }}
    >
      <label className="loginLabel" htmlFor="site-password">
        Password
      </label>
      <input
        autoComplete="current-password"
        className="loginInput"
        id="site-password"
        onChange={(e) => setPassword(e.target.value)}
        type="password"
        value={ password }
      />
      {error ? <p className="loginError">{error}</p> : null}
      <button className="loginSubmit" disabled={ pending } type="submit">
        {pending ? 'Signing in…' : 'Continue'}
      </button>
    </form>
  )
}
