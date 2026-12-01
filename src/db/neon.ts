import { neon } from '@neondatabase/serverless';
import { asc, eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/neon-http';
import {
  INITIAL_PARTNERS,
  type Partner,
  type PartnerMediaItem,
} from '../data/partners.ts';
import * as schema from './schema.ts';
import { partners, type PartnerRow } from './schema.ts';

type NeonDb = ReturnType<typeof drizzle<typeof schema>>;

const DEFAULT_NEON_REST_URL =
  'https://ep-rapid-wind-bdr0dqvi.apirest.c-8.us-east-2.aws.neon.tech/neondb/rest/v1';

let cachedDb: NeonDb | null = null;
let cachedConnectionString: string | null = null;
let schemaInitPromise: Promise<void> | null = null;

// Fallback in-memory catalog when database credentials have not been configured yet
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

function getNeonRestConfig(
  userJwt?: string
): { baseUrl: string; token: string } | null {
  const envToken = process.env.NEON_DATA_API_TOKEN?.trim();
  const token =
    userJwt?.trim() ||
    (envToken && envToken !== '""' && !envToken.startsWith('MY_')
      ? envToken
      : '');
  if (!token) {
    return null;
  }

  const rawUrl = process.env.NEON_REST_API_URL?.trim() || DEFAULT_NEON_REST_URL;
  try {
    const parsed = new URL(rawUrl);
    if (
      parsed.protocol !== 'https:' ||
      !parsed.hostname.endsWith('.neon.tech')
    ) {
      return null;
    }
    return {
      baseUrl: rawUrl.replace(/\/+$/, ''),
      token,
    };
  } catch {
    return null;
  }
}

export function isNeonConfigured(): boolean {
  return getDatabaseUrl() !== null || getNeonRestConfig() !== null;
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

interface RestPartnerRow {
  id: string;
  name: string;
  role: string;
  short_role: string;
  badge_text: string;
  badge_icon: string;
  description: string;
  full_bio: string;
  whatsapp: string;
  instagram: string;
  email: string;
  avatar_url: string;
  cover_url: string;
  featured_video_title: string;
  featured_video_subtitle: string;
  featured_video_duration: string;
  videos: PartnerMediaItem[];
  gallery: PartnerMediaItem[];
  services: string[];
  is_custom: boolean;
}

function mapPartnerToRestRow(p: Partner, isCustom: boolean): RestPartnerRow {
  return {
    id: p.id,
    name: p.name,
    role: p.role,
    short_role: p.shortRole,
    badge_text: p.badgeText,
    badge_icon: p.badgeIcon,
    description: p.description,
    full_bio: p.fullBio,
    whatsapp: p.whatsapp,
    instagram: p.instagram,
    email: p.email,
    avatar_url: p.avatarUrl,
    cover_url: p.coverUrl,
    featured_video_title: p.featuredVideoTitle,
    featured_video_subtitle: p.featuredVideoSubtitle,
    featured_video_duration: p.featuredVideoDuration,
    videos: p.videos,
    gallery: p.gallery,
    services: p.services,
    is_custom: isCustom,
  };
}

function mapRestRowToPartner(row: RestPartnerRow): Partner {
  return {
    id: row.id,
    name: row.name,
    role: row.role,
    shortRole: row.short_role,
    badgeText: row.badge_text,
    badgeIcon: row.badge_icon,
    description: row.description,
    fullBio: row.full_bio,
    whatsapp: row.whatsapp,
    instagram: row.instagram,
    email: row.email,
    avatarUrl: row.avatar_url,
    coverUrl: row.cover_url,
    featuredVideoTitle: row.featured_video_title,
    featuredVideoSubtitle: row.featured_video_subtitle,
    featuredVideoDuration: row.featured_video_duration,
    videos: Array.isArray(row.videos) ? row.videos : [],
    gallery: Array.isArray(row.gallery) ? row.gallery : [],
    services: Array.isArray(row.services) ? row.services : [],
    isCustom: Boolean(row.is_custom),
  };
}

export class NeonRestError extends Error {
  statusCode: number;
  code?: string;

  constructor(statusCode: number, message: string, code?: string) {
    super(message);
    this.name = 'NeonRestError';
    this.statusCode = statusCode;
    this.code = code;
  }
}

function formatNeonRestError(
  status: number,
  rawBody: string
): NeonRestError {
  let code: string | undefined;
  let pgMessage = '';
  try {
    const parsed = JSON.parse(rawBody) as {
      code?: string;
      message?: string;
      details?: string;
      hint?: string;
    };
    code = parsed.code;
    pgMessage = parsed.message || '';
  } catch {
    pgMessage = rawBody;
  }

  if (status === 401 || code === 'PGRST301' || code === 'PGRST302') {
    return new NeonRestError(
      401,
      'Sessão Neon expirada ou inválida. Faça login novamente na aba Parceiros.',
      code
    );
  }

  if (status === 404 || code === 'PGRST205') {
    return new NeonRestError(
      404,
      'A tabela "partners" não foi encontrada no seu banco Neon atual. Crie a tabela no Neon SQL Editor.',
      code
    );
  }

  if (status === 403 || code === '42501') {
    return new NeonRestError(
      403,
      'Permissão negada no Neon Data API. Libere SELECT, INSERT e DELETE na tabela "partners" para a role authenticated.',
      code
    );
  }

  if (status === 409 || code === '23505') {
    return new NeonRestError(
      409,
      'Já existe um parceiro cadastrado com este identificador.',
      code
    );
  }

  const detail = pgMessage ? ` (${pgMessage.slice(0, 140)})` : '';
  return new NeonRestError(
    status >= 400 && status < 500 ? status : 502,
    `Erro na Neon Data API (${status})${detail}`,
    code
  );
}

async function neonRestRequest<T>(
  config: { baseUrl: string; token: string },
  pathAndQuery: string,
  init?: RequestInit
): Promise<T> {
  const response = await fetch(`${config.baseUrl}${pathAndQuery}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.token}`,
      ...(init?.headers ?? {}),
    },
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => '');
    throw formatNeonRestError(response.status, errorText);
  }

  const text = await response.text();
  return (text ? JSON.parse(text) : null) as T;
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

export async function listPartnersFromDb(userJwt?: string): Promise<Partner[]> {
  const db = getDb();
  if (db) {
    try {
      await ensureSchemaAndSeed();
      const rows = await db
        .select()
        .from(partners)
        .orderBy(asc(partners.createdAt));
      return rows.map(mapRowToPartner);
    } catch (error) {
      console.error('Failed to query partners from Neon SQL:', error);
      throw new Error('Não foi possível carregar os parceiros do banco de dados.', {
        cause: error,
      });
    }
  }

  const restConfig = getNeonRestConfig(userJwt);
  if (restConfig) {
    try {
      const rows = await neonRestRequest<RestPartnerRow[]>(
        restConfig,
        '/partners?select=*&order=created_at.asc'
      );
      if (Array.isArray(rows) && rows.length > 0) {
        return rows.map(mapRestRowToPartner);
      }

      try {
        const seeded = await neonRestRequest<RestPartnerRow[]>(
          restConfig,
          '/partners?on_conflict=id',
          {
            method: 'POST',
            headers: { Prefer: 'return=representation,resolution=ignore-duplicates' },
            body: JSON.stringify(
              INITIAL_PARTNERS.map((p) => mapPartnerToRestRow(p, false))
            ),
          }
        );
        return Array.isArray(seeded) && seeded.length > 0
          ? seeded.map(mapRestRowToPartner)
          : INITIAL_PARTNERS;
      } catch {
        return INITIAL_PARTNERS;
      }
    } catch (error) {
      console.error('Failed to query partners from Neon Data API:', error);
      if (error instanceof NeonRestError) throw error;
      throw new Error('Não foi possível carregar os parceiros via Neon Data API.', {
        cause: error,
      });
    }
  }

  return memoryPartners;
}

export async function createPartnerInDb(
  input: Partner,
  userJwt?: string
): Promise<Partner> {
  const db = getDb();
  if (db) {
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
      console.error('Failed to insert partner in Neon SQL:', error);
      throw new Error('Não foi possível salvar o parceiro no banco de dados.', {
        cause: error,
      });
    }
  }

  const restConfig = getNeonRestConfig(userJwt);
  if (restConfig) {
    try {
      const inserted = await neonRestRequest<RestPartnerRow[]>(
        restConfig,
        '/partners',
        {
          method: 'POST',
          headers: { Prefer: 'return=representation' },
          body: JSON.stringify(mapPartnerToRestRow(input, true)),
        }
      );
      if (Array.isArray(inserted) && inserted[0]) {
        return mapRestRowToPartner(inserted[0]);
      }
      return { ...input, isCustom: true };
    } catch (error) {
      console.error('Failed to insert partner via Neon Data API:', error);
      if (error instanceof NeonRestError) throw error;
      throw new Error('Não foi possível salvar o parceiro via Neon Data API.', {
        cause: error,
      });
    }
  }

  const saved = { ...input, isCustom: true };
  memoryPartners.push(saved);
  return saved;
}

export async function updatePartnerInDb(
  id: string,
  input: Partner,
  userJwt?: string
): Promise<Partner | null> {
  const db = getDb();
  if (db) {
    try {
      await ensureSchemaAndSeed();
      const [updated] = await db
        .update(partners)
        .set({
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
        })
        .where(eq(partners.id, id))
        .returning();

      return updated ? mapRowToPartner(updated) : null;
    } catch (error) {
      console.error('Failed to update partner in Neon SQL:', error);
      throw new Error('Não foi possível atualizar o parceiro no banco de dados.', {
        cause: error,
      });
    }
  }

  const restConfig = getNeonRestConfig(userJwt);
  if (restConfig) {
    try {
      const restRow = mapPartnerToRestRow(input, Boolean(input.isCustom));
      const { id: _ignoredId, ...patchBody } = restRow;
      const updated = await neonRestRequest<RestPartnerRow[]>(
        restConfig,
        `/partners?id=eq.${encodeURIComponent(id)}`,
        {
          method: 'PATCH',
          headers: { Prefer: 'return=representation' },
          body: JSON.stringify(patchBody),
        }
      );
      if (Array.isArray(updated) && updated[0]) {
        return mapRestRowToPartner(updated[0]);
      }
      return null;
    } catch (error) {
      console.error('Failed to update partner via Neon Data API:', error);
      if (error instanceof NeonRestError) throw error;
      throw new Error('Não foi possível atualizar o parceiro via Neon Data API.', {
        cause: error,
      });
    }
  }

  const idx = memoryPartners.findIndex((p) => p.id === id);
  if (idx === -1) {
    // Allow updating a partner restored from client snapshot
    const saved = { ...input, id };
    memoryPartners.push(saved);
    return saved;
  }
  const merged = { ...memoryPartners[idx], ...input, id };
  memoryPartners[idx] = merged;
  return merged;
}

export async function deleteCustomPartnerInDb(
  id: string,
  userJwt?: string
): Promise<boolean> {
  const db = getDb();
  if (db) {
    try {
      await ensureSchemaAndSeed();
      const deleted = await db
        .delete(partners)
        .where(eq(partners.id, id))
        .returning({ id: partners.id });
      return deleted.length > 0;
    } catch (error) {
      console.error('Failed to delete partner in Neon SQL:', error);
      throw new Error('Não foi possível remover o parceiro do banco de dados.', {
        cause: error,
      });
    }
  }

  const restConfig = getNeonRestConfig(userJwt);
  if (restConfig) {
    try {
      const deleted = await neonRestRequest<RestPartnerRow[]>(
        restConfig,
        `/partners?id=eq.${encodeURIComponent(id)}`,
        {
          method: 'DELETE',
          headers: { Prefer: 'return=representation' },
        }
      );
      return Array.isArray(deleted) && deleted.length > 0;
    } catch (error) {
      console.error('Failed to delete partner via Neon Data API:', error);
      if (error instanceof NeonRestError) throw error;
      throw new Error('Não foi possível remover o parceiro via Neon Data API.', {
        cause: error,
      });
    }
  }

  const idx = memoryPartners.findIndex((p) => p.id === id);
  if (idx === -1) return false;
  memoryPartners.splice(idx, 1);
  return true;
}
