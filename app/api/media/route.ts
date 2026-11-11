import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, handleApiError } from '@/lib/auth/api-guard';
import { CreateMediaInputSchema } from '@/lib/contracts/media.contract';
import { MediaService } from '@/lib/services/media.service';

export async function GET(req: NextRequest): Promise<NextResponse> {
  try {
    const session = await requireAuth();
    const businessType = req.nextUrl.searchParams.get('businessType') || undefined;

    const mediaList = await MediaService.listMedia(
      {
        userId: session.userId,
        role: session.role,
      },
      businessType
    );
    return NextResponse.json({ media: mediaList });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    const session = await requireAuth();
    const body = await req.json();

    const parsed = CreateMediaInputSchema.safeParse(body);
    if (!parsed.success) {
      const issue = parsed.error.issues?.[0]?.message || 'Invalid media payload';
      return NextResponse.json({ error: issue }, { status: 400 });
    }

    const recorded = await MediaService.recordUploadedMedia(
      {
        userId: session.userId,
        role: session.role,
      },
      parsed.data
    );

    return NextResponse.json({ media: recorded }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(req: NextRequest): Promise<NextResponse> {
  try {
    const session = await requireAuth();
    const id = req.nextUrl.searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Media ID is required' }, { status: 400 });
    }

    await MediaService.deleteMediaById(id, {
      userId: session.userId,
      role: session.role,
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    return handleApiError(err);
  }
}
