// ─────────────────────────────────────────────────────────────────────────────
// ECO-MAP — tek veri kaynağı
// Tüm ekranlar (harita, sağ panel, sipariş dağıtımı, etki analizi, skorlama)
// kooperatif bilgisini buradan okur. Bir değeri değiştirmek için yalnızca bu
// dosyayı düzenlemek yeterli.
//
// NOT: Sayısal değerler (kapasite, skor, sipariş geçmişi) gerçekçi aralıklarda
// seçilmiş TEMSİLİ verilerdir; kooperatiflerin resmi verileri değildir.
// ─────────────────────────────────────────────────────────────────────────────

export type CoopId = 'erguvan' | 'esenyurt' | 'karapinar';
export type CriterionId = 'quality' | 'speed' | 'delivery' | 'capacity';

export interface PastOrder {
  code: string;
  product: string;
  qty: number;
  delivered: string;      // teslim ayı
  onTime: boolean;
  defectRate: number;     // %
}

export interface Cooperative {
  id: CoopId;
  name: string;
  shortName: string;
  city: string;
  district?: string;      // ilçe
  field: string;          // üretim alanı
  lat: number;
  lon: number;
  /** Harita üzerinde aynı ildeki noktalar çakışmasın diye piksel kaydırma */
  nudge?: { x: number; y: number };
  /** Harita etiketinin noktaya göre konumu (varsayılan: kaydırma yönü / alt) */
  labelSide?: 'left' | 'right' | 'top' | 'bottom';
  members: number;        // aktif kadın üye / zanaatkâr
  dailyOutput: number;    // adet/gün
  monthlyCapacity: number;// adet/ay
  color: string;          // kimlik rengi (harita, listeler)
  tint: string;           // açık zemin
  description: string;
  image: string;
  scores: Record<CriterionId, number>; // 0–100
  kpis: {
    defectRate: number;     // %
    onTimeRate: number;     // %
    commitmentRate: number; // taahhüt edilen adedin gerçekleşme oranı %
  };
  orders: PastOrder[];
  /** Henüz sipariş verilmemiş, ön değerlendirmedeki kooperatif */
  candidate?: boolean;
  /** Kısa not (ör. teyit edilecek konular) */
  note?: string;
}

// ── Skorlama kriterleri (pilot sonrası optimizasyon) ───────────────────────
// Renk sırası erişilebilirlik (renk körlüğü) kontrolünden geçirildi.
export const CRITERIA: {
  id: CriterionId; label: string; desc: string; weight: number; color: string;
}[] = [
  { id: 'quality',  label: 'Ürün Kalitesi',        desc: 'Dikiş standardı ve düşük red oranı',    weight: 35, color: '#24845F' },
  { id: 'speed',    label: 'Üretim Hızı',          desc: 'Günlük adet ve seri üretim çevikliği',  weight: 30, color: '#4F7FC4' },
  { id: 'delivery', label: 'Zamanında Teslimat',   desc: 'Depo takvimine tam uyum',               weight: 20, color: '#D0573A' },
  { id: 'capacity', label: 'Kapasite Tutarlılığı', desc: 'Taahhüt edilen adet güvenilirliği',     weight: 15, color: '#D3A32A' },
];

const IMG = {
  sewing1: 'https://images.unsplash.com/photo-1457972657980-4c9fddebec8d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  sewing2: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  sewing3: 'https://images.unsplash.com/photo-1617783622111-67c5384ac570?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
};

export const COOPERATIVES: Cooperative[] = [
  {
    id: 'erguvan',
    name: 'İstanbul Erguvan Kadın Kooperatifi',
    shortName: 'Erguvan',
    city: 'İstanbul',
    district: 'Şişli',
    field: 'Bez ve kurumsal çanta',
    lat: 41.06, lon: 28.99, labelSide: 'top',
    members: 22,
    dailyOutput: 180,
    monthlyCapacity: 4000,
    color: '#B4532A', tint: 'rgba(180,83,42,0.10)',
    description: 'Ana işi çanta: pamuk ham bez, kapitone, kadife ve kot. Alışveriş, ofis, etkinlik ve kurumsal çantalar; logo/özel baskı, numune hazırlama ve imalata hazırlık atölyede yapılıyor. Kongre, plaj ve mat çantası da üretiyor.',
    image: IMG.sewing1,
    scores: { quality: 92, speed: 80, delivery: 90, capacity: 82 },
    kpis: { defectRate: 1.9, onTimeRate: 94, commitmentRate: 96 },
    orders: [
      { code: 'BYN-TOTE-P1', product: 'Pamuk Ham Bez Tote', qty: 3500, delivered: 'Mart 2026',  onTime: true,  defectRate: 2.1 },
      { code: 'BYN-GIFT-01', product: 'Kapitone Hediye Çanta', qty: 1800, delivered: 'Mayıs 2026', onTime: true,  defectRate: 1.6 },
      { code: 'BYN-EVT-01',  product: 'Logolu Etkinlik Çantası', qty: 2500, delivered: 'Eylül 2026', onTime: false, defectRate: 1.9 },
    ],
  },
  {
    id: 'karapinar',
    name: 'Karapınar Kadın Kooperatifi',
    shortName: 'Karapınar',
    city: 'Bursa',
    district: 'Yıldırım',
    field: 'Fason tekstil ve çanta',
    lat: 40.19, lon: 29.10, labelSide: 'bottom',
    members: 104,
    dailyOutput: 420,
    monthlyCapacity: 9000,
    color: '#1F6B4F', tint: 'rgba(31,107,79,0.10)',
    description: '100\'ü aşkın kadın üyeyle başka markalara fason üretim yapıyor; ilk fason siparişi 4.000 adet telefon çantasıydı. Konum kriterinin biraz dışında: Osmangazi Köprüsü üzerinden Gebze\'ye ~1,5 saat.',
    image: IMG.sewing2,
    scores: { quality: 84, speed: 92, delivery: 82, capacity: 90 },
    kpis: { defectRate: 3.2, onTimeRate: 89, commitmentRate: 97 },
    orders: [
      { code: 'BYN-TOTE-P1', product: 'Pamuk Ham Bez Tote', qty: 6000, delivered: 'Nisan 2026', onTime: false, defectRate: 3.5 },
      { code: 'BYN-TOTE-P2', product: 'Pamuk Ham Bez Tote', qty: 8000, delivered: 'Ağustos 2026', onTime: true, defectRate: 3.0 },
    ],
  },
  {
    id: 'esenyurt',
    name: 'Esenyurt Güçlü Kadınlar Kooperatifi',
    shortName: 'Esenyurt',
    city: 'İstanbul',
    district: 'Esenyurt',
    field: 'Tekstil (çanta atölyesi teyit edilecek)',
    lat: 41.03, lon: 28.67, labelSide: 'left',
    members: 40,
    dailyOutput: 150,
    monthlyCapacity: 3000,
    color: '#3F5F8C', tint: 'rgba(63,95,140,0.10)',
    description: 'Belediye destekli, büyüyen ve iş gücü kapasitesini artıran kooperatif. Stant, e-ticaret ve siparişle satış yapıyor; belediye kurslarında çanta tasarımı eğitimi veriliyor. İletişim: Esenyurt Belediyesi Kadın ve Aile Hizmetleri Müdürlüğü.',
    image: IMG.sewing3,
    scores: { quality: 74, speed: 70, delivery: 72, capacity: 78 },
    kpis: { defectRate: 0, onTimeRate: 0, commitmentRate: 0 },
    orders: [],
    candidate: true,
    note: 'Özel çanta atölyesi olup olmadığı ilk görüşmede sorulmalı.',
  },
];

export const COOP_BY_ID = Object.fromEntries(COOPERATIVES.map(c => [c.id, c])) as Record<CoopId, Cooperative>;

// ── Aktif sipariş ───────────────────────────────────────────────────────────
export const ACTIVE_ORDER = {
  code: 'BYN-TOTE-2026',
  product: 'Tote Bag',
  defaultVolume: 24000,
  minVolume: 5000,
  maxVolume: 60000,
  /** Teslim penceresi (ay). Dönem kapasitesi = aylık kapasite × bu değer */
  windowMonths: 2,
  unitLaborPrice: 75, // TRY/adet — kooperatife ödenen dikim bedeli
};

export const periodCapacity = (c: Cooperative) => c.monthlyCapacity * ACTIVE_ORDER.windowMonths;
export const NETWORK_CAPACITY = COOPERATIVES.reduce((s, c) => s + periodCapacity(c), 0);

/** Ağırlıklı toplam skor (0–100) */
export const weightedScore = (c: Cooperative) =>
  CRITERIA.reduce((s, k) => s + (c.scores[k.id] * k.weight) / 100, 0);

/**
 * Otomatik yük dağılımı: kapasite × skor ağırlığıyla orantılı paylaştırır,
 * dolan kooperatifin fazlasını diğerlerine aktarır. Ağ kapasitesini aşan kısım
 * `overflow` olarak döner.
 */
export function allocate(volume: number): { byCoop: Record<CoopId, number>; overflow: number } {
  const byCoop = Object.fromEntries(COOPERATIVES.map(c => [c.id, 0])) as Record<CoopId, number>;
  let remaining = volume;
  let open = [...COOPERATIVES];
  while (remaining > 0 && open.length) {
    const weights = open.map(c => periodCapacity(c) * weightedScore(c));
    const total = weights.reduce((a, b) => a + b, 0);
    let used = 0;
    const next: Cooperative[] = [];
    open.forEach((c, i) => {
      const room = periodCapacity(c) - byCoop[c.id];
      const share = Math.min(room, Math.round((remaining * weights[i]) / total));
      byCoop[c.id] += share;
      used += share;
      if (byCoop[c.id] < periodCapacity(c)) next.push(c);
    });
    remaining -= used;
    if (used === 0) break;
    open = next;
  }
  // Yuvarlama farkını en yüksek skorlu açık kooperatife ver
  if (remaining > 0 && open.length) {
    const best = [...open].sort((a, b) => weightedScore(b) - weightedScore(a))[0];
    const add = Math.min(remaining, periodCapacity(best) - byCoop[best.id]);
    byCoop[best.id] += add;
    remaining -= add;
  }
  return { byCoop, overflow: Math.max(0, remaining) };
}

/** Siparişte görev alan kadın sayısı (doluluk oranına göre) */
export function engagedWomen(volume: number) {
  const { byCoop } = allocate(volume);
  return Math.round(
    COOPERATIVES.reduce((s, c) => s + c.members * Math.min(1, byCoop[c.id] / periodCapacity(c)), 0),
  );
}

export const TOTAL_MEMBERS = COOPERATIVES.reduce((s, c) => s + c.members, 0);
export const deliveredUnits = (c: Cooperative) => c.orders.reduce((s, o) => s + o.qty, 0);
export const TOTAL_DELIVERED = COOPERATIVES.reduce((s, c) => s + deliveredUnits(c), 0);

export const fmt = (n: number) => Math.round(n).toLocaleString('tr-TR');
export const fmtK = (n: number) =>
  n >= 1000 ? `${(n / 1000).toLocaleString('tr-TR', { maximumFractionDigits: 1 })}k` : String(n);

// ── Harita projeksiyonu ────────────────────────────────────────────────────
// turkey-map.jpg (1920×824) eşdikdörtgen projeksiyon sınırları
export const MAP_IMG = { w: 1920, h: 824, west: 25.5, east: 45.1, north: 42.5, south: 35.5 };
export const HUB = { name: 'Boyner Dağıtım Merkezi', city: 'Kocaeli', district: 'Gebze', lat: 40.80, lon: 29.43 };

/** lat/lon → görsel üzerindeki piksel konumu (orijinal 1920×824 ölçeğinde) */
export function toImagePx(lat: number, lon: number) {
  return {
    x: ((lon - MAP_IMG.west) / (MAP_IMG.east - MAP_IMG.west)) * MAP_IMG.w,
    y: ((MAP_IMG.north - lat) / (MAP_IMG.north - MAP_IMG.south)) * MAP_IMG.h,
  };
}

// ── Gerçekleşen siparişlerin özeti (harita sayfası — sabit, değiştirilemez) ──
const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const monthKey = (s: string) => {
  const [m, y] = s.split(' ');
  return Number(y) * 12 + MONTHS.indexOf(m);
};

export interface OrderGroup {
  code: string;
  product: string;
  qty: number;
  coops: CoopId[];
  delivered: string; // en son teslim ayı
  onTimeShare: number; // %
}

export function orderSummary() {
  const lines = COOPERATIVES.flatMap(c => c.orders.map(o => ({ ...o, coop: c.id })));
  const totalUnits = lines.reduce((s, o) => s + o.qty, 0);
  const onTimeUnits = lines.filter(o => o.onTime).reduce((s, o) => s + o.qty, 0);
  const avgDefect = lines.reduce((s, o) => s + o.defectRate * o.qty, 0) / totalUnits;

  const groups = new Map<string, OrderGroup & { _onTime: number; _key: number }>();
  for (const o of lines) {
    const g = groups.get(o.code) ?? {
      code: o.code, product: o.product, qty: 0, coops: [], delivered: o.delivered, onTimeShare: 0, _onTime: 0, _key: 0,
    };
    g.qty += o.qty;
    if (o.onTime) g._onTime += o.qty;
    if (!g.coops.includes(o.coop)) g.coops.push(o.coop);
    if (monthKey(o.delivered) >= g._key) { g._key = monthKey(o.delivered); g.delivered = o.delivered; }
    groups.set(o.code, g);
  }
  const orders = [...groups.values()]
    .sort((a, b) => b._key - a._key)
    .map(({ _onTime, _key, ...g }) => ({ ...g, onTimeShare: Math.round((_onTime / g.qty) * 100) }));

  const keys = lines.map(o => monthKey(o.delivered));
  const first = lines.find(o => monthKey(o.delivered) === Math.min(...keys))!.delivered;
  const last = lines.find(o => monthKey(o.delivered) === Math.max(...keys))!.delivered;

  return {
    totalUnits,
    orderCount: orders.length,
    lineCount: lines.length,
    onTimePct: Math.round((onTimeUnits / totalUnits) * 100),
    avgDefect,
    period: `${first} – ${last}`,
    orders,
  };
}
