// ─────────────────────────────────────────────────────────────────────────────
// Türkiye il sınırları (81 il) — GeoJSON FeatureCollection
//
// Kaynak : https://github.com/alpers/Turkey-Maps-GeoJSON  (tr-cities.json)
// Lisans : Apache License 2.0 — https://github.com/alpers/Turkey-Maps-GeoJSON/blob/master/LICENSE
//
// Değişiklikler: koordinatlar 3 ondalığa yuvarlandı (≈100 m), ardışık tekrar
// eden noktalar çıkarıldı, yalnızca `name` ve `number` özellikleri tutuldu
// (241 KB → ~104 KB). İl adları Türkçe karakterlidir ("İstanbul", "Şanlıurfa",
// "Afyon" vb.); eşleştirme için `normalizeProvince()` kullanın.
// ─────────────────────────────────────────────────────────────────────────────
import type { FeatureCollection, MultiPolygon, Polygon } from 'geojson';
import data from './tr-provinces.json';

export interface ProvinceProps { name: string; number: number }

export const TR_PROVINCES = data as unknown as FeatureCollection<Polygon | MultiPolygon, ProvinceProps>;

/** Türkçe karakterlere duyarsız karşılaştırma anahtarı ("İstanbul" → "istanbul", "Şırnak" → "sirnak") */
export function normalizeProvince(name: string) {
  return name
    .toLocaleLowerCase('tr-TR')
    .replace(/ı/g, 'i')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim();
}
