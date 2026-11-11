import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, handleApiError } from '@/lib/auth/api-guard';
import { BusinessService } from '@/lib/services/business.service';

/**
 * GET /api/catalog/categories
 * Multi-tenant category suggestion endpoint:
 * Returns distinct catalog category names previously used by the requesting tenant.
 * Super admins can see all; regular admins strictly see their own categories.
 */
export async function GET(req: NextRequest): Promise<NextResponse> {
  try {
    const session = await requireAuth();

    const categories = await BusinessService.listCatalogCategories({
      userId: session.userId,
      role: session.role,
    });

    return NextResponse.json({ categories });
  } catch (err) {
    return handleApiError(err);
  }
}

