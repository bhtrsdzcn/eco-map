import { CoopMap } from './CoopMap';
import { COOPERATIVES, HUB, type CoopId } from '../data/cooperatives';

interface GeographicMapProps {
  selectedNode: CoopId | null;
  onNodeSelect: (node: CoopId | null) => void;
  onOpenScoring: (node: CoopId) => void;
}

export function GeographicMap({ selectedNode, onNodeSelect, onOpenScoring }: GeographicMapProps) {
  const places = COOPERATIVES.map(c => c.district ?? c.city);

  return (
    <div className="flex-1 px-5 pt-5 pb-0 flex flex-col overflow-hidden">
      <div className="mb-3 flex items-center justify-between flex-shrink-0" style={{ gap: 12 }}>
        <div style={{ minWidth: 0 }}>
          <h2 style={{ fontWeight: 700, color: 'var(--eco-ink, #111111)', fontSize: 20, lineHeight: 1.2, margin: 0, letterSpacing: '-0.01em' }}>
            Coğrafi Sistem Haritası
          </h2>
          <p style={{ fontWeight: 500, color: 'var(--eco-muted, #6E6E6E)', fontSize: 12, lineHeight: 1.4, marginTop: 4, marginBottom: 0 }}>
            Doğrudan Bitmiş Ürün Tedarik Zinciri · {places.join(', ')} → {HUB.district} ({HUB.city})
          </p>
        </div>

        {/* Hızlı seçim çipleri: haritadaki noktalarla aynı işi yapar */}
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          {COOPERATIVES.map(c => {
            const on = selectedNode === c.id;
            return (
              <button
                key={c.id}
                onClick={() => onNodeSelect(on ? null : c.id)}
                aria-pressed={on}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  fontFamily: 'inherit', fontSize: 11.5, fontWeight: 600,
                  padding: '5px 10px', borderRadius: 4, cursor: 'pointer',
                  border: `1px solid ${on ? 'var(--eco-ink, #111111)' : 'var(--eco-line, #E4E2DE)'}`,
                  background: on ? 'var(--eco-ink, #111111)' : '#FFFFFF',
                  color: on ? '#FFFFFF' : 'var(--eco-ink, #111111)', transition: 'all 0.15s',
                }}
              >
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: c.color, boxShadow: on ? '0 0 0 1.5px #FFFFFF' : undefined }} />
                {c.shortName}
              </button>
            );
          })}
        </div>
      </div>

      <div className="relative flex-1" style={{ minHeight: 0 }}>
        <CoopMap
          selected={selectedNode}
          onSelect={onNodeSelect}
          onOpenScoring={onOpenScoring}
        />
      </div>
    </div>
  );
}
