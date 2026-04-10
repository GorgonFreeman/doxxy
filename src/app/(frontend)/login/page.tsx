import React, { Suspense } from 'react'

import { LoginForm } from '@/components/LoginForm.client'

export const metadata = {
  title: 'Sign in — Doxxy',
}

export default function LoginPage() {
  return (
    <div className="loginPage">
      <div className="loginCard">
        <h1 className="loginTitle">Documentation</h1>
        <p className="loginHint">Enter the site password to continue.</p>
        <Suspense fallback={ <p className="loginHint">Loading…</p> }>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  )
}
