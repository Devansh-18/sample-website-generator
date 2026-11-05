import { NextRequest, NextResponse } from 'next/server';
import { requireSuperAdmin, handleApiError } from '@/lib/auth/api-guard';
import { CreateAdminInputSchema } from '@/lib/contracts/auth.contract';
import { AuthService } from '@/lib/services/auth.service';

export async function GET(): Promise<NextResponse> {
  try {
    const session = await requireSuperAdmin();
    const admins = await AuthService.listAllAdmins(session);
    return NextResponse.json({ admins });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    const session = await requireSuperAdmin();
    const body = await req.json();
    const parsed = CreateAdminInputSchema.safeParse(body);
    if (!parsed.success) {
      const issue = parsed.error.issues?.[0]?.message || 'Invalid admin data';
      return NextResponse.json({ error: issue }, { status: 400 });
    }

    const created = await AuthService.createAdmin(session, parsed.data);
    return NextResponse.json({ admin: created }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}

