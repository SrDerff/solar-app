# Listado oficial de las 30 historias de usuario implementadas

Este documento reúne las 30 historias de usuario seleccionadas,
organizadas por módulo. Se conserva la redacción de cada historia, sus
criterios de aceptación, prioridad MoSCoW y estimación en Story Points
(SP).

## Módulo 1: Vista de inicio y panel principal

### 1. HU-001: Estado térmico y acción principal

**Historia de usuario**

Como estudiante universitario, quiero ver mi nivel térmico vigente y la
acción recomendada en una sola vista, para decidir rápidamente cómo
actuar sin interpretar cifras.

**Criterios de aceptación** - **CA01:** Mostrar nivel Normal, Precaución
o Riesgo junto con la acción asociada. - **CA02:** Actualizar el estado
cuando cambie el nivel. - **CA03:** Ante datos insuficientes o antiguos,
mostrar «Estado no disponible».

**Prioridad:** Must Have\
**Estimación:** 3 SP

### 2. HU-004: Recomendación oportuna de hidratación

**Historia de usuario**

Como estudiante universitario, quiero recibir una indicación breve para
hidratarme cuando corresponda, para tomar una medida preventiva sin
posponerla hasta llegar a clases.

**Criterios de aceptación** - **CA01:** Mostrar recomendación de
hidratación cuando corresponda. - **CA02:** Presentarla junto al nivel
de exposición. - **CA03:** Permitir confirmarla opcionalmente.

**Prioridad:** Must Have\
**Estimación:** 3 SP

### 3. HU-005: Orientación para reducir exposición solar

**Historia de usuario**

Como estudiante universitario, quiero recibir la recomendación de buscar
sombra o un lugar más fresco, para reducir la exposición durante
caminatas y esperas.

**Criterios de aceptación** - **CA01:** En Precaución recomendar reducir
exposición. - **CA02:** En Riesgo priorizar dirigirse a un lugar
seguro. - **CA03:** No atribuir recomendaciones a un riesgo calculado si
faltan mediciones.

**Prioridad:** Must Have\
**Estimación:** 3 SP

### 4. HU-006: Moderación del ritmo de caminata

**Historia de usuario**

Como estudiante universitario, quiero recibir una indicación de moderar
mi ritmo ante exposición creciente, para disminuir el esfuerzo mientras
busco un lugar más seguro.

**Criterios de aceptación** - **CA01:** En Precaución permitir
recomendar reducir el ritmo. - **CA02:** Mostrar la acción sin exigir
gráficos. - **CA03:** En Riesgo priorizar la pausa.

**Prioridad:** Should Have\
**Estimación:** 3 SP

### 5. HU-007: Pausa preventiva antes del empeoramiento

**Historia de usuario**

Como estudiante universitario, quiero saber cuándo conviene hacer una
pausa y cuándo es necesario detenerme, para actuar antes de que aumente
el malestar.

**Criterios de aceptación** - **CA01:** En Precaución ofrecer pausa
preventiva. - **CA02:** En Riesgo recomendar detenerse. - **CA03:**
Actualizar la acción cuando cambie el nivel.

**Prioridad:** Must Have\
**Estimación:** 3 SP

### 6. HU-008: Detalle ambiental opcional

**Historia de usuario**

Como estudiante universitario, quiero consultar temperatura y humedad
como información secundaria, para ampliar el contexto solo cuando yo lo
necesite.

**Criterios de aceptación** - **CA01:** Priorizar nivel térmico y acción
en Inicio. - **CA02:** Mostrar °C, %, y hora de medición. - **CA03:**
Identificar claramente datos no disponibles.

**Prioridad:** Could Have\
**Estimación:** 2 SP

### 7. HU-009: Contexto de mediciones complementarias

**Historia de usuario**

Como estudiante universitario, quiero acceder opcionalmente a las
mediciones usadas por Solar, para comprender el origen de la alerta sin
sobrecargar el inicio.

**Criterios de aceptación** - **CA01:** Abrir mediciones mediante una
acción explícita. - **CA02:** Identificar mediciones aproximadas. -
**CA03:** Diferenciar valores faltantes de valores medidos.

**Prioridad:** Should Have\
**Estimación:** 3 SP

### 8. HU-010: Duración del desplazamiento monitoreado

**Historia de usuario**

Como estudiante universitario, quiero ver cuánto tiempo lleva activo mi
monitoreo, para reconocer la duración de mi exposición registrada.

**Criterios de aceptación** - **CA01:** Mostrar tiempo desde el
inicio. - **CA02:** Conservar duración al finalizar. - **CA03:**
Diferenciar tiempo de sesión y tiempo efectivamente medido.

**Prioridad:** Should Have\
**Estimación:** 3 SP

### 9. HU-016: Resumen de alerta de baja carga cognitiva

**Historia de usuario**

Como estudiante universitario, quiero comprender el nivel, la urgencia y
la acción recomendada de un vistazo, para actuar mientras me desplazo
sin interpretar gráficos.

**Criterios de aceptación** - **CA01:** Incluir nivel, prioridad y
acción. - **CA02:** No exigir abrir detalles técnicos. - **CA03:** No
depender únicamente del color.

**Prioridad:** Must Have\
**Estimación:** 3 SP

------------------------------------------------------------------------

## Módulo 2: Sistema de historial y registro de alertas

### 10. HU-011: Historial de alertas del día

**Historia de usuario**

Como estudiante universitario, quiero revisar las alertas que
aparecieron durante mis trayectos, para identificar periodos de mayor
exposición después de desplazarme.

**Criterios de aceptación** - **CA01:** Mostrar fecha, hora y nivel. -
**CA02:** Ordenar desde la más reciente. - **CA03:** Mostrar estado
vacío cuando no existan alertas.

**Prioridad:** Should Have\
**Estimación:** 3 SP

### 11. HU-012: Detalle contextual de una alerta

**Historia de usuario**

Como estudiante universitario, quiero abrir una alerta anterior para
conocer su nivel y recomendación, para recordar qué situación requirió
actuar.

**Criterios de aceptación** - **CA01:** Mostrar nivel, fecha y hora. -
**CA02:** Mostrar recomendación correspondiente. - **CA03:** Diferenciar
datos disponibles y no registrados.

**Prioridad:** Should Have\
**Estimación:** 3 SP

### 12. HU-029: Historial de entrenamientos

**Historia de usuario**

Como deportista al aire libre, quiero encontrar mis sesiones anteriores,
para revisar mi exposición después de realizar actividad física.

**Criterios de aceptación** - **CA01:** Mostrar fecha, duración y
estado. - **CA02:** Ordenar por fecha. - **CA03:** Mostrar estado vacío
sin sesiones.

**Prioridad:** Should Have\
**Estimación:** 3 SP

### 13. HU-030: Resumen de exposición y picos por sesión

**Historia de usuario**

Como deportista al aire libre, quiero ver los niveles y picos de
exposición de un entrenamiento, para comprender en qué momento aumentó
el riesgo.

**Criterios de aceptación** - **CA01:** Relacionar niveles con línea
temporal. - **CA02:** Destacar picos y momentos. - **CA03:** Identificar
periodos sin datos.

**Prioridad:** Should Have\
**Estimación:** 5 SP

### 14. HU-043: Historial de alertas de jornada

**Historia de usuario**

Como trabajador que realiza labores físicas al aire libre, quiero
revisar las advertencias registradas en una jornada, para contar con
evidencia de los momentos de mayor exposición.

**Criterios de aceptación** - **CA01:** Conservar fecha, hora, nivel y
acción. - **CA02:** Organizar por jornada. - **CA03:** Mostrar
claramente ausencia de eventos.

**Prioridad:** Should Have\
**Estimación:** 3 SP

------------------------------------------------------------------------

## Módulo 3: Estado de conexión y wearable / sensores

### 15. HU-013: Aviso de desconexión del wearable

**Historia de usuario**

Como estudiante universitario, quiero conocer cuando el wearable deja de
comunicarse con la aplicación, para evitar confiar en un monitoreo
interrumpido.

**Criterios de aceptación** - **CA01:** Mostrar estado
conectado/desconectado. - **CA02:** Informar que no ingresan nuevas
lecturas. - **CA03:** Indicar cuando se recupere la conexión.

**Prioridad:** Should Have\
**Estimación:** 3 SP

### 16. HU-014: Identificación de datos desactualizados

**Historia de usuario**

Como estudiante universitario, quiero saber si el nivel mostrado se basa
en mediciones recientes, para no tomar decisiones a partir de un valor
antiguo.

**Criterios de aceptación** - **CA01:** Mostrar hora de última
medición. - **CA02:** Identificar estado desactualizado. - **CA03:** No
mantener Normal cuando el dato dejó de ser fiable.

**Prioridad:** Should Have\
**Estimación:** 3 SP

### 17. HU-041: Tiempo acumulado y calidad del monitoreo

**Historia de usuario**

Como trabajador que realiza labores físicas al aire libre, quiero
consultar el tiempo acumulado de mi jornada con información sobre
interrupciones, para identificar exposición prolongada sin confiar en
periodos no medidos.

**Criterios de aceptación** - **CA01:** Mantener duración durante
jornada activa. - **CA02:** Diferenciar pausas. - **CA03:** Etiquetar
cortes de conexión como periodos sin medición.

**Prioridad:** Must Have\
**Estimación:** 5 SP

------------------------------------------------------------------------

## Módulo 4: Controles de actividad deportiva y de campo

### 18. HU-017: Inicio de monitoreo de entrenamiento

**Historia de usuario**

Como deportista al aire libre, quiero iniciar un registro de exposición
al comenzar mi actividad, para recibir prevención contextual durante la
sesión.

**Criterios de aceptación** - **CA01:** Permitir iniciar sesión de
entrenamiento. - **CA02:** Mostrar duración y estado de lecturas. -
**CA03:** Informar funciones limitadas sin wearable.

**Prioridad:** Should Have\
**Estimación:** 3 SP

### 19. HU-018: Estado térmico automático durante ejercicio

**Historia de usuario**

Como deportista al aire libre, quiero mantener visible mi estado térmico
actualizado mientras entreno, para no tener que consultar el celular
continuamente.

**Criterios de aceptación** - **CA01:** Actualizar nivel con nuevas
lecturas. - **CA02:** Precaución o Riesgo generan avisos. - **CA03:**
Las alertas no dependen de una consulta manual.

**Prioridad:** Must Have\
**Estimación:** 3 SP

### 20. HU-021: Evaluación contextual de riesgo con datos combinados

**Historia de usuario**

Como deportista al aire libre, quiero recibir una evaluación que
considere las condiciones del ambiente y las mediciones del wearable,
para no basarme solamente en mi percepción de cansancio.

**Criterios de aceptación** - **CA01:** Considerar datos ambientales y
fisiológicos vigentes. - **CA02:** Indicar qué datos fueron
utilizados. - **CA03:** Ante datos inconsistentes mostrar evaluación
incompleta.

**Prioridad:** Must Have\
**Estimación:** 13 SP

### 21. HU-022: Detalle cardíaco posterior a la sesión

**Historia de usuario**

Como deportista al aire libre, quiero consultar mis registros de
frecuencia cardíaca después de entrenar, para interpretar los avisos con
más contexto.

**Criterios de aceptación** - **CA01:** Mostrar mediciones cardíacas
como información secundaria. - **CA02:** Indicar unidad y momento. -
**CA03:** Identificar lapsos sin lectura.

**Prioridad:** Could Have\
**Estimación:** 2 SP

### 22. HU-023: Detalle corporal aproximado posterior

**Historia de usuario**

Como deportista al aire libre, quiero revisar la tendencia de
temperatura corporal aproximada al finalizar, para entender qué
información acompañó los cambios de riesgo.

**Criterios de aceptación** - **CA01:** Rotular la temperatura como
aproximada. - **CA02:** Relacionarla con la sesión. - **CA03:** No
presentarla como diagnóstico.

**Prioridad:** Could Have\
**Estimación:** 2 SP

### 23. HU-024: Reducción preventiva de intensidad

**Historia de usuario**

Como deportista al aire libre, quiero recibir una sugerencia de bajar
intensidad cuando la exposición lo justifica, para tomar medidas antes
de llegar a una condición de Riesgo.

**Criterios de aceptación** - **CA01:** En Precaución sugerir reducir
esfuerzo. - **CA02:** En Riesgo priorizar detener actividad. - **CA03:**
No atribuir recomendación a una evaluación confirmada con datos
insuficientes.

**Prioridad:** Must Have\
**Estimación:** 3 SP

### 24. HU-025: Hidratación sugerida durante ejercicio

**Historia de usuario**

Como deportista al aire libre, quiero recibir una indicación breve de
hidratación cuando corresponda, para prevenir que el malestar empeore
mientras entreno.

**Criterios de aceptación** - **CA01:** Presentar hidratación como
acción preventiva. - **CA02:** Permitir confirmación opcional. -
**CA03:** No repetir inmediatamente una recomendación atendida.

**Prioridad:** Must Have\
**Estimación:** 3 SP

### 25. HU-028: Finalización y conservación de la sesión

**Historia de usuario**

Como deportista al aire libre, quiero terminar el seguimiento cuando
acabo mi entrenamiento, para revisar después lo ocurrido durante la
actividad.

**Criterios de aceptación** - **CA01:** Cerrar y conservar sesión. -
**CA02:** Mostrar duración y cantidad de alertas. - **CA03:** No
continuar acumulando tiempo luego de finalizar.

**Prioridad:** Should Have\
**Estimación:** 3 SP

### 26. HU-033: Monitoreo y duración de jornada

**Historia de usuario**

Como trabajador que realiza labores físicas al aire libre, quiero
iniciar el seguimiento y conocer mi tiempo de exposición durante el
trabajo, para no perder la noción del tiempo transcurrido.

**Criterios de aceptación** - **CA01:** Permitir iniciar/finalizar
jornada. - **CA02:** Mostrar tiempo y nivel térmico. - **CA03:**
Identificar intervalos sin medición.

**Prioridad:** Must Have\
**Estimación:** 3 SP

### 27. HU-034: Estado térmico accesible sin consulta constante

**Historia de usuario**

Como trabajador que realiza labores físicas al aire libre, quiero
conocer mi nivel de exposición con avisos automáticos, para seguir
concentrado en la labor sin dejar de recibir prevención.

**Criterios de aceptación** - **CA01:** Priorizar nivel y acción. -
**CA02:** Precaución/Riesgo generan avisos. - **CA03:** Nunca mostrar
Normal confirmado sin datos vigentes.

**Prioridad:** Must Have\
**Estimación:** 3 SP

### 28. HU-037: Hidratación con alternativa de seguridad

**Historia de usuario**

Como trabajador que realiza labores físicas al aire libre, quiero
recibir una recomendación de hidratación adaptada a una jornada
exigente, para cuidarme aunque la fuente de agua no esté inmediatamente
disponible.

**Criterios de aceptación** - **CA01:** Recomendar hidratarse cuando sea
seguro. - **CA02:** Ofrecer pausa o reducción de exposición como
alternativa. - **CA03:** En Riesgo no sustituir la detención por
hidratación.

**Prioridad:** Must Have\
**Estimación:** 3 SP

------------------------------------------------------------------------

## Módulo 5: Configuración de perfil, seguridad y escalamiento

### 29. HU-045: Contacto autorizado para situaciones críticas

**Historia de usuario**

Como trabajador que realiza labores físicas al aire libre, quiero
configurar un contacto de confianza o supervisor que pueda recibir
avisos, para facilitar ayuda cuando trabajo solo.

**Criterios de aceptación** - **CA01:** Agregar y validar contacto. -
**CA02:** Informar qué datos podrán compartirse. - **CA03:** No enviar
información sin autorización.

**Prioridad:** Must Have\
**Estimación:** 5 SP

### 30. HU-046: Autorización y revocación de avisos

**Historia de usuario**

Como trabajador que realiza labores físicas al aire libre, quiero dar o
retirar permiso para informar a terceros, para mantener el control sobre
mis datos y contactos.

**Criterios de aceptación** - **CA01:** Autorización explícita. -
**CA02:** Permitir revocarla. - **CA03:** Impedir escalamiento sin
permiso válido.

**Prioridad:** Must Have\
**Estimación:** 5 SP

------------------------------------------------------------------------

## Nota de alcance

Este documento contiene las 30 historias de usuario indicadas en el
listado oficial de implementadas. Las descripciones técnicas de
implementación ---como Toasts, manipulación del DOM, `setInterval` o
Toggle Switch--- no se incorporan como criterios de aceptación
adicionales, ya que no forman parte de la redacción original de las
historias de usuario.
