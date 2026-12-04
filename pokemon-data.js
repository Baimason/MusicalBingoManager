// Shared data for the Pokémon layer of the bingo (control panel, screen and phone Pokédex).

const POKE_TYPES = {
  fuego:     { name: 'Fuego',     color: '#EE8130', dark: '#9C4A0E', strong: ['planta'] },
  agua:      { name: 'Agua',      color: '#6390F0', dark: '#2A4FA0', strong: ['fuego', 'tierra'] },
  planta:    { name: 'Planta',    color: '#7AC74C', dark: '#3F7A1E', strong: ['agua', 'tierra'] },
  electrico: { name: 'Eléctrico', color: '#F7D02C', dark: '#8F7600', strong: ['agua'] },
  tierra:    { name: 'Tierra',    color: '#E2BF65', dark: '#8A6A1A', strong: ['fuego', 'electrico'] }
};
const POKE_TYPE_ORDER = ['fuego', 'agua', 'planta', 'electrico', 'tierra'];

// where: 'carton' = printed in the center of a bingo card, 'suelto' = loose card hidden around the house.
// rare: worth extra points in the Pokédex.
// code: short code used in the QR url, so nobody can register a Pokémon by typing its number.
const POKEMON = [
  // Cartones (4 per type)
  { id: 4,   name: 'Charmander', type: 'fuego',     where: 'carton', code: '9fzfe' },
  { id: 37,  name: 'Vulpix',     type: 'fuego',     where: 'carton', code: 'qn7dh' },
  { id: 58,  name: 'Growlithe',  type: 'fuego',     where: 'carton', code: '2enfq' },
  { id: 77,  name: 'Ponyta',     type: 'fuego',     where: 'carton', code: '5dy9u' },
  { id: 7,   name: 'Squirtle',   type: 'agua',      where: 'carton', code: 'ww7nt' },
  { id: 54,  name: 'Psyduck',    type: 'agua',      where: 'carton', code: 'esczx' },
  { id: 60,  name: 'Poliwag',    type: 'agua',      where: 'carton', code: 'wxejk' },
  { id: 129, name: 'Magikarp',   type: 'agua',      where: 'carton', code: 'eqtqp' },
  { id: 1,   name: 'Bulbasaur',  type: 'planta',    where: 'carton', code: '57tvv' },
  { id: 43,  name: 'Oddish',     type: 'planta',    where: 'carton', code: 'w5mku' },
  { id: 69,  name: 'Bellsprout', type: 'planta',    where: 'carton', code: '2k25u' },
  { id: 102, name: 'Exeggcute',  type: 'planta',    where: 'carton', code: '7282a' },
  { id: 25,  name: 'Pikachu',    type: 'electrico', where: 'carton', code: 'eqajr' },
  { id: 81,  name: 'Magnemite',  type: 'electrico', where: 'carton', code: 'z95a7' },
  { id: 100, name: 'Voltorb',    type: 'electrico', where: 'carton', code: 'njmn8' },
  { id: 125, name: 'Electabuzz', type: 'electrico', where: 'carton', code: 'up869' },
  { id: 27,  name: 'Sandshrew',  type: 'tierra',    where: 'carton', code: 'vs5fs' },
  { id: 50,  name: 'Diglett',    type: 'tierra',    where: 'carton', code: 'zeecs' },
  { id: 74,  name: 'Geodude',    type: 'tierra',    where: 'carton', code: 'kfehy' },
  { id: 104, name: 'Cubone',     type: 'tierra',    where: 'carton', code: '2pmas' },
  // Sueltos por la casa (4 per type, one rare each)
  { id: 6,   name: 'Charizard',  type: 'fuego',     where: 'suelto', code: 'kjwe8' },
  { id: 38,  name: 'Ninetales',  type: 'fuego',     where: 'suelto', code: 'bputv' },
  { id: 136, name: 'Flareon',    type: 'fuego',     where: 'suelto', code: 'p4cxm' },
  { id: 146, name: 'Moltres',    type: 'fuego',     where: 'suelto', code: '5kcr2', rare: true },
  { id: 9,   name: 'Blastoise',  type: 'agua',      where: 'suelto', code: '4ajhb' },
  { id: 134, name: 'Vaporeon',   type: 'agua',      where: 'suelto', code: 'q2uz8' },
  { id: 130, name: 'Gyarados',   type: 'agua',      where: 'suelto', code: '848cs' },
  { id: 131, name: 'Lapras',     type: 'agua',      where: 'suelto', code: 'hhyuy', rare: true },
  { id: 45,  name: 'Vileplume',  type: 'planta',    where: 'suelto', code: 'gn743' },
  { id: 114, name: 'Tangela',    type: 'planta',    where: 'suelto', code: 'fg9gp' },
  { id: 71,  name: 'Victreebel', type: 'planta',    where: 'suelto', code: 'r8825' },
  { id: 3,   name: 'Venusaur',   type: 'planta',    where: 'suelto', code: '2fvbe', rare: true },
  { id: 26,  name: 'Raichu',     type: 'electrico', where: 'suelto', code: '3st9k' },
  { id: 135, name: 'Jolteon',    type: 'electrico', where: 'suelto', code: 'ttrt4' },
  { id: 101, name: 'Electrode',  type: 'electrico', where: 'suelto', code: '5h3gn' },
  { id: 145, name: 'Zapdos',     type: 'electrico', where: 'suelto', code: 'fbr8m', rare: true },
  { id: 51,  name: 'Dugtrio',    type: 'tierra',    where: 'suelto', code: 'gju57' },
  { id: 105, name: 'Marowak',    type: 'tierra',    where: 'suelto', code: 'e6cst' },
  { id: 95,  name: 'Onix',       type: 'tierra',    where: 'suelto', code: 'x4rdg' },
  { id: 112, name: 'Rhydon',     type: 'tierra',    where: 'suelto', code: '6da65', rare: true }
];

// Card N gets CARD_ORDER[(N - 1) % length]. Interleaved so cards handed out in order spread across the 5 teams.
const CARD_ORDER = (() => {
  const byType = {};
  POKE_TYPE_ORDER.forEach(t => byType[t] = POKEMON.filter(p => p.where === 'carton' && p.type === t));
  const out = [];
  for (let i = 0; i < 4; i++) POKE_TYPE_ORDER.forEach(t => { if (byType[t][i]) out.push(byType[t][i]); });
  return out;
})();

// Gym leaders for the "jefe" mode. Mewtwo has no weakness here, so everybody can win against him.
const POKE_BOSSES = [
  { id: 'brock',    leader: 'Brock',     pokeId: 76,  pokeName: 'Golem',     type: 'tierra' },
  { id: 'misty',    leader: 'Misty',     pokeId: 121, pokeName: 'Starmie',   type: 'agua' },
  { id: 'surge',    leader: 'Lt. Surge', pokeId: 26,  pokeName: 'Raichu',    type: 'electrico' },
  { id: 'erika',    leader: 'Erika',     pokeId: 45,  pokeName: 'Vileplume', type: 'planta' },
  { id: 'blaine',   leader: 'Blaine',    pokeId: 59,  pokeName: 'Arcanine',  type: 'fuego' },
  { id: 'giovanni', leader: 'Giovanni',  pokeId: 112, pokeName: 'Rhydon',    type: 'tierra' },
  { id: 'mewtwo',   leader: 'Jefe final', pokeId: 150, pokeName: 'Mewtwo',   type: null }
];

const POKE_POINTS = { normal: 1, rare: 3, fullType: 2 };

function pokeSprite(id) {
  return 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/' + id + '.png';
}
function pokeForCard(cardNum) {
  return CARD_ORDER[(cardNum - 1) % CARD_ORDER.length];
}
function pokeByCode(code) {
  return POKEMON.find(p => p.code === code) || null;
}
function typeBeats(a, b) {
  return !!(a && b && POKE_TYPES[a].strong.includes(b));
}
// Types that are strong against the given type (who gets to attack a boss).
function typesStrongAgainst(t) {
  if (!t) return POKE_TYPE_ORDER.slice();
  return POKE_TYPE_ORDER.filter(x => typeBeats(x, t));
}
