import { useEffect, useState } from 'react';
import { AddPartnerModal } from './components/AddPartnerModal';
import { Footer } from './components/Footer';
import { Header, type AppView } from './components/Header';
import { MediaModal, type MediaModalState } from './components/MediaModal';
import { MobileBottomNav } from './components/MobileBottomNav';
import { loadPartners, saveCustomPartners, type Partner } from './data/partners';
import { HomePage } from './pages/HomePage';
import { PartnerDetailPage } from './pages/PartnerDetailPage';
import { PartnersPage } from './pages/PartnersPage';

export default function App() {
  const [currentView, setCurrentView] = useState<AppView>('inicio');
  const [partners, setPartners] = useState<Partner[]>(() => loadPartners());
  const [selectedPartnerId, setSelectedPartnerId] = useState<string>(
    () => loadPartners()[0]?.id ?? 'carlos-mendes'
  );
  const [pendingAnchor, setPendingAnchor] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [mediaModal, setMediaModal] = useState<MediaModalState | null>(null);

  const selectedPartner =
    partners.find((p) => p.id === selectedPartnerId) ?? partners[0];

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

  const handleAddPartner = (newPartner: Partner) => {
    setPartners((prev) => {
      const updated = [...prev, newPartner];
      saveCustomPartners(updated);
      return updated;
    });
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
