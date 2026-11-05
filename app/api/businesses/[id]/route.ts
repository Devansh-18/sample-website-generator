import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, handleApiError } from '@/lib/auth/api-guard';
import { UpdateBusinessInputSchema } from '@/lib/contracts/business.contract';
import { BusinessService } from '@/lib/services/business.service';

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(
  _req: NextRequest,
  context: RouteContext
): Promise<NextResponse> {
  try {
    const session = await requireAuth();
    const { id } = await context.params;

    const business = await BusinessService.getBusinessById(id, {
      userId: session.userId,
      role: session.role,
    });

    return NextResponse.json({ business });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PUT(
  req: NextRequest,
  context: RouteContext
): Promise<NextResponse> {
  try {
    const session = await requireAuth();
    const { id } = await context.params;
    const body = await req.json();

    const parsed = UpdateBusinessInputSchema.safeParse(body);
    if (!parsed.success) {
      const issue = parsed.error.issues?.[0]?.message || 'Invalid update payload';
      return NextResponse.json({ error: issue }, { status: 400 });
    }

    const updated = await BusinessService.updateBusiness(
      id,
      {
        userId: session.userId,
        role: session.role,
      },
      parsed.data
    );

    return NextResponse.json({ business: updated });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  _req: NextRequest,
  context: RouteContext
): Promise<NextResponse> {
  try {
    const session = await requireAuth();
    const { id } = await context.params;

    await BusinessService.deleteBusiness(id, {
      userId: session.userId,
      role: session.role,
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    return handleApiError(err);
  }
}

