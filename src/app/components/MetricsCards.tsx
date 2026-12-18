import { Heart, Package } from 'lucide-react';
import { ACTIVE_ORDER, COOPERATIVES, TOTAL_DELIVERED, TOTAL_MEMBERS, fmt, orderSummary } from '../data/cooperatives';

// Type scale tokens (matching --remap-* CSS vars)
const FF = 'var(--eco-font)';
const T = {
  section: { fontSize: 12, fontWeight: 600, lineHeight: 1.4, letterSpacing: '0.06em', textTransform: 'uppercase' as const },
  cardTitle: { fontSize: 14, fontWeight: 600, lineHeight: 1.4 },
  stat:     { fontSize: 28, fontWeight: 600, lineHeight: 1.0, letterSpacing: '-0.02em' },
  statUnit: { fontSize: 14, fontWeight: 500, lineHeight: 1.4 },
  body:     { fontSize: 14, fontWeight: 400, lineHeight: 1.5 },
  micro:    { fontSize: 12, fontWeight: 500, lineHeight: 1.4 },
};

interface MetricsCardsProps {
  isMobile?: boolean;
}

export function MetricsCards({ isMobile = false }: MetricsCardsProps) {
  // Sabit: teslim edilmiş siparişlerden hesaplanır
  const womenEmployed = TOTAL_MEMBERS;
  const cities        = new Set(COOPERATIVES.map(c => c.city)).size;
  const paidMillion   = ((TOTAL_DELIVERED * ACTIVE_ORDER.unitLaborPrice) / 1_000_000).toLocaleString('tr-TR', { maximumFractionDigits: 2 });
  const active        = COOPERATIVES.filter(c => !c.candidate);
  const activeMembers = active.reduce((s, c) => s + c.members, 0);
  const womenPct      = Math.round((activeMembers / TOTAL_MEMBERS) * 100); // sipariş almış kooperatiflerdeki pay
  const sum           = orderSummary();

  return (
    <div style={{ padding: isMobile ? '0 16px 16px' : '0 24px 20px', flexShrink: 0, fontFamily: FF }}>
      {/* Section header: 20px Bold */}
      <p style={{ ...T.section, fontFamily: FF, color: 'var(--eco-muted)', margin: '0 0 10px' }}>
        Gerçekleşen Etki
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: 12 }}>

        {/* ── Card 1: Yaratılan Kadın İstihdamı ── */}
        <div style={{
          background: 'white', borderRadius: 12, padding: '16px 20px',
          boxShadow: 'var(--eco-shadow-sm)', border: '1px solid var(--eco-line)',
          transition: 'box-shadow 0.2s',
        }}>
          {/* Card header row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <div style={{
              width: 32, height: 32, borderRadius: 8,
              background: 'var(--eco-accent-soft)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            }}>
              <Heart size={16} color="var(--eco-accent)" />
            </div>
            <div style={{ minWidth: 0 }}>
              {/* Card title: 14px Bold */}
              <h4 style={{ ...T.cardTitle, fontFamily: FF, color: 'var(--eco-ink)', margin: 0 }}>
                Yaratılan Kadın İstihdamı
              </h4>
              {/* Micro subtext: 12px SemiBold 60% opacity */}
              <p style={{ ...T.micro, fontFamily: FF, color: 'var(--eco-muted)', margin: 0 }}>
                Sosyal Etki
              </p>
            </div>
          </div>

          {/* Primary stat: 32px ExtraBold */}
          <div style={{ marginBottom: 12 }}>
            <span style={{ ...T.stat, fontFamily: FF, color: 'var(--eco-ink)', fontVariantNumeric: 'tabular-nums' }}>
              {womenEmployed}
            </span>
            <span style={{ ...T.statUnit, fontFamily: FF, color: 'var(--eco-muted)', marginLeft: 6 }}>
              Zanaatkar
            </span>
          </div>

          {/* Body subtext + progress bar */}
          <p style={{ ...T.micro, fontFamily: FF, color: 'var(--eco-muted)', marginBottom: 6 }}>
            {active.length} aktif + {COOPERATIVES.length - active.length} aday kooperatif · {cities} il · {paidMillion} M TL ödendi
          </p>
          <div style={{ width: '100%', background: 'var(--eco-track)', borderRadius: 3, height: 6 }}>
            <div style={{
              width: `${womenPct}%`, height: '100%', borderRadius: 3,
              background: 'var(--eco-accent)', transition: 'width 0.4s',
            }} />
          </div>
        </div>

        {/* ── Card 2: Bugüne kadar üretilen ürün ── */}
        <div style={{
          background: 'white', borderRadius: 12, padding: '16px 20px',
          boxShadow: 'var(--eco-shadow-sm)', border: '1px solid var(--eco-line)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <div style={{
              width: 32, height: 32, borderRadius: 8, background: 'var(--eco-accent-soft)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            }}>
              <Package size={16} color="var(--eco-accent)" />
            </div>
            <div style={{ minWidth: 0 }}>
              <h4 style={{ ...T.cardTitle, fontFamily: FF, color: 'var(--eco-ink)', margin: 0 }}>
                Bugüne Kadar Üretilen
              </h4>
              <p style={{ ...T.micro, fontFamily: FF, color: 'var(--eco-muted)', margin: 0 }}>
                Teslim edilen ürün · {sum.period}
              </p>
            </div>
          </div>
          <div style={{ marginBottom: 12 }}>
            <span style={{ ...T.stat, fontFamily: FF, color: 'var(--eco-ink)', fontVariantNumeric: 'tabular-nums' }}>
              {fmt(TOTAL_DELIVERED)}
            </span>
            <span style={{ ...T.statUnit, fontFamily: FF, color: 'var(--eco-muted)', marginLeft: 6 }}>
              adet
            </span>
          </div>
          <p style={{ ...T.micro, fontFamily: FF, color: 'var(--eco-muted)', margin: 0 }}>
            {sum.orderCount} sipariş · %{sum.onTimePct} zamanında teslim · ort. red %{sum.avgDefect.toLocaleString('tr-TR', { maximumFractionDigits: 1 })}
          </p>
        </div>

      </div>
    </div>
  );
}
