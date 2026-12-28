# ¿De qué año es?

Juego de cartas musical para un solo teléfono. Vive en la carpeta `canciones/` del repo MusicalBingoManager.

1. Jugar: https://baimason.github.io/MusicalBingoManager/canciones/
2. Imprimir cartas, elegir dónde empieza cada canción y revisar links: https://baimason.github.io/MusicalBingoManager/canciones/cartas.html

## Reglas de la base

1. La base es `canciones.csv`, tal como lo descarga la hoja de canciones. Para actualizarla se reemplaza ese archivo.
2. Los códigos nunca se renumeran ni se reutilizan. Las canciones nuevas siguen en 101, 102, etc.
3. El QR lleva solo texto, por ejemplo `MUS-017`. No es un link, así que solo lo entiende el escáner de la app.
4. Si un video se cae, se cambia el link en la base y la carta sigue sirviendo.
5. Los links funcionan con videos que YouTube permita reproducir en otras páginas. El botón Revisar todos de `cartas.html` lo comprueba.
6. La columna Inicio dice en qué segundo empieza cada canción (`45` o `1:05`). Vacía cuenta como 30, que se cambia en `DEFAULT_START` de `common.js`.
