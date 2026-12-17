import { relations } from 'drizzle-orm';
import {
  boolean,
  doublePrecision,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export interface FloorPlanSpec {
  level: string;
  areaSqm: number;
  rooms: string[];
  description: string;
}

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name'),
  role: text('role').notNull().default('viewer'), // 'admin' | 'editor' | 'viewer'
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const propertyCategories = pgTable('property_categories', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  description: text('description').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
});

export const properties = pgTable('properties', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  subtitle: text('subtitle').notNull(),
  categoryId: integer('category_id').references(() => propertyCategories.id, {
    onDelete: 'set null',
  }),
  listingType: text('listing_type').notNull().default('sale'), // 'sale' | 'rent'
  propertyType: text('property_type').notNull(), // 'Villa' | 'Penthouse' | 'Estate' | 'Residence'
  status: text('status').notNull().default('Available'), // 'Available' | 'Reserved' | 'Sold' | 'Rented'
  price: integer('price').notNull(),
  currency: text('currency').notNull().default('USD'),
  location: text('location').notNull(),
  neighborhood: text('neighborhood').notNull(),
  city: text('city').notNull(),
  country: text('country').notNull(),
  latitude: doublePrecision('latitude').notNull(),
  longitude: doublePrecision('longitude').notNull(),
  bedrooms: integer('bedrooms').notNull(),
  bathrooms: integer('bathrooms').notNull(),
  areaSqm: integer('area_sqm').notNull(),
  lotSqm: integer('lot_sqm'),
  yearBuilt: integer('year_built'),
  architect: text('architect'),
  featured: boolean('featured').notNull().default(false),
  summary: text('summary').notNull(),
  description: text('description').notNull(),
  amenities: jsonb('amenities').$type<string[]>().notNull().default([]),
  highlights: jsonb('highlights').$type<string[]>().notNull().default([]),
  floorPlans: jsonb('floor_plans').$type<FloorPlanSpec[]>().notNull().default([]),
  heroImage: text('hero_image').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const propertyImages = pgTable('property_images', {
  id: serial('id').primaryKey(),
  propertyId: integer('property_id')
    .references(() => properties.id, { onDelete: 'cascade' })
    .notNull(),
  url: text('url').notNull(),
  caption: text('caption').notNull(),
  altText: text('alt_text').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
});

export const projects = pgTable('projects', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  location: text('location').notNull(),
  category: text('category').notNull(),
  completionStatus: text('completion_status').notNull(), // 'Completed' | 'In Development' | 'Upcoming'
  completionYear: text('completion_year').notNull(),
  totalUnits: integer('total_units').notNull(),
  architect: text('architect').notNull(),
  heroImage: text('hero_image').notNull(),
  galleryImages: jsonb('gallery_images').$type<string[]>().notNull().default([]),
  summary: text('summary').notNull(),
  description: text('description').notNull(),
  details: jsonb('details').$type<Record<string, string>>().notNull().default({}),
  featured: boolean('featured').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const teamMembers = pgTable('team_members', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  role: text('role').notNull(),
  department: text('department').notNull(),
  bio: text('bio').notNull(),
  portraitUrl: text('portrait_url'),
  email: text('email'),
  linkedinUrl: text('linkedin_url'),
  sortOrder: integer('sort_order').notNull().default(0),
  isPlaceholder: boolean('is_placeholder').notNull().default(true),
});

export const articles = pgTable('articles', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  category: text('category').notNull(), // 'Architecture & Design' | 'Market Insights' | 'Property Guides' | 'Company News'
  excerpt: text('excerpt').notNull(),
  content: text('content').notNull(),
  coverImage: text('cover_image').notNull(),
  authorName: text('author_name').notNull(),
  authorRole: text('author_role').notNull(),
  readTimeMinutes: integer('read_time_minutes').notNull().default(5),
  publishedAt: text('published_at').notNull(),
  featured: boolean('featured').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const contactInquiries = pgTable('contact_inquiries', {
  id: serial('id').primaryKey(),
  referenceCode: text('reference_code').notNull().unique(),
  fullName: text('full_name').notNull(),
  email: text('email').notNull(),
  phone: text('phone').notNull(),
  inquiryType: text('inquiry_type').notNull(), // 'Property Inquiry' | 'Viewing Appointment' | 'Advisory & Acquisition' | 'General Business'
  propertySlug: text('property_slug'),
  propertyTitle: text('property_title'),
  preferredContact: text('preferred_contact').notNull().default('Email'),
  message: text('message').notNull(),
  privacyConsent: boolean('privacy_consent').notNull().default(true),
  status: text('status').notNull().default('New'), // 'New' | 'In Review' | 'Responded' | 'Archived'
  internalNotes: text('internal_notes'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const viewingRequests = pgTable('viewing_requests', {
  id: serial('id').primaryKey(),
  referenceCode: text('reference_code').notNull().unique(),
  propertyId: integer('property_id').references(() => properties.id, {
    onDelete: 'set null',
  }),
  propertySlug: text('property_slug').notNull(),
  propertyTitle: text('property_title').notNull(),
  fullName: text('full_name').notNull(),
  email: text('email').notNull(),
  phone: text('phone').notNull(),
  preferredDate: text('preferred_date').notNull(),
  preferredTime: text('preferred_time').notNull(),
  viewingType: text('viewing_type').notNull().default('Private In-Person'),
  notes: text('notes'),
  status: text('status').notNull().default('Pending'), // 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled'
  internalNotes: text('internal_notes'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const propertyCategoriesRelations = relations(propertyCategories, ({ many }) => ({
  properties: many(properties),
}));

export const propertiesRelations = relations(properties, ({ one, many }) => ({
  category: one(propertyCategories, {
    fields: [properties.categoryId],
    references: [propertyCategories.id],
  }),
  images: many(propertyImages),
  viewingRequests: many(viewingRequests),
}));

export const propertyImagesRelations = relations(propertyImages, ({ one }) => ({
  property: one(properties, {
    fields: [propertyImages.propertyId],
    references: [properties.id],
  }),
}));

export const viewingRequestsRelations = relations(viewingRequests, ({ one }) => ({
  property: one(properties, {
    fields: [viewingRequests.propertyId],
    references: [properties.id],
  }),
}));
