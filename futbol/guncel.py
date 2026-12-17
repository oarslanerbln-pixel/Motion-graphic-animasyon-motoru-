#!/usr/bin/env python3
"""Maç öncesi güncelleme: güncel puan/sıra/form/eksikler + maça özgü istatistikler + hava.

    python3 futbol/guncel.py --ep psg_gs            # topla → out/<ep>/guncel_taslak.json + guncel_rapor.md
    python3 futbol/guncel.py --ep psg_gs --onayla   # taslağı futbol/data/<ep>_guncel.json'a yazar (şablonlar bunu kullanır)

Veri dosyasında `mac` bloğu gerekir: { tarih:'2027-01-27', saat:'23:00', sehir:'Paris', lat, lon, turnuva, tr:'Galatasaray', rakip:'Paris Saint-Germain' }.
Kaynak: Gemini + Google Arama (iki bağımsız çalıştırma; sayılar karşılaştırılır, uyuşmayanlar KONTROL olarak işaretlenir) ve
Open-Meteo (maça ≤16 gün kala). Anahtar ortamın network secret'ıdır (x-goog-api-key); bu betik anahtar okumaz/yazmaz.
Kurallar: ekranda/seste yüzde ve oran yok; kaynaksız sayı kullanılmaz; taslak insan onayından geçmeden şablonlara girmez.
"""
import argparse, datetime as dt, json, re, subprocess, sys, time, urllib.request, urllib.error
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent)); import eplib

ROOT = eplib.ROOT
API = 'https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent'
MODELS = ['gemini-3.1-pro-preview', 'gemini-3.8-flash']

SCHEMA = '''{
 "tr":    {"ad": str, "turnuva_puan": int, "turnuva_sira": int, "turnuva_mac": int, "galibiyet": int, "beraberlik": int, "maglubiyet": int,
           "atilan": int, "yenilen": int, "lig_sira": int|null, "lig_puan": int|null,
           "son5": [{"tarih": "YYYY-MM-DD", "rakip": str, "ic_dis": "iç"|"dış", "skor": "2-1 (bu takımın golü önce)", "turnuva": str}],
           "eksikler": [{"oyuncu": str, "neden": "sakat"|"cezalı"|"belirsiz", "not": str}],
           "teknik_direktor": str},
 "rakip": { aynı alanlar },
 "istatistik": [ {"baslik": "kısa Türkçe başlık", "tr": number, "rakip": number, "birim": "gol"|"maç"|"şut"|..., "kapsam": "ör. bu sezon UCL, 6 maç", "kaynak": "site adı"} ],
 "ilginc": [ {"bilgi": "tek cümle, sayı içerebilir, Türkçe", "kaynak": "site adı"} ],
 "son_karsilasma": [{"tarih": "YYYY-MM-DD", "skor": str, "turnuva": str}]
}'''

PROMPT = '''Bugünün tarihi {bugun}. Web'de ara ve SADECE güncel, doğrulanabilir bilgi ver.
Maç: {rakip} – {tr} · {turnuva} · {tarih} {saat} · {sehir}.
"tr" = {tr}, "rakip" = {rakip}.

İstenenler:
1. Her iki takımın bu turnuvadaki güncel durumu (puan, sıra, oynanan maç, G/B/M, attığı ve yediği gol), ligdeki sırası ve puanı.
2. Her iki takımın tüm kulvarlarda SON 5 maçı (en yeni önce).
3. Sakat/cezalı/belirsiz oyuncular (yalnızca son haberlere göre).
4. Bu maça özgü, anlatımda işe yarayacak 4–6 karşılaştırmalı istatistik: ör. turnuvada maç başı gol, son 15 dakikada atılan/yenilen gol,
   duran toptan gol, deplasman/iç saha karnesi, kalesini gole kapatma sayısı, en golcü oyuncunun gol sayısı. Yüzde ve oran DEĞİL, sayım (adet) olsun.
5. 2–3 "ilginç bilgi" (izleyiciye "vay be" dedirtecek, doğrulanmış).
6. İki takımın birbirine karşı son resmi maçları (varsa).

Bulamadığın alanı null bırak, ASLA tahmin etme. Her istatistiğe kaynak sitesini yaz.
Yanıtın YALNIZCA aşağıdaki şemaya uyan tek bir ```json bloğu olsun:
{schema}'''


def _call(model, prompt, search, timeout=300):
    body = {'contents': [{'parts': [{'text': prompt}]}], 'generationConfig': {'temperature': 0.2}}
    if search: body['tools'] = [{'google_search': {}}]
    req = urllib.request.Request(API.format(m=model), json.dumps(body).encode(), {'content-type': 'application/json'})
    for k in range(4):   # ağ kopması / 5xx: artan beklemeyle tekrar
        try:
            with urllib.request.urlopen(req, timeout=timeout) as r:
                c = json.load(r)['candidates'][0]; break
        except (urllib.error.URLError, ConnectionError, TimeoutError) as e:
            if k == 3 or (isinstance(e, urllib.error.HTTPError) and e.code < 500 and e.code != 429): raise
            time.sleep(5 * 2 ** k)
    return ''.join(p.get('text', '') for p in c['content']['parts']), c.get('groundingMetadata') or {}


def gemini(model, prompt, tries=3):
    """1) Google Arama ile serbest metin araştırma (arama yapılmadıysa tekrar; hiç yapılmazsa hata),
       2) araçsız çağrı ile yalnızca o metinden JSON'a dönüştürme (yeni bilgi eklenmez)."""
    for k in range(tries):
        text, gm = _call(model, prompt.split('Yanıtın YALNIZCA')[0] +
                         'Önce web\'de ara. Yanıtı madde madde Türkçe yaz; her bilginin yanına kaynak sitesini ve haberin tarihini ekle.', True)
        chunks = [x['web'] for x in gm.get('groundingChunks', []) if 'web' in x]
        if chunks: break
        print(f'  {model}: arama yapılmadı, tekrar ({k + 1})', flush=True)
    else:
        raise RuntimeError(f'{model}: Google Arama kullanılmadı; bilgi doğrulanamaz')
    conv = ('Aşağıdaki araştırma notunu verilen JSON şemasına dönüştür. YALNIZCA notta açıkça yazan bilgiyi kullan; '
            'notta olmayan alanı null bırak, hiçbir şey ekleme veya tahmin etme. Yalnızca tek bir ```json bloğu yaz.\n\nŞEMA:\n'
            + SCHEMA + '\n\nNOT:\n' + text)
    out, _ = _call(model, conv, False)
    m = re.search(r'```json\s*(\{.*\})\s*```', out, re.S) or re.search(r'(\{.*\})', out, re.S)
    if not m: raise ValueError(f'{model}: JSON yok: {out[:300]}')
    data = json.loads(m.group(1))
    src = sorted({(x.get('title') or x.get('uri', '')) for x in chunks})
    data['_model'] = model; data['_aramalar'] = gm.get('webSearchQueries', []); data['_not'] = text
    return data, src


def hava(mac):
    """Open-Meteo: maça ≤16 gün kala saatlik tahmin; yoksa None."""
    gun = dt.date.fromisoformat(mac['tarih']); kalan = (gun - dt.date.today()).days
    if not (0 <= kalan <= 15): return {'durum': f'tahmin yok (maça {kalan} gün var; Open-Meteo ≤16 gün)'}
    url = (f"https://api.open-meteo.com/v1/forecast?latitude={mac['lat']}&longitude={mac['lon']}"
           f"&hourly=temperature_2m,precipitation_probability,precipitation,wind_speed_10m&timezone=auto"
           f"&start_date={mac['tarih']}&end_date={mac['tarih']}")
    with urllib.request.urlopen(url, timeout=60) as r: d = json.load(r)['hourly']
    # yerel saat: TSİ saatinden şehir saatine (UTC farkı veri dosyasında 'utc' ile verilir; yoksa TSİ kabul)
    h = int(mac['saat'][:2]) - (3 - mac.get('utc', 3)); h = max(0, min(23, h))
    v = {k: d[k][h] for k in ('temperature_2m', 'precipitation_probability', 'precipitation', 'wind_speed_10m')}
    yag = v['precipitation_probability'] or 0
    ozet = 'yağmurlu' if yag >= 60 else ('yağmur ihtimali var' if yag >= 30 else 'kuru')
    soguk = 'soğuk' if v['temperature_2m'] <= 6 else ('serin' if v['temperature_2m'] <= 14 else 'ılık')
    return {'durum': 'tahmin', 'yerel_saat': f'{h:02d}:00', 'sicaklik': round(v['temperature_2m']), 'yagis_ihtimali_ham': yag,
            'ruzgar_kmh': round(v['wind_speed_10m']), 'ozet': f'{soguk}, {ozet}', 'kaynak': 'Open-Meteo'}


def _ad(x):
    import unicodedata
    return ''.join(c for c in unicodedata.normalize('NFKD', x.lower()) if not unicodedata.combining(c)).replace('ı', 'i').strip()


NUM = ['turnuva_puan', 'turnuva_sira', 'turnuva_mac', 'galibiyet', 'beraberlik', 'maglubiyet', 'atilan', 'yenilen', 'lig_sira', 'lig_puan']

def karsilastir(a, b):
    """İki çalıştırmanın sayılarını karşılaştır; birleşik değer + kontrol listesi."""
    out, kontrol = json.loads(json.dumps(a)), []
    for t in ('tr', 'rakip'):
        for k in NUM:
            x, y = (a.get(t) or {}).get(k), (b.get(t) or {}).get(k)
            if x is None and y is not None: out[t][k] = y; kontrol.append(f'{t}.{k}: yalnız 2. kaynakta ({y})')
            elif x is not None and y is not None and x != y: kontrol.append(f'{t}.{k}: {x} ≠ {y}')
            elif x is not None and y is None: kontrol.append(f'{t}.{k}: yalnız 1. kaynakta ({x})')
        ea = {_ad(e['oyuncu']) for e in (a.get(t) or {}).get('eksikler') or []}
        eb = {_ad(e['oyuncu']) for e in (b.get(t) or {}).get('eksikler') or []}
        for o in sorted(ea ^ eb): kontrol.append(f'{t}.eksikler: "{o}" yalnız bir kaynakta')
        if b:
            tum = {_ad(e['oyuncu']): e for e in ((b.get(t) or {}).get('eksikler') or []) + ((a.get(t) or {}).get('eksikler') or [])}
            out[t]['eksikler'] = [dict(e, teyit=('iki kaynak' if k in ea & eb else 'TEK KAYNAK')) for k, e in tum.items()]
    # istatistikler: başlığı benzer olanlar eşleşir; değer farkı kontrol
    bi = {re.sub(r'\W', '', s['baslik'].lower()): s for s in b.get('istatistik') or []}
    for s in out.get('istatistik') or []:
        o = bi.get(re.sub(r'\W', '', s['baslik'].lower()))
        s['dogrulama'] = 'iki kaynak' if o and (o.get('tr'), o.get('rakip')) == (s.get('tr'), s.get('rakip')) else ('FARKLI' if o else 'tek kaynak')
    return out, kontrol


def with_G(ep, G, fn):
    """Verilen değerlerle bölümü yükle (geçici guncel dosyası ile)."""
    p = ROOT / 'futbol' / 'data' / f'{ep}_guncel.json'; eski = p.read_text() if p.exists() else None
    try:
        p.write_text(json.dumps({'degerler': G, 'toplandi': dt.datetime.now().isoformat(timespec='minutes'), 'durum': 'taslak'}, ensure_ascii=False))
        return fn(ep)
    finally:
        p.write_text(eski) if eski is not None else p.unlink()


def cakisma(EP, G):
    """Eksik/cezalı oyuncu senaryoda (muhtemel 11, 3D oyunlar, oyuncu kartları, metin) geçiyor mu?"""
    metin = _ad(json.dumps({k: EP.get(k) for k in ('lineup', 'plan3d', 'cold', 'scenes', 'v2', 'segs')}, ensure_ascii=False))
    out = []
    for e in G['tr'].get('eksikler') or []:
        parcalar = [p for p in _ad(e['oyuncu']).split() if len(p) > 3]
        hit = [p for p in parcalar if re.search(r'\b' + re.escape(p) + r'\b', metin)]
        if hit: out.append(f"{e['oyuncu']} ({e['neden']}, {e.get('teyit', '?')}) senaryoda geçiyor: {', '.join(hit)}")
    return out


def rapor(ep, T, kontrol, kaynaklar, hv, segs_old, segs_new, EP=None):
    G = T
    L = [f'# Maç öncesi güncelleme · {ep}', f'Toplandı: {dt.datetime.now():%d.%m.%Y %H:%M}', '',
         '## Durum', '| | ' + G['tr'].get('ad', 'TR') + ' | ' + G['rakip'].get('ad', 'Rakip') + ' |', '|---|---|---|']
    for k in NUM:
        L.append(f"| {k} | {G['tr'].get(k)} | {G['rakip'].get(k)} |")
    for t in ('tr', 'rakip'):
        L += ['', f"## Son 5 · {G[t].get('ad')}"] + [f"- {m.get('tarih')} {m.get('ic_dis')} {m.get('rakip')} {m.get('skor')} ({m.get('turnuva')})" for m in G[t].get('son5') or []]
        L += [f"**Eksikler:** " + (', '.join(f"{e['oyuncu']} ({e['neden']}, {e.get('teyit', '?')})" for e in G[t].get('eksikler') or []) or 'yok/bilinmiyor')]
    L += ['', '## Maça özgü istatistikler (aday)', '| başlık | TR | rakip | kapsam | kaynak | doğrulama |', '|---|---|---|---|---|---|']
    L += [f"| {s['baslik']} | {s.get('tr')} | {s.get('rakip')} | {s.get('kapsam')} | {s.get('kaynak')} | {s.get('dogrulama')} |" for s in G.get('istatistik') or []]
    L += ['', '## İlginç bilgi adayları'] + [f"- {x['bilgi']} ({x.get('kaynak')})" for x in G.get('ilginc') or []]
    L += ['', '## Hava', json.dumps(hv, ensure_ascii=False)]
    ck = cakisma(EP, G) if EP else []
    L += ['', '## ⚠ SENARYO ÇAKIŞMASI (eksik oyuncu metinde/3D oyunda/kadroda)'] + ([f'- {c}' for c in ck] or ['- yok'])
    L += ['', '## KONTROL EDİLECEKLER (iki kaynak uyuşmadı)'] + ([f'- {k}' for k in kontrol] or ['- yok'])
    deg = [i for i, (a, b) in enumerate(zip(segs_old, segs_new)) if a != b]
    L += ['', '## Değişecek replikler'] + [f'- seg {i}: "{segs_old[i][1]}" → "{segs_new[i][1]}"' for i in deg] + (['- yok'] if not deg else [])
    if deg:
        L += ['', 'Onaydan sonra:', '```bash', f'python3 futbol/guncel.py --ep {ep} --onayla',
              f'python3 futbol/tts_gemini.py --ep {ep} --voice Charon --model gemini-3.8-flash-tts --no-style --para scene --only {",".join(map(str, deg))}',
              '```']
    L += ['', '## Arama kaynakları'] + [f'- {s}' for s in kaynaklar]
    return '\n'.join(L), deg


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--ep', required=True); ap.add_argument('--onayla', action='store_true')
    a = ap.parse_args(); od = ROOT / 'out' / a.ep; od.mkdir(parents=True, exist_ok=True)
    taslak = od / 'guncel_taslak.json'
    if a.onayla:
        T = json.loads(taslak.read_text()); T['durum'] = 'onaylı'; T['onay'] = f'{dt.datetime.now():%Y-%m-%d %H:%M}'
        (ROOT / 'futbol' / 'data' / f'{a.ep}_guncel.json').write_text(json.dumps(T, ensure_ascii=False, indent=1))
        print('onaylandı →', f'futbol/data/{a.ep}_guncel.json'); return
    takim = {'turnuva_mac': 0, 'turnuva_puan': 0, 'turnuva_sira': 0, 'atilan': 0, 'yenilen': 0, 'eksikler': []}
    try: EP = eplib.load_ep(a.ep)
    except Exception: EP = with_G(a.ep, {'tr': dict(takim), 'rakip': dict(takim), 'hava': None}, eplib.load_ep)  # ilk çalıştırma
    mac = EP.get('mac')
    if not mac: sys.exit('veri dosyasında `mac` bloğu yok')
    p = PROMPT.format(bugun=dt.date.today().isoformat(), schema=SCHEMA, **mac)
    runs, kaynaklar = [], set()
    for m in MODELS:
        print('arama:', m, flush=True)
        try: d, src = gemini(m, p); runs.append(d); kaynaklar |= set(src)
        except Exception as e: print('  hata:', e)
    if len(runs) == 1:  # bir model aramayı reddetti → ikinci bağımsız arama, çalışan modelle
        print('arama (ikinci örnek):', MODELS[-1], flush=True)
        try: d, src = gemini(MODELS[-1], p); runs.append(d); kaynaklar |= set(src)
        except Exception as e: print('  hata:', e)
    if not runs: sys.exit('hiçbir arama sonuç vermedi')
    G, kontrol = karsilastir(runs[0], runs[1] if len(runs) > 1 else {})
    if len(runs) < 2: kontrol = ['yalnız TEK arama çalıştı: tüm sayılar ve eksikler elle doğrulanmalı']
    hv = hava(mac); G['hava'] = hv
    taslak.write_text(json.dumps({'durum': 'taslak', 'toplandi': dt.datetime.now().isoformat(timespec='minutes'),
                                  'kontrol': kontrol, 'kaynaklar': sorted(kaynaklar), 'degerler': G, 'ham': runs}, ensure_ascii=False, indent=1))
    try: eski = eplib.load_segs(a.ep)
    except Exception:  # ilk çalıştırma: sıfır değerli şablonla karşılaştır → şablonlu tüm replikler listelenir
        eski = with_G(a.ep, {'tr': dict(takim), 'rakip': dict(takim), 'hava': None}, eplib.load_segs)
    yeni = with_G(a.ep, G, eplib.load_segs); EP = with_G(a.ep, G, eplib.load_ep)
    md, deg = rapor(a.ep, G, kontrol, sorted(kaynaklar), hv, eski, yeni, EP)
    taslak.write_text(json.dumps({'durum': 'taslak', 'toplandi': dt.datetime.now().isoformat(timespec='minutes'),
                                  'kontrol': kontrol, 'kaynaklar': sorted(kaynaklar), 'degerler': G, 'ham': runs}, ensure_ascii=False, indent=1))
    (od / 'guncel_rapor.md').write_text(md)
    print(md)


if __name__ == '__main__':
    main()
