"""Recuento opcional del anexo público de Ferrer et al. sin guardar datos individuales.

Se necesita pdftotext (Poppler). El fichero de entrada es la tabla suplementaria 1
de Scientific Reports, DOI 10.1038/s41598-021-03461-y. Nunca se consulta la red.
"""
from collections import Counter
from decimal import Decimal
from hashlib import sha256
import json
from pathlib import Path
import re
from subprocess import check_output
import sys

EXPECTED = "ad2703e88e3209a0a1dfe599440d8ae6726020e11cf7f2a8473488fe8c26fdc6"
ROOT = Path(__file__).resolve().parents[1]


def verify(file):
    if sha256(file.read_bytes()).hexdigest() != EXPECTED:
        raise ValueError("El PDF difiere de la tabla suplementaria 1 revisada. Comprueba su versión.")
    text = check_output(["pdftotext", "-layout", str(file.resolve()), "-"], encoding="utf-8")
    n, counts = Counter(), Counter()
    for block in text.split("Patients ")[1:]:
        arm = block[0]
        for line in block.splitlines()[1:]:
            if not line.strip():
                continue
            values = re.findall(r"\d+,\d+E[+-]\d+", line)
            if len(values) != 4:
                raise ValueError("Fila inesperada. Revisa la extracción del PDF.")
            initial, *rest = [Decimal(s.replace(",", ".")) for s in values]
            n[arm] += 1
            for j, current in enumerate(rest):
                for threshold in (50, 90):
                    counts[arm, j, threshold] += 100 * current <= (100 - threshold) * initial
    assert n == dict(A=9, B=14, C=11, D=12, E=12)
    model = json.loads((ROOT / "datos" / "saliva.json").read_text(encoding="utf-8"))
    seen = set()
    for entry in model["estimates"]:
        group, visit, cut = entry["arm"], entry["visit"], entry["cut"]
        seen.add((group, visit, cut))
        for letter, key in [(group, "a"), ("E", "b")]:
            assert entry["endpoint"][key] == {"n": n[letter], "events": counts[letter, visit, cut]}
    assert seen == {(g, i, k) for g in "ACD" for i in range(3) for k in (50, 90)}
    print("Las 58 filas completas del anexo reproducen los 18 contrastes seleccionados de ARN salival.")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit("Indica la ruta local de la tabla suplementaria 1 en PDF.")
    verify(Path(sys.argv[1]))
