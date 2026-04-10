import { SignJWT, jwtVerify } from 'jose'

export const DOCS_SESSION_COOKIE = 'doxxy_docs'

export function isDocsPasswordConfigured(): boolean {
  return Boolean(process.env.DOCS_PASSWORD_HASH?.trim())
}

function encoderSecret(): Uint8Array {
  const raw = process.env.DOCS_SESSION_SECRET || process.env.PAYLOAD_SECRET || ''
  return new TextEncoder().encode(raw)
}

export async function createDocsSessionToken(): Promise<string> {
  return new SignJWT({ scope: 'docs-reader' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(encoderSecret())
}

export async function verifyDocsSessionToken(token: string): Promise<boolean> {
  try {
    await jwtVerify(token, encoderSecret())
    return true
  } catch {
    return false
  }
}
