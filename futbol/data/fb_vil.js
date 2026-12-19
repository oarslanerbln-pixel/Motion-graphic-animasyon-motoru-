// Fenerbahçe × Villarreal · UEFA Şampiyonlar Ligi lig aşaması 7. hafta · 20 Ocak 2027 Çarşamba 20:45 TSİ · Şükrü Saracoğlu, Kadıköy
// KIRK SEKİZ v2 · stil: yayin · ses: gemini-3.8-flash-tts Charon (talimatsız). Hazırlık 14.12.2026 — maç haftası (17–18 Ocak) kadro/sakatlık/hava güncellenecek.
// Kaynaklar: UEFA maç sayfası (tarih, stat), Cumhuriyet/Milli Gazete (6. hafta: FB 9 puan 17., Villarreal 9 puan 16.; kalan maç Atlético deplasmanı 27 Ocak),
// Cumhuriyet ("Villarreal'den üst üste 6. galibiyet"), Haberler/GDH (4-2 Sabah, Ayoze Pérez 2 gol; Carlos Romero kırmızı kart cezalı),
// Cumhuriyet/Fanatik/Sabah (LASK 2-2: Guendouzi 26', Greenwood 76'; ilk 11). Sonuçlar: 1-1 Roma, 0-6 Aston Villa (d), 2-2 Slavia, 3-2 Liverpool, 1-0 Shakhtar (d, Muriqi).
// Şablon: G = futbol/data/fb_vil_guncel.json (guncel.py --onayla). Maç haftası yeniden çalıştırılır.
const G = window.G; if (!G) throw new Error('fb_vil_guncel.json yok: python3 futbol/guncel.py --ep fb_vil, sonra --onayla');
const { sz, sira } = window.TR, tr = G.tr, rk = G.rakip;
const KISA = { 'Carlos Romero': 'Romero' };
const EKS = window.TR.eksik(tr.eksikler, KISA, 3), REKS = window.TR.eksik(rk.eksikler, KISA, 2);
const HAVA = G.hava && G.hava.durum === 'tahmin' ? G.hava : null;
const FARK = rk.turnuva_puan - tr.turnuva_puan;
window.EP = {
  id: 'fb_vil',
  single: true,
  brand: 'KIRK SEKİZ',
  kicker: 'UEFA ŞAMPİYONLAR LİGİ · 7. HAFTA',
  infoLine: '20 OCAK · 20:45 TSİ · KADIKÖY',
  wish: 'MAÇTAN SONRA BİRLİKTE BAKALIM', wishWord: 'birlikte',
  home: { name: 'FENERBAHÇE', short: 'FB', c1: '#0E1E5B', c2: '#FFED00', ring: '#FFED00', kit: { c1: '#13246B', c2: '#0A1438' } },
  away: { name: 'VILLARREAL', lines: ['VILLARREAL'], short: 'VIL', c1: '#C9A800', c2: '#0B3D91', ring: '#FFE600', kit: { c1: '#FFE14A', c2: '#E8C21C' } },
  spk: { A: { name: 'ANALİST', col: '#7FE3FF' }, T: { name: 'TRİBÜN', col: '#F4C653' } },
  mac: { tarih: '2027-01-20', saat: '20:45', utc: 3, sehir: 'İstanbul', lat: 40.9877, lon: 29.0369,
    turnuva: 'UEFA Şampiyonlar Ligi 2026-27 lig aşaması, 7. hafta', tr: 'Fenerbahçe', rakip: 'Villarreal' },
  rate: 5.6, gap: 0.3, lead: 0.6, tail: 2.0,

  segs: [
    { spk: 'T', text: 'Liverpool\'u yendi, Aston Villa\'da altı gol yedi. Bu gece hangi Fenerbahçe sahada?' },
    { spk: 'A', text: 'Çarşamba akşamı, Kadıköy. Rakip İspanya\'dan Villarreal. Saat yirmi kırk beş.' },
    { spk: 'A', text: `Fenerbahçe ${sz(tr.turnuva_mac)} maçta ${sz(tr.turnuva_puan)} puan topladı. Şu an ${sira(tr.turnuva_sira)} sırada.` },
    { spk: 'A', text: `Kazanırsa puanı ${sz(tr.turnuva_puan + 3)} olur ve play-off bileti neredeyse cebe girer.` },
    { spk: 'A', text: 'Berabere kalırsa? Son maç Madrid\'de, Atlético deplasmanında. İş zora girer.' },
    { spk: 'A', text: 'Peki Villarreal kim? İspanya\'nın Sarı Denizaltısı. Küçük bir şehrin büyük takımı.' },
    { spk: 'A', text: `${sz(rk.turnuva_puan)} puanla ${sira(rk.turnuva_sira)} sıradalar. Ve formdalar: Aralık'ta üst üste altı galibiyet.`.replace(/^./, c => c.toLocaleUpperCase('tr-TR')) },
    { spk: 'A', text: `Rakamlara bakalım: Fenerbahçe ${sz(tr.atilan)} gol attı, ${sz(tr.yenilen)} gol yedi. Villarreal ${sz(rk.yenilen)} gol yedi.` },
    { spk: 'A', text: (EKS.n ? `Fenerbahçe'de eksikler var: ${EKS.ses}` : 'Fenerbahçe\'de önemli bir eksik yok') + (REKS.n ? `. Villarreal'de ${REKS.ses}.` : '.') },
    { spk: 'A', text: 'Şimdi asıl ilginç kısım. Bu Fenerbahçe, Kadıköy\'de Liverpool\'u üç ikiyle yendi.' },
    { spk: 'T', text: 'Aynı takım Birmingham\'da altı gol yedi. Bu takımı tahmin etmek imkânsız!' },
    { spk: 'A', text: 'Ama bir şey belli: Kadıköy\'de üç maç oynadı, hiç kaybetmedi.' },
    { spk: 'A', text: 'Peki Villarreal nasıl aşılır? Üç adımda bakalım.' },
    { spk: 'A', text: 'Birinci adım, Kanté ve İsmail ortada topu kazanacak, rakibe nefes aldırmayacak.' },
    { spk: 'A', text: 'İkinci adım, Guendouzi araya koşacak, Greenwood sağdan içeri kesecek.' },
    { spk: 'A', text: 'Üçüncü adım, ceza sahasında Muriqi. Şahtar deplasmanında galibiyeti getiren golü hatırlayın.' },
    { spk: 'A', text: 'Şimdi bu gecenin üç kilit ismine bakalım.' },
    { spk: 'A', text: 'Matteo Guendouzi: Linz\'de golü attı. Orta sahanın motoru o.' },
    { spk: 'A', text: 'Mason Greenwood: sol ayağıyla her an maçı koparabilir. Linz\'de o da attı.' },
    { spk: 'A', text: 'Vedat Muriqi: hava toplarında rakibin kâbusu. Şahtar\'ı o yıktı.' },
    { spk: 'A', text: 'Ve Kadıköy. Avrupa gecelerinde bu stat deprem gibi sallanır.' },
    { spk: 'T', text: 'Haydi Fener, Kadıköy bu gece yine ayağa kalksın!' },
    { spk: 'A', text: HAVA ? `Maç saatinde İstanbul'da hava ${HAVA.ozet.replace(', ', ' ve ')}, ${sz(HAVA.sicaklik)} derece bekleniyor.` : 'Ocak ortasında İstanbul soğuk olur. Hava tahminini maç haftası güncelleyeceğiz.' },
    { spk: 'A', text: FARK === 0 ? `Kâğıt üstünde tablo belli: iki takım da ${sz(tr.turnuva_puan)} puanda. Ama Kadıköy farkı yaratabilir.` : 'Kâğıt üstünde iki takım başa baş. Ama Kadıköy farkı yaratabilir.' },
    { spk: 'T', text: 'Peki kim nasıl oynarsa avantajı alır?' },
    { spk: 'A', text: 'Fenerbahçe ilk yarım saatte baskı kurarsa, Villarreal\'in pas oyunu dağılabilir.' },
    { spk: 'A', text: 'Ama Villarreal topu ayağında tutup sabrederse, Fenerbahçe geride boşluk verebilir.' },
    { spk: 'A', text: 'Skor uzun süre eşit kalırsa, duran toplar ve Muriqi\'nin kafası kilidi açabilir.' },
    { spk: 'A', text: 'Bir sonraki durak: yirmi yedi Ocak, Madrid, Atlético. O maçı da burada konuşacağız.' },
    { spk: 'T', text: 'Haydi Fener, son iki maç, iki final!' },
    { spk: 'T', text: 'Sen ne diyorsun? Skor tahminini yorumlara yaz; maçtan sonra birlikte bakalım.' },
  ],

  // eski motor: klipler (cold, tactic, scenplay) + TTS paragraf grupları
  scenes: [
    { type: 'cold', seg: [0, 1] },
    { type: 'card', seg: [2, 4] },
    { type: 'form', seg: [5, 8] },
    { type: 'intro', seg: [9, 10] },
    { type: 'tactic', seg: [11, 15], formation: '4-3-3',
      beats: [
        { k: 'kur',   s: 13, w: 'kanté', focus: 'KANTÉ', label: '1 · ORTA SAHA' },
        { k: 'kanat', s: 14, w: 'guendouzi', camSeg: true, label: '2 · ARA KOŞU' },
        { k: 'bitir', s: 15, w: 'ceza', camSeg: true, cutter: 'GREENWOOD', finisher: 'MURIQI', cross: 'ceza', arrive: 'muriqi', label: '3 · MURIQI' },
      ] },
    { type: 'players', seg: [16, 19], items: [] },
    { type: 'atmo', seg: [20, 22] },
    { type: 'balance', seg: [23, 23], lean: 0.52 },
    { type: 'scenplay', seg: [24, 27], title: 'KİM NASIL OYNARSA',
      items: [
        { t: 'Erken Fenerbahçe baskısı', tab: 'Erken baskı', d: 'Villarreal\'in pas oyunu dağılabilir', adv: 'home', w: 'fenerbahçe', s: 25,
          play: { ball0: 'a:6', steps: [
            { d: 0.9, runs: [['h:KANTÉ', [.62, .48]], ['h:İSMAİL', [.62, .62]]], hl: ['h:KANTÉ'] },
            { d: 0.9, ball: 'h:KANTÉ', runs: [['h:GUENDOUZI', [.78, .40]]] },
            { d: 1.0, ball: 'h:GUENDOUZI', runs: [['h:MURIQI', [.86, .50]], ['a:3', [.88, .44]]], hl: ['h:GUENDOUZI'], zone: { r: [.70, .30, .84, .52], t: 'BOŞLUK' } },
            { d: 0.6, shot: 'away', hl: ['h:GUENDOUZI'] },
          ] } },
        { t: 'Villarreal sabrı', tab: 'Villarreal sabrı', d: 'Fenerbahçe geride boşluk verebilir', adv: 'away', w: 'ama', s: 26,
          play: { ball0: 'a:7', steps: [
            { d: 0.9, ball: 'a:6', runs: [['a:6', [.42, .42]]] },
            { d: 0.9, ball: 'a:9', runs: [['a:9', [.24, .30]], ['a:10', [.20, .52]]], hl: ['a:9'] },
            { d: 0.9, ball: 'a:10', hl: ['a:10'] },
            { d: 0.6, shot: 'home', hl: ['a:10'] },
          ] } },
        { t: 'Uzun süre eşitlik', tab: 'Uzun eşitlik', d: 'Duran top ve Muriqi\'nin kafası', adv: 'even', w: 'skor', s: 27,
          play: { ball0: 'h:GREENWOOD', steps: [
            { d: 1.0, runs: [['h:MURIQI', [.88, .50]], ['a:3', [.89, .46]]] },
            { d: 0.9, ball: 'h:MURIQI', lob: true, hl: ['h:MURIQI'] },
            { d: 0.8, q: true },
          ] } },
      ] },
    { type: 'outro', seg: [28, 30] },
  ],

  cold: { q: 'HANGİ FENERBAHÇE?',
    play: { ball0: 'h:KANTÉ', steps: [
      { d: 1.0, ball: 'h:GUENDOUZI', runs: [['h:GREENWOOD', [.74, .84]], ['a:9', [.50, .60]]] },
      { d: 1.2, ball: 'h:GREENWOOD', hl: ['h:GREENWOOD'] },
      { d: 1.0, ball: 'h:MURIQI', lob: true, runs: [['h:MURIQI', [.88, .50]], ['a:3', [.89, .44]]], hl: ['h:MURIQI'] },
    ] } },

  // Taktik3D (Three.js) klipleri: futbol/remotion/t3clips.mjs bölüm zamanına hizalar ve out/clips/<ep>/ altına yazar
  plan3d: { ball0: 'h:EDERSON', steps: [
    { s: 11, ball: 'h:SKRINIAR' },
    { s: 11, off: 1.8, ball: 'h:İSMAİL', runs: [['a:10', [.36, .58]]] },
    { s: 11, off: 3.6, ball: 'h:AKÉ' },
    { s: 12, ball: 'h:KANTÉ', runs: [['h:GUENDOUZI', [.54, .48]]] },
    { s: 12, off: 2.0, ball: 'h:İSMAİL', runs: [['a:7', [.48, .56]]] },
    { s: 13, ball: 'h:KANTÉ', runs: [['h:KANTÉ', [.48, .42]], ['h:İSMAİL', [.47, .60]], ['a:7', [.52, .50]]], hl: ['h:KANTÉ', 'h:İSMAİL'], zone: { r: [.40, .32, .58, .68], t: 'ORTA SAHA' } },
    { s: 14, ball: 'h:GREENWOOD', runs: [['h:GREENWOOD', [.70, .72]], ['h:GUENDOUZI', [.66, .52]], ['a:6', [.70, .40]]], hl: ['h:GREENWOOD'] },
    { s: 14, off: 2.2, ball: 'h:GUENDOUZI', runs: [['h:GUENDOUZI', [.80, .54]]], hl: ['h:GUENDOUZI'], zone: { r: [.70, .38, .86, .66], t: 'ARA ALAN' } },
    { s: 15, runs: [['h:MURIQI', [.89, .46]], ['h:NENE', [.86, .30]], ['h:GREENWOOD', [.84, .70]], ['a:2', [.91, .56]], ['a:3', [.91, .40]]], hl: ['h:MURIQI'], zone: { r: [.83, .26, 1.0, .74], t: 'CEZA SAHASI' } },
    { s: 15, off: 1.8, ball: 'h:MURIQI', lob: true, slow: true, hl: ['h:MURIQI'], d: 1.0 },
    { d: 0.6, shot: 'away', hl: ['h:MURIQI'] },
  ] },
  t3: {
    cold: [{ play: 'cold', lead: .6 }],
    plan: [{ play: 'plan3d' }],
    scen: [ { play: 0, s: 25, bar: { score: '0–0', min: 14 } }, { play: 1, s: 26, bar: { score: '0–0', min: 41 } }, { play: 2, s: 27, bar: { score: '0–0', min: 79 } } ],
  },

  v2: [
    { k: 'hook',   seg: [0, 1], big: ['HANGİ', 'FENERBAHÇE?'], bigKeys: ['hangi', 'fenerbahçe'], sub: 'KADIKÖY · ÇARŞAMBA 20:45', clip: 'cold', img: 'istanbul.jpg' },
    { k: 'stakes', seg: [2, 4], pts: tr.turnuva_puan, rank: tr.turnuva_sira, win: tr.turnuva_puan + 3, draw: tr.turnuva_puan + 1, games: tr.turnuva_mac },
    { k: 'rival',  seg: [5, 6], img: 'villarreal.jpg', imgs: [[5, 'villarreal.jpg'], [6, 'rakip_oyuncu.jpg']], name: 'VILLARREAL', key: 'villarreal', facts: [`${rk.turnuva_mac} MAÇ · ${rk.turnuva_puan} PUAN · ${rk.turnuva_sira}.`, 'ARALIK: ÜST ÜSTE 6 GALİBİYET'] },
    { k: 'stats',  seg: [7, 8], kick: 'RAKAMLAR NE DİYOR? · ŞAMPİYONLAR LİGİ', src: 'KAYNAK: UEFA · ' + G._toplandi.slice(0, 10).split('-').reverse().join('.'),
      rows: [ { l: 'PUAN', a: tr.turnuva_puan, b: rk.turnuva_puan, s: 7, key: 'rakamlara' },
              { l: 'ATTIĞI GOL', a: tr.atilan, b: rk.atilan, s: 7, key: 'attı' },
              { l: 'YEDİĞİ GOL', a: tr.yenilen, b: rk.yenilen, s: 7, key: 'yedi', az: true } ],
      note: EKS.n ? 'FENERBAHÇE · ' + EKS.ekran : (REKS.n ? 'VILLARREAL · ' + REKS.ekran : null), noteS: 8, noteKey: EKS.n ? 'eksikler' : 'villarreal\'de' },
    { k: 'wow',    seg: [9, 10], nums: [{ v: 3, u: '-2', s: "LİVERPOOL'U YENDİ", key: 'liverpool' }, { v: 0, u: '', s: 'ASTON VILLA DEPLASMANI', pre: '0-6' }] },
    { k: 'clip',   seg: [11, 15], title: 'KADIKÖY\'DE YENİLGİ YOK', steps: [[13, 'ORTA SAHA'], [14, 'ARA KOŞU'], [15, 'MURIQI']] },
    { k: 'players', seg: [16, 19], cards: [
      { s: 17, nm: 'GUENDOUZI', img: 'oyuncu1.jpg', stat: "LİNZ'DE 26' GOL", line: 'Orta sahanın motoru' },
      { s: 18, nm: 'GREENWOOD', img: 'oyuncu2.jpg', stat: "LİNZ'DE 76' GOL", line: 'Sol ayağı maçı koparabilir' },
      { s: 19, nm: 'MURIQI', img: 'oyuncu3.jpg', stat: "ŞAHTAR'I YIKAN GOL", line: 'Hava toplarında kâbus' } ] },
    { k: 'crowd',  seg: [20, 22], img: 'tribun.jpg', kick: 'KADIKÖY · TRİBÜN', chant: ['KADIKÖY', 'AYAĞA KALK'], chantKeys: ['kadıköy', 'ayağa'], wx: HAVA ? `MAÇ SAATİ · ${HAVA.sicaklik}°C · ${HAVA.ozet.toLocaleUpperCase('tr-TR')}` : 'OCAK · SOĞUK · MAÇ HAFTASI GÜNCELLENECEK' },
    { k: 'fav',    seg: [23, 23], fav: 'BAŞA BAŞ', but: 'AMA KADIKÖY FARK YARATABİLİR' },
    { k: 'clip',   seg: [24, 27], title: 'KİM NASIL OYNARSA', steps: [[25, 'ERKEN BASKI'], [26, 'VILLARREAL SABRI'], [27, 'UZUN EŞİTLİK']] },
    { k: 'outro',  seg: [28, 30], next: 'SONRAKİ DURAK · MADRİD · 27 OCAK', chant: ['HAYDİ', 'FENER'] },
  ],

  lineupNote: 'MUHTEMEL 11 · LASK maçı ilk 11\'i · maç haftası güncellenecek',
  lineup: [
    { pos: 'KL',  nm: 'EDERSON',   x: .05, y: .50 },
    { pos: 'SĞB', nm: 'MERT',      x: .27, y: .88 },
    { pos: 'STP', nm: 'SKRINIAR',  x: .21, y: .63 },
    { pos: 'STP', nm: 'AKÉ',       x: .21, y: .37 },
    { pos: 'SLB', nm: 'BROWN',     x: .27, y: .12 },
    { pos: 'ÖL',  nm: 'İSMAİL',    x: .38, y: .62 },
    { pos: 'ÖL',  nm: 'KANTÉ',     x: .36, y: .40 },
    { pos: 'OS',  nm: 'GUENDOUZI', x: .50, y: .50 },
    { pos: 'SĞK', nm: 'GREENWOOD', x: .60, y: .84, run: [.78, .66] },
    { pos: 'SLK', nm: 'NENE',      x: .60, y: .16, run: [.80, .10] },
    { pos: 'FV',  nm: 'MURIQI',    x: .69, y: .50 },
  ],
  passes: [ [6, 7], [7, 8], [8, 10] ],
  opp: [ [.95,.5],[.82,.84],[.85,.62],[.85,.38],[.82,.16],[.72,.62],[.72,.38],[.64,.5],[.58,.80],[.56,.20],[.50,.5] ],
};
