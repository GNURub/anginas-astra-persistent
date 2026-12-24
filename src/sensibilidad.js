/* Cotas de Fréchet para respuesta documentada sin otra medicación registrada.
   Los dos análisis corresponden a estudios y medicamentos diferentes.
   El denominador original no se modifica en ningún escenario. */
const Cruces = (() => {
  'use strict';
  function enumerate(base,mode='antibacterial') {
    if(!['antibacterial','rescue'].includes(mode)) throw Error('Escenario desconocido');
    const rescue=mode==='rescue';
    const row=base.find(r=>r.id===(rescue?'resol':'amccero'));
    const event=row.series.flatMap(s=>s.points).find(e=>e.id===(rescue?'resol-4':'cero-alguna'));
    // %SRM de EudraCT 2013-002970-32 y medicación concomitante de McNally 2010.
    const medications=rescue?{a:{any:17},b:{any:12}}:{a:{atStart:1,later:5},b:{atStart:1,later:7}};
    function limits(arm) {
      const n=event[arm].n, relief=event[arm].events, other=medications[arm];
      const used=other.any??(other.atStart+other.later);
      if(!Number.isInteger(used)||used<0||used>n)throw Error('Recuento de medicación no válido');
      return {n,relief,used,min:Math.max(0,relief+used-n),max:Math.min(relief,used)};
    }
    const a=limits('a'),b=limits('b'),cases=[];
    for (let x=a.min;x<=a.max;x++) for(let y=b.min;y<=b.max;y++) {
      const sampleA={n:a.n,events:a.relief-x}, sampleB={n:b.n,events:b.relief-y};
      const delta=100*(sampleA.events/a.n-sampleB.events/b.n);
      const endpoint={kind:'rate',id:(rescue?'rescate-':'hipotesis-')+x+'-'+y,time:event.time,unit:'pp',ref:0,a:sampleA,b:sampleB};
      cases.push({x,y,endpoint,delta});
    }
    const low=cases.reduce((l,t)=>t.delta<l.delta?t:l);
    const high=cases.reduce((l,t)=>t.delta>l.delta?t:l);
    return {a,b,cases,low,high,medications};
  }
  return {enumerate};
})();
if (typeof module!=='undefined'&&module.exports)module.exports=Cruces;
