"""Contraste independiente de las simulaciones en el JSON con SciPy."""
import csv
import json
from pathlib import Path
from math import sqrt
from scipy.stats import t, ttest_ind_from_stats
from scipy.special import stdtr
from scipy.integrate import quad

D = Path(__file__).resolve().parents[1] / 'datos'
results = json.loads((D / 'espray.json').read_text(encoding='utf-8'))
assert len(results['grid']) == 32
pairs = {
    ('viral', 3): (2.16, 1.81), ('viral', 7): (2.18, 1.83),
    ('strep', 3): (1.39, 1.41), ('strep', 7): (1.18, 1.20)
}

def scale(arm, prediction):
    return arm['sd'] * sqrt(1/arm['n'] + (.01 if prediction else 0))


def tail(x, d, arm_a, arm_b, prediction):
    # La diferencia de errores independientes y simétricos conserva su
    # distribución cuando se invierte el signo de las dos variables.
    sa, sb = scale(arm_a, prediction), scale(arm_b, prediction)
    va, vb = arm_a['n']-1, arm_b['n']-1
    def integrand(u):
        return t.pdf(u, va) * stdtr(vb, (x-d-u*sa)/sb)
    return quad(integrand, -16, 16, epsabs=1e-10)[0]


worst = 0
for point in results['grid']:
    e = point['e']
    d = pairs[point['id'], point['day']][int(point['rho'] is not None)]
    a, b = e['a'], e['b']
    if point['rho'] is None:
        p = ttest_ind_from_stats(a['mean'], a['sd'], a['n'], b['mean'], b['sd'], b['n'], equal_var=False).pvalue
        print(e['id'], 'p de Welch sin ajuste:', '%.3g' % p)
    for model in ['t', 'r']:
        rep = model == 'r'
        out = point[model]
        assert out['runs'] == 100000 and out['predictive'] == rep
        assert out['size'] == (100 if rep else None)
        assert abs(out['observed']-d) < 1e-7
        sd = sqrt(sum(scale(g,rep)**2*(g['n']-1)/(g['n']-3) for g in (a,b)))
        assert abs(out['mean']-d) < 5*sd/sqrt(out['runs'])
        assert abs(out['sd']/sd-1)<.015
        for quantile, prob in zip(out['interval'], [.025,.975]):
            error = abs(tail(quantile,d,a,b,rep)-prob)
            worst = max(worst,error)
            assert error < 5*sqrt(prob*(1-prob)/out['runs'])
print('Verificados 128 extremos. Máxima discrepancia de probabilidad:', round(worst,6))
with (D/'espray-edad.csv').open(encoding='utf-8-sig') as file:
    rows = list(csv.reader(file, delimiter=';'))[1:]
assert len(rows)==124
for day in ['3','7']:
    part = [r for r in rows if r[0]==day]
    assert [int(r[1]) for r in part] == list(range(2,64))
    limits=[(float(r[2].replace(',','.')),float(r[3].replace(',','.'))) for r in part]
    assert all(l1 >= l2 and h1 <= h2 for (l1,h1),(l2,h2) in zip(limits,limits[1:]))
print('124 cotas de sensibilidad verificadas.')
# Comprobación constructiva de factibilidad de cada número de ceros.
# Se trabaja con sumas de cuadrados. No se imputan los datos reales.
with (D/'espray-dolor-cero.csv').open(encoding='utf-8-sig') as file:
    rows = list(csv.reader(file, delimiter=';'))[1:]
assert [(int(r[0]),int(r[2]),int(r[3]),int(r[4])) for r in rows] == [(3,80,0,6),(3,84,0,2),(7,80,0,10),(7,84,0,3)]
for i, row in enumerate(rows):
    day, n, k = row[0], int(row[2]), int(row[4])
    m, s = results['arms']['viral']['visits'][day][i%2]
    # Incluso con redondeo en el sentido más permisivo, k+1 es imposible.
    assert n*(k+1)*(m-.005)**2/(n-k-1) > (n-1)*(s+.005)**2
    for z in range(k+1):
        # z ceros y n-z valores positivos, repartidos en pares simétricos
        # respecto a su media. Si queda un valor impar es igual a esa media.
        a = n*m/(n-z)
        pairs = (n-z)//2
        remainder = (n-1)*s*s - n*z*m*m/(n-z)
        assert remainder >= 0
        delta = sqrt(remainder/(2*pairs))
        assert 0 < a-delta <= a+delta <= 10
        assert abs(a*(n-z)/n-m)<1e-10
        assert abs((z*m*m+(n-z)*(a-m)**2+2*pairs*delta**2)/(n-1)-s*s)<1e-10
print('Verificados los cuatro intervalos de recuentos con dolor cero.')
