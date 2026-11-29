// Galatasaray × AEK Atina (deplasman) · UEFA Şampiyonlar Ligi lig aşaması 6. hafta · 8 Aralık 2026 Salı 23:00 TSİ · AEK Arena, Atina
// Hazırlık: 26.11.2026. Yayın T-2 = 6 Aralık. [DOĞRULA] alanlar T-2'de güncellenecek (muhtemel 11, sakatlar, AEK kadrosu).
// Kaynaklar: Fotomaç, Milliyet, A Spor (fikstür); Habertürk, Yeni Şafak (Aston Villa 1-0, Deniz Gül 77', 9 puan).
window.EP = {
  id: 'gs_aek_fragman',
  single: true,   // tek anlatıcı (Gemini 2.5 Pro, doğal yorumcu tonu)
  brand: 'KIRK SEKİZ',   // kanal adı: KIRK SEKİZ (48) — maçtan 48 saat önce
  kicker: 'UEFA ŞAMPİYONLAR LİGİ · 6. HAFTA',
  infoLine: '8 ARALIK · 23:00 TSİ · ATİNA',
  wish: 'MAÇTAN SONRA BİRLİKTE BAKALIM', wishWord: 'birlikte',   // kanal tarafsız
  home: { name: 'GALATASARAY', short: 'GS', c1: '#A90432', c2: '#FDB912', ring: '#FDB912' },
  away: { name: 'AEK ATİNA', lines: ['AEK', 'ATİNA'], short: 'AEK', c1: '#F4C20D', c2: '#111111', ring: '#FFE36E' },
  spk: { A: { name: 'ANALİST', col: '#7FE3FF' }, T: { name: 'TRİBÜN', col: '#F4C653' } },
  rate: 5.6, gap: 0.3, lead: 0.6, tail: 2.0,

  segs: [
    { spk: 'T', text: 'Aslan bu gece Atina\'da kükreyecek mi?' },
    { spk: 'A', text: 'Üç maçlık galibiyet serisindeki Galatasaray, evinde direnen AEK\'e konuk oluyor.' },
    { spk: 'A', text: 'AEK\'in yüksek presi mi, Galatasaray\'ın hızlı çıkışları mı?' },
    { spk: 'T', text: 'Üç kilit isim, ilk yirmi dakika ve kim nasıl oynarsa avantajı alır.' },
    { spk: 'T', text: 'Tam analiz kanalımızda. Uzun videoyu izle, skor tahminini yorumlara yaz!' },
  ],

  scenes: [
    { type: 'cold', seg: [0, 0] },
    { type: 'intro', seg: [1, 1] },
    { type: 'tactic', seg: [2, 2], formation: '4-2-3-1', title: 'PLAN NE?',
      beats: [ { k: 'bitir', s: 2, w: 'aek', camSeg: true, cutter: 'YUNUS', finisher: 'DENİZ GÜL', cross: 'yüksek', arrive: 'hızlı', label: 'PRES Mİ, HIZ MI?' } ] },
    { type: 'players', seg: [3, 3],
      items: [
        { nm: 'TORREIRA', team: 'home', pos: 'ÖL', s: 3, w: 'üç', role: 'Ön libero', ifc: 'Ritmi düşürürse', then: '?' },
        { nm: 'BARIŞ ALPER', team: 'home', pos: 'SĞK', s: 3, w: 'ilk', role: 'Sağ kanat', ifc: 'Hızını konuşturursa', then: '?' },
        { nm: 'DENİZ GÜL', team: 'home', pos: 'FV', s: 3, w: 'kim', role: 'Forvet', ifc: 'Doğru anı yakalarsa', then: '?' },
      ] },
    { type: 'cta', seg: [4, 4], line1: 'TAM ANALİZ', line2: 'KANALDA · UZUN VİDEO', hint: 'aşağıdaki bağlantıdan izle' },
  ],

  // Muhtemel 11 — [DOĞRULA] Aston Villa maçı kadro haberleri çelişkili (Osimhen dizinden ameliyatlı, sağ bek ve forvet belirsiz).
  // Yayından 2 gün önce (6 Aralık) basın tahminleriyle güncellenecek. Forma numarası yazılmaz.
  lineupNote: 'MUHTEMEL 11 · ön tahmin · maç haftası güncellenecek',
  lineup: [
    { pos: 'KL',  nm: 'UĞURCAN',    x: .05, y: .50 },
    { pos: 'SĞB', nm: 'SAĞ BEK',   x: .27, y: .88 },
    { pos: 'STP', nm: 'SÁNCHEZ',    x: .21, y: .63 },
    { pos: 'STP', nm: 'ABDÜLKERİM', x: .21, y: .37 },
    { pos: 'SLB', nm: 'EREN',       x: .27, y: .12 },
    { pos: 'ÖL',  nm: 'TORREIRA',   x: .38, y: .40 },
    { pos: 'ÖL',  nm: 'LEMINA',     x: .38, y: .60 },
    { pos: '10',  nm: 'BATRAKOV',   x: .55, y: .50 },
    { pos: 'SĞK', nm: 'BARIŞ ALPER', x: .57, y: .84, run: [.80, .92] },
    { pos: 'SLK', nm: 'YUNUS',      x: .57, y: .16, run: [.80, .08] },
    { pos: 'FV',  nm: 'DENİZ GÜL',  x: .69, y: .50 },
  ],
  passes: [ [5, 6], [6, 7], [7, 8] ],   // TORREIRA → LEMINA → BATRAKOV → BARIŞ ALPER
  // AEK: kadro tahmini maç haftası; şimdilik isimsiz 4-3-3 yerleşimi
  opp: [ [.95,.5],[.82,.82],[.84,.62],[.84,.38],[.82,.18],[.72,.64],[.72,.36],[.66,.5],[.58,.72],[.58,.28],[.47,.42] ],
  // açılış (cold open): ağır çekim kontra, soru büyük yazıyla — sahne 'cold'
  cold: { q: "ASLAN ATİNA'DA|KÜKREYECEK Mİ?",
    play: { ball0: 'h:LEMINA', steps: [
      { d: 1.0, ball: 'h:BATRAKOV', runs: [['h:YUNUS', [.74, .14]], ['a:9', [.50, .40]]] },
      { d: 1.2, ball: 'h:YUNUS', hl: ['h:YUNUS'] },
      { d: 1.1, runs: [['h:YUNUS', [.84, .30]], ['a:4', [.86, .24]], ['h:DENİZ GÜL', [.84, .50]]], hl: ['h:YUNUS'] },
      { d: 1.0, ball: 'h:DENİZ GÜL', lob: true, runs: [['h:DENİZ GÜL', [.88, .50]], ['a:3', [.89, .44]]], hl: ['h:DENİZ GÜL'] },
    ] } },
};
