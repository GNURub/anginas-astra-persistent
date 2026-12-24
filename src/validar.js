'use strict';
const assert=require('node:assert/strict');
const Motor=require('./simulador.js');
const {base,labels,sources}=require('./ensayos.js');
const clinical=require('../datos/resultados.json');
const saliva=require('../datos/saliva.json');
const salivaEntries=require('./saliva.js').rows;
const stats={...clinical};
const drugs=require('../datos/cima.json');
const chemistry=require('../datos/conformaciones.json');
const rows=base.flatMap(r=>r.series.flatMap(s=>s.points));
assert.equal(new Set(base.map(r=>r.id)).size,base.length);
assert.equal(Object.keys(clinical).length,rows.length);
assert.equal(saliva.estimates.length,18);
assert.equal(saliva.estimates.length,salivaEntries.length);
for(const [i,{endpoint,t,r,...entry}] of saliva.estimates.entries()){
  assert.deepEqual({endpoint,...entry},salivaEntries[i]);
  assert.ok(!clinical[endpoint.id]&&endpoint.id.startsWith('saliva-'));
  assert.ok(t.interval[0]<0&&t.interval[1]>0);
  assert.equal(endpoint.b.n,12);
  assert.equal(t.id,endpoint.id);
  stats[endpoint.id]={t,r};
  rows.push(endpoint);
}
const approx=(v,k,tol)=>assert.ok(Math.abs(v-k)<tol, v+' no coincide con '+k+' ± '+tol);
assert.equal(new Set(rows.map(e=>e.id)).size,rows.length);
assert.equal(Object.keys(stats).length,rows.length);
assert.deepEqual(new Set(drugs.map(d=>d.nregistro)),new Set(Object.keys(labels)));
assert.deepEqual(new Set(base.flatMap(r=>r.cima)),new Set(Object.keys(labels)));
assert.equal(base.filter(r=>r.antiseptic).length,19);
assert.equal(base.filter(r=>r.mols.includes('chx')).length,9);
const Espray=require('./espray.js');
const spray=require('../datos/espray.json');
const registry=require('../datos/espray-cima.json');
assert.deepEqual(spray.arms,Espray.arms);
assert.equal(spray.grid.length,32);
assert.equal(new Set(spray.grid.map(z=>z.e.id)).size,32);
for(const [id,expected] of [['viral',[1.81,1.83,2.16,2.18]],['strep',[1.41,1.20,1.39,1.18]]]){
  const row=base.find(r=>r.id===Espray.rowIds[id]);
  assert.equal(row.group,id==='viral'?'viral':'bacterial');
  assert.equal(row.sprayStudy,id);
  assert.equal(row.n,Espray.arms[id].n.reduce((a,b)=>a+b));
  assert.equal(sources[row.refs[0]][2],Espray.arms[id].source);
  const pts=row.series.flatMap(s=>s.points);
  assert.equal(pts.length,4);
  for(const [i,p] of pts.entries())approx(Motor.observed(p),expected[i],1e-8);
  for(const day of Espray.days)for(const rho of [null,...Espray.correlations]){
    const z=spray.grid.find(x=>x.id===id&&x.day===day&&x.rho===rho);
    assert.deepEqual(z.e,Espray.endpoint(id,day,rho));
    const {e,t,r}=z;
    assert.equal(t.id,e.id);
    assert.equal(r.id,e.id);
    if(rho===null||rho===Espray.defaultRho){
      assert.deepEqual(pts.find(p=>p.id===e.id),e);
      assert.deepEqual(clinical[e.id],{t,r});
    }else assert.ok(!clinical[e.id]);
  }
}
const {bencidamina,clorhexidina}=registry.busquedas;
for(const reg of [bencidamina,clorhexidina])assert.equal(reg.total,new Set(reg.nregistro).size);
assert.deepEqual(bencidamina.nregistro.filter(n=>clorhexidina.nregistro.includes(n)),registry.interseccion);
assert.deepEqual(registry.interseccion,[]);
for(const row of base) {
  if(row.catalog)assert.ok(!row.series.length&&!row.b&&row.cima.length&&row.evidence);
  if(!row.cima.length)assert.ok(row.indirect&&row.safety&&row.scope);
  if(row.indirect)assert.ok(row.scope);
  if(!row.mols.length)assert.equal(row.id,'povidona');
  if(row.series.length)assert.ok(row.b&&row.population&&row.measurement&&row.caveat);
  assert.ok(row.cima.every(cn=>labels[cn]&&drugs.some(d=>d.nregistro===cn&&d.comerc&&!d.receta&&d.cpresc==='Sin Receta')));
  assert.ok(row.mols.every(m=>chemistry.molecules.some(x=>x.id===m)));
  assert.ok(row.refs.every(ref=>sources[ref]&&sources[ref][2].startsWith('https://')));
}
for(const {elements,frames,converged,attempted,bonds} of chemistry.molecules) {
  assert.equal(converged,attempted);
  assert.equal(frames[0].delta,0);
  assert.ok(frames.every(({xyz})=>xyz.length===elements.length));
  for (const f of frames) for(const [a,b] of bonds) {
    const d=Math.hypot(...f.xyz[a].map((x,i)=>x-f.xyz[b][i]));
    assert.ok(d>.8&&d<2.1,'Longitud de enlace no válida '+d);
  }
}
for(const e of rows) {
  const {t,r}=stats[e.id];
  assert.ok(t.predictive===false && r.predictive===true);
  assert.equal(r.observed,t.observed);
  const post=Motor.simulate(e,{runs:1000,seed:1}).sorted;
  const repeat=Motor.simulate(e,{runs:1000,seed:1}).sorted;
  assert.deepEqual(post,repeat);
  assert.ok(t.interval[0]<t.median && t.interval[1]>t.median && r.sd>t.sd);
  assert.ok(t.overRef<=t.over0);
  for (let pred of [false,true]) {
    const ref=pred?r:t;
    const va=a=>{
      if(e.kind==='rate') {
        const a1=a.events+.5,b1=a.n-a.events+.5,s=a.n+1;
        return 1e4*a1*b1/(s*s*(s+1))*(pred?(s+100)/100:1);
      }
      return a.sd**2*(1/a.n+(pred?1/100:0))*(a.n-1)/(a.n-3);
    };
    const exactVar=e.kind==='adjusted' ? e.se**2*(pred?2:1) : va(e.a)+va(e.b);
    const exactMean=e.kind==='rate'?100*((e.a.events+.5)/(e.a.n+1)-(e.b.events+.5)/(e.b.n+1)):Motor.observed(e);
    approx(ref.mean,exactMean,5*Math.sqrt(exactVar/ref.runs));
    approx(ref.sd,Math.sqrt(exactVar),.018*Math.sqrt(exactVar));
    if(e.kind==='adjusted') {
      approx(ref.interval[0],exactMean-1.959964*Math.sqrt(exactVar),.043*Math.sqrt(exactVar));
      approx(ref.interval[1],exactMean+1.959964*Math.sqrt(exactVar),.043*Math.sqrt(exactVar));
    }
  }
}
// Referencias de una integración numérica independiente y convolución exacta.
const checks={
  'clor-dis-2h':[[-1.510,9.510],[0.923077,0.840851],[-3.884,11.884]],
  'clor-dis-d4':[[-0.645,11.845],[0.960715,0.891200],[-3.328,14.528]],
  'clor-AUC':[[-1.075,6.990],[0.925141,0.843342],[-2.812,8.727]],
  'clor-2h':[[0.244,10.356],[0.979982,0.924919],[-1.935,12.535]],
  'clor-d4':[[1.345,13.455],[0.991565,0.953301],[-1.256,16.056]],
  'angal-tss':[[0.539,21.573],[0.576959,0.527390],[-4.000,26.000]],
  'angal-eva':[[-5.370,4.150],[0.000009,0.001362],[-7.506,6.286]],
  'angal-s-tss':[[4.098,23.408],[0.774531,0.670725],[0.000,28.000]],
  'angal-s-eva':[[-5.619,3.459],[0.000001,0.000595],[-7.729,5.569]],
  'triple-2h':[[-0.040,1.540],[0.968609,0.905868],[-0.367,1.867]],
  'triple-alivio':[[23.350,54.265],[0.999767,0.996701],[19.000,58.000]],
  'resol-4':[[6.227,35.916], [.931538,.858215],[1,41]],
  'resol-7':[[9.306,35.903], [.967820,.910296],[5,40]],
  'cero-fin3':[[5.155,16.98], [.58866,.50675],[2,21]],
  'cero-alguna':[[5.948,17.699], [.688985,.572056],[3,21]],
  'cero-flu':[[-2.107,2.107],[.5,.22908],[-3,3]],
  'dolor-prom':[[6.998,17.869], [.8118,.7603],[5.629,19.238]],
  'dolor-2':[[5.073,17.927],[.6778,.6439],[3.456,19.544]],
  'flu-ac':[[-10.139,54.152],[.7147,.6938],[-12,56]],
  'ben-1':[[16.817,29.411],[.999978,.99805],[14.208,32.020]],
  'nap-rino':[[-.954,1.954],[.7524,.7183],[-1.217,2.217]],
  'ibu-resfriado':[[-1.4,.8],null,[-1.599,.999]],
  'flu-via':[[-15.044,30.444],null,[-16.177,31.577]],
  'flu-180':[[8.229,51.732],null,[5,55]],
  'ben-resp':[[15.843,44.763],null,[11,50]]
};
for(const [id,[ti,over,ri]] of Object.entries(checks)){
  const {t,r}=stats[id];
  const bin=rows.find(p=>p.id===id).kind==='rate';
  for(let j=0;j<2;j++) {
    approx(t.interval[j],ti[j],t.sd*.04);
    approx(r.interval[j],ri[j],bin?1.01:r.sd*.04);
  }
  if(over){approx(t.overRef,over[0],.007);approx(r.overRef,over[1],.007);}
}
assert.equal(Motor.countAbove([1,2,2,3,4],2),2);
assert.throws(()=>Motor.simulate(rows[0],{size:0}));
assert.throws(()=>Motor.validate({...rows[0],a:{n:2,sd:-1,mean:1}}));
assert.equal(base.filter(r=>r.catalog).length,8);
assert.deepEqual(base.filter(r=>!r.series.length&&!r.catalog).map(r=>r.id),['agregar','dual']);
approx(stats['clor-AUC'].t.observed,(1694.6-1339.7)/120,1e-10);
for(const [id,n,a,m,b] of [['angal-tss',115,97,112,82],['angal-s-tss',114,102,115,87],['triple-alivio',64,39,62,13]]){
  const pt=rows.find(e=>e.id===id);
  assert.deepEqual([pt.a.n,pt.a.events,pt.b.n,pt.b.events],[n,a,m,b]);
}
assert.equal(stats['dolor-prom'].t.observed,(151.7-77.1)/6);
const fig=require('./sensibilidad.js').reconstruct(base);
assert.deepEqual(fig.a.counts,[23,32,41,6]);
assert.deepEqual(fig.b.counts,[8,28,52,13]);
assert.equal(fig.cases.length,15);
assert.deepEqual([fig.low.x,fig.low.y,fig.high.x,fig.high.y],[0,2,4,0]);
for(const {x,y,endpoint:e,delta} of fig.cases){
  assert.equal(e.a.events,23+x);
  assert.equal(e.b.events,8+y);
  approx(delta,100*((23+x)/106-(8+y)/103),1e-10);
}
const grid=require('../datos/sensibilidad.json');
const possible=require('./sensibilidad.js').enumerate(base);
assert.equal(grid.length,28);
assert.deepEqual([possible.low.x,possible.low.y,possible.high.x,possible.high.y],[6,0,0,3]);
for(const z of grid){
  assert.equal(z.endpoint.a.events,21-z.x);
  assert.equal(z.endpoint.b.events,3-z.y);
  assert.ok(z.x>=0&&z.x<=6&&z.y>=0&&z.y<=3);
  approx(z.delta,100*(18-z.x+z.y)/155,1e-10);
  assert.equal(z.r.observed,z.delta);
  assert.equal(z.t.observed,z.delta);
}
for(const [x,y,t,r] of [[6,0,[2.734,13.211],[0,17]],[0,3,[8.427,19.323],[6,23]]]){
  const s=grid.find(k=>k.x===x&&k.y===y);
  for(let i=0;i<2;i++){approx(s.t.interval[i],t[i],.15);approx(s.r.interval[i],r[i],1.01);}
}
console.log('Verificación correcta. Momentos teóricos de '+Object.keys(clinical).length+' mediciones clínicas y '+saliva.estimates.length+' contrastes salivales, '+Object.keys(checks).length+' referencias independientes, '+chemistry.molecules.length+' moléculas y '+drugs.length+' registros CIMA.');
