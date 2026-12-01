import { Map, BarChart2, Users, ShoppingBag, Award } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'Ecosystem Map',    label: 'Harita',      Icon: Map         },
  { id: 'Impact Analytics', label: 'Analiz',      Icon: BarChart2   },
  { id: 'Producer Network', label: 'Üretici',     Icon: Users       },
  { id: 'Order Integration',label: 'Sipariş',     Icon: ShoppingBag },
  { id: 'Supplier Scoring', label: 'Skor',        Icon: Award       },
] as const;

interface MobileNavProps {
  activeView: string;
  onViewChange: (view: string) => void;
}

export function MobileNav({ activeView, onViewChange }: MobileNavProps) {
  return (
    <nav
      aria-label="Ana menü"
      style={{
        position: 'fixed', bottom: 0, left: 0, right: 0,
        height: 'calc(64px + env(safe-area-inset-bottom, 0px))',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        background: 'var(--eco-surface)',
        borderTop: '1px solid var(--eco-line)',
        display: 'flex', alignItems: 'stretch',
        zIndex: 100,
        fontFamily: 'var(--eco-font)',
      }}
    >
      {NAV_ITEMS.map(({ id, label, Icon }) => {
        const active = activeView === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onViewChange(id)}
            aria-current={active ? 'page' : undefined}
            className="eco-mnav-item"
            style={{
              flex: 1,
              display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center',
              gap: 4,
              border: 'none', background: 'none',
              cursor: 'pointer',
              padding: '6px 4px',
              position: 'relative',
              color: active ? 'var(--eco-ink)' : 'var(--eco-muted)',
            }}
          >
            {active && (
              <span aria-hidden style={{
                position: 'absolute', top: 0, left: '50%',
                transform: 'translateX(-50%)',
                width: 28, height: 2, borderRadius: 1,
                background: 'var(--eco-accent)',
              }} />
            )}
            <Icon size={20} strokeWidth={active ? 2 : 1.75} color={active ? 'var(--eco-accent)' : 'currentColor'} />
            <span style={{ fontSize: 11, fontWeight: active ? 600 : 500, lineHeight: 1 }}>
              {label}
            </span>
          </button>
        );
      })}
      <style>{`.eco-mnav-item { transition: color .15s; } .eco-mnav-item:hover { color: var(--eco-ink) !important; } .eco-mnav-item:focus-visible { outline-offset: -4px; }`}</style>
    </nav>
  );
}
