# ¿De qué año es?

Juego de cartas musical para un solo teléfono. Vive en la carpeta `canciones/` del repo MusicalBingoManager.

1. Jugar: https://baimason.github.io/MusicalBingoManager/canciones/
2. Imprimir cartas, elegir dónde empieza cada canción y revisar links: https://baimason.github.io/MusicalBingoManager/canciones/cartas.html

## Reglas de la base

1. La base es `canciones.csv`, tal como lo descarga la hoja de canciones. Para actualizarla se reemplaza ese archivo.
2. Los códigos nunca se renumeran ni se reutilizan. Las canciones nuevas siguen en 101, 102, etc.
3. El QR lleva un link al juego con el código, por ejemplo `.../canciones/#017`. La cámara del teléfono abre el juego y las siguientes cartas se leen con el botón Escanear carta. Cambiar de dirección obliga a reimprimir.
4. Si un video se cae, se cambia el link en la base y la carta sigue sirviendo.
5. Los links funcionan con videos que YouTube permita reproducir en otras páginas. El botón Revisar todos de `cartas.html` lo comprueba.
6. La columna Inicio dice en qué segundo empieza cada canción (`45` o `1:05`). Vacía cuenta como 30, que se cambia en `DEFAULT_START` de `common.js`.
7. Cada teléfono puede guardar archivos de audio propios (botón Usar mis archivos de audio). Tienen prioridad sobre YouTube, suenan sin anuncios y nunca se suben al repo.
8. La cuenta regresiva se genera en `cue.js`, sin archivo de audio. Suena antes de cada canción nueva, no al reanudar una pausa.
