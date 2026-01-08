import { cookies } from 'next/headers';

export async function requireAuth() {
  // Auth is API-cookie based; we validate by calling /auth/me from server components when needed.
  // This helper is intentionally small; pages do redirect client-side if unauthenticated.
  return cookies();
}
