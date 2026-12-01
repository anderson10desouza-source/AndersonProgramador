import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import type { Partner, PartnerMediaItem, PartnerMediaKind } from '../data/partners';

interface AddPartnerContentModalProps {
  isOpen: boolean;
  partners: Partner[];
  initialPartnerId?: string;
  initialKind?: PartnerMediaKind;
  authToken: string | null;
  onClose: () => void;
  onAuthExpired?: () => void;
  onAddContent: (partnerId: string, item: PartnerMediaItem) => Promise<void>;
}

const KIND_LABELS: { id: PartnerMediaKind; label: string; icon: string }[] = [
  { id: 'video', label: 'Vídeo', icon: 'videocam' },
  { id: 'photo', label: 'Foto', icon: 'photo_camera' },
  { id: 'message', label: 'Mensagem', icon: 'chat_bubble' },
  { id: 'audio', label: 'Áudio', icon: 'graphic_eq' },
];

const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;

export function AddPartnerContentModal({
  isOpen,
  partners,
  initialPartnerId,
  initialKind = 'video',
  authToken,
  onClose,
  onAuthExpired,
  onAddContent,
}: AddPartnerContentModalProps) {
  const [selectedPartnerId, setSelectedPartnerId] = useState(
    initialPartnerId || partners[0]?.id || ''
  );
  const [kind, setKind] = useState<PartnerMediaKind>(initialKind);
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [thumbUrl, setThumbUrl] = useState('');
  const [duration, setDuration] = useState('');
  const [messageText, setMessageText] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMessage(null);
    setUploadedFileName(null);
    setSelectedPartnerId(initialPartnerId || partners[0]?.id || '');
    setKind(initialKind);
    setTitle('');
    setSubtitle('');
    setMediaUrl('');
    setThumbUrl('');
    setDuration('');
    setMessageText('');
  }, [isOpen, initialPartnerId, initialKind]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isSubmitting && !isUploading) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isSubmitting, isUploading, onClose]);

  if (!isOpen) return null;

  const isValidMediaUrl = (value: string): boolean => {
    if (!value) return true;
    if (/^\/api\/media\/[0-9a-f-]{36}$/i.test(value)) return true;
    try {
      const parsed = new URL(value);
      return parsed.protocol === 'https:';
    } catch {
      return false;
    }
  };

  const handleFilePick = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (file.size === 0) {
      setErrorMessage('O arquivo selecionado está vazio.');
      return;
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      setErrorMessage('O arquivo deve ter no máximo 25 MB.');
      return;
    }

    try {
      setIsUploading(true);
      setErrorMessage(null);
      setUploadedFileName(null);

      const headers: Record<string, string> = {
        'Content-Type': 'application/octet-stream',
      };
      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }

      const params = new URLSearchParams({
        filename: file.name,
        mimeType: file.type || '',
      });

      const response = await fetch(`/api/media?${params.toString()}`, {
        method: 'POST',
        headers,
        body: file,
      });

      if (response.status === 401) {
        onAuthExpired?.();
        throw new Error(
          'Sua sessão de administrador expirou. Entre novamente como Administrador Anderson.'
        );
      }

      if (response.status === 413) {
        throw new Error('Arquivo muito grande para envio. Envie um arquivo de até 25 MB.');
      }

      const data = (await response.json().catch(() => ({}))) as {
        url?: string;
        error?: string;
      };

      if (!response.ok || !data.url) {
        throw new Error(
          data.error || `Falha ao enviar o arquivo (${response.status}).`
        );
      }

      if (kind === 'photo') {
        setThumbUrl(data.url);
      } else {
        setMediaUrl(data.url);
      }
      setUploadedFileName(file.name);
      if (!title.trim()) {
        setTitle(file.name.replace(/\.[^.]+$/, ''));
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Erro ao enviar mídia.'
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);

    if (!selectedPartnerId) {
      setErrorMessage('Selecione o parceiro.');
      return;
    }

    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setErrorMessage('Informe um título para este conteúdo.');
      return;
    }

    const cleanMedia = mediaUrl.trim();
    const cleanThumb = thumbUrl.trim();
    const cleanMessage = messageText.trim();

    if (kind === 'message') {
      if (!cleanMessage) {
        setErrorMessage('Escreva o texto da mensagem.');
        return;
      }
    } else if (kind === 'photo') {
      if (!cleanThumb) {
        setErrorMessage('Informe a URL da foto ou envie um arquivo de imagem.');
        return;
      }
      if (!isValidMediaUrl(cleanThumb)) {
        setErrorMessage('Use um link https:// válido ou envie um arquivo.');
        return;
      }
    } else if (kind === 'video') {
      if (!cleanMedia && !cleanThumb) {
        setErrorMessage('Informe o link ou arquivo do vídeo (ou uma capa).');
        return;
      }
      if (!isValidMediaUrl(cleanMedia) || !isValidMediaUrl(cleanThumb)) {
        setErrorMessage('Os links devem começar com https://');
        return;
      }
    } else if (kind === 'audio') {
      if (!cleanMedia) {
        setErrorMessage('Informe o link https:// do áudio ou envie um arquivo de áudio.');
        return;
      }
      if (!isValidMediaUrl(cleanMedia)) {
        setErrorMessage('O link do áudio deve começar com https://');
        return;
      }
    }

    const newItem: PartnerMediaItem = {
      id: `${kind}-${Date.now()}`,
      title: cleanTitle,
      subtitle:
        subtitle.trim() ||
        (kind === 'message'
          ? 'Mensagem do parceiro'
          : kind === 'audio'
          ? 'Áudio de apresentação'
          : kind === 'video'
          ? 'Vídeo do parceiro'
          : 'Foto do portfólio'),
      imageUrl: kind === 'photo' ? cleanThumb : cleanThumb,
      ...(cleanMedia && kind !== 'photo' && kind !== 'message'
        ? { mediaUrl: cleanMedia }
        : {}),
      ...(kind === 'message' ? { text: cleanMessage } : {}),
      kind,
      ...(duration.trim() ? { duration: duration.trim() } : {}),
      tag:
        kind === 'video'
          ? 'Vídeo'
          : kind === 'audio'
          ? 'Áudio'
          : kind === 'message'
          ? 'Mensagem'
          : 'Foto',
      createdAt: new Date().toISOString(),
    };

    try {
      setIsSubmitting(true);
      await onAddContent(selectedPartnerId, newItem);
      onClose();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Não foi possível salvar o conteúdo.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const fileAccept =
    kind === 'photo'
      ? 'image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp'
      : kind === 'video'
      ? 'video/mp4,video/webm,video/quicktime,video/x-m4v,video/3gpp,.mp4,.webm,.mov,.m4v,.3gp'
      : 'audio/mpeg,audio/mp3,audio/mp4,audio/x-m4a,audio/aac,audio/ogg,audio/wav,audio/webm,.mp3,.m4a,.ogg,.wav,.aac';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-content-title"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-light-surface-container-lowest/90 dark:bg-dark-surface-container-lowest/90 backdrop-blur-xs flex items-center justify-center p-gutter-md md:p-gutter-lg"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl flex flex-col gap-gutter-lg max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between gap-gutter-md">
          <h3
            id="add-content-title"
            className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface"
          >
            Adicionar Conteúdo do Parceiro
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar formulário de conteúdo"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface hover:opacity-90 cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <label
              htmlFor="content-partner"
              className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
            >
              Parceiro
            </label>
            <select
              id="content-partner"
              value={selectedPartnerId}
              onChange={(e) => setSelectedPartnerId(e.target.value)}
              className="px-gutter-md py-gutter-sm rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
            >
              {partners.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — {p.role}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-xs p-gutter-xs rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
            {KIND_LABELS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setKind(item.id);
                  setErrorMessage(null);
                }}
                className={`inline-flex items-center justify-center gap-1 px-gutter-sm py-gutter-sm rounded font-label text-label-sm transition-colors cursor-pointer ${
                  kind === item.id
                    ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label
              htmlFor="content-title"
              className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
            >
              Título
            </label>
            <input
              id="content-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                kind === 'message'
                  ? 'Ex: Depoimento ou Comunicado'
                  : kind === 'audio'
                  ? 'Ex: Áudio de apresentação'
                  : kind === 'video'
                  ? 'Ex: Vídeo do serviço em execução'
                  : 'Ex: Foto do projeto concluído'
              }
              className="px-gutter-md py-gutter-sm rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
            />
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label
              htmlFor="content-subtitle"
              className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
            >
              Subtítulo / Legenda (opcional)
            </label>
            <input
              id="content-subtitle"
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Breve descrição ou contexto"
              className="px-gutter-md py-gutter-sm rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
            />
          </div>

          {kind === 'message' ? (
            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="content-message"
                className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
              >
                Mensagem Escrita
              </label>
              <textarea
                id="content-message"
                rows={4}
                required
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                placeholder="Digite a mensagem, aviso ou recado para os visitantes..."
                className="px-gutter-md py-gutter-sm rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:border-light-primary dark:focus:border-dark-primary resize-none"
              />
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="content-file-upload"
                  className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                >
                  Enviar arquivo do dispositivo (até 25 MB)
                </label>
                <label
                  htmlFor="content-file-upload"
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded border border-dashed border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-label text-label-sm hover:opacity-90 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    upload_file
                  </span>
                  <span>
                    {isUploading
                      ? 'Enviando arquivo...'
                      : kind === 'photo'
                      ? 'Escolher imagem (JPG, PNG, WebP)'
                      : kind === 'video'
                      ? 'Escolher vídeo (MP4, MOV, WebM)'
                      : 'Escolher áudio (MP3, M4A, OGG, WAV)'}
                  </span>
                </label>
                <input
                  id="content-file-upload"
                  type="file"
                  accept={fileAccept}
                  onChange={handleFilePick}
                  className="sr-only"
                />
                {uploadedFileName && (
                  <p className="font-label text-label-sm text-light-primary dark:text-dark-primary">
                    Arquivo enviado: {uploadedFileName}
                  </p>
                )}
              </div>

              {kind === 'photo' ? (
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="content-photo-url"
                    className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                  >
                    Ou link da foto (HTTPS)
                  </label>
                  <input
                    id="content-photo-url"
                    type="text"
                    value={thumbUrl}
                    onChange={(e) => setThumbUrl(e.target.value)}
                    placeholder="https://..."
                    className="px-gutter-md py-gutter-sm rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
                  />
                </div>
              ) : (
                <>
                  <div className="flex flex-col gap-gutter-xs">
                    <label
                      htmlFor="content-media-url"
                      className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                    >
                      {kind === 'video'
                        ? 'Ou link do vídeo (HTTPS)'
                        : 'Ou link do áudio (HTTPS)'}
                    </label>
                    <input
                      id="content-media-url"
                      type="text"
                      value={mediaUrl}
                      onChange={(e) => setMediaUrl(e.target.value)}
                      placeholder={
                        kind === 'video' ? 'https://.../video.mp4' : 'https://.../audio.mp3'
                      }
                      className="px-gutter-md py-gutter-sm rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                    {kind === 'video' && (
                      <div className="flex flex-col gap-gutter-xs">
                        <label
                          htmlFor="content-thumb-url"
                          className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                        >
                          Imagem de capa (opcional)
                        </label>
                        <input
                          id="content-thumb-url"
                          type="text"
                          value={thumbUrl}
                          onChange={(e) => setThumbUrl(e.target.value)}
                          placeholder="https://..."
                          className="px-gutter-md py-gutter-sm rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
                        />
                      </div>
                    )}

                    <div className="flex flex-col gap-gutter-xs">
                      <label
                        htmlFor="content-duration"
                        className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                      >
                        Duração (opcional)
                      </label>
                      <input
                        id="content-duration"
                        type="text"
                        value={duration}
                        onChange={(e) => setDuration(e.target.value)}
                        placeholder="01:15"
                        className="px-gutter-md py-gutter-sm rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
                      />
                    </div>
                  </div>
                </>
              )}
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
            disabled={isSubmitting || isUploading}
            className="mt-gutter-sm inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-lg hover:opacity-90 transition-opacity duration-state-change cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              check
            </span>
            <span>{isSubmitting ? 'Salvando...' : 'Salvar Conteúdo'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
