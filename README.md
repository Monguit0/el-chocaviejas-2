# Choca Viejas 2

![Choca Viejas 2](capturas/titulo.jpg)

Carrera de combate **a contramano**, estilo arcade de los 90, en pixel art y pseudo-3D. De 1 a 4 jugadores en pantalla partida o contra bots. Corre en el navegador, sin instalar nada: compu, celular o tablet.

## ▶ [JUGAR AHORA](https://monguit0.github.io/el-chocaviejas-2/)

También podés bajar [`dist/index.html`](dist/index.html) y abrirlo con doble clic: es un solo archivo de unos 10 MB y funciona sin internet.

| | |
|---|---|
| ![Fotomulta](capturas/fotomulta.jpg) | ![Willy](capturas/willy.jpg) |
| ![13 trucos](capturas/trucos.jpg) | ![4 jugadores](capturas/cuatro-jugadores.jpg) |

## Qué tiene

- **6 personajes:** Pana (una nutria), Yonaiker el repartidor de pizza, James Ensalada Du Fruta en bici, Doña Norma, La Yesi y el Sargento Multa, cada uno con su poder de ÉXTASIS.
- Las voces de los seis pilotos responden al locutor original. Al elegir a Yonaiker se escucha el anuncio de nuevo corredor.
- **5 barrios** y tres modos: campeonato, versus y contramano infinito.
- **Saltos, rebotes** sobre los techos, aplastón, **willy** con equilibrio y **13 trucos** aéreos.
- Entrenamiento, 15 misiones, niveles, colores desbloqueables y fotomultas.

## Controles

| | Teclado 1 | Teclado 2 | Joystick | Táctil |
|---|---|---|---|---|
| Doblar | A / D | ← / → | Stick o cruceta | Dedo en la mitad izquierda |
| Willy | W | ↑ | Arriba | Stick arriba |
| Freno, derrape, aplastón | S | ↓ | Abajo | Stick abajo |
| **Salto** | Espacio | J | A | SALTO |
| Golpe / truco | F o Z | K | X | GOLPE |
| Turbo / éxtasis | G o X | L | B, RB o RT | TURBO |
| Ítem / truco loco | H o C | Ñ | Y, LB o LT | ÍTEM |
| Pausa | Enter o Esc | Enter | Start | II |

Jugando solo, valen los dos teclados a la vez.

### Turbos de barrio

Con un cuarto de barra, tocá Turbo para un pique de 1,5 segundos. Con la barra llena, el mismo botón activa **Éxtasis** durante 7 segundos. El cartel de cada piloto entra en cinco golpes de sonido y deja la pista a la vista.

| Piloto | Poder | En pista |
|---|---|---|
| Pana | Bafle Sísmico | Los parlantes laten y un anillo de bajos sacude a los rivales cercanos. |
| Yonaiker | 5 Estrellas | Se encienden las estrellas y las pizzas buscan a los rivales de adelante. La pizza común se sigue usando con Ítem. |
| James | Ensalada Du Fruta | Lanza fruta hacia adelante y atrás entre gajos de sandía y ananás. |
| Doña Norma | Centro de Jubiladas | Una estampida con signos de exclamación se cruza frente a los rivales. |
| La Yesi | Willy Infernal | La rueda deja fuego turquesa y fucsia y suelta cubiertas en llamas. |
| Sargento Multa | Operativo Sorpresa | Se prenden las balizas y una mira identifica a cada rival que multaste. |

### Impacto Brutal

La velocidad al chocar determina la caída. Por debajo de 100 km/h saltan chispas y el piloto rebota. A partir de 100 km/h se comprime al golpear y la cámara se sacude. A los 200 km/h aparecen la onda expansiva y la explosión. Desde 300 km/h se suma un corte de historieta con cámara lenta. En pantalla dividida todos siguen jugando a velocidad normal.

Cada piloto tiene sus propios objetos y sonidos. Tocá **Golpe** varias veces para levantarte antes. La barra debajo del aviso muestra cuánto te falta.

Si una vecina sale volando y rebota contra otro vehículo o carrito, empieza el **efecto dominó**. Cada rebote suma 200 puntos más que el anterior, hasta cinco rebotes y 3.000 puntos antes del multiplicador. Un mismo blanco cuenta una sola vez por cadena.

## Para desarrollar

JavaScript puro, sin librerías ni dependencias. `src/` se une en un solo HTML:

```
python tools/build.py                              # src/ + build/ -> dist/index.html
python -m http.server 8123 --directory dist        # servirlo en localhost:8123
```

| Carpeta | Qué hay |
|---|---|
| `src/` | Motor, física, pistas, render, HUD, pantallas, sonido y controles |
| `art/raw`, `art/audio` | Arte y audio originales |
| `build/` | Arte y audio ya procesados |
| `tools/pack.py`, `fonts.py`, `media.py` | Arte → pixel art, fuentes y compresión (Pillow, NumPy, SciPy) |
| `tools/monkey.mjs`, `e2e*.mjs`, `touch.mjs`, `perf.mjs`, `sim.mjs` | Pruebas que juegan solas en Chrome: azar, teclado, táctil, rendimiento y balance |

La física corre a 60 pasos por segundo y el dibujo interpola, así que se ve fluido en pantallas de 60, 75, 120 o 144 Hz. Si la máquina no llega, la calidad baja sola (se puede fijar en Opciones).

## Pruebas de regresión

El juego sigue funcionando sin instalar dependencias. Para probar el código en Chromium usá Node 24 y Python 3.12 desde la raíz del repositorio. Con un entorno virtual de Python activo, ejecutá estos comandos.

```sh
npm ci --ignore-scripts
python -m pip install -r tests/requirements.txt
npx playwright install --only-shell chromium
python tools/build.py
npm test
python tests/regression.py
```

Si ya tenés un ejecutable de Chrome o Chromium, podés definir `CHROME_PATH` con su ruta y omitir la descarga del navegador.

| Comando | Qué comprueba |
|---|---|
| `npm test` | Teclado, multitáctil, tutorial, 13 trucos, progreso, reinicios, pantalla partida, fotomultas, carreras en las cinco pistas, entradas aleatorias y rendimiento. También verifica la detección de fallos. |
| `npm run test:runner` | Un arranque correcto debe devolver 0. Una excepción, un error de consola o una espera vencida deben devolver 1. |
| `python tests/regression.py` | Orden y señal de las voces de los seis pilotos, cancelación de selección y prioridad frente a los combos. Verifica los carteles, sonidos, estelas, poderes y remates de Éxtasis, el turbo corto y la pantalla dividida. |
| `node tools/impacto.mjs` | Comprueba las cuatro velocidades con cada piloto, los objetos, las protecciones, la recuperación, el juego en simultáneo y el puntaje del dominó. |
| `node tools/touch.mjs` | Ejecuta sólo la prueba táctil. Los guiones de navegador en `tools/` aceptan una URL alternativa como primer argumento. |

Las capturas quedan en `shots/`. Para reproducir otra secuencia de entradas, definí `CV2_SEED` con un número entero. La prueba de rendimiento controla que la carrera avance y los tiempos sean válidos. Para exigir un límite al percentil 95 del tiempo de lógica y dibujo, definí `CV2_P95_MS` en un equipo de referencia. Los FPS dependen del hardware.

## Créditos

Arte, música y voces generados con IA y procesados para el juego. Fuentes Press Start 2P, Bungee y Bangers (licencia SIL OFL). Parodia humorística sin relación con ninguna marca. **Si tomás, no manejes.**
