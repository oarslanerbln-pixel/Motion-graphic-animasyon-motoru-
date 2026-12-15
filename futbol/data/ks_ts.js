// Kızılyıldız × Trabzonspor · UEFA Konferans Ligi lig aşaması 6. (son) hafta · 17 Aralık 2026 Perşembe 23:00 TSİ · Rajko Mitić (Marakana), Belgrad
// KIRK SEKİZ v2 · stil: yayin · ses: gemini-3.8-flash-tts Charon (talimatsız). Kaynaklar: Sabah/TRT (saat, kanal), Yeniçağ/A Spor/Fotomaç (puan durumu 5. hafta sonrası),
// Sporkolik (Iberia 0-1 Kızılyıldız, Abu Fani 60'), Posta/DHA (Trabzonspor 2-0 Jablonec: Onuachu 34', Fabinho 90+2 pen.).
// Şablon: G = futbol/data/ks_ts_guncel.json (guncel.py --onayla, 15.12). Salah sakat, Fabinho şüpheli (Fotomaç 15.12) → kadro/kartlar güncellendi.
const G = window.G; if (!G) throw new Error('ks_ts_guncel.json yok: python3 futbol/guncel.py --ep ks_ts, sonra --onayla');
const { sz, sira } = window.TR, tr = G.tr, rk = G.rakip;
const KISA = { 'Mohamed Salah': 'Salah', 'Okay Yokuşlu': 'Okay', 'Arseniy Batagov': 'Batagov' };
const EKS = window.TR.eksik(tr.eksikler, KISA, 3);
const HAVA = G.hava && G.hava.durum === 'tahmin' ? G.hava : null;
const SIRALAR = n => sira(n) + (/[aıou][^aeıioöuü]*$/.test(sira(n)) ? 'lar' : 'ler');
window.EP = {
  id: 'ks_ts',
  single: true,
  brand: 'KIRK SEKİZ',
  kicker: 'UEFA KONFERANS LİGİ · 6. HAFTA',
  infoLine: '17 ARALIK · 23:00 TSİ · BELGRAD',
  wish: 'MAÇTAN SONRA BİRLİKTE BAKALIM', wishWord: 'birlikte',
  home: { name: 'TRABZONSPOR', short: 'TS', c1: '#7B1E3B', c2: '#5BB4E5', ring: '#5BB4E5', kit: { c1: '#8A2342', c2: '#5BB4E5' } },
  away: { name: 'KIZILYILDIZ', lines: ['KIZILYILDIZ'], short: 'KZY', c1: '#D7192E', c2: '#FFFFFF', ring: '#FF4A5A', kit: { c1: '#EDEDED', c2: '#D7192E' } },
  spk: { A: { name: 'ANALİST', col: '#7FE3FF' }, T: { name: 'TRİBÜN', col: '#F4C653' } },
  mac: { tarih: '2026-12-17', saat: '23:00', utc: 1, sehir: 'Belgrad', lat: 44.7834, lon: 20.4647,
    turnuva: 'UEFA Konferans Ligi 2026-27 lig aşaması, 6. (son) hafta', tr: 'Trabzonspor', rakip: 'Kızılyıldız (Crvena Zvezda)' },
  rate: 5.6, gap: 0.3, lead: 0.6, tail: 2.0,

  segs: [
    { spk: 'T', text: 'Son maç, son düdük. Trabzonspor\'un Avrupa\'daki kaderi Belgrad\'da yazılacak.' },
    { spk: 'A', text: 'Perşembe gecesi, Marakana. Rakip Kızılyıldız. Saat yirmi üç.' },
    { spk: 'A', text: `Trabzonspor ${sz(tr.turnuva_mac)} maçta ${sz(tr.turnuva_puan)} puan topladı. Şu an ${sira(tr.turnuva_sira)} sırada.` },
    { spk: 'A', text: `Kazanırsa puanı ${sz(tr.turnuva_puan + 3)} olur ve ilk sekiz garanti. Doğrudan son on altı!` },
    { spk: 'A', text: 'Berabere kalırsa? O zaman gözler diğer maçlarda, hesap makineleri devrede.' },
    { spk: 'A', text: 'Peki Kızılyıldız kim? Sırbistan\'ın en büyük kulübü, Avrupa şampiyonluğu olan bir dev.' },
    { spk: 'A', text: `Bu sezon ${sz(rk.turnuva_mac)} maçta ${sz(rk.turnuva_puan)} puan topladılar. Şu an ${SIRALAR(rk.turnuva_sira)}.` },
    { spk: 'A', text: `Rakamlar net: Trabzonspor ${sz(tr.atilan)} gol attı, sadece ${sz(tr.yenilen)} gol yedi.` },
    { spk: 'A', text: EKS.n ? `Ama kötü haber var: ${EKS.ses}.` : 'Üstelik kadroda önemli bir eksik yok.' },
    { spk: 'A', text: 'Şimdi asıl ilginç kısım. Trabzonspor son iki Avrupa maçında da doksanıncı dakikadan sonra gol attı.' },
    { spk: 'T', text: 'Sofya\'da doksan üçte, Trabzon\'da doksan ikide. Bu takım son düdüğe kadar oynuyor!' },
    { spk: 'A', text: 'Peki Belgrad\'da plan ne? Üç adımda anlatalım.' },
    { spk: 'A', text: 'Birinci adım, ilk yirmi dakika Marakana\'nın gürültüsünü sakin oyunla susturmak.' },
    { spk: 'A', text: 'İkinci adım, Muçi ve Saviolo ile kanatlardan hızlı çıkış.' },
    { spk: 'A', text: 'Üçüncü adım, ortalar ve duran toplar. Ceza sahasında yine Onuachu.' },
    { spk: 'A', text: 'Şimdi bu gecenin üç kilit ismine bakalım.' },
    { spk: 'A', text: 'Paul Onuachu: Jablonec maçında kilit isim demiştik. Otuz dördüncü dakikada attı!' },
    { spk: 'A', text: 'Noah Saviolo: Sofya\'da doksan üçte attığı golü unutmayın. Salah\'ın yokluğunda kanat onda.' },
    { spk: 'A', text: 'Batista Mendy: orta sahanın dengesi. Marakana\'nın baskısında topu o saklayacak.' },
    { spk: 'A', text: 'Ve Marakana. Kırmızı beyaz bir duvar, bu deplasmanın en zor sınavı.' },
    { spk: 'T', text: 'Haydi Trabzonspor, Karadeniz fırtınası bu gece Belgrad\'ı da sarssın!' },
    { spk: 'A', text: HAVA ? `Maç saatinde Belgrad'da hava ${HAVA.ozet.replace(', ', ' ve ')}, ${sz(HAVA.sicaklik)} derece bekleniyor.` : 'Hava soğuk: maç saatinde sıfır ile beş derece arası bekleniyor. Tahmini maç günü güncelleyeceğiz.' },
    { spk: 'A', text: 'Kâğıt üstünde Kızılyıldız evinde hafif favori. Ama Trabzonspor formda ve galibiyet arıyor.' },
    { spk: 'T', text: 'Peki kim nasıl oynarsa avantajı alır?' },
    { spk: 'A', text: 'Trabzonspor ilk yarım saati sakin geçirirse, Marakana\'nın baskısı azalır ve kontra alanları açılır.' },
    { spk: 'A', text: 'Ama Kızılyıldız erken golü bulursa, stat ayağa kalkar ve maç çok zorlaşır.' },
    { spk: 'A', text: 'Skor uzun süre eşit kalırsa, son dakikalar yine Trabzonspor\'un saati olabilir.' },
    { spk: 'A', text: 'Bir sonraki durak: doğrudan son on altı ya da play-off. Kaderini Trabzonspor kendisi yazacak.' },
    { spk: 'T', text: 'Haydi Bordo Mavi, Belgrad\'da da tarih yaz!' },
    { spk: 'T', text: 'Sen ne diyorsun? Skor tahminini yorumlara yaz; maçtan sonra birlikte bakalım.' },
  ],

  scenes: [
    { type: 'cold', seg: [0, 1] },
    { type: 'card', seg: [2, 4] },
    { type: 'form', seg: [5, 8] },
    { type: 'intro', seg: [9, 10] },
    { type: 'tactic', seg: [11, 14], formation: '4-3-3',
      beats: [
        { k: 'kur',   s: 12, w: 'ilk', focus: 'MENDY', label: '1 · SAKİN BAŞLANGIÇ' },
        { k: 'kanat', s: 13, w: 'muçi', camSeg: true, label: '2 · KANATLAR' },
        { k: 'bitir', s: 14, w: 'ortalar', camSeg: true, cutter: 'MUÇİ', finisher: 'ONUACHU', cross: 'duran', arrive: 'onuachu', label: '3 · ONUACHU' },
      ] },
    { type: 'players', seg: [15, 18], items: [] },
    { type: 'atmo', seg: [19, 21] },
    { type: 'balance', seg: [22, 22], lean: 0.45 },
    { type: 'scenplay', seg: [23, 26], title: 'KİM NASIL OYNARSA',
      items: [
        { t: 'Sakin ilk yarım saat', tab: 'Sakin başlangıç', d: 'Baskı azalır, kontra açılır', adv: 'home', w: 'trabzonspor', s: 24,
          play: { ball0: 'h:MENDY', steps: [
            { d: 0.9, ball: 'h:BOUCHOUARI', runs: [['a:9', [.40, .62]], ['a:10', [.36, .45]]], press: [.40, .55] },
            { d: 0.9, ball: 'h:SAVIOLO', runs: [['h:SAVIOLO', [.70, .14]]] },
            { d: 1.0, runs: [['h:SAVIOLO', [.84, .26]], ['h:ONUACHU', [.88, .50]], ['a:3', [.89, .44]]], hl: ['h:SAVIOLO'] },
            { d: 1.0, ball: 'h:ONUACHU', lob: true, hl: ['h:ONUACHU'] },
            { d: 0.6, shot: 'away', hl: ['h:ONUACHU'] },
          ] } },
        { t: 'Kızılyıldız erken gol', tab: 'Erken Kızılyıldız', d: 'Stat ayağa kalkar, maç zorlaşır', adv: 'away', w: 'ama', s: 25,
          play: { ball0: 'a:7', steps: [
            { d: 0.9, ball: 'a:8', runs: [['a:8', [.32, .80]], ['a:10', [.20, .50]]] },
            { d: 1.0, ball: 'a:10', lob: true, runs: [['h:SAMET', [.18, .56]]], hl: ['a:10'] },
            { d: 0.6, shot: 'home', hl: ['a:10'] },
          ] } },
        { t: 'Uzun süre eşitlik', tab: 'Son dakikalar', d: 'Son dakikalar Trabzonspor\'un saati', adv: 'even', w: 'skor', s: 26,
          play: { ball0: [.98, .02], steps: [
            { d: 1.2, runs: [['h:ONUACHU', [.90, .48]], ['h:SAMET', [.89, .56]], ['h:CENK', [.88, .40]], ['a:2', [.92, .50]], ['a:3', [.91, .44]], ['a:6', [.90, .58]]] },
            { d: 0.5 },
            { d: 1.1, ball: [.90, .49], lob: true, hl: ['h:ONUACHU'] },
            { d: 0.6, shot: 'away', hl: ['h:ONUACHU'] },
          ] } },
      ] },
    { type: 'outro', seg: [27, 29] },
  ],

  cold: { q: 'SON MAÇ|SON DÜDÜK',
    play: { ball0: 'h:BOUCHOUARI', steps: [
      { d: 1.0, ball: 'h:SAVIOLO', runs: [['h:SAVIOLO', [.74, .14]], ['a:8', [.55, .30]]] },
      { d: 1.2, runs: [['h:SAVIOLO', [.84, .28]], ['a:4', [.86, .22]]], hl: ['h:SAVIOLO'] },
      { d: 1.0, ball: 'h:ONUACHU', lob: true, runs: [['h:ONUACHU', [.89, .50]], ['a:3', [.90, .44]]], hl: ['h:ONUACHU'] },
    ] } },

  // Taktik3D: plan (seg çapalı), t3clips.mjs bölüm zamanına hizalar
  plan3d: { ball0: 'h:CENK', steps: [
    { s: 11, ball: 'h:MENDY', runs: [['h:MENDY', [.36, .50]]] },
    { s: 12, ball: 'h:BOUCHOUARI', runs: [['h:BOUCHOUARI', [.44, .62]], ['a:9', [.50, .58]]], hl: ['h:MENDY', 'h:BOUCHOUARI'], zone: { r: [.28, .26, .52, .74], t: 'SAKİN OYUN' } },
    { s: 12, off: 1.8, ball: 'h:MELİH', runs: [['h:MELİH', [.48, .36]]], hl: ['h:MELİH'] },
    { s: 13, ball: 'h:MUÇİ', runs: [['h:MUÇİ', [.76, .88]], ['h:SAVIOLO', [.74, .12]], ['a:1', [.72, .80]]], hl: ['h:MUÇİ', 'h:SAVIOLO'], zone: { r: [.64, .70, .92, .98], t: 'AÇIK KANAT' } },
    { s: 14, runs: [['h:MUÇİ', [.86, .82]], ['h:ONUACHU', [.86, .48]], ['h:SAVIOLO', [.84, .30]], ['a:2', [.89, .54]], ['a:3', [.89, .42]]], hl: ['h:ONUACHU'], zone: { r: [.83, .26, 1.0, .74], t: 'CEZA SAHASI' } },
    { s: 14, off: 1.6, ball: 'h:ONUACHU', lob: true, slow: true, hl: ['h:ONUACHU'], d: 1.0 },
    { d: 0.6, shot: 'away', hl: ['h:ONUACHU'] },
  ] },
  t3: {
    cold: [{ play: 'cold', lead: .6 }],
    plan: [{ play: 'plan3d' }],
    scen: [ { play: 0, s: 24, bar: { score: '0–0', min: 28 } }, { play: 1, s: 25, bar: { score: '0–0', min: 9 } }, { play: 2, s: 26, bar: { score: '0–0', min: 88 } } ],
  },

  v2: [
    { k: 'hook',   seg: [0, 1], big: ['SON MAÇ', 'SON DÜDÜK'], bigKeys: ['son', 'düdük'], sub: 'MARAKANA · PERŞEMBE 23:00', clip: 'cold', img: 'belgrad.jpg' },
    { k: 'stakes', seg: [2, 4], pts: tr.turnuva_puan, rank: tr.turnuva_sira, win: tr.turnuva_puan + 3, draw: tr.turnuva_puan + 1, games: tr.turnuva_mac },
    { k: 'rival',  seg: [5, 6], img: 'marakana.jpg', imgs: [[5, 'marakana.jpg'], [6, 'rakip_oyuncu.jpg']], name: 'KIZILYILDIZ', key: 'kızılyıldız', facts: ['1991 AVRUPA ŞAMPİYONU', `${rk.turnuva_mac} MAÇ · ${rk.turnuva_puan} PUAN · ${rk.turnuva_sira}.`] },
    { k: 'stats',  seg: [7, 8], kick: 'RAKAMLAR NE DİYOR? · KONFERANS LİGİ', src: 'KAYNAK: UEFA · ' + G._toplandi.slice(0, 10).split('-').reverse().join('.'),
      rows: [ { l: 'PUAN', a: tr.turnuva_puan, b: rk.turnuva_puan, s: 7, key: 'rakamlar' },
              { l: 'ATTIĞI GOL', a: tr.atilan, b: rk.atilan, s: 7, key: 'attı' },
              { l: 'YEDİĞİ GOL', a: tr.yenilen, b: rk.yenilen, s: 7, key: 'sadece', az: true } ],
      note: EKS.n ? 'TRABZONSPOR · ' + EKS.ekran : null, noteS: 8, noteKey: 'kötü' },
    { k: 'wow',    seg: [9, 10], nums: [{ v: 2, u: 'MAÇ', s: 'ÜST ÜSTE 90+ GOL', key: 'iki' }, { v: 93, u: "'", s: 'SOFYA 90+3 · TRABZON 90+2', pre: '90+3' }] },
    { k: 'clip',   seg: [11, 14], title: 'PLAN · 3 ADIM', steps: [[12, 'SAKİN BAŞLANGIÇ'], [13, 'KANATLAR'], [14, 'ONUACHU']] },
    { k: 'players', seg: [15, 18], cards: [
      { s: 16, nm: 'ONUACHU', img: 'oyuncu2.jpg', stat: "JABLONEC'E 34'TE GOL", line: 'Kilit isim demiştik, attı' },
      { s: 17, nm: 'SAVIOLO', img: 'oyuncu1.jpg', stat: "SOFYA'DA 90+3 GOL", line: 'Salah yokken kanat onda' },
      { s: 18, nm: 'MENDY', img: 'oyuncu4.jpg', stat: 'ORTA SAHANIN DENGESİ', line: 'Baskıda topu o saklar' } ] },
    { k: 'crowd',  seg: [19, 21], img: 'marakana_genis.jpg', kick: 'MARAKANA · BELGRAD', chant: ['KARADENİZ', 'FIRTINASI'], wx: HAVA ? `MAÇ SAATİ · ${HAVA.sicaklik}°C · ${HAVA.ozet.toLocaleUpperCase('tr-TR')}` : '≈0–5°C · SOĞUK' },
    { k: 'fav',    seg: [22, 22], fav: 'KIZILYILDIZ', but: 'AMA TRABZONSPOR FORMDA' },
    { k: 'clip',   seg: [23, 26], title: 'KİM NASIL OYNARSA', steps: [[24, 'SAKİN BAŞLANGIÇ'], [25, 'ERKEN KIZILYILDIZ'], [26, 'SON DAKİKALAR']] },
    { k: 'outro',  seg: [27, 29], next: 'SONRAKİ DURAK · SON 16 / PLAY-OFF', chant: ['HAYDİ', 'BORDO MAVİ'] },
  ],

  lineupNote: 'MUHTEMEL 11 · basın tahmini (15.12)',
  lineup: [
    { pos: 'KL',  nm: 'ONANA',      x: .05, y: .50 },
    { pos: 'SĞB', nm: 'PINA',       x: .27, y: .88 },
    { pos: 'STP', nm: 'SAMET',      x: .21, y: .63 },
    { pos: 'STP', nm: 'CENK',       x: .21, y: .37 },
    { pos: 'SLB', nm: 'ESKİHELLAÇ', x: .27, y: .12 },
    { pos: 'ÖL',  nm: 'MENDY',      x: .37, y: .50 },
    { pos: 'OS',  nm: 'BOUCHOUARI', x: .46, y: .66 },
    { pos: 'OS',  nm: 'MELİH',      x: .46, y: .34 },
    { pos: 'SĞK', nm: 'MUÇİ',       x: .60, y: .84, run: [.82, .92] },
    { pos: 'SLK', nm: 'SAVIOLO',    x: .60, y: .16, run: [.82, .08] },
    { pos: 'FV',  nm: 'ONUACHU',    x: .70, y: .50 },
  ],
  passes: [ [5, 6], [6, 8] ],
  opp: [ [.95,.5],[.82,.84],[.85,.62],[.85,.38],[.82,.16],[.72,.60],[.72,.40],[.62,.80],[.60,.5],[.62,.20],[.50,.5] ],
};
