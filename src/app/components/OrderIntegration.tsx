import { useState, useEffect } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { ACTIVE_ORDER, COOPERATIVES, NETWORK_CAPACITY, allocate, periodCapacity } from '../data/cooperatives';

interface OrderIntegrationProps {
  totalVolume: number;
  onVolumeChange: (volume: number) => void;
  isMobile?: boolean;
}

export function OrderIntegration({ totalVolume, onVolumeChange, isMobile = false }: OrderIntegrationProps) {
  const [approved, setApproved] = useState(false);
  const { byCoop, overflow } = allocate(totalVolume);
  const formatNumber = (num: number) => num.toLocaleString('tr-TR');

  // Hacim değişince onay sıfırlanır
  useEffect(() => setApproved(false), [totalVolume]);

  // Risk: ağ kapasitesine yaklaştıkça artar, aşımda en yüksek seviyeye çıkar
  const util = totalVolume / NETWORK_CAPACITY;
  const riskScore = overflow > 0
    ? Math.min(100, 70 + Math.round((overflow / NETWORK_CAPACITY) * 100))
    : util > 0.85 ? Math.round((util - 0.85) * 400) : 0;
  const riskStatus = overflow > 0
    ? `Kapasite aşımı: ${formatNumber(overflow)} adet karşılanamıyor. Teslim süresi uzatılmalı veya yeni kooperatif eklenmeli.`
    : riskScore > 0
      ? 'Ağ kapasitesinin %85\'inden fazlası kullanılıyor — gecikme riski var.'
      : 'Güvenli sipariş limiti — tedarik riski yok.';

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value) || 0;
    onVolumeChange(Math.max(0, Math.min(ACTIVE_ORDER.maxVolume * 2, value)));
  };

  const getNodeStatus = (allocated: number, limit: number) => {
    const percentage = Math.round((allocated / limit) * 100);

    if (percentage <= 80) {
      return {
        label: 'Dengeli',
        barColor: 'var(--eco-accent)',
        badgeClass: 'bg-[var(--eco-accent-soft)] text-[var(--eco-accent)]',
      };
    } else if (percentage <= 100) {
      return {
        label: 'Kritik Sınır',
        barColor: 'var(--eco-sand)',
        badgeClass: 'bg-[var(--eco-sand-soft)] text-[var(--eco-amber)]',
      };
    } else {
      return {
        label: 'Kapasite Aşımı',
        barColor: 'var(--eco-warm)',
        badgeClass: 'bg-[var(--eco-warm-soft)] text-[var(--eco-warm)]',
      };
    }
  };


  return (
    <div className="flex-1 overflow-y-auto bg-[var(--eco-bg)] flex flex-col"
      style={{ padding: isMobile ? '20px 16px' : '32px 40px', gap: isMobile ? 16 : 24 }}>
      {/* Header — 20px Bold (section header) */}
      <header>
        <h1 style={{ fontFamily: 'var(--eco-font)', fontSize: 24, fontWeight: 600, letterSpacing: '-0.015em', color: 'var(--eco-ink)', margin: 0, lineHeight: 1.2 }}>
          Akıllı Sipariş Dağıtımı
        </h1>
        {/* Body: 14px Regular */}
        <p style={{ fontFamily: 'var(--eco-font)', fontSize: 14, fontWeight: 400, color: 'var(--eco-muted)', marginTop: 6, marginBottom: 0, lineHeight: 1.4 }}>
          Kapasite Duyarlı Algoritmik Sipariş Dağıtımı ve Risk Analiz Paneli
        </p>
      </header>

      {/* Top Grid: Order Input + Risk Score — stacks on mobile */}
      <section style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '2fr 1fr', gap: isMobile ? 12 : 24 }}>
        {/* Order Volume Input */}
        <div className="bg-white p-6 rounded-[12px] shadow-[0_1px_2px_rgba(17,17,17,0.04)] border border-[var(--eco-line)] flex flex-col justify-between">
          <div className="flex justify-between items-center mb-4 flex-wrap" style={{ gap: 8 }}>
            {/* Card title: 14px Bold */}
            <span style={{ fontFamily: 'var(--eco-font)', fontSize: 15, fontWeight: 600, color: 'var(--eco-ink)' }}>Toplam Sipariş Hacmi</span>
            {/* Micro: 12px SemiBold */}
            <span style={{ fontFamily: 'var(--eco-font)', fontSize: 12, fontWeight: 500, color: 'var(--eco-muted)', fontVariantNumeric: 'tabular-nums' }}>Ağ kapasitesi ({ACTIVE_ORDER.windowMonths * 4} hafta): {formatNumber(NETWORK_CAPACITY)} Adet</span>
          </div>
          <div className="flex gap-4 items-center">
            {/* Stat input: 44px ExtraBold */}
            <input
              type="number"
              value={totalVolume}
              onChange={handleInputChange}
              min={ACTIVE_ORDER.minVolume}
              step={500}
              aria-label="Toplam sipariş hacmi"
              style={{ fontFamily: 'var(--eco-font)', fontSize: 34, fontWeight: 600, letterSpacing: '-0.02em', color: 'var(--eco-ink)', fontVariantNumeric: 'tabular-nums', padding: '10px 14px', minWidth: 0 }}
              className="w-1/2 bg-[var(--eco-bg)] rounded-[8px] border border-[var(--eco-line-strong)] hover:border-[var(--eco-ink)] focus:outline-none focus:border-[var(--eco-accent)] focus:ring-2 focus:ring-[var(--eco-accent)]/20 transition-colors"
            />
            {/* Body: 14px Regular */}
            <span style={{ fontFamily: 'var(--eco-font)', fontSize: 14, fontWeight: 400, color: 'var(--eco-muted)' }}>{ACTIVE_ORDER.product} (Adet)</span>
          </div>
        </div>

        {/* Risk Score Card */}
        <div
          className="bg-white p-6 rounded-[12px] shadow-[0_1px_2px_rgba(17,17,17,0.04)] border border-[var(--eco-line)] flex flex-col justify-between transition-colors duration-300"
          style={{ backgroundColor: riskScore > 0 ? 'var(--eco-warm-soft)' : 'var(--eco-surface)', gap: 12 }}
        >
          {/* Card title: 14px Bold uppercase */}
          <span style={{ fontFamily: 'var(--eco-font)', fontSize: 12, fontWeight: 600,
            color: 'var(--eco-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Risk Skoru
          </span>
          {/* Stat: 44px ExtraBold */}
          <div className="flex items-baseline gap-2">
            <span style={{
              fontFamily: 'var(--eco-font)', fontSize: 36, fontWeight: 600, lineHeight: 1, letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums',
              color: riskScore === 0 ? 'var(--eco-accent)' : 'var(--eco-warm)',
            }}>
              {riskScore}
            </span>
            {/* Micro: 12px SemiBold */}
            <span style={{ fontFamily: 'var(--eco-font)', fontSize: 13, fontWeight: 500, color: 'var(--eco-muted)' }}>/ 100</span>
          </div>
          {/* Body: 14px Regular */}
          <p style={{ fontFamily: 'var(--eco-font)', fontSize: 13, fontWeight: 500, lineHeight: 1.45, margin: 0,
            color: riskScore === 0 ? 'var(--eco-accent)' : 'var(--eco-warm)' }}>
            {riskStatus}
          </p>
        </div>
      </section>

      {/* Cooperative Load Distribution */}
      <section className="flex flex-col gap-4">
        {/* Section header: 20px Bold */}
        <h2 style={{ fontFamily: 'var(--eco-font)', fontSize: 16, fontWeight: 600, color: 'var(--eco-ink)', margin: 0, lineHeight: 1.3 }}>
          Kooperatif Yük Dağılımı
        </h2>

        <div className="space-y-3">
          {COOPERATIVES.map(c => (
            <CooperativeNode
              key={c.id}
              name={c.name}
              city={c.city}
              color={c.color}
              maxCapacity={periodCapacity(c)}
              allocated={byCoop[c.id]}
              status={getNodeStatus(byCoop[c.id], periodCapacity(c))}
              isMobile={isMobile}
            />
          ))}
        </div>
      </section>

      {/* Approve Button */}
      <button
        disabled={overflow > 0 || approved}
        onClick={() => setApproved(true)}
        title={overflow > 0 ? 'Kapasite aşımı varken sipariş onaylanamaz' : undefined}
        style={{ padding: '15px 20px', borderRadius: 8, fontSize: 15, fontWeight: 600, ...(approved ? { background: 'var(--eco-accent)', borderColor: 'var(--eco-accent)' } : {}) }}
        className={`eco-btn-primary w-full flex items-center justify-center gap-2 ${
          overflow > 0 && !approved ? 'opacity-40' : ''
        }`}
      >
        {approved && <CheckCircle2 className="w-5 h-5" />}
        {approved
          ? `Onaylandı — ${COOPERATIVES.filter(c => byCoop[c.id] > 0).length} kooperatife üretim emri gönderildi (demo)`
          : 'Siparişi Onayla ve Üretim Ağını Tetikle'}
      </button>
    </div>
  );
}

interface CooperativeNodeProps {
  name: string;
  city: string;
  color: string;
  isMobile: boolean;
  maxCapacity: number;
  allocated: number;
  status: {
    label: string;
    barColor: string;
    badgeClass: string;
  };
}

function CooperativeNode({ name, city, color, isMobile, maxCapacity, allocated, status }: CooperativeNodeProps) {
  const formatNumber = (num: number) => num.toLocaleString('tr-TR');
  const percentage = Math.min(100, Math.round((allocated / maxCapacity) * 100));

  return (
    <div className="bg-white rounded-[12px] border border-[var(--eco-line)]"
      style={{ padding: isMobile ? '16px 18px' : '18px 24px', display: 'flex', flexDirection: isMobile ? 'column' : 'row', alignItems: isMobile ? 'stretch' : 'center', justifyContent: 'space-between', gap: isMobile ? 12 : 24, borderLeft: `3px solid ${color}` }}>
      {/* Node Info — card title: 14px Bold */}
      <div style={{ width: isMobile ? 'auto' : '25%' }}>
        <h3 style={{ fontFamily: 'var(--eco-font)', fontSize: 14, fontWeight: 600, color: 'var(--eco-ink)', margin: 0, lineHeight: 1.4 }}>{name}</h3>
        <p style={{ fontFamily: 'var(--eco-font)', fontSize: 12, fontWeight: 500, color: 'var(--eco-muted)', margin: '2px 0 0', fontVariantNumeric: 'tabular-nums' }}>{city} · Kapasite: {formatNumber(maxCapacity)}</p>
      </div>

      {/* Progress Bar */}
      <div className="flex flex-col gap-2" style={{ width: isMobile ? 'auto' : '50%' }}>
        <div className="w-full bg-[var(--eco-track)] h-2 rounded-[2px] overflow-hidden">
          <div
            className="h-full rounded-[2px] transition-all duration-300"
            style={{ width: `${percentage}%`, backgroundColor: status.barColor }}
          ></div>
        </div>
        <div className="flex justify-between text-xs font-medium text-[var(--eco-muted)] tabular-nums">
          <span>Atanan: {formatNumber(allocated)} Adet</span>
          <span>{percentage}%</span>
        </div>
      </div>

      {/* Status Badge */}
      <div style={{ width: isMobile ? 'auto' : '25%', textAlign: isMobile ? 'left' : 'right' }}>
        <span className={`px-2.5 py-1 text-xs font-semibold rounded-[6px] whitespace-nowrap ${status.badgeClass}`}>
          {status.label}
        </span>
      </div>
    </div>
  );
}
