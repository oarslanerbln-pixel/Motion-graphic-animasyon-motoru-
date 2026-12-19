#!/usr/bin/env python3
"""ElevenLabs ses seçimi: hesaptaki sesleri + kütüphanedeki Türkçe erkek anlatıcıları listeler ve aynı metinle örnek üretir.
    python3 futbol/el_sesler.py                      # listele + ilk 6 aday için örnek (out/el_deneme/*.mp3)
    python3 futbol/el_sesler.py --ids ID1,ID2        # yalnızca bu sesler
Anahtar: ortamın network secret'ı (xi-api-key, host api.elevenlabs.io) ya da ELEVENLABS_API_KEY.
Kütüphane sesi (shared) ilk kullanımdan önce hesaba eklenmelidir: --add ile eklenir.
"""
import argparse, json, os, sys, urllib.parse, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
API = 'https://api.elevenlabs.io'
HDR = {'xi-api-key': os.environ.get('ELEVENLABS_API_KEY', 'proxy'), 'Content-Type': 'application/json'}
METIN = ('Golcüler yok. Galatasaray, Feyenoord karşısında golü nereden bulacak? '
         'Salı akşamı, RAMS Park. Rakip Hollanda\'dan Feyenoord. Saat yirmi kırk beş. '
         'Kazanırsa ilk sekiz kapısı aralanır. Haydi Cimbom, ilk sekiz için son viraj!')

def get(p, q=None):
    u = API + p + ('?' + urllib.parse.urlencode(q) if q else '')
    with urllib.request.urlopen(urllib.request.Request(u, headers=HDR), timeout=60) as r: return json.load(r)

def post(p, body, raw=False):
    with urllib.request.urlopen(urllib.request.Request(API + p, json.dumps(body).encode(), HDR), timeout=180) as r:
        return r.read() if raw else json.load(r)

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--ids', default=''); ap.add_argument('--n', type=int, default=6)
    ap.add_argument('--model', default='eleven_v3'); ap.add_argument('--add', action='store_true', help='kütüphane adaylarını hesaba ekle')
    a = ap.parse_args(); out = ROOT / 'out' / 'el_deneme'; out.mkdir(parents=True, exist_ok=True)
    own = get('/v1/voices').get('voices', [])
    print('HESAPTAKİ SESLER:'); [print(f"  {v['voice_id']}  {v['name']}  {v.get('labels', {})}") for v in own]
    cands = [(v['voice_id'], v['name'], None) for v in own if 'tr' in json.dumps(v.get('labels', {})).lower() or 'turk' in json.dumps(v).lower()]
    try:
        sh = get('/v1/shared-voices', {'language': 'tr', 'gender': 'male', 'page_size': 30, 'sort': 'usage_character_count_1y'}).get('voices', [])
    except Exception as e: sh = []; print('kütüphane okunamadı:', e)
    print('KÜTÜPHANE (Türkçe, erkek):')
    for v in sh:
        print(f"  {v['voice_id']}  {v['name']}  {v.get('use_case', '')}  {v.get('accent', '')}  {v.get('description', '')[:70]}")
        cands.append((v['voice_id'], v['name'], v.get('public_owner_id')))
    if a.ids: cands = [c for c in cands if c[0] in a.ids.split(',')] or [(i, i, None) for i in a.ids.split(',')]
    for vid, name, owner in cands[:a.n] if not a.ids else cands:
        if owner and a.add:
            try: post(f'/v1/voices/add/{owner}/{vid}', {'new_name': f'KS {name}'[:40]}); print('  eklendi:', name)
            except Exception as e: print('  eklenemedi:', name, e)
        try:
            mp3 = post(f'/v1/text-to-speech/{vid}', {'text': METIN, 'model_id': a.model, 'language_code': 'tr'}, raw=True)
            f = out / f"{''.join(ch for ch in name if ch.isalnum())[:24]}_{vid[:6]}.mp3"; f.write_bytes(mp3); print('  örnek:', f)
        except Exception as e: print('  örnek üretilemedi:', name, e, file=sys.stderr)

if __name__ == '__main__':
    main()
