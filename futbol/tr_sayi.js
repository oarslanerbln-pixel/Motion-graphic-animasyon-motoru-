// Türkçe sayı yazımı (seslendirme metni için): sz(12) → "on iki", sira(12) → "on ikinci"
// Veri dosyalarında şablon cümlelerde kullanılır; ep.mjs bunu veri dosyasından önce yükler.
(function (W) {
  const BIR = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'];
  const ON = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
  function sz(n) {
    n = Math.round(+n);
    if (!isFinite(n)) throw new Error('sz: sayı değil: ' + n);
    if (n === 0) return 'sıfır';
    if (n < 0) return 'eksi ' + sz(-n);
    const w = [];
    if (n >= 1000) { const k = Math.floor(n / 1000); w.push(k === 1 ? 'bin' : sz(k) + ' bin'); n %= 1000; }
    if (n >= 100) { const h = Math.floor(n / 100); w.push(h === 1 ? 'yüz' : BIR[h] + ' yüz'); n %= 100; }
    if (n >= 10) { w.push(ON[Math.floor(n / 10)]); n %= 10; }
    if (n) w.push(BIR[n]);
    return w.join(' ');
  }
  // sıra sayısı: son kelimeye ünlü uyumuna göre -(i)nci/-ıncı/-uncu/-üncü
  function sira(n) {
    const s = sz(n).replace(/dört$/, 'dörd');
    const last = s.slice(-1);
    const v = (s.match(/[aeıioöuü]/g) || []).pop();
    const suf = { a: 'ıncı', ı: 'ıncı', e: 'inci', i: 'inci', o: 'uncu', u: 'uncu', ö: 'üncü', ü: 'üncü' }[v];
    return /[aeıioöuü]/.test(last) ? s + suf.slice(1) : s + suf;
  }
  // "a, b ve c"
  const liste = a => a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' ve ' + a[a.length - 1];
  // Eksikler (guncel.json): yalnız iki kaynakta teyitli olanlar; kısa ad sözlüğü veri dosyasından (yoksa soyad).
  // → { ses: 'Osimhen ve Leão sakat, Barış Alper ve Sánchez cezalı', ekran: 'SAKAT: OSİMHEN, LEÃO · CEZALI: …', n }
  function eksik(list, kisa = {}, max = 4) {
    const ad = e => kisa[e.oyuncu] || e.oyuncu.split(' ').slice(-1)[0];
    const ok = (list || []).filter(e => e.teyit !== 'TEK KAYNAK' && e.neden !== 'belirsiz').slice(0, max);
    const grup = ['sakat', 'cezalı'].map(n => [n, ok.filter(e => e.neden === n).map(ad)]).filter(([, a]) => a.length);
    const up = x => x.toLocaleUpperCase('tr-TR');
    return { n: ok.length, ses: grup.map(([n, a]) => liste(a) + ' ' + n).join(', '),
      ekran: grup.map(([n, a]) => up(n + ': ' + a.join(', '))).join(' · ') };
  }
  W.TR = { sz, sira, liste, eksik };
})(typeof window !== 'undefined' ? window : globalThis);
