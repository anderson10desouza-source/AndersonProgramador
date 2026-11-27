import { ANDERSON_CONTACT } from '../data/partners';
import type { AppView } from './Header';

interface FooterProps {
  onNavigate: (view: AppView, anchor?: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest">
      <div className="max-w-6xl mx-auto px-page-margin py-gutter-xl flex flex-col sm:flex-row items-center justify-between gap-gutter-md">
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-gutter-sm">
          <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
            {ANDERSON_CONTACT.name}
          </span>
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            • Tecnologia, Criatividade e Inovação
          </span>
        </div>

        <div className="flex items-center gap-gutter-lg">
          <button
            type="button"
            onClick={() => onNavigate('inicio')}
            className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change cursor-pointer"
          >
            Início
          </button>
          <button
            type="button"
            onClick={() => onNavigate('parceiros')}
            className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change cursor-pointer"
          >
            Parceiros
          </button>
          <span className="font-label text-label-sm text-light-primary dark:text-dark-primary tabular-nums">
            {ANDERSON_CONTACT.phoneDisplay}
          </span>
        </div>
      </div>
    </footer>
  );
}
