import { useEffect, useState } from 'react';
import { AddPartnerModal } from './components/AddPartnerModal';
import { Footer } from './components/Footer';
import { Header, type AppView } from './components/Header';
import { MediaModal, type MediaModalState } from './components/MediaModal';
import { MobileBottomNav } from './components/MobileBottomNav';
import { INITIAL_PARTNERS, type Partner } from './data/partners';
import { HomePage } from './pages/HomePage';
import { PartnerDetailPage } from './pages/PartnerDetailPage';
import { PartnersPage } from './pages/PartnersPage';

export default function App() {
  const [currentView, setCurrentView] = useState<AppView>('inicio');
  const [partners, setPartners] = useState<Partner[]>(INITIAL_PARTNERS);
  const [selectedPartnerId, setSelectedPartnerId] = useState<string>(
    INITIAL_PARTNERS[0]?.id ?? 'carlos-mendes'
  );
  const [pendingAnchor, setPendingAnchor] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [mediaModal, setMediaModal] = useState<MediaModalState | null>(null);

  const selectedPartner =
    partners.find((p) => p.id === selectedPartnerId) ?? partners[0];

  useEffect(() => {
    let active = true;
    fetch('/api/partners')
      .then(async (res) => {
        if (!res.ok) return null;
        return (await res.json()) as { partners?: Partner[] };
      })
      .then((data) => {
        if (active && data?.partners && data.partners.length > 0) {
          setPartners(data.partners);
        }
      })
      .catch(() => {
        // Keep initial catalog if network is temporarily unavailable
      });

    return () => {
      active = false;
    };
  }, []);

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
    const response = await fetch('/api/partners', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newPartner),
    });

    const data = (await response.json().catch(() => ({}))) as {
      partner?: Partner;
      error?: string;
    };

    if (!response.ok || !data.partner) {
      throw new Error(data.error || 'Não foi possível salvar o parceiro.');
    }

    const created = data.partner;
    setPartners((prev) => [...prev, created]);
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
          onOpenAddModal={() => setIsAddModalOpen(true)}
          onOpenMedia={handleOpenMedia}
        />
      )}

      {currentView === 'detalhes' && selectedPartner && (
        <PartnerDetailPage
          partner={selectedPartner}
          onBack={() => handleNavigate('parceiros')}
          onOpenMedia={handleOpenMedia}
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
        onClose={() => setIsAddModalOpen(false)}
        onAddPartner={handleAddPartner}
      />
    </div>
  );
}
