import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminRequest } from '../../../../src/lib/auth-server.ts';
import {
  getAllArticles,
  getAllCategories,
  getAllInquiriesAndViewings,
  getAllProjects,
  getAllPropertiesWithDetails,
  getAllTeamMembers,
} from '../../../../src/db/queries.ts';

export async function GET(req: NextRequest) {
  const admin = await verifyAdminRequest(req);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const [
      propertiesList,
      categories,
      projectsList,
      teamList,
      articlesList,
      { inquiries, viewings },
    ] = await Promise.all([
      getAllPropertiesWithDetails(),
      getAllCategories(),
      getAllProjects(),
      getAllTeamMembers(),
      getAllArticles(),
      getAllInquiriesAndViewings(),
    ]);

    const availableCount = propertiesList.filter(
      (p) => p.status === 'Available'
    ).length;
    const soldOrRentedCount = propertiesList.filter(
      (p) => p.status === 'Sold' || p.status === 'Rented'
    ).length;

    return NextResponse.json({
      admin,
      stats: {
        totalProperties: propertiesList.length,
        availableProperties: availableCount,
        soldOrRentedProperties: soldOrRentedCount,
        totalInquiries: inquiries.length,
        pendingViewings: viewings.filter((v) => v.status === 'Pending').length,
        totalViewings: viewings.length,
      },
      properties: propertiesList,
      categories,
      projects: projectsList,
      team: teamList,
      articles: articlesList,
      inquiries,
      viewings,
    });
  } catch (error) {
    console.error('Failed to load admin overview:', error);
    return NextResponse.json(
      { error: 'Unable to load dashboard data.' },
      { status: 500 }
    );
  }
}
