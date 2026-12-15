#!/usr/bin/env python3
"""Görselden derinlik haritası (Depth Anything V2 small, ONNX) → 2.5D sinematik kamera hareketi için.
   python3 futbol/depth.py futbol/assets/broll/fb_vil/tribun.jpg [...]   → aynı klasöre <ad>_depth.png
Model: out/models/depth_anything_v2_small.onnx (huggingface.co/onnx-community/depth-anything-v2-small)."""
import sys, os, numpy as np, onnxruntime as ort
from PIL import Image, ImageFilter
M = os.path.join(os.path.dirname(__file__), '..', 'out', 'models', 'depth_anything_v2_small.onnx')
if not os.path.exists(M):
    import urllib.request; os.makedirs(os.path.dirname(M), exist_ok=True)
    urllib.request.urlretrieve('https://huggingface.co/onnx-community/depth-anything-v2-small/resolve/main/onnx/model.onnx', M)
S = ort.InferenceSession(M, providers=['CPUExecutionProvider'])
for f in sys.argv[1:]:
    im = Image.open(f).convert('RGB'); W, H = im.size
    h = 518; w = int(round(W / H * h / 14)) * 14
    x = np.asarray(im.resize((w, h), Image.BICUBIC), np.float32) / 255.
    x = (x - [.485, .456, .406]) / [.229, .224, .225]
    d = S.run(None, {'pixel_values': x.transpose(2, 0, 1)[None].astype(np.float32)})[0][0]
    d = (d - np.percentile(d, 1)) / (np.percentile(d, 99.5) - np.percentile(d, 1) + 1e-6)  # yakın = 1
    img = Image.fromarray((np.clip(d, 0, 1) * 255).astype(np.uint8)).resize((W // 2, H // 2), Image.BICUBIC).filter(ImageFilter.GaussianBlur(2))
    out = os.path.splitext(f)[0] + '_depth.png'; img.save(out); print(out)
