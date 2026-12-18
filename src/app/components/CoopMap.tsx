import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { geoMercator, geoPath } from 'd3-geo';
import {
  COOPERATIVES, HUB, TOTAL_DELIVERED, deliveredUnits, fmt, weightedScore,
  type CoopId, type Cooperative,
} from '../data/cooperatives';
import { TR_PROVINCES, normalizeProvince } from '../../assets/geo/turkeyProvinces';

// ── Tema (uygulamanın kurumsal değişkenleri, yoksa yedek değerler) ─────────
const C = {
  ink: 'var(--eco-ink, #111111)',
  muted: 'var(--eco-muted, #6E6E6E)',
  line: 'var(--eco-line, #E4E2DE)',
  land: 'var(--eco-land, #ECEAE5)',
  landActive: 'var(--eco-land-active, #D9E6DE)',
  sea: 'var(--eco-sea, #F4F6F7)',
  accent: 'var(--eco-accent, #1F6B4F)',
  warn: '#B4452F',
};

const COOP_PROVINCES = new Set(COOPERATIVES.map(c => normalizeProvince(c.city)));
const HUB_PROVINCE = normalizeProvince(HUB.city);

/** Haritanın odaklandığı bölge: kooperatifler + dağıtım merkezi (Marmara) */
const FOCUS = (() => {
  const pts = [...COOPERATIVES.map(c => [c.lon, c.lat]), [HUB.lon, HUB.lat]];
  const lons = pts.map(p => p[0]), lats = pts.map(p => p[1]);
  const padLon = 1.6, padLat = 0.75;
  const w = Math.min(...lons) - padLon, e = Math.max(...lons) + padLon;
  const s = Math.min(...lats) - padLat, n = Math.max(...lats) + padLat;
  return {
    type: 'Feature' as const, properties: {},
    geometry: { type: 'Polygon' as const, coordinates: [[[w, s], [w, n], [e, n], [e, s], [w, s]]] },
  };
})();

/** Kapsayıcının boyutunu izler; harita her zaman ebeveynini doldurur. */
function useBox(ref: React.RefObject<HTMLDivElement | null>) {
  const [box, setBox] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect;
      setBox(b => (b.w === width && b.h === height ? b : { w: width, h: height }));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return box;
}

/** Marmara odağını kutuya sığdıran Mercator projeksiyonu + il yolları */
function useTurkeyProjection(box: { w: number; h: number }, compact: boolean) {
  return useMemo(() => {
    if (!box.w || !box.h) return null;
    const padX = compact ? 10 : 36;
    const padTop = compact ? 14 : 40;      // üstte etiketler için pay
    const padBottom = compact ? 18 : 44;   // altta ipucu çipi için pay
    const projection = geoMercator().fitExtent(
      [[padX, padTop], [Math.max(padX + 1, box.w - padX), Math.max(padTop + 1, box.h - padBottom)]],
      FOCUS as any,
    );
    const path = geoPath(projection);
    const provinces = TR_PROVINCES.features.map(f => {
      const key = normalizeProvince(f.properties.name);
      return {
        key,
        name: f.properties.name,
        d: path(f) ?? '',
        kind: key === HUB_PROVINCE ? 'hub' as const : COOP_PROVINCES.has(key) ? 'coop' as const : 'base' as const,
      };
    });
    const project = (lat: number, lon: number) => {
      const p = projection([lon, lat]) ?? [0, 0];
      return { x: p[0], y: p[1] };
    };
    const outline = path(TR_PROVINCES) ?? '';
    return { provinces, outline, project };
  }, [box.w, box.h, compact]);
}

interface CoopMapProps {
  /** Artık kullanılmıyor: harita her zaman teslim edilmiş siparişleri gösterir */
  totalVolume?: number;
  selected: CoopId | null;
  onSelect: (id: CoopId | null) => void;
  onOpenScoring?: (id: CoopId) => void;
  compact?: boolean;
}

export function CoopMap({ selected, onSelect, onOpenScoring, compact = false }: CoopMapProps) {
  const ref = useRef<HTMLDivElement>(null);
  const box = useBox(ref);
  const geo = useTurkeyProjection(box, compact);
  const [hovered, setHovered] = useState<CoopId | null>(null);
  const [tip, setTip] = useState<{ name: string; x: number; y: number } | null>(null);

  // ESC ile kapat
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onSelect(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onSelect]);

  const dot = compact ? 14 : 18;
  const R = compact ? 12 : 14;
  const ready = !!geo;
  const hub = geo ? geo.project(HUB.lat, HUB.lon) : { x: 0, y: 0 };
  const points = geo ? COOPERATIVES.map(c => {
    const p = geo.project(c.lat, c.lon);
    return { coop: c, x: p.x + (c.nudge?.x ?? 0), y: p.y + (c.nudge?.y ?? 0) };
  }) : [];
  const active = points.find(p => p.coop.id === selected) ?? null;

  const onProvinceMove = (e: React.MouseEvent<SVGPathElement>, name: string) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    setTip({ name, x: e.clientX - r.left, y: e.clientY - r.top });
  };

  return (
    <div
      ref={ref}
      onClick={() => onSelect(null)}
      style={{
        position: 'relative', width: '100%', height: '100%',
        fontFamily: 'inherit', color: C.ink,
      }}
    >
      {/* Kırpma katmanı: harita kutunun içinde kalır; kart (mobilde) dışına taşabilir */}
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: R, background: C.sea }}>
      {/* ── Vektör harita + akış çizgileri ── */}
      {geo && (
        <svg
          width={box.w} height={box.h}
          role="img" aria-label="Marmara bölgesi kooperatif haritası"
          style={{ position: 'absolute', inset: 0, display: 'block' }}
          onMouseLeave={() => setTip(null)}
        >
          <defs>
            <filter id="eco-land-shadow" x="-5%" y="-5%" width="110%" height="115%">
              <feDropShadow dx="0" dy={compact ? 1 : 2} stdDeviation={compact ? 2 : 4} floodColor="#000000" floodOpacity="0.07" />
            </filter>
          </defs>
          {/* Ülke silueti: yumuşak gölge + ince dış kontur (iç sınırlar il katmanının altında kalır) */}
          <path d={geo.outline} fill="#D8D5CE" stroke="#CFCBC3" strokeWidth={compact ? 1.2 : 1.8}
            strokeLinejoin="round" filter="url(#eco-land-shadow)" style={{ pointerEvents: 'none' }} />
          <g>
            {geo.provinces.map(p => {
              const isTip = tip?.name === p.name;
              const fill = p.kind === 'coop' ? C.landActive : p.kind === 'hub' ? C.line : C.land;
              return (
                <path
                  key={p.key}
                  d={p.d}
                  fill={fill}
                  stroke="#FFFFFF"
                  strokeWidth={compact ? 0.5 : 0.8}
                  strokeLinejoin="round"
                  style={{
                    filter: isTip ? 'brightness(0.95)' : undefined,
                    transition: 'filter 0.12s',
                  }}
                  onMouseMove={e => onProvinceMove(e, p.name)}
                />
              );
            })}
          </g>

          {/* Akış çizgileri: kooperatif → dağıtım merkezi */}
          <g style={{ pointerEvents: 'none' }}>
            {points.map(({ coop, x, y }) => {
              const on = coop.id === selected || coop.id === hovered;
              const mx = (x + hub.x) / 2;
              const my = Math.min(y, hub.y) - (compact ? 22 : 56);
              const d = `M ${x},${y} Q ${mx},${my} ${hub.x},${hub.y}`;
              return (
                <g key={coop.id}>
                  <path
                    d={d} fill="none"
                    stroke={on ? coop.color : C.ink}
                    strokeOpacity={on ? 0.85 : 0.22}
                    strokeWidth={on ? 1.8 : 1}
                    strokeDasharray="4 5"
                    strokeLinecap="round"
                    style={{ animation: 'flowDash 1.6s linear infinite', transition: 'stroke 0.2s, stroke-opacity 0.2s' }}
                  />
                  {deliveredUnits(coop) > 0 && (
                    <circle r={on ? 3 : 2.2} fill={coop.color}>
                      <animateMotion dur={`${3 + (coop.id.length % 3)}s`} repeatCount="indefinite" path={d} />
                    </circle>
                  )}
                </g>
              );
            })}
          </g>
        </svg>
      )}

      {/* İl adı ipucu */}
      {tip && (
        <div style={{
          position: 'absolute', left: tip.x + 12, top: tip.y + 12, zIndex: 30, pointerEvents: 'none',
          fontSize: 11, fontWeight: 600, color: C.ink, background: 'rgba(255,255,255,0.96)',
          border: `1px solid ${C.line}`, borderRadius: 4, padding: '2px 7px', whiteSpace: 'nowrap',
          boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
        }}>
          {tip.name}
        </div>
      )}

      {/* ── Dağıtım merkezi ── */}
      {ready && (
        <div style={{ position: 'absolute', left: hub.x, top: hub.y, zIndex: 15, pointerEvents: 'none' }}>
          <div style={{
            position: 'absolute', transform: 'translate(-50%,-50%)',
            width: compact ? 18 : 24, height: compact ? 18 : 24, borderRadius: '50%',
            background: '#FFFFFF', border: `1.5px solid ${C.ink}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
          }}>
            <div style={{ width: compact ? 7 : 9, height: compact ? 7 : 9, background: C.ink, transform: 'rotate(45deg)' }} />
          </div>
          <span style={{
            position: 'absolute', bottom: compact ? 12 : 16, left: '50%', transform: 'translateX(-50%)',
            fontSize: compact ? 9 : 10.5, fontWeight: 700, letterSpacing: '0.02em',
            color: '#FFFFFF', background: C.ink, borderRadius: 3,
            padding: compact ? '2px 6px' : '3px 8px', whiteSpace: 'nowrap',
          }}>
            {compact ? HUB.district : `Dağıtım Merkezi · ${HUB.district}`}
          </span>
        </div>
      )}

      {/* ── Kooperatif noktaları ── */}
      {ready && points.map(({ coop, x, y }, idx) => {
        const isSel = coop.id === selected;
        const isHov = coop.id === hovered;
        const toggle = (e: React.MouseEvent) => { e.stopPropagation(); onSelect(isSel ? null : coop.id); };
        const side = coop.labelSide ?? ((coop.nudge?.x ?? 0) < 0 ? 'left' : (coop.nudge?.x ?? 0) > 0 ? 'right' : 'bottom');
        const labelPos: React.CSSProperties =
          side === 'top'   ? { bottom: '100%', left: '50%', transform: 'translateX(-50%)', marginBottom: 7 } :
          side === 'left'  ? { right: '100%', top: '50%', transform: 'translateY(-50%)', marginRight: 7 } :
          side === 'right' ? { left: '100%',  top: '50%', transform: 'translateY(-50%)', marginLeft: 7 } :
                             { top: '100%', left: '50%', transform: 'translateX(-50%)', marginTop: 6 };
        return (
          <div key={coop.id} style={{ position: 'absolute', left: x, top: y, zIndex: isSel ? 25 : isHov ? 22 : 20 }}>
            <div style={{ position: 'absolute', transform: 'translate(-50%,-50%)' }}>
              <div style={{
                position: 'absolute', width: dot + 16, height: dot + 16, borderRadius: '50%',
                background: coop.color, top: '50%', left: '50%', pointerEvents: 'none',
                animation: `dotPulse ${2.4 + idx * 0.35}s ease-in-out infinite`,
              }} />
              <button
                type="button"
                aria-label={`${coop.name}, ${coop.city}`}
                aria-pressed={isSel}
                onClick={toggle}
                onMouseEnter={() => setHovered(coop.id)}
                onMouseLeave={() => setHovered(null)}
                onFocus={() => setHovered(coop.id)}
                onBlur={() => setHovered(null)}
                style={{
                  position: 'relative', display: 'block',
                  width: dot, height: dot, borderRadius: '50%', padding: 0,
                  background: coop.color, cursor: 'pointer',
                  border: '2px solid #FFFFFF',
                  boxShadow: isSel
                    ? `0 0 0 2px ${coop.color}, 0 4px 12px rgba(0,0,0,0.22)`
                    : '0 1px 4px rgba(0,0,0,0.25)',
                  transform: isHov || isSel ? 'scale(1.25)' : 'scale(1)',
                  transition: 'transform 0.15s, box-shadow 0.15s',
                }}
              />
              {/* Genişletilmiş tıklama alanı (küçük ekranlarda parmak dostu) */}
              <button
                type="button" tabIndex={-1} aria-hidden
                onClick={toggle}
                onMouseEnter={() => setHovered(coop.id)}
                onMouseLeave={() => setHovered(null)}
                style={{
                  position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
                  width: dot + 22, height: dot + 22, borderRadius: '50%',
                  background: 'transparent', border: 'none', cursor: 'pointer', padding: 0,
                }}
              />
              <button
                type="button" tabIndex={-1}
                onClick={toggle}
                onMouseEnter={() => setHovered(coop.id)}
                onMouseLeave={() => setHovered(null)}
                style={{
                  position: 'absolute', ...labelPos, whiteSpace: 'nowrap', cursor: 'pointer',
                  fontFamily: 'inherit', fontSize: compact ? 9 : 11, fontWeight: 600,
                  color: isSel ? '#FFFFFF' : C.ink,
                  background: isSel ? coop.color : 'rgba(255,255,255,0.95)',
                  border: `1px solid ${isSel ? coop.color : C.line}`,
                  borderRadius: 4, padding: compact ? '1px 5px' : '2px 7px',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.06)', transition: 'background 0.15s, color 0.15s',
                }}
              >
                {coop.shortName}
              </button>
            </div>
          </div>
        );
      })}

      </div>
      <div style={{ position: 'absolute', inset: 0, borderRadius: R, border: `1px solid ${C.line}`, pointerEvents: 'none', zIndex: 35 }} />

      {/* ── Kooperatif kartı ── */}
      {/* Mobilde kart haritanın altında ayrı gösterilir (CoopDetailCard) */}
      {ready && active && !compact && (
        <CoopPopover
          coop={active.coop}
          anchor={{ x: active.x, y: active.y }}
          box={box}
          compact={compact}
          onClose={() => onSelect(null)}
          onOpenScoring={onOpenScoring}
        />
      )}

      {/* İpucu */}
      {!selected && (
        <div style={{
          position: 'absolute', left: compact ? 8 : 12, bottom: compact ? 8 : 12, zIndex: 10, pointerEvents: 'none',
          fontSize: compact ? 9.5 : 11, fontWeight: 600, color: C.muted,
          background: 'rgba(255,255,255,0.92)', border: `1px solid ${C.line}`,
          borderRadius: 4, padding: compact ? '3px 7px' : '4px 9px',
        }}>
          Detay için bir kooperatife tıklayın
        </div>
      )}

      <style>{`
        @keyframes dotPulse {
          0%,100% { transform: translate(-50%,-50%) scale(0.7); opacity: 0.22; }
          50%      { transform: translate(-50%,-50%) scale(1.25); opacity: 0.04; }
        }
        @keyframes flowDash { to { stroke-dashoffset: -18; } }
        @keyframes popIn {
          from { opacity: 0; transform: translateY(4px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @media (prefers-reduced-motion: reduce) {
          [style*="dotPulse"], [style*="flowDash"] { animation: none !important; }
        }
      `}</style>
    </div>
  );
}

/** Haritanın altında, sayfa akışında gösterilen kart (mobil) */
export function CoopDetailCard({ id, onClose, onOpenScoring }: {
  id: CoopId; onClose: () => void; onOpenScoring?: (id: CoopId) => void;
}) {
  const coop = COOPERATIVES.find(c => c.id === id)!;
  return (
    <CoopPopover inline coop={coop} anchor={{ x: 0, y: 0 }} box={{ w: 0, h: 0 }}
      compact onClose={onClose} onOpenScoring={onOpenScoring} />
  );
}

function CoopPopover({
  coop, anchor, box, compact, onClose, onOpenScoring, inline = false,
}: {
  coop: Cooperative;
  anchor: { x: number; y: number };
  box: { w: number; h: number };
  compact: boolean;
  inline?: boolean;
  onClose: () => void;
  onOpenScoring?: (id: CoopId) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [h, setH] = useState(compact ? 160 : 250);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setH(el.offsetHeight));
    ro.observe(el);
    setH(el.offsetHeight);
    return () => ro.disconnect();
  }, [coop.id, compact]);

  const delivered = deliveredUnits(coop);
  const share = Math.round((delivered / TOTAL_DELIVERED) * 100);
  const onTimeOrders = coop.orders.filter(o => o.onTime).length;
  const score = weightedScore(coop);
  const M = 8;

  // Konum: masaüstünde haritanın boş köşesinde (yükseklik harita ile sınırlı,
  // gerekirse kaydırılır); kompakt (mobil) modda harita genişliğinde, noktanın
  // altında — harita kutusu kartı kırpmaz, kart her zaman tam görünür.
  let pos: React.CSSProperties;
  if (inline) {
    pos = { position: 'relative' };
  } else if (compact) {
    // Noktanın altına aç; haritada yer yoksa ve üstte sığıyorsa üstüne aç,
    // ikisi de olmuyorsa haritanın altına taşarak (kesilmeden) görünür.
    const G = 16;
    const below = anchor.y + G;
    const above = anchor.y - G - h;
    const top = below + h <= box.h - M ? below : above >= M ? above : below;
    pos = { left: M, right: M, top };
  } else {
    // Sağ üst köşe (Karadeniz üzeri boş alan) noktaları/çizgileri kapatmaz.
    // Nokta o köşenin altında kalıyorsa sol üst köşeye geç.
    const W = 272;
    const D = 12;
    const coversAnchor = anchor.x > box.w - W - D - 20 && anchor.y < D + h + 20;
    pos = coversAnchor ? { left: D, top: D, width: W } : { right: D, top: D, width: W };
  }

  return (
    <div
      ref={ref}
      role="dialog"
      aria-label={coop.name}
      onClick={e => e.stopPropagation()}
      style={{
        position: 'absolute', ...pos, zIndex: 40,
        ...(inline ? { position: 'relative' as const } : {}),
        ...(compact ? {} : { maxHeight: box.h - 24, overflowY: 'auto' as const }),
        borderRadius: 8,
        background: '#FFFFFF',
        border: `1px solid ${C.line}`,
        borderTop: `3px solid ${coop.color}`,
        boxShadow: '0 10px 30px rgba(0,0,0,0.12), 0 2px 6px rgba(0,0,0,0.05)',
        animation: 'popIn 0.16s ease-out both', fontFamily: 'inherit', color: C.ink,
      }}
    >
      <div style={{
        padding: compact ? '8px 10px 6px' : '12px 14px 8px',
        display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8,
      }}>
        <div style={{ minWidth: 0 }}>
          <p style={{ margin: 0, fontSize: compact ? 12 : 13.5, fontWeight: 700, lineHeight: 1.3 }}>{coop.name}</p>
          <p style={{ margin: '2px 0 0', fontSize: compact ? 10 : 11, fontWeight: 500, color: C.muted }}>
            {coop.district ? `${coop.district}, ` : ''}{coop.city} · {coop.field}
          </p>
          {coop.candidate && (
            <p style={{ margin: '5px 0 0', fontSize: compact ? 10 : 11, fontWeight: 600, color: '#8A5A12',
              background: '#FBF3E2', borderRadius: 3, padding: '3px 6px', lineHeight: 1.35 }}>
              Aday · henüz sipariş yok. {coop.note}
            </p>
          )}
        </div>
        <button onClick={onClose} aria-label="Kapat" style={{
          flexShrink: 0, width: 24, height: 24, borderRadius: 4, border: `1px solid ${C.line}`, cursor: 'pointer',
          background: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0,
        }}>
          <X size={12} color="#6E6E6E" />
        </button>
      </div>

      <div style={{ padding: compact ? '0 10px 10px' : '0 14px 14px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 4 }}>
          <span style={{ fontSize: compact ? 9.5 : 10, fontWeight: 600, color: C.muted, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Toplam teslimattaki payı
          </span>
          <span style={{ fontSize: compact ? 11.5 : 12.5, fontWeight: 700, color: C.ink, fontVariantNumeric: 'tabular-nums' }}>
            %{share}
          </span>
        </div>
        <div style={{ height: 4, borderRadius: 2, background: C.line, overflow: 'hidden', marginBottom: compact ? 8 : 12 }}>
          <div style={{
            width: `${share}%`, height: '100%',
            background: C.accent, transition: 'width 0.4s',
          }} />
        </div>

        <div style={{
          display: 'grid', gridTemplateColumns: compact ? 'repeat(4, minmax(0,1fr))' : '1fr 1fr',
          gap: compact ? 4 : 6, marginBottom: onOpenScoring ? (compact ? 8 : 10) : 0,
        }}>
          <Tile label={compact ? 'Teslim' : 'Teslim edilen'} value={fmt(delivered)} unit="adet" accent compact={compact} />
          <Tile label={compact ? 'Sipariş' : 'Zamanında / sipariş'} value={`${onTimeOrders}/${coop.orders.length}`} unit="" compact={compact} />
          <Tile label="Kadın üye" value={String(coop.members)} unit="kişi" compact={compact} />
          <Tile label={compact ? 'Skor' : 'Tedarikçi skoru'} value={score.toFixed(1)} unit="/100" compact={compact} />
        </div>

        {onOpenScoring && (
          <button
            onClick={() => onOpenScoring(coop.id)}
            style={{
              width: '100%', padding: compact ? '7px 10px' : '9px 12px',
              borderRadius: 4, border: 'none', cursor: 'pointer',
              background: C.ink, color: '#FFFFFF', fontFamily: 'inherit',
              fontSize: compact ? 11 : 12, fontWeight: 600,
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            }}
          >
            Skor ve sipariş geçmişi <ArrowRight size={13} />
          </button>
        )}
      </div>
    </div>
  );
}

function Tile({ label, value, unit, accent = false, compact }: {
  label: string; value: string; unit: string; accent?: boolean; compact: boolean;
}) {
  return (
    <div style={{
      background: accent ? 'rgba(31,107,79,0.06)' : '#F7F6F3',
      border: `1px solid ${accent ? 'rgba(31,107,79,0.18)' : 'transparent'}`,
      borderRadius: 4, padding: compact ? '4px 6px' : '7px 9px', minWidth: 0,
    }}>
      <p style={{
        margin: '0 0 1px', fontSize: compact ? 8.5 : 9.5, fontWeight: 500, color: C.muted,
        whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
      }}>{label}</p>
      <p style={{
        margin: 0, fontSize: compact ? 11.5 : 13, fontWeight: 700, color: accent ? C.accent : C.ink,
        fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap',
      }}>
        {value}{!compact && <span style={{ fontSize: 9.5, fontWeight: 500, color: C.muted }}> {unit}</span>}
      </p>
    </div>
  );
}
