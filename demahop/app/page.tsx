import {
  getAllArticles,
  getAllCategories,
  getAllProjects,
  getAllPropertiesWithDetails,
} from '../src/db/queries.ts';
import { HomeClientSections } from '../components/HomeClientSections';

export const revalidate = 60;

export default async function HomePage() {
  const [allProperties, categories, projects, articles] = await Promise.all([
    getAllPropertiesWithDetails(),
    getAllCategories(),
    getAllProjects(),
    getAllArticles(),
  ]);

  const properties = allProperties.filter(
    (p) => p.status !== 'Sold' && p.status !== 'Rented'
  );

  return (
    <HomeClientSections
      properties={properties.map((p) => ({
        id: p.id,
        slug: p.slug,
        title: p.title,
        subtitle: p.subtitle,
        listingType: p.listingType,
        propertyType: p.propertyType,
        status: p.status,
        price: p.price,
        currency: p.currency,
        location: p.location,
        bedrooms: p.bedrooms,
        bathrooms: p.bathrooms,
        areaSqm: p.areaSqm,
        heroImage: p.heroImage,
        categoryName: p.categoryName,
      }))}
      categories={categories}
      projects={projects.map((proj) => ({
        id: proj.id,
        slug: proj.slug,
        title: proj.title,
        location: proj.location,
        category: proj.category,
        completionStatus: proj.completionStatus,
        completionYear: proj.completionYear,
        totalUnits: proj.totalUnits,
        heroImage: proj.heroImage,
        summary: proj.summary,
      }))}
      articles={articles.map((art) => ({
        id: art.id,
        slug: art.slug,
        title: art.title,
        category: art.category,
        excerpt: art.excerpt,
        coverImage: art.coverImage,
        readTimeMinutes: art.readTimeMinutes,
        publishedAt: art.publishedAt,
      }))}
    />
  );
}
