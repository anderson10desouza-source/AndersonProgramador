import { useEffect, useState, type FormEvent } from 'react';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  isAdmin?: boolean;
  authProvider?: 'admin' | 'neon';
}

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (token: string, user: AuthUser) => void;
  actionPrompt?: string | null;
}

type AuthMode = 'admin' | 'sign-in' | 'sign-up';

export function AuthModal({
  isOpen,
  onClose,
  onSuccess,
  actionPrompt,
}: AuthModalProps) {
  const [mode, setMode] = useState<AuthMode>('admin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminConfirmPassword, setAdminConfirmPassword] = useState('');
  const [needsAdminClaim, setNeedsAdminClaim] = useState(false);
  const [isLoadingAdminStatus, setIsLoadingAdminStatus] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMessage(null);
    setIsLoadingAdminStatus(true);
    fetch('/api/auth/admin/status')
      .then(async (res) => {
        if (!res.ok) return null;
        return (await res.json()) as { needsClaim?: boolean };
      })
      .then((data) => {
        if (data && typeof data.needsClaim === 'boolean') {
          setNeedsAdminClaim(data.needsClaim);
        }
      })
      .catch(() => {
        // Keep current status
      })
      .finally(() => {
        setIsLoadingAdminStatus(false);
      });
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);

    if (mode === 'admin') {
      if (!adminPassword) {
        setErrorMessage('Informe a senha do Administrador Anderson.');
        return;
      }
      if (needsAdminClaim) {
        if (adminPassword.length < 8) {
          setErrorMessage('A senha de administrador deve ter no mínimo 8 caracteres.');
          return;
        }
        if (adminPassword !== adminConfirmPassword) {
          setErrorMessage('As senhas digitadas não conferem.');
          return;
        }
      }

      const endpoint = needsAdminClaim
        ? '/api/auth/admin/claim'
        : '/api/auth/admin/login';

      try {
        setIsSubmitting(true);
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password: adminPassword }),
        });

        const data = (await response.json().catch(() => ({}))) as {
          token?: string;
          user?: AuthUser;
          error?: string;
        };

        if (!response.ok || !data.token || !data.user) {
          throw new Error(data.error || 'Falha no acesso de administrador.');
        }

        onSuccess(data.token, data.user);
        setAdminPassword('');
        setAdminConfirmPassword('');
        setNeedsAdminClaim(false);
        onClose();
      } catch (error) {
        setErrorMessage(
          error instanceof Error ? error.message : 'Erro ao validar acesso.'
        );
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    const endpoint =
      mode === 'sign-in' ? '/api/auth/sign-in' : '/api/auth/sign-up';
    const payload =
      mode === 'sign-in'
        ? { email: email.trim(), password }
        : { name: name.trim(), email: email.trim(), password };

    try {
      setIsSubmitting(true);
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = (await response.json().catch(() => ({}))) as {
        token?: string;
        user?: AuthUser;
        error?: string;
      };

      if (!response.ok || !data.token || !data.user) {
        throw new Error(data.error || 'Falha na autenticação.');
      }

      onSuccess(data.token, data.user);
      setPassword('');
      onClose();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Erro ao autenticar.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-light-surface-container-lowest/90 dark:bg-dark-surface-container-lowest/90 backdrop-blur-xs flex items-center justify-center p-gutter-md md:p-gutter-lg"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl flex flex-col gap-gutter-lg"
      >
        <div className="flex items-center justify-between gap-gutter-md">
          <h3
            id="auth-modal-title"
            className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface"
          >
            {mode === 'admin'
              ? needsAdminClaim
                ? 'Configurar Admin Anderson'
                : 'Administrador Anderson'
              : mode === 'sign-in'
              ? 'Entrar na Conta'
              : 'Criar Conta'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela de acesso"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface hover:opacity-90 cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="grid grid-cols-3 gap-gutter-xs p-gutter-xs rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
          <button
            type="button"
            onClick={() => {
              setMode('admin');
              setErrorMessage(null);
            }}
            className={`px-gutter-sm py-gutter-sm rounded font-label text-label-sm transition-colors cursor-pointer ${
              mode === 'admin'
                ? 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            Admin
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('sign-in');
              setErrorMessage(null);
            }}
            className={`px-gutter-sm py-gutter-sm rounded font-label text-label-sm transition-colors cursor-pointer ${
              mode === 'sign-in'
                ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            Entrar
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('sign-up');
              setErrorMessage(null);
            }}
            className={`px-gutter-sm py-gutter-sm rounded font-label text-label-sm transition-colors cursor-pointer ${
              mode === 'sign-up'
                ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            Criar Conta
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
          {mode === 'admin' ? (
            <>
              {actionPrompt && (
                <p className="px-gutter-md py-gutter-sm rounded bg-light-secondary-container/25 dark:bg-dark-secondary-container/25 border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md">
                  {actionPrompt}
                </p>
              )}
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {isLoadingAdminStatus
                  ? 'Verificando acesso de administrador...'
                  : needsAdminClaim
                  ? 'Primeiro acesso do Administrador Anderson: defina uma senha (mínimo 8 caracteres) para liberar adição, edição e remoção de parceiros, vídeos, fotos, mensagens e áudios.'
                  : 'Digite a senha do Administrador Anderson para adicionar, editar ou remover parceiros, vídeos, fotos, mensagens e áudios.'}
              </p>

              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="admin-password"
                  className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                >
                  {needsAdminClaim ? 'Nova Senha de Administrador' : 'Senha do Administrador'}
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  minLength={needsAdminClaim ? 8 : 1}
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="••••••••"
                  className="px-gutter-md py-gutter-sm rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
                />
              </div>

              {needsAdminClaim && (
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="admin-confirm-password"
                    className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                  >
                    Confirmar Senha
                  </label>
                  <input
                    id="admin-confirm-password"
                    type="password"
                    required
                    minLength={8}
                    value={adminConfirmPassword}
                    onChange={(e) => setAdminConfirmPassword(e.target.value)}
                    placeholder="Repita a senha"
                    className="px-gutter-md py-gutter-sm rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
                  />
                </div>
              )}
            </>
          ) : (
            <>
              {mode === 'sign-up' && (
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="auth-name"
                    className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                  >
                    Nome
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Seu nome completo"
                    className="px-gutter-md py-gutter-sm rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
                  />
                </div>
              )}

              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="auth-email"
                  className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                >
                  E-mail
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seuemail@exemplo.com"
                  className="px-gutter-md py-gutter-sm rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
                />
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="auth-password"
                  className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                >
                  Senha
                </label>
                <input
                  id="auth-password"
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo 8 caracteres"
                  className="px-gutter-md py-gutter-sm rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
                />
              </div>
            </>
          )}

          {errorMessage && (
            <p
              role="alert"
              className="px-gutter-md py-gutter-sm rounded bg-light-error/10 dark:bg-dark-error/15 border border-light-error/40 dark:border-dark-error/40 text-light-error dark:text-dark-error font-body text-body-md"
            >
              {errorMessage}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting || (mode === 'admin' && isLoadingAdminStatus)}
            className="mt-gutter-xs inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-lg hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-60"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              {mode === 'admin' ? 'admin_panel_settings' : 'login'}
            </span>
            <span>
              {isSubmitting
                ? 'Processando...'
                : mode === 'admin'
                ? needsAdminClaim
                  ? 'Salvar Senha e Entrar'
                  : 'Entrar como Admin'
                : mode === 'sign-in'
                ? 'Entrar'
                : 'Criar Conta'}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
}
