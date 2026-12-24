'use strict';
const fs = require('node:fs');
const path = require('node:path');
const Motor = require('./simulador.js');
const {base,sources,labels} = require('./ensayos.js');
const Cruces = require('./sensibilidad.js');
const Saliva = require('./saliva.js');
const folder = path.resolve(__dirname,'..','datos');
const summary = {};
const csv=[['id','opcion','comparador','causa','desenlace','plazo','unidad','diferencia_observada','mediana_efecto','efecto_p025','efecto_p975','umbral_ilustrativo','fraccion_efecto_supera_umbral','n_por_grupo_virtual','mediana_replica','replica_p025','replica_p975','fraccion_replicas_supera_umbral','iteraciones_por_modelo','semilla','referencia']];
csv[0].push('alcance','limitaciones');
const quote=x=>typeof x==='number'?String(+x.toFixed(7)).replace('.',','):'"'+String(x??'').replaceAll('"','""')+'"';
for(const row of base) {
  for(const s of row.series) for(const e of s.points){
    if (summary[e.id]) throw Error('ID duplicado');
    const t=Motor.simulate(e).result;
    const r=Motor.simulate(e,{predictive:true}).result;
    summary[e.id]={t,r};
    csv.push([e.id,row.a,row.b,row.cause,s.label,e.time,e.unit,t.observed,t.median,...t.interval,t.ref,t.overRef,
              r.size??'diseño original',r.median,...r.interval,r.overRef,t.runs,t.seed,sources[row.refs[0]][2],
              row.scope||row.form,row.caveat]);
    if(s===row.series[0]&&e===s.points[s.start||0]) {
      console.log(e.id,'Δ', t.observed.toFixed(2), 'ICr', t.interval.map(x=>+x.toFixed(2)), 'IP', r.interval.map(x=>+x.toFixed(2)),'P>',r.ref,(100*r.overRef).toFixed(2)+' %');
    }
  }
}
fs.writeFileSync(path.join(folder,'resultados.json'),JSON.stringify(summary,null,2)+'\n');
fs.writeFileSync(path.join(folder,'comparaciones.json'),JSON.stringify({base,sources,labels},null,2)+'\n');
fs.writeFileSync(path.join(folder,'resultados.csv'),'\uFEFF'+csv.map(r=>r.map(quote).join(';')).join('\r\n')+'\r\n');
console.log(Object.keys(summary).length,'desenlaces y tiempos. Dos distribuciones por punto,',Motor.RUNS,'iteraciones por distribución.');
const salivaTable=[['id','enjuague','comparador','descenso_minimo_ARN_por_ciento','control','eventos_enjuague','n_enjuague','eventos_agua','n_agua','diferencia_observada_pp','efecto_p025','efecto_p975','replica_p025','replica_p975','n_por_grupo_virtual','iteraciones_por_modelo','semilla','alcance','fuente','anexo']];
const estimates=Saliva.rows.map(entry=>{
  const {name,cut,endpoint:e}=entry;
  const t=Motor.simulate(e).result,r=Motor.simulate(e,{predictive:true}).result;
  salivaTable.push([e.id,name,Saliva.water.name,cut,e.time,e.a.events,e.a.n,e.b.events,e.b.n,t.observed,...t.interval,...r.interval,r.size,r.runs,r.seed,Saliva.scope,sources.saliva[2],sources.salivaTabla[2]]);
  return {...entry,t,r};
});
fs.writeFileSync(path.join(folder,'saliva.json'),JSON.stringify({scope:Saliva.scope,estimates},null,2)+'\n');
fs.writeFileSync(path.join(folder,'saliva.csv'),'\uFEFF'+salivaTable.map(r=>r.map(quote).join(';')).join('\r\n')+'\r\n');
console.log(estimates.length,'contrastes separados del panel de dolor. ARN salival en COVID-19, con controles compartidos.');
const {a,b,cases}=Cruces.enumerate(base);
const grid=[['escenario_hipotetico','coinciden_en_activo','coinciden_en_placebo','dolor_cero_sin_antibacteriano_registrado_activo','n_activo','dolor_cero_sin_antibacteriano_registrado_placebo','n_placebo','diferencia_supuesta_pp','efecto_p025','efecto_mediana','efecto_p975','replica_p025','replica_mediana','replica_p975','n_grupo_virtual','iteraciones_por_modelo','semilla','criterio_estricto','uso_antibacterianos']];
const allCases=cases.map(({x,y,endpoint,delta})=>{
  const t=Motor.simulate(endpoint).result;
  const r=Motor.simulate(endpoint,{predictive:true}).result;
  grid.push([endpoint.id,x,y,endpoint.a.events,a.n,endpoint.b.events,b.n,delta,t.interval[0],t.median,t.interval[1],r.interval[0],r.median,r.interval[1],r.size,r.runs,r.seed,sources.th[2],sources.amc[2]]);
  return {x,y,endpoint,delta,t,r};
});
fs.writeFileSync(path.join(folder,'sensibilidad.json'),JSON.stringify(allCases,null,2)+'\n');
fs.writeFileSync(path.join(folder,'sensibilidad.csv'),'\uFEFF'+grid.map(r=>r.map(quote).join(';')).join('\r\n')+'\r\n');
console.log(cases.length,'cruces hipotéticos. Guardados aparte de los datos observados.');
const rescue=Cruces.enumerate(base,'rescue');
const rescueTable=[['escenario_hipotetico','resueltos_con_rescate_activo','resueltos_con_rescate_placebo','resueltos_sin_rescate_activo','n_activo','resueltos_sin_rescate_placebo','n_placebo','diferencia_supuesta_pp','efecto_p025','efecto_mediana','efecto_p975','replica_p025','replica_mediana','replica_p975','n_grupo_virtual','iteraciones_por_modelo','semilla','fuente']];
for(const {x,y,endpoint:e,delta} of rescue.cases){
  const t=Motor.simulate(e).result,r=Motor.simulate(e,{predictive:true}).result;
  rescueTable.push([e.id,x,y,e.a.events,e.a.n,e.b.events,e.b.n,delta,t.interval[0],t.median,t.interval[1],r.interval[0],r.median,r.interval[1],r.size,r.runs,r.seed,sources.euro[2]]);
}
fs.writeFileSync(path.join(folder,'rescate.csv'),'\uFEFF'+rescueTable.map(r=>r.map(quote).join(';')).join('\r\n')+'\r\n');
console.log(rescue.cases.length,'escenarios de resolución a 4 días sin paracetamol de rescate documentado.');
const fig=Cruces.reconstruct(base);
const figTable=[['escenario_hipotetico','respuestas_adicionales_pastilla','respuestas_adicionales_placebo','alivio_completo_supuesto_pastilla','n_pastilla','alivio_completo_supuesto_placebo','n_placebo','diferencia_supuesta_pp','efecto_p025','efecto_p975','replica_p025','replica_p975','n_grupo_virtual','iteraciones_por_modelo','semilla','supuestos','fuente']];
for(const {x,y,endpoint:e,delta} of fig.cases){
  const t=Motor.simulate(e).result,r=Motor.simulate(e,{predictive:true}).result;
  figTable.push([e.id,x,y,e.a.events,e.a.n,e.b.events,e.b.n,delta,...t.interval,...r.interval,r.size,r.runs,r.seed,fig.scope,sources.clorEnsayo[2]]);
}
fs.writeFileSync(path.join(folder,'clorhexidina-escenarios.csv'),'\uFEFF'+figTable.map(r=>r.map(quote).join(';')).join('\r\n')+'\r\n');
console.log(fig.cases.length,'escenarios hipotéticos para alivio completo a las 2 h con clorhexidina y lidocaína.');
const timing=base.filter(r=>['resol','flu'].includes(r.id)).flatMap(row=>row.series.flatMap(s=>
  [.5,1].map(prior=>({id:row.id,outcome:s.label,reference:sources[row.refs[0]][2],...Motor.milestones(s.points,{prior})}))));
fs.writeFileSync(path.join(folder,'visitas.json'),JSON.stringify(timing,null,2)+'\n');
console.log('Simulación conjunta de controles, tres series y dos supuestos previos.');

// Los ocho contrastes de referencia ya están en el CSV general del panel.
// Las otras correlaciones son análisis de sensibilidad de los mismos ensayos.
{
  const E=require('./espray.js');
  const writeData=(name,value)=>fs.writeFileSync(path.join(folder,name),value);
  const writeCSV=(name,rows)=>writeData(name,'\uFEFF'+rows.map(r=>r.map(quote).join(';')).join('\r\n')+'\r\n');
  const grid=[],table=[['poblacion_original_con_posibles_menores','tratamiento_comun','resultado_sobre_10','dia','analisis','correlacion_supuesta','n_espray','n_placebo','ventaja_puntos','efecto_p025','efecto_p975','replica_p025','replica_p975','n_por_brazo_simulado','iteraciones_por_modelo','semilla','fuente','alcance']];
  for(const id of E.studyIds)for(const day of E.days)for(const rho of [null,...E.correlations]){
    const e=E.endpoint(id,day,rho),data=E.arms[id];
    const {t,r}=summary[e.id]||{t:Motor.simulate(e).result,r:Motor.simulate(e,{predictive:true}).result};
    grid.push({id,day,rho,e,t,r});
    const mode=rho===null?'Diferencia en el control':'Diferencia de mejorías desde el inicio';
    table.push([data.title,data.background,data.outcome,day,mode,rho??'No se utiliza',...data.n,t.observed,...t.interval,...r.interval,r.size,t.runs,t.seed,data.source,'Espray de bencidamina con clorhexidina frente a espray placebo. No mide la eliminación del patógeno ni compara con cetilpiridinio. '+data.note]);
  }
  const zeros=[['dia','grupo','n','minimo_sin_dolor','maximo_sin_dolor','interpretacion']];
  for(const day of E.days)E.painFree(day).forEach(({n,min,max},i)=>{
    zeros.push([day,i?'Placebo + paracetamol':'Bencidamina y clorhexidina + paracetamol',n,min,max,'Límites matemáticos a partir de media, DE muestral, n y escala continua de 0 a 10. Se desconocen los recuentos reales.']);
  });
  writeCSV('espray-dolor-cero.csv',zeros);
  const age=[['dia','menores_hipoteticos','cota_inferior_adultos','cota_superior_adultos','alcance']];
  for(const day of E.days)for(let n=2;n<=E.maxTeens;n++){
    const {lo,hi}=E.adultBounds(day,n);
    age.push([day,n,lo,hi,'Cotas exteriores condicionales de la diferencia de medias en la muestra adulta. No son intervalos de confianza ni recuentos reales.']);
  }
  writeCSV('espray.csv',table);writeCSV('espray-edad.csv',age);
  writeData('espray.json',JSON.stringify({arms:E.arms,grid},null,2)+'\n');
  console.log(grid.length,'escenarios para el espray de bencidamina y clorhexidina.');
}
