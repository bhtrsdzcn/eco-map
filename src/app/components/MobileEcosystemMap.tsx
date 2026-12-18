import { ChevronRight, Package } from 'lucide-react';
import { CoopMap, CoopDetailCard } from './CoopMap';
import { MetricsCards } from './MetricsCards';
import {
  COOPERATIVES, deliveredUnits, fmt, orderSummary, type CoopId,
} from '../data/cooperatives';

const FF = 'var(--eco-font)';

// Harita sayfası (mobil) — sabit: yalnızca bugüne kadar verilmiş siparişler
interface Props {
  selectedNode: CoopId | null;
  onNodeSelect: (id: CoopId | null) => void;
  onOpenScoring: (id: CoopId) => void;
  onGoToOrders: () => void;
}

export function MobileEcosystemMap({ selectedNode, onNodeSelect, onOpenScoring, onGoToOrders }: Props) {
  const sum = orderSummary();

  return (
    <div style={{ fontFamily: FF, color: 'var(--eco-ink)', background: 'var(--eco-bg)', display: 'flex', flexDirection: 'column' }}>

      {/* ══ HARİTA ══ */}
      <div style={{ height: '54vw', minHeight: 200, maxHeight: 320, flexShrink: 0, margin: '16px 16px 0' }}>
        <CoopMap compact selected={selectedNode} onSelect={onNodeSelect} onOpenScoring={onOpenScoring} />
      </div>

      {/* Seçili kooperatif: haritayı kapatmaması için altında gösterilir */}
      {selectedNode && (
        <div style={{ margin: '10px 16px 0' }}>
          <CoopDetailCard id={selectedNode} onClose={() => onNodeSelect(null)} onOpenScoring={onOpenScoring} />
        </div>
      )}

      {/* ══ GERÇEKLEŞEN SATIN ALMA (sabit) ══ */}
      <section style={{
        margin: '12px 16px 0', background: 'var(--eco-surface)', borderRadius: 12,
        padding: '14px 16px', boxShadow: 'var(--eco-shadow-sm)', border: '1px solid var(--eco-line)',
      }}>
        <p style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--eco-accent)', margin: 0 }}>
          <Package size={14} /> Gerçekleşen satın alma
        </p>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 6, gap: 8 }}>
          <span className="eco-num" style={{ fontSize: 26, fontWeight: 600, letterSpacing: '-0.02em' }}>
            {fmt(sum.totalUnits)} <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--eco-muted)' }}>adet</span>
          </span>
          <span className="eco-num" style={{ fontSize: 12, color: 'var(--eco-muted)', textAlign: 'right' }}>
            {sum.orderCount} sipariş · %{sum.onTimePct} zamanında
          </span>
        </div>
        <p className="eco-num" style={{ margin: '2px 0 12px', fontSize: 12.5, color: 'var(--eco-ink-2)' }}>{sum.period}</p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: 6 }}>
          {COOPERATIVES.map(c => {
            const on = selectedNode === c.id;
            return (
              <button key={c.id} type="button" onClick={() => onNodeSelect(on ? null : c.id)} aria-pressed={on} className="eco-chip" style={{
                padding: '8px 10px', borderRadius: 8, textAlign: 'left', cursor: 'pointer', fontFamily: FF,
                background: on ? 'var(--eco-surface)' : 'var(--eco-bg)',
                border: `1px solid ${on ? 'var(--eco-ink)' : 'var(--eco-line)'}`,
              }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11.5, fontWeight: 500, color: 'var(--eco-muted)' }}>
                  <span style={{ width: 7, height: 7, borderRadius: '50%', background: c.color }} />
                  {c.shortName}
                </span>
                <span className="eco-num" style={{ display: 'block', fontSize: 14, fontWeight: 600, color: c.candidate ? 'var(--eco-muted)' : 'var(--eco-ink)', marginTop: 2 }}>
                  {c.candidate ? 'Aday' : `${fmt(deliveredUnits(c))} adet`}
                </span>
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 12 }}>
          {sum.orders.map(o => (
            <div key={o.code} style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid var(--eco-line)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 13, fontWeight: 600 }}>
                <span>{o.product}</span>
                <span className="eco-num">{fmt(o.qty)}</span>
              </div>
              <div className="eco-num" style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginTop: 2, fontSize: 11.5, color: 'var(--eco-muted)' }}>
                <span>{o.code} · {o.delivered}</span>
                <span>%{o.onTimeShare} zamanında</span>
              </div>
            </div>
          ))}
        </div>

        <button type="button" onClick={onGoToOrders} className="eco-btn-primary" style={{
          marginTop: 12, width: '100%', padding: '11px 14px', borderRadius: 8, fontFamily: FF,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 14, fontWeight: 600,
        }}>
          Yeni sipariş planla <ChevronRight size={16} />
        </button>
      </section>

      {/* ══ ETKİ KARTLARI ══ */}
      <div style={{ marginTop: 16 }}>
        <MetricsCards isMobile />
      </div>

      <p style={{ margin: '8px 16px 16px', textAlign: 'center', fontSize: 11.5, color: 'var(--eco-muted)' }}>
        ECO-MAP · Sürdürülebilir Tedarik Ekosistemi · Veriler temsilidir
      </p>
    </div>
  );
}
