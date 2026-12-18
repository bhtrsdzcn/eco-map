import { Shirt, Gift, Sofa, Star, TrendingUp, ArrowRight, ChevronRight } from 'lucide-react';
import { COOPERATIVES, weightedScore, type CoopId } from '../data/cooperatives';

// ── Type scale ────────────────────────────────────────────────────────────────
const FF = 'var(--eco-font)';

const T = {
  pageTitle:  { fontSize: 24, fontWeight: 600,  lineHeight: 1.2, letterSpacing: '-0.015em' },
  section:    { fontSize: 16, fontWeight: 600,  lineHeight: 1.3, letterSpacing: '-0.005em' },
  body:       { fontSize: 14, fontWeight: 400,  lineHeight: 1.5 },
  micro:      { fontSize: 12, fontWeight: 500,  lineHeight: 1.4 },
  badge:      { fontSize: 12, fontWeight: 500,  lineHeight: 1.2 },
};

// ── Card data ─────────────────────────────────────────────────────────────────
const CARDS = [
  {
    accent:    'var(--eco-accent)',
    iconBg:    'var(--eco-accent-soft)',
    Icon:      Shirt,
    title:     'Personel Üniformaları ve Mağaza Tekstili',
    badge:     'Kurumsal Operasyon Kalemi',
    badgeColor:'var(--eco-accent)',
    body:      'Mağaza Operasyonları & Çalışan Kıyafetleri: Türkiye genelindeki tüm saha personeli için yüksek hacimli kurumsal tekstil tedarik altyapısı.',
    volume:    'Potansiyel Hacim: Yüksek',
    phase:     'Aşama 2',
    phaseBg:   'var(--eco-accent-soft)',
    phaseColor:'var(--eco-accent)',
  },
  {
    accent:    'var(--eco-sage)',
    iconBg:    'var(--eco-accent-soft)',
    Icon:      Gift,
    title:     'Sürdürülebilir Hediye Paketleri ve Ambalaj',
    badge:     'Sıfır Atık Kalemi',
    badgeColor:'var(--eco-accent)',
    body:      'Özel Gün Ambalajları & Kumaş Hediye Keseleri: Plastik ve karton ambalaj tüketimi yerine, kooperatiflerde üretilen döngüsel paketleme alternatifleri.',
    volume:    'Potansiyel Hacim: Sezonluk / Yüksek',
    phase:     'Aşama 2',
    phaseBg:   'var(--eco-accent-soft)',
    phaseColor:'var(--eco-accent)',
  },
  {
    accent:    'var(--eco-sand)',
    iconBg:    'var(--eco-sand-soft)',
    Icon:      Sofa,
    title:     'Ev Tekstili ve Dekorasyon Ürünleri',
    badge:     'Ticari Ürün Kalemi',
    badgeColor:'var(--eco-amber)',
    body:      'Boyner Evde / Casa Boyner Koleksiyonları: Doğrudan mağaza raflarında satışa sunulabilecek el emeği dokuma kırlent, keten masa örtüsü ve runner serileri.',
    volume:    'Potansiyel Hacim: Sürekli',
    phase:     'Aşama 3',
    phaseBg:   'var(--eco-sand-soft)',
    phaseColor:'var(--eco-amber)',
  },
  {
    accent:    'var(--eco-muted)',
    iconBg:    'var(--eco-track)',
    Icon:      Star,
    title:     'Pazarlama ve Etkinlik Ürünleri',
    badge:     'Promosyon Kalemi',
    badgeColor:'var(--eco-muted)',
    body:      'Kurumsal Lansman, Aktivasyon & Merchandising Ekipmanları: Boyner ve Hopi özel etkinlikleri için geri dönüştürülmüş malzemelerden üretilen marka aksesuarları.',
    volume:    'Potansiyel Hacim: Esnek',
    phase:     'Aşama 3',
    phaseBg:   'var(--eco-track)',
    phaseColor:'var(--eco-muted)',
  },
] as const;

// ── Summary strip data ────────────────────────────────────────────────────────
const STATS = [
  { value: '4',        label: 'Entegrasyon Kategorisi',  color: 'var(--eco-accent)' },
  { value: String(COOPERATIVES.length), label: 'Üretici Kooperatif', color: 'var(--eco-sage)' },
  { value: 'Aşama 2+', label: 'Yol Haritası Kapsamı',   color: 'var(--eco-sand)' },
  { value: '↑ Yüksek', label: 'Toplam Potansiyel Hacim', color: 'var(--eco-muted)' },
] as const;

// ── Main component ────────────────────────────────────────────────────────────
export function ProducerNetwork({ isMobile = false, onOpenScoring, onBackToPilot }: {
  isMobile?: boolean;
  onOpenScoring: (id: CoopId) => void;
  onBackToPilot: () => void;
}) {
  const pad = isMobile ? '20px 16px' : '32px 40px';
  return (
    <div
      style={{
        flex: 1, overflowY: 'auto', background: 'var(--eco-bg)',
        fontFamily: FF, color: 'var(--eco-ink)',
      }}
    >
      <div style={{ padding: pad, display: 'flex', flexDirection: 'column', gap: isMobile ? 16 : 28, minHeight: '100%' }}>

        {/* ── Page Header ── */}
        <header style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16 }}>
          <div>
            {/* Page title: 32px Bold */}
            <h1 style={{ ...T.pageTitle, fontFamily: FF, color: 'var(--eco-ink)', margin: 0 }}>
              Üretici Ağı Genişleme Planı
            </h1>
            {/* Subtitle: 14px Regular, 60% opacity */}
            <p style={{ ...T.body, fontFamily: FF, color: 'var(--eco-muted)', marginTop: 6, marginBottom: 0, maxWidth: 560 }}>
              Tote Bag Pilot Senaryosu Sonrası Entegre Edilebilir Kurumsal Satın Alma Kategorileri
            </p>
          </div>

          {/* CTA chip — hidden on mobile to save header space */}
          {!isMobile && <button type="button" onClick={onBackToPilot} className="eco-btn-secondary" style={{
            display: 'flex', alignItems: 'center', gap: 8,
            borderRadius: 8, padding: '9px 14px', cursor: 'pointer',
            flexShrink: 0, fontFamily: FF, fontSize: 13, fontWeight: 600,
          }}>
            <TrendingUp size={15} />
            Pilot Senaryoya Dön
            <ArrowRight size={14} />
          </button>}
        </header>

        {/* ── Summary stat strip — 4-col desktop / 2-col mobile ── */}
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr 1fr' : 'repeat(4, 1fr)', gap: 12 }}>
          {STATS.map(({ value, label }) => (
            <div key={label} style={{
              background: 'white', borderRadius: 12,
              padding: '14px 18px',
              boxShadow: 'var(--eco-shadow-sm)', border: '1px solid var(--eco-line)',
              display: 'flex', flexDirection: 'column', gap: 6,
            }}>
              <span className="eco-num" style={{ fontSize: 24, fontWeight: 600, letterSpacing: '-0.02em', fontFamily: FF, color: 'var(--eco-ink)', lineHeight: 1 }}>
                {value}
              </span>
              <span style={{ ...T.micro, fontFamily: FF, color: 'var(--eco-muted)' }}>
                {label}
              </span>
            </div>
          ))}
        </div>

        {/* ── Aktif kooperatif ağı ── */}
        <section style={{ background: 'white', borderRadius: 12, boxShadow: 'var(--eco-shadow-sm)', border: '1px solid var(--eco-line)', overflow: 'hidden' }}>
          <div style={{ padding: '18px 20px 14px' }}>
            <h2 style={{ ...T.section, fontFamily: FF, margin: 0 }}>Aktif Kooperatif Ağı</h2>
            <p style={{ ...T.micro, fontFamily: FF, color: 'var(--eco-muted)', margin: '4px 0 0' }}>Satıra tıklayarak tedarikçi karnesini açın</p>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: FF }}>
              <thead>
                <tr style={{ background: 'var(--eco-bg)' }}>
                  {['Kooperatif', 'İl', 'Üretim Alanı', 'Skor', ''].map((h, i) => (
                    <th key={i} style={{ textAlign: h === 'Skor' ? 'right' : 'left', padding: '10px 20px', fontSize: 12, fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase', color: 'var(--eco-muted)', whiteSpace: 'nowrap', borderTop: '1px solid var(--eco-line)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COOPERATIVES.map(c => (
                  <tr key={c.id} className="eco-row" tabIndex={0} aria-label={`${c.name} tedarikçi karnesini aç`}
                    onClick={() => onOpenScoring(c.id)}
                    onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpenScoring(c.id); } }}
                    style={{ cursor: 'pointer', borderTop: '1px solid var(--eco-line)' }}>
                    <td style={{ padding: '14px 20px', fontSize: 14, fontWeight: 600, whiteSpace: 'nowrap' }}>
                      <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', background: c.color, marginRight: 8 }} />
                      {c.name}
                    </td>
                    <td style={{ padding: '14px 20px', fontSize: 14, color: 'var(--eco-ink-2)' }}>{c.district ? `${c.district}, ${c.city}` : c.city}</td>
                    <td style={{ padding: '14px 20px', fontSize: 14, color: 'var(--eco-ink-2)', whiteSpace: 'nowrap' }}>{c.field}</td>
                    <td style={{ padding: '14px 20px', fontSize: 14, fontWeight: 600, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{weightedScore(c).toFixed(1)}</td>
                    <td style={{ padding: '14px 16px 14px 0', width: 24 }}><ChevronRight size={16} color="var(--eco-muted)" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <h2 style={{ ...T.section, fontFamily: FF, margin: 0 }}>Genişleme Kategorileri</h2>

        {/* ── 2×2 desktop / 1×4 mobile card grid ── */}
        <section style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: isMobile ? 14 : 20, flex: 1 }}>
          {CARDS.map(({ accent, iconBg, Icon, title, badge, badgeColor, body, volume, phase, phaseBg, phaseColor }) => (
            <CategoryCard
              key={title}
              accent={accent}
              iconBg={iconBg}
              Icon={Icon}
              title={title}
              badge={badge}
              badgeColor={badgeColor}
              body={body}
              volume={volume}
              phase={phase}
              phaseBg={phaseBg}
              phaseColor={phaseColor}
            />
          ))}
        </section>

      </div>
    </div>
  );
}

// ── Category Card ─────────────────────────────────────────────────────────────
interface CardProps {
  accent:     string;
  iconBg:     string;
  Icon:       React.ComponentType<{ size?: number; color?: string }>;
  title:      string;
  badge:      string;
  badgeColor: string;
  body:       string;
  volume:     string;
  phase:      string;
  phaseBg:    string;
  phaseColor: string;
}

function CategoryCard({ accent, iconBg, Icon, title, badge, badgeColor, body, volume, phase, phaseBg, phaseColor }: CardProps) {
  return (
    <div
      style={{
        background: 'white',
        borderRadius: 12,
        boxShadow: 'var(--eco-shadow-sm)', border: '1px solid var(--eco-line)',
        padding: '22px 24px 18px',
        display: 'flex', flexDirection: 'column', gap: 16,
      }}
    >
      {/* ── Card header: icon + title + badge ── */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
        {/* Icon box */}
        <div style={{
          width: 40, height: 40, borderRadius: 8, flexShrink: 0,
          background: iconBg,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Icon size={20} color={accent} />
        </div>

        {/* Title + badge */}
        <div style={{ minWidth: 0 }}>
          {/* Card title: 20px Bold */}
          <h3 style={{ ...T.section, fontFamily: FF, color: 'var(--eco-ink)', margin: 0, lineHeight: 1.25 }}>
            {title}
          </h3>
          {/* Micro badge: 11px Bold */}
          <span style={{
            display: 'inline-block',
            marginTop: 6,
            ...T.badge, fontFamily: FF, color: badgeColor,
            background: `color-mix(in srgb, ${badgeColor} 10%, white)`,
            borderRadius: 6, padding: '3px 8px',
          }}>
            {badge}
          </span>
        </div>
      </div>

      {/* ── Divider ── */}
      <div style={{ height: 1, background: 'var(--eco-line)' }} />

      {/* ── Body text: 14px Regular ── */}
      <p style={{ ...T.body, fontFamily: FF, color: 'var(--eco-muted)', margin: 0, flexGrow: 1 }}>
        {body}
      </p>

      {/* ── Footer ── */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        paddingTop: 12, borderTop: '1px solid var(--eco-line)', gap: 8,
      }}>
        {/* Volume label: 12px SemiBold, muted */}
        <span style={{ ...T.micro, fontFamily: FF, color: 'var(--eco-muted)' }}>
          {volume}
        </span>

        {/* Phase pill */}
        <span style={{
          ...T.badge, fontFamily: FF,
          color: phaseColor,
          background: phaseBg,
          borderRadius: 6,
          padding: '4px 10px',
          border: `1px solid color-mix(in srgb, ${phaseColor} 20%, white)`,
          whiteSpace: 'nowrap',
        }}>
          {phase}
        </span>
      </div>
    </div>
  );
}
