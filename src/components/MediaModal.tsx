import { useEffect, useState } from 'react';
import { downloadMediaAsset } from '../utils/download';
import { ResilientImage } from './ResilientImage';

export interface MediaModalState {
  isOpen: boolean;
  type: 'image' | 'video';
  title: string;
  imageUrl: string;
  mediaUrl?: string;
  duration?: string;
}

interface MediaModalProps {
  media: MediaModalState | null;
  onClose: () => void;
}

function parseDurationSeconds(duration?: string): number {
  if (!duration) return 84;
  const parts = duration.split(':').map(Number);
  if (parts.length === 2 && !Number.isNaN(parts[0]) && !Number.isNaN(parts[1])) {
    return parts[0] * 60 + parts[1];
  }
  return 84;
}

function formatSeconds(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = Math.floor(totalSeconds % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function MediaModal({ media, onClose }: MediaModalProps) {
  const [isPlaying, setIsPlaying] = useState(true);
  const [elapsed, setElapsed] = useState(0);
  const [isDownloading, setIsDownloading] = useState(false);

  const totalSeconds = parseDurationSeconds(media?.duration);
  const hasRealVideo = Boolean(media?.type === 'video' && media?.mediaUrl);

  useEffect(() => {
    if (!media?.isOpen) return;
    setIsPlaying(true);
    setElapsed(0);
    setIsDownloading(false);
  }, [media?.isOpen, media?.title, media?.imageUrl, media?.mediaUrl]);

  useEffect(() => {
    if (!media?.isOpen || media.type !== 'video' || hasRealVideo || !isPlaying) return;
    const interval = window.setInterval(() => {
      setElapsed((prev) => (prev + 1 >= totalSeconds ? 0 : prev + 1));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [media?.isOpen, media?.type, hasRealVideo, isPlaying, totalSeconds]);

  useEffect(() => {
    if (!media?.isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [media?.isOpen, onClose]);

  if (!media?.isOpen) return null;

  const progressPct = totalSeconds > 0 ? Math.min(100, (elapsed / totalSeconds) * 100) : 0;

  const handleDownload = async () => {
    try {
      setIsDownloading(true);
      await downloadMediaAsset(media.mediaUrl || media.imageUrl, media.title);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="media-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-light-surface-container-lowest/90 dark:bg-dark-surface-container-lowest/90 backdrop-blur-xs flex items-center justify-center p-gutter-md md:p-gutter-lg"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl rounded-xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
      >
        <div className="flex items-center justify-between gap-gutter-md">
          <h3
            id="media-modal-title"
            className="font-headline text-title-md md:text-headline-md text-light-on-surface dark:text-dark-on-surface truncate"
          >
            {media.title}
          </h3>
          <div className="flex items-center gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={handleDownload}
              disabled={isDownloading}
              aria-label={`Baixar ${media.title}`}
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-sm hover:opacity-90 whitespace-nowrap cursor-pointer disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                download
              </span>
              <span>{isDownloading ? 'Baixando...' : 'Baixar'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar mídia"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface hover:opacity-90 shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                close
              </span>
            </button>
          </div>
        </div>

        <div className="relative rounded-md overflow-hidden bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest">
          {hasRealVideo && media.mediaUrl ? (
            <video
              src={media.mediaUrl}
              poster={media.imageUrl || undefined}
              controls
              autoPlay
              playsInline
              className="w-full max-h-96 bg-black"
            />
          ) : (
            <>
              <ResilientImage
                src={media.imageUrl}
                alt={media.title}
                className="w-full max-h-96 min-h-60 object-cover"
                fallbackIcon={media.type === 'video' ? 'videocam' : 'photo'}
                fallbackLabel={media.title}
              />

              {media.type === 'video' && (
                <div className="p-gutter-md bg-light-surface-container-high dark:bg-dark-surface-container-high flex flex-col gap-gutter-sm">
                  <div className="w-full h-1.5 rounded-full bg-light-outline-variant/40 dark:bg-dark-outline-variant/40 overflow-hidden">
                    <div
                      className="h-full bg-light-secondary-container dark:bg-dark-secondary-container transition-all duration-300"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-gutter-md">
                    <button
                      type="button"
                      onClick={() => setIsPlaying((prev) => !prev)}
                      className="inline-flex items-center gap-gutter-sm text-light-on-surface dark:text-dark-on-surface hover:opacity-80 cursor-pointer"
                    >
                      <span
                        className="material-symbols-outlined text-headline-md text-light-secondary dark:text-dark-secondary"
                        aria-hidden="true"
                      >
                        {isPlaying ? 'pause' : 'play_arrow'}
                      </span>
                      <span className="font-label text-label-sm">
                        {isPlaying
                          ? 'Reproduzindo apresentação em vídeo do parceiro'
                          : 'Apresentação pausada'}
                      </span>
                    </button>
                    <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums shrink-0">
                      {formatSeconds(elapsed)} / {media.duration || '01:24'}
                    </span>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
