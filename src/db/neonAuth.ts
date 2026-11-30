import crypto from 'node:crypto';

const DEFAULT_NEON_AUTH_URL =
  'https://ep-rapid-wind-bdr0dqvi.neonauth.c-8.us-east-2.aws.neon.tech/neondb/auth';

export interface NeonAuthUser {
  id: string;
  email: string;
  name: string;
}

export interface NeonAuthSessionResult {
  token: string;
  user: NeonAuthUser;
}

interface JwkKey extends crypto.JsonWebKey {
  kid?: string;
  alg?: string;
}

let cachedJwks: { keys: JwkKey[]; fetchedAt: number } | null = null;

export function getNeonAuthUrl(): string {
  const raw = process.env.NEON_AUTH_URL?.trim() || DEFAULT_NEON_AUTH_URL;
  try {
    const parsed = new URL(raw);
    if (
      parsed.protocol !== 'https:' ||
      !parsed.hostname.endsWith('.neon.tech')
    ) {
      return DEFAULT_NEON_AUTH_URL;
    }
    return raw.replace(/\/+$/, '');
  } catch {
    return DEFAULT_NEON_AUTH_URL;
  }
}

async function fetchJwks(forceRefresh = false): Promise<JwkKey[]> {
  const now = Date.now();
  if (
    !forceRefresh &&
    cachedJwks &&
    now - cachedJwks.fetchedAt < 10 * 60 * 1000
  ) {
    return cachedJwks.keys;
  }

  const authUrl = getNeonAuthUrl();
  const response = await fetch(`${authUrl}/.well-known/jwks.json`, {
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    throw new Error('Falha ao obter chaves públicas do Neon Auth.');
  }

  const data = (await response.json()) as { keys?: JwkKey[] };
  const keys = Array.isArray(data.keys) ? data.keys : [];
  cachedJwks = { keys, fetchedAt: now };
  return keys;
}

function base64UrlDecode(input: string): Buffer {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (normalized.length % 4)) % 4;
  return Buffer.from(normalized + '='.repeat(padLen), 'base64');
}

export async function verifyNeonJwt(
  token: string
): Promise<NeonAuthUser | null> {
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  const [headerB64, payloadB64, signatureB64] = parts;
  let header: { alg?: string; kid?: string };
  let payload: {
    sub?: string;
    email?: string;
    name?: string;
    exp?: number;
    nbf?: number;
  };

  try {
    header = JSON.parse(base64UrlDecode(headerB64).toString('utf8'));
    payload = JSON.parse(base64UrlDecode(payloadB64).toString('utf8'));
  } catch {
    return null;
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (typeof payload.exp === 'number' && nowSec >= payload.exp) {
    return null;
  }
  if (typeof payload.nbf === 'number' && nowSec < payload.nbf) {
    return null;
  }

  let keys = await fetchJwks(false).catch(() => [] as JwkKey[]);
  let jwk = header.kid
    ? keys.find((k) => k.kid === header.kid)
    : keys[0];

  if (!jwk && header.kid) {
    keys = await fetchJwks(true).catch(() => [] as JwkKey[]);
    jwk = keys.find((k) => k.kid === header.kid);
  }

  if (!jwk) return null;

  try {
    const publicKey = crypto.createPublicKey({ key: jwk, format: 'jwk' });
    const signingInput = Buffer.from(`${headerB64}.${payloadB64}`, 'utf8');
    const signature = base64UrlDecode(signatureB64);

    let isValid = false;
    if (header.alg === 'EdDSA') {
      isValid = crypto.verify(null, signingInput, publicKey, signature);
    } else if (header.alg === 'RS256') {
      isValid = crypto.verify('RSA-SHA256', signingInput, publicKey, signature);
    } else if (header.alg === 'ES256') {
      isValid = crypto.verify('sha256', signingInput, publicKey, signature);
    }

    if (!isValid) return null;

    return {
      id: typeof payload.sub === 'string' ? payload.sub : '',
      email: typeof payload.email === 'string' ? payload.email : '',
      name: typeof payload.name === 'string' ? payload.name : 'Usuário Neon',
    };
  } catch {
    return null;
  }
}

function extractCookieHeader(response: Response): string {
  const headersObj = response.headers as unknown as {
    getSetCookie?: () => string[];
  };
  const setCookies =
    typeof headersObj.getSetCookie === 'function'
      ? headersObj.getSetCookie()
      : [];

  return setCookies
    .map((cookieStr) => cookieStr.split(';')[0]?.trim())
    .filter(Boolean)
    .join('; ');
}

async function exchangeSessionForJwt(
  authUrl: string,
  origin: string,
  authResponse: Response
): Promise<string> {
  const directJwt = authResponse.headers.get('set-auth-jwt')?.trim();
  if (directJwt) return directJwt;

  const cookieHeader = extractCookieHeader(authResponse);
  if (!cookieHeader) {
    throw new Error('Sessão autenticada não retornou credencial JWT.');
  }

  const tokenRes = await fetch(`${authUrl}/token`, {
    method: 'GET',
    headers: {
      Origin: origin,
      Cookie: cookieHeader,
    },
    signal: AbortSignal.timeout(8000),
  });

  if (!tokenRes.ok) {
    throw new Error('Não foi possível obter o token JWT do Neon Auth.');
  }

  const tokenData = (await tokenRes.json()) as { token?: string };
  if (!tokenData.token) {
    throw new Error('Token JWT ausente na resposta do Neon Auth.');
  }

  return tokenData.token;
}

export async function signInWithNeonAuth(
  email: string,
  password: string
): Promise<NeonAuthSessionResult> {
  const authUrl = getNeonAuthUrl();
  const origin = new URL(authUrl).origin;

  const res = await fetch(`${authUrl}/sign-in/email`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Origin: origin,
    },
    body: JSON.stringify({ email, password }),
    signal: AbortSignal.timeout(10000),
  });

  const data = (await res.json().catch(() => ({}))) as {
    user?: { id?: string; email?: string; name?: string };
    message?: string;
  };

  if (!res.ok) {
    throw new Error(data.message || 'E-mail ou senha inválidos.');
  }

  const token = await exchangeSessionForJwt(authUrl, origin, res);

  return {
    token,
    user: {
      id: data.user?.id || '',
      email: data.user?.email || email,
      name: data.user?.name || email.split('@')[0] || 'Usuário',
    },
  };
}

export async function signUpWithNeonAuth(
  name: string,
  email: string,
  password: string
): Promise<NeonAuthSessionResult> {
  const authUrl = getNeonAuthUrl();
  const origin = new URL(authUrl).origin;

  const res = await fetch(`${authUrl}/sign-up/email`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Origin: origin,
    },
    body: JSON.stringify({ name, email, password }),
    signal: AbortSignal.timeout(10000),
  });

  const data = (await res.json().catch(() => ({}))) as {
    user?: { id?: string; email?: string; name?: string };
    message?: string;
  };

  if (!res.ok) {
    throw new Error(data.message || 'Não foi possível criar a conta.');
  }

  const token = await exchangeSessionForJwt(authUrl, origin, res);

  return {
    token,
    user: {
      id: data.user?.id || '',
      email: data.user?.email || email,
      name: data.user?.name || name,
    },
  };
}
