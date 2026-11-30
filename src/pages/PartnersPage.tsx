import { useState } from 'react';
import {
  ANDERSON_CONTACT,
  buildWhatsAppUrl,
  type Partner,
} from '../data/partners';
import { ResilientImage } from '../components/ResilientImage';
import type { MediaModalState } from '../components/MediaModal';
import type { AuthUser } from '../components/AuthModal';
import {
  downloadMediaAsset,
  downloadPartnersCsv,
  downloadPartnerVCard,
} from '../utils/download';

type PartnersTab = 'todos' | 'imagens' | 'videos' | 'contatos';

interface PartnersPageProps {
  partners: Partner[];
  onSelectPartner: (partnerId: string) => void;
  onOpenAddModal: () => void;
  onOpenMedia: (media: Omit<MediaModalState, 'isOpen'>) => void;
  authUser?: AuthUser | null;
  onOpenAuthModal?: () => void;
  onSignOut?: () => void;
}

export function PartnersPage({
  partners,
  onSelectPartner,
  onOpenAddModal,
  onOpenMedia,
  authUser,
  onOpenAuthModal,
  onSignOut,
}: PartnersPageProps) {
  const [activeTab, setActiveTab] = useState<PartnersTab>('todos');

  const allGalleryItems = partners.flatMap((partner) =>
    partner.gallery.slice(0, 1).map((item) => ({
      ...item,
      partnerName: partner.name,
      partnerRole: partner.role,
      displayTitle: `${partner.name} — ${item.title}`,
    }))
  );

  const allVideoItems = partners.flatMap((partner) =>
    partner.videos.slice(0, 1).map((item) => ({
      ...item,
      partnerName: partner.name,
      displayTitle: item.title,
      shortTitle: `${partner.name} — ${item.tag || 'Apresentação'}`,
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
                  account_circle
                </span>
                <span className="font-label text-label-sm max-w-[160px] truncate">
                  {authUser.name || authUser.email}
                </span>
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
                    login
                  </span>
                  <span>Entrar</span>
                </button>
              )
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
              <span>Galeria de Imagens</span>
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
            <div role="tabpanel" aria-labelledby="tab-todos">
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
                      </header>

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
                              imageUrl: partner.coverUrl,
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
            <div role="tabpanel" aria-labelledby="tab-imagens">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
                {allGalleryItems.map((item) => (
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

                    <div className="pt-gutter-xs border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-end">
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
            <div role="tabpanel" aria-labelledby="tab-videos">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
                {allVideoItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      onOpenMedia({
                        type: 'video',
                        title: item.displayTitle,
                        imageUrl: item.imageUrl,
                        duration: item.duration,
                      })
                    }
                    className="text-left cursor-pointer rounded-md overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors p-gutter-md flex flex-col gap-gutter-sm"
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
                ))}
              </div>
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
