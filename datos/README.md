# Datos del panel de anginas

**Proyecto de prueba de Astra persistent.** Estadísticas agregadas y simulaciones exploratorias para adultos. No se incluyen historias clínicas. Las comparaciones conservan la definición, el plazo y la población de su ensayo de origen.

## Archivos de entrada

| Archivo | Contenido |
| --- | --- |
| [Comparaciones](comparaciones.json) | Exportación de [ensayos.js](../src/ensayos.js). `base` contiene las 17 filas. `refs` de cada fila enlaza con `sources`. `labels` identifica los registros españoles por número de autorización. |
| [CIMA](cima.json) | Selección de la [AEMPS](https://cima.aemps.es/cima/publico/home.html). Los números de registro identifican medicamentos. Los códigos nacionales de `presentaciones` identifican envases concretos comercializados. |
| [Estructuras](pubchem.json) | Identificadores CID, fórmulas moleculares y SMILES de [PubChem](https://pubchem.ncbi.nlm.nih.gov/). Los cambios de forma química o estereoquímica se documentan en [moleculas.py](../src/moleculas.py). |

Las filas del primer archivo se dividen en series de resultados y puntos de medida. Cada punto tiene un identificador estable, plazo, unidad y umbral. El grupo A es la primera opción del panel. El B es su comparador. Estas letras internas no tienen que coincidir con las del registro fuente. En EudraCT 2013-002970-32 se compara el grupo C del registro con el grupo A del registro.

- `rate` usa eventos y denominador por grupo. Un cero explícito es una observación. Una medición ausente nunca se sustituye por cero.
- `mean` usa media, desviación estándar y tamaño por grupo. `invert` invierte el signo si una puntuación menor favorece a la primera opción.
- `adjusted` usa la diferencia ajustada, su error estándar y el intervalo publicado. `derived` marca errores estándar aproximados a partir de los límites publicados.
- Las series vacías se conservan cuando falta información suficiente para simular una comparación.

## Resultados reproducibles

Los CSV clínicos están en UTF-8 con marca de orden de bytes, separador de punto y coma y coma decimal. Los JSON usan punto decimal. No se deben sumar participantes de distintas filas o visitas.

| Archivo | Unidad de cada fila o entrada |
| --- | --- |
| [Resultados CSV](resultados.csv) · [JSON](resultados.json) | Una de las 44 mediciones. La tabla presenta la diferencia observada o ajustada y el intervalo simulado del efecto medio. El detalle se abre en el modo de ensayos virtuales. |
| [Visitas](visitas.json) | Una serie de respuestas acumulativas con una distribución inicial determinada. Cada meta contiene el número de réplicas en que se alcanzó por primera vez en cada control. El último elemento de cada lista cuenta las que no llegaron a la meta. |
| [Antibacterianos CSV](sensibilidad.csv) · [JSON](sensibilidad.json) | Cada uno de 28 solapamientos posibles entre la respuesta estricta hasta el tercer día y el uso de antibacterianos sistémicos en TH0705. |
| [Rescate CSV](rescate.csv) | Cada uno de 234 solapamientos posibles entre la resolución clínica tras cuatro días y el uso registrado de paracetamol de rescate durante el seguimiento de EudraCT 2013-002970-32. |
| [Energías](energias.csv) | Un inicio de optimización de una estructura. Este CSV usa coma como separador y punto decimal. El estado cero indica convergencia. La energía relativa solo se compara dentro de la misma molécula. |
| [Geometrías](conformaciones.json) | Átomos, enlaces, coordenadas en ångströms, energías en kcal/mol, semillas y supuestos de las formas visibles en el visor. |

### Cómo interpretar una fila

En `resultados.json`, `t` resume la distribución del efecto medio y `r` las réplicas de un ensayo. `observed` es el contraste del estudio. `interval` contiene los cuantiles 0,025 y 0,975 de la simulación correspondiente. `over0` y `overRef` son fracciones entre cero y uno que superan estrictamente cero o el umbral ilustrativo. Los empates no cuentan como superación. Los umbrales no son recomendaciones ni mínimos clínicamente validados.

En [la primera comparación](https://www.clinicaltrialsregister.eu/ctr-search/trial/2013-002970-32/results), la diferencia es `100 × (63/118 − 18/57)`, unos 21,81 puntos porcentuales. La simulación del efecto medio da un intervalo creíble central de 6,16 a 35,94 puntos. La distribución predictiva para dos grupos nuevos de 100 personas da un intervalo central de 1 a 41 puntos. Se trata de dos preguntas distintas. Ninguna mide eliminación microbiológica.

Las unidades se conservan por desenlace. `pp` significa puntos porcentuales, `mm` mide dolor sobre 100 mm y `mm·h` representa un área de alivio ponderado por tiempo. `/10` indica una escala sobre diez. `pt` denota puntuación acumulada de irritación y `rel` expresa puntos de alivio relativo al dolor inicial.

### Qué se sabe cuando faltan datos individuales

Si hay `u` personas con una respuesta y `v` que usaron otro medicamento entre `n` participantes, la intersección puede estar entre `max(0, u + v − n)` y `min(u, v)`. Para cada entero compatible se resta esa intersección a `u`, manteniendo el denominador `n`. Se repite independientemente en cada grupo y se cruzan los posibles recuentos.

- En [TH0705](https://www.clinicaltrialsregister.eu/ctr-search/rest/download/result/attachment/2007-004375-19/2/22113#page=63) se registraron 21 y 3 respuestas estrictas sobre 155 personas por grupo. Los [recuentos de antibacterianos sistémicos](https://pmc.ncbi.nlm.nih.gov/articles/PMC7202229/) son 6 y 8, incluidos quienes ya los utilizaban al principio. Resultan 7 × 4 combinaciones enteras posibles.
- En el ensayo de la pastilla de bencidamina y cetilpiridinio se registraron 63 y 18 resoluciones sobre 118 y 57 personas. La [tabla de rescate](https://www.clinicaltrialsregister.eu/ctr-search/rest/download/result/attachment/2013-002970-32/1/12234) recoge 17 y 12 usuarios. Resultan 18 × 13 combinaciones enteras posibles.

Los intervalos de cada escenario dependen de la suposición concreta. Las combinaciones no reciben pesos ni se promedian. El modelo no identifica el efecto causal de suspender un tratamiento ni la secuencia individual entre medicación y alivio.
