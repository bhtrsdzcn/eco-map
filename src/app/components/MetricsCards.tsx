import { Heart, Leaf, Wind } from 'lucide-react';
import { ACTIVE_ORDER, COOPERATIVES, CO2_SAVING_PER_UNIT_KG, TOTAL_DELIVERED, TOTAL_MEMBERS } from '../data/cooperatives';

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
  const womenPct      = 100; // kooperatiflerin tamamı 2023 deprem bölgesinde
  const scope3Co2Kg   = Math.round(TOTAL_DELIVERED * CO2_SAVING_PER_UNIT_KG);
  const scope3Co2Ton  = (scope3Co2Kg / 1000).toFixed(1);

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
            {COOPERATIVES.length} kooperatif · {cities} il · tamamı deprem bölgesinde · {paidMillion} M TL ödendi
          </p>
          <div style={{ width: '100%', background: 'var(--eco-track)', borderRadius: 3, height: 6 }}>
            <div style={{
              width: `${womenPct}%`, height: '100%', borderRadius: 3,
              background: 'var(--eco-accent)', transition: 'width 0.4s',
            }} />
          </div>
        </div>

        {/* ── Card 2: Tedarik Zinciri Emisyon Tasarrufu ── */}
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
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0, position: 'relative',
            }}>
              <Wind size={16} color="var(--eco-accent)" />
              <Leaf size={9} color="var(--eco-accent)" style={{ position: 'absolute', bottom: 3, right: 3 }} />
            </div>
            <div style={{ minWidth: 0 }}>
              {/* Card title: 14px Bold */}
              <h4 style={{ ...T.cardTitle, fontFamily: FF, color: 'var(--eco-ink)', margin: 0, lineHeight: 1.3 }}>
                Tedarik Zinciri Emisyon Tasarrufu
              </h4>
              {/* Micro subtext: 12px SemiBold 60% opacity */}
              <p style={{ ...T.micro, fontFamily: FF, color: 'var(--eco-muted)', margin: 0 }}>
                Scope 3 Çevresel Etki
              </p>
            </div>
          </div>

          {/* Primary stat: 32px ExtraBold */}
          <div style={{ marginBottom: 12 }}>
            <span style={{ ...T.stat, fontFamily: FF, color: 'var(--eco-ink)', fontVariantNumeric: 'tabular-nums' }}>
              {scope3Co2Kg.toLocaleString('tr-TR')}
            </span>
            <span style={{ ...T.statUnit, fontFamily: FF, color: 'var(--eco-muted)', marginLeft: 6 }}>
              kg CO₂
            </span>
          </div>

          {/* Body description: 14px Regular */}
          <div style={{
            background: 'var(--eco-accent-soft)', borderRadius: 10,
            padding: '7px 10px', display: 'flex', alignItems: 'center', gap: 7,
          }}>
            <Leaf size={12} color="var(--eco-accent)" style={{ flexShrink: 0 }} />
            {/* Micro: 12px SemiBold */}
            <span style={{ ...T.micro, fontFamily: FF, color: 'var(--eco-accent)', opacity: 1 }}>
              {scope3Co2Ton} Ton — Lokal kooperatif ağı ve döngüsel lojistik
            </span>
          </div>
        </div>

      </div>
    </div>
  );
}
