// Paris Saint-Germain × Galatasaray (deplasman) · UEFA Şampiyonlar Ligi lig aşaması 8. (son) hafta · 27 Ocak 2027 Çarşamba 23:00 TSİ · Parc des Princes, Paris
// KIRK SEKİZ v2 · stil: yayin + Taktik3D · ses: gemini-3.8-flash-tts Charon (talimatsız). Hazırlık 15.12.2026.
// DİKKAT: Feyenoord maçı (19 Ocak) sonrası seg 2–4 + stakes (pts/rank/win) ve "neden önemli" güncellenecek; maç haftası kadro/sakatlık/hava.
// Kaynaklar: Milli Gazete (fikstür: 27 Ocak 23.00 PSG deplasmanı, son hafta), Sporx/Yeniçağ (6. hafta: GS 10 puan, 12. sıra),
// UEFA/Euronews/theScore (PSG 30 Mayıs 2026 Budapeşte finalinde Arsenal'i penaltılarla 4-3 yendi, 1-1; üst üste ikinci şampiyonluk; Luis Enrique 3. kupa),
// PSG.fr (6. hafta Aston Villa 1-1, Pacho), Süper Haber/Sahadan (Barış Alper kırmızı kart: Feyenoord ve PSG'de yok), Osimhen sakat.
// Şablon: G = futbol/data/psg_gs_guncel.json (guncel.py --onayla). Sayılar seslendirmede yazıyla (TR.sz / TR.sira).
const G = window.G; if (!G) throw new Error('psg_gs_guncel.json yok: python3 futbol/guncel.py --ep psg_gs, sonra --onayla');
const { sz, sira } = window.TR, tr = G.tr, rk = G.rakip;
const KISA = { 'Barış Alper Yılmaz': 'Barış Alper', 'Davinson Sanchez': 'Sánchez', 'Davinson Sánchez': 'Sánchez', 'Victor Osimhen': 'Osimhen', 'Rafael Leao': 'Leão', 'Rafael Leão': 'Leão' };
const EKS = window.TR.eksik(tr.eksikler, KISA, 4);
const HAVA = G.hava && G.hava.durum === 'tahmin' ? G.hava : null;
window.EP = {
  id: 'psg_gs',
  single: true,
  brand: 'KIRK SEKİZ',
  kicker: 'UEFA ŞAMPİYONLAR LİGİ · SON HAFTA',
  infoLine: '27 OCAK · 23:00 TSİ · PARİS',
  wish: 'MAÇTAN SONRA BİRLİKTE BAKALIM', wishWord: 'birlikte',
  home: { name: 'GALATASARAY', short: 'GS', c1: '#A90432', c2: '#FDB912', ring: '#FDB912', kit: { c1: '#B3123A', c2: '#FDB912' } },
  away: { name: 'PSG', lines: ['PARIS', 'SAINT-GERMAIN'], short: 'PSG', c1: '#0A1F44', c2: '#DA291C', ring: '#5B7BD5', kit: { c1: '#1B3A78', c2: '#E8E8E8' } },
  spk: { A: { name: 'ANALİST', col: '#7FE3FF' }, T: { name: 'TRİBÜN', col: '#F4C653' } },
  // maç öncesi güncelleme (futbol/guncel.py): arama + hava; utc = maç şehrinin UTC farkı
  mac: { tarih: '2027-01-27', saat: '23:00', utc: 1, sehir: 'Paris', lat: 48.8414, lon: 2.2530,
    turnuva: 'UEFA Şampiyonlar Ligi 2026-27 lig aşaması, 8. (son) hafta', tr: 'Galatasaray', rakip: 'Paris Saint-Germain' },
  rate: 5.6, gap: 0.3, lead: 0.6, tail: 2.0,

  segs: [
    { spk: 'T', text: 'Son hafta, son durak: Paris. Karşıda Avrupa şampiyonu var. Aslan kükrer mi?' },
    { spk: 'A', text: 'Çarşamba gecesi, Parc des Princes. Rakip Paris Saint-Germain. Saat yirmi üç.' },
    { spk: 'A', text: `Galatasaray ${sz(tr.turnuva_mac)} maçta ${sz(tr.turnuva_puan)} puan topladı. Şu an ${sira(tr.turnuva_sira)} sırada.` },
    { spk: 'A', text: 'Paris\'te kazanırsa üç puan daha ekler. İlk sekiz hesabı o gece yapılır.' },
    { spk: 'A', text: 'Bu gece otuz altı takım aynı anda sahada. Her gol, tabloyu yeniden yazar.' },
    { spk: 'A', text: 'Peki PSG kim? Avrupa\'nın son iki şampiyonu. Hocaları Luis Enrique.' },
    { spk: 'A', text: 'Topa sahip olmayı sever, rakibi kendi yarı sahasına hapseder.' },
    { spk: 'A', text: `Rakamlar net: PSG ${sz(rk.turnuva_mac)} maçta ${sz(rk.atilan)} gol attı, sadece ${sz(rk.yenilen)} gol yedi.` },
    { spk: 'A', text: EKS.n ? `Galatasaray'da ise eksikler var: ${EKS.ses}.` : 'Galatasaray\'da ise kadro tam.' },
    { spk: 'A', text: 'Şimdi asıl ilginç kısım. PSG, Şampiyonlar Ligi\'ni üst üste iki kez kazandı.' },
    { spk: 'T', text: 'Son finalde Arsenal\'i penaltılarla yendiler. Yani Paris\'te kolay gece yok!' },
    { spk: 'A', text: `Ama Galatasaray bu sezon gol bulmayı biliyor: ${sz(tr.turnuva_mac)} maçta ${sz(tr.atilan)} gol attı.` },
    { spk: 'A', text: 'Peki Paris\'ten puan nasıl çıkar? Üç adımda bakalım.' },
    { spk: 'A', text: 'Birinci adım, Torreira ve Lemina önünde aralar kapanacak.' },
    { spk: 'A', text: 'İkinci adım, top kazanılınca Yunus boş alana koşacak.' },
    { spk: 'A', text: 'Üçüncü adım, ceza sahasında Deniz Gül fırsatı gole çevirecek.' },
    { spk: 'A', text: 'Şimdi bu gecenin üç kilit ismine bakalım.' },
    { spk: 'A', text: 'Lucas Torreira: PSG\'nin pas trafiğini kesmek onun işi.' },
    { spk: 'A', text: 'Yunus Akgün: geçişlerde hızı, Barış\'ın yokluğunu unutturabilir.' },
    { spk: 'A', text: 'Uğurcan Çakır: Paris gecesinde kalesi çok sınanacak. Belki gecenin kahramanı o olur.' },
    { spk: 'A', text: 'Ve deplasman tribünü. Paris\'te de sarı-kırmızı bir köşe olacak.' },
    { spk: 'T', text: 'Haydi Cimbom, Paris\'te de Aslan kükresin!' },
    { spk: 'A', text: HAVA ? `Maç saatinde Paris'te hava ${HAVA.ozet}, ${sz(HAVA.sicaklik)} derece bekleniyor.` : 'Ocak sonunda Paris soğuk ve yağışlı olabilir. Hava tahminini maç haftası güncelleyeceğiz.' },
    { spk: 'A', text: 'Kâğıt üstünde favori PSG. Ama son haftada hesaplar, sahayı da değiştirir.' },
    { spk: 'T', text: 'Peki kim nasıl oynarsa avantajı alır?' },
    { spk: 'A', text: 'Galatasaray kompakt kalıp kontrada golü bulursa, PSG\'nin sabrı tükenebilir.' },
    { spk: 'A', text: 'Ama PSG erken gol bulursa, Galatasaray açılmak zorunda kalır ve arkada boşluk verir.' },
    { spk: 'A', text: 'Skor uzun süre eşit kalırsa, son dakikalarda diğer maçların skorları da konuşmaya başlar.' },
    { spk: 'A', text: 'Lig aşaması bu gece bitiyor. Kuradan sonra yolu burada birlikte çizeceğiz.' },
    { spk: 'T', text: 'Haydi Cimbom, son düdüğe kadar!' },
    { spk: 'T', text: 'Sen ne diyorsun? Skor tahminini yorumlara yaz; maçtan sonra birlikte bakalım.' },
  ],

  scenes: [
    { type: 'cold', seg: [0, 1] },
    { type: 'card', seg: [2, 4] },
    { type: 'form', seg: [5, 8] },   // v2'de: rival [5,6] + stats [7,8]
    { type: 'intro', seg: [9, 10] },
    { type: 'tactic', seg: [11, 15], formation: '4-2-3-1', beats: [] },
    { type: 'players', seg: [16, 19], items: [] },
    { type: 'atmo', seg: [20, 22] },
    { type: 'balance', seg: [23, 23], lean: 0.35 },
    { type: 'scenplay', seg: [24, 27], title: 'KİM NASIL OYNARSA',
      items: [
        { t: 'Galatasaray kontrası', tab: 'GS kontrası', d: 'PSG\'nin sabrı tükenebilir', adv: 'home', w: 'galatasaray', s: 25,
          play: { ball0: 'a:7', steps: [
            { d: 0.8, ball: 'h:TORREIRA', runs: [['h:TORREIRA', [.40, .46]]], hl: ['h:TORREIRA'] },
            { d: 0.9, ball: 'h:YUNUS', runs: [['h:YUNUS', [.66, .14]], ['a:4', [.62, .24]]], hl: ['h:YUNUS'], zone: { r: [.56, .04, .84, .32], t: 'BOŞ ALAN' } },
            { d: 0.9, ball: 'h:DENİZ GÜL', slow: true, runs: [['h:DENİZ GÜL', [.84, .44]], ['a:3', [.87, .40]]], hl: ['h:DENİZ GÜL'] },
            { d: 0.6, shot: 'away', hl: ['h:DENİZ GÜL'] },
          ] } },
        { t: 'Erken PSG golü', tab: 'Erken PSG golü', d: 'Galatasaray açılır, boşluk verir', adv: 'away', w: 'ama', s: 26,
          play: { ball0: 'a:6', steps: [
            { d: 0.8, ball: 'a:7', runs: [['a:7', [.46, .52]]] },
            { d: 0.9, ball: 'a:8', runs: [['a:8', [.24, .78]], ['h:SINGO', [.30, .84]]], hl: ['a:8'], zone: { r: [.14, .62, .36, .92], t: 'AÇIK KANAT', col: '#FF6B6B' } },
            { d: 0.9, ball: 'a:10', slow: true, runs: [['a:10', [.14, .52]]], hl: ['a:10'] },
            { d: 0.6, shot: 'home', hl: ['a:10'] },
          ] } },
        { t: 'Uzun süre eşitlik', tab: 'Uzun eşitlik', d: 'Diğer maçların skoru da konuşur', adv: 'even', w: 'skor', s: 27,
          play: { ball0: 'h:LEMINA', steps: [
            { d: 1.0, runs: [['h:DENİZ GÜL', [.88, .50]], ['h:SÁNCHEZ', [.87, .40]], ['a:3', [.89, .46]]] },
            { d: 0.9, ball: 'h:SÁNCHEZ', lob: true, slow: true, hl: ['h:SÁNCHEZ'] },
            { d: 0.8, q: true },
          ] } },
      ] },
    { type: 'outro', seg: [28, 30] },
  ],

  cold: { q: 'ASLAN KÜKRER Mİ?',
    play: { ball0: 'h:LEMINA', steps: [
      { d: 1.0, ball: 'h:BATRAKOV', runs: [['h:YUNUS', [.72, .14]], ['a:9', [.50, .40]]], hl: ['h:BATRAKOV'] },
      { d: 1.1, ball: 'h:YUNUS', hl: ['h:YUNUS'] },
      { d: 1.0, ball: 'h:DENİZ GÜL', lob: true, runs: [['h:DENİZ GÜL', [.88, .50]], ['a:3', [.89, .44]]], hl: ['h:DENİZ GÜL'] },
    ] } },

  // Taktik3D: plan (seg çapalı), t3clips.mjs bölüm zamanına hizalar
  plan3d: { ball0: 'a:7', steps: [
    { s: 11, ball: 'a:6', runs: [['a:6', [.52, .42]]] },
    { s: 11, off: 2.0, ball: 'a:9', runs: [['a:9', [.40, .20]]] },
    { s: 12, ball: 'a:8', runs: [['a:8', [.42, .80]]] },
    { s: 13, ball: 'a:7', runs: [['h:TORREIRA', [.34, .44]], ['h:LEMINA', [.34, .58]], ['h:BATRAKOV', [.44, .50]], ['a:7', [.50, .50]]], hl: ['h:TORREIRA', 'h:LEMINA'], zone: { r: [.22, .30, .42, .70], t: 'SIKI BLOK' } },
    { s: 14, ball: 'h:TORREIRA', runs: [['h:TORREIRA', [.40, .48]], ['a:7', [.44, .50]]], hl: ['h:TORREIRA'] },
    { s: 14, off: 1.4, ball: 'h:YUNUS', runs: [['h:YUNUS', [.70, .16]], ['a:4', [.66, .26]]], hl: ['h:YUNUS'], zone: { r: [.56, .04, .86, .32], t: 'BOŞ ALAN' } },
    { s: 15, runs: [['h:DENİZ GÜL', [.86, .46]], ['h:YUNUS', [.80, .22]], ['a:2', [.89, .54]], ['a:3', [.89, .40]]], hl: ['h:DENİZ GÜL'], zone: { r: [.83, .26, 1.0, .74], t: 'CEZA SAHASI' } },
    { s: 15, off: 1.6, ball: 'h:DENİZ GÜL', slow: true, hl: ['h:DENİZ GÜL'], d: 1.0 },
    { d: 0.6, shot: 'away', hl: ['h:DENİZ GÜL'] },
  ] },
  t3: {
    cold: [{ play: 'cold', lead: .6 }],
    plan: [{ play: 'plan3d' }],
    scen: [ { play: 0, s: 25, bar: { score: '0–0', min: 23 } }, { play: 1, s: 26, bar: { score: '0–0', min: 11 } }, { play: 2, s: 27, bar: { score: '0–0', min: 84 } } ],
  },

  v2: [
    { k: 'hook',   seg: [0, 1], big: ['ASLAN', 'KÜKRER Mİ?'], bigKeys: ['aslan', 'kükrer'], sub: 'PARİS · ÇARŞAMBA 23:00', clip: 'cold', img: 'paris.jpg' },
    { k: 'stakes', seg: [2, 4], pts: tr.turnuva_puan, rank: tr.turnuva_sira, win: tr.turnuva_puan + 3, games: tr.turnuva_mac },
    { k: 'rival',  seg: [5, 6], img: 'paris2.jpg', imgs: [[5, 'paris2.jpg'], [6, 'rakip_oyuncu.jpg']], name: 'PSG', key: 'psg', facts: ['ÜST ÜSTE 2 ŞAMPİYONLUK', 'HOCA: LUIS ENRIQUE'] },
    { k: 'stats',  seg: [7, 8], kick: 'RAKAMLAR NE DİYOR? · ŞL LİG AŞAMASI', src: 'KAYNAK: UEFA · ' + G._toplandi.slice(0, 10).split('-').reverse().join('.'),
      rows: [ { l: 'PUAN', a: tr.turnuva_puan, b: rk.turnuva_puan, s: 7, key: 'rakamlar' },
              { l: 'ATTIĞI GOL', a: tr.atilan, b: rk.atilan, s: 7, key: 'attı' },
              { l: 'YEDİĞİ GOL', a: tr.yenilen, b: rk.yenilen, s: 7, key: 'sadece', az: true } ],
      note: EKS.n ? EKS.ekran : null, noteS: 8, noteKey: 'eksikler' },
    { k: 'wow',    seg: [9, 10], nums: [{ v: 2, u: '×', s: 'ÜST ÜSTE AVRUPA ŞAMPİYONU', key: 'iki' }, { v: 0, u: '', s: 'SON FİNAL · ARSENAL · PENALTILAR', pre: '4-3' }] },
    { k: 'clip',   seg: [11, 15], title: 'PARİS\'TEN PUAN NASIL ÇIKAR?', steps: [[13, 'SIKI BLOK'], [14, 'HIZLI ÇIKIŞ'], [15, 'DENİZ GÜL']] },
    { k: 'players', seg: [16, 19], cards: [
      { s: 17, nm: 'TORREIRA', img: 'oyuncu1.jpg', stat: 'PAS TRAFİĞİNİ KESER', line: 'Orta sahanın kalkanı' },
      { s: 18, nm: 'YUNUS', img: 'oyuncu2.jpg', stat: 'GEÇİŞLERDE HIZ', line: 'Barış\'ın yokluğunu unutturabilir' },
      { s: 19, nm: 'UĞURCAN', img: 'oyuncu3.jpg', stat: 'ÇOK SINANACAK', line: 'Belki gecenin kahramanı' } ] },
    { k: 'crowd',  seg: [20, 22], img: 'tribun.jpg', img2: 'aslan2.jpg', kick: 'PARİS · DEPLASMAN TRİBÜNÜ', chant: ['ASLAN', 'KÜKRESİN'], chantKeys: ['aslan', 'kükresin'], wx: HAVA ? `PARİS · MAÇ SAATİ · ${HAVA.sicaklik}°C · ${HAVA.ozet.toLocaleUpperCase('tr-TR')}` : 'OCAK · PARİS · MAÇ HAFTASI GÜNCELLENECEK' },
    { k: 'fav',    seg: [23, 23], fav: 'PSG', but: 'AMA SON HAFTA HESAPLARI SAHAYI DEĞİŞTİRİR' },
    { k: 'clip',   seg: [24, 27], title: 'KİM NASIL OYNARSA', steps: [[25, 'GS KONTRASI'], [26, 'ERKEN PSG GOLÜ'], [27, 'UZUN EŞİTLİK']] },
    { k: 'outro',  seg: [28, 30], img: 'aslan.jpg', next: 'LİG AŞAMASI BİTİYOR · SIRADA KURA', chant: ['HAYDİ', 'CİMBOM'] },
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
