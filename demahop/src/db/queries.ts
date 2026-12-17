import { asc, desc, eq, ne } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { db } from './index.ts';
import {
  articles,
  contactInquiries,
  projects,
  properties,
  propertyCategories,
  propertyImages,
  teamMembers,
  viewingRequests,
} from './schema.ts';
import { ensureSeeded } from './seed.ts';

const CACHE_TTL_MS = 60_000;

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const globalForCatalogCache = globalThis as unknown as {
  __demahopCatalogCache?: Map<string, CacheEntry<unknown>>;
};

const catalogCache =
  globalForCatalogCache.__demahopCatalogCache ?? new Map<string, CacheEntry<unknown>>();
if (!globalForCatalogCache.__demahopCatalogCache) {
  globalForCatalogCache.__demahopCatalogCache = catalogCache;
}

async function cachedCatalogRead<T>(key: string, fetcher: () => Promise<T>): Promise<T> {
  const now = Date.now();
  const hit = catalogCache.get(key) as CacheEntry<T> | undefined;
  if (hit && hit.expiresAt > now) {
    return hit.value;
  }

  const value = await fetcher();
  catalogCache.set(key, { value, expiresAt: now + CACHE_TTL_MS });
  return value;
}

export function invalidateCatalogCache() {
  catalogCache.clear();
  try {
    revalidatePath('/', 'layout');
  } catch {
    // Ignore when called outside Next.js request context
  }
}

export async function getAllCategories() {
  return cachedCatalogRead('categories:all', async () => {
    try {
      await ensureSeeded();
      return await db
        .select()
        .from(propertyCategories)
        .orderBy(asc(propertyCategories.sortOrder));
    } catch (error) {
      console.error('Database query failed (getAllCategories):', error);
      throw new Error('Unable to load property categories.', { cause: error });
    }
  });
}

export async function getAllPropertiesWithDetails() {
  return cachedCatalogRead('properties:all', async () => {
    try {
      await ensureSeeded();
      const [rows, cats, imgs] = await Promise.all([
        db.select().from(properties).orderBy(desc(properties.featured), desc(properties.createdAt)),
        db.select().from(propertyCategories),
        db.select().from(propertyImages).orderBy(asc(propertyImages.sortOrder)),
      ]);

      const catMap = new Map(cats.map((c) => [c.id, c]));
      const imgMap = new Map<number, typeof imgs>();
      for (const img of imgs) {
        const list = imgMap.get(img.propertyId) ?? [];
        list.push(img);
        imgMap.set(img.propertyId, list);
      }

      return rows.map((p) => {
        const cat = p.categoryId ? catMap.get(p.categoryId) : null;
        return {
          ...p,
          categoryName: cat?.name ?? p.propertyType,
          categorySlug: cat?.slug ?? null,
          images: imgMap.get(p.id) ?? [],
        };
      });
    } catch (error) {
      console.error('Database query failed (getAllPropertiesWithDetails):', error);
      throw new Error('Unable to load properties.', { cause: error });
    }
  });
}

export async function getPropertyBySlug(slug: string) {
  return cachedCatalogRead(`property:${slug}`, async () => {
    try {
      await ensureSeeded();
      const rows = await db
        .select()
        .from(properties)
        .where(eq(properties.slug, slug))
        .limit(1);

      if (rows.length === 0) return null;
      const prop = rows[0];

      const [catRows, imgs, similarRows] = await Promise.all([
        prop.categoryId
          ? db
              .select()
              .from(propertyCategories)
              .where(eq(propertyCategories.id, prop.categoryId))
              .limit(1)
          : Promise.resolve([]),
        db
          .select()
          .from(propertyImages)
          .where(eq(propertyImages.propertyId, prop.id))
          .orderBy(asc(propertyImages.sortOrder)),
        db
          .select()
          .from(properties)
          .where(ne(properties.id, prop.id))
          .orderBy(desc(properties.featured))
          .limit(3),
      ]);

      return {
        ...prop,
        categoryName: catRows[0]?.name ?? prop.propertyType,
        categorySlug: catRows[0]?.slug ?? null,
        images: imgs,
        similar: similarRows.filter(
          (s) => s.status !== 'Sold' && s.status !== 'Rented'
        ),
      };
    } catch (error) {
      console.error('Database query failed (getPropertyBySlug):', error);
      throw new Error('Unable to load property details.', { cause: error });
    }
  });
}

export async function getAllProjects() {
  return cachedCatalogRead('projects:all', async () => {
    try {
      await ensureSeeded();
      return await db
        .select()
        .from(projects)
        .orderBy(desc(projects.featured), desc(projects.createdAt));
    } catch (error) {
      console.error('Database query failed (getAllProjects):', error);
      throw new Error('Unable to load architectural projects.', { cause: error });
    }
  });
}

export async function getProjectBySlug(slug: string) {
  return cachedCatalogRead(`project:${slug}`, async () => {
    try {
      await ensureSeeded();
      const rows = await db
        .select()
        .from(projects)
        .where(eq(projects.slug, slug))
        .limit(1);
      if (rows.length === 0) return null;

      const related = await db
        .select()
        .from(projects)
        .where(ne(projects.id, rows[0].id))
        .limit(2);

      return {
        ...rows[0],
        related,
      };
    } catch (error) {
      console.error('Database query failed (getProjectBySlug):', error);
      throw new Error('Unable to load project details.', { cause: error });
    }
  });
}

export async function getAllTeamMembers() {
  return cachedCatalogRead('team:all', async () => {
    try {
      await ensureSeeded();
      return await db
        .select()
        .from(teamMembers)
        .orderBy(asc(teamMembers.sortOrder), asc(teamMembers.id));
    } catch (error) {
      console.error('Database query failed (getAllTeamMembers):', error);
      throw new Error('Unable to load team members.', { cause: error });
    }
  });
}

export async function getAllArticles() {
  return cachedCatalogRead('articles:all', async () => {
    try {
      await ensureSeeded();
      return await db
        .select()
        .from(articles)
        .orderBy(desc(articles.featured), desc(articles.createdAt));
    } catch (error) {
      console.error('Database query failed (getAllArticles):', error);
      throw new Error('Unable to load journal articles.', { cause: error });
    }
  });
}

export async function getArticleBySlug(slug: string) {
  return cachedCatalogRead(`article:${slug}`, async () => {
    try {
      await ensureSeeded();
      const rows = await db
        .select()
        .from(articles)
        .where(eq(articles.slug, slug))
        .limit(1);
      if (rows.length === 0) return null;

      const related = await db
        .select()
        .from(articles)
        .where(ne(articles.id, rows[0].id))
        .limit(2);

      return {
        ...rows[0],
        related,
      };
    } catch (error) {
      console.error('Database query failed (getArticleBySlug):', error);
      throw new Error('Unable to load article.', { cause: error });
    }
  });
}

export async function getAllInquiriesAndViewings() {
  try {
    await ensureSeeded();
    const [inquiries, viewings] = await Promise.all([
      db.select().from(contactInquiries).orderBy(desc(contactInquiries.createdAt)),
      db.select().from(viewingRequests).orderBy(desc(viewingRequests.createdAt)),
    ]);
    return { inquiries, viewings };
  } catch (error) {
    console.error('Database query failed (getAllInquiriesAndViewings):', error);
    throw new Error('Unable to load inquiries.', { cause: error });
  }
}
