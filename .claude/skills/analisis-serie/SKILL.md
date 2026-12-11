---
name: analisis-serie
description: Analiza una serie de entrenamiento a ritmo de carrera de un nadador máster de SplitCoach (por ejemplo 4x75 a ritmo de 200, 8x50 a ritmo de 100) comparando cada repetición con el ritmo que sale de su mejor marca, y escribe el mensaje listo para mandarle por WhatsApp con el estilo del entrenador. Úsala siempre que el entrenador comparta tiempos de una serie o un set ("byron en los 75: 57/57/58/59", "sergio 56/55/56/55"), pregunte cómo le fue a un nadador en un entreno, pida un mensaje o feedback para un nadador sobre una serie, o quiera saber si alguien va a ritmo de su prueba, aunque no diga "análisis".
---

# Análisis de serie a ritmo de carrera + mensaje al nadador

El entrenador (Pablo) dirige un equipo máster y comparte los tiempos de una serie, a veces en una sola línea escrita desde la piscina. Necesita dos cosas: una **lectura clara** para él (¿fue a ritmo?, ¿se cayó?, ¿qué trabajar?) y un **mensaje para el nadador** que pueda copiar y mandar tal cual. Todo en español de Chile, tuteando (sin voseo), con decimales con coma (58,5).

## Qué necesitas

1. **La serie**: distancia de cada repetición, pausa o salida (p. ej. "75 @1:35") y lo que hay entre medio (p. ej. "+ 200 cómodo"). Si el entrenador ya la describió antes en la conversación, úsala sin volver a preguntar.
2. **Los tiempos** de cada repetición, en orden.
3. **La mejor marca (PB) de la prueba objetivo** (la que da el ritmo: si es "ritmo de 200", el PB de 200 de ese estilo) y si es en piscina de 25 o 50.

Si falta el PB, pídelo en una línea y no inventes uno: sin PB no hay ritmo con qué comparar. Si el entrenador da varios nadadores y solo falta el PB de alguno, analiza los que puedas y pide el que falta.

## Cálculo

- **Ritmo objetivo por repetición** = PB ÷ distancia de la prueba × distancia de la repetición. Ejemplo: PB 200 = 2:36 = 156 s → 78 s cada 100 → **58,5 cada 75** (19,5 cada 25).
- **Diferencia** de cada repetición contra ese ritmo (+1,5 = 1,5 s más lento).
- **Promedio** de la serie, su diferencia y el % sobre el ritmo.
- **Equivalente en la prueba**: el promedio llevado a la distancia de la prueba (60,75 cada 75 → ~2:42 en 200). Sirve para dimensionar cuánto falta.
- **Salida**: el PB es con salida desde el poyo (piquero) y la serie se hace con impulso desde la pared, así que la repetición "pierde" del orden de 0,5–1 s. Tenlo en cuenta al juzgar y dilo cuando cambie la conclusión: estar 0,5 s sobre el ritmo en una serie es prácticamente ir a ritmo.

Haz las cuentas con cuidado (son lo que el entrenador va a repetir en la piscina) y redondea a una décima o a media décima.

## Lectura para el entrenador

Muestra una tabla corta y luego 3–4 puntos que respondan, en este orden de importancia:

1. **¿Fue a ritmo?** Todos, algunos o ninguno, y por cuánto.
2. **La forma de la serie**: se cae al final (cada vez más lento), un bache en una repetición puntual, pareja, o mejora al final. Relaciónalo con la pausa: si la pausa iba bajando y aun así cerró igual o mejor, es resistencia buena; si se cae con pausas largas, falta base o salió muy rápido.
3. **Qué le falta**: velocidad de ritmo (todas parejas pero lentas) o sostener el ritmo (sale bien y se cae). Son trabajos distintos, por eso importa distinguirlos.
4. **Meta para repetir la serie**: un rango concreto por repetición (p. ej. 58,5–59,5) y una guía de paso práctica (primer 25 en ~19,5, el 50 en no más de 39).

Si en la conversación hay otros nadadores del mismo set, puedes compararlos en una frase cuando ayude a entender ("lo contrario de Byron, que se fue cayendo"), sin dejar mal a nadie.

## Mensaje para el nadador

Va listo para copiar, como cita, con este orden:

1. Saludo con el nombre corto o apodo y de qué se trata ("Cata, revisé tu serie de 4x75 a ritmo de 200 💪").
2. Sus tiempos y su ritmo objetivo, en números simples.
3. **✅ Lo bueno**: algo real y concreto que hizo bien (aunque la serie haya sido mala, casi siempre hay algo: cerró igual, fue pareja, no aflojó con menos pausa).
4. **🎯 Lo que falta**: dicho directo y sin rodeos, con el número. El entrenador prefiere la verdad clara ("todos quedaron 1,5–3,5 s sobre tu ritmo") a suavizarla hasta que no diga nada.
5. **Para la próxima**: la meta en números y una sola indicación técnica o de paso que se pueda recordar nadando.
6. Cierre corto que motive con la meta real ("ese 2:36 está para bajarse 🔥").

Tono: cercano, de entrenador a nadador, frases cortas, 2–4 emojis en total (💪 ✅ 🎯 🔥). Sin tecnicismos que el nadador no use; sin porcentajes en el mensaje (esos son para el entrenador).

## Entrega en PDF (lo que prefiere el entrenador)

Además del mensaje en el chat, arma un PDF de una página para mandarle al nadador. El entrenador pidió **exactamente el mismo formato siempre**, así que no escribas HTML a mano: usa el generador, que tiene el diseño fijo (encabezado, resumen, 4 números, tabla, Lo bueno / Lo que falta, Para la próxima, pie).

1. Escribe un `datos.json` en el scratchpad con los campos que describe el comentario al inicio de `scripts/informe-serie.js` (nombre, serie, sub, resumen, kpis, reps, promedio, bueno, dice, plan, guía, pie). Solo cambia el contenido, nunca el diseño.
2. `resumen_tono`: `"ok"` (verde) si la serie fue a ritmo o mejor, `"idea"` (dorado) si le falta. Las diferencias negativas (más rápido) salen en verde solas; las positivas en negro.
3. Ejecuta `node .claude/skills/analisis-serie/scripts/informe-serie.js datos.json Nombre-serie-4x75.pdf` (usa Playwright de Node; Python no lo tiene).
4. Revisa con `pdfinfo` que tenga 1 página (si no, acorta textos) y envíalo con la herramienta para mandar archivos.

## Reel para Instagram (junto con el PDF)

Además del PDF, entrega un reel vertical de 15 s (1080x1920, sin audio: la música se la pone el entrenador en Instagram). También tiene diseño fijo y está hecho con Remotion en `reel/`. Solo cambian los datos:

1. Escribe un `datos-reel.json` en el scratchpad, por ejemplo: `{"nombre":"Sergio","serie":"4x75 libre a ritmo de 200","prueba":"200","dist":"75","pb":"2:36","ritmo":58.5,"reps":[56,55,56,55],"equivale":"2:28","meta":"2:32"}`. `ritmo` y `reps` van en segundos (número); `equivale` es el promedio llevado a la prueba, igual que en el PDF.
2. Las frases se arman solas según los números: "¡Todas bajo el ritmo! 💪" o "Falta velocidad de ritmo 🎯", y "X segundos menos que su marca" o "A X segundos de su marca". Usa `frase_reps` o `frase_equivale` (`["línea 1","línea 2"]`) solo si el caso pide otra lectura, como un bache en una repetición.
3. Ejecuta `bash .claude/skills/analisis-serie/scripts/reel-serie.sh datos-reel.json Nombre-reel.mp4 <scratchpad>/reel-work`. La primera vez instala las dependencias (unos 15 s) y luego renderiza en menos de un minuto.
4. Antes de enviarlo, revisa 4–5 cuadros. Para sacarlos usa `npx remotion ffmpeg -ss <seg> -i video.mp4 -frames:v 1 cuadro.png` desde la carpeta de trabajo. Luego envíalo con la herramienta para mandar archivos.

**Metas o proyecciones** (no una serie), como las metas de una prueba para un torneo, usan el mismo diseño y solo cambian los textos:
- En el PDF, usa `titulos` (tabla, col_rep, col_salida, col_dif, lectura, plan, fila_total) y pon en la tabla una fila por prueba o por parcial.
- En el reel, usa `titulo_intro` y `filas` (`[{"etiqueta":"50 espalda","valor":"37,5","dif":"−0,4"}]`, en vez de `reps`), con `titulo_filas`, `sub_filas` y `frase_filas`. También están `desde_equivale` (dónde parte el contador, p. ej. la marca del año) y `titulo_meta`.

El reel es público si el entrenador lo sube a Instagram. Cuando la serie salió mal, recuérdale en una línea que lo comparta solo si el nadador está de acuerdo.

## Después

Ofrece en una línea el siguiente paso útil, por ejemplo cargar la meta de la prueba en la app. Yo no tengo acceso a los datos de la app, así que explica dónde se hace: Plantel → nadador → Marcas → **✎ Editar marcas y metas**.

## Ejemplo (Catalina, 4x75 libre a ritmo de 200, PB 2:36)

Entrada: "catalina 60/62/61/60 · pb 200 2.36"

| 75 | Tiempo | vs. ritmo (58,5) |
|---|---|---|
| 1.º (@1:35) | 60 | +1,5 |
| 2.º (@1:30) | 62 | +3,5 |
| 3.º (@1:25) | 61 | +2,5 |
| 4.º (@1:20) | 60 | +1,5 |
| Promedio | 60,75 | +2,25 (≈ 4 %) |

Lectura: no se cae al final aunque la pausa bajó (resistencia), le falta velocidad de ritmo, el bache fue el 2.º, y como su PB es con piquero, 59 sería un muy buen número. Meta: los 4 entre 58,5 y 59,5.

> Cata, revisé tu serie de 4x75 a ritmo de 200 💪
>
> Tus tiempos: 60 – 62 – 61 – 60. Tu ritmo de 200 (por tu 2:36) es 58,5 cada 75.
>
> ✅ Lo bueno: cerraste el último igual que el primero, aunque la pausa iba bajando. Tienes resistencia: no te caes al final.
>
> 🎯 Lo que falta: velocidad de ritmo. Todos quedaron 1,5–3,5 s sobre tu ritmo de carrera, y el 2.º (62) fue donde más se soltó.
>
> Para la próxima: los 4 entre 58,5 y 59,5. Sal fuerte pero controlada (primer 25 en ~19,5) y cuida especialmente el 2.º, que no se te escape. Si lo logras, ese 2:36 está para bajarse 🔥
