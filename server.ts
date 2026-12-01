import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type {
  Partner,
  PartnerMediaItem,
  PartnerMediaKind,
} from './src/data/partners.ts';
import {
  createPartnerInDb,
  deleteCustomPartnerInDb,
  listPartnersFromDb,
  NeonRestError,
  updatePartnerInDb,
} from './src/db/neon.ts';
import {
  signInWithNeonAuth,
  signUpWithNeonAuth,
  verifyNeonJwt,
} from './src/db/neonAuth.ts';
import {
  claimFirstRunAdminPasscode,
  getAdminAuthStatus,
  isAdminEmail,
  loginWithAdminPasscode,
  verifyAdminToken,
  type AuthenticatedAdminUser,
} from './src/db/adminAuth.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_UPLOAD_MIMES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'video/mp4',
  'video/webm',
  'video/quicktime',
  'video/x-m4v',
  'video/3gpp',
  'video/ogg',
  'audio/mpeg',
  'audio/mp3',
  'audio/mp4',
  'audio/x-m4a',
  'audio/aac',
  'audio/ogg',
  'audio/wav',
  'audio/x-wav',
  'audio/webm',
]);

const EXT_TO_MIME: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4',
  '.m4v': 'video/x-m4v',
  '.mov': 'video/quicktime',
  '.webm': 'video/webm',
  '.3gp': 'video/3gpp',
  '.ogv': 'video/ogg',
  '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4',
  '.aac': 'audio/aac',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
};

function resolveUploadMimeType(rawMime: string, filename: string): string {
  const cleanMime = rawMime.split(';')[0].trim().toLowerCase();
  if (ALLOWED_UPLOAD_MIMES.has(cleanMime)) {
    return cleanMime;
  }
  const ext = path.extname(filename).toLowerCase();
  const mapped = EXT_TO_MIME[ext];
  return mapped && ALLOWED_UPLOAD_MIMES.has(mapped) ? mapped : '';
}

const MAX_MEDIA_BYTES = 25 * 1024 * 1024;
const MAX_STORED_MEDIA_FILES = 50;
const MAX_MEDIA_STORE_TOTAL_BYTES = 200 * 1024 * 1024;
const mediaStore = new Map<
  string,
  { buffer: Buffer; mimeType: string; filename: string }
>();

function storeMediaItem(id: string, entry: { buffer: Buffer; mimeType: string; filename: string }) {
  let totalBytes = 0;
  for (const existing of mediaStore.values()) {
    totalBytes += existing.buffer.length;
  }

  while (
    mediaStore.size > 0 &&
    (mediaStore.size >= MAX_STORED_MEDIA_FILES ||
      totalBytes + entry.buffer.length > MAX_MEDIA_STORE_TOTAL_BYTES)
  ) {
    const oldestKey = mediaStore.keys().next().value;
    if (!oldestKey) break;
    const removed = mediaStore.get(oldestKey);
    if (removed) totalBytes -= removed.buffer.length;
    mediaStore.delete(oldestKey);
  }

  mediaStore.set(id, entry);
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function isSafeHttpsUrl(value: string): boolean {
  if (!value) return true;
  if (/^\/api\/media\/[0-9a-f-]{36}$/i.test(value)) {
    return true;
  }
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function sanitizeMediaItems(rawList: unknown): PartnerMediaItem[] | null {
  if (!Array.isArray(rawList)) return [];
  const items: PartnerMediaItem[] = [];
  for (const raw of rawList.slice(0, 60)) {
    if (!raw || typeof raw !== 'object') return null;
    const obj = raw as Record<string, unknown>;
    const id = sanitizeText(obj.id, 120) || `item-${Date.now()}-${items.length}`;
    const title = sanitizeText(obj.title, 160);
    const subtitle = sanitizeText(obj.subtitle, 200);
    const imageUrl = sanitizeText(obj.imageUrl, 500);
    const mediaUrl = sanitizeText(obj.mediaUrl, 500);
    const text = sanitizeText(obj.text, 2000);
    const duration = sanitizeText(obj.duration, 20);
    const tag = sanitizeText(obj.tag, 40);
    const createdAt = sanitizeText(obj.createdAt, 40);
    const rawKind = sanitizeText(obj.kind, 20);
    const kind: PartnerMediaKind | undefined =
      rawKind === 'photo' ||
      rawKind === 'video' ||
      rawKind === 'audio' ||
      rawKind === 'message'
        ? rawKind
        : undefined;

    if (!isSafeHttpsUrl(imageUrl) || !isSafeHttpsUrl(mediaUrl)) {
      return null;
    }

    items.push({
      id,
      title: title || 'Conteúdo do parceiro',
      subtitle,
      imageUrl,
      ...(mediaUrl ? { mediaUrl } : {}),
      ...(text ? { text } : {}),
      ...(kind ? { kind } : {}),
      ...(duration ? { duration } : {}),
      ...(tag ? { tag } : {}),
      ...(createdAt ? { createdAt } : {}),
    });
  }
  return items;
}

function buildValidatedUpdatedPartner(id: string, body: unknown): Partner | null {
  if (!body || typeof body !== 'object') return null;
  const data = body as Record<string, unknown>;

  const name = sanitizeText(data.name, 100);
  const role = sanitizeText(data.role, 100);
  const whatsapp = sanitizeText(data.whatsapp, 30);

  if (!name || !role || !whatsapp || whatsapp.replace(/\D/g, '').length < 8) {
    return null;
  }

  const rawInstagram = sanitizeText(data.instagram, 60);
  const instagram = rawInstagram
    ? rawInstagram.startsWith('@')
      ? rawInstagram
      : `@${rawInstagram}`
    : '@parceiro';

  const email = sanitizeText(data.email, 120) || 'contato@parceiro.com.br';
  const description =
    sanitizeText(data.description, 400) ||
    `Serviços especializados em ${role} com atendimento personalizado junto ao Anderson Programador.`;
  const fullBio = sanitizeText(data.fullBio, 800) || description;

  const avatarUrl = sanitizeText(data.avatarUrl, 500);
  const coverUrl = sanitizeText(data.coverUrl, 500);
  if (!isSafeHttpsUrl(avatarUrl) || !isSafeHttpsUrl(coverUrl)) {
    return null;
  }

  const videos = sanitizeMediaItems(data.videos);
  const gallery = sanitizeMediaItems(data.gallery);
  if (videos === null || gallery === null) {
    return null;
  }

  const services = Array.isArray(data.services)
    ? data.services
        .map((s) => sanitizeText(s, 140))
        .filter(Boolean)
        .slice(0, 15)
    : [];

  const firstVideo = videos[0];

  return {
    id,
    name,
    role,
    shortRole: sanitizeText(data.shortRole, 100) || role,
    badgeText: sanitizeText(data.badgeText, 80) || role.toUpperCase(),
    badgeIcon: sanitizeText(data.badgeIcon, 40) || 'handshake',
    description,
    fullBio,
    whatsapp,
    instagram,
    email,
    avatarUrl,
    coverUrl,
    featuredVideoTitle:
      sanitizeText(data.featuredVideoTitle, 160) ||
      firstVideo?.title ||
      `Apresentação — ${name}`,
    featuredVideoSubtitle:
      sanitizeText(data.featuredVideoSubtitle, 160) ||
      firstVideo?.subtitle ||
      role,
    featuredVideoDuration:
      sanitizeText(data.featuredVideoDuration, 20) ||
      firstVideo?.duration ||
      '01:00',
    videos,
    gallery,
    services:
      services.length > 0
        ? services
        : [`Consultoria e atendimento em ${role}`],
    isCustom: Boolean(data.isCustom),
  };
}

function extractBearerToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  return token || null;
}

async function resolveCallerAuth(req: Request): Promise<{
  user: AuthenticatedAdminUser;
  neonJwt?: string;
} | null> {
  const token = extractBearerToken(req);
  if (!token) return null;

  const adminUser = verifyAdminToken(token);
  if (adminUser) {
    return { user: adminUser };
  }

  const neonUser = await verifyNeonJwt(token);
  if (!neonUser) return null;

  return {
    user: {
      ...neonUser,
      isAdmin: isAdminEmail(neonUser.email),
      authProvider: 'neon',
    },
    neonJwt: token,
  };
}

function buildValidatedPartner(body: unknown): Partner | null {
  if (!body || typeof body !== 'object') return null;
  const data = body as Record<string, unknown>;

  const name = sanitizeText(data.name, 100);
  const role = sanitizeText(data.role, 100);
  const whatsapp = sanitizeText(data.whatsapp, 30);

  if (!name || !role || !whatsapp || whatsapp.replace(/\D/g, '').length < 8) {
    return null;
  }

  const slug = name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  const rawInstagram = sanitizeText(data.instagram, 60);
  const instagram = rawInstagram
    ? rawInstagram.startsWith('@')
      ? rawInstagram
      : `@${rawInstagram}`
    : `@${slug || 'parceiro'}`;

  const rawEmail = sanitizeText(data.email, 120);
  const email = rawEmail || `contato@${slug || 'parceiro'}.com.br`;

  const description =
    sanitizeText(data.description, 400) ||
    `Serviços especializados em ${role} com atendimento personalizado junto ao Anderson Programador.`;

  const avatarUrl = sanitizeText(data.avatarUrl, 500);
  const coverUrl = sanitizeText(data.coverUrl, 500);

  if (!isSafeHttpsUrl(avatarUrl) || !isSafeHttpsUrl(coverUrl)) {
    return null;
  }

  const id = `${slug || 'parceiro'}-${Date.now()}`;

  return {
    id,
    name,
    role,
    shortRole: role,
    badgeText: role.toUpperCase(),
    badgeIcon: 'handshake',
    description,
    fullBio: description,
    whatsapp,
    instagram,
    email,
    avatarUrl,
    coverUrl,
    featuredVideoTitle: `Apresentação — ${name}`,
    featuredVideoSubtitle: role,
    featuredVideoDuration: '01:00',
    videos: [
      {
        id: `vid-${Date.now()}`,
        title: `${name} — ${role}`,
        subtitle: 'Apresentação do parceiro',
        imageUrl: coverUrl,
        duration: '01:00',
        tag: 'Apresentação',
      },
    ],
    gallery: [
      {
        id: `img-${Date.now()}`,
        title: `${name} — Portfólio`,
        subtitle: role,
        imageUrl: coverUrl,
      },
    ],
    services: [
      `Consultoria e atendimento em ${role}`,
      'Projetos sob medida integrados com tecnologia e design',
      'Suporte direto via WhatsApp',
    ],
    isCustom: true,
  };
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  // Raw/multipart-free media upload must run BEFORE global JSON middleware so 1MB JSON cap never blocks videos
  app.post(
    '/api/media',
    async (req: Request, res: Response, next) => {
      const auth = await resolveCallerAuth(req);
      if (!auth) {
        res.status(401).json({
          error: 'Sessão expirada ou ausente. Entre como Administrador Anderson para enviar arquivos.',
        });
        return;
      }
      if (!auth.user.isAdmin) {
        res.status(403).json({
          error: 'Apenas o Administrador Anderson pode enviar mídias.',
        });
        return;
      }
      next();
    },
    express.raw({
      type: '*/*',
      limit: '25mb',
    }),
    (req: Request, res: Response) => {
      const contentTypeHeader = sanitizeText(req.headers['content-type'], 80).toLowerCase();
      let rawMime = sanitizeText(
        req.query.mimeType ?? req.headers['x-media-mime'],
        80
      );
      let rawFilename = sanitizeText(
        req.query.filename ?? req.headers['x-media-name'],
        120
      );
      let buffer: Buffer;

      if (contentTypeHeader.includes('application/json') && Buffer.isBuffer(req.body)) {
        try {
          const parsed = JSON.parse(req.body.toString('utf8')) as Record<string, unknown>;
          rawMime = sanitizeText(parsed.mimeType, 80) || rawMime;
          rawFilename = sanitizeText(parsed.filename, 120) || rawFilename;
          const base64 = typeof parsed.base64 === 'string' ? parsed.base64.trim() : '';
          buffer = base64 ? Buffer.from(base64, 'base64') : Buffer.alloc(0);
        } catch {
          res.status(400).json({ error: 'Corpo JSON inválido no envio da mídia.' });
          return;
        }
      } else if (Buffer.isBuffer(req.body)) {
        buffer = req.body;
      } else {
        buffer = Buffer.alloc(0);
      }

      const mimeType = resolveUploadMimeType(rawMime, rawFilename);
      if (!mimeType) {
        res.status(400).json({
          error:
            'Formato não suportado. Envie imagem (JPG/PNG/WebP), vídeo (MP4/WebM/MOV) ou áudio (MP3/M4A/OGG/WAV).',
        });
        return;
      }

      if (buffer.length === 0 || buffer.length > MAX_MEDIA_BYTES) {
        res.status(400).json({
          error: 'O arquivo está vazio ou excede o limite de 25 MB.',
        });
        return;
      }

      const id = crypto.randomUUID();
      const safeFilename =
        rawFilename.replace(/[^a-zA-Z0-9._-]/g, '-').replace(/^-+/, '') ||
        `midia-${id}`;

      storeMediaItem(id, { buffer, mimeType, filename: safeFilename });
      res.status(201).json({ url: `/api/media/${id}` });
    }
  );

  app.use(express.json({ limit: '1mb' }));

  app.get('/api/auth/admin/status', (_req: Request, res: Response) => {
    res.json(getAdminAuthStatus());
  });

  app.post('/api/auth/admin/claim', (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown> | undefined;
    const password = sanitizeText(body?.password, 200);

    try {
      const session = claimFirstRunAdminPasscode(password);
      res.status(201).json(session);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Não foi possível configurar o acesso administrador.';
      const status = message.includes('já foi configurada') ? 409 : 400;
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/auth/admin/login', (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown> | undefined;
    const password = sanitizeText(body?.password, 200);

    try {
      const session = loginWithAdminPasscode(password);
      res.json(session);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Senha do administrador incorreta.';
      res.status(401).json({ error: message });
    }
  });

  app.post('/api/auth/sign-in', async (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown> | undefined;
    const email = sanitizeText(body?.email, 120);
    const password = sanitizeText(body?.password, 200);

    if (!email || !password) {
      res.status(400).json({ error: 'Informe e-mail e senha.' });
      return;
    }

    try {
      const session = await signInWithNeonAuth(email, password);
      res.json({
        token: session.token,
        user: {
          ...session.user,
          isAdmin: isAdminEmail(session.user.email),
          authProvider: 'neon',
        },
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Falha na autenticação.';
      res.status(401).json({ error: message });
    }
  });

  app.post('/api/auth/sign-up', async (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown> | undefined;
    const name = sanitizeText(body?.name, 100);
    const email = sanitizeText(body?.email, 120);
    const password = sanitizeText(body?.password, 200);

    if (!name || !email || password.length < 8) {
      res.status(400).json({
        error: 'Informe nome, e-mail válido e senha com no mínimo 8 caracteres.',
      });
      return;
    }

    try {
      const session = await signUpWithNeonAuth(name, email, password);
      res.status(201).json({
        token: session.token,
        user: {
          ...session.user,
          isAdmin: isAdminEmail(session.user.email),
          authProvider: 'neon',
        },
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Não foi possível criar a conta.';
      res.status(400).json({ error: message });
    }
  });

  app.get('/api/auth/me', async (req: Request, res: Response) => {
    const auth = await resolveCallerAuth(req);
    if (!auth) {
      res.status(401).json({ error: 'Sessão ausente, inválida ou expirada.' });
      return;
    }

    res.json({ user: auth.user });
  });

  app.get('/api/partners', async (req: Request, res: Response) => {
    const bearer = extractBearerToken(req);
    let neonJwt: string | undefined;

    if (bearer) {
      const auth = await resolveCallerAuth(req);
      if (!auth) {
        res.status(401).json({ error: 'Sessão inválida ou expirada.' });
        return;
      }
      neonJwt = auth.neonJwt;
    }

    try {
      const data = await listPartnersFromDb(neonJwt);
      res.json({ partners: data });
    } catch (error) {
      const status = error instanceof NeonRestError ? error.statusCode : 500;
      const message =
        error instanceof Error ? error.message : 'Erro ao listar parceiros.';
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/partners', async (req: Request, res: Response) => {
    const auth = await resolveCallerAuth(req);
    if (!auth) {
      res.status(401).json({
        error: 'Entre como Administrador Anderson para adicionar parceiros.',
      });
      return;
    }
    if (!auth.user.isAdmin) {
      res.status(403).json({
        error: 'Apenas o Administrador Anderson pode adicionar parceiros.',
      });
      return;
    }

    const validated = buildValidatedPartner(req.body);
    if (!validated) {
      res.status(400).json({
        error: 'Dados inválidos. Informe nome, especialidade e WhatsApp válido.',
      });
      return;
    }

    try {
      const created = await createPartnerInDb(validated, auth.neonJwt);
      res.status(201).json({ partner: created });
    } catch (error) {
      const status = error instanceof NeonRestError ? error.statusCode : 500;
      const message =
        error instanceof Error ? error.message : 'Erro ao cadastrar parceiro.';
      res.status(status).json({ error: message });
    }
  });

  app.patch('/api/partners/:id', async (req: Request, res: Response) => {
    const auth = await resolveCallerAuth(req);
    if (!auth) {
      res.status(401).json({
        error: 'Entre como Administrador Anderson para editar parceiros.',
      });
      return;
    }
    if (!auth.user.isAdmin) {
      res.status(403).json({
        error: 'Apenas o Administrador Anderson pode editar parceiros.',
      });
      return;
    }

    const partnerId = sanitizeText(req.params.id, 120);
    if (!partnerId) {
      res.status(400).json({ error: 'ID do parceiro inválido.' });
      return;
    }

    const validated = buildValidatedUpdatedPartner(partnerId, req.body);
    if (!validated) {
      res.status(400).json({
        error: 'Dados inválidos. Verifique nome, especialidade, WhatsApp e URLs.',
      });
      return;
    }

    try {
      const updated = await updatePartnerInDb(partnerId, validated, auth.neonJwt);
      if (!updated) {
        res.status(404).json({ error: 'Parceiro não encontrado.' });
        return;
      }
      res.json({ partner: updated });
    } catch (error) {
      const status = error instanceof NeonRestError ? error.statusCode : 500;
      const message =
        error instanceof Error ? error.message : 'Erro ao atualizar parceiro.';
      res.status(status).json({ error: message });
    }
  });

  app.get('/api/media/:id', (req: Request, res: Response) => {
    const id = sanitizeText(req.params.id, 60);
    if (!/^[0-9a-f-]{36}$/i.test(id)) {
      res.status(400).json({ error: 'ID inválido.' });
      return;
    }

    const stored = mediaStore.get(id);
    if (!stored) {
      res.status(404).json({ error: 'Mídia não encontrada.' });
      return;
    }

    const total = stored.buffer.length;
    res.setHeader('Content-Type', stored.mimeType);
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, max-age=86400');

    const range = req.headers.range;
    if (range) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
      if (!match) {
        res.status(416).setHeader('Content-Range', `bytes */${total}`).end();
        return;
      }
      const start = match[1] ? Number(match[1]) : 0;
      const end = match[2] ? Math.min(Number(match[2]), total - 1) : total - 1;
      if (Number.isNaN(start) || Number.isNaN(end) || start > end || start >= total) {
        res.status(416).setHeader('Content-Range', `bytes */${total}`).end();
        return;
      }

      const chunk = stored.buffer.subarray(start, end + 1);
      res.status(206);
      res.setHeader('Content-Range', `bytes ${start}-${end}/${total}`);
      res.setHeader('Content-Length', String(chunk.length));
      res.send(chunk);
      return;
    }

    res.setHeader('Content-Length', String(total));
    res.send(stored.buffer);
  });

  app.delete('/api/partners/:id', async (req: Request, res: Response) => {
    const auth = await resolveCallerAuth(req);
    if (!auth) {
      res.status(401).json({
        error: 'Entre como Administrador Anderson para remover parceiros.',
      });
      return;
    }
    if (!auth.user.isAdmin) {
      res.status(403).json({
        error: 'Apenas o Administrador Anderson pode remover parceiros.',
      });
      return;
    }

    const partnerId = sanitizeText(req.params.id, 120);
    if (!partnerId) {
      res.status(400).json({ error: 'ID do parceiro inválido.' });
      return;
    }

    try {
      const deleted = await deleteCustomPartnerInDb(partnerId, auth.neonJwt);
      if (!deleted) {
        res.status(404).json({ error: 'Parceiro não encontrado.' });
        return;
      }
      res.json({ deleted: true });
    } catch (error) {
      const status = error instanceof NeonRestError ? error.statusCode : 500;
      const message =
        error instanceof Error ? error.message : 'Erro ao remover parceiro.';
      res.status(status).json({ error: message });
    }
  });

  app.get('/api/download', async (req: Request, res: Response) => {
    const rawUrl = sanitizeText(req.query.url, 1000);
    const rawFilename = sanitizeText(req.query.filename, 80);

    if (!rawUrl) {
      res.status(400).json({ error: 'URL do arquivo é obrigatória.' });
      return;
    }

    const safeFilename =
      rawFilename.replace(/[^a-zA-Z0-9._-]/g, '-').replace(/^-+/, '') ||
      'midia-parceiro.jpg';

    const localMediaMatch = rawUrl.match(/^\/api\/media\/([0-9a-f-]{36})$/i);
    if (localMediaMatch) {
      const stored = mediaStore.get(localMediaMatch[1]);
      if (!stored) {
        res.status(404).json({ error: 'Arquivo não encontrado.' });
        return;
      }
      res.setHeader('Content-Type', stored.mimeType);
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="${safeFilename}"`
      );
      res.send(stored.buffer);
      return;
    }

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(rawUrl);
    } catch {
      res.status(400).json({ error: 'URL inválida.' });
      return;
    }

    if (
      parsedUrl.protocol !== 'https:' ||
      parsedUrl.hostname !== 'lh3.googleusercontent.com'
    ) {
      res.status(400).json({ error: 'Origem de arquivo não permitida.' });
      return;
    }

    try {
      const upstream = await fetch(parsedUrl.toString(), {
        signal: AbortSignal.timeout(10000),
      });
      if (!upstream.ok) {
        res.status(502).json({ error: 'Não foi possível obter a mídia.' });
        return;
      }

      const contentType = upstream.headers.get('content-type') || '';
      if (!contentType.startsWith('image/') && !contentType.startsWith('video/')) {
        res.status(400).json({ error: 'Tipo de conteúdo inválido.' });
        return;
      }

      const buffer = Buffer.from(await upstream.arrayBuffer());
      res.setHeader('Content-Type', contentType);
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="${safeFilename}"`
      );
      res.send(buffer);
    } catch {
      res.status(502).json({ error: 'Erro ao baixar arquivo.' });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.use((err: { type?: string; status?: number }, _req: Request, res: Response, next: express.NextFunction) => {
    if (err?.type === 'entity.too.large' || err?.status === 413) {
      res.status(413).json({
        error: 'Arquivo muito grande. Envie um arquivo de até 25 MB.',
      });
      return;
    }
    next(err);
  });

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
