import { boolean, jsonb, pgTable, text, timestamp } from 'drizzle-orm/pg-core';
import type { PartnerMediaItem } from '../data/partners.ts';

export const partners = pgTable('partners', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  role: text('role').notNull(),
  shortRole: text('short_role').notNull(),
  badgeText: text('badge_text').notNull(),
  badgeIcon: text('badge_icon').notNull(),
  description: text('description').notNull(),
  fullBio: text('full_bio').notNull(),
  whatsapp: text('whatsapp').notNull(),
  instagram: text('instagram').notNull(),
  email: text('email').notNull(),
  avatarUrl: text('avatar_url').notNull(),
  coverUrl: text('cover_url').notNull(),
  featuredVideoTitle: text('featured_video_title').notNull(),
  featuredVideoSubtitle: text('featured_video_subtitle').notNull(),
  featuredVideoDuration: text('featured_video_duration').notNull(),
  videos: jsonb('videos').$type<PartnerMediaItem[]>().notNull(),
  gallery: jsonb('gallery').$type<PartnerMediaItem[]>().notNull(),
  services: jsonb('services').$type<string[]>().notNull(),
  isCustom: boolean('is_custom').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export type PartnerRow = typeof partners.$inferSelect;
export type NewPartnerRow = typeof partners.$inferInsert;
