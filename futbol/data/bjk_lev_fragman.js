// Beşiktaş × Bayer Leverkusen (deplasman) · UEFA Avrupa Ligi lig aşaması 6. hafta · 10 Aralık 2026 Perşembe 23:00 TSİ · BayArena, Leverkusen
// Hazırlık: 30.11.2026. Yayın T-2 ≈ 8 Aralık. [DOĞRULA] alanlar maç haftası güncellenecek (muhtemel 11, sakatlar, hava).
// Kaynaklar: Fotomaç, Posta (fikstür); Hürriyet, beIN, Teleskor (Hapoel 2-1, Olaitan 75', Orkun 90'); Mackolik (BJK sonuçları);
// Bayer04.de, UEFA, Ajansspor (Leverkusen sonuçları; Dinamo 0-2: Tillman, Quansah); Sporx/A Spor (muhtemel 11, 29.11); Open-Meteo (hava, 11 gün).
window.EP = {
  id: 'bjk_lev_fragman',
  single: true,
  brand: 'KIRK SEKİZ',
  kicker: 'UEFA AVRUPA LİGİ · 6. HAFTA',
  infoLine: '10 ARALIK · 23:00 TSİ · LEVERKUSEN',
  wish: 'MAÇTAN SONRA BİRLİKTE BAKALIM', wishWord: 'birlikte',
  home: { name: 'BEŞİKTAŞ', short: 'BJK', c1: '#1B1B1B', c2: '#F2F2F2', ring: '#BFBFBF' },
  away: { name: 'LEVERKUSEN', lines: ['BAYER', 'LEVERKUSEN'], short: 'B04', c1: '#E32221', c2: '#141414', ring: '#FF5A4E' },
  spk: { A: { name: 'ANALİST', col: '#7FE3FF' }, T: { name: 'TRİBÜN', col: '#F4C653' } },
  rate: 5.6, gap: 0.3, lead: 0.6, tail: 2.0,

  segs: [
    { spk: 'T', text: 'Kara Kartal bu gece Leverkusen\'de kanatlanacak mı?' },
    { spk: 'A', text: 'Beş maçta on üç gol atan Beşiktaş, yalnızca bir gol yiyen Leverkusen\'in konuğu.' },
    { spk: 'A', text: 'Leverkusen\'in topa sahip olması mı, Beşiktaş\'ın hızlı kanatları mı?' },
    { spk: 'T', text: 'Üç kilit isim, ilk yarım saat ve kim nasıl oynarsa avantajı alır.' },
    { spk: 'T', text: 'Tam analiz kanalımızda. Uzun videoyu izle, skor tahminini yorumlara yaz!' },
  ],

  scenes: [
    { type: 'cold', seg: [0, 0] },
    { type: 'intro', seg: [1, 1] },
    { type: 'tactic', seg: [2, 2], formation: '4-2-3-1', title: 'PLAN NE?',
      beats: [ { k: 'bitir', s: 2, w: 'leverkusen', camSeg: true, cutter: 'TROSSARD', finisher: 'VLAHOVİĆ', cross: 'sahip', arrive: 'hızlı', label: 'TOP MU, HIZ MI?' } ] },
    { type: 'players', seg: [3, 3],
      items: [
        { nm: 'ORKUN', team: 'home', pos: '10', s: 3, w: 'üç', role: 'Oyun kurucu', ifc: 'Tempoyu belirlerse', then: '?' },
        { nm: 'OLAITAN', team: 'home', pos: 'SĞK', s: 3, w: 'ilk', role: 'Sağ kanat', ifc: 'Hızını konuşturursa', then: '?' },
        { nm: 'VLAHOVİĆ', team: 'home', pos: 'FV', s: 3, w: 'kim', role: 'Forvet', ifc: 'Doğru anı yakalarsa', then: '?' },
      ] },
    { type: 'cta', seg: [4, 4], line1: 'TAM ANALİZ', line2: 'KANALDA · UZUN VİDEO', hint: 'aşağıdaki bağlantıdan izle' },
  ],

  cold: { q: "KARA KARTAL|KANATLANACAK MI?",
    play: { ball0: 'h:SALİH', steps: [
      { d: 1.0, ball: 'h:ORKUN', runs: [['h:TROSSARD', [.74, .14]], ['a:9', [.50, .40]]] },
      { d: 1.2, ball: 'h:TROSSARD', hl: ['h:TROSSARD'] },
      { d: 1.1, runs: [['h:TROSSARD', [.84, .30]], ['a:4', [.86, .24]], ['h:VLAHOVİĆ', [.84, .50]]], hl: ['h:TROSSARD'] },
      { d: 1.0, ball: 'h:VLAHOVİĆ', lob: true, runs: [['h:VLAHOVİĆ', [.88, .50]], ['a:3', [.89, .44]]], hl: ['h:VLAHOVİĆ'] },
    ] } },

  // Muhtemel 11 — [DOĞRULA] Sporx/A Spor 29.11 derbi tahmini (Agbadou hafif sakat; yerine Djalo olabilir). İkinci ön libero belirsiz.
  lineupNote: 'MUHTEMEL 11 · ön tahmin · maç haftası güncellenecek',
  lineup: [
    { pos: 'KL',  nm: 'NÜBEL',     x: .05, y: .50 },
    { pos: 'SĞB', nm: 'MURILLO',   x: .27, y: .88 },
    { pos: 'STP', nm: 'AGBADOU',   x: .21, y: .63 },
    { pos: 'STP', nm: 'EMİRHAN',   x: .21, y: .37 },
    { pos: 'SLB', nm: 'OUATTARA',  x: .27, y: .12 },
    { pos: 'ÖL',  nm: 'SALİH',     x: .38, y: .40 },
    { pos: 'ÖL',  nm: 'ÖN LİBERO', x: .38, y: .60 },
    { pos: '10',  nm: 'ORKUN',     x: .55, y: .50 },
    { pos: 'SĞK', nm: 'OLAITAN',   x: .57, y: .84, run: [.80, .92] },
    { pos: 'SLK', nm: 'TROSSARD',  x: .57, y: .16, run: [.80, .08] },
    { pos: 'FV',  nm: 'VLAHOVİĆ',  x: .69, y: .50 },
  ],
  passes: [ [6, 5], [5, 7], [7, 8] ],
  // Leverkusen: kadro maç haftası; şimdilik isimsiz 4-2-3-1 yerleşimi
  opp: [ [.95,.5],[.80,.84],[.84,.62],[.84,.38],[.80,.16],[.70,.60],[.70,.40],[.60,.5],[.56,.78],[.56,.22],[.46,.48] ],
};
