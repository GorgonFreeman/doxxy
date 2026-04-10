import bcrypt from 'bcryptjs'
import { NextResponse } from 'next/server'

import { createDocsSessionToken, DOCS_SESSION_COOKIE, isDocsPasswordConfigured } from '@/lib/docs-auth/session'

export async function POST(req: Request) {
  if (!isDocsPasswordConfigured()) {
    return NextResponse.json({ ok: true, skipped: true })
  }

  let body: { password?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const password = body.password
  if (!password || typeof password !== 'string') {
    return NextResponse.json({ error: 'Password required' }, { status: 400 })
  }

  const hash = process.env.DOCS_PASSWORD_HASH as string
  const match = await bcrypt.compare(password, hash)
  if (!match) {
    return NextResponse.json({ error: 'Incorrect password' }, { status: 401 })
  }

  const token = await createDocsSessionToken()
  const res = NextResponse.json({ ok: true })
  res.cookies.set(DOCS_SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  })
  return res
}
