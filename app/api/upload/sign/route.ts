import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, handleApiError } from '@/lib/auth/api-guard';
import { MediaSignRequestSchema } from '@/lib/contracts/media.contract';
import { MediaService } from '@/lib/services/media.service';

export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    await requireAuth();
    const body = await req.json();

    const parsed = MediaSignRequestSchema.safeParse(body);
    if (!parsed.success) {
      const issue = parsed.error.issues?.[0]?.message || 'Invalid upload parameters';
      return NextResponse.json({ error: issue }, { status: 400 });
    }

    const signatureData = MediaService.generateUploadSignature(parsed.data);
    return NextResponse.json(signatureData);
  } catch (err) {
    return handleApiError(err);
  }
}

