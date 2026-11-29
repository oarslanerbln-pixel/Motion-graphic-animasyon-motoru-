# KIRK SEKİZ — YouTube kanal kurulumu

**SEN** = senin yapman gereken adımlar (Google hesabına giriş, telefon doğrulaması gibi yalnızca kanal sahibinin yapabileceği işler). **HAZIR** = dosya ya da metin hazır, kopyala ve yapıştır.
Toplam süre: ≈20 dakika. Bilgisayardan yapmanı öneririm (YouTube Studio'nun bazı ayarları telefonda yok).

---

## Adım 1: Kanalı aç (SEN, 3 dk)
1. youtube.com → sağ üstte profil → **Kanal oluştur**.
   - Kişisel adınla değil, **marka adıyla** aç: "Özel bir ad kullan" seçeneğini seç.
   - Bu şekilde açılan kanal bir **Marka Hesabı** olur. İleride başka birini yönetici yapabilir, kanalı devredebilirsin; kişisel Gmail adın görünmez.
2. **Ad:** `KIRK SEKİZ`
3. **Kullanıcı adı (handle)**, sırayla dene:
   1. `@kirksekiz`
   2. `@kirksekiz48`
   3. `@48kirksekiz`
   4. `@kirksekizanaliz`

   Hangisi boştaysa onu al ve bana yaz. Açıklamalardaki bağlantıları ona göre güncellerim. Bu ortamdan YouTube'a erişemediğim için hangisinin boş olduğunu kontrol edemiyorum.

## Adım 2: Telefon doğrulaması (SEN, 2 dk)
youtube.com/verify → SMS ile doğrula. Bu adım şart; yapılmazsa:
- **özel küçük resim yüklenemez** (bizim küçük resim şablonu boşa gider),
- 15 dakikadan uzun video yüklenemez,
- canlı yayın açılamaz.

Doğrulamadan sonra özelliklerin açılması bazen 24 saat sürüyor. **Bu yüzden bugün yap**; ilk yayın 6 Aralık'ta.

## Adım 3: Görsel kimlik (HAZIR → SEN yükler)
YouTube Studio → **Özelleştirme → Marka**:
| Alan | Dosya | Not |
|---|---|---|
| Profil resmi | `out/brand/kirksekiz_icon.png` (800×800) | Daire içinde kırpılır, "48" ortada kalıyor |
| Banner | `out/brand/kirksekiz_banner.png` (2560×1440) | Telefon, masaüstü ve TV kırpmalarında kontrol edildi |
| Video filigranı | `out/brand/kirksekiz_watermark.png` | Gösterim zamanı: **Videonun sonu** (ilk saniyelerde açılış sahnesiyle çakışmasın) |

## Adım 4: Kanal açıklaması (HAZIR)
Studio → **Özelleştirme → Temel bilgiler → Açıklama**:
```
KIRK SEKİZ: maçtan 48 saat önce, tarafsız taktik analiz.

Türk takımlarının Avrupa gecelerini (Şampiyonlar Ligi, Avrupa Ligi, Konferans Ligi) ve A Milli Takım maçlarını maçtan iki gün önce analiz ediyoruz: iki takımın planı, kilit oyuncular, tribün ve hava; asıl soru da şu: kim nasıl oynarsa avantajı alır?

Tarafsızız. Her kulübe aynı mesafeden, aynı heyecanla bakıyoruz. Bahis ve oran yok, analiz var.

Her maç için: yatay tam analiz + dikey fragman.
Skor tahminini yorumlara yaz; maçtan sonra birlikte bakalım.

🎙️ Seslendirmeler yapay zekâ ile üretilir. Animasyonlar kanala özeldir; kulüp logosu ve maç görüntüsü kullanılmaz.
```
**Bağlantılar:** şimdilik boş bırak (Instagram/TikTok açılınca eklenir).
**İletişim e-postası:** kanal için ayrı bir adres önerilir. Kişisel adresini burada herkese açık yazma.

## Adım 5: Kanal ayarları (HAZIR → SEN girer)
Studio → **Ayarlar**:
- **Genel:** Para birimi TRY.
- **Kanal → Temel bilgiler:** Ülke **Türkiye**. Anahtar kelimeler:
  ```
  maç önü analiz, taktik analiz, şampiyonlar ligi, avrupa ligi, konferans ligi, galatasaray, fenerbahçe, beşiktaş, trabzonspor, milli takım, muhtemel 11, kırk sekiz
  ```
- **Kanal → Gelişmiş ayarlar:** Kitle **"Hayır, çocuklara özel değil"**.
- **Yükleme varsayılanları** (her videoda otomatik dolar, en çok zaman kazandıran ayar):
  - Kategori: **Spor** · Video dili: **Türkçe** · Altyazı sertifikası: yok
  - **Değiştirilmiş veya sentetik içerik: Evet** (yapay zekâ seslendirme; YouTube'un kuralı)
  - Yorumlar: **Uygunsuz olabilecek yorumları incelemek için beklet**. Tarafsız kanal olduğumuz için taraftar kavgasını süzer.
  - Açıklama şablonu:
  ```
  [Maç ve saat · tek cümle özet]

  [Bölüm zaman damgaları]

  📌 Skor tahminini yorumlara yaz; maçtan sonra birlikte bakalım.

  KIRK SEKİZ: maçtan 48 saat önce, tarafsız taktik analiz. Avrupa geceleri ve Milli Takım.

  ℹ️ Muhtemel 11 basın tahminidir; resmî kadro maç günü açıklanır. Analizlerimiz Elo gücü, güncel form ve maç bağlamını birleştiren bir modelle desteklenir; oran ya da bahis tavsiyesi değildir.
  🎙️ Seslendirme yapay zekâ ile üretilmiştir. Animasyonlar kanala özeldir; kulüp logosu veya maç görüntüsü kullanılmamıştır.
  ```
- **Topluluk → Otomatik filtreler:** Engellenen kelimelere bahis sitesi spamı için şunları ekle: `bahis, bet, kupon, iddaa, casino, telegram`.

## Adım 6: Oynatma listeleri (HAZIR → SEN oluşturur, 5 dk)
Studio → İçerik → Oynatma listeleri → Yeni:
| Liste | Açıklama |
|---|---|
| Maç Önü · Tam Analiz | Tüm uzun bölümler, yeniden eskiye |
| 48 Saniyede Maç Önü (Shorts) | Fragmanlar |
| Galatasaray · Avrupa | |
| Fenerbahçe · Avrupa | |
| Beşiktaş · Avrupa | |
| Trabzonspor · Avrupa | |
| A Milli Takım | Mart 2027 maçlarıyla başlar |

Kulüp listelerini aynı anda aç, sırayla değil. Kanal sayfasında hiçbir kulüp öne çıkmasın.

## Adım 7: Kanal ana sayfası düzeni (SEN, ilk video yüklendikten sonra)
Özelleştirme → Düzen:
- **Abone olmayanlar için kanal fragmanı:** en son fragman (şimdilik GS × AEK fragmanı; her maç güncellenir).
- **Öne çıkan bölümler:** 1) Maç Önü · Tam Analiz 2) Shorts 3) kulüp listeleri.

## Adım 8: İlk yayın (6 Aralık Pazar)
Paket: `docs/youtube/gs_aek.md`. Sıra:
1. **Uzun video**, zamanlanmış yayın 19:30. Küçük resim `out/gs_aek_uzun/thumbnail_1280x720.jpg`, altyazı `out/gs_aek_uzun/gs_aek_uzun.tr.srt`, bitiş ekranı (abone ol + video).
2. **Fragman (Short)**, 30 dk sonra. Shorts düzenleyicide "İlgili video" olarak uzun videoyu seç.
3. Uzun videoya sabitlenmiş yorum: "Skorun ne? 👇 Maçtan sonra birlikte bakalım."

**Dosyaları bilgisayarına almak:** videoları bu sohbette gönderiyorum. İstersen Google Drive'a da koyabilirim; o zaman bilgisayardan doğrudan yükleyebilirsin.

---

## Sonraki aşama (isteğe bağlı): otomatik yükleme
YouTube Data API ile videoları buradan doğrudan "zamanlanmış" olarak yükleyebilirim: başlık, açıklama, etiket, altyazı ve küçük resim dahil. Bunun için:
- **(SEN)** Google Cloud'da bir proje ve OAuth izni (≈10 dk, adım adım yönlendiririm),
- **(onay)** ortamın ağ izinlerine `www.googleapis.com` ve `oauth2.googleapis.com` eklenmesi.

İlk birkaç bölümü elle yüklemeni, sonra otomatiğe geçmeyi öneririm. Böylece Studio'yu tanımış olursun.

## Para kazanma (bilgi)
YouTube İş Ortağı Programı için 12 ayda 1.000 abone ve 4.000 saat izlenme ya da 90 günde 10 milyon Shorts izlenmesi gerekiyor. Yapay zekâ seslendirmesi para kazanmaya engel değil; özgün analiz ve animasyon "yeniden kullanılmış içerik" sayılmaz. Bahis sponsorluğu almıyoruz (kanal kuralı).
