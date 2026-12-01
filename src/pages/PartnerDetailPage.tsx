import { useState } from 'react';
import {
  buildWhatsAppUrl,
  getPartnerAudios,
  getPartnerMessages,
  getPartnerPhotos,
  type Partner,
  type PartnerMediaKind,
} from '../data/partners';
import { ResilientImage } from '../components/ResilientImage';
import type { MediaModalState } from '../components/MediaModal';
import {
  downloadMediaAsset,
  downloadPartnerVCard,
} from '../utils/download';

interface PartnerDetailPageProps {
  partner: Partner;
  onBack: () => void;
  onOpenMedia: (media: Omit<MediaModalState, 'isOpen'>) => void;
  isAdmin?: boolean;
  onEditPartner?: (partner: Partner) => void;
  onDeletePartner?: (partnerId: string) => Promise<void>;
  onOpenAddContentModal?: (kind?: PartnerMediaKind, partnerId?: string) => void;
  onRemovePartnerContent?: (
    partnerId: string,
    itemId: string,
    kind: PartnerMediaKind
  ) => Promise<void>;
}

export function PartnerDetailPage({
  partner,
  onBack,
  onOpenMedia,
  isAdmin = false,
  onEditPartner,
  onDeletePartner,
  onOpenAddContentModal,
  onRemovePartnerContent,
}: PartnerDetailPageProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const firstName = partner.name.split(' ')[0];
  const mainVideo = partner.videos[0];
  const sideVideos = partner.videos.slice(1);
  const photos = getPartnerPhotos(partner);
  const messages = getPartnerMessages(partner);
  const audios = getPartnerAudios(partner);

  const handleConfirmDelete = async () => {
    if (!onDeletePartner) return;
    try {
      setIsDeleting(true);
      setDeleteError(null);
      await onDeletePartner(partner.id);
      onBack();
    } catch (error) {
      setDeleteError(
        error instanceof Error
          ? error.message
          : 'Não foi possível remover o parceiro.'
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCopy = (label: string, value: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(value).catch(() => {});
    }
    setCopiedField(label);
    window.setTimeout(() => setCopiedField(null), 1800);
  };

  return (
    <main className="flex-1">
      {/* Partner Profile Header */}
      <section className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low">
        <div className="max-w-6xl mx-auto px-gutter-md md:px-page-margin py-gutter-xl flex flex-col gap-gutter-lg md:gap-gutter-xl">
          <button
            type="button"
            onClick={onBack}
            className="hidden md:inline-flex items-center gap-gutter-xs self-start font-label text-label-lg text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_back
            </span>
            <span>Voltar para Parceiros</span>
          </button>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-lg lg:gap-gutter-xl">
            <div className="flex flex-col sm:flex-row sm:items-center gap-gutter-md sm:gap-gutter-lg">
              <div className="w-16 h-16 sm:w-24 sm:h-24 rounded-full overflow-hidden border-2 border-light-primary dark:border-dark-primary shrink-0">
                <ResilientImage
                  src={partner.avatarUrl}
                  alt={partner.name}
                  className="w-full h-full object-cover"
                  fallbackIcon="person"
                />
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <div className="inline-flex items-center gap-gutter-xs self-start px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant">
                  <span
                    className="material-symbols-outlined text-label-lg text-light-secondary dark:text-dark-secondary"
                    aria-hidden="true"
                  >
                    {partner.badgeIcon}
                  </span>
                  <span className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface">
                    {partner.badgeText}
                  </span>
                </div>

                <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface dark:text-dark-on-surface">
                  {partner.name}
                </h1>

                <p className="font-body text-body-md md:text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-2xl text-pretty">
                  {partner.fullBio}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-gutter-sm md:gap-gutter-md shrink-0">
              <a
                href={buildWhatsAppUrl(
                  partner.whatsapp,
                  `Olá ${firstName}, vi seu perfil no site do Anderson Programador`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-lg transition-colors duration-state-change ease-state-change hover:opacity-90 whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  chat
                </span>
                <span>Falar no WhatsApp</span>
              </a>

              <a
                href="#contatos-parceiro"
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-label text-label-lg transition-colors duration-state-change ease-state-change hover:opacity-90 whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  contacts
                </span>
                <span>Ver Contatos</span>
              </a>

              {onEditPartner && (
                <button
                  type="button"
                  onClick={() => onEditPartner(partner)}
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface font-label text-label-lg hover:opacity-90 transition-opacity whitespace-nowrap cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    edit
                  </span>
                  <span>Editar Parceiro</span>
                </button>
              )}

              {onOpenAddContentModal && (
                <button
                  type="button"
                  onClick={() => onOpenAddContentModal('video', partner.id)}
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface font-label text-label-lg hover:opacity-90 transition-opacity whitespace-nowrap cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    library_add
                  </span>
                  <span>Adicionar Mídia</span>
                </button>
              )}

              {isAdmin && onDeletePartner && !confirmDelete && (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded border border-light-error/50 dark:border-dark-error/50 text-light-error dark:text-dark-error font-label text-label-lg hover:bg-light-error/10 dark:hover:bg-dark-error/15 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    delete
                  </span>
                  <span>Remover Parceiro</span>
                </button>
              )}

              {isAdmin && onDeletePartner && confirmDelete && (
                <div className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded border border-light-error/50 dark:border-dark-error/50 bg-light-error/10 dark:bg-dark-error/15">
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    disabled={isDeleting}
                    className="px-gutter-sm py-gutter-xs rounded font-label text-label-sm text-light-on-surface dark:text-dark-on-surface cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmDelete}
                    disabled={isDeleting}
                    className="px-gutter-md py-gutter-xs rounded bg-light-error dark:bg-dark-error text-white font-label text-label-sm hover:opacity-90 cursor-pointer disabled:opacity-60"
                  >
                    {isDeleting ? 'Removendo...' : 'Confirmar Remoção'}
                  </button>
                </div>
              )}
            </div>
          </div>

          {deleteError && (
            <p
              role="alert"
              className="px-gutter-md py-gutter-sm rounded bg-light-error/10 dark:bg-dark-error/15 border border-light-error/40 dark:border-dark-error/40 text-light-error dark:text-dark-error font-body text-body-md"
            >
              {deleteError}
            </p>
          )}
        </div>
      </section>

      {/* Vídeos do Parceiro */}
      {(mainVideo || onOpenAddContentModal) && (
        <section className="max-w-6xl mx-auto px-gutter-md md:px-page-margin py-gutter-xl md:py-section flex flex-col gap-gutter-lg md:gap-gutter-xl">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-secondary dark:text-dark-secondary">
                VÍDEOS DO PARCEIRO
              </span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
                Apresentação e Trabalhos em Vídeo
              </h2>
            </div>

            {onOpenAddContentModal && (
              <button
                type="button"
                onClick={() => onOpenAddContentModal('video', partner.id)}
                className="inline-flex items-center gap-gutter-xs self-start sm:self-auto px-gutter-md py-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface font-label text-label-sm hover:opacity-90 cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  video_call
                </span>
                <span>Adicionar Vídeo</span>
              </button>
            )}
          </div>

          {mainVideo ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
              <div className="lg:col-span-8 rounded-md overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container flex flex-col">
                <div className="relative flex-1 min-h-56 md:min-h-80 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest">
                  <ResilientImage
                    src={mainVideo.imageUrl || partner.coverUrl}
                    alt={mainVideo.title}
                    className="w-full h-full object-cover"
                    fallbackIcon="videocam"
                    fallbackLabel={mainVideo.title || partner.featuredVideoTitle}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onOpenMedia({
                        type: 'video',
                        title: mainVideo.title || partner.featuredVideoTitle,
                        imageUrl: mainVideo.imageUrl || partner.coverUrl,
                        mediaUrl: mainVideo.mediaUrl,
                        duration: mainVideo.duration || partner.featuredVideoDuration,
                      })
                    }
                    aria-label={`Reproduzir ${mainVideo.title || partner.featuredVideoTitle}`}
                    className="absolute inset-0 m-auto w-14 h-14 md:w-16 md:h-16 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container flex items-center justify-center hover:opacity-90 transition-opacity duration-state-change cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-headline-lg" aria-hidden="true">
                      play_arrow
                    </span>
                  </button>
                </div>

                <div className="p-gutter-md md:p-gutter-lg flex items-center justify-between gap-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant">
                  <div>
                    <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                      {mainVideo.title || partner.featuredVideoTitle}
                    </h3>
                    <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {mainVideo.subtitle || partner.featuredVideoSubtitle}
                    </p>
                  </div>
                  <div className="flex items-center gap-gutter-sm shrink-0">
                    <span className="font-label text-label-sm text-light-primary dark:text-dark-primary tabular-nums">
                      {mainVideo.duration || partner.featuredVideoDuration}
                    </span>
                    {isAdmin && onRemovePartnerContent && (
                      <button
                        type="button"
                        onClick={() => onRemovePartnerContent(partner.id, mainVideo.id, 'video')}
                        aria-label={`Remover vídeo ${mainVideo.title}`}
                        className="p-gutter-xs rounded border border-light-error/40 dark:border-dark-error/40 text-light-error dark:text-dark-error hover:bg-light-error/10 cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          delete
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {sideVideos.length > 0 && (
                <div className="lg:col-span-4 flex flex-col gap-gutter-lg">
                  {sideVideos.map((vid) => (
                    <div
                      key={vid.id}
                      className="flex-1 p-gutter-md rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors duration-state-change flex flex-col gap-gutter-sm"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          onOpenMedia({
                            type: 'video',
                            title: vid.title,
                            imageUrl: vid.imageUrl || partner.coverUrl,
                            mediaUrl: vid.mediaUrl,
                            duration: vid.duration,
                          })
                        }
                        className="text-left cursor-pointer flex flex-col gap-gutter-sm"
                      >
                        <div className="relative rounded overflow-hidden w-full">
                          <ResilientImage
                            src={vid.imageUrl || partner.coverUrl}
                            alt={vid.title}
                            className="w-full h-36 object-cover"
                            fallbackIcon="videocam"
                            fallbackLabel={vid.tag || 'Vídeo'}
                          />
                          <span
                            className="material-symbols-outlined text-headline-lg text-light-secondary dark:text-dark-secondary absolute inset-0 m-auto w-10 h-10 flex items-center justify-center"
                            aria-hidden="true"
                          >
                            play_circle
                          </span>
                        </div>
                        <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                          {vid.title || vid.subtitle}
                        </h3>
                        {vid.subtitle && vid.subtitle !== vid.title && (
                          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            {vid.subtitle}
                          </p>
                        )}
                      </button>

                      <div className="flex items-center justify-between gap-gutter-sm pt-gutter-xs">
                        <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                          {vid.duration || '01:00'} • {vid.tag || 'Vídeo'}
                        </span>
                        {isAdmin && onRemovePartnerContent && (
                          <button
                            type="button"
                            onClick={() => onRemovePartnerContent(partner.id, vid.id, 'video')}
                            aria-label={`Remover vídeo ${vid.title}`}
                            className="p-gutter-xs rounded border border-light-error/40 dark:border-dark-error/40 text-light-error dark:text-dark-error hover:bg-light-error/10 cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                              delete
                            </span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Nenhum vídeo cadastrado para este parceiro ainda.
            </p>
          )}
        </section>
      )}

      {/* Galeria de Imagens */}
      {(photos.length > 0 || onOpenAddContentModal) && (
        <section className="border-y border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low">
          <div className="max-w-6xl mx-auto px-gutter-md md:px-page-margin py-gutter-xl md:py-section flex flex-col gap-gutter-lg md:gap-gutter-xl">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-primary dark:text-dark-primary">
                  GALERIA DE IMAGENS
                </span>
                <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
                  Fotos e Bastidores
                </h2>
              </div>

              {onOpenAddContentModal && (
                <button
                  type="button"
                  onClick={() => onOpenAddContentModal('photo', partner.id)}
                  className="inline-flex items-center gap-gutter-xs self-start sm:self-auto px-gutter-md py-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface font-label text-label-sm hover:opacity-90 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    add_photo_alternate
                  </span>
                  <span>Adicionar Foto</span>
                </button>
              )}
            </div>

            {photos.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 items-stretch gap-gutter-sm md:gap-gutter-lg">
                {photos.map((photo) => (
                  <article
                    key={photo.id}
                    className="h-full flex flex-col justify-between gap-gutter-sm p-gutter-sm md:p-gutter-md rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        onOpenMedia({
                          type: 'image',
                          title: `${partner.name} — ${photo.title}`,
                          imageUrl: photo.imageUrl || partner.coverUrl,
                        })
                      }
                      className="text-left flex flex-col gap-gutter-sm hover:opacity-90 transition-opacity cursor-pointer"
                    >
                      <ResilientImage
                        src={photo.imageUrl || partner.coverUrl}
                        alt={photo.title}
                        className="w-full h-32 md:h-52 object-cover rounded"
                        fallbackIcon="photo"
                        fallbackLabel={photo.title}
                      />
                      <span className="font-headline text-body-md md:text-title-md font-semibold text-light-on-surface dark:text-dark-on-surface">
                        {photo.title}
                      </span>
                      <span className="font-body text-label-sm md:text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {photo.subtitle}
                      </span>
                    </button>

                    <div className="pt-gutter-xs border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-gutter-xs">
                      {isAdmin && onRemovePartnerContent ? (
                        <button
                          type="button"
                          onClick={() => onRemovePartnerContent(partner.id, photo.id, 'photo')}
                          aria-label={`Remover foto ${photo.title}`}
                          className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded border border-light-error/40 dark:border-dark-error/40 text-light-error dark:text-dark-error font-label text-label-sm hover:bg-light-error/10 cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            delete
                          </span>
                        </button>
                      ) : (
                        <span />
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          downloadMediaAsset(
                            photo.imageUrl || partner.coverUrl,
                            `${partner.name} — ${photo.title}`
                          )
                        }
                        className="inline-flex items-center gap-gutter-xs px-gutter-sm md:px-gutter-md py-gutter-xs rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface font-label text-label-sm hover:opacity-90 cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          download
                        </span>
                        <span>Baixar</span>
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Nenhuma foto publicada para este parceiro ainda.
              </p>
            )}
          </div>
        </section>
      )}

      {/* Mensagens Escritas */}
      {(messages.length > 0 || onOpenAddContentModal) && (
        <section className="max-w-6xl mx-auto px-gutter-md md:px-page-margin py-gutter-xl md:py-section flex flex-col gap-gutter-lg md:gap-gutter-xl">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-secondary dark:text-dark-secondary">
                MENSAGENS ESCRITAS
              </span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
                Recados e Comunicados
              </h2>
            </div>

            {onOpenAddContentModal && (
              <button
                type="button"
                onClick={() => onOpenAddContentModal('message', partner.id)}
                className="inline-flex items-center gap-gutter-xs self-start sm:self-auto px-gutter-md py-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface font-label text-label-sm hover:opacity-90 cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  edit_note
                </span>
                <span>Escrever Mensagem</span>
              </button>
            )}
          </div>

          {messages.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
              {messages.map((msg) => (
                <article
                  key={msg.id}
                  className="p-gutter-lg rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col justify-between gap-gutter-md"
                >
                  <div className="flex flex-col gap-gutter-xs">
                    <div className="flex items-start justify-between gap-gutter-sm">
                      <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                        {msg.title}
                      </h3>
                      {isAdmin && onRemovePartnerContent && (
                        <button
                          type="button"
                          onClick={() => onRemovePartnerContent(partner.id, msg.id, 'message')}
                          aria-label={`Remover mensagem ${msg.title}`}
                          className="p-gutter-xs rounded border border-light-error/40 dark:border-dark-error/40 text-light-error dark:text-dark-error hover:bg-light-error/10 cursor-pointer shrink-0"
                        >
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            delete
                          </span>
                        </button>
                      )}
                    </div>
                    {msg.subtitle && (
                      <p className="font-label text-label-sm text-light-secondary dark:text-dark-secondary">
                        {msg.subtitle}
                      </p>
                    )}
                    <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-pre-line leading-relaxed pt-gutter-xs">
                      {msg.text || msg.subtitle}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Nenhuma mensagem escrita publicada para este parceiro ainda.
            </p>
          )}
        </section>
      )}

      {/* Áudios do Parceiro */}
      {(audios.length > 0 || onOpenAddContentModal) && (
        <section className="border-t border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low">
          <div className="max-w-6xl mx-auto px-gutter-md md:px-page-margin py-gutter-xl md:py-section flex flex-col gap-gutter-lg md:gap-gutter-xl">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-primary dark:text-dark-primary">
                  ÁUDIOS E GRAVAÇÕES
                </span>
                <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
                  Áudios do Parceiro
                </h2>
              </div>

              {onOpenAddContentModal && (
                <button
                  type="button"
                  onClick={() => onOpenAddContentModal('audio', partner.id)}
                  className="inline-flex items-center gap-gutter-xs self-start sm:self-auto px-gutter-md py-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface font-label text-label-sm hover:opacity-90 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    graphic_eq
                  </span>
                  <span>Adicionar Áudio</span>
                </button>
              )}
            </div>

            {audios.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
                {audios.map((aud) => (
                  <article
                    key={aud.id}
                    className="p-gutter-lg rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-md"
                  >
                    <div className="flex items-start justify-between gap-gutter-sm">
                      <div className="flex items-center gap-gutter-sm">
                        <span
                          className="material-symbols-outlined text-headline-md text-light-secondary dark:text-dark-secondary"
                          aria-hidden="true"
                        >
                          graphic_eq
                        </span>
                        <div>
                          <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                            {aud.title}
                          </h3>
                          {aud.subtitle && (
                            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                              {aud.subtitle}
                            </p>
                          )}
                        </div>
                      </div>

                      {isAdmin && onRemovePartnerContent && (
                        <button
                          type="button"
                          onClick={() => onRemovePartnerContent(partner.id, aud.id, 'audio')}
                          aria-label={`Remover áudio ${aud.title}`}
                          className="p-gutter-xs rounded border border-light-error/40 dark:border-dark-error/40 text-light-error dark:text-dark-error hover:bg-light-error/10 cursor-pointer shrink-0"
                        >
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            delete
                          </span>
                        </button>
                      )}
                    </div>

                    {aud.mediaUrl && (
                      <audio
                        controls
                        preload="metadata"
                        src={aud.mediaUrl}
                        className="w-full"
                      />
                    )}

                    <div className="flex items-center justify-between gap-gutter-sm pt-gutter-xs border-t border-light-outline-variant dark:border-dark-outline-variant">
                      <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                        {aud.duration || 'Áudio'}
                      </span>
                      {aud.mediaUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            downloadMediaAsset(aud.mediaUrl!, `${partner.name} — ${aud.title}`)
                          }
                          className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface font-label text-label-sm hover:opacity-90 cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            download
                          </span>
                          <span>Baixar</span>
                        </button>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Nenhum áudio publicado para este parceiro ainda.
              </p>
            )}
          </div>
        </section>
      )}

      {/* Contatos e Serviços do Parceiro */}
      <section
        id="contatos-parceiro"
        className="max-w-6xl mx-auto px-gutter-md md:px-page-margin py-gutter-xl md:py-section grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg lg:gap-gutter-xl"
      >
        <div className="p-gutter-lg md:p-gutter-xl rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-secondary dark:text-dark-secondary">
              CONTATO DIRETO
            </span>
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              Canais de Atendimento
            </h2>
          </div>

          <div className="flex flex-col gap-gutter-md">
            <button
              type="button"
              onClick={() => handleCopy('whatsapp', partner.whatsapp)}
              className="flex items-center justify-between gap-gutter-md p-gutter-md rounded bg-light-surface-container-low dark:bg-dark-surface-container-low hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors cursor-pointer text-left"
              title="Clique para copiar"
            >
              <div className="flex items-center gap-gutter-sm">
                <span
                  className="material-symbols-outlined text-title-md text-light-primary dark:text-dark-primary"
                  aria-hidden="true"
                >
                  chat
                </span>
                <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                  WhatsApp
                </span>
              </div>
              <span className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface tabular-nums">
                {copiedField === 'whatsapp' ? 'Copiado!' : partner.whatsapp}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleCopy('instagram', partner.instagram)}
              className="flex items-center justify-between gap-gutter-md p-gutter-md rounded bg-light-surface-container-low dark:bg-dark-surface-container-low hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors cursor-pointer text-left"
              title="Clique para copiar"
            >
              <div className="flex items-center gap-gutter-sm">
                <span
                  className="material-symbols-outlined text-title-md text-light-secondary dark:text-dark-secondary"
                  aria-hidden="true"
                >
                  alternate_email
                </span>
                <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                  Instagram
                </span>
              </div>
              <span className="font-label text-label-sm text-light-primary dark:text-dark-primary">
                {copiedField === 'instagram' ? 'Copiado!' : partner.instagram}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleCopy('email', partner.email)}
              className="flex items-center justify-between gap-gutter-md p-gutter-md rounded bg-light-surface-container-low dark:bg-dark-surface-container-low hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors cursor-pointer text-left"
              title="Clique para copiar"
            >
              <div className="flex items-center gap-gutter-sm">
                <span
                  className="material-symbols-outlined text-title-md text-light-primary dark:text-dark-primary"
                  aria-hidden="true"
                >
                  mail
                </span>
                <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                  E-mail
                </span>
              </div>
              <span className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface truncate">
                {copiedField === 'email' ? 'Copiado!' : partner.email}
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => downloadPartnerVCard(partner)}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface font-label text-label-lg hover:opacity-90 transition-opacity duration-state-change self-start whitespace-nowrap cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              download
            </span>
            <span>Baixar Contato (.vcf)</span>
          </button>
        </div>

        <div
          id="contato"
          className="p-gutter-lg md:p-gutter-xl rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col justify-between gap-gutter-lg"
        >
          <div className="flex flex-col gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-primary dark:text-dark-primary">
                SERVIÇOS OFERECIDOS
              </span>
              <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                Como {firstName} pode ajudar seu negócio
              </h2>
            </div>

            <ul className="flex flex-col gap-gutter-sm">
              {partner.services.map((service, index) => (
                <li
                  key={index}
                  className="flex items-center gap-gutter-sm font-body text-body-md md:text-body-lg text-light-on-surface dark:text-dark-on-surface"
                >
                  <span
                    className="material-symbols-outlined text-title-md text-light-secondary dark:text-dark-secondary shrink-0"
                    aria-hidden="true"
                  >
                    check_circle
                  </span>
                  <span>{service}</span>
                </li>
              ))}
            </ul>
          </div>

          <a
            href={buildWhatsAppUrl(
              partner.whatsapp,
              `Olá ${firstName}, vi seu perfil no site do Anderson Programador`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-lg transition-colors duration-state-change ease-state-change hover:opacity-90 self-start whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              chat
            </span>
            <span>Falar com {firstName}</span>
          </a>
        </div>
      </section>
    </main>
  );
}
