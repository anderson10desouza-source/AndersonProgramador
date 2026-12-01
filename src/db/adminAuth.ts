import crypto from 'node:crypto';

const DEFAULT_ADMIN_EMAIL = 'anderson10desouza@gmail.com';
const TOKEN_TTL_SECONDS = 12 * 60 * 60; // 12 hours

// In-memory fallback signing secret when SESSION_SECRET is unset
const EPHEMERAL_SIGNING_KEY = crypto.randomBytes(32);

// One-time first-run claimed admin hash (used only when ADMIN_PASSCODE is unset)
let claimedAdminCredential: { salt: string; hash: string } | null = null;

export interface AuthenticatedAdminUser {
  id: string;
  email: string;
  name: string;
  isAdmin: boolean;
  authProvider: 'admin' | 'neon';
}

export function getAdminEmail(): string {
  const configured = process.env.ADMIN_EMAIL?.trim();
  return (configured || DEFAULT_ADMIN_EMAIL).toLowerCase();
}

export function isAdminEmail(email: string | undefined | null): boolean {
  if (!email) return false;
  return email.trim().toLowerCase() === getAdminEmail();
}

function getEnvPasscode(): string | null {
  const raw = process.env.ADMIN_PASSCODE?.trim();
  if (!raw || raw === '""' || raw.startsWith('MY_')) {
    return null;
  }
  return raw;
}

function getSigningSecret(): Buffer {
  const envSecret = process.env.SESSION_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) {
    return crypto.createHash('sha256').update(envSecret).digest();
  }
  return EPHEMERAL_SIGNING_KEY;
}

export function getAdminAuthStatus(): {
  hasEnvPasscode: boolean;
  needsClaim: boolean;
} {
  const hasEnvPasscode = getEnvPasscode() !== null;
  return {
    hasEnvPasscode,
    needsClaim: !hasEnvPasscode && claimedAdminCredential === null,
  };
}

function verifyEnvPasscode(candidate: string): boolean {
  const expected = getEnvPasscode();
  if (!expected) return false;
  const candidateDigest = crypto.createHash('sha256').update(candidate).digest();
  const expectedDigest = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(candidateDigest, expectedDigest);
}

function hashPasswordWithSalt(password: string, saltHex: string): Buffer {
  return crypto.scryptSync(password, Buffer.from(saltHex, 'hex'), 64);
}

export function claimFirstRunAdminPasscode(password: string): {
  token: string;
  user: AuthenticatedAdminUser;
} {
  if (getEnvPasscode() !== null || claimedAdminCredential !== null) {
    throw new Error('A senha do administrador já foi configurada.');
  }
  if (password.length < 8) {
    throw new Error('A senha deve ter no mínimo 8 caracteres.');
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const hash = hashPasswordWithSalt(password, salt).toString('hex');
  claimedAdminCredential = { salt, hash };

  return issueAdminSession();
}

export function loginWithAdminPasscode(password: string): {
  token: string;
  user: AuthenticatedAdminUser;
} {
  if (!password) {
    throw new Error('Informe a senha do administrador.');
  }

  const envPasscode = getEnvPasscode();
  if (envPasscode !== null) {
    if (!verifyEnvPasscode(password)) {
      throw new Error('Senha do administrador incorreta.');
    }
    return issueAdminSession();
  }

  if (!claimedAdminCredential) {
    throw new Error(
      'Nenhuma senha de administrador configurada. Defina a senha primeiro.'
    );
  }

  const actual = hashPasswordWithSalt(password, claimedAdminCredential.salt);
  const expected = Buffer.from(claimedAdminCredential.hash, 'hex');
  if (
    actual.length !== expected.length ||
    !crypto.timingSafeEqual(actual, expected)
  ) {
    throw new Error('Senha do administrador incorreta.');
  }

  return issueAdminSession();
}

function issueAdminSession(): {
  token: string;
  user: AuthenticatedAdminUser;
} {
  const adminEmail = getAdminEmail();
  const nowSec = Math.floor(Date.now() / 1000);
  const payloadObj = {
    sub: 'admin-anderson',
    email: adminEmail,
    name: 'Anderson (Admin)',
    role: 'admin',
    iat: nowSec,
    exp: nowSec + TOKEN_TTL_SECONDS,
  };

  const payloadB64 = Buffer.from(JSON.stringify(payloadObj), 'utf8').toString(
    'base64url'
  );
  const sigB64 = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payloadB64)
    .digest('base64url');

  return {
    token: `adm.${payloadB64}.${sigB64}`,
    user: {
      id: 'admin-anderson',
      email: adminEmail,
      name: 'Anderson (Admin)',
      isAdmin: true,
      authProvider: 'admin',
    },
  };
}

export function verifyAdminToken(token: string): AuthenticatedAdminUser | null {
  if (!token.startsWith('adm.')) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  const [, payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payloadB64)
    .digest();

  let actualSig: Buffer;
  try {
    actualSig = Buffer.from(sigB64, 'base64url');
  } catch {
    return null;
  }

  if (
    actualSig.length !== expectedSig.length ||
    !crypto.timingSafeEqual(actualSig, expectedSig)
  ) {
    return null;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf8')
    ) as {
      sub?: string;
      email?: string;
      name?: string;
      role?: string;
      exp?: number;
    };

    const nowSec = Math.floor(Date.now() / 1000);
    if (typeof payload.exp !== 'number' || nowSec >= payload.exp) {
      return null;
    }
    if (payload.role !== 'admin') {
      return null;
    }

    return {
      id: payload.sub || 'admin-anderson',
      email: payload.email || getAdminEmail(),
      name: payload.name || 'Anderson (Admin)',
      isAdmin: true,
      authProvider: 'admin',
    };
  } catch {
    return null;
  }
}
