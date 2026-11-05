import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, handleApiError } from '@/lib/auth/api-guard';
import { CreateBusinessInputSchema } from '@/lib/contracts/business.contract';
import { BusinessService } from '@/lib/services/business.service';

export async function GET(): Promise<NextResponse> {
  try {
    const session = await requireAuth();
    const businesses = await BusinessService.listBusinesses({
      userId: session.userId,
      role: session.role,
    });
    return NextResponse.json({ businesses });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    const session = await requireAuth();
    const body = await req.json();
    const parsed = CreateBusinessInputSchema.safeParse(body);
    if (!parsed.success) {
      const issue = parsed.error.issues?.[0]?.message || 'Invalid business payload';
      return NextResponse.json({ error: issue }, { status: 400 });
    }

    const business = await BusinessService.createBusiness(
      {
        userId: session.userId,
        role: session.role,
      },
      parsed.data
    );

    return NextResponse.json({ business }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}

