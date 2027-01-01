# Convenciones para hacer autos

Valen para todo auto nuevo de Rally Revancha, sobre todo los de fantasía y los de las regiones de Especiales.

## Diseño

1. **Silueta propia.** El auto se tiene que reconocer por el contorno, visto de lejos y en negro. No alcanza con tomar un modelo que ya existe y cambiarle la pintura o pegarle adornos: hay que cambiar trompa, cola, techo y cintura, y sumar volúmenes grandes.
2. **Los colores del garage mandan.** La chapa va con el primer color y la decoración con el segundo, incluso lo que brilla y lo que gira. Color fijo solo donde tiene sentido: acero, cromo, ojos, dientes, humo.
3. **Tiene que andar con cualquier color.** Probarlo con dos colores, con uno oscuro y con uno liso. En los lisos, la decoración sale más clara o más oscura que la chapa para no perderse.
4. **Diseño original.** Las referencias sirven para el clima, la paleta y las formas. Nombre, emblema y personaje son nuestros: nada de logos, marcas ni personajes existentes.
5. **Cada región trae lo suyo.** Un circuito y uno o más autos que compartan su idea y sus materiales.
6. **Que algo se mueva**, si le queda bien: engranajes, ruedas de paletas, hélices.

7. **Cada auto trae su piloto.** Se lo ve parado al lado del auto en el menú y en el garaje, sube al podio y no se elige: tiene que ir con la idea del auto y usar sus colores. Va en la lista `P` de `public/js/pilotos.js`, en el mismo orden que `MODELOS`. Cuerpo, caras y prendas se arman con `public/js/escultura.js`: volúmenes fundidos (`esculpir`), pelo por mechones (`mechon`) y un tipo de material por pieza (`PIEL`, `TELA`, `JEAN`, `CUERO`, `METAL`, `PELO`, `PELAJE`, `ESCAMA`…), que le pone su grano. Lo que va sobre el pecho se pega solo a la curva del torso; revisalo de cerca, de frente y de atrás, para que nada quede hundido ni atraviese la ropa. Proporciones de persona: la cabeza entra unas siete veces en el alto, los ojos van entrecerrados y la boca casi cerrada. El pelaje, las plumas, las escamas y las hebras de pelo son hojitas sueltas (`pelambre`); `mus` marca músculos, `mole` engrosa brazos y piernas y `cogote` el cuello de los animales. Tope: 95 mil triángulos por piloto.

## Límites

| Qué | Límite |
| --- | --- |
| Triángulos | hasta 62.000 (el auto pelado ronda los 40.000) |
| Largo | entre z = -2,9 y 2,9 |
| Ancho | hasta 1,15 m a cada lado |
| Alto | nada por encima de 2,75 m, y nada ancho por encima de 2,4 m |
| Techo | no más bajo de 1,36 m: los cascos lo atraviesan |

- No tapar el número de la puerta, las luces de freno ni las ruedas. Las ruedas no se mueven de lugar.
- Desde la cámara de atrás (8 m atrás, 3,4 m de alto) se tiene que ver el camino. Ojo con humo, sombreros y alas.
- Los choques usan el mismo tamaño para todos los autos: lo que sobresale mucho se mete en los demás.

## Dónde se toca

En `public/js/car.js`, siempre en el mismo orden:

- `MODELOS`: el nombre.
- `FORMA`: la carrocería. `propia: true` saca los auspiciantes; `mate: true` saca el brillo de la pintura.
- `EXTRA[id]`: los volúmenes. Listas: `P` color fijo, `Q` color por índice (1 primero, 2 segundo, 3 casi negro, 4 segundo), `B` brilla, `giran` gira (con `va` se balancea en vez de girar: colas, señuelos, tentáculos). En `FORMA`, `foco` adelanta la luz de los faros en los de trompa larga; sin eso, de noche les blanquea el hocico.
- `mueve(bisagra, mov, () => { piezas }, onda, padre)`, dentro de `EXTRA[id]`: lo que se dibuja adentro pasa a moverse, con sus colores de siempre. Para lo común están `parada` (orejas, penachos), `cuelga` (faroles, campanas) y `rabo` (colas); para telas, `pano` y `flamea`. Reaccionan solas al frenar, acelerar y doblar. Con el mismo `mov` se junta todo en una sola pieza: conviene, porque cada pieza le cuesta a la placa. Que sea sutil: ángulos de .03 a .1.
- `TINTE[id]`: qué colores fijos siguen al garage: `['a' o 'b', aclarar + u oscurecer -, 1 si brilla]`.
- `ORIG`: los dos colores propios del personaje. Es la opción «Original del disfraz» del garaje; todo auto con disfraz lleva la suya.
- `DIS[id]`: el dibujo de la chapa. Para los colores, `k.t('a' o 'b', cuánto)`.
- `ta`, en `crearAuto`: la llanta de fábrica, una por modelo.

Y además: una línea en `SON` (`audio.js`) con su sonido propio, `N_AUTOS` en `stages.js` y la cantidad de autos en `README.md`.

Ejemplos para copiar el nivel: Dragón, Vapor, Oso Karateca, Hechicera y Pavo Real.

## Daño por choques

Sale solo para todo auto nuevo (`public/js/danos.js`): la placa abolla, raya y corta la chapa, y `zonaDe` decide qué piezas se caen según dónde está su centro. Para forzarlo en una pieza, ponele `dn`: 0 no se cae nunca, 1 trompa, 2 cola, 4 y 8 costados, 16 va con el paragolpes. Con `?danos` en la dirección, la tecla B rompe el auto de a poco.

## Antes de subirlo

1. Mirarlo de frente, de atrás, de costado, de arriba y desde la cámara de juego.
2. Verlo en el juego de verdad, con vidrios, faros y pintura, no solo en una vista previa.
3. Contar triángulos y revisar que ninguna pieza quede rota, flotando o atravesada.
4. Correr las pruebas de `test/`.
5. Si hay gente jugando, nada de pruebas pesadas en esa PC.

## Trampas ya pisadas
- El dibujador rápido no muestra vidrios, faros ni pintura: antes de subir, mirar el auto en el navegador (ahí aparecieron autos sin luces y ojos flotando).
- Si `w + arco` pasa de `tx + .13`, la chapa tapa las ruedas.
- `sobre(F, u, y)` con `y` más alto que la trompa deja la pieza flotando: sobre el capot, usar `cap(z)`.
- `propia: true` saca todas las publicidades (costados, cola y capot).
- Alternar dos colores (`Q` 1 y 3) en placas vecinas no se nota en negro, pero con otro color queda una bandera a cuadros.
