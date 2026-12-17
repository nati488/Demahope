import type { MetadataRoute } from 'next';
import { getAllArticles, getAllProjects, getAllPropertiesWithDetails } from '../src/db/queries.ts';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.APP_URL || 'http://localhost:3000';

  const staticRoutes = [
    '',
    '/properties',
    '/projects',
    '/services',
    '/about',
    '/team',
    '/insights',
    '/contact',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: route === '' ? 1 : 0.8,
  }));

  try {
    const [props, projs, arts] = await Promise.all([
      getAllPropertiesWithDetails(),
      getAllProjects(),
      getAllArticles(),
    ]);

    const propRoutes = props.map((p) => ({
      url: `${baseUrl}/properties/${p.slug}`,
      lastModified: new Date(p.updatedAt),
      changeFrequency: 'daily' as const,
      priority: 0.9,
    }));

    const projRoutes = projs.map((p) => ({
      url: `${baseUrl}/projects/${p.slug}`,
      lastModified: new Date(p.createdAt),
      changeFrequency: 'monthly' as const,
      priority: 0.75,
    }));

    const artRoutes = arts.map((a) => ({
      url: `${baseUrl}/insights/${a.slug}`,
      lastModified: new Date(a.createdAt),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    }));

    return [...staticRoutes, ...propRoutes, ...projRoutes, ...artRoutes];
  } catch {
    return staticRoutes;
  }
}
