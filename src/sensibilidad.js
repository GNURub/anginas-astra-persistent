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
  // Sensibilidad de la figura 5 de Zourabichvili. Solo si los cuatro
  // porcentajes son fracciones crudas de un único denominador por brazo,
  // redondeadas a la décima, existe la siguiente reconstrucción.
  function reconstruct(base){
    const row=base.find(r=>r.id==='clorhexidina-lidocaina');
    const original=row.series[0].points[0];
    const categories=['Completo','Moderado','Leve','Ninguno'];
    function possible(full,tenths) {
      const options=[];
      for(let n=1;n<=full;n++){
        const counts=tenths.map(p=>Math.round(p*n/1000));
        if(counts.reduce((x,y)=>x+y,0)!==n) continue;
        if(tenths.every((p,i)=>Math.round(1000*counts[i]/n)===p))
          options.push({full,n,counts,display:tenths.map(p=>p/10),missing:full-n});
      }
      if(options.length!==1)throw Error('Reconstrucción no identificable');
      return options[0];
    }
    const a=possible(original.a.n,[225,314,402,59]);
    const b=possible(original.b.n,[79,277,515,129]);
    const cases=[];
    for(let x=0;x<=a.missing;x++)for(let y=0;y<=b.missing;y++){
      const group=(arm,additional)=>({events:arm.counts[0]+additional,n:arm.full});
      const endpoint={kind:'rate',id:'figura5-'+x+'-'+y,time:'2 h',unit:'pp',ref:0,a:group(a,x),b:group(b,y)};
      cases.push({x,y,endpoint,delta:100*(endpoint.a.events/a.full-endpoint.b.events/b.full)});
    }
    const low=cases.reduce((l,t)=>t.delta<l.delta?t:l);
    const high=cases.reduce((l,t)=>t.delta>l.delta?t:l);
    const scope='Escenario hipotético de alivio completo a las 2 h con clorhexidina y lidocaína frente a placebo. Denominadores inferidos de la figura 5 bajo supuestos de redondeo, sin confirmación individual. No acredita curación.';
    return {a,b,categories,cases,low,high,scope};
  }
  return {enumerate,reconstruct};
})();
if (typeof module!=='undefined'&&module.exports)module.exports=Cruces;
