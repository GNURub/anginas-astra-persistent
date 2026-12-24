/* Transcripción de resultados agregados. Los números de pacientes describen
   la muestra para el contraste y nunca se suman entre filas. */
const Estudios = (() => {
  const sources = {
    amb: ['Ambroxol · Estudio de fase III', 'Ensayo con pastillas duras de 20 mg. Tabla 1, resultados de dolor normalizado y desviaciones del protocolo. NCT03583658.', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6966982/'],
    ambreg: ['ClinicalTrials.gov · NCT03583658', 'Participantes de al menos 18 años. Se excluyeron los casos con indicios de faringitis bacteriana.', 'https://clinicaltrials.gov/study/NCT03583658'],
    ambmeta: ['Chenot et al. · 2014', 'Revisión de cinco ensayos anteriores de pastillas de ambroxol. Pequeña ventaja media frente al placebo durante las primeras 3 h y limitaciones en los datos publicados.', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3975147/'],
    ambft: ['AEMPS · Ambroxol en pastilla', 'Alivio sintomático del dolor de garganta. Precauciones ante fiebre alta y erupciones cutáneas. Secciones 4 y 5.', 'https://cima.aemps.es/cima/dochtml/ft/80208/FT_80208.html'],
    juan: ['BePaiR · 2023', 'Bencidamina sola en espray o en pastilla. Tabla 2, análisis por protocolo. Los tiempos se cuentan de modo diferente en cada grupo.', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10063282/'],
    juanf: ['AEMPS · Bencidamina en pastilla', 'Ficha técnica, apartado 5.1. Tiempo medio hasta la disolución antes de empezar a contar los minutos.', 'https://cima.aemps.es/cima/dochtml/ft/66467/FT_66467.html'],
    adenda: ['TH0705 · Adenda de 2014', 'Diferencias entre la pastilla activa y el placebo que pudieron afectar al enmascaramiento. Apartado 9.1.1.', 'https://www.clinicaltrialsregister.eu/ctr-search/rest/download/result/attachment/2007-004375-19/2/22117#page=14'],
    resumen: ['EudraCT · Sinopsis KKL072012', 'Variables de dolor y de resolución clínica, que se incluyó como objetivo terciario.', 'https://www.clinicaltrialsregister.eu/ctr-search/rest/download/result/attachment/2013-002970-32/1/12148'],
    resol: ['EudraCT · Tabla de resolución', 'Resultados clínicos finales de los grupos A, B y C. El panel compara la pastilla C con el placebo A.', 'https://www.clinicaltrialsregister.eu/ctr-search/rest/download/result/attachment/2013-002970-32/1/12262'],
    srm: ['EudraCT · Paracetamol de rescate', 'Tabla %SRM al finalizar el seguimiento. Lo tomaron 17 de 118 en el grupo C y 12 de 57 en el grupo A. No se publica el cruce individual con la resolución clínica.', 'https://www.clinicaltrialsregister.eu/ctr-search/rest/download/result/attachment/2013-002970-32/1/12234'],
    boh: ['Boh et al. · 2021', 'Seguimiento del ensayo 2013-002970-32. Resolución tras 4 y 7 días, visitas a los días 5 y 8 del estudio.', 'https://researchopenworld.com/wp-content/uploads/2021/03/JCRM-4-422.pdf#page=3'],
    krka: ['Informe del promotor · Seguimiento', 'Explica cómo se contabilizaron las resoluciones del primer control en la visita final.', 'https://webapi.krka.biz/media/uploads/en/kmf/pdf/septolete-total.pdf#page=6'],
    proto: ['EudraCT · Protocolo 2013-002970-32', 'Selección en adultos y exclusiones iniciales, apartado E.4.', 'https://www.clinicaltrialsregister.eu/ctr-search/trial/2013-002970-32/SI'],
    th: ['TH0705 · Tabla 11.4.14', 'Informe clínico original, p. 63. Alivio completo y dolor cero. Uso de rescate en la p. 65. Análisis menos estricto en la p. 74.', 'https://www.clinicaltrialsregister.eu/ctr-search/rest/download/result/attachment/2007-004375-19/2/22113#page=63'],
    threg: ['EudraCT · 2007-004375-19', 'Registro, informe y adenda del estudio de amilmetacresol y alcohol 2,4-diclorobencílico.', 'https://www.clinicaltrialsregister.eu/ctr-search/trial/2007-004375-19/results'],
    full: ['ClinicalTrials.gov · NCT01049334', 'Resultado 13. Escala de alivio a las dos horas, categoría de alivio completo. Un ensayo distinto del de 122 adultos.', 'https://clinicaltrials.gov/study/NCT01049334?tab=results'],
    antiseptic: ['AEMPS · Bencidamina y cetilpiridinio', 'Ficha técnica, secciones 4.4, 4.5 y 5.1. La actividad antiviral en laboratorio no tiene una relevancia clínica establecida.', 'https://cima.aemps.es/cima/dochtml/ft/86116/FT_86116.html'],
    lozenge: ['AEMPS · Amilmetacresol y alcohol 2,4-diclorobencílico', 'Ficha técnica, indicación para molestias leves sin fiebre y comienzo del alivio, secciones 4.1 y 5.1.', 'https://cima.aemps.es/cima/dochtml/ft/56418/FT_56418.html'],
    gra: ['Graham et al. · 1990', 'Estudio clínico sobre eliminación de rinovirus en secreciones y analgésicos comunes. Es un resfriado, no una amigdalitis confirmada.', 'https://pubmed.ncbi.nlm.nih.gov/2172402/'],
    jef: ['Jefferies et al. · 2016', 'Paracetamol frente a placebo en gripe, con tratamiento antiviral de base en ambos brazos. No se demostró una reducción de la excreción viral.', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4738455/'],
    idsa: ['IDSA · Faringitis por estreptococo A', 'Los síntomas pueden ceder espontáneamente aunque siga existiendo riesgo de complicaciones. El tratamiento dirigido depende del diagnóstico.', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7108032/'],
    bou: ['Boureau et al. · 1999', 'Dolor al tragar con ibuprofeno o paracetamol. Tablas II y III, p. 5. Ensayo francés de 113 adultos.', 'https://link.springer.com/article/10.2165/00044011-199917010-00001'],
    bouText: ['Boureau et al. · Texto de consulta', 'Copia del artículo, con los valores por hora y los resultados acumulados.', 'https://www.academia.edu/37914311/Evaluation_of_Ibuprofen_vs_Paracetamol_Analgesic_Activity_Using_a_Sore_Throat_Pain_Model'],
    sch: ['Schachtel et al. · 1988', 'Ibuprofeno, paracetamol y placebo en 120 adultos con faringoamigdalitis. Ambos analgésicos superaron al placebo y el ibuprofeno mostró mayor alivio global.', 'https://pubmed.ncbi.nlm.nih.gov/3197368/'],
    lala: ['Lala et al. · 2000', 'Excluido de los cálculos por posible solapamiento. Las muestras y los resultados acumulados de sus tablas 2 y 3 coinciden con los de Boureau.', 'https://www.ajol.info/index.php/eamj/article/download/46696/33086#page=3'],
    voel: ['Voelker et al. · 2016', 'Solo el estudio 2, tablas 1 y 2, de dolor de garganta. Se usó el resultado acumulado a 1 h. Se excluyeron los datos de dolor dental.', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4740515/#Tab2'],
    flu: ['Schachtel et al. · 2018', 'Alivio importante con flurbiprofeno frente a placebo. Tabla 2, figuras 2 y 4. Registro NCT01986361.', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6194974/'],
    she: ['Shephard et al. · 2015', 'Otros dos ensayos, 402 adultos. Con y sin estreptococo A/C observaron mayor alivio de la intensidad del dolor con flurbiprofeno frente a placebo durante las primeras horas. Es otra medida del dolor.', 'https://pubmed.ncbi.nlm.nih.gov/25296661/'],
    rad: ['Radkova et al. · 2017', 'Flurbiprofeno en pastilla frente a pulverización. Tabla 1 y apartado de resultados a 2 h según cultivo.', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5505534/'],
    euro: ['Registro europeo · EudraCT 2013-002970-32', 'Bencidamina y cetilpiridinio. Contrastes ajustados C frente a A de 1 a 3 h y participantes que respondieron en las tres mediciones.', 'https://www.clinicaltrialsregister.eu/ctr-search/trial/2013-002970-32/results'],
    amc: ['McNally et al. · 2010', 'Amilmetacresol y alcohol 2,4-diclorobencílico. Tabla 2 y apartado de medicación concomitante para el recuento de antibacterianos sistémicos.', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7202229/'],
    thai: ['Sritananuwat et al. · 2025', 'Comparación de ibuprofeno solo y con pastillas de amilmetacresol y alcohol 2,4-diclorobencílico. Tablas 1 y 2.', 'https://doi.org/10.1093/ijpp/riaf050'],
    little: ['Little et al. · 2013', 'Tabla 2. Aconsejar alternar dos analgésicos en infecciones respiratorias diversas no demostró ventaja global. Población mixta, incluidos menores. Solo aporta contexto.', 'https://www.bmj.com/content/347/bmj.f6041'],
    cold: ['Kim et al. · Cochrane 2015', 'Antiinflamatorios para el resfriado. Análisis 2.1, p. 32 del PDF. Medias, desviaciones y tamaños de cada grupo para la irritación de garganta.', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10040208/'],
    win: ['Winther y Mygind · 2001', 'Síntomas de resfriado natural en 80 adultos. El panel utiliza la irritación de garganta acumulada durante 3 días.', 'https://pubmed.ncbi.nlm.nih.gov/11554655/'],
    spe: ['Sperber et al. · 1992', 'Resfriado por rinovirus en adultos. El panel utiliza la irritación de garganta acumulada en 5 días.', 'https://pubmed.ncbi.nlm.nih.gov/1317694/'],
    bach: ['Bachert et al. · 2005', 'En una infección respiratoria febril de probable causa vírica, disminuir la fiebre no implicó una ventaja demostrada para el dolor de garganta.', 'https://pubmed.ncbi.nlm.nih.gov/16154478/'],
    sacyl: ['Sacyl · Faringoamigdalitis aguda', 'Orientación clínica en adultos, diagnóstico y tratamiento del dolor.', 'https://www.saludcastillayleon.es/portalmedicamento/es/estrategias-programas/antimicrobianos/revision-guias-sacyl-pran-proa.ficheros/1447717-Faringoamigdalitisaguda.pdf'],
    pran: ['PRAN · Atención primaria', 'Recomendaciones para la prescripción de antimicrobianos en personas adultas.', 'https://resistenciaantibioticos.es/sites/default/files/2022-04/recomendaciones_prescripcion_antimicrobiana_en_ap_adultos.pdf#page=4'],
    cdc: ['CDC · Estreptococo del grupo A', 'Diagnóstico mediante pruebas y tratamiento de la faringitis estreptocócica del grupo A confirmada.', 'https://www.cdc.gov/group-a-strep/hcp/clinical-guidance/strep-throat.html'],
    nice: ['NICE · Guía NG84', 'Para el dolor o la fiebre, la guía contempla paracetamol o, si es adecuado, ibuprofeno. Las pastillas medicinales suelen ofrecer una pequeña reducción del dolor.', 'https://www.nice.org.uk/guidance/ng84/chapter/recommendations#self-care'],
    osa: ['Osakidetza · Dolor de garganta', 'Autocuidados y señales de alarma en adultos.', 'https://www.osakidetza.euskadi.eus/webosk00-oesenfc/es/contenidos/informacion/osk_osaesk_recomendacion_garga/es_def/index.shtml'],
    nhs: ['NHS · Cuándo ir a urgencias', 'Dificultad para respirar, incapacidad para tragar y otros signos de alarma.', 'https://www.nhs.uk/symptoms/sore-throat/'],
    tons: ['NHS · Amigdalitis', 'Cuándo buscar atención inmediata ante dificultad para hablar, abrir la boca, tragar o respirar.', 'https://www.nhs.uk/conditions/tonsillitis/'],
    urg: ['Osakidetza · Emergencias', 'Teléfono de emergencias en España.', 'https://www.osakidetza.euskadi.eus/emergencias-informacion-al-ciudadano/webosk00-emecon/es/'],
    pc: ['PubChem · Estructuras de partida', 'Identificadores, fórmulas moleculares y conectividad. En cada modelo se indica el registro utilizado.', 'https://pubchem.ncbi.nlm.nih.gov/'],
    rd: ['RDKit · Conformaciones', 'Documentación de la generación de geometrías ETKDG y de la minimización de energía con MMFF.', 'https://www.rdkit.org/docs/GettingStartedInPython.html#working-with-3d-molecules'],
  };
  const labels = {
    '80208':['Ambroxol en pastilla','Bucoxon 20 mg','Consulta si empeoras, tienes fiebre alta o los síntomas duran más de 3 días. Si aparece una erupción progresiva, con o sin ampollas o lesiones en mucosas, suspende el uso y busca atención médica de inmediato.'],
    '77753':['Bencidamina en espray','Juanolgar 0,51 mg/pulsación','Para irritación dolorosa sin fiebre. Consulta si empeoras, aparece fiebre o los síntomas persisten 2 días. Precaución con asma o alergia a antiinflamatorios.'],
    '66467':['Bencidamina en pastilla','Juanolgar 3 mg','Consulta si empeoras, aparecen fiebre u otros síntomas o no mejoras en 3 días. Consulta antes si tienes asma o alergia a antiinflamatorios.'],
    '78529':['Ibuprofeno','Ibudol 400 mg','Dolor y fiebre. Consulta antes si tienes úlcera o sangrado digestivo previo, enfermedad renal, tomas anticoagulantes o estás embarazada. Evita otros antiinflamatorios.'],
    '66204':['Paracetamol','Gelocatil 1 g','Dolor y fiebre. Comprueba los antigripales para evitar duplicarlo. Consulta si tienes enfermedad hepática o consumo elevado y habitual de alcohol.'],
    '72938':['Flurbiprofeno en pastilla','Strefen 8,75 mg','Consulta antes si tienes amigdalitis o sospechas infección bacteriana. No lo combines con ibuprofeno, naproxeno ni otros antiinflamatorios de este grupo. Puede ocultar síntomas.'],
    '79428':['Flurbiprofeno en espray','Strefen Spray 8,75 mg/dosis','Consulta antes ante amigdalitis o sospecha de infección bacteriana. No lo sumes a otro antiinflamatorio ni a otra forma de flurbiprofeno.'],
    '86116':['Bencidamina + cetilpiridinio','Septolete 3 mg/1 mg','Consulta si hay fiebre, síntomas nuevos o no mejoras en 3 días. No añadas otros antisépticos. Evítalo con alergia a salicilatos o a otros antiinflamatorios.'],
    '56418':['Amilmetacresol + alcohol 2,4-diclorobencílico','Strepsils miel y limón','Solo para síntomas leves de boca y garganta sin fiebre. No lo mezcles con otros antisépticos de boca o garganta.'],
    '89654':['Ibuprofeno + paracetamol','Antidol Dual 500 mg/200 mg','Combinación fija para adultos. El prospecto incluye el dolor de garganta y destaca el dolor que no cede con un solo componente. No añadas paracetamol, ibuprofeno ni otro antiinflamatorio.'],
    '83348':['Naproxeno sódico','Actromadol 660 mg','Liberación modificada, de 18 a 65 años. No equivale al régimen del ensayo. Evítalo si tienes antecedentes de asma o hemorragia digestiva. No mezcles antiinflamatorios.'],
    '2011':['Ácido acetilsalicílico','Aspirina 500 mg','El ensayo utilizó otra presentación de liberación rápida. El prospecto español excluye antecedentes de asma y advierte del riesgo de sangrado. No mezcles antiinflamatorios.']
  };
  const mean = (id,time,n,m,s,nb,mb,sb,unit='mm',ref=10,invert=false) =>
    ({kind:'mean',id,time,unit,ref,invert,a:{n,mean:m,sd:s},b:{n:nb,mean:mb,sd:sb}});
  const rate = (id,time,n,k,nb,kb) => ({kind:'rate',id,time,unit:'pp',ref:10,a:{n,events:k},b:{n:nb,events:kb}});
  const adj = (id,time,d,l,h,se,unit='mm',ref=10) => ({kind:'adjusted',id,time,d,ci:[l,h],
    se:se||((h-l)/(2*1.959963984540054)),derived:!se,unit,ref});
  const general = 'Sin separar por causa';
  const base = [
    {
      id:'resol',group:'zero',combo:true,a:'Bencidamina + cetilpiridinio',b:'Placebo',n:175,form:'Pastilla',cause:general,
      question:'Resolución clínica',summary:'Tras 4 días, el 53,4 % cumplía el criterio de resolución frente al 31,6 % con placebo. No se midió cuándo desapareció la infección.',
      population:'175 adultos de 18 a 65 años con faringoamigdalitis, de un ensayo de 291. Se comparan la pastilla y el placebo. Al inicio se excluyó a quienes tomaban antibióticos y a quienes tenían amigdalitis estreptocócica grave. El dolor inicial era de al menos 60/100.',
      measurement:'Se exigieron simultáneamente dolor cero sobre 100, alivio completo y una puntuación de signos faríngeos de 0 o 1 sobre 10. Se revisó tras 4 y 7 días, sin medir el momento exacto.',
      caveat:'Objetivo terciario de un ensayo promovido por el fabricante. Los que mejoraron por completo al primer control se contaron como resueltos al cierre sin volver a examinarlos. Se permitió paracetamol de rescate (17/118 frente a 12/57). No se acredita que todo el seguimiento fuera sin antibióticos.',
      evidence:'Los recuentos tras 4 días proceden de las salidas por resolución en el periodo 2 y coinciden con los porcentajes del artículo. La tabla del registro aporta las cifras finales. No acredita que se eliminara un virus o bacteria.',
      refs:['euro','resol','srm','boh','krka','proto','resumen','antiseptic'],cima:['86116'],mols:['ben','cet'],
      series:[{label:'Resolución clínica',axis:'Resolución clínica registrada (%)',points:[
        rate('resol-4','4 días',118,63,57,18),rate('resol-7','7 días',118,105,57,38)]}]
    },
    {
      id:'amccero',group:'zero',combo:true,a:'Amilmetacresol + alcohol 2,4-diclorobencílico',b:'Pastilla sin fármaco',n:298,form:'Pastilla',cause:general,
      question:'Dolor cero',summary:'Al final del tercer día, 19 de 148 personas frente a 3 de 150 declararon alivio completo y dolor cero. No se demostró esa ventaja en las primeras 24 h.',
      population:'310 adultos aleatorizados, 155 por grupo. El número con respuesta registrada cambia en cada visita. No se precisó la causa de la infección.',
      measurement:'Alivio completo y dolor exactamente cero en el momento de la visita. El final de los días 2 y 3 no significa exactamente 48 y 72 h.',
      caveat:'Hubo paracetamol de rescate y algunas personas usaron antibacterianos sistémicos. El efecto exclusivo sin antibióticos es desconocido. El sabor pudo influir en la identificación de la pastilla.',
      evidence:'Se usa el criterio estricto del informe clínico TH0705, p. 63. La publicación posterior permitió dolor de hasta 1/10. Sus porcentajes son mayores y no equivalen a estar sin dolor. Las respuestas de distintas visitas no se suman.',
      refs:['th','threg','amc','adenda','lozenge'],cima:['56418'],mols:['amc','dcb'],
      series:[{label:'Dolor cero en la visita',axis:'Alivio completo y dolor cero (%)',start:3,points:[
        {...rate('cero-fin1','Fin día 1',147,0,152,0),ref:0},{...rate('cero-24','24 h',149,1,151,0),ref:0},
        {...rate('cero-fin2','Fin día 2',147,5,150,1),ref:0},rate('cero-fin3','Fin día 3',148,19,150,3)]},
        {label:'Al menos una vez',description:'En algún momento del seguimiento se registraron simultáneamente dolor cero y alivio completo. Que sucediera una vez no implica que se mantuviera. No se alcanzó la mediana de tiempo hasta la desaparición.',points:[rate('cero-alguna','Hasta día 3',155,21,155,3)]}]
    },
    {
      id:'flucero',group:'zero',a:'Flurbiprofeno',b:'Placebo',n:204,form:'Pastilla',cause:general,
      question:'Alivio completo',summary:'A las 2 h nadie marcó alivio completo en ninguno de los dos grupos. Sí hubo alivio parcial. Cero casos observados no significa que sea imposible.',
      population:'204 adultos con faringitis, 102 por grupo. Sin separación por causa en este resultado. Este ensayo es distinto del de 122 adultos.',
      measurement:'A las 2 h se preguntó cuánto se había aliviado el dolor en una escala de seis categorías. Aquí se cuenta solo la categoría máxima, alivio completo.',
      caveat:'La ausencia de casos hace que el modelo sea sensible a la distribución inicial. Es una medición puntual y no informa de la duración de la enfermedad.',
      evidence:'Resultado secundario 13 del registro. En ambos grupos se publicó un 0 % de alivio completo. No se confunde con el alivio importante, que puede ser parcial.',
      refs:['full','flu'],cima:['72938'],mols:['flu'],
      series:[{label:'Alivio completo',points:[{...rate('cero-flu','2 h',102,0,102,0),ref:0}]}]
    },
    {
      id:'oral',group:'general',a:'Ibuprofeno',b:'Paracetamol',n:113,form:'Comprimidos',cause:general,
      question:'Dolor al tragar',summary:'Mayor alivio medio con ibuprofeno en este ensayo. Ambos analgésicos han mostrado alivio frente a placebo.',
      population:'113 adultos con faringoamigdalitis y dolor moderado o intenso. Francia, 19 a 61 años. No se separaron virus y bacterias.',
      measurement:'Reducción respecto al inicio, en una escala visual de 100 mm. El promedio combina las seis mediciones horarias, no solo la última.',
      caveat:'El dolor medio inicial era de 76,6 frente a 73,3 mm. Se usan cambios brutos sin corregir diferencias iniciales. Siete participantes recibieron antibióticos en las tres primeras horas. A las 48 h no se demostró diferencia en la puntuación clínica. No establece cuál es más seguro.',
      evidence:'Ibuprofeno 400 mg frente a paracetamol 1.000 mg en el estudio. La tabla III aporta la suma de las seis reducciones y su desviación. Para obtener el promedio se dividen ambas por seis.',
      refs:['bou','bouText','sch','lala'],cima:['78529','66204'],mols:['ibu','par'],
      series:[
        {label:'Dolor al tragar',axis:'Reducción del dolor en mm',points:[
          mean('dolor-prom','Media 1–6 h',57,151.7/6,102.2/6,56,77.1/6,68/6),
          ...[[12.5,16.2,4.2,8],[22.4,19.5,10.9,14.3],[29.2,19.4,15.5,14.9],[30,19.3,17.3,15.2],[28.9,20.5,15.2,12.6],[28.8,22.1,14,14.3]].map(([m,s,b,t],i)=>mean('dolor-'+(i+1),(i+1)+' h',57,m,s,56,b,t))
        ]},
        {label:'Dificultad al tragar',axis:'Reducción de la dificultad en mm',points:[
          mean('tragar-prom','Media 1–6 h',57,147.2/6,106/6,56,84.6/6,82.6/6),
          ...[[11.8,14.9,5.1,9.8],[21.5,20,12.4,15.1],[28.8,21.1,17,15.9],[29.2,20.2,18.5,17.4],[27.8,21.1,16.3,16.4],[28,22.7,15.4,18.5]].map(([m,s,b,t],i)=>mean('tragar-'+(i+1),(i+1)+' h',57,m,s,56,b,t))
        ]}
      ]
    },
    {
      id:'par',group:'general',a:'Paracetamol',b:'Placebo',n:106,form:'Comprimidos',cause:general,
      question:'Dolor acumulado en 1 h',summary:'Hubo más alivio durante la primera hora con paracetamol que con placebo.',
      population:'Adultos jóvenes con dolor de garganta e infección respiratoria alta. De 177 participantes se comparan los 70 de paracetamol con los 36 de placebo.',
      measurement:'Suma de las diferencias de intensidad respecto al inicio ponderadas por tiempo (SPID). Unidades de la escala visual de 100 mm por horas. No es el dolor en el minuto 60.',
      caveat:'Resultado secundario de un ensayo centrado en el tiempo hasta el alivio. No se confirmó la causa. Comparte participantes con la fila de ácido acetilsalicílico.',
      evidence:'Estudio 2 de Voelker. Paracetamol 1.000 mg de estudio. Se usó la primera hora para evitar una desviación inusual publicada a las 2 h.',
      refs:['voel','sch'],cima:['66204'],mols:['par'],
      series:[{label:'Alivio acumulado',points:[mean('par-placebo','0–1 h',70,16.1,14.6,36,4.2,8.6,'mm·h',5)]}]
    },
    {
      id:'flu',group:'general',a:'Flurbiprofeno',b:'Placebo',n:122,form:'Pastilla',cause:general,
      question:'Alivio importante',summary:'A las 3 h más participantes habían notado un alivio que consideraban importante con la pastilla activa.',
      population:'122 adultos con dolor de garganta. Edad media de 19,5 años. La muestra incluye a las 42 personas con estreptococo A o C que se muestran en la vista bacteriana.',
      measurement:'Proporción que alcanzó un alivio importante, según el propio participante, antes de terminar el plazo. Las diferencias se expresan en puntos porcentuales (pp).',
      caveat:'Asignación desigual, 101 frente a 21. El estudio fue financiado por el fabricante. El análisis del subgrupo bacteriano no aporta participantes independientes.',
      evidence:'Flurbiprofeno 8,75 mg frente a una pastilla de placebo. Para el alivio importante a tres horas se restan del total las 22 y 11 personas sin el evento. El primer alivio, aunque fuera leve, se registró por separado a los 30 y 60 minutos.',
      refs:['flu','she'],cima:['72938'],mols:['flu'],
      series:[{label:'Alivio importante',axis:'Participantes con alivio importante (%)',start:2,points:[
        rate('flu-30','30 min',101,32,21,4),rate('flu-60','1 h',101,67,21,9),rate('flu-180','3 h',101,79,21,10)]},
        {label:'Primer alivio',axis:'Participantes con algún alivio (%)',description:'Se cuenta a quienes ya habían percibido el primer alivio antes de finalizar el plazo. No tenía que ser importante ni completo.',points:[
          rate('flu-primer-30','30 min',101,86,21,14),rate('flu-primer-60','1 h',101,98,21,16)]}]
    },
    {
      id:'ben-via',group:'general',a:'Bencidamina en espray',b:'Bencidamina en pastilla',n:355,form:'Dos presentaciones',cause:general,
      question:'Alivio al menos leve',summary:'El 91,4 % frente al 90,6 % notó algún alivio. El reloj de la pastilla empezó después de disolverse, unos 9 minutos después de tomarla. No se puede comparar la rapidez desde la toma.',
      population:'355 de 363 adultos en un ensayo abierto de dolor de garganta agudo. Se usó el análisis principal por protocolo. Ambas formas tenían principio activo y no hubo placebo.',
      measurement:'Se contó el alivio al menos leve en el control de 2 minutos. Se cronometró desde la pulverización o desde la disolución completa de la pastilla, que tardó de media 9,12 minutos.',
      evidence:'La tabla 2 recoge 159 de 174 adultos con espray frente a 164 de 181 con pastilla. El ensayo evaluó la no inferioridad del espray. La simulación describe la diferencia de proporciones y no vuelve a probar la no inferioridad.',
      caveat:'Estudio abierto financiado por el fabricante. El protocolo del ensayo no equivale a la pauta del espray español. El alivio leve no exige dolor cero y no indica erradicación.',
      refs:['juan','juanf'],cima:['77753','66467'],mols:['ben'],
      series:[{label:'Al menos algo de alivio',points:[{...rate('ben-via-2','2 min*',174,159,181,164),ref:0}]}]
    },
    {
      id:'ben',group:'general',combo:true,a:'Bencidamina + cetilpiridinio',b:'Placebo',n:175,form:'Pastilla',cause:general,
      question:'Dolor de garganta',summary:'La pastilla combinada alivió más que el placebo a 1 h. El ensayo no aisló el efecto de cada ingrediente.',
      population:'175 adultos de dos de los tres grupos del estudio europeo. Se comparan la pastilla de prueba (118) y el placebo (57). En total participaron 291 adultos.',
      measurement:'Diferencia ajustada en la reducción del dolor en una escala visual de 100 mm. A 1 h se midió el resultado principal. Las medidas a 2 y 3 h fueron secundarias.',
      caveat:'No se confirmó si la causa era vírica o bacteriana. La comparación se hizo frente a placebo y no frente a otra combinación o a un analgésico oral. Estudio patrocinado por el fabricante.',
      evidence:'Bencidamina hidrocloruro 3 mg y cloruro de cetilpiridinio 1 mg. Análisis por intención de tratar, grupo C frente al A. Se usa el contraste ajustado publicado, no la resta de las medias crudas.',
      refs:['euro'],cima:['86116'],mols:['ben','cet'],
      series:[{label:'Dolor de garganta',axis:'Ventaja ajustada en mm',points:[
        adj('ben-1','1 h',23.114,16.788,29.44,3.213),adj('ben-2','2 h',20.556,14.028,27.084,3.316),adj('ben-3','3 h',15.774,9.654,21.893,3.109)]},
        {label:'Respuesta mantenida',description:'Proporción con una reducción de al menos 13 mm en cada medición a 1, 2 y 3 h. Es la definición del ensayo. La diferencia se mide en puntos porcentuales.',points:[rate('ben-resp','1, 2 y 3 h',118,70,57,16)]}]
    },
    {
      id:'amc',group:'general',combo:true,a:'Amilmetacresol + alcohol 2,4-diclorobencílico',b:'Pastilla sin fármaco',n:310,form:'Pastilla',cause:general,
      question:'Dolor de garganta',summary:'La combinación alivió más que una pastilla sin fármaco a las 2 h. El ensayo no separa el efecto de los dos ingredientes.',
      population:'310 adultos aleatorizados, 155 por grupo, con dolor de garganta por una infección respiratoria alta. Entre 147 y 154 por grupo aportaron datos según la visita.',
      measurement:'Diferencia ajustada en la reducción del dolor en una escala de 0 a 10. Se tomó como principal la medición a las 2 h. Los resultados posteriores incluyen dosis repetidas.',
      caveat:'No se confirmó un origen vírico. Hubo participación de la industria. Las visitas al final de cada día no equivalen a un número exacto de horas desde la primera toma.',
      evidence:'Amilmetacresol 0,6 mg y alcohol 2,4-diclorobencílico 1,2 mg (AMC/DCBA). A las 2 h las reducciones ajustadas fueron 2,06 y 0,85 puntos. Error estándar aproximado a partir del IC publicado.',
      refs:['amc'],cima:['56418'],mols:['amc','dcb'],
      series:[{label:'Dolor de garganta',axis:'Ventaja ajustada en puntos sobre 10',points:[
        adj('amc-2','2 h',1.21,.82,1.59,null,'/10',1),adj('amc-f1','Fin día 1',.83,.46,1.21,null,'/10',1),adj('amc-24','24 h',1.25,.82,1.69,null,'/10',1),adj('amc-f2','Fin día 2',1.45,.96,1.93,null,'/10',1),adj('amc-f3','Fin día 3',1.87,1.34,2.4,null,'/10',1)]}]
    },
    {
      id:'agregar',group:'general',combo:true,a:'Ibuprofeno + pastilla AMC/DCBA',b:'Ibuprofeno solo',n:67,form:'Comprimido y pastilla',cause:'Baja probabilidad de estreptococo',
      question:'¿Aporta algo la pastilla?',summary:'Añadir la pastilla no demostró mayor alivio. A las 2 h el dolor bajó 2,13 puntos con la combinación y 2,12 con ibuprofeno solo, sobre 10.',
      population:'68 adultos aleatorizados en Tailandia. Se analizaron 33 con la combinación y 34 con ibuprofeno solo. Puntuación McIsaac de 0–1. No hubo confirmación virológica.',
      measurement:'Reducción del dolor en una escala de 0 a 10. Ambas ramas recibieron ibuprofeno. La pastilla añadida contenía amilmetacresol y alcohol 2,4-diclorobencílico.',
      caveat:'Ensayo abierto y pequeño. La dispersión marcada como desviación estándar no concuerda con la prueba de las medias iniciales. Sin datos individuales no se puede resolver la discrepancia. Solo se muestran resultados observados.',
      evidence:'En ninguna de las cinco mediciones de las primeras 6 h se demostró una diferencia entre los grupos. La ausencia de una diferencia significativa no prueba equivalencia.',
      refs:['thai'],cima:['78529','56418'],mols:['ibu','amc','dcb'],series:[],
      measured:{axis:'Reducción del dolor sobre 10',times:['15 min','30 min','1 h','2 h','6 h'],a:[.42,1.33,1.87,2.13,2.78],b:[.44,.91,1.59,2.12,2.96],p:[.84,.13,.42,.39,.77]}
    },
    {
      id:'dual',group:'general',combo:true,a:'Ibuprofeno + paracetamol',b:'Un componente solo',n:null,form:'Combinación fija',cause:'Sin contraste directo utilizable',
      question:'¿Es mejor tomar ambos?',summary:'La presentación fija existe en España. No se encontró una comparación directa fiable que demostrara superioridad para el dolor de anginas en adultos.',
      population:'El ensayo de Little incluyó infecciones respiratorias diversas y menores. Estudió el consejo de alternar los dos analgésicos, no el comprimido combinado.',
      measurement:'Se evaluaron síntomas globales entre los días 2 y 4. El estudio no midió de forma aislada el efecto del comprimido combinado en la faringoamigdalitis adulta.',
      caveat:'No se suman los efectos de dos ensayos independientes. No se puede inferir sinergia ni seguridad de esa suma.',
      evidence:'El prospecto español incluye el dolor de garganta. Que esté autorizado para ese uso no establece una ventaja sobre los componentes por separado.',
      refs:['little'],cima:['89654'],mols:['ibu','par'],series:[]
    },
    {
      id:'aas',group:'general',a:'Ácido acetilsalicílico',b:'Paracetamol',n:141,form:'Liberación rápida',cause:general,
      question:'Dolor acumulado en 1 h',summary:'Este ensayo no permitió distinguir cuál de los dos alivió más durante la primera hora.',
      population:'71 adultos con ácido acetilsalicílico de liberación rápida y 70 con paracetamol. Comparten ensayo con la comparación de paracetamol y placebo.',
      measurement:'Reducción acumulada y ponderada por tiempo durante la primera hora en la escala visual de 100 mm (SPID).',
      caveat:'Estudio patrocinado por la industria. La presentación y la cantidad estudiadas no deben trasladarse al envase español. El contraste con paracetamol no demuestra equivalencia.',
      evidence:'Estudio 2 de Voelker, resultado secundario en dolor de garganta. La población era mayoritariamente joven. No se utilizaron resultados de cirugía dental.',
      refs:['voel'],cima:['2011','66204'],mols:['aas','par'],
      series:[{label:'Alivio acumulado',points:[mean('aas-par','0–1 h',71,15,12.6,70,16.1,14.6,'mm·h',5)]}]
    },
    {
      id:'vir-amb',group:'viral',a:'Ambroxol',b:'Placebo',n:388,form:'Pastilla',cause:'Faringitis sin signos bacterianos, sin virus confirmado',
      question:'Alivio relativo',summary:'No se demostró que esta formulación aliviara más que el placebo durante las primeras 3 h. Los ensayos anteriores con otro tipo de pastilla sí observaron una ventaja pequeña.',
      population:'388 adultos con faringitis aguda de 390 aleatorizados en Sudáfrica. Se excluyeron síntomas que sugiriesen causa bacteriana. No se confirmó la presencia de un virus. El protocolo prohibía antibióticos y otros analgésicos.',
      measurement:'Se ponderó por tiempo el cambio en el dolor y se dividió por el dolor inicial y la duración (SPID normalizado). Se invirtió el signo y se multiplicó por 100 para expresar el alivio medio en puntos relativos. Un valor de 100 sería alivio completo durante el periodo. No es el porcentaje de personas sin dolor.',
      evidence:'194 por grupo tras excluir dos registros sin puntuación inicial. El cambio normalizado medio fue −0,386 con ambroxol y −0,366 con placebo. Se utilizaron las medias y desviaciones publicadas sin ajuste. La comparación ajustada tampoco fue concluyente (p = 0,443).',
      caveat:'33 participantes usaron algún medicamento prohibido por el protocolo. No se puede verificar la ausencia total de antibióticos. El sabor y los excipientes de las pastillas duras pudieron influir. Los estudios de otras formulaciones se dan como contexto. No se asume que el producto español sea idéntico al del ensayo.',
      refs:['amb','ambreg','ambmeta','ambft'],cima:['80208'],mols:['amb'],
      series:[{label:'Alivio relativo al dolor inicial',points:[mean('amb-3','0–3 h',194,38.6,25.9,194,36.6,24.3,'rel',0)]}]
    },
    {
      id:'vir-nap',group:'viral',a:'Naproxeno',b:'Placebo',n:79,form:'Oral',cause:'Resfriado por rinovirus',
      question:'Irritación de garganta',summary:'No se observó una ventaja clara frente a placebo. Es evidencia indirecta de resfriado por rinovirus, no de amigdalitis vírica confirmada.',
      population:'79 adultos evaluables con resfriado por rinovirus. Se comparan 39 con naproxeno y 40 con placebo. No se seleccionaron por amigdalitis.',
      measurement:'Irritación de garganta acumulada durante 5 días. A menos puntos, menos síntomas. La diferencia de alivio se calcula restando la puntuación del grupo activo a la del placebo.',
      caveat:'El régimen estudiado no coincide con la presentación española de liberación modificada. No se puede extrapolar el resultado a ese envase ni a otros virus.',
      evidence:'Medias extraídas del análisis 2.1 de la revisión Cochrane. El resultado corresponde a la garganta, no al resto de síntomas del resfriado.',
      refs:['cold','spe'],cima:['83348'],mols:['nap'],
      series:[{label:'Irritación acumulada',points:[mean('nap-rino','5 días',39,3.1,3.2,40,3.6,3.2,'pt',0,true)]}]
    },
    {
      id:'vir-ibu',group:'viral',a:'Ibuprofeno',b:'Placebo',n:80,form:'Oral',cause:'Resfriado de causa probable',
      question:'Irritación de garganta',summary:'El ensayo de resfriado no mostró una diferencia clara en la irritación de garganta. Se desconoce el agente causal.',
      population:'80 adultos con resfriado natural. El estudio no seleccionó por amigdalitis ni confirmó qué virus estaba presente.',
      measurement:'Irritación o dolor de garganta, de 0 a 3 cada día, acumulado durante 3 días. Menos puntos significa menos irritación. Se calcula placebo menos ibuprofeno.',
      caveat:'La población, el plazo y la variable son distintos de los del ensayo que midió dolor al tragar en la faringoamigdalitis. No se pueden combinar los dos resultados.',
      evidence:'Análisis 2.1 de Cochrane. Se modeliza la puntuación de irritación de garganta, no un índice de fiebre ni de síntomas globales.',
      refs:['cold','win','bach'],cima:['78529'],mols:['ibu'],
      series:[{label:'Irritación acumulada',points:[mean('ibu-resfriado','3 días',38,3.3,2.7,42,3,2.1,'pt',0,true)]}]
    },
    {
      id:'bac-flu',group:'bacterial',a:'Flurbiprofeno',b:'Placebo',n:42,form:'Pastilla',cause:'Estreptococo A o C',
      question:'Alivio importante',summary:'28 de 34 frente a 5 de 8 alcanzaron alivio importante en 3 h. Con solo ocho personas en el grupo placebo, el resultado es impreciso.',
      population:'Subgrupo con cultivo positivo para estreptococo del grupo A o C, incluido en el ensayo general de 122 adultos. No representa todas las causas bacterianas.',
      measurement:'Porcentaje que notó un alivio importante en las primeras 3 h. El resultado compara síntomas. El ensayo no mide eliminación de la bacteria ni prevención de complicaciones.',
      caveat:'Subgrupo pequeño, con p = 0,34 en la comparación publicada. Al confirmarse el estreptococo recibieron antibióticos. Otros ensayos encontraron alivio en escalas de intensidad. Esas escalas y este desenlace binario no son intercambiables.',
      evidence:'Figura 4 y tabla 2. Los porcentajes de 82,4 % y 62,5 % corresponden a 28 de 34 y 5 de 8. Son las mismas personas que forman parte de la fila general de flurbiprofeno.',
      refs:['flu','she','cdc'],cima:['72938'],mols:['flu'],
      series:[{label:'Alivio importante',points:[rate('flu-ac','3 h',34,28,8,5)]}]
    },
    {
      id:'bac-via',group:'bacterial',a:'Flurbiprofeno en pastilla',b:'Flurbiprofeno en espray',n:22,form:'Dos presentaciones',cause:'Estreptococo A o C',
      question:'Dolor de garganta',summary:'En este subgrupo no se puede establecer cuál de las dos presentaciones alivia más.',
      population:'22 de los 411 adultos analizados según el protocolo dieron positivo para estreptococo A o C. Nueve recibieron la pastilla y trece el espray.',
      measurement:'Reducción de intensidad del dolor a las 2 h en una escala de 100 mm. Los dos grupos recibieron el mismo principio activo.',
      caveat:'Análisis exploratorio con pocas personas y sin grupo de placebo solo. No equivale a comparar el fármaco con ningún tratamiento.',
      evidence:'El ensayo comparó dos formas de flurbiprofeno de 8,75 mg. Se usan exclusivamente las reducciones y desviaciones del subgrupo con cultivo positivo.',
      refs:['rad','cdc'],cima:['72938','79428'],mols:['flu'],
      series:[{label:'Dolor de garganta',points:[mean('flu-via','2 h',9,44.2,24.83,13,36.5,20.89)]}]
    }
  ];
  const extend = typeof module !== 'undefined' && module.exports ? require('./antisepticos.js') : incluirAntisepticos;
  extend({base,sources,labels,mean,rate,adj});
  return {base,sources,labels};
})();
if (typeof module !== 'undefined' && module.exports) module.exports=Estudios;
