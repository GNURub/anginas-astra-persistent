/* Motor compartido por el panel sin conexión y el cálculo de referencia.
   Cada escenario estima un contraste de grupos dentro de un estudio. */
const Motor = (() => {
  "use strict";
  const BASE_SEED = 24122026;
  const RUNS = 100000;
  const ARM_SIZE = 100;
  const interval = sorted => [quantile(sorted, .025), quantile(sorted, .975)];
  function quantile(sorted, p) {
    const pos = (sorted.length - 1) * p;
    const i = Math.floor(pos);
    return sorted[i] + (pos-i) * (sorted[Math.min(i+1, sorted.length-1)] - sorted[i]);
  }
  function countAbove(sorted, value) {
    let a = 0, b = sorted.length;
    while (a < b) {
      const m = (a+b) >>> 1;
      if (sorted[m] <= value) a = m + 1;
      else b = m;
    }
    return sorted.length - a;
  }
  function stream(key, seed) {
    // PRNG Mulberry32. El punto medio del intervalo evita log(0).
    let s = seed >>> 0;
    for (const c of key) s = Math.imul(s ^ c.charCodeAt(0), 16777619) >>> 0;
    function uniform() {
      s = (s + 0x6d2b79f5) >>> 0;
      let v = s;
      v = Math.imul(v ^ (v >>> 15), v | 1);
      v ^= v + Math.imul(v ^ (v >>> 7), v | 61);
      return (((v ^ (v >>> 14)) >>> 0) + .5) / 4294967296;
    }
    let spare = null;
    function normal() {
      if (spare !== null) { const result = spare; spare = null; return result; }
      const r = Math.sqrt(-2 * Math.log(uniform()));
      const theta = 2 * Math.PI * uniform();
      spare = r * Math.sin(theta);
      return r * Math.cos(theta);
    }
    // Gamma de Marsaglia y Tsang, con escala unidad.
    function gamma(shape) {
      if (shape < 1) return gamma(shape+1) * uniform() ** (1/shape);
      const d = shape - 1/3;
      const c = 1 / Math.sqrt(9*d);
      while (true) {
        const x = normal(), u = uniform();
        let v = 1 + c*x;
        if (v <= 0) continue;
        v *= v*v;
        if (u < 1 - .0331 * x**4 || Math.log(u) < .5*x*x + d*(1-v+Math.log(v))) return d*v;
      }
    }
    function beta(a,b) { const x = gamma(a); return x / (x + gamma(b)); }
    return {normal, gamma, beta, uniform};
  }
  function validate(e) {
    const finite = value => Number.isFinite(value);
    function ensure(valid) { if (!valid) throw Error("Datos incompatibles en "+e.id); }
    ensure(typeof e.id === 'string' && e.id.length > 0);
    if (e.kind==='adjusted') {
      ensure(finite(e.d) && e.se > 0 && finite(e.se));
      ensure(e.ci.length === 2 && e.ci[0] < e.d && e.ci[1] > e.d);
      return;
    }
    ensure(['mean','rate'].includes(e.kind));
    for (const arm of [e.a,e.b]) {
      ensure(Number.isInteger(arm.n) && arm.n > 1);
      if (e.kind === 'mean') ensure(finite(arm.mean) && finite(arm.sd) && arm.sd > 0);
      else ensure(Number.isInteger(arm.events) && arm.events>=0 && arm.events<=arm.n);
    }
  }
  function observed(e) {
    if (e.kind==='adjusted') return e.d;
    if (e.kind==='rate') return 100 * (e.a.events/e.a.n - e.b.events/e.b.n);
    return (e.invert ? -1 : 1) * (e.a.mean-e.b.mean);
  }
  // Sorteo de una beta-binomial exacta mediante la inversa de su distribución
  // acumulada. Integra la beta antes del sorteo en vez de sortear cada persona.
  function betaBinomial(n,a,b,uniform) {
    const cdf = new Float64Array(n+1);
    let sum = 1;
    cdf[0]=0;
    for (let k=0;k<n;k++) cdf[k+1]=cdf[k]+Math.log((n-k)/(k+1))+Math.log((k+a)/(n-1-k+b));
    const max = Math.max(...cdf);
    sum=0;
    for (let k=0;k<=n;k++) {
      sum += Math.exp(cdf[k]-max);
      cdf[k]=sum;
    }
    return () => {
      const r=uniform()*sum;
      let lo=0, hi=n;
      while (lo<hi) {
        const i=(lo+hi)>>>1;
        if (cdf[i] < r) lo=i+1;
        else hi=i;
      }
      return lo;
    };
  }
  function drawContrast(e, r, predictive, size) {
    if (e.kind==='adjusted') {
      // En la réplica se conserva el diseño y el EE de la comparación ajustada.
      const scale=e.se*(predictive ? Math.SQRT2 : 1);
      return () => e.d + scale*r.normal();
    }
    if (e.kind==='mean') {
      function drawArm(arm) {
        const v=arm.n-1;
        const scale=arm.sd*Math.sqrt(1/arm.n+(predictive ? 1/size : 0));
        return () => arm.mean + scale*r.normal()/Math.sqrt(2*r.gamma(v/2)/v);
      }
      const a=drawArm(e.a), b=drawArm(e.b), sign=e.invert?-1:1;
      return () => sign*(a()-b());
    }
    if (e.kind==='rate') {
      function drawArm(arm) {
        const a=arm.events+.5, b=arm.n-arm.events+.5;
        if (predictive) return betaBinomial(size,a,b,r.uniform);
        return () => r.beta(a,b);
      }
      const a=drawArm(e.a), b=drawArm(e.b);
      return predictive ? () => 100*(a()-b())/size : () => 100*(a()-b());
    }
    throw Error('Modelo desconocido');
  }
  function simulate(e, {seed=BASE_SEED, runs=RUNS, size=ARM_SIZE, predictive=false}={}) {
    validate(e);
    if (!Number.isInteger(runs)||runs<100||runs>1000000||!Number.isInteger(size)||size<2||size>2000||
        !Number.isInteger(seed)||seed<0||seed>4294967295) throw Error("Parámetros fuera de rango");
    const key=e.id+(predictive?'-replica':'-efecto');
    const random=stream(key,seed), draw=drawContrast(e, random, predictive, size);
    const sorted=new Float64Array(runs);
    let sum=0, sum2=0;
    for (let i=0;i<runs;i++) {
      const d=draw();
      sorted[i]=d; sum+=d; sum2+=d*d;
    }
    sorted.sort();
    const mean=sum/runs;
    const result={id:e.id, seed,runs,predictive,size:predictive&&e.kind!=='adjusted'?size:null,
                  observed:observed(e), mean, median:quantile(sorted,.5), interval:interval(sorted),
                  sd: Math.sqrt(Math.max(0,(sum2-sum*mean)/(runs-1))),
                  over0: countAbove(sorted,0)/runs,
                  overRef: countAbove(sorted,e.ref)/runs, ref:e.ref};
    if (!Number.isFinite(result.sd)) throw Error('Resultado no finito');
    return {result, sorted};
  }
  // Solo para respuestas acumuladas. No se asigna una hora o un día
  // arbitrario a una mejoría observada únicamente entre dos controles.
  function milestones(points,{seed=BASE_SEED,runs=RUNS,size=ARM_SIZE,prior=.5}={}) {
    const targets=[25,50,75,90];
    if(points.length<2||!points.every(e=>e.kind==='rate')||![.5,1].includes(prior)||
      !Number.isInteger(size)||size<4||size>400||!Number.isInteger(runs)||runs<100||runs>1000000||
      !Number.isInteger(seed)||seed<0||seed>4294967295)throw Error('Serie o parámetros de seguimiento incorrectos');
    points.forEach(validate);
    const byArm=arm=>{
      const n=points[0][arm].n;
      const rand=stream('visitas-'+points[0].id+'-'+arm,seed);
      let prev=0;
      const generators=points.map(e=>{
        const total=e[arm].events,added=total-prev;
        if(e[arm].n!==n||added<0||prev>=n) throw Error('Se requieren recuentos acumulados con la misma muestra');
        const alpha=added+prior,beta=n-total+prior;
        prev=total;
        const memo=[];
        return left=>{
          if(!left)return 0;
          if(!memo[left])memo[left]=betaBinomial(left,alpha,beta,rand.uniform);
          return memo[left]();
        };
      });
      const cumulative=new Uint16Array(points.length);
      return ()=>{
        let total=0;
        for(let i=0;i<points.length;i++){
          total+=generators[i](size-total);cumulative[i]=total;
        }
        return cumulative;
      };
    };
    const drawA=byArm('a'),drawB=byArm('b');
    const n=points.length;
    const results=targets.map(target=>({target,count:Math.ceil(target*size/100),
      a:Array(n+1).fill(0),b:Array(n+1).fill(0),earlierA:0,earlierB:0,sameVisit:0,neither:0}));
    function first(values,count){
      for(let j=0;j<n;j++)if(values[j]>=count)return j;
      return n;
    }
    for(let i=0;i<runs;i++){
      const a=drawA(),b=drawB();
      for(const row of results){
        const f=first(a,row.count),g=first(b,row.count);
        row.a[f]++;row.b[g]++;
        if(f===g) {if(f===n)row.neither++;else row.sameVisit++;}
        else if(f<g) row.earlierA++;
        else row.earlierB++;
      }
    }
    return {seed,runs,prior,size,results,visits:points.map(p=>p.time),ids:points.map(p=>p.id)};
  }
  return {BASE_SEED,RUNS,ARM_SIZE,observed,simulate,milestones,quantile,countAbove,validate};
})();
if (typeof module !== "undefined" && module.exports) module.exports=Motor;
