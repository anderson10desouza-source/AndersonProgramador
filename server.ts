import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Partner } from './src/data/partners.ts';
import {
  createPartnerInDb,
  deleteCustomPartnerInDb,
  listPartnersFromDb,
} from './src/db/neon.ts';
import {
  signInWithNeonAuth,
  signUpWithNeonAuth,
  verifyNeonJwt,
} from './src/db/neonAuth.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function isSafeHttpsUrl(value: string): boolean {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function extractBearerToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  return token || null;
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

  app.use(express.json({ limit: '100kb' }));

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
      res.json(session);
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
      res.status(201).json(session);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Não foi possível criar a conta.';
      res.status(400).json({ error: message });
    }
  });

  app.get('/api/auth/me', async (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    if (!token) {
      res.status(401).json({ error: 'Token ausente.' });
      return;
    }

    const user = await verifyNeonJwt(token);
    if (!user) {
      res.status(401).json({ error: 'Sessão inválida ou expirada.' });
      return;
    }

    res.json({ user });
  });

  app.get('/api/partners', async (req: Request, res: Response) => {
    const bearer = extractBearerToken(req);
    if (bearer) {
      const verified = await verifyNeonJwt(bearer);
      if (!verified) {
        res.status(401).json({ error: 'Sessão inválida ou expirada.' });
        return;
      }
    }

    try {
      const data = await listPartnersFromDb(bearer || undefined);
      res.json({ partners: data });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Erro ao listar parceiros.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/partners', async (req: Request, res: Response) => {
    const bearer = extractBearerToken(req);
    if (bearer) {
      const verified = await verifyNeonJwt(bearer);
      if (!verified) {
        res.status(401).json({ error: 'Sessão inválida ou expirada.' });
        return;
      }
    }

    const validated = buildValidatedPartner(req.body);
    if (!validated) {
      res.status(400).json({
        error: 'Dados inválidos. Informe nome, especialidade e WhatsApp válido.',
      });
      return;
    }

    try {
      const created = await createPartnerInDb(validated, bearer || undefined);
      res.status(201).json({ partner: created });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Erro ao cadastrar parceiro.';
      res.status(500).json({ error: message });
    }
  });

  app.delete('/api/partners/:id', async (req: Request, res: Response) => {
    const bearer = extractBearerToken(req);
    if (bearer) {
      const verified = await verifyNeonJwt(bearer);
      if (!verified) {
        res.status(401).json({ error: 'Sessão inválida ou expirada.' });
        return;
      }
    }

    const partnerId = sanitizeText(req.params.id, 120);
    if (!partnerId) {
      res.status(400).json({ error: 'ID do parceiro inválido.' });
      return;
    }

    try {
      const deleted = await deleteCustomPartnerInDb(
        partnerId,
        bearer || undefined
      );
      if (!deleted) {
        res.status(404).json({ error: 'Parceiro personalizado não encontrado.' });
        return;
      }
      res.json({ deleted: true });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Erro ao remover parceiro.';
      res.status(500).json({ error: message });
    }
  });

  app.get('/api/download', async (req: Request, res: Response) => {
    const rawUrl = sanitizeText(req.query.url, 1000);
    const rawFilename = sanitizeText(req.query.filename, 80);

    if (!rawUrl) {
      res.status(400).json({ error: 'URL do arquivo é obrigatória.' });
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

    const safeFilename =
      rawFilename.replace(/[^a-zA-Z0-9._-]/g, '-').replace(/^-+/, '') ||
      'midia-parceiro.jpg';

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

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
