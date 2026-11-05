import { NextRequest, NextResponse } from 'next/server';
import { LoginInputSchema } from '@/lib/contracts/auth.contract';
import { AuthService } from '@/lib/services/auth.service';
import { setAuthCookie } from '@/lib/auth/session';
import { handleApiError } from '@/lib/auth/api-guard';

export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    const body = await req.json();
    const parsed = LoginInputSchema.safeParse(body);
    if (!parsed.success) {
      const issue = parsed.error.issues?.[0]?.message || 'Invalid input';
      return NextResponse.json({ error: issue }, { status: 400 });
    }

    const { user, token } = await AuthService.login(parsed.data);
    await setAuthCookie(token);

    return NextResponse.json({ user });
  } catch (err) {
    return handleApiError(err);
  }
}

