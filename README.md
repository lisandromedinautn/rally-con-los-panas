# Rally Revancha

Rally 3D para jugar con amigos desde el navegador, hasta 16 jugadores. Una sola PC instala el juego; los demás entran con un link, desde la compu o el celular.

Tiene 147 mapas (68 tramos de rally, 35 circuitos, 25 de Fórmula 1 con el trazado real y 19 especiales: 11 circuitos y un tramo de rally por cada una de las 8 regiones), 61 autos, lluvia, noche, campeonatos, repeticiones y copiloto con voz.

## Instalación en Windows

Solo la hace quien va a abrir la partida.

### 1. Instalar Node.js (obligatorio)

Bajá la versión **LTS** de [nodejs.org](https://nodejs.org) e instalala con todo por defecto. Sirve cualquiera desde la 18.

O desde una terminal:

```
winget install OpenJS.NodeJS.LTS
```

### 2. Instalar cloudflared (solo para jugar por internet)

Es lo que crea el link para tus amigos. No pide cuenta. Si van a jugar todos en la misma red, salteá este paso.

```
winget install --id Cloudflare.cloudflared
```

### 3. Instalar Git (obligatorio)

Con esto se baja el juego y se actualiza solo. En una terminal (PowerShell):

```
winget install --id Git.Git -e
```

Cerrá esa terminal, abrí una nueva y comprobá que quedó:

```
git --version
```

**GitHub Desktop no alcanza:** trae un Git propio que ni la terminal ni `RALLY.bat` encuentran, y el juego no se actualiza. Instalá Git igual, aunque ya tengas Desktop.

### 4. Bajar el juego

En una carpeta que no esté en OneDrive, por ejemplo `C:\Juegos`:

```
mkdir C:\Juegos
cd C:\Juegos
git clone https://github.com/lisandromedinautn/rally-con-los-panas.git
```

El juego queda en `C:\Juegos\rally-con-los-panas`.

### 5. Abrirlo

Doble clic en **`RALLY.bat`**. La primera vez necesita internet para bajar dos dependencias.

- Si Windows avisa que protegió la PC: **Más información** y **Ejecutar de todas formas**.
- Si pregunta por el Firewall: permitir Node.js en redes **privadas**.

Se abre el juego en tu navegador y el link para tus amigos queda copiado. Puede tardar unos minutos en empezar a andar.

En esa ventana, la tecla **1** apaga el juego. Con **Enter** (o la X) se cierra solo la ventana y el juego sigue abierto atrás; para apagarlo después, **`APAGAR.bat`**.

## Cómo entran los demás

| Dónde están | Qué abren |
| --- | --- |
| En otra casa | El link `https://….trycloudflare.com` que muestra `RALLY.bat` |
| En la misma red | `http://` + la IP de tu PC + `:3000`, por ejemplo `http://192.168.1.50:3000` |
| En la PC que abrió el juego | `http://127.0.0.1:3000` |

La IP de tu PC aparece al abrir `JUGAR.bat`, o con el comando `ipconfig` donde dice "Dirección IPv4".

El link cambia cada vez que se apaga y se vuelve a abrir. Cualquiera que lo tenga puede entrar.

El primero que entra dirige: elige el tramo y aprieta LARGAR. Puede pasarle el mando a otro.

## Mac y Linux

Los `.bat` son solo para Windows. Con Node.js 18 o más nuevo:

```
git clone https://github.com/lisandromedinautn/rally-con-los-panas.git
cd rally-con-los-panas
npm install --omit=dev
npm start
```

Para jugar por internet, con cloudflared instalado, en otra terminal:

```
cloudflared tunnel --url http://127.0.0.1:3000
```

## Actualizar

`RALLY.bat` busca solo si hay una versión nueva antes de abrir: con **1** se actualiza y con **Enter** se abre la que ya tenés.

No hace falta cerrar el túnel: con el juego andando, tocá **2** en la ventana de `RALLY.bat` (o abrilo de nuevo). Se reinicia solo el juego, el link sigue siendo el mismo y los jugadores vuelven a entrar solos. Si hay una carrera en curso, se corta.

Para hacerlo a mano:

```
cd C:\Juegos\rally-con-los-panas
git pull
```

Después abrí `RALLY.bat`: si el juego estaba andando, te ofrece reiniciarlo con lo nuevo.

Los puntos y récords (`datos.json`), las repeticiones (`replays/`), la música (`musica/`) y la lista de la rocola (`rocola/lista.txt`) no se tocan.

## Si algo falla

| Qué pasa | Qué hacer |
| --- | --- |
| "Falta Node.js" | Instalalo (paso 1) y volvé a abrir `RALLY.bat`. Si recién lo instalaste, reiniciá la PC. |
| "git no se reconoce..." | Falta Git: hacé el paso 3 y abrí una terminal nueva. Con GitHub Desktop solo no alcanza. |
| `RALLY.bat` no trae lo nuevo | Probá `git --version`: si no anda, hacé el paso 3. Si anda, abrí `APAGAR.bat`, hacé `git pull` en la carpeta del juego y volvé a abrir `RALLY.bat`. |
| "not a git repository" | Estás en otra carpeta, o esa se bajó como ZIP. Entrá a la que creó `git clone`, o bajá el juego de nuevo con el paso 4. |
| "Falta cloudflared" | Hacé el paso 2. Sin eso se puede jugar igual en la misma red. |
| El link no abre | Esperá unos minutos. Si sigue igual, `APAGAR.bat` y `RALLY.bat` de nuevo: te da otro link. |
| No les abre en la misma red | Tienen que estar en el mismo Wi-Fi, con la red de Windows en "Privada" y Node.js permitido en el Firewall. Algunos Wi-Fi de invitados bloquean la conexión entre PC. |
| "Ya hay un Rally abierto" | Cerrá la ventana de `JUGAR.bat` y probá otra vez. |
| Puerto 3000 ocupado | `RALLY.bat` busca otro solo; usá la dirección que muestra. A mano: `set PORT=3001` y después `node server.js`. |
| Anda lento o a los tirones | Ajustes, Gráficos, Media o Baja. Cerrá las otras pestañas del juego y activá la aceleración por hardware del navegador. |
| No se escucha nada | Hacé clic en la página o tocá una tecla: el navegador bloquea el audio hasta entonces. |
| Otra cosa | El motivo queda en la carpeta `logs/`. |

Si preferís ver las ventanas en vez de tenerlas escondidas, abrí `JUGAR.bat` y después `TUNEL.bat`, y dejá las dos abiertas.

## Controles

Flechas o WASD, Espacio (freno de mano), R (volver a la pista), C (cámara), X (espejo retrovisor; también en Ajustes), Esc (pausa), F (pantalla completa; ahí el primer Esc sale y el segundo pausa), M (parar la música), N (siguiente tema).

Los menús también se manejan con joystick: cruceta o stick para moverse, A elige y B vuelve. Con un volante que el navegador no conoce, una vez asignado: doblar, acelerar (sube), frenar (baja), freno de mano (elige) y pausa (vuelve).

**Joystick o volante:** en Ajustes, pestaña Joystick, cada uno elige sus botones y ejes, la zona muerta y la sensibilidad. Si el navegador no conoce el modelo, hay que asignar los controles una vez. Se guarda en el navegador y en la PC que abrió el juego (`datos.json`), con el nombre del jugador: entrando con el mismo nombre se recupera aunque el link sea otro.

## Celular

Se juega en horizontal, con botones en pantalla; CÁM cambia la cámara; el espejo se pone en Ajustes, también desde la pausa. En Android se pone solo en pantalla completa al largar. El iPhone no deja que una página lo haga: hay que girarlo y, para sacar las barras, usar Compartir, "Agregar a inicio" y abrirlo desde ese ícono (si cambia el link, hay que agregarlo de nuevo).

Los pedales aparecen al tocar la pantalla. Si no están, en Ajustes poné "Botones y pedales en pantalla" en Sí. Mirando una carrera sin correr no se muestran.

## Campeonato

El que dirige toca "Campeonato" y elige cuántas fechas tiene (de 5 a 30, de 5 en 5, o todos), cuántos puntos da cada puesto y los tramos: una copa armada (por dificultad, por ambiente o temática) o los que quiera, en orden. Los puntos salen de una lista ya hecha (Mundial, Clásico, Parejo, Podio, Todo o nada) o se escriben a mano, con un extra opcional para la última fecha. Entre carreras todos ven los resultados, la tabla y el próximo tramo, y larga solo cuando todos tocaron LISTO (el que dirige puede forzarlo con "Largar igual"). Cuando la mitad ya está lista, el resto tiene un minuto o pasa a mirar; si prefieren esperarlo, cualquiera toca **Pausar la cuenta**: larga cuando marca LISTO, o la cuenta sigue con **Seguir la cuenta**. Si el servidor se reinicia, el campeonato sigue donde estaba.

El que dirige también puede sacar jugadores desde la lista de la sala; no pueden volver por 5 minutos.

## Reglas

El que dirige cambia vueltas, baches, choques, rebufo y ventaja con el botón **Reglas**, entre carreras. Quedan guardadas para la próxima vez.

- Volver a la pista suma 5 segundos, con R, con el botón o cuando el juego te devuelve solo por alejarte del camino.
- En los circuitos se dan 3 vueltas, o las que elija el que dirige (de 1 a 10). Cada cantidad de vueltas tiene sus récords. Al pasar por la meta aparece el tiempo de esa vuelta; el récord es de la carrera entera.
- Baches: un slider va de 0 a 40 por tramo (por vuelta en los circuitos); si no se toca son 2. Se elige solo en campeonato (botón **Reglas** del campeonato); la práctica y las carreras sueltas van siempre con 2. Cada cantidad tiene sus récords.
- En la tabla de posiciones, el reloj marca quién tiene la vuelta más rápida del circuito y el triángulo a los que tienen penalización (con el número si es más de una).
- Después de volver a la pista el auto queda fantasma: transparente y sin choques con otros autos, hasta que retoma velocidad y no tiene a nadie encima.
- Los pianos y las cosas del costado (carteles, conos, fardos, gomas, vallas) frenan: lo que se choca se cae y vuelve a su lugar en la próxima carrera.
- Casas, torres, tanques de agua, camionetas, carpas y carteles grandes se chocan: no se corta camino por adentro. Están en el mismo lugar en todas las PC.
- Rebufo: en todos los mapas, ir pegado atrás de otro da más velocidad. Se puede apagar.
- Ventaja al de atrás (viene apagada): cuanto más atrás vas, más empuja el motor. El 5º va más rápido que el 4º, el 4º que el 3º, y así hasta el 1º, que no recibe nada. Las carreras con ventaja no marcan récords.
- Con lluvia hay menos agarre y más charcos.
- Puntos por carrera: 25, 18, 15, 12, 10, 8, 6, 4, 2 y 1, salvo que el campeonato use otros. No llegar no suma.
- La última carrera del campeonato es la Power Stage: si no se cambia, los cinco primeros suman 5, 4, 3, 2 y 1 extra.
- El auto queda frenado hasta el YA, así que no hay largada en falso.

## Mirar sin correr

**Solo mirar** te saca de la parrilla: nadie te espera y ves las carreras en vivo (flechas para cambiar de auto). **Volver a correr** o LISTO te suman de nuevo. El que entra con la carrera empezada tiene **Mirar la carrera**.

Si alguien se va sin avisar, pasa a mirar solo: a los 45 segundos sin moverse en carrera, o a los 60 si en el campeonato ya hay al menos la mitad lista. Si era el que dirigía, el mando pasa a otro.

## Garaje

El auto se puede mirar desde donde quieras: arrastralo con el mouse o el dedo para girarlo, y acercalo con la rueda o dos dedos. Con joystick, el stick derecho. Doble clic vuelve a la vista de siempre.

Nombre, dorsal del 1 al 99 (vacío: lo pone el juego), uno de 61 modelos (diecisiete de fantasía, clásicos argentinos, un TC 2000, un Fórmula, un monster truck, dos tuneados planchados al piso, tres corredores con historia, un jeep con parrilla, un heladero, un flete, un taxi, un patrullero, un camión de bomberos, un colectivo, un tiburón y un auto cohete), cada uno con su sonido, y 106 pinturas: 34 de un solo color y 72 combinaciones de colores. Los autos con disfraz tienen además «Original del disfraz», con los colores propios del personaje. Las llantas se eligen aparte: 29 colores, 12 de dos tonos (rayos y borde) o las de fábrica.

## Fantasmas

En la práctica corren dos autos transparentes: tu mejor pasada (celeste, queda en tu navegador) y la mejor del tramo (dorado, la guarda el servidor). A la izquierda se ve cuánto les ganás o perdés. Se sacan en Ajustes.

## Replays

Al terminar cada carrera se ven los cinco mejores momentos, de 5 segundos cada uno: adelantamientos, saltos, derrapes, golpes, persecuciones y llegadas apretadas. Las cámaras cambian de una toma a otra, y también en el podio. La del ganador aparece solo si el segundo llegó a menos de un segundo; las de los otros puestos, con la misma regla, pueden entrar también.

Después viene el podio: los tres primeros festejan junto a la llegada, con sus autos atrás. Cada modelo de auto tiene su propio piloto, vestido con los colores del auto; no se elige, y varios festejan a su manera. También se lo ve parado al lado del auto en el menú y en el garaje.

Con Espacio, Esc o el botón Saltar se pasa de los momentos al podio, y del podio a los resultados.

Cada carrera se graba sola en `replays/` (quedan las últimas 40). Con **Guardar** no se borra más; solo el que dirige puede sacarla. **Descargar** la baja como archivo y **Abrir archivo**, en la lista, la vuelve a mostrar. Se ven desde el botón Replays o al terminar una carrera: cinco cámaras, cámara lenta y cambio de auto. H oculta los controles, para grabar la pantalla. Las prácticas quedan en el navegador hasta cerrarlo, salvo que las guardes.

## Música

Poner archivos mp3, m4a, ogg, wav o flac en la carpeta `musica/`. Aparecen solos y cada jugador los escucha desde esta PC. Esa carpeta no se sube al repositorio.

## Rocola

Para armar la música entre todos, con links de YouTube:

1. Cualquiera toca **Rocola**, pega un link y lo sugiere.
2. El que dirige aprueba los que quedan.
3. El que dirige toca **Descargar**. Los temas se bajan a `musica/` en la PC que abrió el juego y les suenan a todos.

La primera descarga baja sola la herramienta que hace falta (yt-dlp, en `bin/`). Si está instalado ffmpeg (`winget install Gyan.FFmpeg`), los temas quedan en mp3; si no, en m4a o webm, que también suenan. Máximo 20 minutos por tema.

**Pasarle la rocola a otro:** los links aprobados quedan en `rocola/lista.txt`. El otro pone ese archivo en su carpeta `rocola/` antes de abrir el juego, o lo carga con **Cargar una lista**, y toca **Descargar**. También se baja desde el juego con **Guardar la lista**.

Sacar un tema de la rocola lo saca de la música, pero no borra el archivo.

## Para desarrollar

- `npm test` prueba todos los mapas y el servidor.
- `http://127.0.0.1:3000/?solo` abre el modo contra la máquina.
- `http://127.0.0.1:3000/?bot=1`, en otra ventana visible, suma un rival automático.
- Se puede cambiar con variables de entorno: `PORT` (puerto), `DATOS` (archivo de récords), `REPLAYS`, `MUSICA` y `ROCOLA` (carpetas), `YTDLP_PATH` y `FFMPEG_PATH` (programas de la rocola), `CALIDAD` (kbps de los temas, 128).
- `PARTE=0/3 node test/tramos.js` corre un tercio de los mapas, para repartir la prueba en varias terminales.

## Licencias de terceros

three.js y ws (MIT). Trazados de F1: github.com/bacinger/f1-circuits (MIT, © Tomislav Bacinger). Tipografía Saira Condensed (OFL, ver `public/fuentes/LICENCIA.txt`).
