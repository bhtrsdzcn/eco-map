import { CheckCircle2, Heart, Package, Wallet } from 'lucide-react';
import {
  ACTIVE_ORDER, COOPERATIVES, TOTAL_DELIVERED, TOTAL_MEMBERS,
  deliveredUnits, orderSummary,
} from '../data/cooperatives';

// ── Type scale (mirrors --remap-* tokens) ────────────────────────────────────
const FF = 'var(--eco-font)';
const T = {
  section:   { fontSize: 24, fontWeight: 600, lineHeight: 1.2, letterSpacing: '-0.015em' },
  cardTitle: { fontSize: 12, fontWeight: 600, lineHeight: 1.4, textTransform: 'uppercase' as const, letterSpacing: '0.06em' },
  stat:      { fontSize: 36, fontWeight: 600, lineHeight: 1.0, letterSpacing: '-0.02em' },
  statUnit:  { fontSize: 14, fontWeight: 500, lineHeight: 1.4, letterSpacing: 0 },
  body:      { fontSize: 14, fontWeight: 400, lineHeight: 1.5 },
  micro:     { fontSize: 12, fontWeight: 500, lineHeight: 1.4 },
  nav:       { fontSize: 14, fontWeight: 500, lineHeight: 1.4 },
};

// ── Sabitler: yalnızca bugüne kadar teslim edilmiş siparişler ───────────────
const fmt  = (n: number) => n.toLocaleString('tr-TR');
const fmtM = (n: number) => (n / 1_000_000).toLocaleString('tr-TR', { maximumFractionDigits: 2 });

// ── Kooperatif bazında üretim (saf CSS çubuk grafik) ─────────────────────────
interface BarRow { name: string; value: number; color: string; note?: string }

function ProductionBars({ data }: { data: BarRow[] }) {
  const maxVal = Math.max(...data.map(d => d.value), 1);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14, fontFamily: FF }}>
      {data.map(row => {
        const pct = (row.value / maxVal) * 100;
        return (
          <div key={row.name}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 6, gap: 8 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 13, fontWeight: 600, color: 'var(--eco-ink)' }}>
                <span style={{ width: 9, height: 9, borderRadius: '50%', background: row.color, flexShrink: 0 }} />
                {row.name}
              </span>
              <span className="eco-num" style={{ fontSize: 13, fontWeight: 600, color: 'var(--eco-ink)', whiteSpace: 'nowrap' }}>
                {row.value > 0 ? `${fmt(row.value)} adet` : <span style={{ color: 'var(--eco-muted)', fontWeight: 500 }}>{row.note}</span>}
              </span>
            </div>
            <div style={{ height: 10, borderRadius: 3, background: 'var(--eco-line)', overflow: 'hidden' }}>
              <div style={{ width: `${pct}%`, height: '100%', background: row.color, transition: 'width 0.5s ease' }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ── Reusable metric card ─────────────────────────────────────────────────────
interface MetricCardProps {
  icon: React.ReactNode;
  iconBg: string;
  borderColor: string;
  cardTitle: string;
  stat: string;
  unit: string;
  delta: string | null;
  deltaColor: string;
  deltaBg: string;
  body: string;
}

function MetricCard({ icon, iconBg, borderColor, cardTitle, stat, unit, delta, deltaColor, deltaBg, body }: MetricCardProps) {
  return (
    <div style={{
      background: 'white', borderRadius: 12,
      boxShadow: 'var(--eco-shadow-sm)', border: '1px solid var(--eco-line)',
      padding: '16px 18px',
      fontFamily: FF,
    }}>
      {/* Card header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
        <div style={{ width: 32, height: 32, borderRadius: 8, background: iconBg,
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          {icon}
        </div>
        {/* Card title: 14px Bold uppercase */}
        <p style={{ ...T.cardTitle, fontFamily: FF, color: 'var(--eco-muted)', margin: 0 }}>
          {cardTitle}
        </p>
      </div>

      {/* Primary stat: 44px ExtraBold */}
      <p style={{ ...T.stat, fontFamily: FF, color: 'var(--eco-ink)', margin: 0, fontVariantNumeric: 'tabular-nums' }}>
        {stat}
        <span style={{ ...T.statUnit, fontFamily: FF, color: 'var(--eco-muted)', marginLeft: 6 }}>{unit}</span>
      </p>

      {/* Delta badge */}
      {delta && (
        <div style={{ display: 'inline-flex', alignItems: 'center', marginTop: 8,
          background: deltaBg, borderRadius: 6, padding: '4px 8px' }}>
          <span style={{ ...T.micro, fontFamily: FF, color: deltaColor, opacity: 1 }}>{delta}</span>
        </div>
      )}

      {/* Body description: 14px Regular */}
      <p style={{ ...T.body, fontFamily: FF, color: 'var(--eco-muted)', margin: `${delta ? 8 : 12}px 0 0` }}>
        {body}
      </p>
    </div>
  );
}


// ── Props ─────────────────────────────────────────────────────────────────────
interface ImpactAnalyticsProps {
  /** Kullanılmıyor: sayfa yalnızca gerçekleşen üretimi gösterir */
  totalVolume?: number;
  onVolumeChange?: (v: number) => void;
  isMobile?: boolean;
}

const card: React.CSSProperties = {
  background: 'white', borderRadius: 12,
  boxShadow: 'var(--eco-shadow-sm)', border: '1px solid var(--eco-line)', padding: '18px 20px',
};
const h3: React.CSSProperties = { ...T.cardTitle, fontFamily: FF, color: 'var(--eco-ink)', margin: 0, textTransform: 'none', letterSpacing: 'normal', fontSize: 15 };

// ── Ana bileşen ───────────────────────────────────────────────────────────────
export function ImpactAnalytics({ isMobile = false }: ImpactAnalyticsProps) {
  const sum    = orderSummary();
  const price  = ACTIVE_ORDER.unitLaborPrice;
  const paid   = TOTAL_DELIVERED * price;
  const active = COOPERATIVES.filter(c => !c.candidate);

  const barData: BarRow[] = [...COOPERATIVES]
    .sort((a, b) => deliveredUnits(b) - deliveredUnits(a))
    .map(c => ({ name: c.shortName, value: deliveredUnits(c), color: c.color, note: 'Aday · henüz sipariş yok' }));

  return (
    <div className="flex-1 overflow-y-auto bg-[var(--eco-bg)]" style={{ fontFamily: 'var(--eco-font)' }}>
      <div style={{ padding: isMobile ? '20px 16px' : '32px 40px', maxWidth: 1280, display: 'flex', flexDirection: 'column', gap: isMobile ? 14 : 20 }}>

        {/* ── Başlık ── */}
        <div className="flex items-end justify-between flex-wrap" style={{ gap: 16 }}>
          <div>
            <h1 style={{ ...T.section, fontFamily: FF, color: 'var(--eco-ink)', margin: 0 }}>
              Etki Analizi
            </h1>
            <p style={{ ...T.body, fontFamily: FF, color: 'var(--eco-muted)', marginTop: 4, marginBottom: 0 }}>
              Bugüne kadar üretilen ve teslim edilen ürünler · {sum.period}
            </p>
          </div>

          <div style={{ ...card, padding: '12px 18px', display: 'flex', alignItems: 'center', gap: 10 }}>
            <CheckCircle2 style={{ width: 20, height: 20, color: 'var(--eco-accent)', flexShrink: 0 }} />
            <div>
              <p style={{ ...T.micro, fontFamily: FF, color: 'var(--eco-muted)',
                textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 2, marginTop: 0 }}>
                Gerçekleşen Toplam Üretim
              </p>
              <p className="eco-num" style={{ ...T.section, fontSize: 22, fontFamily: FF, color: 'var(--eco-ink)', margin: 0, lineHeight: 1 }}>
                {fmt(TOTAL_DELIVERED)} <span style={{ ...T.micro, color: 'var(--eco-muted)' }}>Adet</span>
              </p>
            </div>
          </div>
        </div>

        {/* ── Metrik kartları ── */}
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr 1fr', gap: 14 }}>
          <MetricCard
            icon={<Package style={{ width: 16, height: 16, color: 'var(--eco-accent)' }} />}
            iconBg="var(--eco-accent-soft)" borderColor="var(--eco-accent)"
            cardTitle="Üretilen Ürün"
            stat={fmt(TOTAL_DELIVERED)} unit="adet"
            delta={null} deltaColor="" deltaBg=""
            body={`${sum.orderCount} sipariş · %${sum.onTimePct} zamanında teslim`}
          />
          <MetricCard
            icon={<Heart style={{ width: 16, height: 16, color: 'var(--eco-accent)' }} />}
            iconBg="var(--eco-accent-soft)" borderColor="var(--eco-accent-soft)"
            cardTitle="Kadın İstihdamı"
            stat={fmt(TOTAL_MEMBERS)} unit="Zanaatkar"
            delta={null} deltaColor="" deltaBg=""
            body={`${active.length} aktif + ${COOPERATIVES.length - active.length} aday kooperatifin kadın üyesi`}
          />
          <MetricCard
            icon={<Wallet style={{ width: 16, height: 16, color: 'var(--eco-amber)' }} />}
            iconBg="var(--eco-sand-soft)" borderColor="var(--eco-sand)"
            cardTitle="Kooperatiflere Ödenen"
            stat={fmtM(paid)} unit="Milyon TRY"
            delta={null} deltaColor="" deltaBg=""
            body={`Doğrudan kooperatif ödemesi (${price} TL/adet dikim bedeli)`}
          />
        </div>

        {/* ── Kooperatif bazında üretim + sipariş listesi ── */}
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '3fr 2fr', gap: 14 }}>
          <div style={card}>
            <h3 style={h3}>Kooperatif Bazında Üretim</h3>
            <p style={{ ...T.micro, fontFamily: FF, color: 'var(--eco-muted)', margin: '4px 0 16px' }}>
              Teslim edilen adet
            </p>
            <ProductionBars data={barData} />
          </div>

          <div style={card}>
            <h3 style={h3}>Teslim Edilen Siparişler</h3>
            <p style={{ ...T.micro, fontFamily: FF, color: 'var(--eco-muted)', margin: '4px 0 10px' }}>
              En yeniden eskiye
            </p>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {sum.orders.map((o, i) => (
                <div key={o.code} style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10,
                  padding: '9px 0', borderTop: i ? '1px solid var(--eco-line)' : 'none',
                }}>
                  <div style={{ minWidth: 0 }}>
                    <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: 'var(--eco-ink)' }}>{o.product}</p>
                    <p style={{ margin: '1px 0 0', fontSize: 11.5, fontWeight: 500, color: 'var(--eco-muted)', whiteSpace: 'nowrap' }}>
                      {o.code} · {o.delivered}
                    </p>
                  </div>
                  <span className="eco-num" style={{ fontSize: 13, fontWeight: 600, color: 'var(--eco-ink)', whiteSpace: 'nowrap' }}>
                    {fmt(o.qty)} adet
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <p style={{ ...T.micro, color: 'var(--eco-muted)', margin: 0 }}>
          Sipariş ve kapasite rakamları temsilidir.
        </p>
      </div>
    </div>
  );
}
