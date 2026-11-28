import { neon } from '@neondatabase/serverless';
import { and, asc, eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/neon-http';
import { INITIAL_PARTNERS, type Partner } from '../data/partners.ts';
import * as schema from './schema.ts';
import { partners, type PartnerRow } from './schema.ts';

type NeonDb = ReturnType<typeof drizzle<typeof schema>>;

let cachedDb: NeonDb | null = null;
let cachedConnectionString: string | null = null;
let schemaInitPromise: Promise<void> | null = null;

// Fallback in-memory catalog when DATABASE_URL has not been configured yet
const memoryPartners: Partner[] = INITIAL_PARTNERS.map((p) => ({ ...p }));

export function getDatabaseUrl(): string | null {
  const raw = process.env.DATABASE_URL?.trim();
  if (!raw || raw === '""' || raw.startsWith('MY_')) {
    return null;
  }
  if (!raw.startsWith('postgres://') && !raw.startsWith('postgresql://')) {
    return null;
  }
  return raw;
}

export function isNeonConfigured(): boolean {
  return getDatabaseUrl() !== null;
}

function getDb(): NeonDb | null {
  const url = getDatabaseUrl();
  if (!url) return null;

  if (!cachedDb || cachedConnectionString !== url) {
    const sqlClient = neon(url);
    cachedDb = drizzle(sqlClient, { schema });
    cachedConnectionString = url;
    schemaInitPromise = null;
  }
  return cachedDb;
}

async function ensureSchemaAndSeed(): Promise<void> {
  const url = getDatabaseUrl();
  const db = getDb();
  if (!url || !db) return;

  if (!schemaInitPromise) {
    schemaInitPromise = (async () => {
      const sqlClient = neon(url);
      await sqlClient`
        CREATE TABLE IF NOT EXISTS partners (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          role TEXT NOT NULL,
          short_role TEXT NOT NULL,
          badge_text TEXT NOT NULL,
          badge_icon TEXT NOT NULL,
          description TEXT NOT NULL,
          full_bio TEXT NOT NULL,
          whatsapp TEXT NOT NULL,
          instagram TEXT NOT NULL,
          email TEXT NOT NULL,
          avatar_url TEXT NOT NULL,
          cover_url TEXT NOT NULL,
          featured_video_title TEXT NOT NULL,
          featured_video_subtitle TEXT NOT NULL,
          featured_video_duration TEXT NOT NULL,
          videos JSONB NOT NULL,
          gallery JSONB NOT NULL,
          services JSONB NOT NULL,
          is_custom BOOLEAN NOT NULL DEFAULT FALSE,
          created_at TIMESTAMP NOT NULL DEFAULT NOW()
        )
      `;

      const existing = await db.select({ id: partners.id }).from(partners).limit(1);
      if (existing.length === 0) {
        await db
          .insert(partners)
          .values(
            INITIAL_PARTNERS.map((p) => ({
              id: p.id,
              name: p.name,
              role: p.role,
              shortRole: p.shortRole,
              badgeText: p.badgeText,
              badgeIcon: p.badgeIcon,
              description: p.description,
              fullBio: p.fullBio,
              whatsapp: p.whatsapp,
              instagram: p.instagram,
              email: p.email,
              avatarUrl: p.avatarUrl,
              coverUrl: p.coverUrl,
              featuredVideoTitle: p.featuredVideoTitle,
              featuredVideoSubtitle: p.featuredVideoSubtitle,
              featuredVideoDuration: p.featuredVideoDuration,
              videos: p.videos,
              gallery: p.gallery,
              services: p.services,
              isCustom: false,
            }))
          )
          .onConflictDoNothing();
      }
    })().catch((err) => {
      schemaInitPromise = null;
      throw err;
    });
  }

  await schemaInitPromise;
}

function mapRowToPartner(row: PartnerRow): Partner {
  return {
    id: row.id,
    name: row.name,
    role: row.role,
    shortRole: row.shortRole,
    badgeText: row.badgeText,
    badgeIcon: row.badgeIcon,
    description: row.description,
    fullBio: row.fullBio,
    whatsapp: row.whatsapp,
    instagram: row.instagram,
    email: row.email,
    avatarUrl: row.avatarUrl,
    coverUrl: row.coverUrl,
    featuredVideoTitle: row.featuredVideoTitle,
    featuredVideoSubtitle: row.featuredVideoSubtitle,
    featuredVideoDuration: row.featuredVideoDuration,
    videos: Array.isArray(row.videos) ? row.videos : [],
    gallery: Array.isArray(row.gallery) ? row.gallery : [],
    services: Array.isArray(row.services) ? row.services : [],
    isCustom: row.isCustom,
  };
}

export async function listPartnersFromDb(): Promise<Partner[]> {
  const db = getDb();
  if (!db) {
    return memoryPartners;
  }

  try {
    await ensureSchemaAndSeed();
    const rows = await db
      .select()
      .from(partners)
      .orderBy(asc(partners.createdAt));
    return rows.map(mapRowToPartner);
  } catch (error) {
    console.error('Failed to query partners from Neon:', error);
    throw new Error('Não foi possível carregar os parceiros do banco de dados.', {
      cause: error,
    });
  }
}

export async function createPartnerInDb(input: Partner): Promise<Partner> {
  const db = getDb();
  if (!db) {
    const saved = { ...input, isCustom: true };
    memoryPartners.push(saved);
    return saved;
  }

  try {
    await ensureSchemaAndSeed();
    const [inserted] = await db
      .insert(partners)
      .values({
        id: input.id,
        name: input.name,
        role: input.role,
        shortRole: input.shortRole,
        badgeText: input.badgeText,
        badgeIcon: input.badgeIcon,
        description: input.description,
        fullBio: input.fullBio,
        whatsapp: input.whatsapp,
        instagram: input.instagram,
        email: input.email,
        avatarUrl: input.avatarUrl,
        coverUrl: input.coverUrl,
        featuredVideoTitle: input.featuredVideoTitle,
        featuredVideoSubtitle: input.featuredVideoSubtitle,
        featuredVideoDuration: input.featuredVideoDuration,
        videos: input.videos,
        gallery: input.gallery,
        services: input.services,
        isCustom: true,
      })
      .returning();

    return mapRowToPartner(inserted);
  } catch (error) {
    console.error('Failed to insert partner in Neon:', error);
    throw new Error('Não foi possível salvar o parceiro no banco de dados.', {
      cause: error,
    });
  }
}

export async function deleteCustomPartnerInDb(id: string): Promise<boolean> {
  const db = getDb();
  if (!db) {
    const idx = memoryPartners.findIndex((p) => p.id === id && p.isCustom);
    if (idx === -1) return false;
    memoryPartners.splice(idx, 1);
    return true;
  }

  try {
    await ensureSchemaAndSeed();
    const deleted = await db
      .delete(partners)
      .where(and(eq(partners.id, id), eq(partners.isCustom, true)))
      .returning({ id: partners.id });
    return deleted.length > 0;
  } catch (error) {
    console.error('Failed to delete partner in Neon:', error);
    throw new Error('Não foi possível remover o parceiro do banco de dados.', {
      cause: error,
    });
  }
}
