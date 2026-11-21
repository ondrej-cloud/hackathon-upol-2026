"""Sestaví celou prezentaci a vyfotí každý krok každého snímku do prezentace/deck/kontrola/vse/NN-k.png.
Vypíše chyby z konzole prohlížeče. Slouží ke kontrole před pushnutím.

Použití: python3 tools/kontrola_prezentace.py [čísla snímků, např. 04 05] [--gpu]
"""
import sys, re, subprocess, os, tempfile, shutil
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
D = Path(__file__).resolve().parent.parent / "prezentace" / "deck"
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
jen = [a for a in sys.argv[1:] if a[:2].isdigit()]; gpu = "--gpu" in sys.argv
print(subprocess.run([sys.executable, str(D / "build.py")], capture_output=True, text=True).stdout.strip())
slajdy = sorted((D / "slajdy").glob("[0-9][0-9]*-*.html")); out = D / "kontrola" / "vse"; out.mkdir(parents=True, exist_ok=True)
ukoly = []
for i, p in enumerate(slajdy, 1):
    if jen and not any(p.name.startswith(n) for n in jen):
        continue
    m = re.search(r'data-kroky="(\d+)"', p.read_text(encoding="utf-8")); kroku = int(m.group(1)) if m else 0
    ukoly += [(i, k, p.name[:2]) for k in range(kroku + 1)]

def fot(u):
    i, k, cislo = u; cil = out / f"{cislo}-{k}.png"
    profil = tempfile.mkdtemp(prefix="kontrola-")          # vlastní profil, aby se nepoužil cizí běžící prohlížeč
    cmd = [CHROME, "--headless=new", "--hide-scrollbars", "--window-size=1920,1080", "--virtual-time-budget=9000", "--enable-logging=stderr", f"--user-data-dir={profil}", f"--screenshot={cil}"]
    cmd += ["--use-angle=metal"] if gpu else ["--disable-gpu"]
    r = subprocess.run(cmd + [f"file://{D}/index.html#{i}.{k}"], capture_output=True, text=True, timeout=120)
    shutil.rmtree(profil, ignore_errors=True)
    chyby = [l.split("] ", 1)[-1][:230] for l in r.stderr.splitlines() if "CONSOLE" in l and "AudioContext" not in l and ("rror" in l or "Uncaught" in l or "arning" in l)]
    return cislo, k, cil.exists() and cil.stat().st_size, chyby

with ThreadPoolExecutor(4) as ex:
    for cislo, k, velikost, chyby in ex.map(fot, ukoly):
        print(f"{cislo}-{k}: {'ok' if velikost else 'CHYBÍ'} {velikost or ''}" + ("".join("\n    " + c for c in chyby)))
