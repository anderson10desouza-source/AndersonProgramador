import { ANDERSON_CONTACT, buildWhatsAppUrl } from '../data/partners';

export type AppView = 'inicio' | 'parceiros' | 'detalhes';

interface HeaderProps {
  currentView: AppView;
  onNavigate: (view: AppView, anchor?: string) => void;
  partnerWhatsApp?: string;
}

export function Header({ currentView, onNavigate, partnerWhatsApp }: HeaderProps) {
  const mobileCtaHref =
    currentView === 'detalhes' && partnerWhatsApp
      ? buildWhatsAppUrl(partnerWhatsApp)
      : buildWhatsAppUrl(ANDERSON_CONTACT.whatsappDigits);

  return (
    <header className="sticky top-0 z-30 border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest">
      <div className="max-w-6xl mx-auto px-gutter-md md:px-page-margin py-gutter-sm md:py-gutter-md flex items-center justify-between gap-gutter-sm md:gap-gutter-lg">
        {/* Mobile Contextual Back Button when viewing Partner Details */}
        {currentView === 'detalhes' ? (
          <button
            type="button"
            onClick={() => onNavigate('parceiros')}
            className="md:hidden inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-primary dark:text-dark-primary cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_back
            </span>
            <span>Parceiros</span>
          </button>
        ) : null}

        {/* Brand Lockup */}
        <button
          type="button"
          onClick={() => onNavigate('inicio')}
          className={`${
            currentView === 'detalhes' ? 'hidden md:flex' : 'flex'
          } items-center gap-gutter-sm text-left cursor-pointer shrink-0`}
        >
          <div className="w-9 h-9 md:w-10 md:h-10 rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-title-md md:text-headline-md" aria-hidden="true">
              code
            </span>
          </div>
          <div className="flex flex-col">
            <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
              {ANDERSON_CONTACT.name}
            </span>
            <span className="font-label text-label-sm text-light-secondary dark:text-dark-secondary whitespace-nowrap">
              <span className="md:hidden">
                {currentView === 'parceiros' ? 'Espaço Parceiros' : ANDERSON_CONTACT.shortTagline}
              </span>
              <span className="hidden md:inline">{ANDERSON_CONTACT.tagline}</span>
            </span>
          </div>
        </button>

        {/* Desktop & Tablet Navigation */}
        <nav aria-label="Navegação principal" className="hidden md:flex items-center gap-gutter-lg lg:gap-gutter-xl">
          <button
            type="button"
            onClick={() => onNavigate('inicio')}
            className={`font-label text-label-lg transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer ${
              currentView === 'inicio'
                ? 'text-light-primary dark:text-dark-primary border-b-2 border-light-primary dark:border-dark-primary pb-gutter-xs'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
            }`}
          >
            Início
          </button>
          <button
            type="button"
            onClick={() => onNavigate('inicio', 'servicos')}
            className="font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer"
          >
            Serviços
          </button>
          <button
            type="button"
            onClick={() => onNavigate('parceiros')}
            className={`font-label text-label-lg transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer ${
              currentView === 'parceiros' || currentView === 'detalhes'
                ? 'text-light-primary dark:text-dark-primary border-b-2 border-light-primary dark:border-dark-primary pb-gutter-xs'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
            }`}
          >
            Parceiros
          </button>
          <button
            type="button"
            onClick={() => onNavigate(currentView === 'detalhes' ? 'detalhes' : currentView, 'contato')}
            className="font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer"
          >
            Contato
          </button>
        </nav>

        {/* Primary Action Button */}
        <a
          href={mobileCtaHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-gutter-xs md:gap-gutter-sm px-gutter-md lg:px-gutter-lg py-gutter-sm rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-sm lg:text-label-lg transition-colors duration-state-change ease-state-change hover:opacity-90 shrink-0 whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            chat
          </span>
          <span className="lg:hidden">WhatsApp</span>
          <span className="hidden lg:inline tabular-nums">{ANDERSON_CONTACT.phoneDisplay}</span>
        </a>
      </div>
    </header>
  );
}
