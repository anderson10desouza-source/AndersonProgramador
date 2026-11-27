import { ANDERSON_CONTACT, buildWhatsAppUrl, type Partner } from '../data/partners';
import { ResilientImage } from '../components/ResilientImage';
import type { AppView } from '../components/Header';

interface HomePageProps {
  partners: Partner[];
  onNavigate: (view: AppView) => void;
  onSelectPartner: (partnerId: string) => void;
}

export function HomePage({ partners, onNavigate, onSelectPartner }: HomePageProps) {
  const featuredPartners = partners.slice(0, 3);

  return (
    <main className="flex-1">
      {/* Hero Section */}
      <section className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low">
        <div className="max-w-6xl mx-auto px-gutter-md md:px-page-margin py-gutter-xl md:py-section grid grid-cols-1 md:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-center">
          <div className="md:col-span-7 flex flex-col gap-gutter-md lg:gap-gutter-lg">
            <div className="inline-flex items-center gap-gutter-xs md:gap-gutter-sm self-start px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant">
              <span
                className="material-symbols-outlined text-title-md text-light-secondary dark:text-dark-secondary"
                aria-hidden="true"
              >
                bolt
              </span>
              <span className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface">
                TECNOLOGIA • CRIATIVIDADE • INOVAÇÃO
              </span>
            </div>

            <h1 className="font-display text-display-lg-mobile md:text-headline-lg lg:text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance">
              Transformando ideias em soluções digitais sob medida.
            </h1>

            {/* Mobile Hero Image Placement (matches mobile design order) */}
            <div className="md:hidden w-full rounded-xl overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container p-gutter-xs">
              <ResilientImage
                src={ANDERSON_CONTACT.heroImageUrl}
                alt="Anderson Programador — Sistemas e Designer Gráfico"
                className="w-full aspect-square object-cover rounded-lg"
                fallbackIcon="code"
                fallbackLabel="Anderson Programador"
              />
            </div>

            <p className="font-body text-body-md lg:text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose text-pretty">
              Desenvolvimento de sistemas web, bancos de dados e automação de processos integrados ao design gráfico profissional: logotipos, identidade visual e artes para destacar a sua marca.
            </p>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-gutter-sm md:gap-gutter-md">
              <a
                href={buildWhatsAppUrl(ANDERSON_CONTACT.whatsappDigits)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-lg transition-colors duration-state-change ease-state-change hover:opacity-90 whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  chat
                </span>
                <span>Solicitar Orçamento</span>
              </a>

              <button
                type="button"
                onClick={() => onNavigate('parceiros')}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-label text-label-lg transition-colors duration-state-change ease-state-change hover:opacity-90 whitespace-nowrap cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  groups
                </span>
                <span>Conhecer Parceiros</span>
              </button>
            </div>
          </div>

          {/* Desktop & Tablet Hero Image */}
          <div className="hidden md:flex md:col-span-5 justify-center">
            <div className="w-full max-w-md rounded-xl overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container p-gutter-xs lg:p-gutter-sm">
              <ResilientImage
                src={ANDERSON_CONTACT.heroImageUrl}
                alt="Anderson Programador — Sistemas e Designer Gráfico"
                className="w-full aspect-square object-cover rounded-lg"
                fallbackIcon="code"
                fallbackLabel="Anderson Programador"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Serviços Section */}
      <section
        id="servicos"
        className="max-w-6xl mx-auto px-gutter-md md:px-page-margin py-gutter-xl md:py-section flex flex-col gap-gutter-lg md:gap-gutter-xl"
      >
        <div className="flex flex-col gap-gutter-xs md:gap-gutter-sm max-w-2xl">
          <span className="font-label text-label-sm text-light-primary dark:text-dark-primary">
            ESPECIALIDADES
          </span>
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance">
            Tudo o que você precisa em tecnologia e design
          </h2>
          <p className="font-body text-body-md md:text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
            Dois pilares integrados para tirar seu projeto do papel com código limpo e identidade visual marcante.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 items-stretch gap-gutter-lg">
          {/* Sistemas Card */}
          <article className="h-full flex flex-col justify-between gap-gutter-lg p-gutter-lg md:p-gutter-xl rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
            <div className="flex flex-col gap-gutter-md">
              <div className="flex items-center gap-gutter-md">
                <div className="w-11 h-11 md:w-12 md:h-12 rounded-md bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                    terminal
                  </span>
                </div>
                <div>
                  <h3 className="font-headline text-title-md md:text-headline-md text-light-on-surface dark:text-dark-on-surface">
                    Sistemas
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Engenharia de software e automação
                  </p>
                </div>
              </div>

              <ul className="flex flex-col gap-gutter-xs md:gap-gutter-sm pt-gutter-sm">
                <li className="flex items-center gap-gutter-sm font-body text-body-md md:text-body-lg text-light-on-surface dark:text-dark-on-surface">
                  <span
                    className="material-symbols-outlined text-title-md text-light-primary dark:text-dark-primary"
                    aria-hidden="true"
                  >
                    check_circle
                  </span>
                  <span>Desenvolvimento de Sistemas</span>
                </li>
                <li className="flex items-center gap-gutter-sm font-body text-body-md md:text-body-lg text-light-on-surface dark:text-dark-on-surface">
                  <span
                    className="material-symbols-outlined text-title-md text-light-primary dark:text-dark-primary"
                    aria-hidden="true"
                  >
                    check_circle
                  </span>
                  <span>Aplicações Web</span>
                </li>
                <li className="flex items-center gap-gutter-sm font-body text-body-md md:text-body-lg text-light-on-surface dark:text-dark-on-surface">
                  <span
                    className="material-symbols-outlined text-title-md text-light-primary dark:text-dark-primary"
                    aria-hidden="true"
                  >
                    check_circle
                  </span>
                  <span>Banco de Dados</span>
                </li>
                <li className="flex items-center gap-gutter-sm font-body text-body-md md:text-body-lg text-light-on-surface dark:text-dark-on-surface">
                  <span
                    className="material-symbols-outlined text-title-md text-light-primary dark:text-dark-primary"
                    aria-hidden="true"
                  >
                    check_circle
                  </span>
                  <span>Automação de Processos</span>
                </li>
              </ul>
            </div>

            <footer className="pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant">
              <a
                href={buildWhatsAppUrl(
                  ANDERSON_CONTACT.whatsappDigits,
                  'Olá Anderson, quero saber sobre Desenvolvimento de Sistemas'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-primary dark:text-dark-primary hover:underline"
              >
                <span>Falar sobre sistemas</span>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  arrow_forward
                </span>
              </a>
            </footer>
          </article>

          {/* Designer Gráfico Card */}
          <article className="h-full flex flex-col justify-between gap-gutter-lg p-gutter-lg md:p-gutter-xl rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
            <div className="flex flex-col gap-gutter-md">
              <div className="flex items-center gap-gutter-md">
                <div className="w-11 h-11 md:w-12 md:h-12 rounded-md bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                    draw
                  </span>
                </div>
                <div>
                  <h3 className="font-headline text-title-md md:text-headline-md text-light-on-surface dark:text-dark-on-surface">
                    Designer Gráfico
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Identidade visual e artes digitais
                  </p>
                </div>
              </div>

              <ul className="flex flex-col gap-gutter-xs md:gap-gutter-sm pt-gutter-sm">
                <li className="flex items-center gap-gutter-sm font-body text-body-md md:text-body-lg text-light-on-surface dark:text-dark-on-surface">
                  <span
                    className="material-symbols-outlined text-title-md text-light-secondary dark:text-dark-secondary"
                    aria-hidden="true"
                  >
                    check_circle
                  </span>
                  <span>Criação de Logotipos</span>
                </li>
                <li className="flex items-center gap-gutter-sm font-body text-body-md md:text-body-lg text-light-on-surface dark:text-dark-on-surface">
                  <span
                    className="material-symbols-outlined text-title-md text-light-secondary dark:text-dark-secondary"
                    aria-hidden="true"
                  >
                    check_circle
                  </span>
                  <span>Identidade Visual</span>
                </li>
                <li className="flex items-center gap-gutter-sm font-body text-body-md md:text-body-lg text-light-on-surface dark:text-dark-on-surface">
                  <span
                    className="material-symbols-outlined text-title-md text-light-secondary dark:text-dark-secondary"
                    aria-hidden="true"
                  >
                    check_circle
                  </span>
                  <span>Artes para Redes Sociais</span>
                </li>
                <li className="flex items-center gap-gutter-sm font-body text-body-md md:text-body-lg text-light-on-surface dark:text-dark-on-surface">
                  <span
                    className="material-symbols-outlined text-title-md text-light-secondary dark:text-dark-secondary"
                    aria-hidden="true"
                  >
                    check_circle
                  </span>
                  <span>Cartazes e Banners</span>
                </li>
              </ul>
            </div>

            <footer className="pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant">
              <a
                href={buildWhatsAppUrl(
                  ANDERSON_CONTACT.whatsappDigits,
                  'Olá Anderson, quero saber sobre Designer Gráfico'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-secondary dark:text-dark-secondary hover:underline"
              >
                <span>Falar sobre design</span>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  arrow_forward
                </span>
              </a>
            </footer>
          </article>
        </div>

        {/* Diferenciais Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-sm md:gap-gutter-md pt-gutter-sm md:pt-gutter-md">
          <div className="flex flex-col sm:flex-row sm:items-center gap-gutter-xs sm:gap-gutter-md p-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
            <span
              className="material-symbols-outlined text-headline-md text-light-primary dark:text-dark-primary"
              aria-hidden="true"
            >
              handshake
            </span>
            <span className="font-label text-label-sm lg:text-label-lg text-light-on-surface dark:text-dark-on-surface">
              Atendimento Personalizado
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-gutter-xs sm:gap-gutter-md p-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
            <span
              className="material-symbols-outlined text-headline-md text-light-secondary dark:text-dark-secondary"
              aria-hidden="true"
            >
              rocket_launch
            </span>
            <span className="font-label text-label-sm lg:text-label-lg text-light-on-surface dark:text-dark-on-surface">
              Soluções Sob Medida
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-gutter-xs sm:gap-gutter-md p-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
            <span
              className="material-symbols-outlined text-headline-md text-light-primary dark:text-dark-primary"
              aria-hidden="true"
            >
              schedule
            </span>
            <span className="font-label text-label-sm lg:text-label-lg text-light-on-surface dark:text-dark-on-surface">
              Entrega no Prazo
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-gutter-xs sm:gap-gutter-md p-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
            <span
              className="material-symbols-outlined text-headline-md text-light-secondary dark:text-dark-secondary"
              aria-hidden="true"
            >
              verified_user
            </span>
            <span className="font-label text-label-sm lg:text-label-lg text-light-on-surface dark:text-dark-on-surface">
              Suporte Contínuo
            </span>
          </div>
        </div>
      </section>

      {/* Espaço Parceiros Teaser */}
      <section className="border-y border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low">
        <div className="max-w-6xl mx-auto px-gutter-md md:px-page-margin py-gutter-xl md:py-section flex flex-col gap-gutter-lg md:gap-gutter-xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs md:gap-gutter-sm max-w-2xl">
              <span className="font-label text-label-sm text-light-secondary dark:text-dark-secondary">
                REDE DE INDICAÇÕES
              </span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance">
                Espaço Parceiros
              </h2>
              <p className="font-body text-body-md md:text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                Conheça os amigos parceiros que complementam nossos projetos com vídeo, marketing e gráfica. Veja fotos, assista aos vídeos de apresentação e fale direto no WhatsApp.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('parceiros')}
              className="hidden md:inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-lg transition-colors duration-state-change ease-state-change hover:opacity-90 shrink-0 whitespace-nowrap cursor-pointer"
            >
              <span>Abrir Página de Parceiros</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_forward
              </span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 items-stretch gap-gutter-md md:gap-gutter-lg">
            {featuredPartners.map((partner) => (
              <button
                key={partner.id}
                type="button"
                onClick={() => onSelectPartner(partner.id)}
                className="text-left h-full flex md:flex-col items-center md:items-stretch gap-gutter-md p-gutter-md md:p-gutter-lg rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors duration-state-change cursor-pointer"
              >
                <div className="hidden md:block w-full h-44 rounded overflow-hidden">
                  <ResilientImage
                    src={partner.coverUrl}
                    alt={`${partner.name} — ${partner.role}`}
                    className="w-full h-full object-cover"
                    fallbackIcon={partner.badgeIcon}
                    fallbackLabel={partner.role}
                  />
                </div>

                <div className="flex items-center gap-gutter-md flex-1">
                  <div className="w-12 h-12 md:w-10 md:h-10 rounded-full overflow-hidden shrink-0">
                    <ResilientImage
                      src={partner.avatarUrl}
                      alt={partner.name}
                      className="w-full h-full object-cover"
                      fallbackIcon="person"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                      {partner.name}
                    </h3>
                    <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                      {partner.shortRole}
                    </p>
                  </div>
                  <span
                    className="md:hidden material-symbols-outlined text-title-md text-light-primary dark:text-dark-primary shrink-0"
                    aria-hidden="true"
                  >
                    chevron_right
                  </span>
                </div>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onNavigate('parceiros')}
            className="md:hidden w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-lg cursor-pointer"
          >
            <span>Ver Todos os Parceiros</span>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        </div>
      </section>

      {/* Contato CTA */}
      <section
        id="contato"
        className="max-w-6xl mx-auto px-gutter-md md:px-page-margin py-gutter-xl md:py-section"
      >
        <div className="p-gutter-lg md:p-gutter-xl rounded-xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-md md:gap-gutter-xl">
          <div className="flex flex-col gap-gutter-sm max-w-xl">
            <span className="font-label text-label-sm text-light-secondary dark:text-dark-secondary">
              ATENDIMENTO DIRETO
            </span>
            <h2 className="font-headline text-headline-md md:text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance">
              Pronto para tirar sua ideia do papel?
            </h2>
            <p className="font-body text-body-md md:text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
              Chame no WhatsApp para conversar sobre o seu sistema, site ou identidade visual.
            </p>
          </div>

          <a
            href={buildWhatsAppUrl(ANDERSON_CONTACT.whatsappDigits)}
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
