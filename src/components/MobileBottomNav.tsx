import { ANDERSON_CONTACT, buildWhatsAppUrl } from '../data/partners';
import type { AppView } from './Header';

interface MobileBottomNavProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
}

export function MobileBottomNav({ currentView, onNavigate }: MobileBottomNavProps) {
  return (
    <nav
      aria-label="Navegação móvel"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-gutter-md py-gutter-sm grid grid-cols-3 gap-gutter-xs"
    >
      <button
        type="button"
        onClick={() => onNavigate('inicio')}
        className={`flex flex-col items-center gap-gutter-xs cursor-pointer ${
          currentView === 'inicio'
            ? 'text-light-primary dark:text-dark-primary'
            : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
        }`}
      >
        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
          home
        </span>
        <span className="font-label text-label-sm">Início</span>
      </button>

      <button
        type="button"
        onClick={() => onNavigate('parceiros')}
        className={`flex flex-col items-center gap-gutter-xs cursor-pointer ${
          currentView === 'parceiros' || currentView === 'detalhes'
            ? 'text-light-primary dark:text-dark-primary'
            : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
        }`}
      >
        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
          groups
        </span>
        <span className="font-label text-label-sm">Parceiros</span>
      </button>

      <a
        href={buildWhatsAppUrl(ANDERSON_CONTACT.whatsappDigits)}
        target="_blank"
        rel="noopener noreferrer"
        className="flex flex-col items-center gap-gutter-xs text-light-on-surface-variant dark:text-dark-on-surface-variant"
      >
        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
          chat
        </span>
        <span className="font-label text-label-sm">Contato</span>
      </a>
    </nav>
  );
}
