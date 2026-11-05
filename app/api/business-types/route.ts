import { NextResponse } from 'next/server';
import { requireAuth, handleApiError } from '@/lib/auth/api-guard';
import { connectToDatabase } from '@/lib/db/mongoose';
import { BusinessType } from '@/models/BusinessType';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await connectToDatabase();
    const types = await BusinessType.find({}).sort({ name: 1 }).lean().exec();
    const mapped = types.map((t) => ({
      id: t._id.toString(),
      name: t.name,
      slug: t.slug,
    }));
    return NextResponse.json({
      businessTypes: mapped,
      types: mapped,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: Request) {
  try {
    await requireAuth();
    await connectToDatabase();

    const body = await req.json();
    const name = body?.name?.trim();

    if (!name || name.length < 2) {
      return NextResponse.json(
        { error: 'Business type name must be at least 2 characters long' },
        { status: 400 }
      );
    }

    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

    const existing = await BusinessType.findOne({
      $or: [{ name: { $regex: new RegExp(`^${name}$`, 'i') } }, { slug }],
    });

    if (existing) {
      return NextResponse.json(
        { error: `Business type "${name}" already exists.` },
        { status: 409 }
      );
    }

    const created = new BusinessType({ name, slug });
    await created.save();

    const payload = {
      id: created._id.toString(),
      name: created.name,
      slug: created.slug,
    };

    return NextResponse.json(
      {
        businessType: payload,
        type: payload,
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
