# ECO-MAP — GitHub / npm Kaynak Taraması

_Tarama tarihi: 1 Aralık 2026. Yıldız sayıları ve son güncelleme tarihleri GitHub API'den alındı; boyutlar yaklaşıktır (gzip)._

Mevcut durum (package.json): React 18, Vite 6, Tailwind v4, shadcn/radix bileşenleri (`src/app/components/ui`, 48 dosya), recharts 2.15, motion, lucide-react. Ayrıca **chart.js + react-chartjs-2 ve @mui/material** kurulu ama `src` içinde hiç import edilmiyor (Figma Make kalıntısı). Inter fontu şu an Google Fonts CDN'den (`src/styles/fonts.css`) yükleniyor.

---

## Önerilen kurulum (değer sırasına göre)

| # | Ne | Neden | Komut |
|---|----|-------|-------|
| 1 | **d3-geo + topojson-client** (+ tipler) | Vektör Türkiye haritası için en hafif ve en esnek çözüm; statik choropleth + kooperatif işaretçileri için yeterli, harici servis/API anahtarı yok. | `npm i d3-geo topojson-client && npm i -D @types/d3-geo @types/topojson-client` |
| 2 | **Türkiye il sınırları GeoJSON** (alpers/Turkey-Maps-GeoJSON, Apache-2.0, 81 il, ~240 KB) | Lisansı net, ticari kullanıma uygun, tek dosya; `src/assets/geo/` altına kopyalanır. İlçe gerekirse geoBoundaries ADM2 (aşağıda). | `curl -L -o src/assets/geo/tr-cities.json https://raw.githubusercontent.com/alpers/Turkey-Maps-GeoJSON/master/tr-cities.json` |
| 3 | **@fontsource-variable/inter** (OFL-1.1) | Inter'i Google Fonts yerine paketin içinden sunar: link dış ağa bağımlı olmaz, kurumsal ağda/KVKK açısından daha temiz. Kurulunca `fonts.css`'teki Google `@import` satırı `@import '@fontsource-variable/inter';` ile değiştirilir. | `npm i @fontsource-variable/inter` |
| 4 | **anthropics/skills → frontend-design skill** (Apache-2.0) | Claude Code'a kurumsal/özgün arayüz tasarımı rehberi verir; restyle işine doğrudan yarar. | Claude Code içinde: `/plugin marketplace add anthropics/skills` sonra `/plugin install example-skills@anthropic-agent-skills` |
| 5 | **Netlify Drop** ile paylaşım | Hesap gerekmeden `dist` klasörünü sürükle-bırak → link. `base: './'` + hash routing zaten uygun. | `npm run build` → https://app.netlify.com/drop sayfasına `dist` klasörünü bırak |
| 6 | (Temizlik, opsiyonel) Kullanılmayan chart.js / MUI'yi kaldır | Bağımlılık ağacını sadeleştirir (tree-shaking sayesinde paket boyutunu zaten etkilemiyor, ama kurulum süresi ve karışıklık azalır). | `npm uninstall chart.js react-chartjs-2 @mui/material @mui/icons-material @emotion/react @emotion/styled` |

> Not: d3-geo şu an `node_modules` içinde dolaylı olarak var ama package.json'da doğrudan bağımlılık değil — haritayı yapan ajanın bunu açıkça eklemesi gerekir.

---

## 1. Türkiye coğrafi verisi

| Ad | Link | Lisans | Ne sağlar / Neden faydalı | Öneri |
|----|------|--------|---------------------------|-------|
| alpers/Turkey-Maps-GeoJSON | https://github.com/alpers/Turkey-Maps-GeoJSON | Apache-2.0 | 81 il sınırı GeoJSON (`tr-cities.json` ~240 KB; KKTC'li ve havalimanlı varyantlar). 79★, son güncelleme 2023. Lisansı açık, ticari kullanım serbest. | **Kur** (komut yukarıda, #2) |
| geoBoundaries TUR ADM1 / ADM2 | https://www.geoboundaries.org/ (API: `https://www.geoboundaries.org/api/current/gbOpen/TUR/ADM2/`) | ADM1: CC BY-SA 2.0; ADM2: ODbL 1.0 (kaynak: OpenStreetMap) | İl (81) ve ilçe sınırları, sadeleştirilmiş GeoJSON: ADM1 ~1,5 MB, ADM2 ~3,9 MB (ilçe sayısı 999 — OSM kaynaklı, resmi 973 ile birebir değil). Gaziantep/Malatya/Hatay ilçe detayı gerekirse sadece bu 3 ili süzüp küçültmek gerekir (`mapshaper`). Atıf zorunlu ("© OpenStreetMap contributors, geoBoundaries"). | Opsiyonel (ilçe gerekirse) |
| cihadturhan/tr-geojson | https://github.com/cihadturhan/tr-geojson | **Lisans yok** | 81 il GeoJSON (~240 KB), 86★, 2022'den beri güncellenmiyor. Lisans belirtilmediği için yasal olarak kullanım izni yok. | Gerek yok |
| ttezer/turkiye-harita-verisi | https://github.com/ttezer/turkiye-harita-verisi | Belirsiz (veri HDX kaynaklı; repo "yeni izin vermez" diyor) | İl/ilçe/mahalle sınırlarını 20+ formatta (TopoJSON, SVG, React bileşeni) indiren araç; aktif (Kasım 2026). İl-ilçe verisi HDX (OCHA) kaynaklı; kullanmadan önce HDX veri seti lisansı kontrol edilmeli. | Opsiyonel (dönüştürme aracı olarak) |
| enisbt/turkey-cities | https://github.com/enisbt/turkey-cities | MIT | 81 il: plaka kodu, merkez enlem/boylam, ilçe listesi (`cities.json` ~28 KB). İşaretçi konumları ve il adı ↔ plaka eşlemesi için ideal. | Kur (opsiyonel ama faydalı): `curl -L -o src/assets/geo/tr-cities-meta.json https://raw.githubusercontent.com/enisbt/turkey-cities/master/cities.json` |

**6 Şubat 2023 depreminden etkilenen 11 il (AFAD resmi listesi)** — kod içinde sabit olarak tutulabilir, ayrı paket gerekmez:

| Plaka | İl | Plaka | İl |
|---|---|---|---|
| 01 | Adana | 44 | Malatya |
| 02 | Adıyaman | 46 | Kahramanmaraş |
| 21 | Diyarbakır | 63 | Şanlıurfa |
| 23 | Elazığ | 79 | Kilis |
| 27 | Gaziantep | 80 | Osmaniye |
| 31 | Hatay | | |

Proje illerinin yaklaşık merkezleri: Gaziantep 37,07 K / 37,38 D · Malatya 38,36 K / 38,31 D · Hatay (Antakya) 36,20 K / 36,16 D.

---

## 2. Harita çizim seçenekleri

| Ad | Link | Lisans | Durum | Boyut etkisi | Değerlendirme | Öneri |
|----|------|--------|-------|--------------|---------------|-------|
| **d3-geo** (+ topojson-client) | https://github.com/d3/d3-geo | ISC | 1,1k★, aktif (Kas 2026), v3.1 | ~15–20 KB (tree-shake ile) | React ile SVG `<path>` olarak çizilir; projeksiyon (`geoMercator().fitSize`) + choropleth + işaretçi tam kontrol. Tailwind/tema renkleriyle doğrudan uyumlu, tile/sunucu yok. | **Kur** |
| react-simple-maps | https://github.com/zcreativelabs/react-simple-maps | MIT | 3,4k★, v5.0.5, React 18/19 peer | ~30 KB (d3-geo + d3-zoom dahil) | d3-geo'nun üzerine hazır `<ComposableMap><Geographies><Marker>` bileşenleri. Hızlı başlangıç ama ek soyutlama; zaten d3-geo ile ilerleniyor. | Gerek yok (alternatif) |
| MapLibre GL JS (+ react-map-gl) | https://github.com/maplibre/maplibre-gl-js · https://github.com/visgl/react-map-gl | BSD-3 / MIT | 12k★ / 8,5k★, çok aktif | ~250 KB+ gzip, WebGL | Gerçek kaydırmalı/yakınlaştırmalı sokak haritası. Statik 3 il dashboard'u için ağır; harici tile sunucusuna bağımlı. | Gerek yok (ileride "gerçek harita" istenirse) |
| OpenFreeMap (tile/stil) | https://openfreemap.org/ · https://github.com/hyperknot/openfreemap | Açık kaynak; veri OSM (ODbL, atıf zorunlu) | Aktif | — | API anahtarı, kayıt, çerez yok; limitsiz. Stil URL: `https://tiles.openfreemap.org/styles/positron` (sade, kurumsal görünüm). MapLibre seçilirse en iyi ücretsiz kaynak. | Opsiyonel (MapLibre ile) |
| Protomaps basemaps | https://github.com/protomaps/basemaps | BSD/ODbL | Aktif | — | Tek PMTiles dosyasını kendin barındırırsın; statik hosting ile çalışır ama kurulum işi fazla. | Gerek yok |

**Öneri:** Temiz, statik bir choropleth + kooperatif işaretçileri için **d3-geo + GeoJSON (SVG)**. Hafif, anahtarsız, tamamen tema renkleriyle stillenir, link olarak paylaşınca dış servise bağımlı değil. (Not: CARTO basemap'leri ticari kullanımda lisans gerektirir — Boyner için kullanılmamalı.)

---

## 3. Grafik / veri görselleştirme

| Ad | Link | Lisans | Değerlendirme | Öneri |
|----|------|--------|---------------|-------|
| recharts (kurulu) | https://github.com/recharts/recharts | MIT | 27,8k★, çok aktif. shadcn `chart.tsx` sarmalayıcısı zaten projede (`src/app/components/ui/chart.tsx`) — tema renkleri, tooltip, legend hazır. Bar, area, radar (skor kartı için), pie hepsi var. | Mevcut olan yeterli |
| shadcn chart örnekleri | https://ui.shadcn.com/charts | MIT | recharts tabanlı hazır grafik tarifleri (radar, radial, stacked bar); kopyala-yapıştır, yeni bağımlılık yok. | Opsiyonel (kaynak olarak) |
| visx | https://github.com/airbnb/visx | MIT | 21k★, React 18/19. Düşük seviyeli; recharts varken fazla iş. | Gerek yok |
| nivo | https://github.com/plouc/nivo | MIT | 14k★, `@nivo/geo` choropleth içerir ama ikinci bir grafik sistemi ve ek ~100 KB+ getirir. | Gerek yok |
| chart.js / react-chartjs-2 (kurulu) | — | MIT | Kodda kullanılmıyor; recharts ile çakışıyor. | Kaldırılabilir |

---

## 4. Kurumsal dashboard arayüzü ve font

| Ad | Link | Lisans | Değerlendirme | Öneri |
|----|------|--------|---------------|-------|
| shadcn/ui blocks (dashboard-01, sidebar vb.) | https://ui.shadcn.com/blocks | MIT | 129k★. Projedeki bileşenlerle aynı sistem; KPI kartı, sidebar, data table düzenleri için referans. Projede `components.json` yok (Figma Make), bu yüzden CLI yerine kodu elle kopyalamak daha güvenli. | Opsiyonel (referans) |
| Tremor (`@tremor/react`) | https://github.com/tremorlabs/tremor | Apache-2.0 | v3 Tailwind v3 için yazılmış; projede Tailwind v4 var. Repo Ekim 2025'ten beri sessiz. Yeni "Tremor Raw" kopyala-yapıştır bileşenler fikir verebilir. | Gerek yok |
| Inter (rsms) via Fontsource | https://github.com/rsms/inter · https://fontsource.org/fonts/inter | OFL-1.1 | Şu an Google Fonts'tan yükleniyor; `@fontsource-variable/inter` ile pakete gömülür (Türkçe karakterler dahil). | **Kur**: `npm i @fontsource-variable/inter` |
| IBM Plex Sans | https://github.com/IBM/plex | OFL-1.1 | 11,8k★, aktif. Daha "kurumsal/teknik" görünüm isteniyorsa Inter'e alternatif; `tabular-nums` rakamlar metrik kartlarında güzel durur. | Opsiyonel: `npm i @fontsource/ibm-plex-sans` |
| lucide-react (kurulu) | — | ISC | İkon ihtiyacını karşılıyor; MUI ikonlarına gerek yok. | Mevcut olan yeterli |

---

## 5. Linkle paylaşım (statik Vite build)

Ön koşul: `npm run build` → `dist/` klasörü. Projede `base: './'` ve hash routing var; aşağıdaki **tüm seçeneklerde ek ayar gerekmez** (alt klasörde de, kök dizinde de çalışır).

| Seçenek | Hesap? | Adımlar | Not | Öneri |
|---------|--------|---------|-----|-------|
| **Netlify Drop** | Gerekmez (kalıcı olması için ücretsiz hesapla "claim" etmek gerekir) | 1) `npm run build` 2) https://app.netlify.com/drop 3) `dist` klasörünü sürükle → anında `*.netlify.app` linki | En hızlısı. Hesapsız yayınlar geçicidir; kalıcı link için hesap açıp siteyi sahiplen. | **Kur/Kullan** |
| Cloudflare Pages | Ücretsiz hesap gerekir | Panelden "Upload assets" ile `dist` yükle **veya** `npx wrangler pages deploy dist` | Hızlı CDN, sınırsız bant genişliği; şifre koruması için Cloudflare Access (ücretsiz katman) eklenebilir. | Opsiyonel |
| Vercel | Ücretsiz hesap gerekir | `npx vercel` (ilk seferde giriş ister) → `npx vercel --prod` | Git bağlanırsa her push'ta otomatik yayın. | Opsiyonel |
| GitHub Pages | GitHub hesabı + repo | Repo → Settings → Pages → "GitHub Actions"; Vite'ın resmi `deploy.yml` örneği | Ücretsiz planda **repo public olmalı** → kurum içi veri için uygun olmayabilir. | Opsiyonel |

> Dikkat: Bu yöntemlerin hepsi linki bilen herkese açıktır. Kooperatif/tedarikçi verileri hassassa Cloudflare Access veya Netlify şifre koruması (ücretli) düşünülmeli — **kullanıcının kararı**.

---

## 6. Claude Code yardımcıları

| Ad | Link | Lisans | Ne yapar | Kurulum | Öneri |
|----|------|--------|----------|---------|-------|
| **anthropics/skills** (resmi) — `frontend-design` | https://github.com/anthropics/skills/tree/main/skills/frontend-design | Apache-2.0 | Arayüz için estetik yön, tipografi, "şablon gibi görünmeyen" tasarım rehberi. Aynı pakette `webapp-testing` (Playwright ile yerel uygulamayı test), `theme-factory`, `brand-guidelines` da var. 203k★. | Claude Code içinde: `/plugin marketplace add anthropics/skills` → `/plugin install example-skills@anthropic-agent-skills` | **Kur** |
| **Figma MCP server** (resmi, Figma) | https://github.com/figma/mcp-server-guide | Figma hizmet şartları | Figma çerçevesinden kod üretme, tasarım değişkenlerini (renk/boşluk/tipografi) okuma, Code Connect. Proje Figma Make'ten geldiği için tasarım ↔ kod senkronu kolaylaşır. **Kısıt:** Starter planı veya View/Collab koltuğu ayda yalnızca 6 araç çağrısı; Dev/Full koltuk (Professional+) gerekir. Figma hesabıyla OAuth girişi ister. | Önerilen: `claude plugin install figma@claude-plugins-official` · Alternatif (yalnızca MCP): `claude mcp add --transport http figma https://mcp.figma.com/mcp` → sonra Claude Code'da `/mcp` ile Figma'ya giriş | Opsiyonel (Figma koltuğuna bağlı) |
| GLips/Figma-Context-MCP ("Framelink") | https://github.com/GLips/Figma-Context-MCP | MIT | Topluluk MCP'si, Figma REST API'si üzerinden düzen verisi verir; 16k★. Kişisel Figma API token'ı gerektirir. Resmi sunucu varken gerek yok. | — | Gerek yok |

---

## Kullanıcının karar vermesi gerekenler

1. **Paylaşım hesabı:** Netlify Drop hesapsız çalışır ama link geçicidir; kalıcı link için Netlify (veya Cloudflare/Vercel) ücretsiz hesabı açılmalı. Verinin herkese açık link olarak paylaşılması uygun mu?
2. **Figma MCP:** Figma Dev/Full koltuğu var mı? Yoksa aylık 6 çağrı limiti pratikte işe yaramaz.
3. **Plugin kurulumu:** `/plugin` komutları kullanıcının Claude Code ayarlarını değiştirir; kullanıcı kendisi çalıştırmalı veya onay vermeli.
4. **İlçe düzeyi harita** gerekli mi? Gerekirse geoBoundaries (ODbL/CC BY-SA, atıf zorunlu) ve dosya küçültme işi eklenir.
