import { NextResponse } from 'next/server';
import { requireAuth, handleApiError } from '@/lib/auth/api-guard';

export async function GET(): Promise<NextResponse> {
  try {
    const session = await requireAuth();
    return NextResponse.json({ user: session });
  } catch (err) {
    return handleApiError(err);
  }
}

