# Motion Graphic Animasyon Motoru — Proje Hafızası

Bu repo, Türkçe seslendirmeli içeriklerden sese senkron, premium animasyon videoları üretmek içindir.
Tüm stil, teknik ve üretim hattı ayrıntıları: @docs/STIL_KITI.md

## Her oturumda geçerli kurallar (özet)
- SFX yok. Yalnızca seslendirme + yumuşak müzik yatağı. Ses her zaman önde (müzik konuşmada ≈0.13, aralarda ≈0.34; master `loudnorm=I=-14:TP=-1.2`).
- Türkçe karakterler (İ ı ş ğ Â) kusursuz: yerel `@fontsource`, `latin` + `latin-ext`.
- 30 fps, 1,5× süpersampling + lanczos. Karaoke altyazı, alt bant y≈1640, en fazla 2 satır.
- Kullanıcı izleyip onaylamadan "mükemmel" deme; kontrol noktalarını belirt.
- Ebru ve Kum stilleri kullanılmaz.

## Onaylı 7 stil
A 3D Işık Heykeli (Neon Partikül) · 02 Tek Çizgi · 04 Kâğıt Katmanlar · 05 Gölge Oyunu ·
06 Kutsal Geometri · 07 İpek Çizgiler · 08 Kinetik Tipografi

## Platformlar ve çıktı
| Platform | Format | Not |
|---|---|---|
| YouTube (uzun) | 1920×1080 yatay | Bölüm/belgesel/podcast |
| YouTube Shorts | 1080×1920 dikey | ≤60 sn |
| TikTok | 1080×1920 dikey | Altyazı ve önemli öğeler alt/sağ arayüz alanından uzak |
| Instagram Reels | 1080×1920 dikey | Kapak için 4:5 ortada güvenli alan |

Dosya adı: `<kanal>_<bölüm>_<stil>_<format>.mp4` — müzikli ve müziksiz iki versiyon.

## Stil ↔ kanal eşleşmesi (henüz kesinleşmedi — öneri)
- Kutsal Geometri → Tercüman-ı Ahval
- İpek Çizgiler veya 3D Partikül → Podcast
- Kinetik Tipografi → Reels / alıntılar
- Gölge Oyunu → Bizim Hikayemiz
- Tek Çizgi → WeltRadar
- Kâğıt Katmanlar → Gerçek mi Efsane mi

Kesinleşen eşleşmeleri bu tabloya işle.

## Futbol maç önü kanalı: KIRK SEKİZ (48)
- **v2 YÖN (kullanıcı kararı 08.12.2026): `docs/KIRKSEKIZ_V2.md` önce okunur.** v1 akademik ve dar kitleliydi; v2: samimi ve vurucu anlatı (6–12 kelimelik cümle, "neden önemli", tek "vay be" bilgisi, TRİBÜN 3 kez), hızlı kurgu (≤5 sn görüntü, vuruşta kesme), maç gecesi editoryal görsel dil, Remotion + mevcut taktik motoru + Flow/Veo klipleri (kullanıcı üretir) + Gemini görsel + Lyria. **v2 ses (kullanıcı seçimi 14.12, 08.12 seçiminin yerine):** Charon, model `gemini-3.8-flash-tts`, talimatsız (`--model gemini-3.8-flash-tts --no-style`; 3.8 Flash her talimatı sesli okur, ton metinle yönlendirilir). **Stil (14.12):** Remotion `look: 'yayin'` (yayın grafiği). Müzik `futbol/assets/muzik/v2_b_hiphop.mp3` (modern hip-hop/sinematik, 85 BPM; yatak3 "çocuk müziği gibi" bulundu). Akış: `tts_gemini.py --ep <ep> --voice Charon --model gemini-3.8-flash-tts --no-style` → `mix.py --music futbol/assets/muzik/v2_b_hiphop.mp3` → klipler (`render.mjs --clean 1 --t0 --t1 --theme stadyum`) → `futbol/remotion/prep.mjs` → `npx remotion render src/index.ts Bolum --props='{"ep":"<ep>","look":"yayin"}'` + dikey Shorts `Kesit` (from/to).
- **Kulüp kimliği (kullanıcı kararı 15.12):** küçük resim ve görsellerde Türk temsilcisinin simgesi ve renkleri öne çıkar: BJK kartal + siyah-beyaz, GS aslan + sarı-kırmızı, FB kanarya + sarı-lacivert, TS Karadeniz fırtınası + bordo-mavi. Yalnızca gerçek hayvan fotoğrafı kullanılır, arma ya da stilize amblem kullanılmaz. Küçük resim `thumb.mjs --team <kulüp> --style vurus` ile yapılır: heyecanlı ama tarafsız metin. Ayrıntı: `docs/KIRKSEKIZ_V2.md` §6d.
- **Maç öncesi güncelleme (15.12):** sayılar/eksikler/hava şablon + `futbol/data/<ep>_guncel.json`; yayından 2–3 gün önce `python3 futbol/guncel.py --ep <ep>` → raporu kontrol → `--onayla` → `--only` seslendirme → render. Ekranda `stats` bölümü (karşılıklı sayı çubukları). Ayrıntı: `docs/KIRKSEKIZ_V2.md` §6e.
- **YouTube:** https://youtube.com/@kirksekiz48 (açıldı 29.11.2026). Kurulum rehberi: `docs/youtube/KANAL_KURULUM.md`.
- **Logo (onaylandı 26.11.2026): "İ Noktası"** — Playfair Display 900 serif "48" + altın top; yazı logosu Manrope 800 "KIRK SEKİZ", SEKİZ'deki İ'nin noktası altın top. Palet: fildişi `#F4EFE6`, lacivert `#14213D`, altın `#B08A3E` (videoda koyu zeminde `#D4AF5A`). Üretici: `futbol/brand/brand.html` (`brand.mjs`).
- **Tarafsız:** hiçbir takımın tarafı tutulmaz; "…'a başarılar" yok. Kapanış: "Skor tahminini yorumlara yaz; maçtan sonra birlikte bakalım."
- **Karizma:** TRİBÜN o bölümün Türk temsilcisinin taraftar sesi ("Haydi Kara Kartal, tarihinden al gücünü!"); her kulübe eşit doz, kulüpler birbirine karşı konumlanmaz. Banka: `docs/KANAL_FUTBOL.md` §9.
- **Format:** yatay uzun bölüm + dikey fragman (uzuna yönlendirir). **Analiz:** model arka planda (`futbol/model/`), ekranda/seste yüzde ve oran yok; anlatım "kim nasıl oynarsa avantajı alır".
- **Müzik (kullanıcı kararı 29.11.2026, 26.11'deki "müzik yok" kararının yerine):** yormayan, estetik müzik yatağı. Google Lyria (`lyria-3-pro-preview`, Gemini anahtarıyla) üretir: seçilen parça `futbol/assets/muzik/yatak3.mp3` (≈104 BPM, kesik yaylılar + ince ritim, sinematik ama sakin; kullanıcı seçimi 29.11); istem `docs/KANAL_FUTBOL.md` §Müzik. Miks: `python3 futbol/mix.py --ep <ep> --music futbol/assets/muzik/yatak3.mp3` (fragmanda `--music-start 48`: sessiz girişi atlar) (konuşmada ≈0.13, aralarda ≈0.34). Yüklenecek ana dosya müzikli; müziksiz sürüm de üretilir.
- **Ara görseller:** Gemini 3 Pro Image (`gemini-3-pro-image-preview`, 2K) ile şehir, alttan stadyum, ikili mücadele ve tribün görselleri; sahne `photo` (yavaş kamera hareketi, fildişi altyazı alanı). Kural: gerçek oyuncu, kulüp arması, spor markası ve UEFA topu yok; yüzler seçilemez.
- **Ses: Gemini TTS, tek anlatıcı Charon** (`futbol/tts_gemini.py --voice Charon`, model `gemini-2.5-pro-preview-tts`, doğal yorumcu tonu; **paragraf kipi** `--para scene` (fragman `--para all`): sahne sahne tek seferde okutulur, duraklamalardan cümlelere bölünür; kullanıcı kararı 29.11). Veri dosyasında `single: true`. Anahtar ortamın network secret'ı (`x-goog-api-key`). Yedek: Chatterbox (`tts_chatterbox.py`).
Strateji, bölüm şablonu ve üretim hattı: `docs/KANAL_FUTBOL.md` · Motor: `futbol/` (09 Taktik Tahta, video teması `fildisi`: fildişi editoryal zemin, koyu yeşil saha, Subbuteo figürler). Taktik sahnesi veri dosyasındaki `beats` listesinden kurulur; kapanış yazısı `EP.wish` (sabit metin yok).
Python Playwright yok; önizleme/render Node ile: `node futbol/prev.mjs`, `node futbol/render.mjs`.
