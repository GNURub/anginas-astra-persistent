(() => {
'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const payload=name=>JSON.parse($('#data-'+name).textContent);
const {base,sources,labels}=Estudios;
const reference=payload('reports'), molecular=payload('molecules'), drugs=payload('cima');
const molecules=Object.fromEntries(molecular.molecules.map(m=>[m.id,m]));
const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
const phone=window.matchMedia('(max-width: 990px)');
// Guardar el documento inicial antes de crear vistas, filtros e iconos. La
// descarga no necesita otra petición y no guarda lo que haya escrito el lector.
if(location.protocol==='https:'||location.protocol==='http:'){
  const file=new Blob(['<!doctype html>\n',document.documentElement.outerHTML,'\n'],{type:'text/html;charset=utf-8'});
  const offline=$('#offline');
  offline.href=URL.createObjectURL(file);
  offline.hidden=false;
}
const icons={
  print:'<path d="M6 9V3h12v6M6 17H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2M6 14h12v7H6zM17.5 12h1"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
  search:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
  chev:'<path d="m9 6 6 6-6 6"/>',back:'<path d="M21 12H3m7-7-7 7 7 7"/>',
  shield:'<path d="m12 2 8 3v6c0 5-3 8-8 11-5-3-8-6-8-11V5zM12 8v4m0 4h.01"/>',
  alert:'<path d="M10.4 4.2a1.8 1.8 0 0 1 3.2 0l8 14a1.7 1.7 0 0 1-1.6 2.6H4a1.7 1.7 0 0 1-1.6-2.6zM12 9v4m0 4h.01"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 16v-5m0-3h.01"/>',
  close:'<path d="M6 6l12 12M6 18 18 6"/>',
  run:'<path d="M20 11a8 8 0 1 0-2 6M20 4v7h-7"/>',
  play:'<path d="M7 4v16l13-8z" fill="currentColor" stroke="none"/>',
  pause:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',
  link:'<path d="M14 4h6v6m0-6L10 14m0-9H5a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-5"/>',
  cube:'<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10"/>',
  tick:'<path d="m4 12 5 5L20 6"/>',
  rotate:'<path d="M3 12c0-3 4-5 9-5s9 2 9 5-4 5-9 5H6m3-3-3 3 3 3"/>',
  folder:'<path d="M3 5h7l2 3h9v12H3z"/>',
  eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  wave:'<path d="M2 12h4l3-7 5 14 3-7h5"/>',
};
const ic=(k,n=18)=>'<svg aria-hidden="true" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+icons[k]+'</svg>';
$$('[data-ico]').forEach(x=>x.innerHTML=ic(x.dataset.ico));
const E=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clean=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const num=(n,d=1)=>Number(n).toLocaleString('es-ES',{minimumFractionDigits:d,maximumFractionDigits:d}).replace('-','−');
const sign=(n,d=1)=>(n>=.5*10**(-d)?'+':'')+num(Math.abs(n)<.5*10**(-d)?0:n,d);
const decimals=e=>e.unit==='/10'?2:1;
const unit=e=>e.unit==='pt'?'puntos':e.unit==='rel'?'p. rel.':e.unit;
const units=e=>({mm:'mm sobre 100','mm·h':'mm·h acumulados','/10':'puntos sobre 10',pp:'puntos porcentuales',pt:'puntos acumulados',rel:'puntos de alivio relativo'}[e.unit]);
const span=(pair,e)=>num(pair[0],decimals(e))+' a '+num(pair[1],decimals(e));
const words=n=>Number(n).toLocaleString('es-ES');
const pct=p=>(p<.0005?'&lt;0,1':p>.9995?'&gt;99,9':num(100*p))+' %';
const ext=(url,label)=>'<a href="'+E(url)+'" target="_blank" rel="noopener noreferrer" title="Abrir fuente en internet">'+E(label)+' '+ic('link',14)+'</a>';
const src=k=>ext(sources[k][2],sources[k][0]);
const btn=(a,t,style='textbtn',ico='')=>'<button type="button" class="'+style+'" data-act="'+a+'">'+(ico?ic(ico):'')+t+'</button>';
const opt=(v,t,selected)=>'<option value="'+v+'"'+(selected?' selected':'')+'>'+E(t)+'</option>';
const maxmin=(x,a,b)=>Math.max(a,Math.min(x,b));
function download(content,filename,type='text/csv;charset=utf-8'){
  const url=URL.createObjectURL(new Blob([content],{type})),a=document.createElement('a');
  a.href=url; a.download=filename;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),2000);
}
function report(text) { $('#announce').textContent=text; }
function resetChoices(){
  state.rho=Espray.defaultRho;state.s=0;state.p=selected().series[0]?.start||0;state.threshold=point()?.ref??0;
  state.tab=selected().series.length?'simulation':selected().measured?'evolution':'study';
  state.evo=selected().measured?3:0;state.seed=Motor.BASE_SEED;state.size=Motor.ARM_SIZE;state.type='rep';
  currentRun=null;
}
const state={route:'comparar',rho:Espray.defaultRho,id:'resol',filter:'all',s:0,p:0,tab:'simulation',search:'',evo:0,seed:Motor.BASE_SEED,size:100,threshold:10,type:'rep',molid:'ben',x:6,y:0};
const selected=()=>base.find(r=>r.id===state.id);
const series=()=>selected()?.series[state.s];
function point(){
  const study=selected()?.sprayStudy;
  if(study&&state.s===0)return Espray.endpoint(study,Espray.days[state.p],state.rho);
  return series()?.points[state.p];
}
const sprayRoute=study=>'#infeccion/bencidamina-clorhexidina'+(study==='strep'?'/estreptococo':'');
const mainPoint=r=>r.series[0]?.points[r.series[0].start||0];
const groupLabel={zero:'Dolor cero o alivio completo · Causa sin determinar',general:'Alivio parcial · Causa sin determinar',viral:'Posible origen vírico · Evidencia indirecta',bacterial:'Origen bacteriano · Estreptococo A o C',
  foreign:'Fórmulas o comparadores de otros países',catalog:'Fichas españolas sin estimación clínica',
  chxES:'Clorhexidina · Presentaciones españolas',chxOther:'Clorhexidina · Comparaciones internacionales',
  others:'Otros antisépticos · Resultados en pacientes'};
const contextText={
  zero:['Qué se entiende por estar sin dolor','Hay ensayos que combinan dolor y exploración clínica. Otros registran un síntoma aislado. En los dos estudios con clorhexidina se compararon fórmulas activas. Ninguno confirmó que se hubiera eliminado la infección.'],
  viral:['Evidencia indirecta para las anginas víricas','Se incluyen faringitis de probable origen vírico y resfriados. El ensayo del espray combinado admitió menores. Ningún estudio seleccionó adultos con amigdalitis vírica confirmada.'],
  bacterial:['Estreptococo confirmado de grupo A o C','El ensayo del espray combinado midió el malestar general con penicilina en ambos grupos. Los subgrupos de flurbiprofeno midieron el dolor. Se desconoce si la bacteria se eliminó antes. Si se confirma faringitis por estreptococo A, se necesita un antibiótico prescrito. El criterio no se extiende automáticamente al grupo C.'],
  combo:['Combinaciones de principios activos','Cada fórmula se compara con su propio control. Las fichas sin ensayo apto se indican por separado. Evita mezclar productos para reproducir una fórmula.'],
  antiseptic:['Antisépticos de boca y garganta','La clorhexidina sola tiene indicación para síntomas leves sin fiebre. Con lidocaína se estudió el dolor. Ninguno de estos ensayos establece cuándo desaparece la infección.']
};
let currentRun=null,playTimer=null, focusedRow=null;
const panel=$('#inspector');
function drawThumbs(){
  $$('canvas[data-thumb]').forEach(c=>{
    const row=base.find(r=>r.id===c.dataset.thumb);
    const ids=row.combo ? (row.id==='agregar'?['ibu','amc']:row.mols.slice(0,2)) : [row.mols[0]];
    Quimica.thumb(c,ids.map(k=>molecules[k]));
  });
}
function sectionKey(r){
  if(state.filter!=='antiseptic')return r.group;
  if(r.mols.includes('chx'))return r.indirect?'chxOther':'chxES';
  return r.indirect?'foreign':r.catalog?'catalog':'others';
}
const antisepticOrder=['chxES','chxOther','others','foreign','catalog'];
function visibleRows(){
  const q=clean(state.search).replaceAll('clorohexidina','clorhexidina').replaceAll('chlorhexidine','clorhexidina');
  const rows=base.filter(r=>(state.filter==='all'||state.filter===r.group||(state.filter==='combo'&&r.combo)||
    (state.filter==='antiseptic'&&r.antiseptic)||(state.filter==='zero'&&['angal','angal-s'].includes(r.id)))&&
    (!q||clean([r.a,r.b,r.cause,r.form,r.question,r.aliases||'',r.mols.includes('chx')?'CHX':'',r.mols.includes('amc')?'AMC/DCBA':'',...r.cima.map(id=>labels[id][0]+' '+labels[id][1])].join(' ')).includes(q)));
  if(state.filter==='antiseptic')rows.sort((a,b)=>antisepticOrder.indexOf(sectionKey(a))-antisepticOrder.indexOf(sectionKey(b)));
  return rows;
}
function renderTable() {
  const rows=visibleRows(),ctx=contextText[state.filter];
  $('#context').hidden=!ctx;
  $('#context').classList.toggle('antiContext',state.filter==='antiseptic');
  const more=state.filter==='antiseptic'?'<a href="#infeccion/bencidamina-clorhexidina">Bencidamina y clorhexidina</a> · <a href="#infeccion/clorhexidina">Alivio a las 2 h</a> · <a href="#infeccion/antisepticos">ARN en saliva</a> · <a href="#moleculas/chx">Clorhexidina 3D</a>':
    ['viral','bacterial','combo'].includes(state.filter)?'<a href="'+sprayRoute(state.filter==='bacterial'?'strep':'viral')+'">Simulación de bencidamina y clorhexidina</a> · <a href="#infeccion">Rapidez e infección</a>':'<a href="#infeccion">Rapidez e infección</a>';
  $('#context').innerHTML=ctx?'<h2>'+ctx[0]+'</h2><span>'+ctx[1]+'</span> '+more:'';
  $$('.filtertabs button').forEach(b=>b.setAttribute('aria-pressed',String(state.filter===b.dataset.filter)));
  const prevId=state.id;
  if (rows.length&&!rows.includes(selected())){state.id=rows[0].id;resetChoices();}
  if (!rows.length) state.id='';
  let lastGroup='';
  $('#results').innerHTML=rows.map(r=>{
    const e=mainPoint(r),res=e?reference[e.id].t:null;
    const picked=state.id===r.id;
    const time=e?e.time:r.measured?'2 h':'Sin datos';
    const meas=r.n?time+' · n\u00a0=\u00a0'+r.n:r.id==='povidona'?'Solo uso bucal':'Sin ensayo apto';
    const what=r.id==='ben-via'?'Alivio leve o mayor':r.question;
    const key=sectionKey(r);
    const section=lastGroup!==key&&(['all','antiseptic'].includes(state.filter)||r.indirect||r.catalog)?'<tr class="sectionhead"><th colspan="4" scope="rowgroup">'+groupLabel[key]+'</th></tr>':'';
    lastGroup=key;
    const sub=r.catalog?labels[r.cima[0]][1]+(r.cima.length>1?' y otras marcas':''):'frente a '+lower(r.b);
    const thumb=r.mols.length?'<canvas aria-hidden="true" class="mini" data-thumb="'+r.id+'"></canvas>':'<span class="mini noshape" aria-hidden="true">'+ic('info',20)+'</span>';
    const scope=r.scope?'<small class="scope">'+r.scope+'</small>':'';
    const result=res?'<b class="'+(res.interval[0]>0?'signal':'')+'">'+sign(res.observed,decimals(e))+' '+unit(e)+'</b><small>'+span(res.interval,e)+'</small>':
      r.measured?'<b>+0,01 /10</b><small>Solo observado</small>':'<b class="dim">Sin estimar</b><small>'+(r.catalog?'Ver ficha':'Faltan datos')+'</small>';
    return section+'<tr class="dataRow'+(picked?' picked':'')+'" data-row="'+r.id+'">'+
      '<th scope="row"><button class="rowwrap" data-choose="'+r.id+'" aria-controls="inspector" aria-pressed="'+picked+'">'+thumb+'<span class="word">'+r.a+'<small>'+sub+'</small>'+scope+'<small class="mobileMeasurement">'+what+' · '+meas+'</small></span></button></th>'+
      '<td class="headData">'+what+'<small>'+meas+'</small></td><td class="end">'+result+'</td><td class="arrow">'+ic('chev',18)+'</td></tr>';
  }).join('');
  $('#empty').hidden=rows.length!==0;
  $('#footBen').hidden=!rows.some(r=>r.id==='ben-via');
  panel.hidden=!rows.length;
  $('#rowcount').textContent=rows.length+' '+(rows.length===1?'fila':'filas');
  if(prevId!==state.id||!state.id) renderPanel();
  drawThumbs();
}
function lower(s){return s[0].toLowerCase()+s.slice(1);}
function togglePick(id,visit){
  const row=base.find(r=>r.id===id);
  if(!row)return;
  state.id=id;
  resetChoices();
  if(row.sprayStudy&&visit){
    const [day,measure,model]=visit;
    const dayIndex=Espray.days.findIndex(value=>String(value)===day);
    const rho=Espray.correlations.find(value=>String(value)===measure);
    if(dayIndex>=0&&(measure==='final'||rho!==undefined)&&['r','t'].includes(model)){
      state.s=measure==='final'?1:0;
      state.rho=rho??Espray.defaultRho;
      state.type=model==='t'?'effect':'rep';
      chooseTime(dayIndex);
    }
  }
  $$('[data-row]').forEach(tr=>{
    const active=tr.dataset.row===id;
    tr.classList.toggle('picked',active);
    $('button[data-choose="'+tr.dataset.row+'"]').setAttribute('aria-pressed',String(active));
  });
  focusedRow=$('button[data-choose="'+id+'"]');
  renderPanel();
  if(phone.matches) {
    $('#listpane').hidden=true;
    $('#comparar').classList.add('reading');
    panel.focus({preventScroll:true});
    window.scrollTo({top:0,behavior:'instant'});
  } else {
    const rect=panel.getBoundingClientRect();
    if (rect.top<0||rect.top>innerHeight*.62) panel.scrollIntoView({block:'start'});
  }
  report(row.a+(row.b?' frente a '+row.b:'')+'. '+row.summary);
}
function backToList(){
  $('#listpane').hidden=false;
  $('#comparar').classList.remove('reading');
  drawThumbs();
  if(focusedRow?.isConnected){focusedRow.focus({preventScroll:true});focusedRow.scrollIntoView({block:'center',behavior:'instant'});}
}
function riskText(row){
  if(row.safety)return row.safety;
  if(row.cima.includes('72938')) return 'Con amigdalitis o sospecha bacteriana, consulta antes de usar flurbiprofeno. No lo mezcles con ibuprofeno ni con otros AINE.';
  if(row.id==='agregar')return 'La pastilla está indicada para molestias leves sin fiebre. Estos datos no aconsejan añadirla.';
  if(row.id==='oral')return 'Son alternativas. Evita mezclar ibuprofeno con otros antiinflamatorios y no dupliques paracetamol con antigripales.';
  return labels[row.cima[0]][2];
}
function readGuide(){
  openDialog('Cómo leer la tabla','<div class="dataText"><p><b>La primera opción se compara con la segunda.</b> Una diferencia positiva favorece a la primera. El cero representa ausencia de diferencia entre sus medias o porcentajes.</p>'+
    '<h3>Dos cifras por fila</h3><p>La de arriba es la diferencia observada o ajustada en el ensayo. Debajo aparece el intervalo central del 95 % para el efecto medio, simulado con los datos del estudio. Si abarca cero, el modelo es compatible con ventaja para cualquiera de los dos grupos.</p>'+
    '<p>En el detalle, <b>Ensayos virtuales</b> añade la variabilidad que cabe esperar en un estudio nuevo. Por eso el intervalo suele ser más amplio. Las cifras de la tabla conservan siempre los ajustes iniciales.</p>'+
    '<p>«Sin estimar» indica que faltan datos comparables para el cálculo. La fila abre una ficha. Las fórmulas o los comparadores de otros países están identificados en la tabla.</p>'+
    '<h3>Las unidades cambian</h3><p><b>mm</b> son milímetros en una escala de dolor de 0 a 100. <b>mm·h</b> indica alivio acumulado ponderado por tiempo. <b>/10</b> son puntos en una escala de diez. <b>pp</b> son puntos porcentuales de diferencia entre las proporciones que alcanzaron el alivio definido en el estudio.</p>'+
    '<p><b>p. rel.</b> son puntos de alivio relativo al dolor inicial. El resultado máximo de 100 representa alivio completo durante el periodo. <b>Puntos</b> sin otra indicación son las sumas de irritación de garganta en resfriados.</p>'+
    '<p><b>n</b> indica las personas de la comparación de referencia. Los dos estudios del espray de bencidamina con clorhexidina admitieron menores. Puede variar entre visitas y, en el estudio de amilmetacresol sobre la intensidad del dolor, se indica la muestra aleatorizada. Algunas filas comparten participantes. Los datos no deben sumarse ni usarse para ordenar todos los fármacos.</p>'+
    '<p>* En el ensayo de bencidamina, los 2 minutos se cuentan tras la pulverización o tras la disolución de la pastilla. No son plazos equivalentes desde el inicio.</p></div>');
}
function openDialog(title,html){
  $('#dlgbody').innerHTML='<div class="dialoghead"><h2 id="dialogtitle">'+title+'</h2><button class="btn plain icononly" data-act="close" aria-label="Cerrar">'+ic('close')+'</button></div>'+html;
  $('#dialog').showModal();$('#dialog').scrollTop=0;
}
function stopPlay(){
  if(playTimer!==null){ clearInterval(playTimer);playTimer=null; }
}
function summaryText(r,e=point()) {
  if(r.sprayStudy){
    const symptom=r.sprayStudy==='viral'?'dolor':'malestar';
    const result=e.invert?'puntos menos de '+symptom+' en esa visita':'puntos más de mejoría del '+symptom+' desde el inicio';
    return r.summary+' <b>'+e.time+' · '+num(Motor.observed(e),2)+' '+result+'</b> frente al placebo. '+
      '<a href="'+sprayRoute(r.sprayStudy)+'">Ver los dos días de referencia y los límites del estudio</a>';
  }
  if(e?.id.startsWith('clor-dis-')){
    return (e.id==='clor-dis-2h'?'A las 2 h':'En el día 4')+' la dificultad al tragar disminuyó '+num(e.a.mean)+' mm con la combinación y '+num(e.b.mean)+' mm con placebo. El intervalo de la diferencia incluye el cero.';
  }
  if(r.id==='clorhexidina-lidocaina'&&e.id!=='clor-AUC'){
    return (e.id==='clor-2h'?'A las 2 h':'En el día 4')+' el dolor bajó '+num(e.a.mean)+' mm con la combinación y '+num(e.b.mean)+' mm con placebo. Es una medición puntual de dolor. No indica que se haya eliminado la infección.';
  }
  if(['angal','angal-s'].includes(r.id)&&e.kind==='mean'){
    return 'La mejoría media del dolor el día 4 fue parecida en ambos grupos. El otro resultado cuenta personas sin dolor y puede dar una impresión diferente.';
  }
  if(r.id==='triple-uk'&&e.kind==='rate')return 'En el ensayo de la fórmula británica, 39 de 64 frente a 13 de 62 alcanzaron un alivio al menos moderado en las primeras 2 h. Podían seguir con dolor.';

  if(r.id==='resol'){
    const seven=e.id==='resol-7';
    return 'Tras '+e.time+', el <b>'+pct(e.a.events/e.a.n)+' frente al '+pct(e.b.events/e.b.n)+'</b> cumplía el criterio de dolor cero, alivio completo y signos mínimos. '+
      (seven?'Se contó a quienes ya habían mejorado sin volver a examinarlos.':'No se verificó que todo el seguimiento fuera sin antibióticos.')+
      ' <a href="#infeccion/plazos">Simular plazos</a> · <a href="#infeccion/bencidamina-clorhexidina">Ver el espray con clorhexidina</a>';
  }
  if(r.id==='amccero'){
    return '<b>'+e.time+'</b> · '+e.a.events+' de '+e.a.n+' frente a '+e.b.events+' de '+e.b.n+' registraron dolor cero y alivio completo. '+
      (state.s?'Bastaba cumplirlo una vez. ':'No se sabe si se mantuvo. ')+'<button type="button" class="within" data-act="sensitivity">Ver escenarios sin antibióticos</button>';
  }
  if(r.id==='flu')return 'En '+e.time+', '+e.a.events+' de '+e.a.n+' frente a '+e.b.events+' de '+e.b.n+' notaron '+(state.s?'algún alivio':'alivio importante')+'. Aún podían tener dolor. <a href="#infeccion/plazos">Simular plazos</a>';
  if(r.id==='ben'&&state.s===1)return '70 de 118 frente a 16 de 57 lograron una reducción de al menos 13 mm en cada uno de los tres controles. Aún podían tener dolor.';
  if(r.id==='ben'||r.id==='amc')return 'La pastilla combinada alivió más que el placebo en esta medición. El estudio no separó el efecto de sus componentes.'+(r.id==='ben'?' <a href="#infeccion/bencidamina-clorhexidina">Ver el espray con clorhexidina</a>':'');
  return r.summary;
}
function renderPanel(keepFocus=''){
  stopPlay();currentRun=null;
  panel.scrollTop=0;
  const r=selected();
  if(!r){panel.innerHTML='';return;}
  const points=series()?.points||[];
  const modes=[...(r.series.length?[['simulation','Simulación']]:[]),...(points.length>1||r.measured?[['evolution','Evolución']]:[]),['study',r.catalog?'Ficha del medicamento':'Datos del estudio']];
  if (!modes.some(m=>m[0]===state.tab))state.tab=modes[0][0];
  const title=r.a+(r.b?' <span>frente a '+lower(r.b)+'</span>':'');
  const top3d=r.mols.length?'<button type="button" class="btn plain icononly" data-act="mol" title="Explorar la estructura en 3D" aria-label="Ver en 3D">'+ic('cube',22)+'</button>':'';
  const bottom3d=r.mols.length?btn('mol','Ver en 3D','textbtn','cube'):'';
  panel.innerHTML='<div class="mobilebar">'+btn('back','Volver a la tabla','textbtn','back')+'</div><div class="panel">'+
    '<div class="topline"><h2>'+title+'</h2>'+top3d+'</div>'+
    (r.scope?'<p class="scope">'+r.scope+'</p>':'')+
    '<p class="summary">'+summaryText(r)+(r.id==='clorhexidina-lidocaina'?' <a href="#infeccion/clorhexidina">Explorar el alivio completo a las 2 h</a>':'')+'</p>'+
    '<div class="risk">'+ic('shield',18)+'<p>'+riskText(r)+' <a href="#seguridad">Precauciones</a></p></div>'+
    '<div class="modes" role="group" aria-label="Vista de la comparación">'+modes.map(([key,label])=>'<button type="button" data-tab="'+key+'" aria-pressed="'+(state.tab===key)+'">'+label+'</button>').join('')+'</div><div id="panelBody"></div>'+
    '<div class="citeLine"><span class="sourceLink">'+src(r.refs[0])+'</span>'+bottom3d+'</div></div>';
  if (state.tab==='simulation')renderSimulation();
  if (state.tab==='evolution')renderEvolution();
  if (state.tab==='study')renderStudy();
  if(keepFocus)$(keepFocus)?.focus({preventScroll:true});
}
function controls({time=true}={}){
  const r=selected(),s=series();
  if(!s)return '';
  const pick=r.series.length>1?'<select id="outcome" aria-label="Síntoma o respuesta">'+r.series.map((s,i)=>opt(i,s.label,i===state.s)).join('')+'</select>':'<strong>'+s.label+'</strong>';
  const when=s.points.length>1?'<select id="time" aria-label="Momento de la medición">'+s.points.map((e,i)=>opt(i,e.time,i===state.p)).join('')+'</select>':'<span class="small">'+point().time+'</span>';
  const rho=r.sprayStudy&&state.s===0&&time?'<label class="small rhoChoice">Correlación supuesta con el inicio<select id="sprayRho">'+
    Espray.correlations.map(v=>opt(v,num(v,2),v===state.rho)).join('')+'</select></label>':'';
  return '<div class="headcontrols">'+pick+(time?when:'')+'</div>'+rho;
}
function studyData(e){
  if (!e)return '';
  const row=selected();
  if(e.kind==='adjusted')return '<div class="infoBox"><b>Contraste ajustado de '+num(e.d,e.derived?2:3)+' '+unit(e)+'</b><br>IC del 95 % publicado de '+num(e.ci[0],e.derived?2:3)+' a '+num(e.ci[1],e.derived?2:3)+'. Error estándar '+(e.derived?'aproximado':'publicado')+' de '+num(e.se,3)+'.</div>';
  const arm=(name,obj)=>'<tr><th scope="row">'+name+'</th><td>'+obj.n+'</td>'+(e.kind==='rate'?'<td>'+obj.events+' ('+num(obj.events/obj.n*100)+' %)</td>':'<td>'+num(obj.mean,2)+'</td><td>'+num(obj.sd,2)+'</td>')+'</tr>';
  return '<table class="datarows"><caption class="sr">Datos de los dos grupos en '+e.time+'</caption><thead><tr><th>Grupo</th><td>n</td>'+(e.kind==='rate'?'<td>Cumplen el criterio</td>':'<td>Media</td><td>DE</td>')+'</tr></thead><tbody>'+arm(row.a,e.a)+arm(row.b,e.b)+'</tbody></table><p class="small">'+(e.kind==='rate'?'n es el número de participantes.':'n indica participantes. DE es la desviación estándar. Unidades en '+units(e)+'.')+'</p>';
}
function renderStudy(){
  const r=selected(),e=point();
  const products=r.cima.length?'<h3>'+(r.indirect?'Referencia española relacionada':'Presentaciones en España')+'</h3><p class="small">'+
    (r.indirect?'La referencia no cubre todas las fórmulas del estudio. ':'')+
    'Los envases y cantidades identifican referencias. No son instrucciones de uso.</p>'+r.cima.map(k=>'<div class="dataref">'+officialLink(k)+'</div>').join(''):'';
  const bibliography='<h3>Fuentes</h3>'+r.refs.map(k=>'<div class="dataref">'+src(k)+'</div>').join('');
  if(r.catalog){
    $('#panelBody').innerHTML='<div class="dataText"><h3>Por qué no hay estimación</h3><p>'+r.evidence+'</p><p>'+r.caveat+'</p>'+
      (r.related?jump(r.related,r.relatedText):'')+
      (['clorhexidina','povidona'].includes(r.id)?'<p><a href="#infeccion/antisepticos">Qué se observó en la saliva</a></p>':'')+products+bibliography+'</div>';
    return;
  }
  $('#panelBody').innerHTML=controls()+'<div class="dataText"><h3>Quiénes participaron</h3><p>'+r.population+'</p>'+
    '<h3>Qué se midió</h3><p>'+(series()?.description||r.measurement)+'</p>'+studyData(e)+
    '<h3>Cómo interpretar el resultado</h3><p>'+r.evidence+'</p><p>'+(r.sprayStudy?'Se comparó el espray completo con placebo. Se desconoce si elimina antes el patógeno o supera al cetilpiridinio. La correlación supuesta solo afecta a los intervalos de la mejoría.':r.caveat)+'</p>'+
    (r.id==='dual'?'<p>'+ext('https://cima.aemps.es/cima/dochtml/ft/89654/FT_89654.html','Ficha técnica de la combinación, apartado 5.1')+'</p>':'')+
    products+bibliography+'</div>';
}
function officialLink(k){
  const product=drugs.find(d=>d.nregistro===k);
  return ext(product.prospecto,labels[k][1])+' · '+ext('https://cima.aemps.es/cima/rest/medicamento?nregistro='+k,'CIMA '+k);
}
function simLimits(e){
  if(e.unit==='rel')return [0,15,1];
  if(['cero-fin1','cero-24','cero-flu'].includes(e.id))return [0,5,1];
  if(['cero-fin2','ben-via-2'].includes(e.id))return [0,15,1];
  if(e.id.startsWith('cero-'))return [0,25,1];
  return e.unit==='pp'?[0,50,1]:e.unit==='pt'?[0,2,.1]:e.unit==='/10'?[0,3,.1]:[0,e.unit==='mm·h'?16:30,1];
}
function renderSimulation(){
  const e=point(),s=series(),isRep=state.type==='rep';
  const [min,max,step]=simLimits(e);
  const arms=isRep?(e.kind==='adjusted'?'<span class="small" title="Se mantiene el error estándar del diseño publicado">Diseño original</span>':
    '<label class="small">Por grupo <select id="arm" aria-label="Personas por grupo virtual">'+[25,50,100,200,400].map(v=>opt(v,v,v===state.size)).join('')+'</select></label>'):'<span class="small">Datos del ensayo</span>';
  $('#panelBody').innerHTML=controls()+
    '<div class="simsetup"><select id="model" aria-label="Tipo de simulación">'+opt('rep','Ensayos virtuales',isRep)+opt('effect','Efecto medio',!isRep)+'</select>'+arms+'</div>'+
    '<div id="range" class="rangebox"></div><div class="plot" id="hist"></div>'+
    '<div class="chartcaption"><span>Diferencia entre grupos en '+units(e)+'</span><button class="textbtn" data-act="simhelp" aria-label="Ayuda sobre el gráfico">'+ic('info',16)+'</button></div>'+
    '<div class="control"><div class="spread"><label for="cut">Ventaja que quieres superar</label><output id="cutLabel" for="cut"></output></div><input id="cut" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+state.threshold+'">'+
    '<div id="prob" class="prob"></div><p class="small">Umbral exploratorio. No es una probabilidad de alivio individual.</p></div>'+
    '<div class="settings">'+btn('run','Volver a simular','btn solid','run')+btn('exportRun','Guardar cálculo','textbtn','download')+'</div>'+
    '<div class="calcfoot"><span id="seed"></span>'+btn('reset','Restablecer','textbtn')+'</div>';
  runSimulation();
}
function runSimulation(){
  const e=point();
  const predictive=state.type==='rep';
  currentRun=Motor.simulate(e,{seed:state.seed,size:state.size,predictive});
  const r=currentRun.result;
  $('#range').innerHTML='<p>'+(predictive?'Intervalo central del 95 % en ensayos simulados':'Intervalo creíble del 95 % para el efecto medio')+'</p>'+
    '<div class="spread"><strong>'+span(r.interval,e)+' <span class="unit">'+unit(e)+'</span></strong><span class="small">Mediana '+sign(r.median,decimals(e))+'</span></div>';
  $('#seed').textContent=words(r.runs)+(predictive?' réplicas':' muestras')+' · Semilla '+state.seed;
  updateThreshold(true);
}
function updateThreshold(animate=false){
  if (!currentRun||!$('#cut'))return;
  const e=point(), r=currentRun.result, cutoff=state.threshold;
  const count=Motor.countAbove(currentRun.sorted,cutoff);
  const t=num(cutoff,Number.isInteger(cutoff)?0:1)+' '+unit(e);
  $('#cutLabel').textContent=t;
  $('#cut').setAttribute('aria-valuetext',t);
  $('#prob').innerHTML='<strong>'+pct(count/r.runs)+'</strong> '+(r.predictive?'de los ensayos virtuales superaron':'de las estimaciones del efecto medio superaron')+' el umbral de '+t+'.';
  if(e.kind==='rate'&&r.predictive&&cutoff===0){
    const ties=Motor.countAbove(currentRun.sorted,-50/r.size)-count;
    if(ties)$('#prob').insertAdjacentHTML('beforeend',' En el '+pct(ties/r.runs)+' hubo empate.');
  }
  drawHistogram(animate);
}
function chartSize(id){
  const w=Math.max(248,Math.round($(id)?.clientWidth||420));
  return {w,h:w<340?138:155,xl:w<340?27:33,xr:w-10};
}
function chartSvg(w,h,description,marks) {
  return '<svg role="img" aria-label="'+E(description)+'" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'">'+marks+'</svg>';
}
const svgText=(x,y,t,cls='',anchor='middle')=>'<text x="'+x+'" y="'+y+'" class="'+cls+'" text-anchor="'+anchor+'">'+E(t)+'</text>';
const svgLine=(x,y,xx,yy,attrs)=>'<line x1="'+x+'" y1="'+y+'" x2="'+xx+'" y2="'+yy+'" '+attrs+'/>';
function niceStep(x) {
  const scale=10**Math.floor(Math.log10(Math.max(.0000001,x))),m=x/scale;
  return (m<=1?1:m<=2?2:m<=2.5?2.5:m<=5?5:10)*scale;
}
function drawHistogram(animate=false){
  if(!$('#hist')||!currentRun)return;
  const {w,h:height,xl,xr}=chartSize('#hist'),h=height+20;
  const top=45, bot=h-23, {result:r,sorted:a}=currentRun, e=point(),threshold=state.threshold;
  const [_,maxCut]=simLimits(e);
  const dis=e.kind==='rate'&&r.predictive?100/r.size:0;
  let lo=Math.min(0,Motor.quantile(a,.001)),hi=Math.max(maxCut,Motor.quantile(a,.999));
  const rough=niceStep((hi-lo)/(w<350?4.7:6.5));
  lo=Number((Math.floor(lo/rough)*rough).toPrecision(8));
  hi=Number((Math.ceil(hi/rough)*rough).toPrecision(8));
  const x=v=>xl+(v-lo)/(hi-lo)*(xr-xl);
  const rawCount=Math.max(24,Math.round((xr-xl)/6.5));
  const binWidth=dis?Math.ceil(((hi-lo)/rawCount)/dis)*dis:(hi-lo)/rawCount;
  const start=dis?lo-dis*.5:lo;
  const n=Math.ceil((hi-start)/binWidth-1e-8);
  const counts=new Uint32Array(n), over=new Uint32Array(n);
  for(let i=0;i<a.length;i++){
    const v=a[i],j=maxmin(Math.floor((v-start)/binWidth),0,n-1);
    counts[j]++; if(v>threshold) over[j]++;
  }
  const peak=Math.max(...counts)/r.runs*100;
  const maxY=Math.max(2,Math.ceil(peak/2)*2),y=k=>bot-(bot-top)*(k/r.runs*100)/maxY;
  let out='',bars='';
  for(const t of [0,maxY/2,maxY]){
    const cy=bot-(bot-top)*t/maxY;
    out+=svgLine(xl,cy,xr,cy,'class="guide"')+svgText(xl-6,cy+4,t+'%','','end');
  }
  for (let i=0;i<n;i++) {
    if(!counts[i])continue;
    const x0=Math.max(xl,x(start+i*binWidth))+.5,x1=Math.min(xr,x(start+(i+1)*binWidth))-.5;
    const width=Math.max(.65,x1-x0),cy=y(counts[i]);
    const height=bot-cy;
    const title=words(counts[i])+' réplicas en este tramo';
    bars+='<rect x="'+x0+'" y="'+cy+'" width="'+width+'" height="'+Math.max(.5,height)+'" rx="1.25" fill="'+(counts[i]===over[i]?'#0c8578':'#8b83d5')+'"><title>'+title+'</title></rect>';
    if(over[i]>0&&counts[i]!==over[i])bars+='<rect x="'+x0+'" y="'+y(over[i])+'" width="'+width+'" height="'+(bot-y(over[i]))+'" rx="1.25" fill="#0c8578"/>';
  }
  out+='<g class="'+(animate?'barset':'')+'">'+bars+'</g>'+svgLine(xl,bot,xr,bot,'class="base"');
  if (lo<0&&threshold!==0) out+=svgLine(x(0),top-4,x(0),bot,'stroke="#686681" stroke-width="1.3" stroke-dasharray="2 3"');
  const tickDecimals=Number.isInteger(rough)?0:rough<.1?2:1;
  for(let j=0;j<=Math.round((hi-lo)/rough);j++) {
    let v=lo+j*rough;if(Math.abs(v)<1e-7)v=0;
    out+=svgText(x(v),bot+17,num(v,tickDecimals),v===0?'bold':'',v===hi?'end':v===lo?'start':'middle');
  }
  const cutx=x(threshold);
  out+=svgLine(cutx,39,cutx,bot,'stroke="#065c57" stroke-dasharray="4 3" stroke-width="1.7"');
  out+=svgText(maxmin(cutx,xl+31,xr-32),34,'Umbral '+num(threshold,Number.isInteger(threshold)?0:1),'green');
  const [left,right]=r.interval.map(x),center=x(r.median);
  out+=svgText(xl-4,15,'95%','intervalLabel','end')+svgLine(xl,11,xr,11,'class="guide"');
  out+='<g class="intervalMark'+(animate?' expandInterval':'')+'" stroke="#5143bd" stroke-width="2.2" stroke-linecap="round">'+
    svgLine(left,11,right,11,'')+svgLine(left,6,left,16,'')+svgLine(right,6,right,16,'')+
    svgLine(center,4,center,18,'stroke="#332a83" stroke-width="3.7"')+'</g>';
  const desc='Distribución de '+words(r.runs)+(r.predictive?' ensayos simulados':' muestras del efecto medio')+'. El 95 % central va de '+span(r.interval,e)+' '+units(e)+'. '+$('#prob').textContent;
  $('#hist').innerHTML=chartSvg(w,h,desc,out);
}
function exportRun(){
  if(!currentRun)return;
  const r=currentRun.result,e=point(),row=selected();
  const data={...(row.sprayStudy?{tratamientoComun:Espray.arms[row.sprayStudy].background,correlacionSupuesta:e.invert?null:state.rho}:{}),
    tipoModelo:r.predictive?'Ensayos virtuales':'Efecto medio',comparacion:[row.a,row.b],poblacion:row.population,
    desenlace:series().label,observacion:e,resultado:r,umbralElegido:state.threshold,
    alcance:row.scope||row.form,limites:row.caveat,interpretacion:row.evidence,
    fraccionMayorQueUmbral:Motor.countAbove(currentRun.sorted,state.threshold)/r.runs,
    fuentes:row.refs.map(k=>sources[k][2]),aviso:'Resultados de grupos. No indican la probabilidad individual de curación ni son una pauta.'};
  download(JSON.stringify(data,null,2),'simulacion-'+r.id+'-'+r.seed+'.json','application/json');
}
function simHelp(){
 const r=currentRun.result;
 openDialog('Cómo interpretar la simulación','<div class="dataText"><p><b>Ensayos virtuales.</b> El modelo calcula qué diferencias podrían verse si se repitiera el estudio en grupos similares. '+
 (point().kind==='adjusted'?'Aquí solo se dispone de un contraste ajustado. Se conserva la precisión del estudio original.':'Se puede variar el número de participantes por grupo. Aumentarlo reduce el azar de cada ensayo nuevo, pero no corrige las limitaciones de los datos de partida.')+
 '</p><p><b>Efecto medio.</b> Estima qué valores son compatibles con los datos del estudio y el modelo. El intervalo central deja fuera el 2,5 % de cada extremo. El efecto se expresa en '+units(point())+'.</p>'+
 '<h3>Qué significan las barras</h3><p>La línea violeta representa el intervalo central del 95 %. Los extremos marcan sus límites y la raya más gruesa señala la mediana. Se lee sobre el mismo eje que el histograma.</p><p>El eje horizontal muestra la ventaja de la primera opción. La altura recoge el porcentaje de simulaciones en cada tramo. Los extremos de la gráfica incluyen las colas. El verde marca la parte que supera estrictamente el umbral elegido. El porcentaje usa todas las muestras sin redondear.</p>'+
 '<p><b>El umbral es ilustrativo.</b> Ni ese valor ni el porcentaje de réplicas representan un criterio médico individual. La simulación no incluye efectos adversos ni diferencias entre centros o poblaciones.</p>'+
 '<p>La semilla de la vista actual es '+r.seed+'. Restablecer vuelve a la configuración de referencia.</p></div>');
}
function timeline(){
  const row=selected();
  if (row.measured)return {...row.measured,x:[15,30,60,120,360],unit:'/10',label:'Dolor al tragar',measured:true};
  const s=series(),p=s.points.filter(k=>!k.time.startsWith('Media')),e=p[0],x=row.id==='flu'?[.5,1,3].slice(0,p.length):p.map((_,i)=>i+1);
  const times=p.map(k=>k.time);
  if(e.kind==='adjusted')return {axis:s.axis,unit:unit(e),x,times,a:p.map(k=>k.d),ci:p.map(k=>k.ci),single:true,measured:false};
  const value=arm=>e.kind==='rate'?100*arm.events/arm.n:arm.mean;
  return {axis:s.axis,x,times,a:p.map(k=>value(k.a)),b:p.map(k=>value(k.b)),unit:e.kind==='rate'?'%':unit(e),measured:false};
}
function renderEvolution(){
  const row=selected(),t=timeline();
  state.evo=maxmin(state.evo,0,t.times.length-1);
  $('#panelBody').innerHTML=controls({time:false})+
    '<div class="legend">'+(t.single?'<span class="key">Diferencia frente a placebo</span><span>IC publicado del 95 %</span>':
      '<span class="key">'+row.a+'</span><span class="key teal">'+lower(row.b)+'</span>')+'</div>'+
    '<div class="chartlabel small">'+t.axis+'</div><div class="plot" id="timeplot"></div>'+
    '<div class="timeplay">'+btn('play','Reproducir','btn light tiny','play')+'<input id="timeline" type="range" aria-label="Seleccionar momento del ensayo" min="0" max="'+(t.times.length-1)+'" step="1" value="'+state.evo+'"><output id="instant" for="timeline"></output></div>'+
    '<div id="evolutionValues"></div><p class="twoline">'+(t.measured?'Solo observaciones. La incertidumbre publicada es ambigua y no se simuló. ':t.single?'Las barras verticales indican los intervalos publicados. ':'')+
    (['amc','amccero','clorhexidina-lidocaina'].includes(row.id)?'El espacio entre visitas no representa horas exactas. ':'')+'Los puntos proceden del ensayo. Los segmentos orientan la lectura entre mediciones.</p>';
  drawEvolution(true);
}
function drawEvolution(animate=false){
  if(!$('#timeplot'))return;
  const t=timeline(),k=state.evo,row=selected(),i=series()?.points.findIndex(e=>e.time===t.times[k]);
  if(i>=0)panel.querySelector('.summary').innerHTML=summaryText(row,series().points[i]);
  const {w,h:baseH}=chartSize('#timeplot'),h=baseH+42,xl=29,xr=w-18,top=14,bot=h-34;
  const start=t.x[0],end=t.x.at(-1),x=v=>xl+(v-start)/(end-start)*(xr-xl);
  const high=Math.max(...t.a,...(t.b||[]),...(t.ci||[]).map(ab=>ab[1]));
  const step=niceStep(high/4),ymax=Math.ceil(high/step)*step,y=v=>bot-v/ymax*(bot-top);
  let html='';
  for(let j=0;j<=Math.round(ymax/step);j++) {
    const v=step*j;
    html+=svgLine(xl,y(v),xr,y(v),'class="guide"')+svgText(xl-6,y(v)+4,num(v,v%1?1:0),'','end');
  }
  html+=svgLine(x(t.x[k]),top,x(t.x[k]),bot,'stroke="#787494" stroke-dasharray="4 4" stroke-width="1.3"');
  t.times.forEach((time,i)=>{
    const label=row.id==='amc'?['2 h','Fin 1','24 h','Fin 2','Fin 3'][i]:row.id==='amccero'?['Fin 1','24 h','Fin 2','Fin 3'][i]:t.measured?['15′','30′','1 h','2 h','6 h'][i]:time;
    const omit=t.measured&&i===1;
    if(!omit)html+=svgText(x(t.x[i]),bot+21,label,i===k?'bold':'',i===t.x.length-1?'end':i===0?'start':'middle');
  });
  if(t.ci)t.ci.forEach(([low,hi],i)=>{
    const at=x(t.x[i]),attr='stroke="#9690d9" stroke-width="2.25"';
    html+=svgLine(at,y(low),at,y(hi),attr)+svgLine(at-4,y(low),at+4,y(low),attr)+svgLine(at-4,y(hi),at+4,y(hi),attr);
  });
  [t.a,t.b].forEach((data,j)=>{
    if(!data)return;
    const col=j?'#04786e':'#5648bb';
    const line=data.map((v,i)=>(i?'L':'M')+x(t.x[i])+','+y(v)).join(' ');
    html+='<path d="'+line+'" pathLength="1" fill="none" stroke="'+col+'" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round" class="'+(animate?'curve':'')+'"/>';
    data.forEach((v,i)=>{
      const r=i===k?5.7:3.9,xx=x(t.x[i]),yy=y(v);
      if(i===k)html+='<circle cx="'+xx+'" cy="'+yy+'" r="10" fill="'+col+'" opacity=".14"/>';
      html+=j?'<rect x="'+(xx-r)+'" y="'+(yy-r)+'" width="'+2*r+'" height="'+2*r+'" rx="1.5" stroke="white" fill="'+col+'" stroke-width="1.6"/>':
      '<circle cx="'+xx+'" cy="'+yy+'" r="'+r+'" fill="'+col+'" stroke="white" stroke-width="1.6"/>';
    });
  });
  $('#timeplot').innerHTML=chartSvg(w,h,t.axis+'. '+t.times.map((time,i)=>time+' '+num(t.a[i],2)+(t.b?' frente a '+num(t.b[i],2):'')).join('. '),html);
  $('#timeline').value=k;$('#timeline').setAttribute('aria-valuetext',t.times[k]);$('#instant').textContent=t.times[k];
  const d=t.measured||t.unit==='/10'?2:1;
  $('#evolutionValues').innerHTML='<table class="datarows"><caption class="sr">Medición del ensayo en '+t.times[k]+'</caption><tbody>'+
    '<tr><th scope="row">'+(t.single?'Diferencia ajustada':row.a)+'</th><td>'+num(t.a[k],d)+' '+t.unit+'</td></tr>'+
    (t.b?'<tr><th scope="row">'+row.b+'</th><td>'+num(t.b[k],d)+' '+t.unit+'</td></tr>':'<tr><th scope="row">IC publicado del 95 %</th><td>'+t.ci[k].map(v=>num(v,2)).join(' a ')+'</td></tr>')+
    (t.p?'<tr><th scope="row">Comparación entre grupos</th><td>p = '+num(t.p[k],2)+'</td></tr>':'')+'</tbody></table>'+
    (t.measured?'':'<button class="textbtn testtime" data-simtime="'+i+'">'+ic('wave')+'Simular este momento</button>');
}
function togglePlay(){
  const b=$('[data-act=play]');
  if(playTimer){stopPlay();b.innerHTML=ic('play')+'Reproducir';return;}
  if(state.evo===timeline().times.length-1)state.evo=0;
  drawEvolution();
  b.innerHTML=ic('pause')+'Pausar';
  playTimer=setInterval(()=>{
    state.evo++;drawEvolution();
    if(state.evo===timeline().times.length-1)togglePlay();
  },1150);
}

const scenarios=payload('cross'), referenceVisits=payload('visits');
const rescueGrid=Cruces.enumerate(base,'rescue');
const clockConfig={row:0,prior:.5,target:50,seed:Motor.BASE_SEED};
const tracks=[
  {id:'resol',s:0,label:'Resolución clínica · Bencidamina + cetilpiridinio',short:'Pastilla combinada'},
  {id:'flu',s:0,label:'Alivio importante · Flurbiprofeno',short:'Flurbiprofeno'},
  {id:'flu',s:1,label:'Primer alivio · Flurbiprofeno',short:'Flurbiprofeno'}
];
let visits;
function renderVisits(){
  const c=clockConfig;
  $('#visitas').innerHTML='<h2>¿En qué control se alcanzó la meta?</h2>'+
    '<p class="opening">Simula la primera visita en que una proporción del grupo ya había alcanzado el resultado. Cada ensayo virtual incluye 100 adultos con la pastilla y 100 con placebo.</p>'+
    '<div class="visitcontrols"><label>Resultado del ensayo<select id="visitStudy">'+tracks.map((t,i)=>opt(i,t.label,c.row===i)).join('')+'</select></label>'+
    '<label>Meta por grupo<select id="visitTarget">'+[25,50,75,90].map(t=>opt(t,t+' de 100',t===c.target)).join('')+'</select></label>'+
    '<label>Distribución inicial<select id="visitPrior">'+opt(.5,'Jeffreys',c.prior===.5)+opt(1,'Uniforme',c.prior===1)+'</select></label></div>'+
    '<div class="visitbody" id="visitBody" aria-live="polite"></div>'+
    '<div class="rowactions"><div class="timeactions">'+btn('runVisits','Repetir simulación','btn solid','run')+btn('exportVisits','Guardar cálculo','textbtn','download')+'</div><span class="small" id="visitSeed"></span></div>'+
    '<details><summary>Cómo se simuló la primera visita</summary><p>En cada grupo se estima la proporción que alcanza la respuesta entre quienes todavía no la habían registrado en el control anterior. Solo entran mediciones acumuladas de las mismas personas. El modelo no asigna horas o días exactos entre controles.</p>'+
    '<p>Se usa una beta-binomial en cada tramo con una distribución inicial de Jeffreys, que agrega medio caso a cada categoría. La opción uniforme agrega uno. Al cambiarla puedes ver cuánto influye este supuesto, especialmente si el grupo de placebo es pequeño. Se modeliza el registro de la respuesta en cada plazo, incluidas las limitaciones del seguimiento.</p></details>';
  updateVisits();
}
function updateVisits(){
  const c=clockConfig,t=tracks[c.row],row=base.find(r=>r.id===t.id),s=row.series[t.s];
  if(c.seed===Motor.BASE_SEED)visits=referenceVisits.find(v=>v.prior===c.prior&&v.ids[0]===s.points[0].id);
  else visits=Motor.milestones(s.points,{seed:c.seed,prior:c.prior});
  const v=visits.results.find(f=>f.target===c.target),p=n=>n===0?'0,0 %':n===visits.runs?'100,0 %':pct(n/visits.runs);
  const cells=[...visits.visits,'Sin alcanzar'].map((name,i)=>'<tr><th scope="row">'+name+'</th><td>'+p(v.a[i])+'</td><td>'+p(v.b[i])+'</td></tr>');
  const observed=arm=>s.points.find(pt=>pt[arm].events*100>=c.target*pt[arm].n)?.time;
  const control=arm=>observed(arm)?'en el control de '+observed(arm):'en ningún control';
  const advisory=t.id==='resol'?'El registro a los 7 días incluye a quienes ya se habían recuperado a los 4. No verifica que siguieran bien ni que nadie usase antibióticos.':
    'Este alivio puede ser parcial. Se consideran solo los cortes publicados. Con amigdalitis o sospecha de infección bacteriana, consulta antes de usar flurbiprofeno.';
  const bar=(label,n,kind='')=>'<div class="pair '+kind+'"><div class="spread"><span>'+label+'</span><b>'+p(n)+'</b></div><div class="track"><div style="width:'+n/visits.runs*100+'%"></div></div></div>';
  $('#visitBody').innerHTML='<div><h3>Primera medición con al menos el '+c.target+' %</h3>'+
    '<table class="datarows"><caption class="sr">Porcentaje de simulaciones por primera visita que cumple la meta</caption><thead><tr><th>Momento</th><td>'+t.short+'</td><td>Placebo</td></tr></thead><tbody>'+cells.join('')+'</tbody></table>'+
    '<p class="small">Cada columna reparte los 100.000 ensayos virtuales. En el ensayo real, '+(observed('a')?'el grupo de la pastilla alcanzó la meta '+control('a')+'.':'el grupo de la pastilla no alcanzó la meta.')+' '+(observed('b')?'Con placebo se alcanzó '+control('b')+'.':'Con placebo no se alcanzó durante el estudio.')+'</p>'+
    '</div><div><h3>¿Qué grupo llegó primero?</h3>'+
    bar('La pastilla antes o solo la pastilla',v.earlierA)+bar('El placebo antes o solo el placebo',v.earlierB,'other')+
    bar('Ambos en el mismo control',v.sameVisit,'neutral')+bar('Ninguno llegó a la meta',v.neither,'neutral')+
    '<p class="small">Son porcentajes de ensayos, no de pacientes. Que coincidan los controles no implica que coincidiera la hora de mejoría.</p></div>'+
    '<p class="notice">'+advisory+' '+src(row.refs[0])+'</p>';
  $('#visitSeed').textContent='100.000 réplicas · Semilla '+c.seed;
}
const links=keys=>'<div class="morelinks">'+keys.map(key=>src(key)).join('')+'</div>';
const jump=(id,text)=>'<button type="button" class="textbtn jump" data-jump="'+id+'">'+text+ic('chev',16)+'</button>';
const heading=(id,title,intro,extra='')=>'<div class="lead"><div><h1 id="'+id+'">'+title+'</h1><p>'+intro+'</p></div>'+extra+'</div>';
function pairs(e,group){
  const one=(a,name,variant='')=>{
    const v=a.events/a.n;
    return '<div class="pair '+variant+'"><div class="spread"><span>'+name+'</span><b>'+a.events+'/'+a.n+' · '+pct(v)+'</b></div><div class="track"><div style="width:'+100*v+'%"></div></div></div>';
  };
  return '<figure class="pairset"><figcaption>'+e.time+'</figcaption>'+one(e.a,group)+one(e.b,'Placebo','other')+'</figure>';
}
function rescueControls(){
  const {a,b,low,high,cases}=rescueGrid;
  const select=(key,arm,label,current)=>'<label>'+label+'<select id="'+key+'">'+
    Array.from({length:arm.max-arm.min+1},(_,i)=>opt(i+arm.min,(i+arm.min)+' de '+arm.used,i+arm.min===current)).join('')+'</select></label>';
  return '<details id="rescue"><summary>¿Y si se exige mejorar sin paracetamol de rescate?</summary>'+
    '<p>Se registró su uso durante el seguimiento en <b>17 de 118</b> con la pastilla y <b>12 de 57</b> con placebo. Se desconoce cuántas de esas mismas personas lograron la resolución a los 4 días.</p>'+
    '<p>Elige cuántas personas de las que usaron el rescate también cumplieron el criterio. De entrada se muestra el supuesto menos favorable a la pastilla.</p>'+
    '<div class="visitcontrols">'+select('rescueA',a,'Con la pastilla',low.x)+select('rescueB',b,'Con placebo',low.y)+'</div>'+
    '<div class="spread rescueEnds">'+btn('rescueLow','Menor diferencia','textbtn')+btn('rescueHigh','Mayor diferencia','textbtn')+'</div>'+
    '<div id="rescueResult" aria-live="polite"></div>'+
    '<p>En los '+cases.length+' cruces posibles, la diferencia en la muestra original va de <b>'+sign(low.delta)+' a '+sign(high.delta)+' pp</b>. Estos límites aritméticos no incluyen la incertidumbre del muestreo. Se mantienen los denominadores originales.</p>'+
    '<p>La simulación estima la respuesta conjunta registrada. No puede aislar el efecto de la pastilla ni probar que nadie usara antibióticos. El paracetamol es un analgésico.</p>'+
    btn('rescueCSV','Guardar los '+cases.length+' escenarios','textbtn','download')+links(['srm','euro'])+'</details>';
}
function updateRescue(){
  const x=+$('#rescueA').value,y=+$('#rescueB').value;
  const {endpoint:e,delta}=rescueGrid.cases.find(z=>z.x===x&&z.y===y);
  const t=Motor.simulate(e).result,r=Motor.simulate(e,{predictive:true}).result;
  $('#rescueResult').innerHTML=pairs({...e,time:'Resolución a los 4 días sin rescate registrado · Supuesto'},'Pastilla')+
    '<p>Diferencia supuesta de <b>'+sign(delta)+' pp</b>. El intervalo creíble del 95 % para el efecto medio va de '+span(t.interval,e)+' pp.</p>'+
    '<p>En '+words(r.runs)+' ensayos simulados de '+r.size+' adultos por grupo, el intervalo central del 95 % va de <b>'+span(r.interval,e)+' pp</b>. '+
    (r.interval[0]<=0?'Incluye resultados sin ventaja para la pastilla.':'Depende del supuesto elegido.')+'</p>';
}
const chxGrid=Cruces.reconstruct(base);
function chxScenarios(){
  const {a,b,categories,low,high}=chxGrid;
  const choose=(key,arm,label,current)=>'<label>'+label+'<select id="'+key+'">'+
    Array.from({length:arm.missing+1},(_,i)=>opt(i,i+' de '+arm.missing,i===current)).join('')+'</select></label>';
  return '<article id="alivioClor" class="viewbox story cross" tabindex="-1">'+
    '<h2>¿Cuántas personas notaron alivio completo con clorhexidina y lidocaína?</h2>'+
    '<p class="opening">A las dos horas, el ensayo publicó un <b>22,5 % con la pastilla combinada y un 7,9 % con el placebo</b>. Era una valoración puntual del alivio. En cambio, la diferencia en la intensidad media del dolor durante las dos horas fue incierta.</p>'+
    '<div class="crosslayout"><div><h3>Alivio comunicado a las dos horas</h3>'+
    '<table class="datarows"><caption class="sr">Categorías de alivio a las dos horas de la figura 5</caption><thead><tr><th scope="col">Alivio</th><th scope="col">Pastilla</th><th scope="col">Placebo</th></tr></thead><tbody>'+
    categories.map((v,i)=>'<tr><th scope="row">'+v+'</th><td>'+num(a.display[i])+' %</td><td>'+num(b.display[i])+' %</td></tr>').join('')+'</tbody></table>'+
    '<p>La figura no especifica el denominador de cada grupo. Sus cuatro porcentajes no encajan con los 106 y 103 adultos del análisis completo.</p>'+
    '<p>Si se redondearon proporciones simples a una décima y cada persona figura en una sola categoría, la única reconstrucción compatible da <b>23 de 102</b> con la pastilla y <b>8 de 101</b> con placebo. Son recuentos inferidos.</p></div>'+
    '<div class="crossdetail"><h3>Simulación de las seis respuestas restantes</h3>'+
    '<p>Si esa reconstrucción es correcta, quedarían 4 personas en el grupo de la pastilla y 2 en el de placebo. Elige cuántas habrían declarado alivio completo. Al inicio se muestra el supuesto menos favorable a la pastilla.</p>'+
    '<div class="visitcontrols">'+choose('chxA',a,'Con la pastilla',low.x)+choose('chxB',b,'Con placebo',low.y)+'</div>'+
    '<div class="spread rescueEnds">'+btn('chxLow','Menor diferencia','textbtn')+btn('chxHigh','Mayor diferencia','textbtn')+'</div>'+
    '<div id="chxEstimate" aria-live="polite"></div></div></div>'+
    '<p>Los 15 supuestos dan diferencias de <b>'+sign(low.delta)+' a '+sign(high.delta)+' pp</b> en la muestra original. Ese rango solo describe las seis respuestas hipotéticas. La incertidumbre del muestreo se muestra en los intervalos simulados.</p>'+
    '<p>Se desconoce si los autores usaron exactamente esos denominadores o un ajuste. No se asigna mayor probabilidad a ningún supuesto. El alivio completo en una visita no acredita recuperación mantenida ni eliminación de la infección.</p>'+
    '<div class="spread rowactions">'+jump('clorhexidina-lidocaina','Volver al ensayo de la pastilla')+btn('exportChx','Guardar los 15 supuestos','btn light','download')+'</div>'+
    links(['clorEnsayo','clorRegistro','ft90241'])+'</article>';
}
function showChx(){
  const x=+$('#chxA').value,y=+$('#chxB').value;
  const {endpoint:e,delta}=chxGrid.cases.find(z=>z.x===x&&z.y===y);
  const t=Motor.simulate(e).result,r=Motor.simulate(e,{predictive:true}).result;
  $('#chxEstimate').innerHTML=pairs({...e,time:'Alivio completo a las 2 h · Hipótesis'},'Pastilla')+
    '<p>Diferencia supuesta de <b>'+sign(delta)+' pp</b>. Intervalo del 95 % del efecto medio de '+span(t.interval,e)+' pp.</p>'+
    '<p>En '+words(r.runs)+' ensayos virtuales con '+r.size+' adultos por grupo, el intervalo del 95 % va de <b>'+span(r.interval,e)+' pp</b>.</p>';
}

const salivaData=payload('saliva');
const salivaChoice={visit:2,cut:50,model:'t',seed:Motor.BASE_SEED};
function salivaSection(){
  const c=salivaChoice;
  const picker=(id,label,options,selected)=>'<label>'+label+'<select id="'+id+'">'+options.map(([v,t])=>opt(v,t,v===selected)).join('')+'</select></label>';
  return '<article id="antisepticos" class="viewbox story saliva" tabindex="-1">'+
    '<h2>Antisépticos y ARN en saliva</h2>'+
    '<p class="opening"><b>Estos datos proceden de adultos hospitalizados por COVID-19 en España.</b> Un descenso de ARN en la saliva no demuestra que haya desaparecido el virus de las amígdalas, que se acorte la enfermedad ni que haya cesado el contagio.</p>'+
    '<div class="salivaControls">'+
    picker('salivaCut','Descenso del ARN',[[50,'Al menos un 50 %'],[90,'Al menos un 90 %']],c.cut)+
    picker('salivaVisit','Medición',[[0,'Primer control'],[1,'Segundo control'],[2,'Último control']],c.visit)+
    picker('salivaModel','Intervalo simulado',[['t','Efecto medio'],['r','Ensayos virtuales']],c.model)+'</div>'+
    '<div id="salivaResults" aria-live="polite"></div>'+
    '<p class="small">El punto muestra la diferencia observada en puntos porcentuales (pp). La línea abarca el 95 % central de los resultados simulados. A la derecha del cero, una proporción mayor alcanzó el descenso en el grupo del enjuague. A la izquierda, en el del agua.</p>'+
    '<p><b>Los 18 intervalos de referencia para el efecto medio incluyen el cero.</b> Las muestras son pequeñas y los resultados también varían con el agua. No hay una ventaja clara frente al control.</p>'+
    '<p class="notice">Se estudiaron enjuagues. Estos resultados no se pueden trasladar a las pastillas ni justifican usar preparados cutáneos en la boca. No mezcles antisépticos.</p>'+
    '<div class="spread rowactions">'+btn('salivaRun','Volver a simular','btn solid','run')+btn('exportSaliva','Guardar 18 cálculos de referencia','textbtn','download')+'</div>'+
    '<details><summary>Cómo se hizo el recuento y por qué no se indican minutos</summary>'+
    '<p>Se aleatorizaron 84 personas. El anexo contiene 58 con cuatro mediciones válidas. De ellas se analizaron las 44 de los tres enjuagues seleccionados y el agua. Se dejó fuera el brazo de peróxido de hidrógeno, ajeno a esta selección. Excluir datos incompletos puede sesgar la comparación.</p>'+
    '<p>Para cada persona se contó si el valor de cada control era como máximo la mitad o la décima parte del inicial. Se usaron las cifras en notación científica de la tabla suplementaria 1 como cantidades, pese a la etiqueta «Log». El cálculo es exploratorio. Se repiten los mismos participantes en los distintos controles y umbrales, con un único grupo de agua. No se suman los resultados.</p>'+
    '<p>El artículo indica controles a los 30, 60 y 120 minutos y la tabla suplementaria a los 15, 30 y 60. Se conserva solo su orden. En el último control contamos 6 de 9 con povidona y 5 de 11 con cetilpiridinio para un descenso de al menos el 50 %. El texto del artículo señala un 65 % y un 59 %, respectivamente. El panel usa los recuentos del anexo.</p>'+
    '<p>Se comparan proporciones con el mismo modelo binomial de la tabla principal. Cada punto se simula por separado. La descarga conserva los dos modelos con la semilla inicial. <a href="#metodo">Método y límites</a></p></details>'+
    links(['saliva','salivaTabla'])+'<p><a href="#comparar/antisepticos">Volver a los antisépticos de la tabla</a></p></article>';
}
function showSaliva(){
  const {visit,cut,model,seed}=salivaChoice;
  const list=salivaData.estimates.filter(s=>s.cut===cut&&s.visit===visit);
  const control=list[0].endpoint.b;
  const position=n=>Math.min(100,Math.max(0,50+n/2));
  const body=list.map(data=>{
    const e=data.endpoint;
    const r=seed===Motor.BASE_SEED?data[model]:Motor.simulate(e,{seed,predictive:model==='r'}).result;
    const [l,h]=r.interval;
    return '<tr><th scope="row">'+data.name+'<small>'+e.a.events+' de '+e.a.n+' · '+pct(e.a.events/e.a.n)+'</small></th>'+
      '<td class="intervalCell"><div class="intervalTrack" aria-hidden="true"><i style="left:'+position(l)+'%;width:'+(position(h)-position(l))+'%"></i><b style="left:'+position(r.observed)+'%"></b></div></td>'+
      '<td><b>'+sign(r.observed)+' pp</b><small>'+span(r.interval,e)+'</small></td></tr>';
  }).join('');
  $('#salivaResults').innerHTML='<p><b>Con agua destilada, '+control.events+' de '+control.n+' personas ('+pct(control.events/control.n)+')</b> alcanzaron el descenso del '+cut+' % o más. Los tres enjuagues se comparan con ese mismo grupo.</p>'+
    '<table class="salivaTable"><caption class="sr">Descenso de al menos el '+cut+' % respecto al valor inicial. '+list[0].endpoint.time+'. Diferencia frente al agua con intervalo del 95 %.</caption>'+
    '<thead><tr><th scope="col">Enjuague</th><th scope="col" class="intervalCell"><span class="intervalScale"><span>−100 pp</span><span>0</span><span>+100 pp</span></span></th><th scope="col">Diferencia<small>Intervalo del 95 %</small></th></tr></thead><tbody>'+body+'</tbody></table>'+
    '<p class="small">'+(model==='r'?'100.000 ensayos virtuales con 100 adultos por grupo':'100.000 simulaciones del efecto medio')+' · Semilla '+seed+'</p>';
}

const sprayView=crearVistaEspray({$,payload,num,sign,btn,links,opt,ext,sprayRoute});
function renderInfection(study='viral'){
  const points=base.find(r=>r.id==='resol').series[0].points;
  $('#infeccion').innerHTML=heading('headingInfection','¿Cuánto tarda en desaparecer?','El alivio puede empezar en minutos. Para acreditar que la infección ha desaparecido hacen falta otras mediciones.','<div class="timeactions">'+btn('toVisits','Simular plazos','btn solid','wave')+btn('sensitivity','Análisis sin antibióticos','btn light')+'</div>')+
    '<div class="clinical viewbox"><article class="story"><h2>¿Eliminan la bacteria o el virus?</h2>'+
    '<p class="opening"><b>No se puede estimar con estos ensayos.</b> Ninguna opción revisada ha demostrado eliminar antes la causa de las anginas en adultos. Desconocer el efecto no equivale a que sea del 0 %.</p>'+
    '<h3>Si la causa es bacteriana</h3><p>Con estreptococo A o C, 28 de 34 adultos con flurbiprofeno y 5 de 8 con placebo notaron alivio importante en 3 horas. Las medianas de 41 y 52 minutos no mostraron una diferencia concluyente. Recibieron antibióticos al confirmarse el estreptococo. No se midió la eliminación de la bacteria.</p>'+
    '<p><b>Si se confirma faringitis por estreptococo A, se necesita un antibiótico prescrito.</b> Puede aliviarse el dolor antes de que haya pasado el riesgo de complicaciones. No se debe retrasar el tratamiento indicado.</p>'+
    '<p>En el ensayo de clorhexidina y bencidamina con 147 personas, ambos grupos recibieron penicilina V. <a href="#infeccion/bencidamina-clorhexidina/estreptococo">Ver la evolución del malestar general</a>.</p>'+
    jump('bac-flu','Ver el subgrupo bacteriano')+links(['cdc','flu','idsa','clorEstrep'])+
    '<h3>Si la causa es vírica</h3><p>Los antibióticos no tratan los virus. Una pastilla de ambroxol estudiada en faringitis sin signos bacterianos no demostró ventaja sobre placebo en 3 horas. En resfriados, varios analgésicos no demostraron acelerar la eliminación del virus. En gripe tampoco se demostró que añadir paracetamol a un antiviral la acelerase. Ninguno de estos ensayos estudió específicamente anginas víricas confirmadas.</p>'+
    '<p>La ficha de la AEMPS describe actividad antiviral del cetilpiridinio en el laboratorio. <b>Se desconoce su relevancia clínica.</b> No permite predecir que se acorte la enfermedad ni que haya dejado de ser contagiosa.</p>'+
    '<p>En la faringitis de probable origen vírico, el espray de clorhexidina y bencidamina se probó junto con paracetamol. <a href="#infeccion/bencidamina-clorhexidina">Ver el dolor a los 3 y 7 días</a>. <a href="#infeccion/antisepticos">Examinar los datos de ARN en saliva</a>.</p>'+
    jump('clorhexidina-bencidamina','Simular el alivio con el espray')+links(['clorViral','amb','antiseptic','gra','spe','jef'])+
    '<p class="notice">Sin síntomas víricos claros, la exploración por sí sola puede no distinguir ambas causas. Un profesional puede indicar una prueba de estreptococo. <a href="#seguridad">Cuándo consultar</a></p></article>'+
    '<article class="story"><h2>Resolución clínica a los 4 y 7 días</h2>'+
    '<p>En el ensayo de <b>bencidamina + cetilpiridinio</b> debían coincidir dolor cero, alivio completo y una puntuación de signos faríngeos de 0 o 1 sobre 10.</p>'+
    '<div class="pairlist">'+points.map(e=>pairs(e,'Pastilla combinada')).join('')+'</div>'+
    '<p>En la primera revisión ya cumplía el criterio más de la mitad del grupo con la pastilla, frente a menos de un tercio con placebo. <b>Se desconoce cuántas horas o días se ganaron.</b> Las visitas se cuentan desde el inicio del ensayo. Los síntomas podían llevar hasta seis días.</p>'+
    '<p>Quienes ya cumplían el criterio a los 4 días se contaron como resueltos a los 7 sin una nueva exploración. El ensayo no confirma una recuperación sostenida. Se permitió paracetamol de rescate y se excluyeron los antibióticos al inicio, sin verificar su ausencia durante todo el seguimiento.</p>'+
    '<p class="notice">Los días de control del ensayo no indican cuánto esperar. Con esta presentación, consulta si aparece fiebre, hay síntomas nuevos o no mejoras en 3 días.</p>'+
    jump('resol','Simular la diferencia en resolución')+links(['euro','boh','krka','proto','antiseptic'])+rescueControls()+'</article></div>'+
    sprayView.html(study)+chxScenarios()+salivaSection()+
    '<article id="visitas" class="visits viewbox story" tabindex="-1"></article>'+
    '<article class="speed viewbox story"><h2>Primer alivio, alivio importante y dolor cero</h2><p>El reloj, la definición y los participantes cambian entre estudios. Cada cifra solo puede interpretarse con su propia comparación.</p>'+
    '<dl class="milestones">'+
    '<div><dt>Desde 5 min</dt><dd><b>Amilmetacresol + alcohol 2,4-diclorobencílico.</b> Se observó una diferencia inicial de alivio frente a una pastilla sin fármaco. A las 24 horas solo 1 de 149 frente a 0 de 151 cumplía el criterio estricto de dolor cero y alivio completo. '+src('lozenge')+' · '+src('th')+'</dd></div>'+
    '<div><dt>11 y 43 min</dt><dd><b>Flurbiprofeno en pastilla.</b> El tiempo mediano hasta el primer alivio fue de 11 minutos frente a 19 con placebo. Para el alivio importante fue de 43 minutos con el fármaco. El placebo no alcanzó la mediana en 3 horas. En otro estudio, nadie declaró alivio completo a las 2 horas. '+src('flu')+' · '+src('full')+'</dd></div>'+
    '<div><dt>40 y 48 min</dt><dd><b>Paracetamol frente a ácido acetilsalicílico de liberación rápida.</b> Medianas hasta notar alivio importante de 40,4 y 48,0 minutos. La diferencia no fue concluyente. '+src('voel')+'</dd></div>'+
    '<div><dt>1 a 6 horas</dt><dd><b>Ibuprofeno frente a paracetamol.</b> La reducción media del dolor al tragar fue 12,4 mm mayor sobre una escala de 100 mm. A las 48 horas no se demostró una ventaja en la puntuación clínica. '+src('bou')+' '+jump('oral','Ver resultados por hora')+'</dd></div>'+
    '</dl><p class="small">La mediana es el tiempo en que la mitad de los participantes alcanza el resultado. Una diferencia inicial entre grupos no es una mediana.</p></article>'+
    '<article class="cross viewbox story" tabindex="-1" id="sinAntibioticos"><h2>Dolor cero sin antibiótico registrado</h2>'+
    '<p class="opening">En el ensayo de <b>amilmetacresol + alcohol 2,4-diclorobencílico</b>, 21 de 155 participantes registraron al menos una vez dolor cero y alivio completo, frente a 3 de 155 con placebo. Se permitió paracetamol de rescate.</p>'+
    '<p>En cada grupo había una persona con antibacteriano sistémico al inicio. Después empezaron a usarlo otras 5 y 7, respectivamente. Se desconoce cuántas de esas personas estaban entre las que se quedaron sin dolor. Hemos calculado los 28 cruces posibles.</p>'+
    '<div class="crosslayout"><div class="matrix"><h3>¿Cuántas personas cumplieron ambas condiciones?</h3><p class="small">Las filas y columnas cuentan a quienes registraron dolor cero con alivio completo <b>y también</b> usaron antibacterianos. Elige una casilla para explorar ese supuesto.</p><div id="matrix"></div></div>'+
    '<div id="crossdetail" class="crossdetail" aria-live="polite"></div></div>'+
    '<p><b>Qué se puede acotar.</b> Entre 15 y 21 de 155 con la pastilla, frente a entre 0 y 3 de 155 con placebo, registraron la respuesta sin uso registrado de antibacterianos sistémicos. La diferencia compatible con esos recuentos va de <b>+7,7 a +13,5 puntos porcentuales</b>. Son límites aritméticos, no un intervalo de confianza.</p>'+
    '<p>Se mantiene el total de personas asignadas a cada grupo. Una respuesta no registrada no se cuenta como éxito. El análisis no permite saber qué habría ocurrido si nadie hubiese tomado antibióticos, si el dolor volvió o si se eliminó el microorganismo. No se debe evitar un antibiótico indicado.</p>'+
    '<div class="spread rowactions">'+jump('amccero','Ver visitas del ensayo')+btn('exportCross','Guardar 28 escenarios','btn light','download')+'</div>'+links(['th','amc','adenda'])+'</article>';
  renderMatrix();renderVisits();showChx();showSaliva();sprayView.activate();
  $('#rescue').addEventListener('toggle',()=>{if($('#rescue')?.open)updateRescue();});
}
function renderMatrix(){
  const {a,b,cases}=Cruces.enumerate(base);
  const xa=Array.from({length:a.max+1},(_,i)=>i),yb=Array.from({length:b.max+1},(_,i)=>i);
  $('#matrix').innerHTML='<table class="heat"><caption>Diferencia supuesta sin antibacteriano, en pp</caption><thead><tr><th rowspan="2" scope="col">Pastilla</th><th colspan="4" scope="colgroup">Placebo</th></tr><tr>'+yb.map(y=>'<th scope="col">'+y+'</th>').join('')+'</tr></thead><tbody>'+
    xa.map(x=>'<tr><th scope="row">'+x+'</th>'+yb.map(y=>{
      const z=cases.find(t=>t.x===x&&t.y===y);
      return '<td><button type="button" data-x="'+x+'" data-y="'+y+'" class="cell" style="--pct:'+(10+6*(6-x+y))+'%" aria-label="Coinciden '+x+' con pastilla y '+y+' con placebo, diferencia '+sign(z.delta)+' puntos porcentuales">'+sign(z.delta)+'</button></td>';
    }).join('')+'</tr>').join('')+'</tbody></table>'+
    '<div class="spread">'+btn('crossLow','Menor diferencia','textbtn')+btn('crossHigh','Mayor diferencia','textbtn')+'</div>';
  renderChoice();
}
function renderChoice(){
  const {x,y}=state,z=scenarios.find(c=>c.x===x&&c.y===y),e=z.endpoint;
  $$('.cell').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.x===x&&+b.dataset.y===y)));
  $('#crossdetail').innerHTML='<h3>Escenario hipotético</h3><p class="small">Coincidencias supuestas entre quienes mejoraron y quienes usaron antibacterianos. Pastilla, '+x+' de 21. Placebo, '+y+' de 3.</p>'+
    '<h4>Dolor cero y alivio completo al menos una vez, sin antibacteriano registrado</h4>'+
    pairs({...e,time:'Hasta el final del tercer día'},'Pastilla combinada')+
    '<p class="answer">Diferencia supuesta <strong>'+sign(z.delta)+' pp</strong></p>'+
    '<p>Con este supuesto, el 95 % central de los 100.000 ensayos virtuales con 100 adultos por grupo da entre <b>'+span(z.r.interval,e)+' pp</b>.</p>'+
    '<p class="small">Intervalo del 95 % para el efecto medio bajo este supuesto, de '+span(z.t.interval,e)+' pp. No se ha asignado una probabilidad a cada casilla.</p>';
}


function renderSafety(){
  const productRows=drugs.map(d=>{
    const k=d.nregistro, [name,brand,safety]=labels[k];
    const pcs=d.presentaciones.map(p=>p.cn).join(' · ');
    return '<tr><th scope="row">'+name+'<span class="small">'+E(d.cpresc)+' · CN '+pcs+'</span></th><td>'+officialLink(k)+'</td><td>'+safety+'</td></tr>';
  }).join('');
  $('#seguridad').innerHTML=heading('headingSafe','Uso seguro en adultos','La elección depende de tus antecedentes y de los medicamentos que ya tomas. Las simulaciones no sustituyen una valoración médica.')+
    '<div class="urgent">'+ic('alert',25)+'<div><h2>Cuándo pedir ayuda</h2><p><b>Llama al 112</b> si te cuesta respirar, no puedes tragar saliva o babeas porque no consigues tragar. Acude a urgencias si no puedes abrir bien la boca, te cuesta hablar o empeoras rápidamente.</p>'+
    '<p>Consulta pronto si te cuesta beber, tienes fiebre alta, las defensas bajas o síntomas que persisten o empeoran. Respeta los plazos del prospecto aunque en un ensayo se hiciera una revisión más tarde.</p>'+links(['osa','nhs','tons','urg'])+'</div></div>'+
    '<div class="clinical viewbox"><article class="story"><h2>Qué puede aliviar el dolor</h2><p>Para el dolor o la fiebre, las guías contemplan paracetamol o, si es adecuado para la persona, ibuprofeno. Beber líquidos ayuda a evitar la deshidratación. Las pastillas medicinales pueden reducir algo el dolor.</p><p>Si se confirma una faringitis por estreptococo A, se necesita tratamiento antibiótico prescrito. El alivio no garantiza que la infección se haya resuelto.</p>'+links(['sacyl','nice','cdc'])+'</article>'+
    '<article class="story"><h2>Qué combinaciones evitar</h2><p><b>No mezcles ibuprofeno, flurbiprofeno, naproxeno o ácido acetilsalicílico para el dolor.</b> Son antiinflamatorios no esteroideos (AINE), incluso cuando el flurbiprofeno se usa en pastilla para chupar o en espray.</p>'+
    '<p>Revisa los antigripales y las combinaciones fijas por si ya llevan paracetamol. Evita mezclar antisépticos o duplicar anestésicos locales. Si ya tienes un tratamiento prescrito, no lo suspendas por cuenta propia.</p></article></div>'+
    '<section class="viewbox story store"><h2>Medicamentos sin receta en España</h2><p>Seleccionamos '+drugs.length+' medicamentos que figuraban como comercializados y sin receta en CIMA. Cada código nacional (CN) identifica un envase. El enjuague de povidona iodada se incluye para delimitar su uso bucal y no está indicado para tratar una amigdalitis. El nombre y la concentración sirven para localizar el prospecto. No son una pauta de tratamiento.</p>'+
    '<table class="meds"><thead><tr><th scope="col">Principio activo</th><th scope="col">Prospecto y registro</th><th scope="col">Precauciones destacadas</th></tr></thead><tbody>'+productRows+'</tbody></table>'+
    '<p class="small">Comprobación de CIMA de la Agencia Española de Medicamentos y Productos Sanitarios el 24 de diciembre de 2026. La disponibilidad puede cambiar. Un mismo principio activo puede tener presentaciones con receta o condiciones distintas. Las advertencias son una selección, consulta el prospecto completo.</p>'+
    '<p class="notice">Antes de elegir, consulta con un profesional si estás embarazada, das el pecho, tienes alergias, asma, úlcera o enfermedad renal, hepática o cardíaca, o tomas otros medicamentos, en particular anticoagulantes.</p></section>';
}
function renderMethod(){
  const list=[
    ['Dolor cero y resolución clínica',['euro','resol','srm','boh','krka','proto','resumen','th','threg','adenda','amc','full']],
    ['Alivio de síntomas y combinaciones',['bou','bouText','sch','lala','voel','flu','she','rad','juan','juanf','lozenge','thai','little']],
    ['Causa vírica y eliminación del microorganismo',['amb','ambreg','ambmeta','ambft','antiseptic','cold','win','spe','bach','gra','jef','idsa']],
    ['Guías y precauciones',['sacyl','pran','cdc','nice','osa','nhs','tons','urg']],
    ['Antisépticos y combinaciones',['clorEnsayo','clorRegistro','angal','angalPro','angalS','angalSPro','tripleUK','clorViral','clorViralDatos','clorEstrep','clorEstrepDatos','saliva','salivaTabla']],
    ['Fichas técnicas de los antisépticos',Object.keys(sources).filter(k=>k.startsWith('ft'))],
    ['Estructuras moleculares',['pc','rd']]
  ];
  const bib=list.map(([title,keys])=>'<details class="biblio"><summary>'+title+' <span>('+keys.length+')</span></summary>'+keys.map(k=>'<div class="citation">'+src(k)+'<p>'+E(sources[k][1])+'</p></div>').join('')+'</details>').join('');
  const n=Object.keys(reference).length;
  $('#metodo').innerHTML=heading('headingHow','Método y fuentes','Análisis exploratorio con estadísticas de grupos. Los cálculos y las estructuras 3D están incluidos en el archivo. Solo los enlaces externos necesitan internet.')+
    '<div class="methods"><article class="story viewbox"><h2>Qué se comparó</h2>'+
    '<p>Priorizamos ensayos de dolor de garganta en adultos y revisamos sus resultados por grupo. Los dos ensayos del espray de bencidamina con clorhexidina admitieron menores. Las presentaciones españolas se contrastaron con CIMA. Los estudios proceden de varios países y la selección no es una revisión sistemática.</p>'+
    '<p>La tabla reúne <b>'+base.length+' filas</b>, con <b>'+n+' mediciones simulables</b> y fichas de productos sin estimación. Los <a href="#infeccion/antisepticos">'+salivaData.estimates.length+' contrastes de ARN salival</a> se analizan aparte. Los ensayos incluyen faringoamigdalitis y cuadros de dolor de garganta más amplios. Las filas de resfriado son evidencia indirecta. Los subgrupos de flurbiprofeno incluyen estreptococos A y C. El ensayo del espray combinado exigió una prueba positiva para el grupo A. No clasificamos como vírico un caso solo porque no se confirmase una bacteria.</p>'+
    '<p>Para los <a href="#comparar/antisepticos">antisépticos</a> se revisaron las fórmulas, los envases y las indicaciones españolas por separado. Los estudios de otras presentaciones o de comparadores extranjeros están identificados. La actividad antiséptica no permite calcular la curación de las anginas.</p>'+
    '<h3>Cómo se eligió la primera fila</h3><p>Se priorizó la pregunta sobre desaparición completa. El primer ensayo incluyó exploración y dolor cero. Ningún estudio comparó todas las opciones con el mismo criterio de curación. El orden no indica eficacia relativa ni seguridad.</p>'+
    '<p>Se evitó sumar visitas de las mismas personas. Los resultados de Lala se dejaron fuera por coincidir con los de Boureau. No simulamos la combinación fija de ibuprofeno y paracetamol sin un contraste adecuado. El ensayo que añadió otra pastilla al ibuprofeno se muestra solo como observación, por dudas sobre la dispersión publicada.</p>'+
    '<h2>Cómo se simularon los ensayos</h2>'+
    '<p>Cada medición de la tabla se estudió por separado con <b>100.000 muestras del efecto medio y 100.000 ensayos virtuales</b>. Un contraste positivo favorece a la primera opción. Para las escalas de irritación en las que menos es mejor se invierte el signo. La tabla muestra el contraste observado o ajustado y, debajo, el intervalo creíble central del 95 % del efecto medio.</p>'+
    '<p>El detalle abre en ensayos virtuales. Cada réplica incorpora la incertidumbre del efecto y el azar de volver a medirlo con participantes similares. Se usan 100 personas por grupo inicialmente, salvo en los contrastes ajustados. No son pacientes reales adicionales. Cambiar el tamaño no multiplica la información original.</p>'+
    '<details><summary>Modelos, supuestos y comprobaciones</summary>'+
    '<h3>Proporciones y respuestas binarias</h3><p>Para k respuestas de n, cada grupo se estima independientemente mediante una beta con parámetros k + 0,5 y n − k + 0,5, con distribución inicial de Jeffreys. Se resta la proporción del segundo grupo a la del primero y se multiplica por 100. La predicción usa una beta-binomial exacta por grupo, con m observaciones nuevas. Con muy pocos eventos, la elección de la distribución inicial tiene más influencia.</p>'+
    '<h3>Visitas sucesivas</h3><p>El simulador de plazos es un análisis adicional. Para cada tramo se usan como numerador las nuevas respuestas desde el control previo y como denominador quienes aún no las habían registrado. Se modeliza una probabilidad independiente por tramo. Los recuentos se acumulan en cada réplica. Así se mantiene el orden temporal y puede haber pequeñas diferencias con los modelos de visitas sueltas. Se tratan las respuestas no documentadas como no registradas.</p><a href="#infeccion/plazos">Abrir el simulador de plazos</a>'+
    '<h3>Medias y desviaciones estándar</h3><p>Se supone una distribución normal por grupo con media y varianza desconocidas y una densidad inicial proporcional al inverso de la varianza. Para la media se usa una t de Student con n − 1 grados de libertad centrada en la media publicada. Su escala es s/√n. Para una media futura se usa s × √(1/n + 1/m). Se simulan ambos grupos de forma independiente.</p>'+
    '<h3>Espray de bencidamina con clorhexidina</h3><p>El estudio de probable origen vírico registró dolor con paracetamol en ambos grupos. El de estreptococo A midió la salud general en participantes que tomaron penicilina V. Se simulan las diferencias en cada visita y las mejorías respecto al inicio, por separado.</p>'+
    '<p>La tabla incorpora ocho contrastes de referencia, cuatro por estudio. Para los cambios se supone una correlación de 0,5 con el inicio. En el <a href="#infeccion/bencidamina-clorhexidina">análisis de los 32 escenarios</a> se incluyen esos ocho y otros 24 que cambian el supuesto. Los límites de dolor cero y edad son cálculos matemáticos sobre la muestra.</p>'+
    '<h3>Contrastes ajustados</h3><p>Se usa una normal centrada en el contraste con el error estándar publicado o estimado como anchura del intervalo de confianza del 95 % dividida por 3,92. Para la réplica se mantiene el diseño original y se multiplica el error estándar por √2. Es una aproximación y puede no reproducir exactamente el intervalo del artículo.</p>'+
    '<h3>Incertidumbre y límites</h3><p>Se calculan los percentiles 2,5 y 97,5 con interpolación lineal. La proporción que supera un umbral excluye los empates. El umbral es ilustrativo, sin valor clínico universal. La semilla inicial es '+Motor.BASE_SEED+', combinada con el identificador de cada medición y modelo. Volver a simular cambia la semilla. Los controles del tiempo no generan observaciones intermedias.</p>'+
    '<p>Se contrastaron medias y varianzas con sus valores teóricos. Se comprobaron también 25 intervalos de referencia por integración, convolución o fórmula analítica, y los dos escenarios extremos del análisis sin antibióticos. Las simulaciones no corrigen sesgos de publicación, patrocinio, abandonos, uso de rescate, heterogeneidad entre centros ni comparaciones múltiples. No se estimó un balance individual de eficacia y riesgo.</p></details>'+
    '<details><summary>Qué significa «sin antibiótico registrado»</summary><p>El ensayo TH0705 informó de 21 y 3 respuestas estrictas al menos una vez, y de 6 y 8 personas con antibacteriano sistémico registrado, sobre 155 por grupo. Para dos conjuntos de tamaños a y b, el solapamiento puede variar entre el máximo de 0 y a + b − n, y el mínimo de a y b. Se resta el solapamiento del número de respuestas de cada grupo y se mantiene el denominador de 155.</p>'+
    '<p>Se evaluaron las 7 × 4 combinaciones enteras posibles sin dar más peso a ninguna. Se aplicó a cada recuento hipotético el mismo modelo binario. Los intervalos son condicionales a cada supuesto. La tabla no estima un efecto causal entre quienes nunca usaron antibióticos.</p>'+btn('sensitivity','Ver los 28 escenarios','textbtn','wave')+
    '<h3>Análisis separado del paracetamol de rescate</h3><p>En el ensayo de bencidamina y cetilpiridinio se usó la misma regla con un desenlace diferente. Se resta del total de resoluciones a los 4 días el número hipotético que también usó paracetamol de rescate durante su seguimiento de 4 o 7 días. Hay 18 × 13 cruces posibles. Esta definición conserva 118 y 57 personas por grupo. No se conoce la secuencia individual de la medicación y la mejoría.</p></details>'+
    '<details><summary>Qué se calculó en las moléculas</summary><p>Partimos de las estructuras de PubChem. Con RDKit '+molecular.rdkit+' se generaron dos tandas de 64 configuraciones espaciales por estructura, semillas '+molecular.seeds.join(' y ')+'. Se usó ETKDGv3 y se minimizó la energía con MMFF94s, hasta 2.000 iteraciones. Se guardó la energía de cada cálculo convergente respecto del menor valor hallado para esa misma molécula.</p>'+
    '<p>Se muestran hasta cuatro formas separadas por al menos 0,05 kcal/mol en energía. No son una distribución en el organismo ni una búsqueda exhaustiva. Las geometrías aisladas no predicen la eficacia en personas, las interacciones entre fármacos ni la eliminación de virus o bacterias.</p><a href="#moleculas">Explorar las moléculas</a></details>'+
    '</article><aside class="minw"><section class="story viewbox resources"><h2>Datos para reproducir el análisis</h2><p>Los CSV conservan las simulaciones de referencia. Para guardar una simulación modificada, usa «Guardar cálculo» en la comparación.</p>'+
    '<div class="downloads">'+btn('download','Resultados de los ensayos · CSV','textbtn','download')+btn('exportCross','Escenarios sin antibióticos · CSV','textbtn','download')+btn('rescueCSV','Escenarios de rescate · CSV','textbtn','download')+
    btn('sprayCSV','Bencidamina y clorhexidina · 32 escenarios CSV','textbtn','download')+btn('zeroCSV','Espray · Límites de dolor cero CSV','textbtn','download')+btn('ageCSV','Espray · Sensibilidad por edad CSV','textbtn','download')+btn('sprayCima','Espray · Registros CIMA JSON','textbtn','download')+
    btn('exportChx','Clorhexidina y lidocaína · Hipótesis CSV','textbtn','download')+btn('exportSaliva','ARN en saliva · CSV','textbtn','download')+btn('raw','Entradas, método y fuentes · JSON','textbtn','download')+btn('energies','Energías de las moléculas · CSV','textbtn','download')+btn('coords','Geometrías 3D · JSON','textbtn','download')+'</div></section>'+
    '<section class="story viewbox resources"><h2>Bibliografía</h2><p>Las referencias de cada comparación también figuran en «Datos del estudio». Las fichas y prospectos de los medicamentos están en <a href="#seguridad">Seguridad</a>.</p>'+bib+
    '<details class="biblio"><summary>Tipografía y licencia</summary><pre>'+E($('#font-license').textContent)+'</pre></details></section></aside></div>';
}


const pose={frame:0,displayH:true,yaw:.22,tilt:.3,roll:-.14,spin:!motion.matches};
const currentMol=()=>molecules[state.molid];
let rotTimer=0,previous=0,drag=null;
const atomNames={C:'Carbono',H:'Hidrógeno',O:'Oxígeno',N:'Nitrógeno',F:'Flúor',Cl:'Cloro',Br:'Bromo'};
function formula(s){return E(s).replace(/[0-9]+/g,n=>'<sub>'+n+'</sub>').replace(/\+$/,'<sup>+</sup>');}
function renderMolecules(){
  const m=currentMol();
  const candidates=molecular.molecules,attempts=candidates.reduce((s,k)=>s+k.attempted,0);
  const related=selected()?.mols.includes(m.id)?selected():base.find(r=>r.mols.includes(m.id));
  const others=related?.mols.filter(k=>k!==m.id)||[];
  const selection='<label class="picker">Principio activo<select id="molecule">'+candidates.map(x=>opt(x.id,x.name,x.id===m.id)).join('')+'</select></label>';
  $('#moleculas').innerHTML=heading('headingMol','Moléculas en 3D','Calculamos '+attempts.toLocaleString('es-ES',{useGrouping:'always'})+' geometrías de '+candidates.length+' moléculas aisladas. La forma y la energía no indican qué medicamento cura antes ni cuál elimina microorganismos.',selection)+
    '<div class="molgrid"><div class="mol-stage"><div class="topline"><h2>'+m.name+'</h2><span class="formula">'+formula(m.formula)+'</span></div>'+
    '<div class="canvasarea"><canvas id="structure" role="img" aria-label="'+E(m.name+', modelo en tres dimensiones. Arrastra para girar o usa las flechas del teclado.')+'" tabindex="0"></canvas></div>'+
    '<div class="atoms">'+Object.keys(atomNames).filter(el=>m.elements.includes(el)).map(el=>'<span data-el="'+el+'"><i style="background:'+Quimica.palette[el][1]+'"></i>'+atomNames[el]+'</span>').join('')+'</div>'+
    '<div class="stagecontrols">'+btn('spin','Girar','btn solid','play')+btn('orient','Centrar','btn light','rotate')+'<label><input id="hydrogen" type="checkbox" '+(pose.displayH?'checked':'')+'>Hidrógenos</label></div>'+
    '<p class="small">Arrastra la molécula o usa las flechas. El giro cambia el punto de vista y no representa el movimiento dentro del cuerpo.</p></div>'+
    '<div class="viewbox story geometry"><h2>Formas de la misma molécula</h2><p>'+m.note+'</p>'+
    '<p>Se optimizaron '+m.converged+' de '+m.attempted+' geometrías. Puedes explorar '+m.frames.length+' ejemplos y comparar su energía con el mínimo encontrado para esta estructura.</p>'+
    '<div class="frames" role="group" aria-label="Forma calculada">'+m.frames.map((f,i)=>'<button data-frame="'+i+'" aria-pressed="'+(i===pose.frame)+'"><span>Forma '+(i+1)+'</span><span>'+(i===0?'Menor energía':'+'+num(f.delta,3)+' kcal/mol')+'</span></button>').join('')+'</div>'+
    '<div id="molmeasure" class="infoBox" aria-live="polite"></div>'+
    '<p class="small">Búsqueda en dos tandas de 64 puntos de partida. Los mínimos de las dos tandas '+(m.gap<.0005?'coinciden con una precisión de 0,001':'difieren en '+num(m.gap,3))+' kcal/mol. No se garantiza el mínimo global.</p>'+
    '<p class="dataref">'+ext('https://pubchem.ncbi.nlm.nih.gov/compound/'+m.cid,'PubChem · CID '+m.cid)+'</p>'+
    (others.length?'<h3>En esta comparación</h3><div class="related">'+others.map(k=>'<button class="textbtn" data-molecule="'+k+'">'+ic('cube',16)+molecules[k].name+'</button>').join('')+'</div>':'')+
    (related?jump(related.id,related.catalog?'Ver la ficha en la tabla':'Ver la comparación clínica'):'')+
    '</div></div><div class="molfine"><p>Las energías se refieren a esta geometría, carga y configuración. No se deben comparar entre sustancias. <a href="#metodo">Método de cálculo</a></p><div>'+btn('coords','Geometrías 3D','textbtn','download')+btn('energies','Energías CSV','textbtn','download')+'</div></div>';
  wireDrag();drawFrame();updateSpin();
}
function resetAngles(){
  Object.assign(pose,{yaw:.22,tilt:.3,roll:-.14});
}
function pickMol(id){
  if(!Object.hasOwn(molecules,id))return;
  state.molid=id;pose.frame=0;resetAngles();
}
function drawFrame(){
  const m=currentMol(),f=m.frames[pose.frame];
  $$('[data-frame]').forEach(n=>n.setAttribute('aria-pressed',String(+n.dataset.frame===pose.frame)));
  $('#molmeasure').innerHTML='<b>Forma '+(pose.frame+1)+' · Energía relativa '+num(f.delta,3)+' kcal/mol</b><span class="small">Semilla '+f.seed+' · Inicio '+(f.num+1)+' de 64 · MMFF94s</span>';
  $('[data-el="H"]').hidden=!pose.displayH;
  Quimica.draw($('#structure'),m,pose);
}
function tick(t){
  if(!pose.spin||state.route!=='moleculas'||document.hidden)return;
  if(previous!==0)pose.yaw+=Math.min(50,t-previous)*.0004;
  previous=t;
  Quimica.draw($('#structure'),currentMol(),pose);
  rotTimer=requestAnimationFrame(tick);
}
function updateSpin(){
  cancelAnimationFrame(rotTimer);previous=0;
  if (!$('#structure')||state.route!=='moleculas')return;
  const b=$('[data-act=spin]');
  b.innerHTML=pose.spin?ic('pause')+'Pausar':ic('play')+'Girar';
  if(pose.spin&&!document.hidden)rotTimer=requestAnimationFrame(tick);
}
function wireDrag(){
  const el=$('#structure');
  el.addEventListener('pointerdown',ev=>{
    if(drag||ev.button!==0)return;
    pose.spin=false;updateSpin();
    drag={x:ev.clientX,y:ev.clientY,id:ev.pointerId};
    el.setPointerCapture(ev.pointerId);
  });
  el.addEventListener('pointermove',ev=>{
    if(drag&&ev.pointerId===drag.id){
      pose.yaw+=(ev.clientX-drag.x)*.012;pose.tilt-=(ev.clientY-drag.y)*.012;
      drag.x=ev.clientX;drag.y=ev.clientY;
      Quimica.draw(el,currentMol(),pose);
    }
  });
  el.addEventListener('lostpointercapture',()=>{drag=null;});
  el.addEventListener('keydown',ev=>{
    const d={ArrowLeft:[-.16,0],ArrowRight:[.16,0],ArrowUp:[0,.16],ArrowDown:[0,-.16]}[ev.key];
    if(!d)return;
    ev.preventDefault();pose.spin=false;updateSpin();pose.yaw+=d[0];pose.tilt+=d[1];
    Quimica.draw(el,currentMol(),pose);
  });
}

let resizeTimer,previousVisit='',runTimer=null;
function resetFilter(filter='all'){
  if(filter==='antiseptic'&&state.filter!==filter){state.id='';panel.innerHTML='';}
  state.filter=filter;state.search='';$('#search').value='';renderTable();
}
function navigate(name){
  if(location.hash==='#'+name) applyRoute();
  else location.hash=name;
}
function applyRoute(){
  const [head,id,...params]=location.hash.slice(1).split('/');
  if(head==='main'){$('#main').focus();return;}
  const routes=['comparar','infeccion','moleculas','seguridad','metodo'];
  const name=routes.includes(head)?head:'comparar';
  const wasReading=$('#comparar').classList.contains('reading');
  const sameComparison=state.route==='comparar'&&name==='comparar';
  state.route=name;
  stopPlay();cancelAnimationFrame(rotTimer);drag=null;
  routes.forEach(k=>$('#'+k).hidden=k!==name);
  $$('[data-route]').forEach(a=>{
    if(a.dataset.route===name)a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  const activated=base.find(r=>r.id===id);
  if(name==='comparar'){
    $('#listpane').hidden=false;
    $('#comparar').classList.remove('reading');
    if(id==='antisepticos'){
      resetFilter('antiseptic');window.scrollTo(0,0);
      if(previousVisit)$('[data-filter=antiseptic]').focus({preventScroll:true});
    } else if(activated){
      if(!visibleRows().includes(activated))resetFilter();
      togglePick(id,params);
      if(!phone.matches){
        focusedRow.scrollIntoView({block:'center',behavior:'instant'});
        focusedRow.focus({preventScroll:true});
        drawThumbs();
      }
    } else if(sameComparison&&wasReading) {
      backToList();
    } else {
      window.scrollTo(0,0);drawThumbs();renderPanel();
    }
  } else {
    if(name==='moleculas'){
      if(id)pickMol(id);
      renderMolecules();
    }
    if(name==='infeccion')renderInfection(id==='bencidamina-clorhexidina'&&params[0]==='estreptococo'?'strep':'viral');
    if(name==='seguridad'&&!$('#headingSafe'))renderSafety();
    if(name==='metodo'&&!$('#headingHow'))renderMethod();
    const boxes=new Map([['sin-antibioticos','sinAntibioticos'],['plazos','visitas'],['antisepticos','antisepticos'],['clorhexidina','alivioClor'],['bencidamina-clorhexidina','espray']]);
    if(name==='infeccion'&&boxes.has(id)){
      const box=$('#'+boxes.get(id));
      box.focus({preventScroll:true});
      box.scrollIntoView({block:'start',behavior:'instant'});
    } else {
      window.scrollTo(0,0);
      if(previousVisit) $('#main').focus({preventScroll:true});
    }
  }
  previousVisit=name;
}
function renderFromControl(id) {
  const pos=panel.scrollTop;
  renderPanel(id);
  panel.scrollTop=pos;
}
function chooseTime(i){
  state.p=i;state.threshold=point().ref;
  const times=series().points.filter(p=>!p.time.startsWith('Media'));
  state.evo=Math.max(0,times.findIndex(k=>k===series().points[state.p]));
}
function exportCSV(key,filename) {
  const body=$('#data-'+key).textContent.replace(/^\uFEFF/,'').replace(/\r?\n/g,'\r\n');
  download('\uFEFF'+body,filename);
}
function downloadJson(data,file){download(JSON.stringify(data,null,2),file,'application/json');}
function operate(action,el){
  if(action==='close'){$('#dialog').close();return;}
  if(action==='print'){window.print();return;}
  if(action==='read'){readGuide();return;}
  if(action==='simhelp'){simHelp();return;}
  if(action==='clear'){resetFilter();$('#search').focus();return;}
  if(action==='sensitivity'){navigate('infeccion/sin-antibioticos');return;}
  if(action==='toVisits'){navigate('infeccion/plazos');return;}
  if(action==='sprayCSV'){exportCSV('spraycsv','anginas-espray.csv');return;}
  if(action==='ageCSV'){exportCSV('ages','anginas-espray-edad.csv');return;}
  if(action==='zeroCSV'){exportCSV('zeroes','anginas-espray-dolor-cero.csv');return;}
  if(action==='sprayCima'){downloadJson(payload('spraycima'),'anginas-espray-cima.json');return;}
  if(action==='exportChx'){exportCSV('chxcsv','anginas-clorhexidina-supuestos.csv');return;}
  if(action==='chxLow'||action==='chxHigh'){
    const z=action==='chxLow'?chxGrid.low:chxGrid.high;
    $('#chxA').value=z.x;$('#chxB').value=z.y;showChx();return;
  }
  if(action==='exportSaliva'){exportCSV('salivacsv','anginas-arn-saliva.csv');return;}
  if(action==='salivaRun'){
    salivaChoice.seed=(salivaChoice.seed+1)>>>0;showSaliva();
    report('Se han simulado de nuevo los tres contrastes de ARN en saliva. Semilla '+salivaChoice.seed);return;
  }
  if(action==='runVisits'){
    clockConfig.seed=(clockConfig.seed+1)>>>0;updateVisits();report('Se volvieron a simular las visitas. Semilla '+clockConfig.seed);return;
  }
  if(action==='exportVisits'){
    const t=tracks[clockConfig.row],r=base.find(z=>z.id===t.id);
    downloadJson({estudio:t.label,comparador:r.b,fuente:sources[r.refs[0]][2],meta:clockConfig.target,
      observaciones:r.series[t.s].points,simulacion:visits,interpretacion:'Frecuencias de ensayos agrupadas por primera visita con respuesta registrada. El último elemento de cada grupo cuenta las réplicas que no alcanzaron la meta. No son plazos individuales ni demuestran que se haya eliminado la infección.'},'anginas-visitas-'+visits.seed+'.json');return;
  }
  if(action==='crossLow'||action==='crossHigh') {
    const grid=Cruces.enumerate(base),z=action==='crossLow'?grid.low:grid.high;
    state.x=z.x;state.y=z.y;renderChoice();return;
  }
  if(action==='download'){exportCSV('csv','anginas-resultados.csv');return;}
  if(action==='exportCross'){exportCSV('crosscsv','anginas-escenarios-hipoteticos.csv');return;}
  if(action==='rescueCSV'){exportCSV('rescue','anginas-rescate-hipotetico.csv');return;}
  if(action==='rescueLow'||action==='rescueHigh'){
    const z=action==='rescueLow'?rescueGrid.low:rescueGrid.high;
    $('#rescueA').value=z.x;$('#rescueB').value=z.y;updateRescue();return;
  }
  if(action==='raw'){downloadJson({...Estudios,cima:drugs,espray:{ensayos:Espray.arms,correlaciones:Espray.correlations,cima:payload('spraycima')},saliva:salivaData,hipotesisClorhexidina:chxGrid,escenarios:Cruces.enumerate(base),modelos:{semilla:Motor.BASE_SEED,repeticiones:Motor.RUNS,grupoVirtual:Motor.ARM_SIZE}},
      'anginas-entradas.json');return;}
  if(action==='energies'){exportCSV('energy','anginas-energias.csv');return;}
  if(action==='coords'){downloadJson(molecular,'anginas-geometrias.json');return;}
  if(action==='back'){navigate('comparar');return;}
  if(action==='run'){
    state.seed=state.seed===4294967295?1:state.seed+1;
    runSimulation();
    clearTimeout(runTimer);el.innerHTML=ic('tick')+'Simulación lista';el.classList.add('done');
    runTimer=setTimeout(()=>{if(el.isConnected){el.innerHTML=ic('run')+'Volver a simular';el.classList.remove('done');}},1400);
    report('Nueva simulación con semilla '+state.seed+'. '+$('#range').textContent+'. '+$('#prob').textContent);return;
  }
  if(action==='reset'){state.rho=Espray.defaultRho;state.seed=Motor.BASE_SEED;state.size=Motor.ARM_SIZE;state.type='rep';state.threshold=point().ref;renderFromControl('[data-act=reset]');return;}
  if(action==='exportRun'){exportRun();return;}
  if(action==='play'){togglePlay();return;}
  if(action==='mol'){if(selected()?.mols.length)navigate('moleculas/'+selected().mols[0]);return;}
  if(action==='spin'){pose.spin=!pose.spin;updateSpin();return;}
  if(action==='orient'){resetAngles();pose.spin=false;updateSpin();drawFrame();return;}
}
document.addEventListener('click',ev=>{
  const a=ev.target.closest('a[href^="#"]');
  if(a&&a.hash==='#infeccion/plazos'&&a.closest('#inspector')){
    clockConfig.row=state.id==='flu'?1+state.s:0;
  }
  if (a&&a.hash===location.hash){ev.preventDefault();applyRoute();return;}
  if (ev.target===$('#dialog')){
    const box=ev.target.getBoundingClientRect();
    if(ev.clientX<box.left||ev.clientX>box.right||ev.clientY<box.top||ev.clientY>box.bottom)ev.target.close();
    return;
  }
  const row=ev.target.closest('[data-row]');
  if(row){
    const id=row.dataset.row;
    if(phone.matches)navigate('comparar/'+id);
    else if(state.id!==id||!selected())togglePick(id);
    return;
  }
  const b=ev.target.closest('button');
  if(!b)return;
  const d=b.dataset;
  if(d.act){operate(d.act,b);return;}
  if(d.filter){
    resetFilter(d.filter);
    history.replaceState(null,'',d.filter==='antiseptic'?'#comparar/antisepticos':'#comparar');
    report($('#rowcount').textContent);return;
  }
  if(d.tab){
    state.tab=d.tab;
    if(d.tab==='evolution'&&!selected().measured)chooseTime(state.p);
    renderPanel('[data-tab='+d.tab+']');return;
  }
  if(d.simtime!=null){state.tab='simulation';chooseTime(+d.simtime);renderPanel('[data-tab=simulation]');return;}
  if(d.jump){navigate('comparar/'+d.jump);return;}
  if(d.x!=null){state.x=+d.x;state.y=+d.y;renderChoice();return;}
  if(d.frame!=null){pose.frame=+d.frame;drawFrame();return;}
  if(d.molecule){pickMol(d.molecule);history.replaceState(null,'','#moleculas/'+state.molid);renderMolecules();$('#molecule').focus({preventScroll:true});window.scrollTo(0,0);}
});
document.addEventListener('change',ev=>{
  const {id,value,checked}=ev.target;
  if(id==='chxA'||id==='chxB'){showChx();return;}
  if(id==='salivaVisit'||id==='salivaCut'||id==='salivaModel'){
    if(id==='salivaVisit')salivaChoice.visit=+value;
    if(id==='salivaCut')salivaChoice.cut=+value;
    if(id==='salivaModel')salivaChoice.model=value;
    showSaliva();return;
  }
  if(id==='rescueA'||id==='rescueB'){updateRescue();return;}
  if(['visitStudy','visitTarget','visitPrior'].includes(id)){
    const key={visitStudy:'row',visitPrior:'prior',visitTarget:'target'}[id];
    clockConfig[key]=+value;updateVisits();return;
  }
  if(id==='outcome'){
    state.s=+value;chooseTime(selected().sprayStudy?state.p:series().start||0);
    if(state.tab==='evolution'&&series().points.length<2)state.tab='simulation';
    renderFromControl('#outcome');return;
  }
  if(id==='sprayRho'){state.rho=+value;renderFromControl('#sprayRho');return;}
  if(id==='time'){chooseTime(+value);renderFromControl('#time');return;}
  if(id==='model'){state.type=value;renderFromControl('#model');return;}
  if(id==='arm'){state.size=+value;runSimulation();return;}
  if(id==='molecule'){pickMol(value);history.replaceState(null,'','#moleculas/'+state.molid);renderMolecules();$('#molecule').focus({preventScroll:true});return;}
  if(id==='hydrogen'){pose.displayH=checked;drawFrame();}
});
document.addEventListener('input',ev=>{
  const {id,value}=ev.target;
  if(id==='search'){state.search=value;renderTable();report($('#rowcount').textContent);}
  if(id==='cut'){state.threshold=+value;updateThreshold();}
  if(id==='timeline'){
    if(playTimer)togglePlay();
    state.evo=+value;drawEvolution();
  }
});
function resizeViews(){
  if(state.route==='comparar'){
    const reading=$('#comparar').classList.contains('reading');
    if(reading)$('#listpane').hidden=phone.matches;
    drawThumbs();
    if($('#hist'))drawHistogram();
    if($('#timeplot'))drawEvolution();
  }
  if(state.route==='moleculas'&&$('#structure'))drawFrame();
}
window.addEventListener('hashchange',applyRoute);
window.addEventListener('resize',()=>{cancelAnimationFrame(resizeTimer);resizeTimer=requestAnimationFrame(resizeViews);});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&playTimer)togglePlay();
  updateSpin();
});
motion.addEventListener('change',()=>{if(motion.matches){pose.spin=false;updateSpin();}});
if('scrollRestoration' in history)history.scrollRestoration='manual';
resetChoices();renderTable();applyRoute();
document.fonts.ready.then(resizeViews);
})();
