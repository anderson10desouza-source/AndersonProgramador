import { useEffect, useState } from 'react';
import { AddPartnerContentModal } from './components/AddPartnerContentModal';
import { AddPartnerModal } from './components/AddPartnerModal';
import { AuthModal, type AuthUser } from './components/AuthModal';
import { Footer } from './components/Footer';
import { Header, type AppView } from './components/Header';
import { MediaModal, type MediaModalState } from './components/MediaModal';
import { MobileBottomNav } from './components/MobileBottomNav';
import {
  INITIAL_PARTNERS,
  loadDeletedPartnerIds,
  loadPartnerOverrides,
  loadPartners,
  markPartnerDeletedLocally,
  saveCustomPartners,
  savePartnerOverrideLocally,
  type Partner,
  type PartnerMediaItem,
  type PartnerMediaKind,
} from './data/partners';
import { HomePage } from './pages/HomePage';
import { PartnerDetailPage } from './pages/PartnerDetailPage';
import { PartnersPage } from './pages/PartnersPage';

function mergePartners(serverPartners: Partner[], localPartners: Partner[]): Partner[] {
  const deletedIds = new Set(loadDeletedPartnerIds());
  const overrides = loadPartnerOverrides();
  const byId = new Map<string, Partner>();
  for (const p of serverPartners) {
    if (!deletedIds.has(p.id)) {
      byId.set(p.id, overrides[p.id] ?? p);
    }
  }
  for (const p of localPartners) {
    if (p.isCustom && !deletedIds.has(p.id) && !byId.has(p.id)) {
      byId.set(p.id, overrides[p.id] ?? p);
    }
  }
  return Array.from(byId.values());
}

export default function App() {
  const [currentView, setCurrentView] = useState<AppView>('inicio');
  const [partners, setPartners] = useState<Partner[]>(() => loadPartners());
  const [selectedPartnerId, setSelectedPartnerId] = useState<string>(
    INITIAL_PARTNERS[0]?.id ?? 'carlos-mendes'
  );
  const [pendingAnchor, setPendingAnchor] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingPartner, setEditingPartner] = useState<Partner | null>(null);
  const [contentModalState, setContentModalState] = useState<{
    isOpen: boolean;
    kind: PartnerMediaKind;
    partnerId?: string;
  }>({ isOpen: false, kind: 'video' });
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [pendingAdminAction, setPendingAdminAction] = useState<
    | { type: 'add-partner' }
    | { type: 'edit-partner'; partner: Partner }
    | { type: 'add-content'; kind: PartnerMediaKind; partnerId?: string }
    | null
  >(null);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [mediaModal, setMediaModal] = useState<MediaModalState | null>(null);

  const selectedPartner =
    partners.find((p) => p.id === selectedPartnerId) ?? partners[0];

  useEffect(() => {
    let active = true;
    const headers: Record<string, string> = {};
    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }

    fetch('/api/partners', { headers })
      .then(async (res) => {
        if (res.status === 401 && active) {
          setAuthToken(null);
          setAuthUser(null);
          return null;
        }
        if (!res.ok) return null;
        return (await res.json()) as { partners?: Partner[] };
      })
      .then((data) => {
        if (active && data?.partners && data.partners.length > 0) {
          const isNeonSession = authUser?.authProvider === 'neon';
          setPartners(
            isNeonSession
              ? data.partners
              : mergePartners(data.partners, loadPartners())
          );
        }
      })
      .catch(() => {
        // Keep initial/local catalog if network is temporarily unavailable
      });

    return () => {
      active = false;
    };
  }, [authToken, authUser?.authProvider]);

  useEffect(() => {
    if (currentView === 'inicio') {
      document.title = 'Início — Anderson Programador';
    } else if (currentView === 'parceiros') {
      document.title = 'Parceiros — Anderson Programador';
    } else if (currentView === 'detalhes' && selectedPartner) {
      document.title = `${selectedPartner.name} — Anderson Programador`;
    }
  }, [currentView, selectedPartner]);

  useEffect(() => {
    if (pendingAnchor) {
      const timer = window.setTimeout(() => {
        const el = document.getElementById(pendingAnchor);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
        setPendingAnchor(null);
      }, 60);
      return () => window.clearTimeout(timer);
    }
  }, [currentView, pendingAnchor]);

  const handleNavigate = (view: AppView, anchor?: string) => {
    setCurrentView(view);
    if (anchor) {
      setPendingAnchor(anchor);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSelectPartner = (partnerId: string) => {
    setSelectedPartnerId(partnerId);
    setCurrentView('detalhes');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddPartner = async (newPartner: Partner) => {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }

    const response = await fetch('/api/partners', {
      method: 'POST',
      headers,
      body: JSON.stringify(newPartner),
    });

    if (response.status === 401) {
      setAuthToken(null);
      setAuthUser(null);
    }

    const data = (await response.json().catch(() => ({}))) as {
      partner?: Partner;
      error?: string;
    };

    if (!response.ok || !data.partner) {
      throw new Error(data.error || 'Não foi possível salvar o parceiro.');
    }

    const created = data.partner;
    setPartners((prev) => {
      const next = [...prev, created];
      if (authUser?.authProvider !== 'neon') {
        saveCustomPartners(next);
      }
      return next;
    });
  };

  const handleUpdatePartner = async (updatedPartner: Partner) => {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }

    const response = await fetch(
      `/api/partners/${encodeURIComponent(updatedPartner.id)}`,
      {
        method: 'PATCH',
        headers,
        body: JSON.stringify(updatedPartner),
      }
    );

    if (response.status === 401) {
      setAuthToken(null);
      setAuthUser(null);
    }

    const data = (await response.json().catch(() => ({}))) as {
      partner?: Partner;
      error?: string;
    };

    if (!response.ok || !data.partner) {
      throw new Error(data.error || 'Não foi possível atualizar o parceiro.');
    }

    const saved = data.partner;
    setPartners((prev) => {
      const next = prev.map((p) => (p.id === saved.id ? saved : p));
      if (authUser?.authProvider !== 'neon') {
        savePartnerOverrideLocally(saved);
        saveCustomPartners(next);
      }
      return next;
    });
  };

  const handleDeletePartner = async (partnerId: string) => {
    const headers: Record<string, string> = {};
    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }

    const response = await fetch(`/api/partners/${encodeURIComponent(partnerId)}`, {
      method: 'DELETE',
      headers,
    });

    if (response.status === 401) {
      setAuthToken(null);
      setAuthUser(null);
    }

    const data = (await response.json().catch(() => ({}))) as {
      deleted?: boolean;
      error?: string;
    };

    if (!response.ok || !data.deleted) {
      throw new Error(data.error || 'Não foi possível remover o parceiro.');
    }

    setPartners((prev) => {
      const next = prev.filter((p) => p.id !== partnerId);
      if (authUser?.authProvider !== 'neon') {
        markPartnerDeletedLocally(partnerId);
        saveCustomPartners(next);
      }
      return next;
    });
  };

  const handleAddPartnerContent = async (
    partnerId: string,
    item: PartnerMediaItem
  ) => {
    const target = partners.find((p) => p.id === partnerId);
    if (!target) {
      throw new Error('Parceiro não encontrado.');
    }

    const updatedPartner: Partner =
      item.kind === 'video'
        ? { ...target, videos: [...target.videos, item] }
        : { ...target, gallery: [...target.gallery, item] };

    await handleUpdatePartner(updatedPartner);
  };

  const handleRemovePartnerContent = async (
    partnerId: string,
    itemId: string,
    kind: PartnerMediaKind
  ) => {
    const target = partners.find((p) => p.id === partnerId);
    if (!target) return;

    const updatedPartner: Partner =
      kind === 'video'
        ? { ...target, videos: target.videos.filter((v) => v.id !== itemId) }
        : { ...target, gallery: target.gallery.filter((g) => g.id !== itemId) };

    await handleUpdatePartner(updatedPartner);
  };

  const handleOpenAddModal = () => {
    if (!authUser?.isAdmin) {
      setPendingAdminAction({ type: 'add-partner' });
      setIsAuthModalOpen(true);
      return;
    }
    setEditingPartner(null);
    setIsAddModalOpen(true);
  };

  const handleOpenEditModal = (partner: Partner) => {
    if (!authUser?.isAdmin) {
      setPendingAdminAction({ type: 'edit-partner', partner });
      setIsAuthModalOpen(true);
      return;
    }
    setEditingPartner(partner);
    setIsAddModalOpen(true);
  };

  const handleOpenAddContentModal = (
    kind: PartnerMediaKind = 'video',
    partnerId?: string
  ) => {
    if (!authUser?.isAdmin) {
      setPendingAdminAction({ type: 'add-content', kind, partnerId });
      setIsAuthModalOpen(true);
      return;
    }
    setContentModalState({
      isOpen: true,
      kind,
      partnerId: partnerId || partners[0]?.id,
    });
  };

  const handleSignOut = () => {
    setAuthToken(null);
    setAuthUser(null);
  };

  const handleOpenMedia = (media: Omit<MediaModalState, 'isOpen'>) => {
    setMediaModal({ ...media, isOpen: true });
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface pb-16 md:pb-0">
      <Header
        currentView={currentView}
        onNavigate={handleNavigate}
        partnerWhatsApp={selectedPartner?.whatsapp}
      />

      {currentView === 'inicio' && (
        <HomePage
          partners={partners}
          onNavigate={handleNavigate}
          onSelectPartner={handleSelectPartner}
        />
      )}

      {currentView === 'parceiros' && (
        <PartnersPage
          partners={partners}
          onSelectPartner={handleSelectPartner}
          onOpenAddModal={handleOpenAddModal}
          onEditPartner={handleOpenEditModal}
          onDeletePartner={handleDeletePartner}
          onOpenAddContentModal={handleOpenAddContentModal}
          onRemovePartnerContent={handleRemovePartnerContent}
          onOpenMedia={handleOpenMedia}
          authUser={authUser}
          onOpenAuthModal={() => {
            setPendingAdminAction(null);
            setIsAuthModalOpen(true);
          }}
          onSignOut={handleSignOut}
        />
      )}

      {currentView === 'detalhes' && selectedPartner && (
        <PartnerDetailPage
          partner={selectedPartner}
          onBack={() => handleNavigate('parceiros')}
          onOpenMedia={handleOpenMedia}
          isAdmin={Boolean(authUser?.isAdmin)}
          onEditPartner={handleOpenEditModal}
          onDeletePartner={handleDeletePartner}
          onOpenAddContentModal={handleOpenAddContentModal}
          onRemovePartnerContent={handleRemovePartnerContent}
        />
      )}

      <Footer onNavigate={handleNavigate} />

      <MobileBottomNav currentView={currentView} onNavigate={handleNavigate} />

      <MediaModal
        media={mediaModal}
        onClose={() => setMediaModal(null)}
      />

      <AddPartnerModal
        isOpen={isAddModalOpen}
        editingPartner={editingPartner}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingPartner(null);
        }}
        onAddPartner={handleAddPartner}
        onUpdatePartner={handleUpdatePartner}
      />

      <AddPartnerContentModal
        isOpen={contentModalState.isOpen}
        partners={partners}
        initialPartnerId={contentModalState.partnerId}
        initialKind={contentModalState.kind}
        authToken={authToken}
        onClose={() =>
          setContentModalState((prev) => ({ ...prev, isOpen: false }))
        }
        onAuthExpired={() => {
          setAuthToken(null);
          setAuthUser(null);
          setContentModalState((prev) => ({ ...prev, isOpen: false }));
          setPendingAdminAction({
            type: 'add-content',
            kind: contentModalState.kind,
            partnerId: contentModalState.partnerId,
          });
          setIsAuthModalOpen(true);
        }}
        onAddContent={handleAddPartnerContent}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        actionPrompt={
          pendingAdminAction?.type === 'add-partner'
            ? 'Entre como Administrador Anderson para abrir o formulário e adicionar um novo parceiro.'
            : pendingAdminAction?.type === 'edit-partner'
            ? `Entre como Administrador Anderson para editar os dados de ${pendingAdminAction.partner.name}.`
            : pendingAdminAction?.type === 'add-content'
            ? 'Entre como Administrador Anderson para adicionar vídeos, fotos, mensagens ou áudios.'
            : null
        }
        onClose={() => {
          setIsAuthModalOpen(false);
          setPendingAdminAction(null);
        }}
        onSuccess={(token, user) => {
          setAuthToken(token);
          setAuthUser(user);
          if (user.isAdmin && pendingAdminAction) {
            const action = pendingAdminAction;
            setPendingAdminAction(null);
            if (action.type === 'add-partner') {
              setEditingPartner(null);
              setIsAddModalOpen(true);
            } else if (action.type === 'edit-partner') {
              setEditingPartner(action.partner);
              setIsAddModalOpen(true);
            } else if (action.type === 'add-content') {
              setContentModalState({
                isOpen: true,
                kind: action.kind,
                partnerId: action.partnerId || partners[0]?.id,
              });
            }
          } else {
            setPendingAdminAction(null);
          }
        }}
      />
    </div>
  );
}
