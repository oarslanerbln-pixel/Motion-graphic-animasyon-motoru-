// Kızılyıldız × Trabzonspor · UEFA Konferans Ligi lig aşaması 6. (son) hafta · 17 Aralık 2026 Perşembe 23:00 TSİ · Rajko Mitić (Marakana), Belgrad
// KIRK SEKİZ v2 · stil: yayin. TEST (ilk 3 bölüm). Kaynaklar: Sabah/TRT (saat, kanal), Yeniçağ/A Spor/Fotomaç (puan durumu 5. hafta sonrası),
// Sporkolik (Iberia 0-1 Kızılyıldız, Abu Fani 60'), Posta/DHA (Trabzonspor 2-0 Jablonec: Onuachu 34', Fabinho 90+2 pen.).
window.EP = {
  id: 'ks_ts',
  single: true,
  brand: 'KIRK SEKİZ',
  kicker: 'UEFA KONFERANS LİGİ · 6. HAFTA',
  infoLine: '17 ARALIK · 23:00 TSİ · BELGRAD',
  wish: 'MAÇTAN SONRA BİRLİKTE BAKALIM', wishWord: 'birlikte',
  home: { name: 'TRABZONSPOR', short: 'TS', c1: '#7B1E3B', c2: '#5BB4E5', ring: '#5BB4E5' },
  away: { name: 'KIZILYILDIZ', lines: ['KIZILYILDIZ'], short: 'KZY', c1: '#D7192E', c2: '#FFFFFF', ring: '#FF4A5A' },
  spk: { A: { name: 'ANALİST', col: '#7FE3FF' }, T: { name: 'TRİBÜN', col: '#F4C653' } },
  rate: 5.6, gap: 0.3, lead: 0.6, tail: 2.0,

  segs: [
    { spk: 'T', text: 'Son maç, son düdük. Trabzonspor\'un Avrupa\'daki kaderi Belgrad\'da yazılacak.' },
    { spk: 'A', text: 'Perşembe gecesi, Marakana. Rakip Kızılyıldız. Saat yirmi üç.' },
    { spk: 'A', text: 'Trabzonspor beş maçta on iki puan topladı. Şu an üçüncü sırada.' },
    { spk: 'A', text: 'Kazanırsa puanı on beş olur ve ilk sekiz garanti. Doğrudan son on altı!' },
    { spk: 'A', text: 'Berabere kalırsa? O zaman gözler diğer maçlarda, hesap makineleri devrede.' },
    { spk: 'A', text: 'Peki Kızılyıldız kim? Sırbistan\'ın en büyük kulübü, Avrupa şampiyonluğu olan bir dev.' },
    { spk: 'A', text: 'Bu sezon beş maçta sekiz puan topladılar. Şu an on altıncılar.' },
    { spk: 'A', text: 'Son maçta Tiflis\'te bir sıfır kazandılar. Golü Abu Fani attı.' },
    { spk: 'T', text: 'Ve Marakana! Avrupa\'nın en gürültülü statlarından biri. Orada sessizlik yok!' },
  ],

  // TTS paragraf grupları için (eski motor bu testte kullanılmıyor)
  scenes: [
    { type: 'intro', seg: [0, 1] },
    { type: 'card', seg: [2, 4] },
    { type: 'form', seg: [5, 8] },
  ],

  v2: [
    { k: 'hook',   seg: [0, 1], big: ['SON MAÇ', 'SON DÜDÜK'], bigKeys: ['son', 'düdük'], sub: 'MARAKANA · PERŞEMBE 23:00', img: 'belgrad.jpg' },
    { k: 'stakes', seg: [2, 4], pts: 12, rank: 3, win: 15, draw: 13, games: 5 },
    { k: 'rival',  seg: [5, 8], img: 'marakana.jpg', imgs: [[5, 'marakana.jpg'], [6, 'rakip_oyuncu.jpg'], [8, 'marakana.jpg']], name: 'KIZILYILDIZ', key: 'kızılyıldız', facts: ['1991 AVRUPA ŞAMPİYONU', '5 MAÇ · 8 PUAN · 16.', "SON MAÇ: 1-0 TİFLİS", 'MARAKANA'] },
  ],
};
