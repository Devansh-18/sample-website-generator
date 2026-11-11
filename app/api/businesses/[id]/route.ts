import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, handleApiError } from '@/lib/auth/api-guard';
import {
  UpdateBusinessInputSchema,
  HomeContentSchema,
  AboutContentSchema,
  BusinessCatalogSchema,
} from '@/lib/contracts/business.contract';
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

    const [home, about, catalog] = await Promise.all([
      BusinessService.getHomeContent(id),
      BusinessService.getAboutContent(id),
      BusinessService.getCatalog(id),
    ]);

    return NextResponse.json({ business, home, about, catalog });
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

    let savedHome = null;
    let savedAbout = null;
    let savedCatalog = null;

    if (body.home) {
      const parsedHome = HomeContentSchema.safeParse(body.home);
      if (parsedHome.success) {
        savedHome = await BusinessService.updateHomeContent(id, parsedHome.data);
      } else {
        return NextResponse.json(
          { error: parsedHome.error.issues?.[0]?.message || 'Invalid home content payload' },
          { status: 400 }
        );
      }
    }

    if (body.about) {
      const parsedAbout = AboutContentSchema.safeParse(body.about);
      if (parsedAbout.success) {
        savedAbout = await BusinessService.updateAboutContent(id, parsedAbout.data);
      } else {
        return NextResponse.json(
          { error: parsedAbout.error.issues?.[0]?.message || 'Invalid about content payload' },
          { status: 400 }
        );
      }
    }

    if (body.catalog) {
      const parsedCatalog = BusinessCatalogSchema.safeParse(body.catalog);
      if (parsedCatalog.success) {
        savedCatalog = await BusinessService.updateCatalog(id, parsedCatalog.data);
      } else {
        return NextResponse.json(
          { error: parsedCatalog.error.issues?.[0]?.message || 'Invalid catalog payload' },
          { status: 400 }
        );
      }
    }

    return NextResponse.json({
      business: updated,
      home: savedHome,
      about: savedAbout,
      catalog: savedCatalog,
    });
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

