# YouTube yükleme paketi — PSG × Galatasaray (KIRK SEKİZ v2 · yayın grafiği + 3D taktik)

Maç: 27 Ocak 2027 Çarşamba, 23:00 TSİ, Parc des Princes, Paris · UEFA Şampiyonlar Ligi lig aşaması 8. (son) hafta.
**Hazırlık 15.12.2026; sayılar ve eksikler artık şablon (futbol/data/psg_gs_guncel.json). Feyenoord maçından (19 Ocak) sonra, 24–25 Ocak'ta:**
```bash
python3 futbol/guncel.py --ep psg_gs
```
`out/psg_gs/guncel_rapor.md`'yi oku. Ayrıca şunları kontrol et:
- **SENARYO ÇAKIŞMASI:** 15.12'de Davinson Sánchez cezalı görünüyor (iki kaynak). Ceza PSG maçına da uzanıyorsa "uzun eşitlik" 3D oyunundaki `h:SÁNCHEZ` ve muhtemel 11 değişmeli.
- Rafael Leão (GS, sakat) iki kaynakta geçti; kulüp sitesinden teyit et.
- Muhtemel 11 hâlâ elle girilen bir ön tahmin.

Rapor doğruysa `--onayla`, ardından raporun verdiği `tts_gemini.py --only …` komutu, sonra mix, srt ve `out/psg_gs/rr.sh`. Süre değişirse rr.sh'teki kesit sınırlarını `public/psg_gs/ep.json` bölüm başlangıçlarına göre güncelle. Hava, maça 16 gün kala otomatik gelir (seg 22 + tribün kartı).

## Yayın planı
| Ne | Dosya | Planlanan yayın (TSİ) |
|---|---|---|
| Uzun video | `kirksekiz_psg-gs_yayin_1920x1080.mp4` (2:20) | **25 Ocak Pazartesi 21:00** |
| Short 1 · Son durak Paris | `kirksekiz_psg-gs_kesit1_1080x1920.mp4` | 26 Ocak 12:00 |
| Short 2 · Avrupa şampiyonundan puan nasıl çıkar? (3D taktik) | `kirksekiz_psg-gs_kesit2_1080x1920.mp4` | 26 Ocak 19:00 |
| Short 3 · 3 kilit isim + deplasman tribünü | `kirksekiz_psg-gs_kesit3_1080x1920.mp4` | 27 Ocak 12:00 |

Küçük resim: `thumbnail_1280x720.jpg` · Altyazı: `psg_gs.tr.srt`

## 1) Uzun video
**Başlık:** `PSG – Galatasaray: Son durak Paris, Aslan kükrer mi? | Maç önü analiz`
Alternatif: `Üst üste iki kez Avrupa şampiyonu PSG'den puan nasıl çıkar? | Galatasaray maç önü`

**Açıklama:**
```
Şampiyonlar Ligi lig aşamasının son haftası: Galatasaray çarşamba 23:00'te Parc des Princes'te Paris Saint-Germain'e konuk oluyor. Rakip Avrupa'nın son iki şampiyonu. Barış Alper ve Osimhen'in yokluğunda Aslan Paris'ten puan çıkarabilir mi? Neden önemli, rakip kim, plan ne, kilit isimler kimler? Hepsi 2,5 dakikada.

00:00 Giriş ve neden önemli?
00:25 Rakibi tanı: PSG
00:34 Rakamlar ne diyor?
00:46 Asıl ilginç kısım
00:57 Plan: Paris'ten puan nasıl çıkar?
01:16 3 kilit isim
01:33 Tribün
01:46 Denge ve kim nasıl oynarsa
02:09 Kapanış

📌 Skor tahminini yorumlara yaz; maçtan sonra birlikte bakalım.

KIRK SEKİZ: maç önü, tarafsız taktik analiz. Avrupa geceleri ve Milli Takım.
🔔 Abone ol: https://youtube.com/@kirksekiz48?sub_confirmation=1

ℹ️ Muhtemel 11 basın tahminidir; resmî kadro maç günü açıklanır. Analizlerimiz Elo gücü, güncel form ve maç bağlamını birleştiren bir modelle desteklenir; oran ya da bahis tavsiyesi değildir.
🎙️ Seslendirme, müzik ve görseller yapay zekâ ile üretilmiştir. 3D taktik animasyonları kanala özeldir; kulüp logosu veya maç görüntüsü kullanılmamıştır.

Kaynaklar: UEFA.com · Mackolik · Milli Gazete · Sporx · Yeni Şafak · Sofascore

#Galatasaray #PSG #ŞampiyonlarLigi #MaçÖnü #ParcDesPrinces #Cimbom
```
**Etiketler:** galatasaray, psg, paris saint-germain, psg galatasaray, şampiyonlar ligi, uefa şampiyonlar ligi, parc des princes, maç önü analiz, uğurcan çakır, torreira, yunus akgün, deniz gül, okan buruk, luis enrique, cimbom, aslan, kırk sekiz

## 2) Shorts
Her açıklamanın sonuna: `Tam analiz kanalda 👉 @kirksekiz48` · "İlgili video": uzun video.

| Short | Başlık | Açıklama |
|---|---|---|
| 1 | `Son hafta, son durak: Paris. Aslan kükrer mi? 🦁 #shorts` | `PSG maçı çarşamba 23:00, Parc des Princes. Skorun ne? 👇` |
| 2 | `Üst üste 2 kez Avrupa şampiyonu: PSG'den puan nasıl çıkar? (3D taktik) 🟡🔴 #shorts` | `Sıkı blok, hızlı çıkış, Deniz Gül: üç adımda plan.` |
| 3 | `PSG maçının 3 kilit ismi 🟡🔴 #shorts` | `Torreira, Yunus Akgün, Uğurcan Çakır ve Paris'teki sarı-kırmızı köşe.` |

## Studio ayarları
Kategori Spor · Dil Türkçe · Çocuklar için değil · **Değiştirilmiş veya sentetik içerik: Evet** · Oynatma listesi: "Maç Önü · Tam Analiz" + "Galatasaray · Avrupa" (Shorts: "48 Saniyede Maç Önü (Shorts)").

## Küçük resim komutu
```
node futbol/brand/thumb.mjs --team gs --style vurus --img out/psg_gs/th_src.jpg --l4 "ÇARŞAMBA 23:00 · PARİS" --l1 "SON DURAK" --b1 "#FDB912" --f1 "#0A0A0A" --l2 "ASLAN PARİS'TE!" --b2 "#A90432" --f2 "#FFFFFF" --bd1 "2×" --bd2 "ŞAMPİYONA KARŞI" --bc "#0A1F44" --bf "#FFFFFF" --l3 "PSG × GALATASARAY" --hc "#FDB912" --ac "#A90432"
```
(`th_src.jpg` = `futbol/assets/broll/psg_gs/aslan_thumb.jpg`)
