import { useEffect, useState } from 'react';
import { Sidebar }         from './components/Sidebar';
import { MobileNav }       from './components/MobileNav';
import { GeographicMap }   from './components/GeographicMap';
import { RightPanel }      from './components/RightPanel';
import { MetricsCards }    from './components/MetricsCards';
import { ImpactAnalytics } from './components/ImpactAnalytics';
import { OrderIntegration }from './components/OrderIntegration';
import { ProducerNetwork }      from './components/ProducerNetwork';
import { MobileEcosystemMap }  from './components/MobileEcosystemMap';
import { SupplierScoring }     from './components/SupplierScoring';
import { useBreakpoint }       from './hooks/useBreakpoint';
import { ACTIVE_ORDER, type CoopId } from './data/cooperatives';

// ── Sayfa adresleri: her ekranın paylaşılabilir bir linki olur (#/skorlama) ──
const ROUTES: Record<string, string> = {
  'Ecosystem Map':     'harita',
  'Impact Analytics':  'etki',
  'Producer Network':  'uretici-agi',
  'Order Integration': 'siparis',
  'Supplier Scoring':  'skorlama',
  'Settings':          'ayarlar',
};
const viewFromHash = () => {
  const slug = window.location.hash.replace(/^#\/?/, '');
  return Object.keys(ROUTES).find(v => ROUTES[v] === slug) ?? 'Ecosystem Map';
};

// ── Shared "coming soon" placeholder ────────────────────────────────────────
function ComingSoon({ view }: { view: string }) {
  const label = view === 'Settings' ? 'Ayarlar' : view;
  return (
    <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--eco-bg)', padding: 24 }}>
      <div style={{
        textAlign: 'center', padding: '40px 48px', maxWidth: 420,
        background: 'var(--eco-surface)', border: '1px solid var(--eco-line)',
        borderRadius: 12, boxShadow: 'var(--eco-shadow-sm)',
      }}>
        <p style={{ margin: 0, fontSize: 12, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--eco-accent)' }}>
          Çok yakında
        </p>
        <h2 style={{ margin: '8px 0 8px', fontSize: 22, fontWeight: 600, letterSpacing: '-0.01em', color: 'var(--eco-ink)' }}>
          {label}
        </h2>
        <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5, color: 'var(--eco-muted)' }}>
          Bu bölüm hazırlanıyor.
        </p>
      </div>
    </div>
  );
}

// ── Active view renderer (shared by desktop + mobile) ───────────────────────
function ActiveView({
  activeView, totalVolume, setTotalVolume,
  selectedNode, setSelectedNode, isMobile, goTo, openScoring,
}: {
  activeView: string;
  totalVolume: number;
  setTotalVolume: (v: number) => void;
  selectedNode: CoopId | null;
  setSelectedNode: (n: CoopId | null) => void;
  isMobile: boolean;
  goTo: (view: string) => void;
  openScoring: (id: CoopId) => void;
}) {
  switch (activeView) {
    case 'Ecosystem Map':
      // Mobile: premium single-column view with map, popup, metrics
      if (isMobile) {
        return (
          <MobileEcosystemMap
            selectedNode={selectedNode}
            onNodeSelect={setSelectedNode}
            onOpenScoring={openScoring}
            onGoToOrders={() => goTo('Order Integration')}
          />
        );
      }
      // Desktop: original three-panel layout
      return (
        <div style={{ display: 'flex', flexDirection: 'row', flex: 1, overflow: 'hidden' }}>
          <main style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>
            <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              <GeographicMap
                selectedNode={selectedNode}
                onNodeSelect={setSelectedNode}
                onOpenScoring={openScoring}
              />
            </div>
            <MetricsCards isMobile={false} />
          </main>
          <RightPanel
            selectedNode={selectedNode}
            onNodeSelect={setSelectedNode}
            onGoToOrders={() => goTo('Order Integration')}
          />
        </div>
      );

    case 'Impact Analytics':
      return (
        <ImpactAnalytics
          totalVolume={totalVolume}
          onVolumeChange={setTotalVolume}
          isMobile={isMobile}
        />
      );

    case 'Order Integration':
      return (
        <OrderIntegration
          totalVolume={totalVolume}
          onVolumeChange={setTotalVolume}
          isMobile={isMobile}
        />
      );

    case 'Producer Network':
      return <ProducerNetwork isMobile={isMobile} onOpenScoring={openScoring} onBackToPilot={() => goTo('Ecosystem Map')} />;

    case 'Supplier Scoring':
      return <SupplierScoring isMobile={isMobile} focus={selectedNode} onFocus={setSelectedNode} />;

    default:
      return <ComingSoon view={activeView} />;
  }
}

// ── Root ─────────────────────────────────────────────────────────────────────
export default function App() {
  const [totalVolume,  setTotalVolume]  = useState(ACTIVE_ORDER.defaultVolume);
  const [selectedNode, setSelectedNode] = useState<CoopId | null>('erguvan');
  const [activeView,   setActiveView]   = useState(viewFromHash);
  const { isMobile } = useBreakpoint();

  // Adres çubuğu ↔ ekran senkronu (geri/ileri tuşları da çalışır)
  useEffect(() => {
    const onHash = () => setActiveView(viewFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  const goTo = (view: string) => {
    if (view === activeView) return;
    window.location.hash = `/${ROUTES[view] ?? 'harita'}`;
    setActiveView(view);
  };
  const openScoring = (id: CoopId) => { setSelectedNode(id); goTo('Supplier Scoring'); };

  const viewProps = { activeView, totalVolume, setTotalVolume, selectedNode, setSelectedNode, isMobile, goTo, openScoring };

  // ── MOBILE LAYOUT (< 1024px) ────────────────────────────────────────────
  if (isMobile) {
    return (
      <div style={{
        height: '100dvh', display: 'flex', flexDirection: 'column',
        background: 'var(--eco-bg)', fontFamily: 'var(--eco-font)', color: 'var(--eco-ink)',
        overflow: 'hidden',
      }}>
        {/* Mobile header bar */}
        <header style={{
          height: 56, flexShrink: 0,
          background: 'var(--eco-surface)',
          borderBottom: '1px solid var(--eco-line)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '0 16px', gap: 12,
        }}>
          <span style={{ fontSize: 17, fontWeight: 700, letterSpacing: '0.04em', color: 'var(--eco-ink)' }}>
            ECO-MAP
          </span>
          <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--eco-muted)', textAlign: 'right', lineHeight: 1.3 }}>
            Boyner Satın Alma
          </span>
        </header>

        {/* Scrollable content area */}
        <div style={{
          flex: 1, overflowY: 'auto',
          paddingBottom: 'calc(64px + env(safe-area-inset-bottom, 0px))', // space for bottom nav
          display: 'flex', flexDirection: 'column',
        }}>
          <ActiveView {...viewProps} />
        </div>

        {/* Fixed bottom navigation */}
        <MobileNav activeView={activeView} onViewChange={goTo} />
      </div>
    );
  }

  // ── DESKTOP LAYOUT (≥ 1024px) — full-viewport app ───────────────────────
  return (
    <div style={{
      height: '100vh', width: '100%', display: 'flex', overflow: 'hidden',
      background: 'var(--eco-bg)', color: 'var(--eco-ink)', fontFamily: 'var(--eco-font)',
    }}>
      <Sidebar activeView={activeView} onViewChange={goTo} />
      <div style={{ flex: 1, minWidth: 0, display: 'flex', overflow: 'hidden' }}>
        <ActiveView {...viewProps} />
      </div>
    </div>
  );
}
