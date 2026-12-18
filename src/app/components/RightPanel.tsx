import { Package, ChevronRight } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import {
  COOPERATIVES, COOP_BY_ID, deliveredUnits, fmt, fmtK, orderSummary, type CoopId,
} from '../data/cooperatives';

interface RightPanelProps {
  selectedNode: CoopId | null;
  onNodeSelect: (id: CoopId) => void;
  onGoToOrders: () => void;
}

const FF = 'var(--eco-font)';

export function RightPanel({ selectedNode, onNodeSelect, onGoToOrders }: RightPanelProps) {
  const sum = orderSummary();
  const coop = COOP_BY_ID[selectedNode ?? 'erguvan'];

  return (
    <aside className="w-full lg:w-[360px] overflow-y-auto flex flex-col"
      style={{ background: 'var(--eco-surface)', borderLeft: '1px solid var(--eco-line)', padding: 24, fontFamily: FF, flexShrink: 0 }}>
      <div style={{ marginBottom: 20 }}>
        <p style={{ ...eyebrow, display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--eco-accent)', margin: '0 0 8px' }}>
          <Package className="w-3.5 h-3.5" />
          Gerçekleşen satın alma
        </p>
        <h2 style={{ fontFamily: FF, fontSize: 20, fontWeight: 600, color: 'var(--eco-ink)', lineHeight: 1.25, letterSpacing: '-0.01em', margin: 0 }}>
          Pilot dönem siparişleri
        </h2>
        <p className="eco-num" style={{ margin: '4px 0 0', fontSize: 13, fontWeight: 500, color: 'var(--eco-muted)' }}>
          {sum.period} · {sum.orderCount} sipariş · {COOPERATIVES.length} kooperatif
        </p>
      </div>

      {/* Özet — sabit, teslim edilmiş siparişlerden hesaplanır */}
      <div style={{ marginBottom: 24, padding: 16, borderRadius: 12, background: 'var(--eco-bg)', border: '1px solid var(--eco-line)' }}>
        <p style={{ ...eyebrow, margin: '0 0 6px' }}>Teslim edilen toplam</p>
        <p className="eco-num" style={{ fontFamily: FF, fontSize: 30, fontWeight: 600, color: 'var(--eco-ink)', lineHeight: 1, letterSpacing: '-0.02em', margin: 0 }}>
          {fmt(sum.totalUnits)} <span style={{ fontSize: 14, fontWeight: 500, color: 'var(--eco-muted)', letterSpacing: 0 }}>adet</span>
        </p>
        <div className="flex" style={{ gap: 8, margin: '14px 0 16px' }}>
          <Mini label="Zamanında teslim" value={`%${sum.onTimePct}`} />
          <Mini label="Ort. red oranı" value={`%${sum.avgDefect.toLocaleString('tr-TR', { maximumFractionDigits: 1 })}`} />
        </div>

        <p style={{ ...eyebrow, margin: '0 0 8px' }}>Kooperatif bazında teslimat</p>
        <div className="flex flex-col" style={{ gap: 4 }}>
          {COOPERATIVES.map(c => {
            const on = coop.id === c.id;
            const units = deliveredUnits(c);
            const share = Math.round((units / sum.totalUnits) * 100);
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => onNodeSelect(c.id)}
                aria-pressed={on}
                className="eco-chip w-full"
                style={{
                  padding: '8px 10px', borderRadius: 8, textAlign: 'left',
                  background: on ? 'var(--eco-surface)' : 'transparent',
                  border: `1px solid ${on ? 'var(--eco-ink)' : 'var(--eco-line)'}`,
                  cursor: 'pointer', fontFamily: FF,
                }}
              >
                <span className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: c.color, flexShrink: 0 }} />
                    <span style={{ fontSize: 13, fontWeight: on ? 600 : 500, color: 'var(--eco-ink)' }}>{c.shortName}</span>
                    <span className="eco-num" style={{ fontSize: 12, color: 'var(--eco-muted)' }}>%{share}</span>
                  </span>
                  <span className="eco-num" style={{ fontSize: 13, fontWeight: 600, color: 'var(--eco-ink)' }}>{fmt(units)}</span>
                </span>
                <span style={{ display: 'block', height: 3, borderRadius: 2, background: 'var(--eco-line)', marginTop: 6, overflow: 'hidden' }}>
                  <span style={{ display: 'block', width: `${share}%`, height: '100%', background: c.color }} />
                </span>
              </button>
            );
          })}
        </div>

        <p style={{ ...eyebrow, margin: '16px 0 8px' }}>Siparişler</p>
        <div className="flex flex-col" style={{ gap: 6 }}>
          {sum.orders.map(o => (
            <div key={o.code} style={{ padding: '8px 10px', borderRadius: 8, background: 'var(--eco-surface)', border: '1px solid var(--eco-line)' }}>
              <div className="flex justify-between" style={{ gap: 8 }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--eco-ink)' }}>{o.product}</span>
                <span className="eco-num" style={{ fontSize: 13, fontWeight: 600, color: 'var(--eco-ink)' }}>{fmt(o.qty)}</span>
              </div>
              <div className="eco-num flex justify-between" style={{ gap: 8, marginTop: 2, fontSize: 11.5, color: 'var(--eco-muted)' }}>
                <span>{o.code} · {o.delivered}</span>
                <span style={{ whiteSpace: 'nowrap' }}>{o.coops.length} koop. · %{o.onTimeShare} zamanında</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Üretici hikayesi — seçili kooperatif */}
      <div className="flex-1" style={{ marginBottom: 20 }}>
        <h3 style={{ ...eyebrow, margin: '0 0 10px' }}>
          Üretici hikayesi
        </h3>
        <div key={coop.id} className="overflow-hidden group"
          style={{ borderRadius: 12, background: 'var(--eco-surface)', border: '1px solid var(--eco-line)', animation: 'popIn 0.2s ease-out both' }}>
          <div className="h-28 overflow-hidden relative">
            <ImageWithFallback src={coop.image} alt={coop.name}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
            <div className="absolute bottom-3 left-3 right-3">
              <h4 style={{ margin: 0, color: '#fff', fontSize: 14, fontWeight: 600, lineHeight: 1.25 }}>{coop.name}</h4>
              <p style={{ margin: '2px 0 0', color: 'rgba(255,255,255,0.88)', fontSize: 12 }}>{coop.city} · {coop.field}</p>
            </div>
          </div>
          <div style={{ padding: 16 }}>
            <div className="flex" style={{ gap: 8, marginBottom: 12 }}>
              <Stat value={String(coop.members)} label="Kadın üye" />
              <Stat value={fmtK(deliveredUnits(coop))} label="Teslim edilen" green />
            </div>
            <p style={{ margin: 0, paddingLeft: 10, borderLeft: `2px solid ${coop.color}`, fontSize: 13, lineHeight: 1.5, color: 'var(--eco-ink-2)' }}>
              {coop.description}
            </p>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={onGoToOrders}
        className="eco-btn-primary mt-auto w-full flex justify-between items-center group"
        style={{ padding: '13px 16px', borderRadius: 8, fontFamily: FF }}
      >
        <span style={{ fontSize: 14, fontWeight: 600 }}>Yeni sipariş planla</span>
        <span className="group-hover:translate-x-0.5 transition-transform" style={{ display: 'flex' }}>
          <ChevronRight className="w-4 h-4" />
        </span>
      </button>
    </aside>
  );
}

const eyebrow: React.CSSProperties = {
  fontSize: 12, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--eco-muted)',
};

function Stat({ value, label, green = false }: { value: string; label: string; green?: boolean }) {
  return (
    <div style={{ flex: 1, padding: '10px 12px', borderRadius: 8, background: 'var(--eco-bg)' }}>
      <p className="eco-num" style={{ fontFamily: FF, fontSize: 20, fontWeight: 600, letterSpacing: '-0.01em', color: green ? 'var(--eco-accent)' : 'var(--eco-ink)', margin: 0, lineHeight: 1.1 }}>{value}</p>
      <p style={{ fontFamily: FF, fontSize: 12, fontWeight: 500, color: 'var(--eco-muted)', margin: '4px 0 0' }}>{label}</p>
    </div>
  );
}

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ flex: 1, padding: '8px 10px', borderRadius: 8, background: 'var(--eco-surface)', border: '1px solid var(--eco-line)' }}>
      <p className="eco-num" style={{ fontFamily: FF, fontSize: 16, fontWeight: 600, color: 'var(--eco-ink)', margin: 0 }}>{value}</p>
      <p style={{ fontFamily: FF, fontSize: 11.5, fontWeight: 500, color: 'var(--eco-muted)', margin: '2px 0 0' }}>{label}</p>
    </div>
  );
}
