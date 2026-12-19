// Galatasaray × Feyenoord · UEFA Şampiyonlar Ligi lig aşaması 7. hafta · 19 Ocak 2027 Salı 20:45 TSİ · RAMS Park, İstanbul
// KIRK SEKİZ v2 · stil: yayin · ses: gemini-3.8-flash-tts Charon (talimatsız). Hazırlık 14.12.2026 — maç haftası (16–17 Ocak) kadro/sakatlık/hava güncellenecek.
// Kaynaklar: Akşam/Milli Gazete (tarih, saat, stat), Sporx/Yeniçağ (6. hafta puan durumu: GS 10 puan, 12. sıra), Cumhuriyet/Haberler (Feyenoord: 3 puan, Viking deplasmanı yenilgisi, van Bronckhorst),
// Haber Kenti/Sporkolik (AEK 3-3: Torreira 41', Barış Alper 49' 69'; ilk 11), Süper Haber/Sahadan (Barış Alper kırmızı kart: Feyenoord ve PSG'de yok), Osimhen sakat.
// Şablon: G = futbol/data/gs_fey_guncel.json (guncel.py --onayla). Maç haftası yeniden çalıştırılır.
const G = window.G; if (!G) throw new Error('gs_fey_guncel.json yok: python3 futbol/guncel.py --ep gs_fey, sonra --onayla');
const { sz, sira } = window.TR, tr = G.tr, rk = G.rakip;
const KISA = { 'Victor Osimhen': 'Osimhen', 'Barış Alper Yılmaz': 'Barış Alper', 'Rafael Leao': 'Leão', 'Rafael Leão': 'Leão' };
const EKS = window.TR.eksik(tr.eksikler, KISA, 3), REKS = window.TR.eksik(rk.eksikler, KISA, 2);
const HAVA = G.hava && G.hava.durum === 'tahmin' ? G.hava : null;
const FARK = rk.turnuva_puan - tr.turnuva_puan;
window.EP = {
  id: 'gs_fey',
  single: true,
  brand: 'KIRK SEKİZ',
  kicker: 'UEFA ŞAMPİYONLAR LİGİ · 7. HAFTA',
  infoLine: '19 OCAK · 20:45 TSİ · İSTANBUL',
  wish: 'MAÇTAN SONRA BİRLİKTE BAKALIM', wishWord: 'birlikte',
  home: { name: 'GALATASARAY', short: 'GS', c1: '#A90432', c2: '#FDB912', ring: '#FDB912', kit: { c1: '#B3123A', c2: '#FDB912' } },
  away: { name: 'FEYENOORD', lines: ['FEYENOORD'], short: 'FEY', c1: '#E2001A', c2: '#FFFFFF', ring: '#FF5A66', kit: { c1: '#F2F2F2', c2: '#E2001A' } },
  spk: { A: { name: 'ANALİST', col: '#7FE3FF' }, T: { name: 'TRİBÜN', col: '#F4C653' } },
  mac: { tarih: '2027-01-19', saat: '20:45', utc: 3, sehir: 'İstanbul', lat: 41.1034, lon: 28.9906,
    turnuva: 'UEFA Şampiyonlar Ligi 2026-27 lig aşaması, 7. hafta', tr: 'Galatasaray', rakip: 'Feyenoord' },
  rate: 5.6, gap: 0.3, lead: 0.6, tail: 2.0,

  segs: [
    { spk: 'T', text: 'Golcüler yok. Galatasaray, Feyenoord karşısında golü nereden bulacak?' },
    { spk: 'A', text: 'Salı akşamı, RAMS Park. Rakip Hollanda\'dan Feyenoord. Saat yirmi kırk beş.' },
    { spk: 'A', text: `Galatasaray ${sz(tr.turnuva_mac)} maçta ${sz(tr.turnuva_puan)} puan topladı. Şu an ${sira(tr.turnuva_sira)} sırada.` },
    { spk: 'A', text: `Kazanırsa puanı ${sz(tr.turnuva_puan + 3)} olur ve ilk sekiz kapısı aralanır. Son maç Paris'te!` },
    { spk: 'A', text: 'Berabere kalırsa? İlk sekiz zorlaşır, ama play-off yine de çok yakın.' },
    { spk: 'A', text: 'Peki Feyenoord ne durumda? Hollanda\'nın köklü devi, ama bu sezon Avrupa\'da zor günlerde.' },
    { spk: 'A', text: `${sz(rk.turnuva_mac)} maçta ${rk.turnuva_puan <= 6 ? 'sadece ' : ''}${sz(rk.turnuva_puan)} puan. Hocaları tanıdık: Beşiktaş'ı da çalıştıran van Bronckhorst.`.replace(/^./, c => c.toLocaleUpperCase('tr-TR')) },
    { spk: 'A', text: `Rakamlara bakalım: Feyenoord ${sz(rk.atilan)} gol attı, ${sz(rk.yenilen)} gol yedi.` },
    { spk: 'T', text: 'Ama dikkat! Kaybedecek bir şeyi olmayan takım, en tehlikeli takımdır.' },
    { spk: 'A', text: 'Şimdi asıl ilginç kısım. Galatasaray bu Şampiyonlar Ligi\'nde on iki gol attı, on iki gol yedi.' },
    { spk: 'T', text: 'Yani Galatasaray maçlarında ortalama dört gol var. Bu takımla sıkılmak imkânsız!' },
    { spk: 'A', text: EKS.n ? `Ama bu maçın büyük sorunu belli: ${EKS.ses}.` : 'İyi haber: kadroda önemli bir eksik yok.' },
    { spk: 'A', text: 'Peki goller nereden gelecek? Üç adımda bakalım.' },
    { spk: 'A', text: 'Birinci adım, Torreira ve Lemina ortada topu kazanacak, oyunun temposunu tutacak.' },
    { spk: 'A', text: 'İkinci adım, Yunus ve Sallai kanatlardan hız katacak, Batrakov arkalarına pası atacak.' },
    { spk: 'A', text: 'Üçüncü adım, ceza sahasında Deniz Gül. Aston Villa\'yı yıkan golü hatırlayın.' },
    { spk: 'A', text: 'Şimdi bu gecenin üç kilit ismine bakalım.' },
    { spk: 'A', text: 'Yunus Akgün: Barış Alper\'in yokluğunda hücumun yükü onun omuzlarında.' },
    { spk: 'A', text: 'Lucas Torreira: Atina\'da attığı golle gösterdi, sadece savunma yapmıyor.' },
    { spk: 'A', text: 'Deniz Gül: Aston Villa maçının kahramanı. Bu gece sahne yine onun olabilir.' },
    { spk: 'A', text: 'Ve RAMS Park. Avrupa gecelerinde bu stat, rakibe nefes aldırmıyor.' },
    { spk: 'T', text: 'Haydi Cimbom, Aslan bu gece kendi evinde kükresin!' },
    { spk: 'A', text: HAVA ? `Maç saatinde İstanbul'da hava ${HAVA.ozet.replace(', ', ' ve ')}, ${sz(HAVA.sicaklik)} derece bekleniyor.` : 'Ocak ortasında İstanbul soğuk olur. Hava tahminini maç haftası güncelleyeceğiz.' },
    { spk: 'A', text: 'Kâğıt üstünde favori belli: Galatasaray. Ama eksikler bu farkı daraltıyor.' },
    { spk: 'T', text: 'Peki kim nasıl oynarsa avantajı alır?' },
    { spk: 'A', text: 'Galatasaray erken golü bulursa, Feyenoord dağılabilir ve gol yağmuru gelebilir.' },
    { spk: 'A', text: 'Ama Feyenoord geride sabredip kontrayla öne geçerse, eksikler çok daha fazla hissedilir.' },
    { spk: 'A', text: 'Skor uzun süre eşit kalırsa, duran toplar ve uzaktan şutlar kilidi açabilir.' },
    { spk: 'A', text: 'Bir sonraki durak: yirmi yedi Ocak, Paris, PSG. O maçı da burada konuşacağız.' },
    { spk: 'T', text: 'Haydi Cimbom, ilk sekiz için son viraj!' },
    { spk: 'T', text: 'Sen ne diyorsun? Skor tahminini yorumlara yaz; maçtan sonra birlikte bakalım.' },
  ],

  // eski motor: klipler (cold, tactic, scenplay) + TTS paragraf grupları
  scenes: [
    { type: 'cold', seg: [0, 1] },
    { type: 'card', seg: [2, 4] },
    { type: 'form', seg: [5, 8] },
    { type: 'intro', seg: [9, 10] },
    { type: 'tactic', seg: [11, 15], formation: '4-2-3-1',
      beats: [
        { k: 'kur',   s: 13, w: 'torreira', focus: 'TORREIRA', label: '1 · ORTA SAHA' },
        { k: 'kanat', s: 14, w: 'yunus', camSeg: true, label: '2 · KANATLAR' },
        { k: 'bitir', s: 15, w: 'ceza', camSeg: true, cutter: 'YUNUS', finisher: 'DENİZ GÜL', cross: 'ceza', arrive: 'deniz', label: '3 · DENİZ GÜL' },
      ] },
    { type: 'players', seg: [16, 19], items: [] },
    { type: 'atmo', seg: [20, 22] },
    { type: 'balance', seg: [23, 23], lean: 0.68 },
    { type: 'scenplay', seg: [24, 27], title: 'KİM NASIL OYNARSA',
      items: [
        { t: 'Erken Galatasaray golü', tab: 'Erken gol', d: 'Feyenoord dağılabilir', adv: 'home', w: 'galatasaray', s: 25,
          play: { ball0: 'h:TORREIRA', steps: [
            { d: 0.9, ball: 'h:BATRAKOV', runs: [['h:YUNUS', [.80, .12]]] },
            { d: 1.0, ball: 'h:YUNUS', runs: [['h:DENİZ GÜL', [.86, .50]], ['a:3', [.88, .44]]], hl: ['h:YUNUS'] },
            { d: 1.0, ball: 'h:DENİZ GÜL', hl: ['h:DENİZ GÜL'] },
            { d: 0.6, shot: 'away', hl: ['h:DENİZ GÜL'] },
          ] } },
        { t: 'Feyenoord kontrası', tab: 'Feyenoord kontrası', d: 'Eksikler daha çok hissedilir', adv: 'away', w: 'ama', s: 26,
          play: { ball0: 'h:LEMINA', steps: [
            { d: 0.8, ball: 'a:6', runs: [['a:6', [.40, .40]]], hl: ['a:6'] },
            { d: 0.9, ball: 'a:9', runs: [['a:9', [.24, .30]], ['a:10', [.20, .52]]] },
            { d: 0.9, ball: 'a:10', hl: ['a:10'] },
            { d: 0.6, shot: 'home', hl: ['a:10'] },
          ] } },
        { t: 'Uzun süre eşitlik', tab: 'Uzun eşitlik', d: 'Duran top ya da uzaktan şut', adv: 'even', w: 'skor', s: 27,
          play: { ball0: 'h:BATRAKOV', steps: [
            { d: 1.0, runs: [['h:TORREIRA', [.70, .45]], ['a:6', [.80, .45]]] },
            { d: 0.8, ball: 'h:TORREIRA', hl: ['h:TORREIRA'] },
            { d: 0.8, q: true },
          ] } },
      ] },
    { type: 'outro', seg: [28, 30] },
  ],

  cold: { q: 'GOLCÜLER YOK',
    play: { ball0: 'h:LEMINA', steps: [
      { d: 1.0, ball: 'h:BATRAKOV', runs: [['h:YUNUS', [.74, .14]], ['a:9', [.50, .40]]] },
      { d: 1.2, ball: 'h:YUNUS', hl: ['h:YUNUS'] },
      { d: 1.0, ball: 'h:DENİZ GÜL', lob: true, runs: [['h:DENİZ GÜL', [.88, .50]], ['a:3', [.89, .44]]], hl: ['h:DENİZ GÜL'] },
    ] } },

  // Taktik3D (Three.js) klipleri: futbol/remotion/t3clips.mjs bölüm zamanına hizalar ve out/clips/<ep>/ altına yazar
  plan3d: { ball0: 'h:UĞURCAN', steps: [
    { s: 11, ball: 'h:SÁNCHEZ' },
    { s: 11, off: 1.8, ball: 'h:LEMINA', runs: [['a:10', [.36, .56]]] },
    { s: 11, off: 3.6, ball: 'h:ABDÜLKERİM' },
    { s: 12, ball: 'h:TORREIRA', runs: [['h:BATRAKOV', [.56, .46]]] },
    { s: 12, off: 2.0, ball: 'h:LEMINA', runs: [['a:7', [.50, .54]]] },
    { s: 13, ball: 'h:TORREIRA', runs: [['h:TORREIRA', [.48, .44]], ['h:LEMINA', [.47, .58]], ['a:7', [.52, .50]]], hl: ['h:TORREIRA', 'h:LEMINA'], zone: { r: [.40, .32, .58, .68], t: 'ORTA SAHA' } },
    { s: 14, ball: 'h:BATRAKOV', runs: [['h:BATRAKOV', [.60, .44]], ['h:YUNUS', [.70, .12]], ['h:SALLAI', [.70, .88]], ['a:4', [.74, .22]]], hl: ['h:BATRAKOV'] },
    { s: 14, off: 2.2, ball: 'h:YUNUS', runs: [['h:YUNUS', [.82, .10]]], hl: ['h:YUNUS'], zone: { r: [.68, .01, .94, .26], t: 'KANAT' } },
    { s: 15, runs: [['h:DENİZ GÜL', [.88, .48]], ['h:SALLAI', [.86, .66]], ['h:BATRAKOV', [.78, .52]], ['a:2', [.90, .58]], ['a:3', [.90, .42]]], hl: ['h:DENİZ GÜL'], zone: { r: [.83, .26, 1.0, .74], t: 'CEZA SAHASI' } },
    { s: 15, off: 1.8, ball: 'h:DENİZ GÜL', lob: true, slow: true, hl: ['h:DENİZ GÜL'], d: 1.0 },
    { d: 0.6, shot: 'away', hl: ['h:DENİZ GÜL'] },
  ] },
  t3: {
    cold: [{ play: 'cold', lead: .6 }],
    plan: [{ play: 'plan3d' }],
    scen: [ { play: 0, s: 25, bar: { score: '0–0', min: 12 } }, { play: 1, s: 26, bar: { score: '0–0', min: 38 } }, { play: 2, s: 27, bar: { score: '0–0', min: 81 } } ],
  },

  v2: [
    { k: 'hook',   seg: [0, 1], big: ['GOLCÜLER', 'YOK'], bigKeys: ['golcüler', 'yok'], sub: 'RAMS PARK · SALI 20:45', clip: 'cold', img: 'istanbul.jpg' },
    { k: 'stakes', seg: [2, 4], pts: tr.turnuva_puan, rank: tr.turnuva_sira, win: tr.turnuva_puan + 3, draw: tr.turnuva_puan + 1, games: tr.turnuva_mac },
    { k: 'rival',  seg: [5, 6], img: 'rotterdam.jpg', imgs: [[5, 'rotterdam.jpg'], [6, 'rakip_oyuncu.jpg']], name: 'FEYENOORD', key: 'feyenoord', facts: [`${rk.turnuva_mac} MAÇ · ${rk.turnuva_puan} PUAN · ${rk.turnuva_sira}.`, 'HOCA: VAN BRONCKHORST'] },
    { k: 'stats',  seg: [7, 8], kick: 'RAKAMLAR NE DİYOR? · ŞAMPİYONLAR LİGİ', src: 'KAYNAK: UEFA · ' + G._toplandi.slice(0, 10).split('-').reverse().join('.'),
      rows: [ { l: 'PUAN', a: tr.turnuva_puan, b: rk.turnuva_puan, s: 7, key: 'rakamlara' },
              { l: 'ATTIĞI GOL', a: tr.atilan, b: rk.atilan, s: 7, key: 'attı' },
              { l: 'YEDİĞİ GOL', a: tr.yenilen, b: rk.yenilen, s: 7, key: 'yedi', az: true } ],
      note: REKS.n ? 'FEYENOORD · ' + REKS.ekran : null, noteS: 8, noteKey: 'kaybedecek' },
    { k: 'wow',    seg: [9, 10], nums: [{ v: 12, u: 'GOL', s: 'ATTI · 12 DE YEDİ', key: 'on' }, { v: 4, u: ' GOL', s: 'MAÇ BAŞI ORTALAMA', pre: '4' }] },
    { k: 'clip',   seg: [11, 15], title: EKS.n ? EKS.ekran : 'GOLLER NEREDEN GELECEK?', steps: [[13, 'ORTA SAHA'], [14, 'KANATLAR'], [15, 'DENİZ GÜL']] },
    { k: 'players', seg: [16, 19], cards: [
      { s: 17, nm: 'YUNUS', img: 'oyuncu1.jpg', stat: 'HÜCUMUN YÜKÜ ONDA', line: 'Barış\'ın yokluğunda sahne onun' },
      { s: 18, nm: 'TORREIRA', img: 'oyuncu2.jpg', stat: "ATİNA'DA 41' GOL", line: 'Sadece savunma yapmıyor' },
      { s: 19, nm: 'DENİZ GÜL', img: 'oyuncu3.jpg', stat: 'VİLLA MAÇININ KAHRAMANI', line: 'Sahne yine onun olabilir' } ] },
    { k: 'crowd',  seg: [20, 22], img: 'tribun.jpg', kick: 'RAMS PARK · TRİBÜN', chant: ['ASLAN', 'KÜKRESİN'], chantKeys: ['aslan', 'kükresin'], wx: HAVA ? `MAÇ SAATİ · ${HAVA.sicaklik}°C · ${HAVA.ozet.toLocaleUpperCase('tr-TR')}` : 'OCAK · SOĞUK · MAÇ HAFTASI GÜNCELLENECEK' },
    { k: 'fav',    seg: [23, 23], fav: 'GALATASARAY', but: 'AMA EKSİKLER FARKI DARALTIYOR' },
    { k: 'clip',   seg: [24, 27], title: 'KİM NASIL OYNARSA', steps: [[25, 'ERKEN GOL'], [26, 'FEYENOORD KONTRASI'], [27, 'UZUN EŞİTLİK']] },
    { k: 'outro',  seg: [28, 30], next: 'SONRAKİ DURAK · PARİS · 27 OCAK', chant: ['HAYDİ', 'CİMBOM'] },
  ],

  lineupNote: 'MUHTEMEL 11 · basın tahmini · maç haftası güncellenecek',
  lineup: [
    { pos: 'KL',  nm: 'UĞURCAN',    x: .05, y: .50 },
    { pos: 'SĞB', nm: 'SINGO',      x: .27, y: .88 },
    { pos: 'STP', nm: 'SÁNCHEZ',    x: .21, y: .63 },
    { pos: 'STP', nm: 'ABDÜLKERİM', x: .21, y: .37 },
    { pos: 'SLB', nm: 'JAKOBS',     x: .27, y: .12 },
    { pos: 'ÖL',  nm: 'TORREIRA',   x: .38, y: .40 },
    { pos: 'ÖL',  nm: 'LEMINA',     x: .38, y: .60 },
    { pos: '10',  nm: 'BATRAKOV',   x: .55, y: .50 },
    { pos: 'SĞK', nm: 'SALLAI',     x: .57, y: .84, run: [.80, .92] },
    { pos: 'SLK', nm: 'YUNUS',      x: .57, y: .16, run: [.80, .08] },
    { pos: 'FV',  nm: 'DENİZ GÜL',  x: .69, y: .50 },
  ],
  passes: [ [5, 6], [6, 7], [7, 9] ],
  opp: [ [.95,.5],[.82,.84],[.85,.62],[.85,.38],[.82,.16],[.72,.62],[.72,.38],[.64,.5],[.58,.80],[.56,.20],[.50,.5] ],
};
