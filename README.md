# Anginas en adultos · Alivio, resolución clínica e infección

> **Proyecto de prueba de Astra persistent.** Herramienta educativa con simulaciones exploratorias. No diagnostica, prescribe ni sustituye una valoración médica. No interrumpas ni retrases un tratamiento indicado por un profesional.

**[Abrir el panel interactivo](https://gnurub.github.io/anginas-astra-persistent/)** · [Antisépticos](https://gnurub.github.io/anginas-astra-persistent/#comparar/antisepticos) · [Bencidamina y clorhexidina](https://gnurub.github.io/anginas-astra-persistent/#infeccion/bencidamina-clorhexidina) · [Clorhexidina y lidocaína](https://gnurub.github.io/anginas-astra-persistent/#infeccion/clorhexidina) · [Clorhexidina en 3D](https://gnurub.github.io/anginas-astra-persistent/#moleculas/chx) · [ARN en saliva](https://gnurub.github.io/anginas-astra-persistent/#infeccion/antisepticos) · [Plazos de respuesta](https://gnurub.github.io/anginas-astra-persistent/#infeccion/plazos) · [Análisis sin antibióticos](https://gnurub.github.io/anginas-astra-persistent/#infeccion/sin-antibioticos) · [Método y fuentes](https://gnurub.github.io/anginas-astra-persistent/#metodo)

Para usarlo sin conexión, abre el panel y elige **Guardar HTML**. También puedes descargar [el archivo único](https://github.com/GNURub/anginas-astra-persistent/raw/refs/heads/main/docs/index.html) o abrir [docs/index.html](docs/index.html) en un navegador con JavaScript. Las simulaciones, los datos, los gráficos y las moléculas están integrados. Solo necesitas conexión para consultar las fuentes externas.

## Qué permite averiguar

El panel abre con una tabla de 31 filas, 18 de ellas sobre combinaciones. Hay 63 mediciones simulables en 21 filas. Las demás explican los límites del estudio o la indicación del medicamento. El filtro de antisépticos reúne 19 filas, nueve sobre clorhexidina. Algunas filas proceden del mismo ensayo y los tamaños de las muestras no se pueden sumar.

| Pregunta | Dato que responde a ella | Qué queda sin responder |
| --- | --- | --- |
| ¿Cuándo empieza el alivio? | Tiempo hasta percibir una mejora o un alivio importante en el [ensayo de flurbiprofeno](https://pmc.ncbi.nlm.nih.gov/articles/PMC6194974/). | Cuándo desaparece todo el dolor. |
| ¿Cuántas personas cumplieron un criterio de resolución clínica? | Tras 4 días, 63 de 118 con bencidamina y cetilpiridinio en pastilla y 18 de 57 con placebo. [Registro europeo](https://www.clinicaltrialsregister.eu/ctr-search/trial/2013-002970-32/results) y [publicación, p. 3](https://researchopenworld.com/wp-content/uploads/2021/03/JCRM-4-422.pdf#page=3). | Cuántos días se ganaron, si la mejoría se mantuvo y si todo el seguimiento transcurrió sin antibióticos. |
| ¿Cuántas tuvieron dolor cero sin antibacteriano registrado? | Para amilmetacresol y alcohol 2,4-diclorobencílico se pueden acotar los recuentos con los datos del [informe TH0705, p. 63](https://www.clinicaltrialsregister.eu/ctr-search/rest/download/result/attachment/2007-004375-19/2/22113#page=63) y de [McNally y colaboradores](https://pmc.ncbi.nlm.nih.gov/articles/PMC7202229/). | Qué habría pasado si nadie hubiera tomado antibióticos. |
| ¿Se elimina antes la bacteria o el virus? | Los estudios incluidos no permiten estimar ese efecto en anginas. La [ficha de la AEMPS](https://cima.aemps.es/cima/dochtml/ft/86116/FT_86116.html) indica que se desconoce la relevancia clínica de la actividad antiviral del cetilpiridinio en laboratorio. | El tiempo de eliminación del microorganismo o el fin del contagio. |

**La primera fila se eligió por el desenlace estudiado.** Exigía a la vez dolor cero, alivio completo y signos faríngeos mínimos. Era un objetivo terciario de un ensayo promovido por el fabricante, con medicación de rescate y sin separación por causa. Se excluyeron al inicio los antibióticos y la amigdalitis estreptocócica grave. En el resultado a siete días se contaron como resueltas las personas que ya lo estaban en el control anterior sin volver a examinarlas. Véanse el [protocolo](https://www.clinicaltrialsregister.eu/ctr-search/trial/2013-002970-32/SI) y el [informe de seguimiento, p. 6](https://webapi.krka.biz/media/uploads/en/kmf/pdf/septolete-total.pdf#page=6).

Los ensayos usan escalas, comparadores y plazos distintos. No se pueden ordenar los medicamentos por la cifra más alta. No hay un ganador demostrado para la curación más rápida. Los días de control del ensayo tampoco indican cuánto esperar antes de consultar.

## Bencidamina con clorhexidina

[Ver los dos días de seguimiento y los 32 escenarios](https://gnurub.github.io/anginas-astra-persistent/#infeccion/bencidamina-clorhexidina) · [Abrir el estudio con penicilina](https://gnurub.github.io/anginas-astra-persistent/#infeccion/bencidamina-clorhexidina/estreptococo)

La tabla tiene una fila por ensayo. Busca **bencidamina + clorhexidina** o elige **Antisépticos**. Cada detalle permite elegir el día, comparar las puntuaciones o sus cambios, variar la correlación supuesta y simular ensayos nuevos.

| Estudio | Tratamiento común | Mejoría adicional con el espray frente a placebo al día 3 | Al día 7 |
| --- | --- | --- | --- |
| [Faringitis de probable origen vírico](https://pubmed.ncbi.nlm.nih.gov/21086279/) · [Simulación del dolor](https://gnurub.github.io/anginas-astra-persistent/#comparar/clorhexidina-bencidamina) | Paracetamol | 1,81 puntos de dolor sobre 10 | 1,83 |
| [Estreptococo A](https://doi.org/10.1017/S0022215111000065) · [Simulación del malestar](https://gnurub.github.io/anginas-astra-persistent/#comparar/clorhexidina-bencidamina-estreptococo) | Penicilina V | 1,41 puntos de malestar general sobre 10 | 1,20 |

Las diferencias se obtienen restando la mejoría media del placebo a la del espray. Las dos escalas miden aspectos distintos. Los ensayos se hicieron en Turquía, admitieron menores y dejaron fuera del análisis final a 24 personas cada uno. En el estudio de probable origen vírico, el valor p publicado para el día 7 no coincide con una prueba simple de esa visita. Los intervalos son exploratorios.

El espray se comparó con placebo. Se desconoce si sustituir el cetilpiridinio por clorhexidina acorta las anginas o acelera la eliminación del patógeno. El [cruce de registros de CIMA](datos/espray-cima.json) no identificó un medicamento comercializado sin receta en España que reuniera ambos principios activos el 24 de diciembre de 2026. Evita mezclar productos para recrear el espray. La [ficha de la AEMPS](https://cima.aemps.es/cima/dochtml/ft/86116/FT_86116.html) desaconseja usar Septolete junto con otros antisépticos.

## Clorhexidina y otros antisépticos

En España hay pastillas de [clorhexidina sola](https://cima.aemps.es/cima/dochtml/ft/58035/FT_58035.html), [con lidocaína](https://cima.aemps.es/cima/dochtml/ft/90241/FT_90241.html), [con benzocaína](https://cima.aemps.es/cima/dochtml/ft/12055/FT_12055.html) y [con benzocaína y enoxolona](https://cima.aemps.es/cima/dochtml/ft/64119/FT_64119.html). El panel distingue también el [espray con benzocaína](https://cima.aemps.es/cima/dochtml/ft/46501/FT_46501.html). La indicación para aliviar síntomas no demuestra que se acorte la enfermedad.

- En el [ensayo de 209 adultos](https://www.researchgate.net/profile/Zourabichvili-Othar/publication/292995091_Jacobs_Journal_of_Otolaryngology/links/56b4e88508aebbde1a779f6a/Jacobs-Journal-of-Otolaryngology.pdf#page=6), la ventaja media de la pastilla de clorhexidina y lidocaína frente al placebo durante las primeras dos horas fue de **3,0 mm sobre 100**. El intervalo central del 95 % del modelo del efecto medio va de −1,1 a +7,0 mm. El [registro](https://www.clinicaltrialsregister.eu/ctr-search/trial/2013-005521-23/DK) y el artículo distinguen intensidad de dolor, dificultad al tragar y percepción de alivio. La combinación no permite aislar el efecto de la clorhexidina.
- La figura 5 informa de alivio completo a las dos horas en el 22,5 % con la combinación y el 7,9 % con placebo. Sus porcentajes no coinciden con los denominadores del análisis completo. Un [análisis de sensibilidad](https://gnurub.github.io/anginas-astra-persistent/#infeccion/clorhexidina) explora 15 hipótesis de respuesta bajo un supuesto de redondeo explícito. Ninguna se incorpora como observación al CSV clínico.
- En dos ensayos abiertos de [pastillas](https://clinicaltrials.gov/study/NCT03095521?tab=results) y [espráis](https://clinicaltrials.gov/study/NCT03095508?tab=results), ambos grupos recibieron clorhexidina junto con otros componentes. El panel identifica los comparadores de otros países. También diferencia la [pastilla triple británica](https://www.frontierspartnerships.org/journals/journal-of-pharmacy-pharmaceutical-sciences/articles/10.18433/j31309/pdf#page=6) de las [pastillas españolas con menos lidocaína](https://cima.aemps.es/cima/dochtml/ft/63896/FT_63896.html).
- Se revisaron otros productos, entre ellos [Resorborina](https://cima.aemps.es/cima/dochtml/ft/45563/FT_45563.html) y el [enjuague bucal de povidona iodada](https://cima.aemps.es/cima/dochtml/ft/88795/FT_88795.html). La ficha de este último no incluye la amigdalitis. Evita mezclar antisépticos o replicar las fórmulas de otros países.

El [análisis de ARN salival](https://gnurub.github.io/anginas-astra-persistent/#infeccion/antisepticos) usa datos de un [ensayo español de COVID-19 en adultos hospitalizados](https://www.nature.com/articles/s41598-021-03461-y). Compara por separado clorhexidina, cetilpiridinio y povidona iodada con agua. Los 18 intervalos de referencia del efecto medio incluyen cero. Las muestras son pequeñas y comparten el control. Un cambio de ARN en saliva no determina si se ha eliminado el virus de las amígdalas, si sigue siendo viable o si hay contagio.

## Seguridad y alcance

- El panel está orientado a adultos en España. Incluye estudios de distintos países y cuadros más amplios de dolor de garganta. Las filas sobre resfriado y faringitis sin signos bacterianos aportan evidencia indirecta para las anginas víricas. Es una selección de fuentes clínicas y oficiales, sin foros y sin pretensión de revisión sistemática.
- La faringitis **confirmada por estreptococo del grupo A** requiere tratamiento antibiótico prescrito. Los antibióticos no tratan los virus. Consulta la [guía clínica de los CDC](https://www.cdc.gov/group-a-strep/hcp/clinical-guidance/strep-throat.html).
- No combines ibuprofeno con flurbiprofeno u otros antiinflamatorios para el dolor. Comprueba los principios activos para evitar duplicidades. Consulta el [prospecto de flurbiprofeno](https://cima.aemps.es/cima/dochtml/p/72938/P_72938.html) y las [precauciones del panel](https://gnurub.github.io/anginas-astra-persistent/#seguridad).
- **Si te cuesta respirar o no puedes tragar saliva, llama al 112**. La dificultad para abrir la boca y el empeoramiento rápido son signos de alarma. [Información del NHS sobre amigdalitis](https://www.nhs.uk/conditions/tonsillitis/).
- El [catálogo local](datos/cima.json) recoge 26 medicamentos y 27 envases que figuraban en [CIMA](https://cima.aemps.es/cima/publico/home.html) como comercializados y sin receta el 24 de diciembre de 2026. La disponibilidad puede cambiar. Un mismo principio activo puede tener presentaciones con condiciones diferentes. Los nombres y concentraciones sirven para identificar productos. El panel no proporciona pautas de administración.

## Simulaciones propias

El [motor estadístico](src/simulador.js) trabaja con datos agregados. Separa la diferencia observada de la incertidumbre del efecto medio y de lo que podría ocurrir al repetir el ensayo. La semilla de referencia es `24122026`. Cada medición usa su propio flujo pseudoaleatorio reproducible.

- **Efecto medio.** 100.000 muestras por medición. Para proporciones se usa una distribución beta independiente por brazo con distribución inicial de Jeffreys. Para medias se supone normalidad, con varianza desconocida y distribución t de Student por brazo. Para contrastes ajustados se usa una aproximación normal a partir del error estándar publicado o reconstruido.
- **Ensayos virtuales.** 100.000 réplicas predictivas por medición. El tamaño inicial es de 100 participantes por grupo, salvo en contrastes ajustados, que conservan la precisión del estudio. Los resultados binarios usan una beta-binomial. La dispersión adicional representa variabilidad de muestreo. No incorpora cambios de población, sesgo de publicación, efectos adversos ni interacciones entre fármacos.
- **Espray de bencidamina con clorhexidina.** Los [32 escenarios](datos/espray.csv) reúnen los ocho contrastes de referencia ya presentes en el CSV general y otros 24 para explorar la correlación de las mediciones. Se calculan aparte los [límites de dolor cero](datos/espray-dolor-cero.csv) y los [límites por edad](datos/espray-edad.csv). No se conocen los recuentos reales de personas sin dolor ni el número exacto de menores.
- **Plazos.** Se simulan las respuestas nuevas entre controles de tres series acumulativas. Las personas que ya respondieron no vuelven a contarse como respuestas nuevas. Hay cuatro metas y dos distribuciones iniciales por serie. El momento exacto entre visitas queda desconocido.
- **Otros medicamentos.** Se enumeran 28 cruces posibles con antibacterianos sistémicos en TH0705 y, por separado, 234 cruces con [paracetamol de rescate](https://www.clinicaltrialsregister.eu/ctr-search/rest/download/result/attachment/2013-002970-32/1/12234) en el ensayo de bencidamina y cetilpiridinio. Cada supuesto conserva el denominador original y se simula por separado. Los extremos de estos cruces son límites aritméticos. No se atribuye una probabilidad a los supuestos.
- **Moléculas 3D.** Se generaron y optimizaron 2.304 geometrías iniciales de 18 estructuras aisladas con RDKit, ETKDGv3 y MMFF94s, a partir de [PubChem](https://pubchem.ncbi.nlm.nih.gov/). Se muestran hasta cuatro formas por molécula. Las energías relativas se comparan solo dentro de una misma estructura. No predicen actividad contra microorganismos, eficacia clínica o sinergia.

Los intervalos centrales del 95 % se calculan con los percentiles 2,5 y 97,5. El porcentaje de simulaciones que supera un umbral depende del modelo y del valor elegido. No es la probabilidad individual de curación. Consulta el [diccionario de datos](datos/README.md) para interpretar las descargas.

## Reproducir el proyecto

El HTML publicado ya está completo. Para reconstruirlo desde los datos incluidos solo hace falta Node.js. Para recalcular y contrastar los resultados estadísticos se utilizan Node.js y Python 3.10 o posterior, sin paquetes adicionales. Se comprobó con Node.js 26.1.0 y Python 3.14.6.

```sh
node src/calcular.js
node src/validar.js
python3 src/verificar_visitas.py
node src/construir.js
```

El último comando crea `Anginas.html` y la copia idéntica `docs/index.html` para GitHub Pages. Las comprobaciones contrastan momentos teóricos, cuantiles, proporciones predictivas y distribuciones de primera respuesta. Verifican los cálculos condicionados a las entradas. No validan clínicamente el modelo.

Para comprobar de forma opcional los 128 extremos de los intervalos del espray mediante integración numérica, ejecuta `python3 src/verificar_espray.py` en un entorno con SciPy. Se probó con SciPy 1.18.1. El verificador también comprueba las cotas por edad y los recuentos compatibles con dolor cero.

Para **recalcular las geometrías** de forma opcional, se usó Python 3.12.12 en un entorno separado. Puede haber diferencias numéricas según la versión y la plataforma. Después, vuelve a ejecutar las comprobaciones y la construcción.

```sh
python3.12 -m venv .venv
.venv/bin/python -m pip install rdkit==2026.9.3 numpy==2.5.5
.venv/bin/python src/moleculas.py
```

La comprobación opcional `python3 src/comprobar_cima.py` consulta la [API oficial de CIMA](https://cima.aemps.es/cima/resources/docs/CIMA_REST_API.pdf) y señala cambios sin editar la copia local. Necesita conexión. El navegador no ejecuta esta consulta.

Para probar la interfaz con [Playwright](https://playwright.dev/), instala los navegadores en el entorno de desarrollo y ejecuta las pruebas desde la raíz después de construir el archivo.

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium firefox webkit
node src/probar-panel.js chromium --completo
node src/probar-panel.js firefox --completo
node src/probar-panel.js webkit --completo
```

Las pruebas cargan el archivo local con la red desactivada. Otra prueba reproduce la carga de Pages con una respuesta local interceptada, corta la conexión y comprueba la descarga byte por byte. No se necesita un servidor local.

## Créditos y privacidad

Las fuentes se pueden consultar en [los ensayos](src/ensayos.js), [los antisépticos](src/antisepticos.js), [el recuento salival](src/saliva.js) y cada ficha. Los cálculos y resúmenes se incluyen en el repositorio. La tipografía Hanken Grotesk se distribuye con su [licencia SIL Open Font License 1.1](datos/FUENTE.txt).

El panel se ejecuta en el navegador, sin analítica ni envío de los filtros o cálculos. La versión web se aloja en GitHub Pages. Abrir la web, seguir un enlace externo o ejecutar la comprobación opcional de CIMA requiere contactar con el servicio correspondiente.
