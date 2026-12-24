/* Ampliación del catálogo. La marca sirve para comprobar la situación en
   España y no identifica necesariamente el producto administrado en el ensayo. */
function incluirAntisepticos({base,sources,labels,mean,rate,adj}) {
  const sprayStudy=typeof module!=='undefined'&&module.exports?require('./espray.js'):Espray;
  const benz='Clorhexidina + benzocaína';
  const enox=benz+' + enoxolona';
  const lido='Clorhexidina + lidocaína';
  const amc='Amilmetacresol + alcohol 2,4-diclorobencílico';
  const triple=amc+' + lidocaína';
  const avisoBenz='Para síntomas leves sin fiebre. La benzocaína puede causar metahemoglobinemia, un trastorno grave del transporte de oxígeno. Evita otros antisépticos.';
  const avisoEnox='Solo para molestias leves sin fiebre. Evita otros antisépticos. La enoxolona puede favorecer la retención de líquido y la hipertensión con uso prolongado a dosis altas.';
  const avisoLid='Para molestias leves sin fiebre. La anestesia local puede dificultar la deglución. Evita comer con la garganta adormecida y combinar antisépticos.';
  const productos={
    '58035':['Clorhexidina','Deratin 5 mg','Para síntomas leves sin fiebre. Evita otros antisépticos. Esta presentación no debe usarse en el embarazo ni en la lactancia.'],
    '90241':[lido,'Angistop limón 5 mg/1 mg','El adormecimiento dificulta tragar y aumenta el riesgo de quemaduras al comer. Consulta si hay fiebre alta o no mejoras en 3 días.'],
    '12055':[benz,'Lizipaina 5 mg/2,5 mg',avisoBenz],
    '60342':[benz,'Garydol 5 mg/2 mg',avisoBenz],
    '44396':[benz,'Faringesic menta 5 mg/5 mg',avisoBenz],
    '46501':[benz+' en espray','Bucospray 15 mg/ml + 0,5 mg/ml',avisoBenz],
    '64119':[enox,'Angileptol miel y limón',avisoEnox],
    '79995':[enox,'Deratin Complex menta',avisoEnox],
    '63896':[triple,'Strepsils con lidocaína',avisoLid],
    '76950':[triple,'Bucomax con lidocaína menta',avisoLid],
    '85434':[triple+' en espray','Farinstop Spray',avisoLid],
    '57193':[amc+' + vitamina C','Strepsils con vitamina C','Para molestias leves sin fiebre. Contiene azúcares. Consulta si empeoras o persisten los síntomas más de 2 días.'],
    '45563':['Cloruro de benzalconio + resorcinol + tetracaína + dexametasona','Resorborina solución bucofaríngea','Contiene un corticoide, un anestésico local, etanol y sacarosa. Consulta antes en caso de diabetes, embarazo, lactancia o alergia a anestésicos locales.'],
    '88795':['Povidona iodada bucal','Betadine 10 mg/ml enjuague bucal','Solo la presentación bucal. Nunca emplees la cutánea en la boca. Contraindicado en hipertiroidismo y otras enfermedades tiroideas agudas. Evita usarlo con litio. Consulta antes en el embarazo y la lactancia.']
  };
  Object.assign(labels,productos);
  const ficha=n=>'ft'+n;
  for (const [n,[nombre,marca]] of Object.entries(productos)) {
    sources[ficha(n)]=['AEMPS · '+marca,nombre+'. Composición, indicación, contraindicaciones y advertencias de la ficha técnica española.',
      'https://cima.aemps.es/cima/dochtml/ft/'+n+'/FT_'+n+'.html'];
  }
  Object.assign(sources,{
    clorEnsayo:['Zourabichvili et al. · 2016','Clorhexidina y lidocaína frente a placebo. Jacobs Journal of Otolaryngology 2(1), 026. Tabla 1, figura 5 y resultados en la escala visual analógica (EVA). El PDF de ResearchGate puede pedir acceso.',
      'https://www.researchgate.net/profile/Zourabichvili-Othar/publication/292995091_Jacobs_Journal_of_Otolaryngology/links/56b4e88508aebbde1a779f6a/Jacobs-Journal-of-Otolaryngology.pdf#page=6'],
    clorRegistro:['EudraCT · 2013-005521-23','Registro europeo del ensayo de pastillas con clorhexidina y lidocaína. Criterios de selección y objetivos.',
      'https://www.clinicaltrialsregister.eu/ctr-search/trial/2013-005521-23/DK'],
    angal:['ClinicalTrials.gov · NCT03095521','Pastillas. Personas sin dolor de garganta según la escala TSS y cambio de intensidad en la EVA al día 4.',
      'https://clinicaltrials.gov/study/NCT03095521?tab=results'],
    angalPro:['Sandoz · Protocolo de pastillas','Composición y diferencias de exposición entre los grupos. Ensayo abierto de no inferioridad.',
      'https://cdn.clinicaltrials.gov/large-docs/21/NCT03095521/Prot_000.pdf#page=35'],
    angalS:['ClinicalTrials.gov · NCT03095508','Espráis. Ausencia de dolor de garganta según la escala TSS y cambio en la EVA al día 4.',
      'https://clinicaltrials.gov/study/NCT03095508?tab=results'],
    angalSPro:['Sandoz · Protocolo de espráis','Composición de las dos fórmulas de pulverización y diseño del estudio.',
      'https://cdn.clinicaltrials.gov/large-docs/08/NCT03095508/Prot_000.pdf#page=11'],
    tripleUK:['McNally et al. · 2012','Pastilla triple del Reino Unido. Tabla 2 y apartado sobre el primer alivio al menos moderado. La cantidad de lidocaína difiere de la española.',
      'https://www.frontierspartnerships.org/journals/journal-of-pharmacy-pharmaceutical-sciences/articles/10.18433/j31309/pdf#page=6'],
    clorViral:['Cingi et al. · Faringitis de probable origen vírico','Espray de clorhexidina y bencidamina frente a placebo. Ambos grupos recibieron paracetamol. Dolor y calidad de vida.',
      sprayStudy.arms.viral.source],
    clorViralDatos:['Dolor en faringitis · Texto completo','Cingi et al., 2010. Medias y desviaciones del dolor en los resultados junto a la figura 1.',sprayStudy.arms.viral.paper],
    clorEstrep:['Cingi et al. · Estreptococo A','Clorhexidina y bencidamina como complemento de penicilina en faringoamigdalitis estreptocócica.',
      sprayStudy.arms.strep.source],
    clorEstrepDatos:['Salud general · Texto completo','Cingi et al., 2011. Tabla III sobre el estado de salud subjetivo en los días 3 y 7.',sprayStudy.arms.strep.paper],
    saliva:['Ferrer et al. · 2021','Ensayo aleatorizado en cinco hospitales españoles. ARN de SARS-CoV-2 en saliva tras enjuagues. La figura 5 compara los cambios respecto al inicio.',
      'https://www.nature.com/articles/s41598-021-03461-y'],
    salivaTabla:['Ferrer et al. · Tabla suplementaria 1','Valores publicados de 58 participantes con cuatro medidas válidas. Hay discrepancias de tiempos y porcentajes entre el artículo y este anexo.',
      'https://static-content.springer.com/esm/art%3A10.1038%2Fs41598-021-03461-y/MediaObjects/41598_2021_3461_MOESM2_ESM.pdf']
  });

  for (const r of base) {
    if(r.mols.some(m=>m==='cet'||m==='amc'))r.antiseptic=true;
  }
  const sinCausa='Sin separar por causa';
  const clor={
    id:'clorhexidina-lidocaina',group:'general',antiseptic:true,combo:true,a:lido,b:'Placebo',n:209,form:'Pastilla',
    cause:'Prueba rápida de estreptococo A negativa',question:'Dolor medio',
    summary:'Durante las dos primeras horas, el dolor bajó de media 3 mm más con la pastilla que con placebo en una escala de 100 mm. El intervalo incluye el cero. Se desconoce cuánto aporta la clorhexidina sola.',
    population:'209 adultos con faringitis de menos de 72 h, puntuación de McIsaac menor de 2 y prueba rápida de estreptococo A negativa. No se confirmó un virus. Se excluyeron los antibióticos en los 14 días previos.',
    measurement:'Mejoría del dolor en una escala visual de 100 mm. Para el promedio inicial se divide el área de cambio de cada grupo y su desviación entre 120 minutos. El resultado a las 2 h es una medición puntual distinta.',
    evidence:'Para el área de cambio del dolor se publicaron 1694,6 ± 1867,5 frente a 1339,7 ± 1660,3 mm·min (p = 0,09). La pastilla estudiada contenía 5 mg de dihidrocloruro de clorhexidina y 1 mg de hidrocloruro de lidocaína. Angistop tiene las mismas cantidades nominales. No se ha comprobado equivalencia entre marcas.',
    caveat:'Se toman los valores ± como desviaciones estándar y los tamaños del análisis completo (106 y 103) en las cinco mediciones de intensidad. Estimación sin ajuste por covariables ni por múltiples comparaciones. Hubo desviaciones de protocolo, entre ellas 17 por medicación concomitante prohibida. No se puede certificar un seguimiento sin antibióticos ni la eliminación de patógenos.',
    refs:['clorEnsayo','clorRegistro','ft90241'],cima:['90241'],mols:['chx','lid'],
    series:[
      {label:'Dolor medio',points:[mean('clor-AUC','Media 0–2 h',106,1694.6/120,1867.5/120,103,1339.7/120,1660.3/120,'mm',0)]},
      {label:'Dolor en cada control',axis:'Reducción del dolor (mm sobre 100)',description:'Cambio respecto al inicio en la escala de 100 mm al cumplirse dos horas y en el control del cuarto día. Son los mismos grupos y dos momentos distintos. El tiempo entre visitas no se observó de forma continua.',
        points:[mean('clor-2h','2 h',106,19.3,20,103,14,16.8,'mm',0),mean('clor-d4','Día 4',106,51.4,21,103,44,23.1,'mm',0)]},
      {label:'Dificultad al tragar',axis:'Reducción de la dificultad al tragar (mm sobre 100)',description:'Cambio en la dificultad para tragar respecto al inicio, en una escala de 100 mm. Se muestran las mediciones puntuales. Para el área acumulada se describen tiempos iniciales diferentes en los métodos y los resultados, por lo que no se modeló esa área.',
        points:[mean('clor-dis-2h','2 h',106,19.1,21.8,103,15.1,18.3,'mm',0),mean('clor-dis-d4','Día 4',106,46.5,21.8,103,40.9,23.7,'mm',0)]}
    ]
  };
  base.splice(base.findIndex(r=>r.id==='agregar'),0,clor);

  // Solo se reconstruyen recuentos cuando una única fracción del denominador
  // publicado reproduce exactamente el porcentaje redondeado a dos decimales.
  function recuento(n,pct){
    const matches=Array.from({length:n+1},(_,k)=>k).filter(k=>+(100*k/n).toFixed(2)===pct);
    if(matches.length!==1)throw Error('Recuento ambiguo en el registro de Angal');
    return matches[0];
  }
  for(const spray of [false,true]){
    const id=spray?'angal-s':'angal';
    const b=spray?'Clorhexidina + tetracaína':'Clorhexidina + tetracaína + vitamina C';
    const [n,aPct,nb,bPct]=spray?[114,89.47,115,75.65]:[115,84.35,112,73.21];
    const k=recuento(n,aPct),kb=recuento(nb,bPct);
    const difference=spray?'No se ha identificado esta pareja de espráis en la selección española.':'En CIMA se localizó la primera combinación en pastillas, pero no el comparador triple como medicamento fijo sin receta.';
    base.push({
      id,group:'foreign',antiseptic:true,combo:true,indirect:true,a:lido+(spray?' en espray':' en pastilla'),b,n:n+nb,
      form:spray?'Espray':'Pastilla',cause:sinCausa,question:'Sin dolor de garganta',
      scope:spray?'Espráis de otro mercado':'Comparador de otro mercado',
      summary:k+' de '+n+' frente a '+kb+' de '+nb+' estaban sin dolor en el día 4. Ambas fórmulas contenían clorhexidina. El ensayo carecía de placebo.',
      population:(spray?'229 adultos de 18 a 45 años.':'228 adultos de 18 a 45 años. En el resultado principal hubo datos de 227.')+' Ensayo aleatorizado abierto en Rusia con faringitis o amigdalitis de inicio reciente. Se excluyó el uso reciente de antibióticos y la imposibilidad de suspenderlos durante el ensayo. La causa no se separó por microorganismo.',
      measurement:'Ausencia del síntoma dolor de garganta según la evaluación clínica de la escala TSS al día 4, tras tres días de tratamiento. El criterio no exige que todos los síntomas o signos hayan desaparecido.',
      evidence:'El registro publicó '+String(aPct).replace('.',',')+' % y '+String(bPct).replace('.',',')+' %. Los recuentos se deducen del único par de enteros que reproduce esos porcentajes con los denominadores publicados. '+difference,
      caveat:'Estudio abierto de no inferioridad. Cambian las fórmulas y las condiciones de uso. La simulación es una comparación exploratoria sin ajuste. Ni esta diferencia ni las medias de dolor identifican el efecto de la clorhexidina sola, la hora de recuperación o la eliminación de la infección.',
      refs:spray?['angalS','angalSPro']:['angal','angalPro','ft90241'],cima:spray?[]:['90241'],
      mols:spray?['chx','lid','tet']:['chx','lid','tet','asc'],
      safety:'Son fórmulas de un ensayo extranjero. Evita combinar antisépticos o anestésicos locales para intentar reproducirlas.',
      series:[
        {label:'Sin dolor de garganta',points:[rate(id+'-tss','Día 4',n,k,nb,kb)]},
        {label:'Intensidad del dolor',description:'Reducción del dolor sobre 100 mm al día 4 según el paciente. Un cambio medio no indica cuántas personas quedaron sin dolor. '+(spray?'Análisis de los 229 participantes.':'Análisis por protocolo en 220 personas con medición disponible.'),
          points:[spray?mean('angal-s-eva','Día 4',114,64.76,16.29,115,65.84,18.36):mean('angal-eva','Día 4',113,66.38,17.60,107,66.99,18.03)]}
      ]
    });
  }
  base.push({
    id:'triple-uk',group:'foreign',antiseptic:true,combo:true,indirect:true,a:triple,b:'Placebo',n:125,
    scope:'Pastilla británica · 10 mg de lidocaína',form:'Pastilla',cause:sinCausa,question:'Dolor de garganta',
    summary:'La pastilla del ensayo llevaba 10 mg de hidrocloruro de lidocaína. Las pastillas españolas revisadas llevan 2 mg. La diferencia de dolor a las 2 h con la fórmula británica es incierta.',
    population:'190 adultos de 18 a 75 años con dolor de garganta en el Reino Unido. De ellos, 64 recibieron la fórmula triple y 62 el placebo. Faltó una medición de dolor a las 2 h en el primer grupo. El tercer brazo, de hexilresorcinol, no se usa en este cálculo.',
    measurement:'Descenso del dolor a las 2 h en una escala de 0 a 10. Se invierte el signo del contraste ajustado para que una diferencia positiva indique más alivio con la pastilla.',
    evidence:'Tabla 2. Contraste ajustado de −0,75 puntos, con IC del 95 % de −1,54 a 0,04 y p = 0,06. El error estándar se aproxima con la anchura del intervalo. El otro resultado, alivio al menos moderado en algún momento, responde a una pregunta distinta.',
    caveat:'El ensayo comparó la fórmula completa con placebo. No mide la ventaja de añadir lidocaína a los dos antisépticos ni la eficacia de la pastilla española. Tampoco se extrapola al espray.',
    safety:'La formulación del estudio difiere de la española. No sumes pastillas ni otros productos para igualar su composición.',
    refs:['tripleUK','ft63896','ft76950'],cima:['63896','76950'],mols:['amc','dcb','lid'],
    series:[
      {label:'Intensidad del dolor',points:[adj('triple-2h','2 h',.75,-.04,1.54,null,'/10',0)]},
      {label:'Alivio moderado o mayor',description:'Resultado secundario. Personas que llegaron a notar un alivio al menos moderado en algún momento durante las primeras 2 h. Incluye a quienes aún tenían dolor.',
        points:[rate('triple-alivio','Hasta 2 h',64,39,62,13)]}
    ]
  });
  // Se conservan las poblaciones separadas. El enlace anterior abre el ensayo
  // vírico, sin que la penicilina ni el desenlace del otro estudio se mezclen.
  for(const study of sprayStudy.studyIds){
    const data=sprayStudy.arms[study],viral=study==='viral';
    const group=viral?'viral':'bacterial',symptom=viral?'dolor':'malestar';
    const measurement='Puntuación de '+symptom+' de 0 a 10. Cero representa '+(viral?'ausencia de dolor':'el mejor estado de salud')+'. Se resta la media del espray a la del placebo.';
    const scope=(viral?'Probable origen vírico · Con paracetamol':'Estreptococo A · Con penicilina V')+' · Espray de otro país';
    const summary=viral?'Ambos grupos tomaron paracetamol. Se evaluó el dolor en personas de 17 a 81 años.':'Ambos grupos recibieron penicilina V. Se evaluó el malestar general, sin aislar el dolor de garganta.';
    const warning=viral?'El valor p del día 7 difiere del que se obtiene al comparar las medias de esa visita por separado. Los intervalos son exploratorios.':'La tabla III mide la salud general. La combinación se probó con antibiótico y se desconoce el resultado sin él.';
    const row={
      id:sprayStudy.rowIds[study],group,antiseptic:true,combo:true,indirect:true,sprayStudy:study,
      a:'Clorhexidina + bencidamina',b:'Espray placebo',form:'Espray',cause:data.title,n:data.n[0]+data.n[1],
      aliases:'Bencidamina + clorhexidina bencidamina y clorhexidina clorhexidina y bencidamina bencidamina clorhexidina clorhexidina bencidamina Cingi '+data.background,
      question:viral?'Alivio del dolor':'Mejoría general',scope,summary,
      population:'Ensayo en Turquía. '+data.note+(viral?' Los dos grupos tomaron paracetamol.':' Prueba rápida positiva para estreptococo A.'),
      measurement,evidence:warning+' Se excluyeron del análisis final 24 personas. El ensayo admitió menores y no publicó un cálculo exclusivo para adultos.',
      caveat:'La comparación con placebo no mide la eliminación del patógeno ni la ventaja de cambiar el cetilpiridinio. La correlación supuesta para la mejoría es 0,5 en la tabla. '+warning,
      safety:(viral?'':'El estreptococo A confirmado requiere antibiótico prescrito. ')+'No se identificó el espray combinado sin receta en España. Evita mezclar antisépticos.',
      refs:[...(viral?['clorViral','clorViralDatos']:['clorEstrep','clorEstrepDatos','cdc']),'antiseptic','euro'],
      mols:['chx','ben'],cima:[],
      series:[
        {label:viral?'Mejoría del dolor':'Mejoría del malestar',axis:'Disminución del '+symptom+' desde el inicio. Más es mejor.',
          description:'A la diferencia de '+symptom+' entre grupos se le descuenta la diferencia inicial. El cambio se calcula con las medias publicadas y su dispersión depende de la correlación supuesta.',
          points:sprayStudy.days.map(day=>sprayStudy.endpoint(study,day,sprayStudy.defaultRho))},
        {label:viral?'Dolor en cada visita':'Malestar en cada visita',axis:data.outcome+' en cada visita. Menos es mejor.',
          description:measurement,points:sprayStudy.days.map(day=>sprayStudy.endpoint(study,day))}
      ]
    };
    base.splice(base.findLastIndex(r=>r.group===group)+1,0,row);
  }
  const fichaLocal=(id,a,form,cima,mols,summary,evidence,extra={})=>{
    base.push({id,group:'catalog',antiseptic:true,catalog:true,combo:mols.length>1,a,form,cima,mols,summary,evidence,
      b:'',n:0,cause:'Sin comparación clínica aplicable',question:form,refs:cima.map(ficha),series:[],
      caveat:'Faltan datos comparables en adultos para cuantificar el tiempo hasta estar sin dolor o la eliminación del microorganismo con esta fórmula. La falta de estimación no equivale a un efecto nulo.',...extra});
  };
  fichaLocal('clorhexidina','Clorhexidina','Pastilla',['58035'],['chx'],
    'Deratin contiene clorhexidina como único principio activo. La indicación española es el alivio sintomático de infecciones leves de boca y garganta sin fiebre.',
    'No se localizó un ensayo apto de esta pastilla sola frente a placebo en adultos con anginas. La lidocaína de las pastillas estudiadas es un anestésico local. Sus resultados no se pueden trasladar a la clorhexidina sola.',
    {related:'clorhexidina-lidocaina',relatedText:'Ver el ensayo con lidocaína'});
  fichaLocal('clorhexidina-benzocaina',benz,'Pastilla',['12055','60342','44396'],['chx','bzo'],
    'Lizipaina, Garydol y Faringesic combinan clorhexidina y benzocaína para el alivio local y temporal de molestias leves sin fiebre.',
    'La cantidad de benzocaína varía entre presentaciones. Un ensayo de benzocaína sola o de clorhexidina con lidocaína no permite anticipar el efecto de estas pastillas.');
  fichaLocal('bucospray',benz+' en espray','Espray',['46501'],['chx','bzo'],
    'Bucospray combina benzocaína y clorhexidina para molestias bucofaríngeas leves con dolor y sin fiebre.',
    'En el nombre comercial, 15 mg/ml corresponden a benzocaína y 0,5 mg/ml a clorhexidina. El espray difiere en sal, concentración y forma de administración de las pastillas. Se evalúa por separado.');
  fichaLocal('angileptol',enox,'Pastilla',['64119','79995'],['chx','bzo','eno'],
    'Angileptol y Deratin Complex añaden enoxolona a la clorhexidina y la benzocaína. La indicación es sintomática y local para molestias leves sin fiebre.',
    'No se ha encontrado una comparación que permita medir cuánto aporta la enoxolona a la combinación en adultos con dolor de garganta. Sumar efectos estimados por separado sobrestimaría lo que se conoce.');
  fichaLocal('amc-espray',triple+' en espray','Espray',['85434'],['amc','dcb','lid'],
    'Farinstop Spray está indicado para el alivio local de infecciones leves de boca y garganta con dolor y sin fiebre.',
    'La pastilla británica del ensayo y este espray aportan cantidades diferentes de los componentes. No se asigna al espray el resultado de la pastilla.',{related:'triple-uk',relatedText:'Consultar la fórmula británica'});
  fichaLocal('amc-vitamina',amc+' + vitamina C','Pastilla',['57193'],['amc','dcb','asc'],
    'La presentación con vitamina C está autorizada para síntomas leves de boca y garganta sin fiebre.',
    'No se localizó una comparación que aislara la ventaja de añadir vitamina C a estos dos antisépticos para acelerar la desaparición de las anginas.',{related:'amccero',relatedText:'Ver la combinación sin vitamina C'});
  fichaLocal('resorborina',productos['45563'][0],'Solución bucofaríngea',['45563'],['res','tet','dex'],
    'Resorborina está indicada en adultos para aliviar la irritación, la inflamación leve y el dolor de boca y garganta.',
    'El efecto de la dexametasona oral en otros ensayos no representa el de esta solución local. En 3D se muestran solo los componentes con una estructura definida. El cloruro de benzalconio puede contener cadenas de distinta longitud.');
  fichaLocal('povidona','Povidona iodada bucal','Enjuague bucal',['88795'],[],
    'La ficha española de Betadine bucal menciona afecciones leves de la boca, mal aliento, afonía y ronquera. No incluye el tratamiento de la amigdalitis.',
    'Se mantiene como referencia de alcance. Los cambios de ARN en saliva de adultos con COVID-19 no miden dolor ni curación de las anginas. La povidona iodada es un complejo polimérico y no se representa como una única molécula.',
    {scope:'Fuera de indicación para anginas',aliases:'povidona yodada yodo povidona-yodo PVP-I'});
}
if(typeof module!=='undefined'&&module.exports)module.exports=incluirAntisepticos;
