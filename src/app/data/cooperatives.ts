// ─────────────────────────────────────────────────────────────────────────────
// ECO-MAP — tek veri kaynağı
// Tüm ekranlar (harita, sağ panel, sipariş dağıtımı, etki analizi, skorlama)
// kooperatif bilgisini buradan okur. Bir değeri değiştirmek için yalnızca bu
// dosyayı düzenlemek yeterli.
//
// NOT: Sayısal değerler (kapasite, skor, sipariş geçmişi) gerçekçi aralıklarda
// seçilmiş TEMSİLİ verilerdir; kooperatiflerin resmi verileri değildir.
// ─────────────────────────────────────────────────────────────────────────────

export type CoopId = 'sada' | 'sehitkamil' | 'toprakana' | 'hazek';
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
    id: 'sada',
    name: 'SADA Kadın Kooperatifi',
    shortName: 'SADA',
    city: 'Gaziantep',
    field: 'Bez çanta ve tekstil',
    lat: 37.04, lon: 37.42, nudge: { x: 14, y: 8 },
    members: 64,
    dailyOutput: 280,
    monthlyCapacity: 6000,
    color: '#B4532A', tint: 'rgba(180,83,42,0.10)',
    description: 'Bez çanta ve tekstil üretiminde deneyimli, standart dikiş hattına sahip kooperatif.',
    image: IMG.sewing1,
    scores: { quality: 92, speed: 84, delivery: 90, capacity: 86 },
    kpis: { defectRate: 2.1, onTimeRate: 95, commitmentRate: 97 },
    orders: [
      { code: 'BYN-TOTE-P1', product: 'Pamuk Tote Bag', qty: 6000, delivered: 'Mart 2026',  onTime: true,  defectRate: 2.4 },
      { code: 'BYN-GIFT-01', product: 'Hediye Kesesi', qty: 3500, delivered: 'Mayıs 2026', onTime: true,  defectRate: 1.9 },
      { code: 'BYN-TOTE-P2', product: 'Pamuk Tote Bag', qty: 5000, delivered: 'Eylül 2026', onTime: false, defectRate: 2.0 },
    ],
  },
  {
    id: 'sehitkamil',
    name: 'Şehitkamil Kadın Kooperatifi',
    shortName: 'Şehitkamil',
    city: 'Gaziantep',
    field: 'Endüstriyel dikiş',
    lat: 37.10, lon: 37.33, nudge: { x: -14, y: -8 },
    members: 52,
    dailyOutput: 360,
    monthlyCapacity: 8000,
    color: '#1F6B4F', tint: 'rgba(31,107,79,0.10)',
    description: 'Endüstriyel makine parkuruyla yüksek adetli seri üretime uygun kooperatif.',
    image: IMG.sewing2,
    scores: { quality: 83, speed: 93, delivery: 84, capacity: 90 },
    kpis: { defectRate: 3.4, onTimeRate: 91, commitmentRate: 98 },
    orders: [
      { code: 'BYN-TOTE-P1', product: 'Pamuk Tote Bag', qty: 8000, delivered: 'Mart 2026',  onTime: true,  defectRate: 3.6 },
      { code: 'BYN-UNI-01',  product: 'Mağaza Önlüğü', qty: 2500, delivered: 'Haziran 2026', onTime: false, defectRate: 3.1 },
      { code: 'BYN-TOTE-P2', product: 'Pamuk Tote Bag', qty: 7500, delivered: 'Eylül 2026', onTime: true,  defectRate: 3.3 },
    ],
  },
  {
    id: 'toprakana',
    name: 'Toprak Ana Kooperatifi',
    shortName: 'Toprak Ana',
    city: 'Malatya',
    field: 'Tekstil ve aksesuar',
    lat: 38.355, lon: 38.309, labelSide: 'top',
    members: 31,
    dailyOutput: 160,
    monthlyCapacity: 3500,
    color: '#9A7428', tint: 'rgba(154,116,40,0.10)',
    description: 'Tekstil ve aksesuar üretiminde, küçük seri ve detaylı işçilik gerektiren ürünlerde güçlü.',
    image: IMG.sewing3,
    scores: { quality: 88, speed: 72, delivery: 81, capacity: 76 },
    kpis: { defectRate: 2.6, onTimeRate: 88, commitmentRate: 92 },
    orders: [
      { code: 'BYN-TOTE-P1', product: 'Pamuk Tote Bag', qty: 3000, delivered: 'Nisan 2026', onTime: false, defectRate: 2.8 },
      { code: 'BYN-GIFT-01', product: 'Hediye Kesesi', qty: 3200, delivered: 'Mayıs 2026', onTime: true,  defectRate: 2.4 },
    ],
  },
  {
    id: 'hazek',
    name: 'Hazek Kadın Kooperatifi',
    shortName: 'Hazek',
    city: 'Hatay',
    field: 'El yapımı hediye çanta',
    lat: 36.202, lon: 36.160,
    members: 24,
    dailyOutput: 130,
    monthlyCapacity: 3000,
    color: '#3F5F8C', tint: 'rgba(63,95,140,0.10)',
    description: 'El yapımı hediye çantalarında yüksek işçilik kalitesi; özel koleksiyon ve sezonluk ürünlere uygun.',
    image: IMG.sewing1,
    scores: { quality: 94, speed: 64, delivery: 78, capacity: 70 },
    kpis: { defectRate: 1.5, onTimeRate: 86, commitmentRate: 89 },
    orders: [
      { code: 'BYN-GIFT-01', product: 'El Yapımı Hediye Çanta', qty: 2800, delivered: 'Mayıs 2026', onTime: true,  defectRate: 1.4 },
      { code: 'BYN-GIFT-02', product: 'El Yapımı Hediye Çanta', qty: 2000, delivered: 'Ekim 2026', onTime: false, defectRate: 1.6 },
    ],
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

export const CO2_SAVING_PER_UNIT_KG = 0.36; // ithal ürüne kıyasla lokal üretim + kısa lojistik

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
export const HUB = { name: 'Boyner Dağıtım Merkezi', city: 'İstanbul', lat: 41.01, lon: 28.97 };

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
