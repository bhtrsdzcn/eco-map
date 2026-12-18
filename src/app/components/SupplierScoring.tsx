import { useState } from 'react';
import { CheckCircle2, Clock, Table2, BarChart3 } from 'lucide-react';
import {
  COOPERATIVES, COOP_BY_ID, CRITERIA, deliveredUnits, fmt, weightedScore,
  type CoopId, type CriterionId,
} from '../data/cooperatives';

const FF = 'var(--eco-font)';
const INK = 'var(--eco-ink)', MUTED = 'var(--eco-muted)', TRACK = 'var(--eco-track)';

const card: React.CSSProperties = {
  background: 'white', borderRadius: 12,
  boxShadow: 'var(--eco-shadow-sm)', border: '1px solid var(--eco-line)',
};

interface Props {
  isMobile?: boolean;
  focus: CoopId | null;
  onFocus: (id: CoopId) => void;
}

export function SupplierScoring({ isMobile = false, focus, onFocus }: Props) {
  const ranked = [...COOPERATIVES].sort((a, b) => weightedScore(b) - weightedScore(a));
  const selected = COOP_BY_ID[focus ?? ranked[0].id];
  const [hoverCrit, setHoverCrit] = useState<CriterionId | null>(null);
  const [tableView, setTableView] = useState(false);

  return (
    <div style={{ flex: 1, overflowY: 'auto', background: 'var(--eco-bg)', fontFamily: FF, color: INK }}>
      <div style={{ padding: isMobile ? '20px 16px' : '32px 40px', maxWidth: 1280, display: 'flex', flexDirection: 'column', gap: isMobile ? 14 : 20 }}>

        {/* ── Başlık ── */}
        <header>
          <p style={{ margin: 0, fontSize: 12, fontWeight: 600, letterSpacing: '0.08em', color: 'var(--eco-accent)' }}>
            PİLOT SONRASI OPTİMİZASYON
          </p>
          <h1 style={{ margin: '6px 0 0', fontSize: isMobile ? 22 : 24, fontWeight: 600, letterSpacing: '-0.015em', lineHeight: 1.2 }}>
            Ölçekleme ve Tedarikçi Skorlama
          </h1>
          <p style={{ margin: '8px 0 0', fontSize: 14, lineHeight: 1.5, color: MUTED, maxWidth: 680 }}>
            Sipariş verilmiş {COOPERATIVES.length} kooperatif, teslim edilen siparişlerin performansına göre puanlanır.
            Toplam skor, aşağıdaki ağırlıklarla hesaplanır ve yeni siparişlerin dağıtımında kullanılır.
          </p>
        </header>

        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1.35fr', gap: isMobile ? 14 : 20, alignItems: 'start' }}>

          {/* ── Kriter ağırlıkları ── */}
          <section style={{ ...card, padding: '18px 20px' }}>
            <h2 style={{ margin: 0, fontSize: 15, fontWeight: 600 }}>Kriter Ağırlıkları</h2>
            <p style={{ margin: '4px 0 16px', fontSize: 12, fontWeight: 500, color: MUTED }}>Toplam skora katkı payı</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {CRITERIA.map(k => (
                <div key={k.id}
                  onMouseEnter={() => setHoverCrit(k.id)} onMouseLeave={() => setHoverCrit(null)}
                  style={{ opacity: hoverCrit && hoverCrit !== k.id ? 0.45 : 1, transition: 'opacity 0.15s' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 6 }}>
                    <span style={{ fontSize: 13 }}>
                      <span style={{ fontWeight: 600 }}>{k.label}</span> <span style={{ color: MUTED }}>· {k.desc}</span>
                    </span>
                    <span style={{ fontSize: 14, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>%{k.weight}</span>
                  </div>
                  <div style={{ height: 8, borderRadius: 2, background: TRACK, overflow: 'hidden' }}>
                    {/* En yüksek ağırlık (%35) çubuğun ~%70'i — görseldeki orana sadık */}
                    <div style={{ width: `${k.weight * 2}%`, height: '100%', borderRadius: 2, background: k.color }} />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* ── Sıralama: ağırlıklı katkılar (yığılmış çubuk) ── */}
          <section style={{ ...card, padding: '18px 20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
              <div>
                <h2 style={{ margin: 0, fontSize: 15, fontWeight: 600 }}>Kooperatif Sıralaması</h2>
                <p style={{ margin: '4px 0 0', fontSize: 12, fontWeight: 500, color: MUTED }}>
                  Ağırlıklı toplam skor (0–100) · detay için satıra tıklayın
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTableView(v => !v)}
                aria-pressed={tableView}
                className="eco-btn-secondary"
                style={{
                  display: 'flex', alignItems: 'center', gap: 5, flexShrink: 0,
                  fontFamily: FF, fontSize: 12, fontWeight: 600,
                  borderRadius: 6,
                  padding: '6px 10px', cursor: 'pointer',
                }}
              >
                {tableView ? <BarChart3 size={13} /> : <Table2 size={13} />}
                {tableView ? 'Grafik' : 'Tablo'}
              </button>
            </div>

            {/* Lejant */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 14px', margin: '12px 0 14px' }}>
              {CRITERIA.map(k => (
                <span key={k.id}
                  onMouseEnter={() => setHoverCrit(k.id)} onMouseLeave={() => setHoverCrit(null)}
                  style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 500, color: 'var(--eco-ink-2)', cursor: 'default' }}>
                  <span style={{ width: 10, height: 10, borderRadius: 2, background: k.color }} />
                  {k.label} (%{k.weight})
                </span>
              ))}
            </div>

            {tableView ? (
              <ScoreTable onFocus={onFocus} selectedId={selected.id} />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {ranked.map((c, i) => {
                  const total = weightedScore(c);
                  const on = c.id === selected.id;
                  return (
                    <button
                      key={c.id}
                      onClick={() => onFocus(c.id)}
                      type="button"
                      aria-pressed={on}
                      className={on ? undefined : 'eco-row'}
                      style={{
                        textAlign: 'left', fontFamily: FF, cursor: 'pointer',
                        padding: '10px 12px', borderRadius: 8,
                        border: `1px solid ${on ? INK : 'transparent'}`,
                        background: on ? 'var(--eco-bg)' : 'transparent',
                        transition: 'background 0.15s, border-color 0.15s',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 7 }}>
                        <span style={{ fontSize: 14, fontWeight: 600, color: INK }}>
                          <span style={{ color: MUTED, marginRight: 6 }}>{i + 1}.</span>{c.name}
                          <span style={{ fontWeight: 400, color: MUTED, fontSize: 12 }}> · {c.city}</span>
                        </span>
                        <span style={{ fontSize: 18, fontWeight: 600, letterSpacing: '-0.01em', color: INK, fontVariantNumeric: 'tabular-nums' }}>
                          {total.toFixed(1)}
                        </span>
                      </div>
                      <StackedScore coopId={c.id} hoverCrit={hoverCrit} onHover={setHoverCrit} />
                    </button>
                  );
                })}
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontWeight: 500, color: MUTED, padding: '0 12px', fontVariantNumeric: 'tabular-nums' }}>
                  <span>0</span><span>50</span><span>100</span>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* ── Seçili kooperatif: kriter bazlı skor (referans görsel stili) ── */}
        <section key={selected.id} style={{ ...card, padding: isMobile ? '18px 16px' : '22px 26px', borderTop: `3px solid ${selected.color}`, animation: 'popIn 0.2s ease-out both' }}>
          <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', justifyContent: 'space-between', gap: 12, marginBottom: 18 }}>
            <div>
              <p style={{ margin: 0, fontSize: 12, fontWeight: 600, letterSpacing: '0.08em', color: 'var(--eco-accent)' }}>
                TEDARİKÇİ KARNESİ
              </p>
              <h2 style={{ margin: '4px 0 0', fontSize: 20, fontWeight: 600, letterSpacing: '-0.01em' }}>{selected.name}</h2>
              <p style={{ margin: '4px 0 0', fontSize: 13, color: MUTED, fontVariantNumeric: 'tabular-nums' }}>
                {selected.city} · {selected.field} · {selected.members} kadın üye · {fmt(deliveredUnits(selected))} adet teslim edildi
              </p>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {COOPERATIVES.map(c => (
                <button key={c.id} type="button" onClick={() => onFocus(c.id)} aria-pressed={c.id === selected.id} className="eco-chip" style={{
                  fontFamily: FF, fontSize: 12, fontWeight: c.id === selected.id ? 600 : 500, cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: 6,
                  padding: '5px 10px', borderRadius: 6, height: 30,
                  border: `1px solid ${c.id === selected.id ? INK : 'var(--eco-line-strong)'}`,
                  background: c.id === selected.id ? 'var(--eco-bg)' : 'white', color: INK,
                }}><span style={{ width: 8, height: 8, borderRadius: '50%', background: c.color }} />{c.shortName}</button>
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1.6fr 1fr', gap: isMobile ? 18 : 32 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {CRITERIA.map(k => {
                const s = selected.scores[k.id];
                const contrib = (s * k.weight) / 100;
                return (
                  <div key={k.id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 6 }}>
                      <span style={{ fontSize: 14 }}>
                        <span style={{ fontWeight: 600 }}>{k.label}</span> <span style={{ color: MUTED }}>· {kpiText(selected.id, k.id)}</span>
                      </span>
                      <span style={{ fontSize: 14, whiteSpace: 'nowrap' }}>
                        <span style={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{s}</span>
                        <span style={{ color: MUTED, fontSize: 12, fontVariantNumeric: 'tabular-nums' }}> /100 · +{contrib.toFixed(1)} puan</span>
                      </span>
                    </div>
                    <div style={{ height: 8, borderRadius: 2, background: TRACK, overflow: 'hidden' }}>
                      <div style={{ width: `${s}%`, height: '100%', borderRadius: 2, background: k.color, transition: 'width 0.5s ease' }} />
                    </div>
                  </div>
                );
              })}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 14, borderTop: '1px solid var(--eco-line)' }}>
                <span style={{ fontSize: 14, fontWeight: 600 }}>Ağırlıklı toplam skor</span>
                <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums' }}>
                  {weightedScore(selected).toFixed(1)}<span style={{ fontSize: 14, color: MUTED, fontWeight: 500, letterSpacing: 0 }}> /100</span>
                </span>
              </div>
            </div>

            {/* Sipariş geçmişi */}
            <div>
              <h3 style={{ margin: '0 0 10px', fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: MUTED }}>
                Sipariş Geçmişi
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {selected.orders.length === 0 && (
                  <p style={{ margin: 0, fontSize: 12.5, color: MUTED }}>
                    Henüz sipariş verilmedi. {selected.note}
                  </p>
                )}
                {selected.orders.map(o => (
                  <div key={o.code + o.delivered} style={{ background: 'var(--eco-bg)', border: '1px solid var(--eco-line)', borderRadius: 8, padding: '10px 12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                      <span style={{ fontSize: 13, fontWeight: 600 }}>{o.product}</span>
                      <span style={{ fontSize: 13, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{fmt(o.qty)} adet</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginTop: 4, fontSize: 12, color: MUTED, fontWeight: 500, fontVariantNumeric: 'tabular-nums' }}>
                      <span>{o.code} · {o.delivered}</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: o.onTime ? 'var(--eco-accent)' : 'var(--eco-warm)', fontWeight: 600 }}>
                        {o.onTime ? <CheckCircle2 size={12} /> : <Clock size={12} />}
                        {o.onTime ? 'Zamanında' : 'Gecikmeli'} · red %{o.defectRate.toLocaleString('tr-TR')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <p style={{ margin: 0, fontSize: 12, color: MUTED }}>
          Skorlar ve sipariş kayıtları temsili örnek verilerdir; pilot sonrası gerçek teslimat verileriyle güncellenmelidir.
        </p>
      </div>
    </div>
  );
}

/** Kriterin altındaki ölçülebilir göstergenin kısa metni */
function kpiText(id: CoopId, crit: CriterionId) {
  const c = COOP_BY_ID[id];
  if (c.candidate && crit !== 'speed') return 'Ön değerlendirme · sipariş yok';
  switch (crit) {
    case 'quality':  return `Red oranı %${c.kpis.defectRate.toLocaleString('tr-TR')}`;
    case 'speed':    return `${fmt(c.dailyOutput)} adet/gün`;
    case 'delivery': return `Teslimatların %${c.kpis.onTimeRate}'i zamanında`;
    case 'capacity': return `Taahhüdün %${c.kpis.commitmentRate}'i karşılandı`;
  }
}

function StackedScore({ coopId, hoverCrit, onHover }: {
  coopId: CoopId; hoverCrit: CriterionId | null; onHover: (k: CriterionId | null) => void;
}) {
  const c = COOP_BY_ID[coopId];
  const [tip, setTip] = useState<CriterionId | null>(null);
  return (
    <div style={{ position: 'relative' }}>
      <div style={{ display: 'flex', gap: 2, height: 12, borderRadius: 3, background: TRACK, overflow: 'hidden' }}>
        {CRITERIA.map((k, i) => {
          const v = (c.scores[k.id] * k.weight) / 100;
          const dim = hoverCrit && hoverCrit !== k.id;
          return (
            <div key={k.id}
              onMouseEnter={() => { setTip(k.id); onHover(k.id); }}
              onMouseLeave={() => { setTip(null); onHover(null); }}
              style={{
                width: `${v}%`, height: '100%', background: k.color,
                opacity: dim ? 0.3 : 1, transition: 'opacity 0.15s',
                borderRadius: i === 0 ? '3px 0 0 3px' : i === CRITERIA.length - 1 ? '0 3px 3px 0' : 0,
              }} />
          );
        })}
      </div>
      {tip && (() => {
        const k = CRITERIA.find(x => x.id === tip)!;
        return (
          <div style={{
            position: 'absolute', bottom: 'calc(100% + 6px)', left: '50%', transform: 'translateX(-50%)',
            background: INK, color: 'white', borderRadius: 6, padding: '6px 10px', whiteSpace: 'nowrap',
            fontSize: 12, fontWeight: 500, fontVariantNumeric: 'tabular-nums', zIndex: 5, pointerEvents: 'none',
          }}>
            {k.label}: {c.scores[k.id]}/100 × %{k.weight} = +{((c.scores[k.id] * k.weight) / 100).toFixed(1)} puan
          </div>
        );
      })()}
    </div>
  );
}

const SHORT: Record<CriterionId, string> = { quality: 'Kalite', speed: 'Hız', delivery: 'Teslimat', capacity: 'Kapasite' };

function ScoreTable({ onFocus, selectedId }: { onFocus: (id: CoopId) => void; selectedId: CoopId }) {
  const th: React.CSSProperties = { textAlign: 'right', padding: '8px', fontSize: 11, fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase', color: 'var(--eco-muted)', whiteSpace: 'nowrap' };
  const td: React.CSSProperties = { textAlign: 'right', padding: '10px 8px', fontSize: 13, fontVariantNumeric: 'tabular-nums' };
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: FF }}>
        <thead>
          <tr style={{ background: 'var(--eco-bg)', borderBottom: '1px solid var(--eco-line)' }}>
            <th style={{ ...th, textAlign: 'left' }}>Kooperatif</th>
            {CRITERIA.map(k => <th key={k.id} style={th}>{SHORT[k.id]} (%{k.weight})</th>)}
            <th style={th}>Toplam</th>
          </tr>
        </thead>
        <tbody>
          {[...COOPERATIVES].sort((a, b) => weightedScore(b) - weightedScore(a)).map(c => (
            <tr key={c.id} onClick={() => onFocus(c.id)} tabIndex={0} className="eco-row"
              aria-selected={c.id === selectedId}
              onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onFocus(c.id); } }}
              style={{
              cursor: 'pointer', borderBottom: '1px solid var(--eco-line)',
              background: c.id === selectedId ? 'var(--eco-bg)' : 'transparent',
            }}>
              <td style={{ ...td, textAlign: 'left', fontWeight: 600 }}>{c.shortName}</td>
              {CRITERIA.map(k => <td key={k.id} style={td}>{c.scores[k.id]}</td>)}
              <td style={{ ...td, fontWeight: 600 }}>{weightedScore(c).toFixed(1)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
