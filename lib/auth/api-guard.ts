import { NextResponse } from 'next/server';
import { getSessionFromCookie } from '@/lib/auth/session';
import { AuthSessionPayload } from '@/lib/contracts/auth.contract';

export async function requireAuth(): Promise<AuthSessionPayload> {
  const session = await getSessionFromCookie();
  if (!session) {
    throw new AuthError('Authentication required. Please log in.', 401);
  }
  return session;
}

export async function requireSuperAdmin(): Promise<AuthSessionPayload> {
  const session = await requireAuth();
  if (session.role !== 'super_admin') {
    throw new AuthError('Forbidden: Super Admin privileges required.', 403);
  }
  return session;
}

export class AuthError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 401) {
    super(message);
    this.name = 'AuthError';
    this.statusCode = statusCode;
  }
}

export function handleApiError(error: unknown): NextResponse {
  if (error instanceof AuthError) {
    return NextResponse.json({ error: error.message }, { status: error.statusCode });
  }

  const message = error instanceof Error ? error.message : 'Internal Server Error';
  const status = message.includes('not found') ? 404 : message.includes('already in use') ? 409 : 400;

  return NextResponse.json({ error: message }, { status });
}

