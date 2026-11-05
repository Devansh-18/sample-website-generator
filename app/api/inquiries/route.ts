import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongoose';
import { Business } from '@/models/Business';
import { Inquiry } from '@/models/Inquiry';
import { CreateInquiryInputSchema } from '@/lib/contracts/inquiry.contract';

export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    const body = await req.json();
    const parsed = CreateInquiryInputSchema.safeParse(body);
    if (!parsed.success) {
      const issue = parsed.error.issues?.[0]?.message || 'Invalid inquiry form data';
      return NextResponse.json({ error: issue }, { status: 400 });
    }

    await connectToDatabase();
    const business = await Business.findOne({ slug: parsed.data.businessSlug.toLowerCase().trim() });
    if (!business) {
      return NextResponse.json({ error: 'Business not found' }, { status: 404 });
    }

    const inquiry = new Inquiry({
      businessId: business._id,
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone,
      message: parsed.data.message,
      status: 'new',
    });

    await inquiry.save();

    return NextResponse.json({ success: true, message: 'Inquiry received successfully' }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to submit inquiry';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

