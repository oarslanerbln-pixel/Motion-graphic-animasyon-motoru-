# YouTube yükleme paketi — PSG × Galatasaray (KIRK SEKİZ v2 · yayın grafiği + 3D taktik)

Maç: 27 Ocak 2027 Çarşamba, 23:00 TSİ, Parc des Princes, Paris · UEFA Şampiyonlar Ligi lig aşaması 8. (son) hafta.
**Hazırlık 15.12.2026. Bu bölüm 19 Ocak'taki Galatasaray–Feyenoord maçından ÖNCE yazıldı. Yayından önce (24–25 Ocak) kontrol et:**
- Seg 2–4 ve "Neden önemli?" kartı: 6 maçta 10 puan / 12. sıra, Feyenoord sonucuna göre değişir (7 maç, yeni puan ve sıra).
- Seg 11: "altı maçta on iki gol" Feyenoord maçından sonra değişir.
- Sakatlar ve cezalılar: Barış Alper (ceza), Osimhen (sakatlık). Muhtemel 11 bir ön tahmin.
- PSG: 6. haftada Aston Villa 1-1 doğrulandı. Sıralamayı ("ilk sıralarda") UEFA.com'dan teyit et.
- Hava (seg 22): maç haftası güncellenecek.

Değişen cümleleri `tts_gemini.py --only <n>` ile yeniden üret, sonra mix, srt ve render adımlarını tekrarla.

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
00:43 Asıl ilginç kısım
00:54 Plan: Paris'ten puan nasıl çıkar?
01:14 3 kilit isim
01:31 Tribün
01:43 Denge ve kim nasıl oynarsa
02:06 Kapanış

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
