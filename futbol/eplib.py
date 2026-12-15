"""Bölüm verisini ortak yükleyiciden (futbol/ep.mjs) okur; şablon cümleler ve güncel değerler çözülmüş gelir."""
import json, subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

def load_segs(ep):
    """[(spk, text), …]"""
    out = subprocess.run(['node', str(ROOT / 'futbol' / 'ep.mjs'), ep, '--segs'], capture_output=True, text=True, check=True).stdout
    return [tuple(x) for x in json.loads(out)]

def load_ep(ep):
    out = subprocess.run(['node', str(ROOT / 'futbol' / 'ep.mjs'), ep], capture_output=True, text=True, check=True).stdout
    return json.loads(out)
