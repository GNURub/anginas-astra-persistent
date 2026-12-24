/* Comparación por visita en «Rapidez e infección». Las dos poblaciones
   conservan sus propios controles, fuentes y resultados. */
function crearVistaEspray(helpers){
  'use strict';
  const {$,payload,num,sign,btn,links,opt,ext,sprayRoute}=helpers;
  const grid=payload('spray'),cima=payload('spraycima').busquedas;
  const {arms,days,correlations,defaultRho}=Espray;
  const controls=(id,label,options)=>'<label>'+label+'<select id="'+id+'">'+options+'</select></label>';
  const visits=rows=>rows.map((cells,i)=>'<tr><th scope="row">'+(rows.length===3?['Inicio','Día 3','Día 7']:['Día 3','Día 7'])[i]+
    '</th>'+cells.map(text=>'<td>'+text+'</td>').join('')+'</tr>').join('');
  const num2=x=>num(x,2);
  function html(id){
    const comparison=controls('spMeasure','Qué comparar',opt('change','Mejoría desde el inicio',true)+opt('final','Puntuación en la visita',false));
    const model=controls('spModel','Intervalos para',opt('t','Efecto medio',true)+opt('r','Ensayos virtuales',false));
    const study=controls('spStudy','Ensayo',opt('viral','Probable origen vírico',id==='viral')+opt('strep','Estreptococo A',id==='strep'));
    return '<article class="viewbox story cross" tabindex="-1" id="espray" aria-labelledby="spTitle">'+
      '<h2 id="spTitle">Bencidamina y clorhexidina en espray</h2>'+
      '<p class="opening">Se desconoce si sustituir el cetilpiridinio por clorhexidina acorta las anginas. Los dos ensayos compararon los síntomas con un espray placebo y no midieron cuándo se eliminó el virus o la bacteria.</p>'+
      '<div class="visitcontrols">'+study+comparison+model+'</div>'+
      '<p class="notice" id="spScope" role="status"></p>'+
      '<div class="crosslayout"><div id="spObserved"></div><div class="crossdetail">'+
      '<h3 id="spHeading">Diferencia entre grupos</h3>'+
      '<div id="spRhoBlock"><div class="spread"><label for="spRho">Correlación supuesta con el inicio</label><output id="spRhoOut" for="spRho"></output></div>'+
      '<input type="range" min="0" max="'+(correlations.length-1)+'" step="1" value="'+correlations.indexOf(defaultRho)+'" id="spRho" aria-describedby="spRhoHelp">'+
      '<p id="spRhoHelp" class="small">El ensayo no publicó esta correlación. Al cambiarla varía la anchura del intervalo.</p></div>'+
      '<div id="spResult" aria-live="polite" aria-atomic="true"></div>'+
      '<p class="small" id="spCaution"></p>'+
      '<div class="rowactions spLinks"><a id="spJump">Simular el día 3 en la tabla</a><a id="spJump7">Simular el día 7</a></div></div></div>'+
      '<div id="spViralDetails">'+
      '<details id="spZero"><summary>¿Cuántas personas podrían haber llegado a dolor cero?</summary>'+
      '<p>La media y la dispersión del dolor limitan el número de ceros posibles sobre una escala continua de 0 a 10. Los siguientes límites son compatibles con las cifras publicadas. El estudio no comunicó los recuentos reales.</p>'+
      '<table class="datarows spTable"><caption class="sr">Límites de participantes sin dolor en el estudio de probable origen vírico</caption>'+
      '<thead><tr><th scope="col">Visita</th><th scope="col">Espray activo<br>n = 80</th><th scope="col">Placebo<br>n = 84</th></tr></thead><tbody>'+
      visits(days.map(d=>Espray.painFree(d).map(g=>g.min+' a '+g.max)))+'</tbody></table>'+
      '<p>Incluso si nadie hubiera alcanzado dolor cero en ninguno de los grupos, las medias seguirían siendo posibles. Se desconoce cuánto duró la mejoría.</p>'+
      btn('zeroCSV','Guardar límites de dolor cero','textbtn','download')+'</details>'+
      '<details id="spAge"><summary>¿Qué se puede deducir para mayores de edad?</summary>'+
      '<p>Entre las 164 personas evaluadas había participantes de 17 años. Se desconoce cuántos eran menores y a qué grupo pertenecían. Elige un número hipotético para acotar la diferencia de dolor entre los adultos en cada visita.</p>'+
      '<div class="spread spAgeLabel"><label for="spTeens">Menores en el ensayo, supuesto</label><output id="spTeensOut" for="spTeens"></output></div>'+
      '<input type="range" id="spTeens" min="2" max="'+Espray.maxTeens+'" step="1" value="10">'+
      '<p id="spAgeText" aria-live="polite"></p>'+
      '<p class="small">Las edades mínimas de ambos sexos implican al menos dos menores. Las medias y desviaciones de edad permiten fijar un máximo conservador de '+Espray.maxTeens+'. Se prueban todos los repartos entre grupos. Los límites describen la muestra adulta sin descontar el inicio y no son intervalos de confianza.</p>'+
      btn('ageCSV','Guardar los 124 límites por edad','textbtn','download')+'</details></div>'+
      '<details id="spCpc"><summary>¿Qué cambia respecto a la pastilla con cetilpiridinio?</summary>'+
      '<p>La pastilla con bencidamina y cetilpiridinio se evaluó en otra población. Se midió el alivio en las primeras horas y la resolución clínica tras cuatro y siete días. El espray se evaluó con escalas de síntomas. Restar los resultados entre ensayos no permite establecer qué combinación cura antes ni aislar el efecto de la clorhexidina.</p>'+
      '<p>El 24 de diciembre de 2026 se cruzaron '+cima.bencidamina.total+' registros de bencidamina y '+cima.clorhexidina.total+' de clorhexidina de CIMA. Ningún medicamento figuraba en ambas listas de comercializados sin receta en España. La disponibilidad puede cambiar.</p>'+
      '<p><b>Evita mezclar productos para recrear el espray.</b> La ficha de Septolete advierte que no debe utilizarse a la vez que otros antisépticos.</p>'+
      '<div class="morelinks"><a href="#comparar/resol">Ver la pastilla con cetilpiridinio</a>'+ext(cima.bencidamina.consulta,'CIMA · Bencidamina')+ext(cima.clorhexidina.consulta,'CIMA · Clorhexidina')+'</div>'+
      btn('sprayCima','Guardar los registros consultados','textbtn','download')+'</details>'+
      '<details id="spMethod"><summary>Datos y supuestos de los 32 escenarios</summary>'+
      '<p id="spSd"></p><p>En los dos ensayos se excluyeron del análisis final 24 personas por estudio. Se usaron los tamaños de grupo finales para todas las visitas. La selección y las pérdidas podrían sesgar los resultados.</p>'+
      '<p>Se calcula la media del placebo menos la del espray en cada visita. Para comparar la mejoría se resta además la diferencia inicial entre grupos. La desviación estándar del cambio es la raíz de DE₀² + DE₁² − 2ρ · DE₀ · DE₁. Se suponen siete correlaciones entre −1 y 1, iguales en ambos grupos. El valor inicial de 0,5 es ilustrativo.</p>'+
      '<p>Son dos estudios, dos días y ocho cálculos por día. Se simulan las medias por separado mediante distribuciones t de Student. Los intervalos se calculan con los percentiles 2,5 y 97,5. El modelo no limita las puntuaciones individuales a la escala y no estima el momento de curación.</p>'+
      '<p>El ensayo de probable origen vírico publicó p = 0,002 para el dolor del día 7. Una prueba de Welch simple con las cifras de esa visita da un valor mucho menor. El artículo describe medidas repetidas. Para resolver la discrepancia harían falta los datos individuales y el análisis original.</p>'+
      '<a href="#metodo">Método y fuentes del panel</a></details>'+
      '<div class="rowactions">'+btn('sprayCSV','Guardar los 32 escenarios','btn light','download')+'</div>'+
      '<div id="spSources"></div></article>';
  }
  function showStudy(){
    const id=$('#spStudy').value,s=arms[id],viral=id==='viral';
    const measurements=[s.initial,...days.map(d=>s.visits[d])];
    $('#spScope').innerHTML=viral
      ? '<b>Paracetamol en ambos grupos.</b> Se añadió el espray combinado o un espray placebo. La selección fue clínica, sin confirmación virológica.'
      : '<b>Penicilina V en ambos grupos.</b> Se midió el malestar general. Este ensayo no permite saber qué ocurriría sin antibiótico.';
    $('#spObserved').innerHTML='<h3>'+s.outcome+' en cada visita'+'</h3>'+
      '<table class="datarows spTable"><caption class="sr">Puntuaciones medias sobre 10 para cada grupo</caption><thead><tr><th scope="col">Visita</th>'+
      '<th scope="col">Espray<br>n = '+s.n[0]+'</th><th scope="col">Placebo<br>n = '+s.n[1]+'</th><th scope="col">Diferencia</th></tr></thead><tbody>'+
      visits(measurements.map(([[a],[b]])=>[num2(a),num2(b),sign(b-a,2)]))+'</tbody></table>'+
      '<p>Escala de 0 a 10. Una puntuación más baja indica '+(viral?'menos dolor. El grupo del espray ya tenía 0,35 puntos menos de dolor al inicio.':'mejor salud general. La tabla III del estudio recoge esta valoración de los participantes.')+'</p>'+
      '<p class="small">'+(viral?'Se analizaron 164 de 188 personas de 17 a 81 años.':'Se analizaron 147 de 171 personas. Se admitieron mayores de 15 y menores de 65 años.')+' Estudio en Turquía, sin resultados separados para adultos.</p>';
    $('#spCaution').textContent=viral?'El valor p del día 7 difiere del que se obtiene con una comparación simple. Interpreta los intervalos como exploratorios.':'La diferencia mide los síntomas al añadir el espray a la penicilina. Se desconoce el efecto sobre la eliminación del estreptococo.';
    $('#spViralDetails').hidden=!viral;
    $('#spSources').innerHTML=links([...(viral?['clorViral','clorViralDatos']:['clorEstrep','clorEstrepDatos','cdc']),'euro','antiseptic']);
    $('#spSd').textContent=s.title+'. Desviaciones estándar del grupo activo y del placebo. '+
      measurements.map((pair,i)=>(i?'Día '+days[i-1]:'Inicio')+', '+pair.map(v=>num2(v[1])).join(' y ')+'.').join(' ');
    showEstimates();
  }
  function showAge(){
    const count=+$('#spTeens').value;
    $('#spTeensOut').textContent=count;
    const limits=days.map(day=>{
      const {lo,hi}=Espray.adultBounds(day,count);
      return 'entre '+num2(Math.floor(100*lo)/100)+' y '+num2(Math.ceil(100*hi)/100)+' puntos el día '+day;
    });
    $('#spAgeText').textContent='Con '+count+' menores, la diferencia en adultos estaría '+limits.join(' y ')+'.';
  }
  function showEstimates(){
    const id=$('#spStudy').value,change=$('#spMeasure').value==='change',model=$('#spModel').value;
    const rho=change?correlations[+$('#spRho').value]:null;
    $('#spRhoBlock').hidden=!change;
    if(change){
      $('#spRhoOut').textContent=num2(rho);
      $('#spRho').setAttribute('aria-valuetext',num2(rho));
    }
    const selected=grid.filter(z=>z.id===id&&z.rho===rho);
    // El enlace de cada visita retiene la medida, el modelo y la correlación.
    const visitLink=day=>'#comparar/'+Espray.rowIds[id]+'/'+day+'/'+(rho??'final')+'/'+model;
    $('#spJump').href=visitLink(3);
    $('#spJump7').href=visitLink(7);
    const scale=v=>v*100/3;
    const metric=id==='viral'?'dolor':'malestar';
    $('#spHeading').textContent=(change?'Mejoría adicional del ':'Diferencia de ')+metric;
    $('#spResult').innerHTML='<div class="spEstimate spLegend"><span>Visita</span><span>Puntos sobre 10</span><span>Intervalo 95 %</span></div>'+
      selected.map(row=>{
        const [lo,hi]=row[model];
        return '<div class="spEstimate"><strong>Día '+row.day+'</strong>'+
          '<div class="spTrack"><span style="left:'+scale(row.observed)+'%">'+sign(row.observed,2)+'</span>'+
          '<i aria-hidden="true" style="left:'+scale(lo)+'%;width:'+(scale(hi)-scale(lo))+'%"></i>'+
          '<b aria-hidden="true" style="left:'+scale(row.observed)+'%"></b></div>'+
          '<span>'+num2(lo)+' a '+num2(hi)+'</span></div>';
      }).join('')+'<div class="spEstimate spScale" aria-hidden="true"><div><span>0</span><span>1</span><span>2</span><span>3</span></div></div>'+
      '<p class="small">Los puntos marcan las diferencias observadas a favor del espray'+(change?' tras restar la diferencia inicial.':' sin descontar la diferencia inicial.')+
      ' Las líneas cubren el 95 % central de '+(model==='t'?'100.000 simulaciones del efecto medio.':'100.000 ensayos virtuales con 100 personas por grupo.')+' Semilla '+Motor.BASE_SEED+'.</p>';
  }
  function activate(){
    $('#spStudy').addEventListener('change',()=>{
      showStudy();
      if(location.hash.startsWith('#infeccion/bencidamina-clorhexidina'))
        history.replaceState(null,'',sprayRoute($('#spStudy').value));
    });
    for(const id of ['#spMeasure','#spModel'])$(id).addEventListener('change',showEstimates);
    $('#spRho').addEventListener('input',showEstimates);
    $('#spTeens').addEventListener('input',showAge);
    showStudy();showAge();
  }
  return {html,activate};
}
