#!/usr/bin/env python3
"""Gemini TTS (ya da ElevenLabs: --model eleven_v3 --voice <voice_id>) → voice.wav + gerçek segment zamanları (data/<ep>_tl.js). KIRK SEKİZ ana ses motoru.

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
import sys as _s; _s.path.insert(0, str(__import__('pathlib').Path(__file__).resolve().parent)); import eplib
from pathlib import Path
import numpy as np
from difflib import SequenceMatcher

ROOT = Path(__file__).resolve().parent.parent
SR_IN, SR = 24000, 48000
NATURAL = ('Doğal ve gerçekçi bir tonla oku: deneyimli bir Türk spor yorumcusu, izleyiciyle sohbet eder gibi. Abartma, rol yapma; '
           'cümlenin anlamına göre kendiliğinden vurgu yap, heyecanlı cümlelerde enerjiyi hafifçe yükselt. İstanbul Türkçesi.')
HEYECAN = ('Heyecanlı bir Türk maç spikeri gibi oku: maç gecesi stüdyodan canlı yayındasın, enerjin yüksek, sesinde gülümseme var. '
           'Vurgulu kelimeleri patlat, kısa cümleleri tempolu ve kararlı söyle, ünlem cümlelerinde coşkuyu yükselt; ama bağırma, doğal kal. '
           'Genç izleyiciyle konuşur gibi, samimi. İstanbul Türkçesi.')   # KIRK SEKİZ v2 (kullanıcı seçimi 08.12: Charon + heyecan)
STYLES = {'dogal': NATURAL, 'heyecan': HEYECAN}
# kısa İngilizce talimat: uzun Türkçe talimatı sesli okuyan kısa paragraflarda yedek (talimatsız üretimden önce denenir)
STYLES_EN = {'dogal': 'Say this in Turkish like a calm, natural, experienced football commentator:', 'heyecan': 'Say this in Turkish like an excited, energetic football commentator, smiling and punchy:'}
PERSONA = {
    'A': ('Charon', 'Sakin, net ve güven veren deneyimli bir futbol analisti gibi oku. Doğal tonlama, orta tempo, '
                    'isimlerde ve sayılarda hafif vurgu. İstanbul Türkçesi.'),
    'T': ('Puck',   'Enerjik ve heyecanlı genç bir taraftar sunucu gibi oku. Canlı tempo, gülümseyerek, coşkulu ama '
                    'bağırmadan. İstanbul Türkçesi.'),
}

ASR_DIR = Path('/home/user/asr_models/sherpa-onnx-whisper-small')
_REC = None
def asr(y48):
    """48 kHz mono → Whisper-small (tr) metni; model yoksa None. Whisper 30 sn dinler: uzun sesi sessiz noktalardan ≤25 sn parçalara böler."""
    if len(y48) > 27 * SR:
        fr = SR // 100; m = len(y48) // fr; e = np.sqrt(np.mean(y48[:m * fr].reshape(m, fr) ** 2, axis=1))
        cuts, st = [], 0
        while (m - st) > 2700:
            w = e[st + 1500:st + 2500]; k = st + 1500 + int(np.argmin(w)); cuts.append((st, k)); st = k
        cuts.append((st, m)); parts = [asr(y48[a_ * fr:b_ * fr]) for a_, b_ in cuts]
        return None if any(p_ is None for p_ in parts) else ' '.join(parts)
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
    return SequenceMatcher(None, a, b, autojunk=False).ratio(), len(b) / len(a)   # autojunk: >200 karakterde yanıltıcı düşük benzerlik

def qa_ok(sim, lr): return sim >= .80 and .88 <= lr <= 1.18   # 38 doğru replikte: sim ≥ .92, oran .92–1.03

def load_lex():
    f = ROOT / 'futbol' / 'telaffuz.json'
    return json.loads(f.read_text(encoding='utf-8')).get('gemini', {}) if f.exists() else {}

def say(text, lex):
    for k, v in lex.items(): text = re.sub(rf'(?<![\wÇĞİÖŞÜçğıöşü]){re.escape(k)}', v, text)
    return text

PARA = ' Metin bir paragraf; cümleler birbirine bağlı, akış içinde oku.'

def load_chunks(ep, n, mode):
    """Paragraf grupları: 'scene' → veri dosyasındaki sahneler (en çok 5 replik), 'all' → art arda 6'şar replik."""
    if mode == 'all': return [list(range(i, min(n, i + 6))) for i in range(0, n, 6)]
    js = (ROOT / 'futbol' / 'data' / f'{ep}.js').read_text(encoding='utf-8')
    sc = [(int(a), int(b)) for a, b in re.findall(r"type:\s*'\w+',[^\n]*?seg:\s*\[(\d+),\s*(\d+)\]", js)]
    out, seen = [], set()
    for a, b in sc:
        idx = [i for i in range(a, b + 1) if i not in seen]; seen |= set(idx)
        for k in range(0, len(idx), 5): out.append(idx[k:k + 5])
    rest = [i for i in range(n) if i not in seen]
    out += [[i] for i in rest]
    out = sorted([c for c in out if c], key=lambda c: c[0]); m = []
    for c in out:   # tek cümlelik grubu sonrakine kat (akış kesilmesin), en çok 5
        if m and len(m[-1]) == 1 and len(m[-1]) + len(c) <= 5: m[-1] = m[-1] + c
        else: m.append(c)
    return m

def split_para(y, texts):
    """Paragraf sesini cümle aralarındaki duraklamalardan böl. Dönüş: (parçalar, duraklama süreleri) ya da None."""
    n = len(texts)
    if n == 1: return [trim(y)], []
    fr = SR // 100; m = len(y) // fr
    e = np.sqrt(np.mean(y[:m * fr].reshape(m, fr) ** 2, axis=1)) + 1e-9
    db = 20 * np.log10(e / e.max()); sil = db < -38
    on = np.where(~sil)[0]; f0, f1 = on[0], on[-1]
    runs, k = [], f0
    while k <= f1:
        if sil[k]:
            j = k
            while j <= f1 and sil[j]: j += 1
            if j - k >= 9: runs.append((k, j))
            k = j
        else: k += 1
    if len(runs) < n - 1: return None
    w = np.array([syl_w(t) for t in texts], float); cum = np.cumsum(w)[:-1] / w.sum()
    exp_ = f0 + cum * (f1 - f0); D = f1 - f0
    # sıralı seçim (DP): beklenen sınıra yakın + uzun duraklama tercih
    R = len(runs); INF = 1e9; cost = np.full((n - 1, R), INF); back = np.zeros((n - 1, R), int)
    c = lambda b, r: abs((runs[r][0] + runs[r][1]) / 2 - exp_[b]) / D - .12 * min(runs[r][1] - runs[r][0], 60) / 60
    for r in range(R): cost[0, r] = c(0, r)
    for b in range(1, n - 1):
        best, arg = INF, -1
        for r in range(R):
            if r > 0 and cost[b - 1, r - 1] < best: best, arg = cost[b - 1, r - 1], r - 1
            if arg >= 0: cost[b, r] = best + c(b, r); back[b, r] = arg
    r = int(np.argmin(cost[n - 2])); pick = [r]
    for b in range(n - 2, 0, -1): r = back[b, r]; pick.append(r)
    pick = pick[::-1]
    cuts = [runs[r] for r in pick]; pieces, gaps, st = [], [], 0
    for a, b in cuts:
        pieces.append(trim(y[st * fr:a * fr + 3 * fr])); gaps.append(round((b - a) / 100, 3)); st = max(b - 3, a)
    pieces.append(trim(y[st * fr:]))
    return pieces, gaps

def syl_w(t):
    w = len(re.findall(r'[aeıioöuüâîûAEIİOÖUÜÂÎÛ]', t))
    return w + .6 * len(re.findall(r'[,;:]', t)) + .8 * len(re.findall(r'[.?!]', t[:-1]))

def load_segs(ep):
    return eplib.load_segs(ep)   # ortak yükleyici: futbol/ep.mjs (şablonlar + güncel değerler)

ELEVEN = {'stability': .45, 'similarity_boost': .8, 'style': .35, 'use_speaker_boost': True}   # --engine eleven ses ayarları
def synth_eleven(text, model, voice, retries=4):
    """ElevenLabs → 24 kHz PCM. Anahtar: ortamın network secret'ı (xi-api-key, host api.elevenlabs.io) ya da ELEVENLABS_API_KEY."""
    body = {'text': text, 'model_id': model, 'voice_settings': ELEVEN}
    if not model.startswith('eleven_multilingual'): body['language_code'] = 'tr'
    hdr = {'Content-Type': 'application/json', 'xi-api-key': os.environ.get('ELEVENLABS_API_KEY', 'proxy')}
    url = f'https://api.elevenlabs.io/v1/text-to-speech/{voice}?output_format=pcm_24000'
    for i in range(retries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, json.dumps(body).encode(), hdr), timeout=180) as r:
                return np.frombuffer(r.read(), '<i2').astype(np.float32) / 32768
        except urllib.error.HTTPError as e:
            msg = e.read().decode('utf-8', 'replace')[:300]; print(f'  deneme {i + 1}: HTTP {e.code} {msg}', file=sys.stderr)
            if e.code in (400, 401, 403, 404, 422): break
            time.sleep(5 * 2 ** i)
        except Exception as e:
            print(f'  deneme {i + 1}: {e}', file=sys.stderr); time.sleep(3 * 2 ** i)
    raise SystemExit('ElevenLabs TTS başarısız')

def synth(text, spk, model, style=True, voice=None, retries=4):
    if model.startswith('eleven_'): return synth_eleven(text, model, voice or PERSONA[spk][0])   # talimat yok: ton metinden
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
    ap.add_argument('--voice', default='', help='tek anlatıcı sesi (ör. Charon; ElevenLabs için voice_id); boşsa ANALİST/TRİBÜN iki ses')
    ap.add_argument('--el-stability', type=float, default=None, help='ElevenLabs: düşük = daha canlı (v3: 0, .5, 1)')
    ap.add_argument('--no-qa', action='store_true', help='Whisper kontrolünü kapat'); ap.add_argument('--qa-only', action='store_true', help='yalnızca önbelleği dinle')
    ap.add_argument('--style', default='dogal', choices=list(STYLES), help='tek anlatıcı üslubu: dogal (v1) | heyecan (v2)')
    ap.add_argument('--para', default='scene', choices=['scene', 'all', 'off'], help='paragraf halinde okut (doğal tonlama): sahne sahne, 6\'şar ya da kapalı')
    ap.add_argument('--tempo', type=float, default=1.0); ap.add_argument('--out-dir', default='')
    ap.add_argument('--lead', type=float, default=.6); ap.add_argument('--gap', type=float, default=.28); ap.add_argument('--tail', type=float, default=2.0)
    a = ap.parse_args()
    out = Path(a.out_dir) if a.out_dir else ROOT / 'out' / a.ep
    global NATURAL; NATURAL = STYLES[a.style]
    if a.el_stability is not None: ELEVEN['stability'] = a.el_stability
    if a.model.startswith('eleven_'): a.no_style = True
    mtag = '' if a.model == 'gemini-2.5-pro-preview-tts' else '_' + a.model.replace('eleven_', 'el_').replace('gemini-', '').replace('-preview', '').replace('-tts', '').replace('.', '')
    cache = out / ('gemini_cache_' + (a.voice or 'ikili') + ('' if a.para == 'off' else '_p') + ('' if a.style == 'dogal' else '_' + a.style) + mtag); cache.mkdir(parents=True, exist_ok=True)
    segs = load_segs(a.ep); only = {int(i) for i in a.only.split(',')} if a.only else None
    chunks = load_chunks(a.ep, len(segs), a.para) if a.para != 'off' else [[i] for i in range(len(segs))]
    gf = cache / 'gaps.json'; gaps = {int(k): v for k, v in json.loads(gf.read_text()).items()} if gf.exists() else {}
    if only:   # paragraf kipinde, istenen replikin bütün paragrafı yeniden üretilir
        for ch in chunks:
            if only & set(ch):
                for i in ch:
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
    lex_ = lex
    if a.para != 'off':   # paragrafları üret, böl, cümle cümle önbelleğe yaz
        for ch in chunks:
            if len(ch) == 1 or all((cache / f'seg{i:02d}_{segs[i][0]}.npy').exists() for i in ch): continue
            texts = [say(segs[i][1], lex_) for i in ch]; para = ' '.join(texts); ts = time.time(); ok = False
            plan = [True, 'en', 'en', False] if not a.no_style else [False, False]
            for k, sty in enumerate(plan):
                old = NATURAL; NATURAL = STYLES_EN[a.style] if sty == 'en' else old + PARA
                try: y = trim(to48(synth(para, segs[ch[0]][0], a.model, bool(sty), a.voice or None), SR_IN, CHAIN))
                finally: NATURAL = old
                if not a.no_qa:
                    heard = asr(y) or ''; sim, lr = score(para, heard)
                    if not qa_ok(sim, lr):
                        np.save(cache / f'_red_{ch[0]:02d}_{k}.npy', y)   # teşhis için reddedilen ses
                        print(f'  paragraf {ch} QA uymadı ({sim:.2f}, {lr:.2f}): {heard[:160]}', flush=True); continue
                sp = split_para(y, texts)
                if sp is None: print(f'  paragraf {ch} bölünemedi (duraklama az)', flush=True); continue
                pieces, gp = sp
                if not a.no_qa:
                    sc_ = [score(tx, asr(pc) or '') for tx, pc in zip(texts, pieces)]
                    if not all(s_ >= .75 and .8 <= l_ <= 1.25 for s_, l_ in sc_):
                        print(f'  paragraf {ch} bölme kontrolü uymadı: ' + ' '.join(f'{s_:.2f}/{l_:.2f}' for s_, l_ in sc_), flush=True); continue
                for i, pc in zip(ch, pieces): np.save(cache / f'seg{i:02d}_{segs[i][0]}.npy', pc)
                for i, gg in zip(ch[:-1], gp): gaps[i] = gg
                for i in ch: qa[i] = {'para': ch}
                print(f'[{ch[0]}–{ch[-1]}] paragraf {sum(len(p_) for p_ in pieces) / SR:5.1f} sn ({time.time() - ts:.0f} sn), duraklamalar {gp}', flush=True)
                ok = True; break
            if not ok: print(f'  paragraf {ch}: cümle cümle üretime dönülüyor', flush=True)
        gf.write_text(json.dumps(gaps))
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
        if prev is not None and prev != spk and i - 1 not in gaps: pcm.append(np.zeros(int(.12 * SR), np.float32)); t += .12
        d = len(y) / SR; tl.append({'t0': round(t, 3), 't1': round(t + d, 3)})
        gp = min(max(gaps[i], .18), .7) if i in gaps else a.gap + (.12 if a.para != 'off' else 0)   # paragraf içi: anlatıcının kendi duraklaması
        pcm += [y, np.zeros(int(gp * SR), np.float32)]; t += d + gp; prev = spk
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
