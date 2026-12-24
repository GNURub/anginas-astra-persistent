"""Comprobación numérica independiente, sin paquetes adicionales.

Calcula directamente las probabilidades de la beta-binomial usando log-gamma.
Propaga la distribución del número acumulado de personas en vez de sortearlo.
Comprueba solo el cálculo condicionado a los datos transcritos.
"""
from functools import lru_cache
from math import ceil, exp, fsum, lgamma, sqrt
from pathlib import Path
import csv
import json

DATA = Path(__file__).resolve().parents[1] / "datos"


def read(name):
    return json.loads((DATA / (name + ".json")).read_text(encoding="utf-8"))


def lbeta(a, b):
    return lgamma(a) + lgamma(b) - lgamma(a + b)


@lru_cache(None)
def law(m, success, n, prior):
    assert 0 <= success <= n and m >= 0
    a, b = success + prior, n - success + prior
    mass = [exp(lgamma(m + 1) - lgamma(i + 1) - lgamma(m - i + 1)
                + lbeta(i + a, m - i + b) - lbeta(a, b)) for i in range(m + 1)]
    assert abs(fsum(mass) - 1) < 1e-10
    return mass


def check(empirical, prob, draws):
    # Margen Monte Carlo para proporciones, con tolerancia en las colas.
    error = abs(empirical - prob)
    assert error <= 5 * sqrt(max(0, prob * (1 - prob)) / draws) + 5 / draws, (empirical, prob, draws)


def first_visit(series, arm, m, prior, threshold):
    n = series[0][arm]["n"]
    survivors = [1.0] + [0.0] * (m - 1)
    crossed, last = [], 0
    for point in series:
        acc = point[arm]["events"]
        assert 0 <= last <= acc <= n and point[arm]["n"] == n
        next_mass = [0.0] * (m + 1)
        for already, prob in enumerate(survivors):
            if prob == 0:
                continue
            for added, reach in enumerate(law(m - already, acc - last, n - last, prior)):
                next_mass[already + added] += prob * reach
        crossed.append(fsum(next_mass[threshold:]))
        survivors = next_mass[:threshold]
        last = acc
    crossed.append(fsum(survivors))
    assert abs(fsum(crossed) - 1) < 1e-10
    return crossed


def verify_fixed(point, ref):
    m = ref["size"]
    def arm(x):
        return law(m, point[x]["events"], point[x]["n"], .5)
    pa, pb = arm("a"), arm("b")
    for threshold, field in [(0, "over0"), (point["ref"], "overRef")]:
        exact = fsum(a * b for i, a in enumerate(pa) for j, b in enumerate(pb)
                     if (i - j) * 100 > threshold * m)
        check(ref[field], exact, ref["runs"])


def verify_chlorhexidine():
    # Comprobar si existen otros denominadores compatibles con categorías
    # enteras y redondeo a la décima, usando desigualdades enteras.
    def compatible(total, tenths):
        matches = []
        for n in range(1, total + 1):
            counts = [[i for i in range(n + 1)
                       if (2*p-1)*n <= 2000*i < (2*p+1)*n] for p in tenths]
            if all(len(c) == 1 for c in counts) and sum(c[0] for c in counts) == n:
                matches.append((n, [c[0] for c in counts]))
        return matches
    assert compatible(106, [225, 314, 402, 59]) == [(102, [23, 32, 41, 6])]
    assert compatible(103, [79, 277, 515, 129]) == [(101, [8, 28, 52, 13])]
    seen = set()
    with (DATA / "clorhexidina-escenarios.csv").open(encoding="utf-8-sig", newline="") as stream:
        for row in csv.DictReader(stream, delimiter=";"):
            x, y = (int(row["respuestas_adicionales_" + key]) for key in ["pastilla", "placebo"])
            assert (x, y) not in seen
            seen.add((x, y))
            assert row["escenario_hipotetico"] == f"figura5-{x}-{y}"
            assert int(row["alivio_completo_supuesto_pastilla"]) == 23 + x
            assert int(row["alivio_completo_supuesto_placebo"]) == 8 + y
            change = 100*((23+x)/106 - (8+y)/103)
            assert abs(float(row["diferencia_supuesta_pp"].replace(",", "."))-change) < 1e-6
            assert int(row["n_pastilla"]) == 106 and int(row["n_placebo"]) == 103
            verify_quantiles(row, 23+x, 106, 8+y, 103)
    assert seen == {(x, y) for x in range(5) for y in range(3)}
    return len(seen)


def verify_quantiles(row, a, na, b, nb):
    # Contrastar límites y mediana por la masa exacta de cada cola.
    m = int(row["n_grupo_virtual"])
    assert m == 100
    pa, pb = law(m, a, na, .5), law(m, b, nb, .5)
    cdf = [0.0] * (2*m+1)
    for i, u in enumerate(pa):
        for j, v in enumerate(pb):
            cdf[m+i-j] += u*v
    for i in range(1, len(cdf)):
        cdf[i] += cdf[i-1]
    assert abs(cdf[-1] - 1) < 1e-10
    for col, p in [("p025", .025), ("mediana", .5), ("p975", .975)]:
        if col == "mediana" and "replica_mediana" not in row:
            continue
        q = float(row["replica_"+col].replace(",", "."))
        k = m + int(round(q))
        error = 5 * sqrt(p*(1-p)/int(row["iteraciones_por_modelo"]))
        assert cdf[k-1] <= p + error and cdf[k] >= p - error, (row["escenario_hipotetico"], col, q)


def verify_rescue():
    # Verificación de los cruces enteros a partir de los marginales originales.
    seen = set()
    with (DATA / "rescate.csv").open(encoding="utf-8-sig", newline="") as stream:
        for row in csv.DictReader(stream, delimiter=";"):
            def value(k):
                return float(row[k].replace(",", "."))
            x, y = (int(row["resueltos_con_rescate_" + key]) for key in ["activo", "placebo"])
            assert (x, y) not in seen
            seen.add((x, y))
            assert row["escenario_hipotetico"] == f"rescate-{x}-{y}"
            assert value("resueltos_sin_rescate_activo") == 63 - x
            assert value("resueltos_sin_rescate_placebo") == 18 - y
            assert abs(value("diferencia_supuesta_pp") - 100*((63-x)/118 - (18-y)/57)) < 1e-6
            assert value("n_activo") == 118 and value("n_placebo") == 57
            m = int(row["n_grupo_virtual"])
            verify_quantiles(row, 63-x, 118, 18-y, 57)
    assert seen == {(x, y) for x in range(18) for y in range(13)}
    return len(seen)


if __name__ == "__main__":
    points = {p["id"]: p for row in read("comparaciones")["base"]
              for outcome in row["series"] for p in outcome["points"]}
    checks = 0
    for study in read("visitas"):
        series = [points[k] for k in study["ids"]]
        size, prior, reps = study["size"], study["prior"], study["runs"]
        for result in study["results"]:
            target = ceil(size * result["target"] / 100)
            assert result["count"] == target
            a, b = [first_visit(series, key, size, prior, target) for key in ["a", "b"]]
            for key, probs in [("a", a), ("b", b)]:
                assert sum(result[key]) == reps
                for count, p in zip(result[key], probs, strict=True):
                    check(count / reps, p, reps)
            before_a = fsum(p * fsum(b[i+1:]) for i, p in enumerate(a))
            before_b = fsum(p * fsum(a[i+1:]) for i, p in enumerate(b))
            together = fsum(x * y for x, y in zip(a[:-1], b[:-1], strict=True))
            neither = a[-1] * b[-1]
            assert abs(before_a + before_b + together + neither - 1) < 1e-10
            for name, prob in [("earlierA", before_a), ("earlierB", before_b), ("sameVisit", together), ("neither", neither)]:
                check(result[name] / reps, prob, reps)
            checks += 1
            if result["target"] == 50:
                print(study["ids"][0], prior, "meta del 50 %, primero A",
                      round(100 * before_a, 3), "exacto y", result["earlierA"] * 100 / reps, "simulado")
    assert checks == 24
    binary = 0
    for key, results in read("resultados").items():
        if points[key]["kind"] == "rate":
            verify_fixed(points[key], results["r"])
            binary += 1
    saliva = read("saliva")["estimates"]
    for entry in saliva:
        verify_fixed(entry["endpoint"], entry["r"])
    grid = read("sensibilidad")
    for z in grid:
        verify_fixed(z["endpoint"], z["r"])
    print("Cálculo exacto verificado en", checks, "metas y supuestos,", binary,
          "mediciones binarias,", len(saliva), "contrastes de ARN salival,", len(grid), "cruces de antibacterianos,",
          verify_rescue(), "de rescate y", verify_chlorhexidine(), "de clorhexidina.")
