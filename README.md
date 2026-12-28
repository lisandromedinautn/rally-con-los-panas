# Rally Revancha (LAN)

Rally 3D en el navegador para jugar en red local, hasta 16 jugadores. No necesita internet.

28 tramos en 4 fechas (asfalto, ripio, nieve, arena y tierra), 9 de ellos rápidos, con baches y charcos, cinco autos, notas de copiloto con voz, campeonato, récords y un modo contra la máquina en `/?solo`.

## Jugar
1. En UNA sola PC (el servidor): doble clic en `JUGAR.bat`. Hace falta Node.js 18 o más nuevo. La primera vez baja las dependencias, así que ahí sí necesita internet.
2. Si Windows pregunta por el Firewall, permitir Node.js en redes **privadas**.
3. Los demás abren en Chrome o Edge la dirección que muestra la ventana negra, por ejemplo `http://192.168.1.50:3000`.
4. El primero que entra dirige: elige el tramo y aprieta LARGAR. Puede pasarle el mando a otro.

## Campeonato
El que dirige toca "Campeonato de 5 carreras" y elige los tramos en orden. Entre carreras todos ven los resultados, la tabla y el próximo tramo, y larga solo cuando todos tocaron LISTO (el que dirige puede forzarlo con "Largar igual"). Si el servidor se reinicia, el campeonato sigue donde estaba.

El que dirige también puede sacar jugadores desde la lista de la sala; no pueden volver por 5 minutos.

## Celular
Se juega en horizontal, con botones en pantalla. En Android se pone solo en pantalla completa; en iPhone hay que girarlo.

## Controles
Flechas o WASD, Espacio (freno de mano), R (volver a la pista), C (cámara), Esc (pausa), M (parar la música), N (siguiente tema). También joystick.

## Replays
Cada carrera se graba sola en `replays/` (quedan las últimas 40). Se ven desde el botón Replays o al terminar una carrera: cinco cámaras, cámara lenta y cambio de auto. H oculta los controles, para grabar la pantalla. Las prácticas quedan solo en el navegador hasta cerrarlo.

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
three.js y ws (MIT). Tipografía Saira Condensed (OFL, ver `public/fuentes/LICENCIA.txt`).
