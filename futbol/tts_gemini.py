#!/usr/bin/env python3
"""Gemini TTS → voice.wav + gerçek segment zamanları (data/<ep>_tl.js). KIRK SEKİZ ana ses motoru.

Her replik ayrı sentezlenir (kesin zamanlama, önbellek, tek replik yeniden üretilebilir).
Personalar: ANALİST = Charon (sakin, net), TRİBÜN = Puck (enerjik). Üslup, metnin önüne doğal dil talimatı
olarak eklenir; 2.5 Pro bunu okumaz, talimat olarak uygular (3.8 Flash talimatı okuduğu için --no-style ile kullanılır).

Kalite kontrolü (varsayılan açık): her replik üretilir üretilmez Whisper-small ile dinlenir ve metinle karşılaştırılır.
Uymazsa (model talimatı okuduysa, kelime yuttuysa) yeniden üretilir; ikinci denemede üslup talimatı kaldırılır.
Telaffuz sözlüğü: futbol/telaffuz.json → yalnızca TTS'e giden metne uygulanır, altyazı değişmez.

Anahtar: ortamın network secret'ı (x-goog-api-key, host generativelanguage.googleapis.com) proxy'de eklenir;
ya da GEMINI_API_KEY ortam değişkeni.
    python3 futbol/tts_gemini.py --ep gs_aek_uzun                # tüm bölüm
    python3 futbol/tts_gemini.py --ep gs_aek_uzun --only 3,7     # tek replikleri yeniden üret (önbelleği sil)
"""
import argparse, base64, json, os, re, subprocess, sys, time, urllib.error, urllib.request
from pathlib import Path
import numpy as np
from difflib import SequenceMatcher

ROOT = Path(__file__).resolve().parent.parent
SR_IN, SR = 24000, 48000
NATURAL = ('Doğal ve gerçekçi bir tonla oku: deneyimli bir Türk spor yorumcusu, izleyiciyle sohbet eder gibi. Abartma, rol yapma; '
           'cümlenin anlamına göre kendiliğinden vurgu yap, heyecanlı cümlelerde enerjiyi hafifçe yükselt. İstanbul Türkçesi.')
PERSONA = {
    'A': ('Charon', 'Sakin, net ve güven veren deneyimli bir futbol analisti gibi oku. Doğal tonlama, orta tempo, '
                    'isimlerde ve sayılarda hafif vurgu. İstanbul Türkçesi.'),
    'T': ('Puck',   'Enerjik ve heyecanlı genç bir taraftar sunucu gibi oku. Canlı tempo, gülümseyerek, coşkulu ama '
                    'bağırmadan. İstanbul Türkçesi.'),
}

ASR_DIR = Path('/home/user/asr_models/sherpa-onnx-whisper-small')
_REC = None
def asr(y48):
    """48 kHz mono → Whisper-small (tr) metni; model yoksa None."""
    global _REC
    if _REC is None:
        if not (ASR_DIR / 'small-encoder.int8.onnx').exists(): return None
        import sherpa_onnx
        _REC = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=str(ASR_DIR / 'small-encoder.int8.onnx'), decoder=str(ASR_DIR / 'small-decoder.int8.onnx'),
                                                          tokens=str(ASR_DIR / 'small-tokens.txt'), language='tr', task='transcribe', num_threads=2)
    y = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-ar', '16000', '-f', 'f32le', '-'],
                       input=y48.astype(np.float32).tobytes(), capture_output=True, check=True).stdout
    st = _REC.create_stream(); st.accept_waveform(16000, np.concatenate([np.frombuffer(y, np.float32), np.zeros(8000, np.float32)]))
    _REC.decode_stream(st); return st.result.text

SAYI = set('sıfır bir iki üç dört beş altı yedi sekiz dokuz on yirmi otuz kırk elli altmış yetmiş seksen doksan yüz bin'.split())
def _norm(t, drop_num):
    t = t.replace('İ', 'i').replace('I', 'ı').lower()
    ws = re.findall(r"[a-zçğıöşüâîûéáíóú0-9]+", t)
    ws = [w for w in ws if not any(ch.isdigit() for ch in w)]          # rakamlar ASR'de yazıyla gelebilir
    if drop_num: ws = [w for w in ws if w not in SAYI]
    return ''.join(ws)

def score(text, heard):
    """(benzerlik 0–1, uzunluk oranı). Talimat okunursa uzunluk oranı yükselir, benzerlik düşer."""
    a, b = _norm(text, True), _norm(heard, True)
    if not a: return 1.0, 1.0
    return SequenceMatcher(None, a, b).ratio(), len(b) / len(a)

def qa_ok(sim, lr): return sim >= .80 and .88 <= lr <= 1.18   # 38 doğru replikte: sim ≥ .92, oran .92–1.03

def load_lex():
    f = ROOT / 'futbol' / 'telaffuz.json'
    return json.loads(f.read_text(encoding='utf-8')).get('gemini', {}) if f.exists() else {}

def say(text, lex):
    for k, v in lex.items(): text = re.sub(rf'(?<![\wÇĞİÖŞÜçğıöşü]){re.escape(k)}', v, text)
    return text

def load_segs(ep):
    js = (ROOT / 'futbol' / 'data' / f'{ep}.js').read_text(encoding='utf-8')
    block = js[js.index('segs:'):js.index('],', js.index('segs:'))]
    return [(m.group(1), m.group(2).replace("\\'", "'"))
            for m in re.finditer(r"spk:\s*'(\w)',\s*text:\s*'((?:[^'\\]|\\.)*)'", block)]

def synth(text, spk, model, style=True, voice=None, retries=4):
    v, st = PERSONA[spk]
    if voice: v, st = voice, NATURAL   # tek anlatıcı: aynı ses, doğal yorumcu tonu
    prompt = f'{st}\n\n{text}' if style else text   # model talimatı okursa: o replik için --only N --no-style
    body = {'contents': [{'parts': [{'text': prompt}]}],
            'generationConfig': {'responseModalities': ['AUDIO'],
                                 'speechConfig': {'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': v}}}}}
    hdr = {'Content-Type': 'application/json'}
    if os.environ.get('GEMINI_API_KEY'): hdr['x-goog-api-key'] = os.environ['GEMINI_API_KEY']
    url = f'https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent'
    for i in range(retries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, json.dumps(body).encode(), hdr), timeout=180) as r:
                d = json.load(r)
            return np.frombuffer(base64.b64decode(d['candidates'][0]['content']['parts'][0]['inlineData']['data']), '<i2').astype(np.float32) / 32768
        except urllib.error.HTTPError as e:
            msg = e.read().decode('utf-8', 'replace')[:300]; print(f'  deneme {i + 1}: HTTP {e.code} {msg}', file=sys.stderr)
            if e.code in (400, 401, 403, 404): break
            time.sleep(5 * 2 ** i)   # 429/5xx: bekle
        except Exception as e:
            print(f'  deneme {i + 1}: {e}', file=sys.stderr); time.sleep(3 * 2 ** i)
    raise SystemExit('TTS başarısız')

CHAIN = ('highpass=f=60,equalizer=f=3000:t=q:w=1.2:g=1,deesser=i=0.25,'
         'acompressor=threshold=-20dB:ratio=2:attack=10:release=150:makeup=1.5')

def to48(x, sr, af):
    p = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-af', f'aresample=48000:resampler=soxr,{af},alimiter=limit=0.89:level=disabled',
                        '-f', 'f32le', '-ac', '1', '-'], input=x.astype(np.float32).tobytes(), capture_output=True, check=True)
    return np.frombuffer(p.stdout, np.float32).copy()

def trim(x, thr=.006):
    idx = np.where(np.abs(x) > thr)[0]
    return x if not len(idx) else x[max(0, idx[0] - int(.03 * SR)):min(len(x), idx[-1] + int(.15 * SR))]

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--ep', default='gs_aek_uzun'); ap.add_argument('--model', default='gemini-2.5-pro-preview-tts')
    ap.add_argument('--no-style', action='store_true'); ap.add_argument('--only', default='')
    ap.add_argument('--voice', default='', help='tek anlatıcı sesi (ör. Charon); boşsa ANALİST/TRİBÜN iki ses')
    ap.add_argument('--no-qa', action='store_true', help='Whisper kontrolünü kapat'); ap.add_argument('--qa-only', action='store_true', help='yalnızca önbelleği dinle')
    ap.add_argument('--tempo', type=float, default=1.0); ap.add_argument('--out-dir', default='')
    ap.add_argument('--lead', type=float, default=.6); ap.add_argument('--gap', type=float, default=.28); ap.add_argument('--tail', type=float, default=2.0)
    a = ap.parse_args()
    out = Path(a.out_dir) if a.out_dir else ROOT / 'out' / a.ep; cache = out / ('gemini_cache_' + (a.voice or 'ikili')); cache.mkdir(parents=True, exist_ok=True)
    segs = load_segs(a.ep); only = {int(i) for i in a.only.split(',')} if a.only else None
    if only:
        for i in only:
            for f in cache.glob(f'seg{i:02d}_*.npy'): f.unlink()
    lex = load_lex(); bad = []; qf = out / 'tts_qa.json'; qa = json.loads(qf.read_text()) if qf.exists() else {}
    qa = {int(k): v for k, v in qa.items()}
    if a.qa_only:   # önbellekteki tüm replikleri yeniden dinle (API isteği yok)
        for i, (spk, text) in enumerate(segs):
            cf = cache / f'seg{i:02d}_{spk}.npy'
            if not cf.exists(): continue
            heard = asr(np.load(cf)); sim, lr = score(say(text, lex), heard)
            print(f'{"OK " if qa_ok(sim, lr) else "!! "}[{i:2d}] {sim:.2f} {lr:.2f}  {heard}')
        return
    pcm = [np.zeros(int(a.lead * SR), np.float32)]; tl = []; t = a.lead; prev = None
    for i, (spk, text) in enumerate(segs):
        cf = cache / f'seg{i:02d}_{spk}.npy'
        if cf.exists(): y = np.load(cf)
        else:
            ts = time.time(); best = None
            # 1. deneme üsluplu, 2. deneme üsluplu tekrar, 3. deneme üslupsuz (model talimatı okuyorsa)
            plan = [not a.no_style] * (1 if a.no_qa else 2) + ([False] if not a.no_style and not a.no_qa else [])
            for k, sty in enumerate(plan):
                y = trim(to48(synth(say(text, lex), spk, a.model, sty, a.voice or None), SR_IN, CHAIN))
                heard = None if a.no_qa else asr(y)
                if heard is None: best = (1, 1, y, ''); break
                sim, lr = score(say(text, lex), heard)
                if best is None or sim > best[0]: best = (sim, lr, y, heard)
                if qa_ok(sim, lr): break
                print(f'  [{i}] QA uymadı (benzerlik {sim:.2f}, uzunluk {lr:.2f}{", üslupsuz" if not sty else ""}): {heard}', flush=True)
            sim, lr, y, heard = best; np.save(cf, y)
            if heard and not qa_ok(sim, lr): bad.append((i, sim, heard))
            qa[i] = {'sim': round(sim, 3), 'len': round(lr, 3), 'heard': heard}
            print(f'[{i}] {spk} {len(y) / SR:5.2f} sn ({time.time() - ts:.0f} sn, QA {sim:.2f})  {text}', flush=True)
        if a.tempo != 1.0: y = to48(y, SR, f'atempo={a.tempo}')
        if prev is not None and prev != spk: pcm.append(np.zeros(int(.12 * SR), np.float32)); t += .12
        d = len(y) / SR; tl.append({'t0': round(t, 3), 't1': round(t + d, 3)})
        pcm += [y, np.zeros(int(a.gap * SR), np.float32)]; t += d + a.gap; prev = spk
    pcm.append(np.zeros(int(a.tail * SR), np.float32))
    v = np.concatenate(pcm); dur = len(v) / SR
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'pcm_s24le', str(out / 'voice.wav')], input=v.tobytes(), check=True)
    (ROOT / 'futbol' / 'data' / f'{a.ep}_tl.js').write_text(
        f'// tts_gemini.py ({a.model}) tarafından üretildi — elle düzenleme\nwindow.TL = {json.dumps(tl)};\nwindow.TL.dur = {dur:.3f};\n', encoding='utf-8')
    qf.write_text(json.dumps(qa, ensure_ascii=False, indent=1), encoding='utf-8')
    print(f'voice.wav {dur:.2f} sn · {len(tl)} segment · tepe {np.abs(v).max():.2f}')
    for i, sim, heard in bad: print(f'!! QA [{i}] üç denemede de uymadı (en iyi {sim:.2f}) — elle dinle: {heard}')

if __name__ == '__main__':
    main()
