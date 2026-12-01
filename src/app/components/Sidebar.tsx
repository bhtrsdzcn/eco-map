import { Map, BarChart2, Users, ShoppingBag, Settings, Award } from 'lucide-react';

interface SidebarProps {
  activeView: string;
  onViewChange: (view: string) => void;
}

const MAIN_NAV = [
  { id: 'Ecosystem Map',     label: 'Ekosistem Haritası',   Icon: Map },
  { id: 'Impact Analytics',  label: 'Etki Analitiği',       Icon: BarChart2 },
  { id: 'Producer Network',  label: 'Üretici Ağı',          Icon: Users },
  { id: 'Order Integration', label: 'Sipariş Entegrasyonu', Icon: ShoppingBag },
  { id: 'Supplier Scoring',  label: 'Tedarikçi Skorlama',   Icon: Award },
] as const;

export function Sidebar({ activeView, onViewChange }: SidebarProps) {
  return (
    <aside style={{
      width: 248, height: '100%',
      padding: '28px 16px 20px',
      display: 'flex', flexDirection: 'column',
      borderRight: '1px solid var(--eco-line)',
      background: 'var(--eco-surface)',
      fontFamily: 'var(--eco-font)',
      flexShrink: 0,
    }}>
      {/* ── Wordmark ── */}
      <div style={{ padding: '0 12px', marginBottom: 32 }}>
        <h1 style={{
          margin: 0, fontSize: 22, fontWeight: 700, lineHeight: 1,
          letterSpacing: '0.06em', color: 'var(--eco-ink)',
        }}>
          ECO-MAP
        </h1>
        <p style={{ margin: '8px 0 0', fontSize: 12, lineHeight: 1.4, fontWeight: 500, color: 'var(--eco-muted)' }}>
          Boyner Satın Alma · Sürdürülebilir Tedarik
        </p>
      </div>

      {/* ── Nav ── */}
      <nav aria-label="Ana menü" style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <p style={sectionLabel}>Panel</p>
        {MAIN_NAV.map(({ id, label, Icon }) => (
          <NavItem key={id} icon={<Icon size={18} strokeWidth={1.75} />} label={label}
            active={activeView === id} onClick={() => onViewChange(id)} />
        ))}
      </nav>

      <div style={{ marginTop: 'auto' }}>
        <NavItem icon={<Settings size={18} strokeWidth={1.75} />} label="Ayarlar"
          active={activeView === 'Settings'} onClick={() => onViewChange('Settings')} />

        {/* ── Team account ── */}
        <div style={{
          marginTop: 12, borderTop: '1px solid var(--eco-line)',
          display: 'flex', alignItems: 'center', gap: 10, padding: '16px 12px 0',
        }}>
          <div aria-hidden style={{
            width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
            background: 'var(--eco-ink)', color: '#fff',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 12, fontWeight: 600, letterSpacing: '0.02em',
          }}>
            SA
          </div>
          <div style={{ minWidth: 0 }}>
            <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: 'var(--eco-ink)', lineHeight: 1.3 }}>
              Boyner Satın Alma
            </p>
            <p style={{ margin: 0, fontSize: 12, color: 'var(--eco-muted)', lineHeight: 1.3 }}>
              Ekip hesabı
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}

const sectionLabel: React.CSSProperties = {
  margin: '0 0 6px', padding: '0 12px',
  fontSize: 11, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase',
  color: 'var(--eco-muted)',
};

function NavItem({
  icon, label, active = false, onClick,
}: {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className="eco-nav-item"
      data-active={active || undefined}
      style={{
        width: '100%', border: 'none', textAlign: 'left',
        display: 'flex', alignItems: 'center', gap: 12,
        padding: '9px 12px',
        borderRadius: 8,
        cursor: 'pointer',
        fontFamily: 'var(--eco-font)',
        fontSize: 14, fontWeight: active ? 600 : 500, lineHeight: 1.4,
        userSelect: 'none',
        position: 'relative',
      }}
    >
      <span style={{ display: 'flex', flexShrink: 0 }}>{icon}</span>
      <span>{label}</span>
      <style>{`
        .eco-nav-item { background: transparent; color: var(--eco-muted); transition: background .15s, color .15s; }
        .eco-nav-item:hover { background: var(--eco-hover); color: var(--eco-ink); }
        .eco-nav-item[data-active] { background: var(--eco-bg); color: var(--eco-ink); }
        .eco-nav-item[data-active]::before {
          content: ''; position: absolute; left: 0; top: 8px; bottom: 8px; width: 3px;
          border-radius: 0 2px 2px 0; background: var(--eco-accent);
        }
        .eco-nav-item[data-active] svg { color: var(--eco-accent); }
      `}</style>
    </button>
  );
}
