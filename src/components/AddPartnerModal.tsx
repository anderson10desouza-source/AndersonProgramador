import { useEffect, useState, type FormEvent } from 'react';
import type { Partner } from '../data/partners';

interface AddPartnerModalProps {
  isOpen: boolean;
  editingPartner?: Partner | null;
  onClose: () => void;
  onAddPartner: (partner: Partner) => Promise<void>;
  onUpdatePartner?: (partner: Partner) => Promise<void>;
}

export function AddPartnerModal({
  isOpen,
  editingPartner = null,
  onClose,
  onAddPartner,
  onUpdatePartner,
}: AddPartnerModalProps) {
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [instagram, setInstagram] = useState('');
  const [description, setDescription] = useState('');
  const [email, setEmail] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [servicesText, setServicesText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isEditing = Boolean(editingPartner);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMessage(null);

    if (editingPartner) {
      setName(editingPartner.name);
      setRole(editingPartner.role);
      setWhatsapp(editingPartner.whatsapp);
      setInstagram(editingPartner.instagram);
      setDescription(editingPartner.description);
      setEmail(editingPartner.email);
      setPhotoUrl(editingPartner.coverUrl || editingPartner.avatarUrl || '');
      setServicesText(editingPartner.services.join('\n'));
    } else {
      setName('');
      setRole('');
      setWhatsapp('');
      setInstagram('');
      setDescription('');
      setEmail('');
      setPhotoUrl('');
      setServicesText('');
    }
  }, [isOpen, editingPartner]);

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

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedRole = role.trim();
    const trimmedWhatsapp = whatsapp.trim();
    const trimmedPhoto = photoUrl.trim();

    if (!trimmedName || !trimmedRole || !trimmedWhatsapp) {
      setErrorMessage('Preencha nome, especialidade e WhatsApp do parceiro.');
      return;
    }

    if (trimmedWhatsapp.replace(/\D/g, '').length < 8) {
      setErrorMessage('Informe um número de WhatsApp válido com DDD.');
      return;
    }

    if (!isValidMediaUrl(trimmedPhoto)) {
      setErrorMessage('A URL da foto deve começar com https:// (ou deixe em branco).');
      return;
    }

    const cleanSlug = trimmedName
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    const formattedIg = instagram.trim()
      ? instagram.trim().startsWith('@')
        ? instagram.trim()
        : `@${instagram.trim()}`
      : `@${cleanSlug || 'parceiro'}`;

    const cleanEmail =
      email.trim() || `contato@${cleanSlug || 'parceiro'}.com.br`;

    const summary =
      description.trim() ||
      `Serviços especializados em ${trimmedRole} com atendimento personalizado junto ao Anderson Programador.`;

    const parsedServices = servicesText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    if (editingPartner && onUpdatePartner) {
      const updatedPartner: Partner = {
        ...editingPartner,
        name: trimmedName,
        role: trimmedRole,
        shortRole: trimmedRole,
        badgeText: trimmedRole.toUpperCase(),
        description: summary,
        fullBio: summary,
        whatsapp: trimmedWhatsapp,
        instagram: formattedIg,
        email: cleanEmail,
        avatarUrl: trimmedPhoto || editingPartner.avatarUrl,
        coverUrl: trimmedPhoto || editingPartner.coverUrl,
        services:
          parsedServices.length > 0 ? parsedServices : editingPartner.services,
      };

      try {
        setIsSubmitting(true);
        setErrorMessage(null);
        await onUpdatePartner(updatedPartner);
        onClose();
      } catch (error) {
        setErrorMessage(
          error instanceof Error
            ? error.message
            : 'Não foi possível salvar as alterações do parceiro.'
        );
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    const newPartner: Partner = {
      id: `${cleanSlug || 'parceiro'}-${Date.now()}`,
      name: trimmedName,
      role: trimmedRole,
      shortRole: trimmedRole,
      badgeText: trimmedRole.toUpperCase(),
      badgeIcon: 'handshake',
      description: summary,
      fullBio: summary,
      whatsapp: trimmedWhatsapp,
      instagram: formattedIg,
      email: cleanEmail,
      avatarUrl: trimmedPhoto,
      coverUrl: trimmedPhoto,
      featuredVideoTitle: `Apresentação — ${trimmedName}`,
      featuredVideoSubtitle: trimmedRole,
      featuredVideoDuration: '01:00',
      videos: [
        {
          id: `vid-${Date.now()}`,
          title: `${trimmedName} — ${trimmedRole}`,
          subtitle: 'Apresentação do parceiro',
          imageUrl: trimmedPhoto,
          duration: '01:00',
          tag: 'Apresentação',
          kind: 'video',
        },
      ],
      gallery: [
        {
          id: `img-${Date.now()}`,
          title: `${trimmedName} — Portfólio`,
          subtitle: trimmedRole,
          imageUrl: trimmedPhoto,
          kind: 'photo',
        },
      ],
      services:
        parsedServices.length > 0
          ? parsedServices
          : [
              `Consultoria e atendimento em ${trimmedRole}`,
              'Projetos sob medida integrados com tecnologia e design',
              'Suporte direto via WhatsApp',
            ],
      isCustom: true,
    };

    try {
      setIsSubmitting(true);
      setErrorMessage(null);
      await onAddPartner(newPartner);
      onClose();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Não foi possível salvar o parceiro. Tente novamente.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-partner-title"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-light-surface-container-lowest/90 dark:bg-dark-surface-container-lowest/90 backdrop-blur-xs flex items-center justify-center p-gutter-md md:p-gutter-lg"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl flex flex-col gap-gutter-lg max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between gap-gutter-md">
          <h3
            id="add-partner-title"
            className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface"
          >
            {isEditing ? 'Editar Parceiro' : 'Adicionar Amigo Parceiro'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar formulário"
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
              htmlFor="partner-name"
              className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
            >
              Nome do Parceiro
            </label>
            <input
              id="partner-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Lucas Almeida"
              className="px-gutter-md py-gutter-sm rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
            />
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label
              htmlFor="partner-role"
              className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
            >
              Especialidade
            </label>
            <input
              id="partner-role"
              type="text"
              required
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="Ex: Fotografia & Drone"
              className="px-gutter-md py-gutter-sm rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="partner-phone"
                className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
              >
                WhatsApp
              </label>
              <input
                id="partner-phone"
                type="text"
                required
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="(82) 99999-9999"
                className="px-gutter-md py-gutter-sm rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
              />
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="partner-ig"
                className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
              >
                Instagram
              </label>
              <input
                id="partner-ig"
                type="text"
                value={instagram}
                onChange={(e) => setInstagram(e.target.value)}
                placeholder="@parceiro"
                className="px-gutter-md py-gutter-sm rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
              />
            </div>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label
              htmlFor="partner-email"
              className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
            >
              E-mail (opcional)
            </label>
            <input
              id="partner-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="contato@parceiro.com.br"
              className="px-gutter-md py-gutter-sm rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
            />
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label
              htmlFor="partner-photo"
              className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
            >
              Foto / Imagem (URL HTTPS, opcional)
            </label>
            <input
              id="partner-photo"
              type="text"
              value={photoUrl}
              onChange={(e) => setPhotoUrl(e.target.value)}
              placeholder="https://..."
              className="px-gutter-md py-gutter-sm rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
            />
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label
              htmlFor="partner-description"
              className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
            >
              Descrição dos serviços (opcional)
            </label>
            <textarea
              id="partner-description"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Breve resumo dos serviços oferecidos..."
              className="px-gutter-md py-gutter-sm rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:border-light-primary dark:focus:border-dark-primary resize-none"
            />
          </div>

          {isEditing && (
            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="partner-services"
                className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
              >
                Lista de serviços (um por linha)
              </label>
              <textarea
                id="partner-services"
                rows={3}
                value={servicesText}
                onChange={(e) => setServicesText(e.target.value)}
                placeholder="Serviço 1&#10;Serviço 2"
                className="px-gutter-md py-gutter-sm rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:border-light-primary dark:focus:border-dark-primary resize-none"
              />
            </div>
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
            disabled={isSubmitting}
            className="mt-gutter-sm inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-lg hover:opacity-90 transition-opacity duration-state-change cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              check
            </span>
            <span>
              {isSubmitting
                ? 'Salvando...'
                : isEditing
                ? 'Salvar Alterações'
                : 'Salvar Parceiro'}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
}
