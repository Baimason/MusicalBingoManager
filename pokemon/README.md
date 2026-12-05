# Bingo Pokémon

Versión del bingo musical con una capa de Pokémon encima. Vive en esta carpeta para que el bingo musical de la raíz siga intacto, y guarda su estado con claves propias en el navegador, así que las dos versiones no se pisan.

URL: https://baimason.github.io/MusicalBingoManager/pokemon/

1. **Equipos**: Fuego, Agua y Planta, con el triángulo clásico (Fuego le gana a Planta, Planta a Agua, Agua a Fuego). El color del centro del cartón dice el equipo.
2. **Cartones**: con "Modo Pokémon" activo en Generar cartones, el cartón N siempre lleva el mismo Pokémon básico (ver `pokemon-data.js`), su QR para capturarlo y un símbolo chiquito (estrella, círculo, triángulo, cuadrado, diamante) para armar equipos en otras dinámicas.
3. **Sueltos**: el mismo panel genera 20 cartoncitos con QR para esconder por la casa, 8 por hoja carta.
4. **Pokédex** (`dex.html`): cada persona usa su teléfono, pone su nombre y escanea los QR con la cámara. Hay sorpresas con probabilidades configurables en `POKE_ODDS` (`pokemon-data.js`): shiny (+2 puntos), Ditto disfrazado (+2, una vez por persona), captura doble y recaptura para intentar el shiny cada 5 minutos. Puntos: 1 por Pokémon, 3 por cada pájaro legendario (Articuno, Zapdos, Moltres), 2 extra por completar un tipo o los 3 legendarios. "Mostrar al anfitrión" enseña el total en grande.
5. **Panel Pokémon** del control: batallas de desempate (dado más 2 por cada rival al que le gana por tipo), jefes de gimnasio entre rondas que sortean un premio entre los cartones con ventaja (cada equipo puede atacar a 2 de los 5 líderes, y a Mewtwo atacan todos) y la referencia de quién es quién. Todo se anima en `pantalla.html`.

## Extras sin internet

1. **Evolución**: recapturar un Pokémon 3 veces (cada 5 minutos) lo hace evolucionar, y la evolución queda registrada como captura.
2. **Huevos**: 5 tarjetas de huevo en el PDF de sueltos. Eclosionan a los 15 minutos con un Pokémon al azar, con más probabilidad de shiny.
3. **MissingNo.**: una tarjeta que "rompe" la Pokédex unos segundos y después da 10 minutos de shiny mucho más frecuente.
4. **Pokéflauta**: con la canción de la mitad del bingo, la pantalla muestra a Snorlax con un QR que solo sirve unos minutos. Se maneja desde Pokémon > Pokéflauta.

Todo se ajusta en `POKE_ODDS` (`pokemon-data.js`).

## Evoluciones

Todos los QR son de Pokémon básicos. Las evoluciones solo se consiguen jugando:

1. **Recaptura**: escanear de nuevo el QR de un básico (cada 5 minutos) suma para evolucionar su línea completa. 3 recapturas por etapa; Magikarp necesita 10.
2. **Piedras evolutivas**: 8 cartoncitos escondidos (Fuego, Agua, Hoja, Trueno). Se guardan en la mochila de la Pokédex y se usan en el Pokémon que elijas. Eevee puede volverse Flareon, Vaporeon o Jolteon según la piedra, pero cada evolución gasta un Eevee: para la siguiente hay que recapturar otro.
