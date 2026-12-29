# Rally Revancha (LAN)

Rally 3D en el navegador para jugar en red local, hasta 16 jugadores. No necesita internet.

48 tramos en 4 grupos (asfalto, ripio, nieve, arena y tierra) más 30 circuitos cerrados a 3 vueltas y 25 circuitos de Fórmula 1 con el trazado real (algunos con lluvia, de noche o al atardecer), con baches y charcos, 28 autos, notas de copiloto con voz, campeonato, récords y un modo contra la máquina en `/?solo`.

## Abrir todo con un clic
`RALLY.bat` abre el juego y el túnel escondidos, copia el link para los amigos y abre el navegador. La ventana se puede cerrar: sigue andando atrás. Si ya estaba abierto, muestra el mismo link. `APAGAR.bat` cierra todo. Si algo no arranca, el motivo queda en la carpeta `logs/`.

El link cambia cada vez que se apaga y se vuelve a abrir. Para verlo en ventanas a la vista están `JUGAR.bat` y `TUNEL.bat`, como se explica abajo.

## Jugar
1. En UNA sola PC (el servidor): doble clic en `JUGAR.bat`. Hace falta Node.js 18 o más nuevo. La primera vez baja las dependencias, así que ahí sí necesita internet.
2. Si Windows pregunta por el Firewall, permitir Node.js en redes **privadas**.
3. Los demás abren en Chrome o Edge la dirección que muestra la ventana negra, por ejemplo `http://192.168.1.50:3000`.
4. El primero que entra dirige: elige el tramo y aprieta LARGAR. Puede pasarle el mando a otro.

## Campeonato
El que dirige toca "Campeonato" y elige cuántas fechas tiene (de 5 a 30, de 5 en 5, o todos), cuántos puntos da cada puesto y los tramos: una copa armada (por dificultad, por ambiente o especial) o los que quiera, en orden. Los puntos salen de una lista ya hecha (Mundial, Clásico, Parejo, Podio, Todo o nada) o se escriben a mano, con un extra opcional para la última fecha. Entre carreras todos ven los resultados, la tabla y el próximo tramo, y larga solo cuando todos tocaron LISTO (el que dirige puede forzarlo con "Largar igual"). Si el servidor se reinicia, el campeonato sigue donde estaba.

El que dirige también puede sacar jugadores desde la lista de la sala; no pueden volver por 5 minutos.

## Reglas
- Volver a la pista suma 5 segundos, con R, con el botón o cuando el juego te devuelve solo por alejarte del camino.
- En los circuitos se dan 3 vueltas. Al pasar por la meta aparece el tiempo de esa vuelta; el récord es de la carrera entera.
- Después de volver a la pista el auto queda fantasma: transparente y sin choques con otros autos, hasta que retoma velocidad y no tiene a nadie encima.
- Los pianos y las cosas del costado (carteles, conos, fardos, gomas, vallas) frenan: lo que se choca se cae y vuelve a su lugar en la próxima carrera.
- Rebufo: en todos los mapas, ir pegado atrás de otro da más velocidad.
- Con lluvia hay menos agarre y más charcos.
- Puntos por carrera: 25, 18, 15, 12, 10, 8, 6, 4, 2 y 1, salvo que el campeonato use otros. No llegar no suma.
- La última carrera del campeonato es la Power Stage: si no se cambia, los cinco primeros suman 5, 4, 3, 2 y 1 extra.
- El auto queda frenado hasta el YA, así que no hay largada en falso.

## Mirar sin correr
**Solo mirar** te saca de la parrilla: nadie te espera y ves las carreras en vivo (flechas para cambiar de auto). **Volver a correr** o LISTO te suman de nuevo. El que entra con la carrera empezada tiene **Mirar la carrera**.

Si alguien se va sin avisar, pasa a mirar solo: a los 45 segundos sin moverse en carrera, o a los 60 si en el campeonato ya hay al menos la mitad lista. Si era el que dirigía, el mando pasa a otro.

## Garaje
Nombre, dorsal del 1 al 99 (vacío: lo pone el juego), uno de 28 modelos (clásicos argentinos, un TC 2000, un Fórmula y un monster truck), cada uno con su sonido, y 66 pinturas: 18 de un solo color y 48 combinaciones de colores.

## Celular
Se juega en horizontal, con botones en pantalla; CÁM cambia la cámara; el espejo se pone en Ajustes, también desde la pausa. En Android se pone solo en pantalla completa; en iPhone hay que girarlo.

## Controles
Flechas o WASD, Espacio (freno de mano), R (volver a la pista), C (cámara), X (espejo retrovisor; también en Ajustes), Esc (pausa), M (parar la música), N (siguiente tema). También joystick.

## Replays
Al terminar cada carrera se ven unos 15 segundos con los mejores momentos: adelantamientos, saltos, derrapes, golpes y la llegada del ganador. Se saltean con Espacio, Esc o el botón Saltar.

Cada carrera se graba sola en `replays/` (quedan las últimas 40). Con **Guardar** no se borra más; solo el que dirige puede sacarla. **Descargar** la baja como archivo y **Abrir archivo**, en la lista, la vuelve a mostrar. Se ven desde el botón Replays o al terminar una carrera: cinco cámaras, cámara lenta y cambio de auto. H oculta los controles, para grabar la pantalla. Las prácticas quedan en el navegador hasta cerrarlo, salvo que las guardes.

## Música
Poner archivos mp3, m4a, ogg, wav o flac en la carpeta `musica/`. Aparecen solos y cada jugador los escucha desde esta PC. Esa carpeta no se sube al repositorio.

## Si algo falla
- **No les abre a los demás:** misma red, red de Windows en "Privada" y Node.js permitido en el Firewall. Algunos Wi-Fi de invitados bloquean la conexión entre PC.
- **Anda lento:** Ajustes, Gráficos, Baja. En Chrome, activar la aceleración por hardware.
- **No se escucha nada:** hacer clic en la página o tocar una tecla; el navegador bloquea el audio hasta entonces.
- **Puerto ocupado:** `set PORT=3001` y después `node server.js`.

Puntos y récords quedan en `datos.json`. Pruebas: `npm test`. Rivales automáticos: abrir `http://127.0.0.1:3000/?bot=1` en otra ventana visible.

## Jugar por internet (túnel)
1. Abrir `JUGAR.bat` y dejarlo abierto.
2. Abrir `TUNEL.bat` (usa cloudflared, sin cuenta) y pasar el link `https://….trycloudflare.com`.
3. Tener paciencia: el link puede tardar unos minutos en empezar a abrir. No cerrar la ventana.
4. Cerrar esa ventana corta el acceso. Sirve cualquier otro túnel HTTP con WebSocket que apunte al puerto 3000.

## Licencias de terceros
three.js y ws (MIT). Trazados de F1: github.com/bacinger/f1-circuits (MIT, © Tomislav Bacinger). Tipografía Saira Condensed (OFL, ver `public/fuentes/LICENCIA.txt`).

## Fantasmas

En la práctica corren dos autos transparentes: tu mejor pasada (celeste, queda en tu navegador) y la mejor del tramo (dorado, la guarda el servidor). A la izquierda se ve cuánto les ganás o perdés. Se sacan en Ajustes.
