import { useState } from 'react';
import {
  ResponsiveContainer, Cell, PieChart, Pie, Legend,
} from 'recharts';
import { CheckCircle2, Wind, Heart, MapPin } from 'lucide-react';
import {
  ACTIVE_ORDER, COOPERATIVES, CO2_SAVING_PER_UNIT_KG, TOTAL_DELIVERED, TOTAL_MEMBERS,
  allocate, deliveredUnits, engagedWomen,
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

// ── Constants ─────────────────────────────────────────────────────────────────
const BASE_UNITS = TOTAL_DELIVERED; // teslim edilmiş siparişlerin toplamı
const SIM_MAX = ACTIVE_ORDER.maxVolume;

const fmt  = (n: number) => n.toLocaleString('tr-TR');
const fmtM = (n: number) => (n / 1_000_000).toFixed(1);

// ── Custom bar chart (pure CSS — zero recharts, zero key collisions) ─────────
interface BarRow { name: string; realized: number; simulated: number; }

function CustomBarChart({ data }: { data: BarRow[] }) {
  const maxVal = Math.max(...data.flatMap(d => [d.realized, d.simulated]), 1);
  const fmtTick = (v: number) => v >= 1000 ? `${(v / 1000).toFixed(0)}k` : String(v);
  // Y-axis ticks: 0, 25%, 50%, 75%, 100% of maxVal rounded
  const ticks = [0, 0.25, 0.5, 0.75, 1].map(f => Math.round(maxVal * f));

  return (
    <div style={{ height: 220, display: 'flex', flexDirection: 'column', fontFamily: 'var(--eco-font)' }}>
      <div style={{ flex: 1, display: 'flex', gap: 0 }}>
        {/* Y-axis */}
        <div style={{ width: 32, display: 'flex', flexDirection: 'column-reverse', justifyContent: 'space-between',
          paddingBottom: 24, fontSize: 11, fontWeight: 500, color: 'var(--eco-muted)', textAlign: 'right', paddingRight: 8, fontVariantNumeric: 'tabular-nums' }}>
          {ticks.map(t => <span key={`tick-${t}`}>{fmtTick(t)}</span>)}
        </div>

        {/* Chart area */}
        <div style={{ flex: 1, position: 'relative' }}>
          {/* Grid lines */}
          {ticks.map((_, i) => (
            <div key={`grid-${i}`} style={{
              position: 'absolute', left: 0, right: 0,
              bottom: `${24 + (i / (ticks.length - 1)) * (100 - 24 / 200 * 100)}%`,
              borderTop: '1px solid var(--eco-line)',
            }} />
          ))}

          {/* Bar groups */}
          <div style={{ position: 'absolute', inset: 0, paddingBottom: 24,
            display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around' }}>
            {data.map(row => (
              <div key={`group-${row.name}`}
                style={{ display: 'flex', gap: 4, alignItems: 'flex-end', height: '100%' }}>
                {/* Realized bar */}
                <div style={{
                  width: 20, borderRadius: '2px 2px 0 0',
                  background: 'var(--eco-sage)',
                  height: `${(row.realized / maxVal) * 100}%`,
                  minHeight: row.realized > 0 ? 4 : 0,
                  transition: 'height 0.5s ease',
                                  }} />
                {/* Simulated bar */}
                <div style={{
                  width: 20, borderRadius: '2px 2px 0 0',
                  background: 'var(--eco-accent)',
                  height: `${(row.simulated / maxVal) * 100}%`,
                  minHeight: row.simulated > 0 ? 4 : 0,
                  transition: 'height 0.5s ease',
                                  }} />
              </div>
            ))}
          </div>

          {/* X-axis labels */}
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0,
            display: 'flex', justifyContent: 'space-around', height: 22, alignItems: 'flex-end' }}>
            {data.map(row => (
              <span key={`xlabel-${row.name}`}
                style={{ fontSize: 12, fontWeight: 500, color: 'var(--eco-ink-2)', whiteSpace: 'nowrap' }}>
                {row.name}
              </span>
            ))}
          </div>
        </div>
      </div>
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
  totalVolume: number;
  onVolumeChange: (v: number) => void;
  isMobile?: boolean;
}

// ── Main component ────────────────────────────────────────────────────────────
export function ImpactAnalytics({ totalVolume, onVolumeChange, isMobile = false }: ImpactAnalyticsProps) {
  const [simUnits, setSimUnits] = useState(0);

  const totalUnits  = BASE_UNITS + simUnits;
  const simPct      = (simUnits / SIM_MAX) * 100;
  const price       = ACTIVE_ORDER.unitLaborPrice;

  // Cumulative metrics
  const co2Total    = Math.round(totalUnits * CO2_SAVING_PER_UNIT_KG);
  const womenTotal  = TOTAL_MEMBERS;
  const simWomen    = simUnits > 0 ? engagedWomen(simUnits) : 0;
  const budgetTotal = totalUnits * price;

  // Base metrics only
  const co2Base    = Math.round(BASE_UNITS * CO2_SAVING_PER_UNIT_KG);
  const budgetBase = BASE_UNITS * price;

  // Bar chart data — gerçekleşen: teslim edilen siparişler; simüle: otomatik dağıtım
  const sim = allocate(simUnits).byCoop;
  const barData = COOPERATIVES.map(c => ({
    name:       c.shortName,
    realized:   deliveredUnits(c),
    simulated:  sim[c.id],
  }));

  // Donut chart: Scope 3 split
  const donutData = [
    { name: 'Lojistik Tasarrufu',  value: Math.round(co2Total * 0.65), color: 'var(--eco-accent)' },
    { name: 'Malzeme Azaltımı',    value: Math.round(co2Total * 0.35), color: 'var(--eco-sage)' },
  ];
  const donutPct = Math.round((co2Total / (totalUnits * 0.5)) * 100);

  return (
    <div className="flex-1 overflow-y-auto bg-[var(--eco-bg)]" style={{ fontFamily: 'var(--eco-font)' }}>
      <div style={{ padding: isMobile ? '20px 16px' : '32px 40px', maxWidth: 1280, display: 'flex', flexDirection: 'column', gap: isMobile ? 14 : 20 }}>

        {/* ── Header ── */}
        <div className="flex items-end justify-between flex-wrap" style={{ gap: 16 }}>
          <div>
            {/* Main title: 20px Bold (section header) */}
            <h1 style={{ ...T.section, fontFamily: FF, color: 'var(--eco-ink)', margin: 0 }}>
              Etki Analizi
            </h1>
            {/* Body description: 14px Regular */}
            <p style={{ ...T.body, fontFamily: FF, color: 'var(--eco-muted)', marginTop: 4, marginBottom: 0 }}>
              Geçmiş Veriler ve Gelecek Etki Projeksiyonu
            </p>
          </div>

          {/* Historical badge */}
          <div style={{
            background: 'white', borderRadius: 12,
            boxShadow: 'var(--eco-shadow-sm)', border: '1px solid var(--eco-line)',
            padding: '12px 18px',
            display: 'flex', alignItems: 'center', gap: 10,
          }}>
            <CheckCircle2 style={{ width: 20, height: 20, color: 'var(--eco-accent)', flexShrink: 0 }} />
            <div>
              {/* Micro label: 12px SemiBold */}
              <p style={{ ...T.micro, fontFamily: FF, color: 'var(--eco-muted)',
                textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 2, marginTop: 0 }}>
                Gerçekleşen Toplam Üretim
              </p>
              {/* Section-level stat */}
              <p className="eco-num" style={{ ...T.section, fontSize: 22, fontFamily: FF, color: 'var(--eco-ink)', margin: 0, lineHeight: 1 }}>
                {fmt(BASE_UNITS)} <span style={{ ...T.micro, color: 'var(--eco-muted)' }}>Adet</span>
              </p>
            </div>
          </div>
        </div>

        {/* ── Simulation Slider ── */}
        <div style={{
          background: 'white', borderRadius: 12,
          boxShadow: 'var(--eco-shadow-sm)', border: '1px solid var(--eco-line)', padding: '18px 22px',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14, flexWrap: 'wrap', gap: 12 }}>
            <div>
              {/* Card title: 14px Bold */}
              <p style={{ ...T.cardTitle, fontFamily: FF, color: 'var(--eco-ink)', margin: 0, textTransform: 'none', letterSpacing: 'normal', fontSize: 15 }}>
                Yeni Sipariş Simülasyonu
              </p>
              {/* Body: 14px Regular */}
              <p style={{ ...T.body, fontFamily: FF, color: 'var(--eco-muted)', marginTop: 4, marginBottom: 0 }}>
                Mevcut {fmt(BASE_UNITS)} adetin üzerine eklenecek ek kapasiteyi belirleyin
              </p>
            </div>
            <div style={{ textAlign: 'right' }}>
              {/* Micro label */}
              <p style={{ ...T.micro, fontFamily: FF, color: 'var(--eco-accent)',
                textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4, marginTop: 0 }}>
                Toplam Projeksiyon
              </p>
              {/* Stat value: 44px ExtraBold */}
              <p style={{ ...T.stat, fontFamily: FF, color: 'var(--eco-accent)', margin: 0 }}>
                {fmt(totalUnits)} <span style={{ ...T.statUnit, fontFamily: FF, color: 'var(--eco-muted)' }}>Adet</span>
              </p>
            </div>
          </div>

          {/* Slider track */}
          <div style={{ position: 'relative' }}>
            <input
              type="range" min={0} max={SIM_MAX} step={1_000} value={simUnits}
              aria-label="Ek sipariş hacmi"
              onChange={e => setSimUnits(parseInt(e.target.value))}
              className="eco-range"
              style={{
                width: '100%',
                background: `linear-gradient(to right, var(--eco-accent) 0%, var(--eco-accent) ${simPct}%, var(--eco-line-strong) ${simPct}%, var(--eco-line-strong) 100%)`,
              }}
            />
            <div style={{
              display: 'flex', justifyContent: 'space-between',
              marginTop: 12, fontSize: 12, fontWeight: 500, color: 'var(--eco-muted)', fontVariantNumeric: 'tabular-nums',
            }}>
              <span>Ek hacim: 0</span>
              <span>Ek hacim: {fmt(simUnits)} Adet</span>
              <span>{fmt(SIM_MAX)}</span>
            </div>
          </div>
        </div>

        {/* ── Metric Cards — 3-col desktop / 1-col mobile ── */}
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr 1fr', gap: 14 }}>

          {/* Card 1: CO₂ */}
          <MetricCard
            icon={<Wind style={{ width: 16, height: 16, color: 'var(--eco-accent)' }} />}
            iconBg="var(--eco-accent-soft)"
            borderColor="var(--eco-accent)"
            cardTitle="Emisyon Tasarrufu"
            stat={fmt(co2Total)}
            unit="kg CO₂"
            delta={simUnits > 0 ? `+ ${fmt(co2Total - co2Base)} kg simüle` : null}
            deltaColor="var(--eco-accent)"
            deltaBg="var(--eco-accent-soft)"
            body="Scope 3 Karbon Ayak İzi Tasarrufu"
          />

          {/* Card 2: Women */}
          <MetricCard
            icon={<Heart style={{ width: 16, height: 16, color: 'var(--eco-accent)' }} />}
            iconBg="var(--eco-accent-soft)"
            borderColor="var(--eco-accent-soft)"
            cardTitle="Kadın İstihdamı"
            stat={fmt(womenTotal)}
            unit="Zanaatkar"
            delta={simUnits > 0 ? `${fmt(simWomen)} üye yeni siparişte görev alır` : null}
            deltaColor="var(--eco-accent)"
            deltaBg="var(--eco-accent-soft)"
            body={`${COOPERATIVES.length} kooperatifin aktif kadın üyesi`}
          />

          {/* Card 3: Budget */}
          <MetricCard
            icon={<MapPin style={{ width: 16, height: 16, color: 'var(--eco-amber)' }} />}
            iconBg="var(--eco-sand-soft)"
            borderColor="var(--eco-sand)"
            cardTitle="Deprem Bölgesi Desteği"
            stat={fmtM(budgetTotal)}
            unit="Milyon TRY"
            delta={simUnits > 0 ? `+ ${fmtM(budgetTotal - budgetBase)} M TRY simüle` : null}
            deltaColor="var(--eco-amber)"
            deltaBg="var(--eco-sand-soft)"
            body={`Doğrudan kooperatif ödemesi (${price} TL/adet dikim bedeli)`}
          />
        </div>

        {/* ── Charts — bar+donut side by side desktop / stacked mobile ── */}
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '2fr 1fr', gap: 14 }}>

          {/* Grouped Bar Chart */}
          <div style={{
            background: 'white', borderRadius: 12,
            boxShadow: 'var(--eco-shadow-sm)', border: '1px solid var(--eco-line)', padding: '18px 20px',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14, flexWrap: 'wrap', gap: 12 }}>
              <div>
                {/* Card title: 14px Bold */}
                <h3 style={{ ...T.cardTitle, fontFamily: FF, color: 'var(--eco-ink)', margin: 0, textTransform: 'none', letterSpacing: 'normal', fontSize: 15 }}>
                  Kooperatif Bazlı Üretim Dağılımı
                </h3>
                {/* Micro: 12px SemiBold */}
                <p style={{ ...T.micro, fontFamily: FF, color: 'var(--eco-muted)', marginTop: 4, marginBottom: 0 }}>
                  Gerçekleşen Dağılım + Simüle Edilen Artış
                </p>
              </div>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                {[
                  { color: 'var(--eco-sage)', label: 'Gerçekleşen' },
                  { color: 'var(--eco-accent)', label: 'Simüle Edilen' },
                ].map(({ color, label }) => (
                  <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <div style={{ width: 10, height: 10, borderRadius: 2, background: color }} />
                    <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--eco-muted)',
                      fontFamily: 'var(--eco-font)' }}>{label}</span>
                  </div>
                ))}
              </div>
            </div>

            <CustomBarChart data={barData} />
          </div>

          {/* Donut Chart */}
          <div style={{
            background: 'white', borderRadius: 12,
            boxShadow: 'var(--eco-shadow-sm)', border: '1px solid var(--eco-line)', padding: '18px 20px',
          }}>
            {/* Card title: 14px Bold */}
            <h3 style={{ ...T.cardTitle, fontFamily: FF, color: 'var(--eco-ink)', marginBottom: 2, marginTop: 0, textTransform: 'none', letterSpacing: 'normal', fontSize: 15 }}>
              Sürdürülebilirlik Dağılımı
            </h3>
            {/* Micro: 12px SemiBold */}
            <p style={{ ...T.micro, fontFamily: FF, color: 'var(--eco-muted)', marginBottom: 8, marginTop: 0 }}>
              Scope 3 Karbon Kategorileri
            </p>

            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie
                  data={donutData}
                  cx="50%" cy="48%"
                  innerRadius={52} outerRadius={72}
                  paddingAngle={2}
                  dataKey="value"
                  startAngle={90} endAngle={-270}
                >
                  {donutData.map((entry) => (
                    <Cell key={`donut-cell-${entry.name}`} fill={entry.color}
                      stroke="none" />
                  ))}
                </Pie>
                <Legend
                  key="donut-legend"
                  iconType="circle" iconSize={8}
                  formatter={(value: string) => <span style={{ color: 'var(--eco-ink-2)' }}>{value}</span>}
                  wrapperStyle={{ fontFamily: 'var(--eco-font)', fontSize: 12, fontWeight: 500, color: 'var(--eco-ink-2)' }}
                />
              </PieChart>
            </ResponsiveContainer>

            {/* Center annotation */}
            <div style={{ textAlign: 'center', marginTop: -10 }}>
              <p style={{ fontSize: 12, fontWeight: 500, color: 'var(--eco-muted)', margin: 0,
                fontFamily: 'var(--eco-font)', fontVariantNumeric: 'tabular-nums' }}>
                Toplam: <strong style={{ color: 'var(--eco-ink)' }}>{fmt(co2Total)} kg</strong>
              </p>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
