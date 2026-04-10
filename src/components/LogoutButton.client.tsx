'use client'

import { useRouter } from 'next/navigation'
import React, { useState } from 'react'

export function LogoutButton({ visible }: { visible: boolean }) {
  const router = useRouter()
  const [pending, setPending] = useState(false)

  if (!visible) {
    return null
  }

  return (
    <button
      className="docLogout"
      disabled={ pending }
      onClick={async () => {
        setPending(true)
        try {
          await fetch('/api/auth/docs-logout', { method: 'POST' })
          router.push('/login')
          router.refresh()
        } finally {
          setPending(false)
        }
      }}
      type="button"
    >
      Sign out
    </button>
  )
}
