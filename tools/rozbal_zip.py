"""Bezpečně rozbalí zip do nové prázdné složky a opraví názvy souborů v češtině.
Použití: python3 -I rozbal_zip.py <zip> <cilova_slozka>
"""
import sys, os, zipfile
src, out = sys.argv[1], os.path.abspath(sys.argv[2])
if os.path.exists(out) and os.listdir(out):
    sys.exit("cílová složka není prázdná")
os.makedirs(out, exist_ok=True)
n = 0
with zipfile.ZipFile(src) as z:
    for i in z.infolist():
        name = i.filename
        if not i.flag_bits & 0x800:
            try:
                name = name.encode("cp437").decode("utf-8")
            except Exception:
                pass
        cil = os.path.abspath(os.path.join(out, name))
        if not cil.startswith(out + os.sep) or i.is_dir():
            continue
        os.makedirs(os.path.dirname(cil), exist_ok=True)
        with z.open(i) as a, open(cil, "wb") as b:
            while True:
                blok = a.read(1 << 20)
                if not blok:
                    break
                b.write(blok)
        n += 1
print("rozbaleno souborů:", n)
