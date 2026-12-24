"""Comprobación voluntaria, de solo lectura y con conexión a la AEMPS.

https://cima.aemps.es/cima/resources/docs/CIMA_REST_API.pdf
Cada consulta usa un número de registro. No se envían datos de usuarios.
El fichero de referencia permanece intacto aunque cambie la comercialización.
"""
import json
from pathlib import Path
from urllib.error import URLError
from urllib.parse import urlencode
from urllib.request import Request, urlopen

DATA = Path(__file__).resolve().parents[1] / "datos" / "cima.json"
SERVICE = "https://cima.aemps.es/cima/rest/medicamento?"


def compare(saved, current):
    failures = []
    for field in ("nregistro", "nombre", "pactivos", "cpresc", "receta", "comerc"):
        if current.get(field) != saved[field]:
            failures.append(field)
    if current.get("receta") is not False or current.get("cpresc") != "Sin Receta":
        failures.append("dispensación sin receta no confirmada")
    if current.get("comerc") is not True:
        failures.append("comercialización no confirmada")
    if saved["prospecto"] not in [x.get("urlHtml") for x in current.get("docs", []) if x.get("tipo") == 2]:
        failures.append("prospecto")
    def components(rows):
        return sorted((x["nombre"], x["cantidad"], x["unidad"]) for x in rows)
    if components(current["principiosActivos"]) != components(saved["principiosActivos"]):
        failures.append("principios activos")
    packs = {p["cn"]: p for p in current.get("presentaciones", [])}
    for ref in saved["presentaciones"]:
        p = packs.get(ref["cn"])
        if not p or p.get("comerc") is not True or p.get("nombre") != ref["nombre"]:
            failures.append("envase " + ref["cn"])
    return failures


def check():
    catalog = json.loads(DATA.read_text(encoding="utf-8"))
    problems = []
    for ref in catalog:
        key = ref["nregistro"]
        url = SERVICE + urlencode({"nregistro": key})
        try:
            request = Request(url, headers={"Accept": "application/json"})
            with urlopen(request, timeout=20) as response:
                data = json.load(response)
            differences = compare(ref, data)
        except (URLError, OSError, ValueError, KeyError, TypeError) as err:
            differences = ["no se pudo comprobar el registro (" + str(err) + ")"]
        if differences:
            problems.append(key)
        print(key, ", ".join(differences) if differences else "comprobado")
    if problems:
        raise SystemExit("Revisión manual necesaria en " + ", ".join(problems))
    print(len(catalog), "medicamentos y", sum(len(m["presentaciones"]) for m in catalog),
          "envases coinciden con la selección de CIMA.")


if __name__ == "__main__":
    check()
