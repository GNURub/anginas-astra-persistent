# Datos del panel de anginas

**Proyecto de prueba de Astra persistent.** Estadísticas agregadas y simulaciones exploratorias para adultos. No se incluyen historias clínicas. Las comparaciones conservan la definición, el plazo y la población de su ensayo de origen.

## Archivos de entrada

| Archivo | Contenido |
| --- | --- |
| [Comparaciones](comparaciones.json) | Exportación de [ensayos.js](../src/ensayos.js) y [antisepticos.js](../src/antisepticos.js). `base` contiene las 31 filas. `refs` de cada fila enlaza con `sources`. `labels` identifica los registros españoles por número de autorización. |
| [CIMA](cima.json) | Selección de la [AEMPS](https://cima.aemps.es/cima/publico/home.html). Los números de registro identifican medicamentos. Los códigos nacionales de `presentaciones` identifican envases concretos comercializados. |
| [Estructuras](pubchem.json) | Identificadores CID, fórmulas moleculares y SMILES de [PubChem](https://pubchem.ncbi.nlm.nih.gov/). Los cambios de forma química o estereoquímica se documentan en [moleculas.py](../src/moleculas.py). |

Las filas del primer archivo se dividen en series de resultados y puntos de medida. Cada punto tiene un identificador estable, plazo, unidad y umbral. El grupo A es la primera opción del panel. El B es su comparador. Estas letras internas no tienen que coincidir con las del registro fuente. En EudraCT 2013-002970-32 se compara el grupo C del registro con el grupo A del registro.

- `rate` usa eventos y denominador por grupo. Un cero explícito es una observación. Una medición ausente nunca se sustituye por cero.
- `mean` usa media, desviación estándar y tamaño por grupo. `invert` invierte el signo si una puntuación menor favorece a la primera opción.
- `adjusted` usa la diferencia ajustada, su error estándar y el intervalo publicado. `derived` marca errores estándar aproximados a partir de los límites publicados.
- Las series vacías se conservan cuando falta información suficiente para simular una comparación. En ese caso, `n: 0` significa que no se asigna un tamaño muestral a una estimación.
- `antiseptic` selecciona la vista de antisépticos. `catalog` distingue las fichas españolas sin contraste modelado. `indirect` indica una fórmula o comparador distinto de la referencia española en esta ampliación. `sprayStudy` identifica los ensayos del espray combinado por separado. El valor `viral` indica faringitis de probable origen vírico y `strep` corresponde a estreptococo A confirmado. Un enlace de CIMA identifica un producto relacionado y no implica equivalencia entre marcas.

## Resultados reproducibles

Los CSV clínicos están en UTF-8 con marca de orden de bytes, separador de punto y coma y coma decimal. Los JSON usan punto decimal. No se deben sumar participantes de distintas filas o visitas.

| Archivo | Unidad de cada fila o entrada |
| --- | --- |
| [Hipótesis de clorhexidina y lidocaína](clorhexidina-escenarios.csv) | Una de las 15 hipótesis sobre el alivio completo a las dos horas. Son supuestos condicionales. |
| [ARN salival CSV](saliva.csv) · [JSON](saliva.json) | Un contraste de un enjuague frente al agua. Se combinan tres opciones, tres controles y dos umbrales para obtener 18 estimaciones dependientes entre sí. |
| [Resultados CSV](resultados.csv) · [JSON](resultados.json) | Una de las 63 mediciones. La tabla presenta la diferencia observada o ajustada y el intervalo simulado del efecto medio. El detalle se abre en el modo de ensayos virtuales. |
| [Espray de bencidamina y clorhexidina CSV](espray.csv) · [JSON](espray.json) | Un contraste de los 32 escenarios, con sus supuestos y resultados. Hay ocho que figuran también en el CSV general. |
| [Límites de dolor cero](espray-dolor-cero.csv) | Cuatro intervalos de recuentos compatibles, uno por grupo y visita de seguimiento en el ensayo de probable origen vírico. |
| [Sensibilidad por edad](espray-edad.csv) | 124 pares de límites para la diferencia en adultos, con 62 supuestos por día sobre el número de menores. |
| [Cruce de medicamentos de CIMA](espray-cima.json) | Consultas por principio activo y números de registro de medicamentos sin receta comercializados el 24 de diciembre de 2026. Abarca todas las vías únicamente para comprobar coincidencias. |
| [Visitas](visitas.json) | Una serie de respuestas acumulativas con una distribución inicial determinada. Cada meta contiene el número de réplicas en que se alcanzó por primera vez en cada control. El último elemento de cada lista cuenta las que no llegaron a la meta. |
| [Antibacterianos CSV](sensibilidad.csv) · [JSON](sensibilidad.json) | Cada uno de 28 solapamientos posibles entre la respuesta estricta hasta el tercer día y el uso de antibacterianos sistémicos en TH0705. |
| [Rescate CSV](rescate.csv) | Cada uno de 234 solapamientos posibles entre la resolución clínica tras cuatro días y el uso registrado de paracetamol de rescate durante el seguimiento de EudraCT 2013-002970-32. |
| [Energías](energias.csv) | Un inicio de optimización de una estructura. Este CSV usa coma como separador y punto decimal. El estado cero indica convergencia. La energía relativa solo se compara dentro de la misma molécula. |
| [Geometrías](conformaciones.json) | Átomos, enlaces, coordenadas en ångströms, energías en kcal/mol, semillas y supuestos de las formas visibles en el visor. |

### Cómo interpretar una fila

En `resultados.json`, `t` resume la distribución del efecto medio y `r` las réplicas de un ensayo. `observed` es el contraste del estudio. `interval` contiene los cuantiles 0,025 y 0,975 de la simulación correspondiente. `over0` y `overRef` son fracciones entre cero y uno que superan estrictamente cero o el umbral ilustrativo. Los empates no cuentan como superación. Los umbrales no son recomendaciones ni mínimos clínicamente validados.

En [la primera comparación](https://www.clinicaltrialsregister.eu/ctr-search/trial/2013-002970-32/results), la diferencia es `100 × (63/118 − 18/57)`, unos 21,81 puntos porcentuales. La simulación del efecto medio da un intervalo creíble central de 6,16 a 35,94 puntos. La distribución predictiva para dos grupos nuevos de 100 personas da un intervalo central de 1 a 41 puntos. Se trata de dos preguntas distintas. Ninguna mide eliminación microbiológica.

Las unidades se conservan por desenlace. `pp` significa puntos porcentuales, `mm` mide dolor sobre 100 mm y `mm·h` representa un área de alivio ponderado por tiempo. `/10` indica una escala sobre diez. `pt` denota puntuación acumulada de irritación y `rel` expresa puntos de alivio relativo al dolor inicial.

### Clorhexidina, dolor y dificultad al tragar

En el [ensayo frente a placebo](https://www.researchgate.net/profile/Zourabichvili-Othar/publication/292995091_Jacobs_Journal_of_Otolaryngology/links/56b4e88508aebbde1a779f6a/Jacobs-Journal-of-Otolaryngology.pdf#page=6) se toman las cifras «±» como desviaciones estándar. Para `clor-AUC` se dividen tanto las medias del área como sus desviaciones entre 120 minutos. El resultado representa la ventaja media durante las dos primeras horas. Se publicaron también valores puntuales a las dos horas y al día 4 para dolor y dificultad al tragar. El análisis no simula el área de dificultad al tragar porque el artículo da dos inicios distintos para el periodo. Se mantienen los tamaños del análisis completo, 106 y 103. Se estiman contrastes sin ajuste por covariables.

La figura 5 da cuatro porcentajes de alivio por grupo. El código de [sensibilidad](../src/sensibilidad.js) examina todos los denominadores enteros hasta los totales originales. Si cada porcentaje es una proporción simple redondeada a una décima, con las cuatro categorías excluyentes y exhaustivas, solo encajan 23, 32, 41 y 6 respuestas sobre 102 en el grupo de la pastilla y 8, 28, 52 y 13 sobre 101 con placebo. Se trata de una reconstrucción condicional. Asignando entre 0 y 4 respuestas completas adicionales al primer grupo y entre 0 y 2 al segundo se obtienen 15 supuestos, con los denominadores originales. El rango resultante de 12,0 a 17,7 pp describe las posibilidades aritméticas y es diferente de los intervalos modelados de cada hipótesis.

En los registros de [pastillas](https://clinicaltrials.gov/study/NCT03095521?tab=results) y [espráis](https://clinicaltrials.gov/study/NCT03095508?tab=results) se publicaron los denominadores y porcentajes sin dolor al día 4. En cada caso existe un único numerador entero compatible con el redondeo a dos decimales. Se obtienen 97/115 frente a 82/112 y 102/114 frente a 87/115. La mejoría de intensidad se analiza por separado y puede usar otra población de análisis. El tiempo medio hasta la desaparición de los síntomas solo está disponible en subconjuntos, con seguimiento limitado, y no se extrapola a quienes permanecen enfermos.

### Espray de bencidamina y clorhexidina

[Modelo y datos de partida](../src/espray.js) · [Verificación numérica](../src/verificar_espray.py) · [Vista interactiva](https://gnurub.github.io/anginas-astra-persistent/#infeccion/bencidamina-clorhexidina)

Los tamaños de grupo finales se aplican a cada visita. En la [faringitis de probable origen vírico](https://pubmed.ncbi.nlm.nih.gov/21086279/) se transcribieron las medias y desviaciones del dolor del texto junto a la figura 1. Participaron personas de 17 a 81 años y ambos grupos tomaron paracetamol. En el [ensayo de estreptococo A](https://doi.org/10.1017/S0022215111000065) se usó la tabla III, que mide la salud general en una escala de 0 (mejor) a 10 (peor). Ambos grupos recibieron penicilina V. Los estudios admitieron menores y cada uno dejó fuera del análisis a 24 personas.

En cada visita se contrasta la puntuación del placebo menos la del espray. Para comparar la mejoría, se resta a esa cifra la diferencia inicial entre grupos. Con desviaciones s₀ y s₁, la desviación del cambio es √(s₀² + s₁² − 2ρs₀s₁). Como la correlación no está publicada se consideran siete supuestos comunes a las dos ramas, de −1 a 1. El valor inicial de 0,5 es ilustrativo. Las visitas se analizan de forma independiente y el modelo normal no trunca la escala individual.

Dos estudios por dos visitas por ocho cálculos dan 32 escenarios. Cada escenario utiliza 100.000 muestras del efecto medio y 100.000 réplicas, con semilla de base 24122026. Solo los ocho contrastes de puntuación final o cambio con ρ = 0,5 entran en la tabla general. El verificador opcional usa SciPy para integrar por separado las distribuciones t. En el ensayo de probable origen vírico, el artículo informa de p = 0,002 al día 7, mientras que la prueba de Welch simple para esa visita da un valor mucho menor. Se describen medidas repetidas y no hay datos individuales para resolver la discrepancia.

**Dolor cero.** Con n participantes, media m, desviación s y k ceros, la suma de cuadrados cumple (n−1)s² ≥ nkm²/(n−k). Se permiten desviaciones por redondeo de 0,005 y se aplica el límite superior de la escala. Se verifica la factibilidad de cada recuento en una escala continua de 0 a 10 y se comprueba que el entero siguiente excede la dispersión publicada.

**Edad.** Para k menores en una rama de n participantes, la media adulta puede apartarse de la global como máximo s√((n−1)k/(n(n−k))). Se aplican también las restricciones de la escala y el redondeo. La edad mínima de 17 años en ambos sexos implica al menos dos menores. El límite superior conservador de 63 se deduce de la varianza por sexo y el umbral de 18 años. Cada escenario contempla todos los repartos posibles entre los dos grupos. Las cotas son por visita y no representan intervalos de confianza, recuentos reales ni estimaciones para la población española.

### Recuento de ARN en saliva

Los [recuentos](../src/saliva.js) proceden de la [tabla suplementaria 1](https://static-content.springer.com/esm/art%3A10.1038%2Fs41598-021-03461-y/MediaObjects/41598_2021_3461_MOESM2_ESM.pdf) de [Ferrer y colaboradores](https://www.nature.com/articles/s41598-021-03461-y). Se incluyeron los brazos A, C, D y E, con 44 de las 58 personas con cuatro medidas válidas. Las comparaciones utilizan siempre el mismo grupo de agua. El quinto brazo, de peróxido de hidrógeno, queda fuera de la selección. Los resultados se refieren a adultos hospitalizados por COVID-19. No se presupone que padecieran anginas.

Se contó si cada medición era como máximo el 50 % o el 10 % del valor inicial, usando los números en notación científica como cantidades pese a la etiqueta «Log» del anexo. Se conservó el orden de las columnas. La figura 5 del artículo asigna 30, 60 y 120 minutos y el anexo 15, 30 y 60. Para la reducción del 50 % en la última columna, los 6/9 de povidona y 5/11 de cetilpiridinio no coinciden con el 65 % y 59 % del texto. No se usan estos porcentajes como si fueran recuentos exactos.

El [verificador opcional](../src/verificar_anexo.py) reproduce los 18 recuentos a partir del PDF original sin almacenar los registros individuales. Requiere `pdftotext` de Poppler. Desde la raíz del proyecto, ejecuta `python3 src/verificar_anexo.py ruta-a-la-tabla.pdf` con la ruta del documento descargado.

### Qué se sabe cuando faltan datos individuales

Si hay `u` personas con una respuesta y `v` que usaron otro medicamento entre `n` participantes, la intersección puede estar entre `max(0, u + v − n)` y `min(u, v)`. Para cada entero compatible se resta esa intersección a `u`, manteniendo el denominador `n`. Se repite independientemente en cada grupo y se cruzan los posibles recuentos.

- En [TH0705](https://www.clinicaltrialsregister.eu/ctr-search/rest/download/result/attachment/2007-004375-19/2/22113#page=63) se registraron 21 y 3 respuestas estrictas sobre 155 personas por grupo. Los [recuentos de antibacterianos sistémicos](https://pmc.ncbi.nlm.nih.gov/articles/PMC7202229/) son 6 y 8, incluidos quienes ya los utilizaban al principio. Resultan 7 × 4 combinaciones enteras posibles.
- En el ensayo de la pastilla de bencidamina y cetilpiridinio se registraron 63 y 18 resoluciones sobre 118 y 57 personas. La [tabla de rescate](https://www.clinicaltrialsregister.eu/ctr-search/rest/download/result/attachment/2013-002970-32/1/12234) recoge 17 y 12 usuarios. Resultan 18 × 13 combinaciones enteras posibles.

Los intervalos de cada escenario dependen de la suposición concreta. Las combinaciones no reciben pesos ni se promedian. El modelo no identifica el efecto causal de suspender un tratamiento ni la secuencia individual entre medicación y alivio.
