// Beşiktaş × Union Saint-Gilloise · UEFA Avrupa Ligi lig aşaması 7. hafta · 21 Ocak 2027 Perşembe 20:45 TSİ · Tüpraş Stadyumu, Dolmabahçe
// KIRK SEKİZ v2 · stil: yayin + Taktik3D (Three.js) + Foto25D · ses: gemini-3.8-flash-tts Charon (talimatsız). Hazırlık 15.12.2026 — maç haftası (18–19 Ocak) kadro/sakatlık/hava güncellenecek.
// Kaynaklar: Mackolik/Milli Gazete/Sofascore (6. hafta: BJK 10 puan 11.; Union SG 12 puan 7., yenilgisiz 3G 3B, Lyon 2-2),
// Livescore/Bundesliga.com/Posta (Leverkusen 4-0: Moreira 18', Kofane 55', Quansah 86', 90+1; Vlahović yok, Trossard sakatlandı; ileri uçta Oh, sağda Poku; Taylan ve Djalo ilk 11),
// beIN Sports (ligde Beşiktaş 6-2 Samsunspor, Gaziantep FK 1-3 Beşiktaş). Sonuçlar: 4-1 Marsilya, 3-2 Hoffenheim (d), 2-2 Crystal Palace, 2-3 Celtic (d), 2-1 Hapoel Beer Sheva (Batum), 0-4 Leverkusen (d).
// Şablon: G = futbol/data/bjk_usg_guncel.json (guncel.py --onayla). Maç haftası (18–19 Ocak) yeniden çalıştırılır.
const G = window.G; if (!G) throw new Error('bjk_usg_guncel.json yok: python3 futbol/guncel.py --ep bjk_usg, sonra --onayla');
const { sz, sira } = window.TR, tr = G.tr, rk = G.rakip;
const KISA = { 'Leandro Trossard': 'Trossard', 'Dušan Vlahović': 'Vlahović', 'Dusan Vlahovic': 'Vlahović' };
const EKS = window.TR.eksik(tr.eksikler, KISA, 3);
const HAVA = G.hava && G.hava.durum === 'tahmin' ? G.hava : null;
const FARK = rk.turnuva_puan - tr.turnuva_puan;
window.EP = {
  id: 'bjk_usg',
  single: true,
  brand: 'KIRK SEKİZ',
  kicker: 'UEFA AVRUPA LİGİ · 7. HAFTA',
  infoLine: '21 OCAK · 20:45 TSİ · DOLMABAHÇE',
  wish: 'MAÇTAN SONRA BİRLİKTE BAKALIM', wishWord: 'birlikte',
  home: { name: 'BEŞİKTAŞ', short: 'BJK', c1: '#1B1B1B', c2: '#F2F2F2', ring: '#BFBFBF', kit: { c1: '#232323', c2: '#EDEDED' } },
  away: { name: 'UNION SG', lines: ['UNION', 'SAINT-GILLOISE'], short: 'USG', c1: '#F6C700', c2: '#1D3F94', ring: '#FFD84A', kit: { c1: '#FFD21F', c2: '#1D3F94' } },
  spk: { A: { name: 'ANALİST', col: '#7FE3FF' }, T: { name: 'TRİBÜN', col: '#F4C653' } },
  mac: { tarih: '2027-01-21', saat: '20:45', utc: 3, sehir: 'İstanbul', lat: 41.0391, lon: 29.0027,
    turnuva: 'UEFA Avrupa Ligi 2026-27 lig aşaması, 7. hafta', tr: 'Beşiktaş', rakip: 'Union Saint-Gilloise (Royale Union Saint-Gilloise)' },
  rate: 5.6, gap: 0.3, lead: 0.6, tail: 2.0,

  segs: [
    { spk: 'T', text: 'Leverkusen\'de dört gol yedi. Üç gün sonra Gaziantep\'te üç attı. Kartal yeniden kalkıyor mu?' },
    { spk: 'A', text: 'Perşembe akşamı, Dolmabahçe. Rakip Belçika\'dan Union Saint-Gilloise. Saat yirmi kırk beş.' },
    { spk: 'A', text: `Beşiktaş ${sz(tr.turnuva_mac)} maçta ${sz(tr.turnuva_puan)} puan topladı. Şu an ${sira(tr.turnuva_sira)} sırada.` },
    { spk: 'A', text: `Kazanırsa puanı ${sz(tr.turnuva_puan + 3)} olur. ${FARK < 3 ? 'Rakibini geçer, i' : 'İ'}lk sekizin kapısını çalar.` },
    { spk: 'A', text: `Berabere kalırsa ${sz(tr.turnuva_puan + 1)} puan. Play-off yolu açık, ama ilk sekiz uzaklaşır.` },
    { spk: 'A', text: 'Peki Union Saint-Gilloise kim? Brüksel\'in köklü mahalle kulübü. Sarı-mavili bir sürpriz.' },
    { spk: 'A', text: `Union ${sz(rk.turnuva_puan)} puanla ${sira(rk.turnuva_sira)} sıradalar. ${FARK > 0 ? `Beşiktaş'tan ${sz(FARK)} puan öndeler.` : FARK < 0 ? `Beşiktaş'ın ${sz(-FARK)} puan gerisindeler.` : 'Puanlar eşit.'} Kolay pes eden bir takım değiller.` },
    { spk: 'A', text: `Rakamlara bakalım: Beşiktaş ${sz(tr.atilan)} gol attı, ${sz(tr.yenilen)} gol yedi. Union ${sz(rk.yenilen)} gol yedi.` },
    { spk: 'A', text: EKS.n ? `Beşiktaş'ta ise eksikler var: ${EKS.ses}.` : 'Beşiktaş\'ta ise kadroda önemli bir eksik yok.' },
    { spk: 'A', text: 'Şimdi asıl ilginç kısım. Union bu Avrupa Ligi\'nde altı maç oynadı ve hiç kaybetmedi.' },
    { spk: 'T', text: 'Üç galibiyet, üç beraberlik. Bu seri Dolmabahçe\'de biter mi?' },
    { spk: 'A', text: 'Çünkü Beşiktaş da İstanbul\'da kaybetmedi. Marsilya\'yı dört birle geçti, Palace\'la iki iki kaldı.' },
    { spk: 'A', text: 'Peki bu yenilmez takım nasıl aşılır? Üç adımda bakalım.' },
    { spk: 'A', text: 'Bir: Orkun oyunu kuracak. Tempoyu Beşiktaş belirleyecek.' },
    { spk: 'A', text: 'İki: kanatlar açılacak. Bekler bindirecek, Union\'ın bloğu esneyecek.' },
    { spk: 'A', text: 'Üç: ceza sahasına kalabalık girilecek. Samsunspor\'a altı gol böyle geldi.' },
    { spk: 'A', text: 'Şimdi bu gecenin üç kilit ismine bakalım.' },
    { spk: 'A', text: 'Orkun Kökçü: oyunun beyni. Top onda olunca Beşiktaş nefes alır.' },
    { spk: 'A', text: 'Dušan Vlahović: ligin gol kralı. Sahaya çıkarsa tek pozisyon yeter.' },
    { spk: 'A', text: 'Alexander Nübel: Avrupa gecelerinde kalenin sigortası. Leverkusen gecesini unutturmak istiyor.' },
    { spk: 'A', text: 'Ve Dolmabahçe. Avrupa gecelerinde bu tribünler Boğaz\'ı inletir.' },
    { spk: 'T', text: 'Haydi Kara Kartal, tarihinden al gücünü!' },
    { spk: 'A', text: HAVA ? `Maç saatinde İstanbul'da hava ${HAVA.ozet.replace(', ', ' ve ')}, ${sz(HAVA.sicaklik)} derece bekleniyor.` : 'Ocak sonunda İstanbul soğuk olur. Hava tahminini maç haftası güncelleyeceğiz.' },
    { spk: 'A', text: 'Kâğıt üstünde iki takım başa baş. İlk golü atan büyük avantaj alır.' },
    { spk: 'T', text: 'Peki kim nasıl oynarsa avantajı alır?' },
    { spk: 'A', text: 'Beşiktaş ilk golü erken bulursa, Union öne çıkmak zorunda kalır ve arkada boşluk verir.' },
    { spk: 'A', text: 'Ama Union geride sabredip hızlı çıkarsa, Beşiktaş\'ın açık bıraktığı kanat tehlikeli olur.' },
    { spk: 'A', text: 'Skor uzun süre eşit kalırsa, duran toplar ve tek bir kafa vuruşu maçı belirleyebilir.' },
    { spk: 'A', text: 'Bu maçtan sonra lig aşamasında son bir hafta kalıyor. O maçı da burada konuşacağız.' },
    { spk: 'T', text: 'Haydi Beşiktaş, Dolmabahçe bu gece senin!' },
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
        { k: 'kur',   s: 13, w: 'orkun', focus: 'ORKUN', label: '1 · ORKUN' },
        { k: 'kanat', s: 14, w: 'kanatlar', camSeg: true, label: '2 · KANATLAR' },
        { k: 'bitir', s: 15, w: 'ceza', camSeg: true, cutter: 'POKU', finisher: 'VLAHOVİĆ', cross: 'ceza', arrive: 'samsunspor', label: '3 · CEZA SAHASI' },
      ] },
    { type: 'players', seg: [16, 19], items: [] },
    { type: 'atmo', seg: [20, 22] },
    { type: 'balance', seg: [23, 23], lean: 0.5 },
    { type: 'scenplay', seg: [24, 27], title: 'KİM NASIL OYNARSA',
      items: [
        { t: 'Erken Beşiktaş golü', tab: 'Erken gol', d: 'Union öne çıkar, arkada boşluk verir', adv: 'home', w: 'beşiktaş', s: 25,
          play: { ball0: 'h:SALİH', steps: [
            { d: 0.9, ball: 'h:ORKUN', runs: [['h:POKU', [.74, .80]], ['a:6', [.62, .58]]], hl: ['h:ORKUN'] },
            { d: 1.0, ball: 'h:POKU', runs: [['h:VLAHOVİĆ', [.84, .46]], ['a:2', [.86, .58]]], hl: ['h:POKU'], zone: { r: [.74, .36, .90, .62], t: 'BOŞLUK' } },
            { d: 0.9, ball: 'h:VLAHOVİĆ', slow: true, hl: ['h:VLAHOVİĆ'] },
            { d: 0.6, shot: 'away', hl: ['h:VLAHOVİĆ'] },
          ] } },
        { t: 'Union sabrı', tab: 'Union sabrı', d: 'Açık kalan kanat tehlikeli olur', adv: 'away', w: 'ama', s: 26,
          play: { ball0: 'a:5', steps: [
            { d: 0.9, ball: 'a:6', runs: [['a:6', [.46, .40]], ['h:OUATTARA', [.44, .14]]] },
            { d: 1.0, ball: 'a:8', runs: [['a:8', [.24, .22]], ['a:10', [.20, .48]]], hl: ['a:8'], zone: { r: [.14, .08, .34, .30], t: 'AÇIK KANAT', col: '#FF6B6B' } },
            { d: 0.9, ball: 'a:10', slow: true, hl: ['a:10'] },
            { d: 0.6, shot: 'home', hl: ['a:10'] },
          ] } },
        { t: 'Uzun süre eşitlik', tab: 'Uzun eşitlik', d: 'Duran top ve tek bir kafa', adv: 'even', w: 'skor', s: 27,
          play: { ball0: 'h:ORKUN', steps: [
            { d: 1.0, runs: [['h:VLAHOVİĆ', [.88, .50]], ['h:EMİRHAN', [.87, .40]], ['a:3', [.89, .46]]] },
            { d: 0.9, ball: 'h:EMİRHAN', lob: true, slow: true, hl: ['h:EMİRHAN'] },
            { d: 0.8, q: true },
          ] } },
      ] },
    { type: 'outro', seg: [28, 30] },
  ],

  cold: { q: 'KARTAL KALKIYOR MU?',
    play: { ball0: 'h:SALİH', steps: [
      { d: 1.0, ball: 'h:ORKUN', runs: [['h:POKU', [.76, .84]], ['a:9', [.52, .60]]], hl: ['h:ORKUN'] },
      { d: 1.2, ball: 'h:POKU', hl: ['h:POKU'] },
      { d: 1.0, ball: 'h:VLAHOVİĆ', lob: true, runs: [['h:VLAHOVİĆ', [.88, .50]], ['a:3', [.89, .44]]], hl: ['h:VLAHOVİĆ'] },
    ] } },

  // Taktik3D (Three.js) klipleri: futbol/remotion/t3clips.mjs bölüm zamanına hizalar ve out/clips/<ep>/ altına yazar
  plan3d: { ball0: 'h:SALİH', steps: [
    { s: 11, ball: 'h:DJALO' },
    { s: 11, off: 1.8, ball: 'h:EMİRHAN', runs: [['a:10', [.42, .44]]] },
    { s: 11, off: 3.6, ball: 'h:SALİH' },
    { s: 12, ball: 'h:MİRETTİ', runs: [['h:ORKUN', [.60, .44]]] },
    { s: 12, off: 2.0, ball: 'h:SALİH', runs: [['a:7', [.58, .50]]] },
    { s: 13, ball: 'h:ORKUN', runs: [['h:ORKUN', [.62, .50]], ['a:6', [.66, .44]]], hl: ['h:ORKUN'], zone: { r: [.56, .34, .72, .64], t: 'ARA ALAN' } },
    { s: 14, ball: 'h:POKU', runs: [['h:TAYLAN', [.80, .95]], ['h:POKU', [.74, .80]], ['a:4', [.80, .84]]], hl: ['h:POKU'], zone: { r: [.68, .78, .94, .99], t: 'KANAT' } },
    { s: 14, off: 2.3, ball: 'h:TAYLAN', runs: [['h:TAYLAN', [.88, .90]]], hl: ['h:TAYLAN'] },
    { s: 15, runs: [['h:VLAHOVİĆ', [.89, .48]], ['h:OLAITAN', [.87, .36]], ['h:ORKUN', [.80, .54]], ['a:2', [.91, .56]], ['a:3', [.91, .42]]], hl: ['h:VLAHOVİĆ'], zone: { r: [.83, .26, 1.0, .74], t: 'CEZA SAHASI' } },
    { s: 15, off: 1.9, ball: 'h:VLAHOVİĆ', lob: true, slow: true, hl: ['h:VLAHOVİĆ'], d: 1.0 },
    { d: 0.6, shot: 'away', hl: ['h:VLAHOVİĆ'] },
  ] },
  t3: {
    cold: [{ play: 'cold', lead: .6 }],
    plan: [{ play: 'plan3d' }],
    scen: [ { play: 0, s: 25, bar: { score: '0–0', min: 9 } }, { play: 1, s: 26, bar: { score: '0–0', min: 34 } }, { play: 2, s: 27, bar: { score: '0–0', min: 78 } } ],
  },

  v2: [
    { k: 'hook',   seg: [0, 1], big: ['KARTAL', 'KALKIYOR MU?'], bigKeys: ['kartal', 'kalkıyor'], sub: 'DOLMABAHÇE · PERŞEMBE 20:45', clip: 'cold', img: 'istanbul.jpg' },
    { k: 'stakes', seg: [2, 4], pts: tr.turnuva_puan, rank: tr.turnuva_sira, win: tr.turnuva_puan + 3, draw: tr.turnuva_puan + 1, games: tr.turnuva_mac },
    { k: 'rival',  seg: [5, 6], img: 'usg.jpg', imgs: [[5, 'usg.jpg'], [6, 'rakip_oyuncu.jpg']], name: 'UNION SG', key: 'union', facts: ['BRÜKSEL · SARI-MAVİ', `${rk.turnuva_mac} MAÇ · ${rk.turnuva_puan} PUAN · ${rk.turnuva_sira}.`] },
    { k: 'stats',  seg: [7, 8], kick: 'RAKAMLAR NE DİYOR? · AVRUPA LİGİ', src: 'KAYNAK: UEFA · ' + G._toplandi.slice(0, 10).split('-').reverse().join('.'),
      rows: [ { l: 'PUAN', a: tr.turnuva_puan, b: rk.turnuva_puan, s: 7, key: 'rakamlara' },
              { l: 'ATTIĞI GOL', a: tr.atilan, b: rk.atilan, s: 7, key: 'attı' },
              { l: 'YEDİĞİ GOL', a: tr.yenilen, b: rk.yenilen, s: 7, key: 'yedi', az: true } ],
      note: EKS.n ? 'BEŞİKTAŞ · ' + EKS.ekran : null, noteS: 8, noteKey: 'eksikler' },
    { k: 'wow',    seg: [9, 10], nums: [{ v: 6, u: '', s: 'MAÇ · HİÇ YENİLGİ YOK', key: 'kaybetmedi' }, { v: 0, u: '', s: 'ÜÇ GALİBİYET · ÜÇ BERABERLİK', pre: '3G 3B' }] },
    { k: 'clip',   seg: [11, 15], title: 'İSTANBUL\'DA YENİLGİ YOK', steps: [[13, 'ORKUN'], [14, 'KANATLAR'], [15, 'CEZA SAHASI']] },
    { k: 'players', seg: [16, 19], cards: [
      { s: 17, nm: 'ORKUN', img: 'oyuncu1.jpg', stat: 'OYUN KURUCU', line: 'Top onda, Beşiktaş nefes alır' },
      { s: 18, nm: 'VLAHOVİĆ', img: 'oyuncu2.jpg', stat: 'LİGİN GOL KRALI', line: 'Tek pozisyon yeter' },
      { s: 19, nm: 'NÜBEL', img: 'oyuncu3.jpg', stat: 'KALENİN SİGORTASI', line: 'Leverkusen gecesini unutturmak' } ] },
    { k: 'crowd',  seg: [20, 22], img: 'tribun.jpg', img2: 'kartal2.jpg', kick: 'DOLMABAHÇE · TRİBÜN', chant: ['KARA', 'KARTAL'], chantKeys: ['kara', 'kartal'], wx: HAVA ? `MAÇ SAATİ · ${HAVA.sicaklik}°C · ${HAVA.ozet.toLocaleUpperCase('tr-TR')}` : 'OCAK · SOĞUK · MAÇ HAFTASI GÜNCELLENECEK' },
    { k: 'fav',    seg: [23, 23], fav: 'BAŞA BAŞ', but: 'İLK GOLÜ ATAN AVANTAJI ALIR' },
    { k: 'clip',   seg: [24, 27], title: 'KİM NASIL OYNARSA', steps: [[25, 'ERKEN GOL'], [26, 'UNION SABRI'], [27, 'UZUN EŞİTLİK']] },
    { k: 'outro',  seg: [28, 30], img: 'kartal.jpg', next: 'SONRAKİ DURAK · LİG AŞAMASI SON HAFTA', chant: ['HAYDİ', 'BEŞİKTAŞ'] },
  ],

  lineupNote: 'MUHTEMEL 11 · ön tahmin · maç haftası güncellenecek',
  lineup: [
    { pos: 'KL',  nm: 'NÜBEL',     x: .05, y: .50 },
    { pos: 'SĞB', nm: 'TAYLAN',    x: .27, y: .88 },
    { pos: 'STP', nm: 'DJALO',     x: .21, y: .63 },
    { pos: 'STP', nm: 'EMİRHAN',   x: .21, y: .37 },
    { pos: 'SLB', nm: 'OUATTARA',  x: .27, y: .12 },
    { pos: 'ÖL',  nm: 'SALİH',     x: .38, y: .40 },
    { pos: 'ÖL',  nm: 'MİRETTİ',   x: .38, y: .60 },
    { pos: '10',  nm: 'ORKUN',     x: .55, y: .50 },
    { pos: 'SĞK', nm: 'POKU',      x: .57, y: .84, run: [.80, .92] },
    { pos: 'SLK', nm: 'OLAITAN',   x: .57, y: .16, run: [.80, .08] },
    { pos: 'FV',  nm: 'VLAHOVİĆ',  x: .69, y: .50 },
  ],
  passes: [ [5, 7], [7, 8], [8, 10] ],
  opp: [ [.95,.5],[.82,.84],[.85,.62],[.85,.38],[.82,.16],[.72,.62],[.72,.38],[.64,.5],[.58,.80],[.56,.20],[.50,.5] ],
};
