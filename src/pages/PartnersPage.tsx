import { useState } from 'react';
import {
  ANDERSON_CONTACT,
  buildWhatsAppUrl,
  getPartnerAudios,
  getPartnerMessages,
  getPartnerPhotos,
  type Partner,
  type PartnerMediaKind,
} from '../data/partners';
import { ResilientImage } from '../components/ResilientImage';
import type { MediaModalState } from '../components/MediaModal';
import type { AuthUser } from '../components/AuthModal';
import {
  downloadMediaAsset,
  downloadPartnersCsv,
  downloadPartnerVCard,
} from '../utils/download';

type PartnersTab = 'todos' | 'imagens' | 'videos' | 'mensagens' | 'audios' | 'contatos';

interface PartnersPageProps {
  partners: Partner[];
  onSelectPartner: (partnerId: string) => void;
  onOpenAddModal: () => void;
  onEditPartner?: (partner: Partner) => void;
  onDeletePartner?: (partnerId: string) => Promise<void>;
  onOpenAddContentModal?: (kind?: PartnerMediaKind, partnerId?: string) => void;
  onRemovePartnerContent?: (
    partnerId: string,
    itemId: string,
    kind: PartnerMediaKind
  ) => Promise<void>;
  onOpenMedia: (media: Omit<MediaModalState, 'isOpen'>) => void;
  authUser?: AuthUser | null;
  onOpenAuthModal?: () => void;
  onSignOut?: () => void;
}

export function PartnersPage({
  partners,
  onSelectPartner,
  onOpenAddModal,
  onEditPartner,
  onDeletePartner,
  onOpenAddContentModal,
  onRemovePartnerContent,
  onOpenMedia,
  authUser,
  onOpenAuthModal,
  onSignOut,
}: PartnersPageProps) {
  const [activeTab, setActiveTab] = useState<PartnersTab>('todos');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const isAdmin = Boolean(authUser?.isAdmin);

  const handleConfirmDelete = async (partnerId: string) => {
    if (!onDeletePartner) return;
    try {
      setDeletingId(partnerId);
      setDeleteError(null);
      await onDeletePartner(partnerId);
      setConfirmDeleteId(null);
    } catch (error) {
      setDeleteError(
        error instanceof Error
          ? error.message
          : 'Não foi possível remover o parceiro.'
      );
    } finally {
      setDeletingId(null);
    }
  };

  const allPhotoItems = partners.flatMap((partner) =>
    getPartnerPhotos(partner).map((item) => ({
      ...item,
      partnerId: partner.id,
      partnerName: partner.name,
      partnerRole: partner.role,
      displayTitle: `${partner.name} — ${item.title}`,
    }))
  );

  const allVideoItems = partners.flatMap((partner) =>
    partner.videos.map((item) => ({
      ...item,
      partnerId: partner.id,
      partnerName: partner.name,
      displayTitle: item.title,
      shortTitle: `${partner.name} — ${item.title}`,
    }))
  );

  const allMessageItems = partners.flatMap((partner) =>
    getPartnerMessages(partner).map((item) => ({
      ...item,
      partnerId: partner.id,
      partnerName: partner.name,
      partnerRole: partner.role,
    }))
  );

  const allAudioItems = partners.flatMap((partner) =>
    getPartnerAudios(partner).map((item) => ({
      ...item,
      partnerId: partner.id,
      partnerName: partner.name,
      partnerRole: partner.role,
    }))
  );

  return (
    <main className="flex-1">
      {/* Parceiros Header */}
      <section className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low">
        <div className="max-w-6xl mx-auto px-gutter-md md:px-page-margin py-gutter-xl md:py-section flex flex-col md:flex-row md:items-end justify-between gap-gutter-lg md:gap-gutter-xl">
          <div className="flex flex-col gap-gutter-md max-w-2xl">
            <div className="inline-flex items-center gap-gutter-sm self-start px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant">
              <span
                className="material-symbols-outlined text-title-md text-light-secondary dark:text-dark-secondary"
                aria-hidden="true"
              >
                groups
              </span>
              <span className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface">
                ESPAÇO PARCEIROS
              </span>
            </div>

            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance">
              Amigos Parceiros
            </h1>

            <p className="font-body text-body-md md:text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
              Espaço dedicado para divulgar imagens, vídeos e contatos diretos dos profissionais parceiros que trabalham junto com Anderson Programador.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm self-start md:self-auto shrink-0">
            {authUser ? (
              <div className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface">
                <span
                  className="material-symbols-outlined text-title-md text-light-primary dark:text-dark-primary"
                  aria-hidden="true"
                >
                  {isAdmin ? 'admin_panel_settings' : 'account_circle'}
                </span>
                <span className="font-label text-label-sm max-w-[180px] truncate">
                  {isAdmin
                    ? 'Admin: Anderson'
                    : authUser.name || authUser.email}
                </span>
                {!isAdmin && onOpenAuthModal && (
                  <button
                    type="button"
                    onClick={onOpenAuthModal}
                    className="inline-flex items-center gap-1 pl-gutter-sm border-l border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
                  >
                    <span>Acesso Admin</span>
                  </button>
                )}
                {onSignOut && (
                  <button
                    type="button"
                    onClick={onSignOut}
                    aria-label="Sair da conta"
                    className="inline-flex items-center gap-1 pl-gutter-sm border-l border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                      logout
                    </span>
                    <span>Sair</span>
                  </button>
                )}
              </div>
            ) : (
              onOpenAuthModal && (
                <button
                  type="button"
                  onClick={onOpenAuthModal}
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface font-label text-label-lg transition-colors duration-state-change ease-state-change hover:opacity-90 whitespace-nowrap cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    admin_panel_settings
                  </span>
                  <span>Entrar (Admin)</span>
                </button>
              )
            )}

            {onOpenAddContentModal && (
              <button
                type="button"
                onClick={() => onOpenAddContentModal('video')}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-lg transition-colors duration-state-change ease-state-change hover:opacity-90 whitespace-nowrap cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  library_add
                </span>
                <span>Adicionar Mídia / Mensagem</span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenAddModal}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-label text-label-lg transition-colors duration-state-change ease-state-change hover:opacity-90 whitespace-nowrap cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                person_add
              </span>
              <span>Adicionar Parceiro</span>
            </button>
          </div>
        </div>
      </section>

      {/* Tabs & Content */}
      <section className="max-w-6xl mx-auto px-gutter-md md:px-page-margin py-gutter-xl md:py-section flex flex-col gap-gutter-lg md:gap-gutter-xl">
        <div className="flex flex-col gap-gutter-lg md:gap-gutter-xl">
          <div
            role="tablist"
            aria-label="Visualização de Parceiros"
            className="inline-flex flex-wrap items-center gap-gutter-xs self-start p-gutter-xs rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant"
          >
            <button
              role="tab"
              type="button"
              id="tab-todos"
              aria-selected={activeTab === 'todos'}
              onClick={() => setActiveTab('todos')}
              className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded font-label text-label-sm md:text-label-lg transition-colors duration-state-change whitespace-nowrap cursor-pointer ${
                activeTab === 'todos'
                  ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                grid_view
              </span>
              <span>Todos os Parceiros</span>
            </button>

            <button
              role="tab"
              type="button"
              id="tab-imagens"
              aria-selected={activeTab === 'imagens'}
              onClick={() => setActiveTab('imagens')}
              className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded font-label text-label-sm md:text-label-lg transition-colors duration-state-change whitespace-nowrap cursor-pointer ${
                activeTab === 'imagens'
                  ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                photo_library
              </span>
              <span>Fotos</span>
            </button>

            <button
              role="tab"
              type="button"
              id="tab-videos"
              aria-selected={activeTab === 'videos'}
              onClick={() => setActiveTab('videos')}
              className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded font-label text-label-sm md:text-label-lg transition-colors duration-state-change whitespace-nowrap cursor-pointer ${
                activeTab === 'videos'
                  ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                play_circle
              </span>
              <span>Vídeos</span>
            </button>

            <button
              role="tab"
              type="button"
              id="tab-mensagens"
              aria-selected={activeTab === 'mensagens'}
              onClick={() => setActiveTab('mensagens')}
              className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded font-label text-label-sm md:text-label-lg transition-colors duration-state-change whitespace-nowrap cursor-pointer ${
                activeTab === 'mensagens'
                  ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                chat_bubble
              </span>
              <span>Mensagens</span>
            </button>

            <button
              role="tab"
              type="button"
              id="tab-audios"
              aria-selected={activeTab === 'audios'}
              onClick={() => setActiveTab('audios')}
              className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded font-label text-label-sm md:text-label-lg transition-colors duration-state-change whitespace-nowrap cursor-pointer ${
                activeTab === 'audios'
                  ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                graphic_eq
              </span>
              <span>Áudios</span>
            </button>

            <button
              role="tab"
              type="button"
              id="tab-contatos"
              aria-selected={activeTab === 'contatos'}
              onClick={() => setActiveTab('contatos')}
              className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded font-label text-label-sm md:text-label-lg transition-colors duration-state-change whitespace-nowrap cursor-pointer ${
                activeTab === 'contatos'
                  ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                contacts
              </span>
              <span>Contatos Rápidos</span>
            </button>
          </div>

          {/* Panel 1: Todos os Parceiros */}
          {activeTab === 'todos' && (
            <div role="tabpanel" aria-labelledby="tab-todos" className="flex flex-col gap-gutter-md">
              {deleteError && (
                <p
                  role="alert"
                  className="px-gutter-md py-gutter-sm rounded bg-light-error/10 dark:bg-dark-error/15 border border-light-error/40 dark:border-dark-error/40 text-light-error dark:text-dark-error font-body text-body-md"
                >
                  {deleteError}
                </p>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 items-stretch gap-gutter-lg">
                {partners.map((partner) => (
                  <article
                    key={partner.id}
                    className="h-full flex flex-col justify-between gap-gutter-md p-gutter-lg rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant"
                  >
                    <div className="flex flex-col gap-gutter-md">
                      <header className="flex items-center justify-between gap-gutter-sm">
                        <button
                          type="button"
                          onClick={() => onSelectPartner(partner.id)}
                          className="flex items-center gap-gutter-md text-left group cursor-pointer min-w-0"
                        >
                          <div className="w-12 h-12 rounded-full overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant shrink-0">
                            <ResilientImage
                              src={partner.avatarUrl}
                              alt={partner.name}
                              className="w-full h-full object-cover"
                              fallbackIcon="person"
                            />
                          </div>
                          <div className="min-w-0">
                            <h2 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface group-hover:text-light-primary dark:group-hover:text-dark-primary transition-colors truncate">
                              {partner.name}
                            </h2>
                            <p className="font-body text-body-md text-light-secondary dark:text-dark-secondary truncate">
                              {partner.role}
                            </p>
                          </div>
                        </button>

                        {isAdmin && (
                          <div className="flex items-center gap-gutter-xs shrink-0">
                            {onEditPartner && (
                              <button
                                type="button"
                                onClick={() => onEditPartner(partner)}
                                aria-label={`Editar ${partner.name}`}
                                title={`Editar ${partner.name}`}
                                className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-light-outline-variant dark:border-dark-outline-variant text-light-primary dark:text-dark-primary hover:bg-light-primary/10 dark:hover:bg-dark-primary/15 transition-colors cursor-pointer"
                              >
                                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                                  edit
                                </span>
                              </button>
                            )}
                            {onDeletePartner && (
                              <button
                                type="button"
                                onClick={() =>
                                  setConfirmDeleteId(
                                    confirmDeleteId === partner.id ? null : partner.id
                                  )
                                }
                                aria-label={`Remover ${partner.name}`}
                                title={`Remover ${partner.name}`}
                                className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-light-outline-variant dark:border-dark-outline-variant text-light-error dark:text-dark-error hover:bg-light-error/10 dark:hover:bg-dark-error/15 transition-colors cursor-pointer"
                              >
                                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                                  delete
                                </span>
                              </button>
                            )}
                          </div>
                        )}
                      </header>

                      {isAdmin && confirmDeleteId === partner.id && (
                        <div className="flex items-center justify-between gap-gutter-sm p-gutter-sm rounded bg-light-error/10 dark:bg-dark-error/15 border border-light-error/30 dark:border-dark-error/30">
                          <span className="font-label text-label-sm text-light-error dark:text-dark-error">
                            Remover este parceiro?
                          </span>
                          <div className="flex items-center gap-gutter-xs shrink-0">
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              disabled={deletingId === partner.id}
                              className="px-gutter-sm py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm text-light-on-surface dark:text-dark-on-surface cursor-pointer"
                            >
                              Cancelar
                            </button>
                            <button
                              type="button"
                              onClick={() => handleConfirmDelete(partner.id)}
                              disabled={deletingId === partner.id}
                              className="px-gutter-sm py-1 rounded bg-light-error dark:bg-dark-error text-white font-label text-label-sm hover:opacity-90 cursor-pointer disabled:opacity-60"
                            >
                              {deletingId === partner.id ? 'Removendo...' : 'Confirmar'}
                            </button>
                          </div>
                        </div>
                      )}

                      <div className="relative rounded overflow-hidden bg-light-surface-container-high dark:bg-dark-surface-container-high">
                        <ResilientImage
                          src={partner.coverUrl}
                          alt={`${partner.name} — ${partner.role}`}
                          className="w-full h-48 object-cover"
                          fallbackIcon={partner.badgeIcon}
                          fallbackLabel={partner.role}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            onOpenMedia({
                              type: 'video',
                              title: `${partner.name} — ${partner.featuredVideoTitle}`,
                              imageUrl: partner.videos[0]?.imageUrl || partner.coverUrl,
                              mediaUrl: partner.videos[0]?.mediaUrl,
                              duration: partner.featuredVideoDuration,
                            })
                          }
                          aria-label={`Assistir vídeo de ${partner.name}`}
                          className="absolute bottom-gutter-sm right-gutter-sm inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm hover:opacity-90 cursor-pointer"
                        >
                          <span
                            className="material-symbols-outlined text-title-md text-light-secondary dark:text-dark-secondary"
                            aria-hidden="true"
                          >
                            play_circle
                          </span>
                          <span>Assistir Vídeo</span>
                        </button>
                      </div>

                      <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {partner.description}
                      </p>

                      <div className="flex flex-col gap-gutter-xs p-gutter-md rounded bg-light-surface-container-low dark:bg-dark-surface-container-low">
                        <div className="flex items-center justify-between gap-gutter-sm">
                          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            WhatsApp
                          </span>
                          <span className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface tabular-nums">
                            {partner.whatsapp}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-gutter-sm">
                          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            Instagram
                          </span>
                          <span className="font-label text-label-sm text-light-primary dark:text-dark-primary truncate">
                            {partner.instagram}
                          </span>
                        </div>
                      </div>
                    </div>

                    <footer className="flex flex-wrap items-center gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant">
                      <a
                        href={buildWhatsAppUrl(partner.whatsapp)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-lg hover:opacity-90 whitespace-nowrap"
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          chat
                        </span>
                        <span>WhatsApp</span>
                      </a>

                      <button
                        type="button"
                        onClick={() =>
                          onOpenMedia({
                            type: 'image',
                            title: `Portfólio ${partner.name}`,
                            imageUrl: partner.coverUrl,
                          })
                        }
                        className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface font-label text-label-lg hover:opacity-90 whitespace-nowrap cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          photo
                        </span>
                        <span>Fotos</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onSelectPartner(partner.id)}
                        className="w-full inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-primary dark:text-dark-primary hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high font-label text-label-sm transition-colors duration-state-change whitespace-nowrap cursor-pointer"
                      >
                        <span>Ver Detalhes</span>
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          arrow_forward
                        </span>
                      </button>
                    </footer>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* Panel 2: Galeria de Imagens */}
          {activeTab === 'imagens' && (
            <div role="tabpanel" aria-labelledby="tab-imagens" className="flex flex-col gap-gutter-md">
              {onOpenAddContentModal && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => onOpenAddContentModal('photo')}
                    className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-label text-label-sm hover:opacity-90 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      add_photo_alternate
                    </span>
                    <span>Adicionar Foto</span>
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
                {allPhotoItems.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-md overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container p-gutter-md flex flex-col justify-between gap-gutter-sm"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        onOpenMedia({
                          type: 'image',
                          title: item.displayTitle,
                          imageUrl: item.imageUrl,
                        })
                      }
                      className="text-left cursor-pointer flex flex-col gap-gutter-sm hover:opacity-90 transition-opacity"
                    >
                      <ResilientImage
                        src={item.imageUrl}
                        alt={item.displayTitle}
                        className="w-full h-56 object-cover rounded"
                        fallbackIcon="photo"
                        fallbackLabel={item.partnerName}
                      />
                      <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                        {item.displayTitle}
                      </span>
                      <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {item.subtitle}
                      </span>
                    </button>

                    <div className="pt-gutter-xs border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-gutter-sm">
                      {isAdmin && onRemovePartnerContent ? (
                        <button
                          type="button"
                          onClick={() =>
                            onRemovePartnerContent(item.partnerId, item.id, 'photo')
                          }
                          aria-label={`Remover foto ${item.title}`}
                          className="inline-flex items-center gap-1 px-gutter-sm py-gutter-xs rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-error dark:text-dark-error font-label text-label-sm hover:bg-light-error/10 cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                            delete
                          </span>
                          <span>Remover</span>
                        </button>
                      ) : (
                        <span />
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          downloadMediaAsset(item.imageUrl, item.displayTitle)
                        }
                        className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface font-label text-label-sm hover:opacity-90 cursor-pointer"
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
            </div>
          )}

          {/* Panel 3: Vídeos */}
          {activeTab === 'videos' && (
            <div role="tabpanel" aria-labelledby="tab-videos" className="flex flex-col gap-gutter-md">
              {onOpenAddContentModal && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => onOpenAddContentModal('video')}
                    className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-label text-label-sm hover:opacity-90 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      video_call
                    </span>
                    <span>Adicionar Vídeo</span>
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
                {allVideoItems.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-md overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container p-gutter-md flex flex-col justify-between gap-gutter-sm"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        onOpenMedia({
                          type: 'video',
                          title: item.displayTitle,
                          imageUrl: item.imageUrl,
                          mediaUrl: item.mediaUrl,
                          duration: item.duration,
                        })
                      }
                      className="text-left cursor-pointer hover:opacity-90 transition-opacity flex flex-col gap-gutter-sm"
                    >
                      <div className="relative w-full">
                        <ResilientImage
                          src={item.imageUrl}
                          alt={item.displayTitle}
                          className="w-full h-56 object-cover rounded"
                          fallbackIcon="videocam"
                          fallbackLabel={item.partnerName}
                        />
                        <span
                          className="material-symbols-outlined text-display-lg text-light-secondary dark:text-dark-secondary absolute inset-0 m-auto w-12 h-12 flex items-center justify-center"
                          aria-hidden="true"
                        >
                          play_circle
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-gutter-sm w-full">
                        <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                          {item.shortTitle}
                        </span>
                        {item.duration && (
                          <span className="font-label text-label-sm text-light-primary dark:text-dark-primary tabular-nums shrink-0">
                            {item.duration}
                          </span>
                        )}
                      </div>
                    </button>

                    {isAdmin && onRemovePartnerContent && (
                      <div className="pt-gutter-xs border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-end">
                        <button
                          type="button"
                          onClick={() =>
                            onRemovePartnerContent(item.partnerId, item.id, 'video')
                          }
                          aria-label={`Remover vídeo ${item.title}`}
                          className="inline-flex items-center gap-1 px-gutter-sm py-gutter-xs rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-error dark:text-dark-error font-label text-label-sm hover:bg-light-error/10 cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                            delete
                          </span>
                          <span>Remover</span>
                        </button>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* Panel 4: Mensagens Escritas */}
          {activeTab === 'mensagens' && (
            <div role="tabpanel" aria-labelledby="tab-mensagens" className="flex flex-col gap-gutter-md">
              {onOpenAddContentModal && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => onOpenAddContentModal('message')}
                    className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-label text-label-sm hover:opacity-90 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      edit_note
                    </span>
                    <span>Escrever Mensagem</span>
                  </button>
                </div>
              )}

              {allMessageItems.length === 0 ? (
                <div className="p-gutter-xl rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container text-center">
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Nenhuma mensagem escrita adicionada ainda.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
                  {allMessageItems.map((item) => (
                    <article
                      key={item.id}
                      className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container p-gutter-lg flex flex-col justify-between gap-gutter-md"
                    >
                      <div className="flex flex-col gap-gutter-sm">
                        <div className="flex items-start justify-between gap-gutter-sm">
                          <div>
                            <span className="font-label text-label-sm text-light-secondary dark:text-dark-secondary">
                              {item.partnerName}
                            </span>
                            <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                              {item.title}
                            </h3>
                          </div>
                          {isAdmin && onRemovePartnerContent && (
                            <button
                              type="button"
                              onClick={() =>
                                onRemovePartnerContent(item.partnerId, item.id, 'message')
                              }
                              aria-label={`Remover mensagem ${item.title}`}
                              className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-light-outline-variant dark:border-dark-outline-variant text-light-error dark:text-dark-error hover:bg-light-error/10 cursor-pointer shrink-0"
                            >
                              <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                                delete
                              </span>
                            </button>
                          )}
                        </div>
                        <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface whitespace-pre-line">
                          {item.text}
                        </p>
                      </div>
                      <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {item.subtitle}
                      </span>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Panel 5: Áudios */}
          {activeTab === 'audios' && (
            <div role="tabpanel" aria-labelledby="tab-audios" className="flex flex-col gap-gutter-md">
              {onOpenAddContentModal && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => onOpenAddContentModal('audio')}
                    className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-label text-label-sm hover:opacity-90 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      mic
                    </span>
                    <span>Adicionar Áudio</span>
                  </button>
                </div>
              )}

              {allAudioItems.length === 0 ? (
                <div className="p-gutter-xl rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container text-center">
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Nenhum áudio adicionado ainda.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
                  {allAudioItems.map((item) => (
                    <article
                      key={item.id}
                      className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container p-gutter-lg flex flex-col gap-gutter-md"
                    >
                      <div className="flex items-start justify-between gap-gutter-sm">
                        <div>
                          <span className="font-label text-label-sm text-light-primary dark:text-dark-primary">
                            {item.partnerName}
                          </span>
                          <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                            {item.title}
                          </h3>
                          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            {item.subtitle}
                          </p>
                        </div>
                        {isAdmin && onRemovePartnerContent && (
                          <button
                            type="button"
                            onClick={() =>
                              onRemovePartnerContent(item.partnerId, item.id, 'audio')
                            }
                            aria-label={`Remover áudio ${item.title}`}
                            className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-light-outline-variant dark:border-dark-outline-variant text-light-error dark:text-dark-error hover:bg-light-error/10 cursor-pointer shrink-0"
                          >
                            <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                              delete
                            </span>
                          </button>
                        )}
                      </div>

                      {item.mediaUrl && (
                        <audio
                          controls
                          preload="metadata"
                          src={item.mediaUrl}
                          className="w-full"
                        />
                      )}

                      {item.mediaUrl && (
                        <div className="flex items-center justify-end">
                          <button
                            type="button"
                            onClick={() =>
                              downloadMediaAsset(item.mediaUrl || '', item.title)
                            }
                            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface font-label text-label-sm hover:opacity-90 cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                              download
                            </span>
                            <span>Baixar Áudio</span>
                          </button>
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Panel 4: Contatos Rápidos */}
          {activeTab === 'contatos' && (
            <div role="tabpanel" aria-labelledby="tab-contatos" className="flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between gap-gutter-md">
                <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {partners.length} parceiros cadastrados
                </span>
                <button
                  type="button"
                  onClick={() => downloadPartnersCsv(partners)}
                  className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface font-label text-label-sm hover:opacity-90 whitespace-nowrap cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    download
                  </span>
                  <span>Baixar Lista (CSV)</span>
                </button>
              </div>

              <div className="flex flex-col gap-gutter-md">
                {partners.map((partner) => (
                  <div
                    key={partner.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md p-gutter-lg rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectPartner(partner.id)}
                      className="flex items-center gap-gutter-md text-left cursor-pointer"
                    >
                      <div className="w-12 h-12 rounded-full overflow-hidden shrink-0">
                        <ResilientImage
                          src={partner.avatarUrl}
                          alt={partner.name}
                          className="w-full h-full object-cover"
                          fallbackIcon="person"
                        />
                      </div>
                      <div>
                        <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface hover:text-light-primary dark:hover:text-dark-primary transition-colors">
                          {partner.name} — {partner.role}
                        </h3>
                        <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                          {partner.whatsapp} • {partner.instagram}
                        </p>
                      </div>
                    </button>

                    <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
                      <button
                        type="button"
                        onClick={() => downloadPartnerVCard(partner)}
                        aria-label={`Baixar contato de ${partner.name}`}
                        className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface font-label text-label-lg hover:opacity-90 whitespace-nowrap cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          download
                        </span>
                        <span>Baixar Contato</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onSelectPartner(partner.id)}
                        className="inline-flex items-center justify-center px-gutter-md py-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface font-label text-label-lg hover:opacity-90 whitespace-nowrap cursor-pointer"
                      >
                        <span>Perfil</span>
                      </button>

                      <a
                        href={buildWhatsAppUrl(partner.whatsapp)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-lg hover:opacity-90 whitespace-nowrap"
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          chat
                        </span>
                        <span>Chamar no WhatsApp</span>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Contato CTA */}
      <section
        id="contato"
        className="max-w-6xl mx-auto px-gutter-md md:px-page-margin pb-gutter-xl md:pb-section"
      >
        <div className="p-gutter-lg md:p-gutter-xl rounded-xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-lg md:gap-gutter-xl">
          <div className="flex flex-col gap-gutter-sm max-w-xl">
            <span className="font-label text-label-sm text-light-secondary dark:text-dark-secondary">
              QUER SER PARCEIRO?
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance">
              Divulgue suas fotos, vídeos e contato aqui
            </h2>
            <p className="font-body text-body-md md:text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
              Envie seu material pelo WhatsApp para fazer parte da rede de amigos parceiros do Anderson Programador.
            </p>
          </div>

          <a
            href={buildWhatsAppUrl(
              ANDERSON_CONTACT.whatsappDigits,
              'Olá Anderson, quero participar do espaço Parceiros'
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full md:w-auto inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-label text-label-lg transition-colors duration-state-change ease-state-change hover:opacity-90 shrink-0 whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              chat
            </span>
            <span className="tabular-nums">WhatsApp {ANDERSON_CONTACT.phoneDisplay}</span>
          </a>
        </div>
      </section>
    </main>
  );
}
