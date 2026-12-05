// Shared data for the Pokémon layer of the bingo (control panel, screen and phone Pokédex).
// Three teams with the classic triangle: fuego > planta > agua > fuego.

const POKE_TYPES = {
  fuego:  { name: 'Fuego',  color: '#EE8130', dark: '#9C4A0E', strong: ['planta'] },
  agua:   { name: 'Agua',   color: '#6390F0', dark: '#2A4FA0', strong: ['fuego'] },
  planta: { name: 'Planta', color: '#7AC74C', dark: '#3F7A1E', strong: ['agua'] },
  // Not a team: the three legendary birds hidden around the house.
  legendario: { name: 'Legendario', color: '#E8B923', dark: '#7A5A00', strong: [] }
};
const POKE_TYPE_ORDER = ['fuego', 'agua', 'planta'];
const POKE_DEX_GROUPS = ['fuego', 'agua', 'planta', 'legendario'];

// where: 'carton' = printed in the center of a bingo card, 'suelto' = loose card hidden around the house.
// rare: worth extra points in the Pokédex.
// code: short code used in the QR url, so nobody can register a Pokémon by typing its number.
const POKEMON = [
  // Cartones: 7 fuego, 7 agua, 6 planta (20 cards)
  { id: 4,   name: 'Charmander', type: 'fuego',  where: 'carton', code: '9fzfe' },
  { id: 37,  name: 'Vulpix',     type: 'fuego',  where: 'carton', code: 'qn7dh' },
  { id: 58,  name: 'Growlithe',  type: 'fuego',  where: 'carton', code: '2enfq' },
  { id: 77,  name: 'Ponyta',     type: 'fuego',  where: 'carton', code: '5dy9u' },
  { id: 5,   name: 'Charmeleon', type: 'fuego',  where: 'carton', code: 'ww7nt' },
  { id: 126, name: 'Magmar',     type: 'fuego',  where: 'carton', code: 'esczx' },
  { id: 78,  name: 'Rapidash',   type: 'fuego',  where: 'carton', code: 'wxejk' },
  { id: 7,   name: 'Squirtle',   type: 'agua',   where: 'carton', code: 'eqtqp' },
  { id: 54,  name: 'Psyduck',    type: 'agua',   where: 'carton', code: '57tvv' },
  { id: 60,  name: 'Poliwag',    type: 'agua',   where: 'carton', code: 'w5mku' },
  { id: 129, name: 'Magikarp',   type: 'agua',   where: 'carton', code: '2k25u' },
  { id: 116, name: 'Horsea',     type: 'agua',   where: 'carton', code: '7282a' },
  { id: 118, name: 'Goldeen',    type: 'agua',   where: 'carton', code: 'eqajr' },
  { id: 120, name: 'Staryu',     type: 'agua',   where: 'carton', code: 'z95a7' },
  { id: 1,   name: 'Bulbasaur',  type: 'planta', where: 'carton', code: 'njmn8' },
  { id: 43,  name: 'Oddish',     type: 'planta', where: 'carton', code: 'up869' },
  { id: 69,  name: 'Bellsprout', type: 'planta', where: 'carton', code: 'vs5fs' },
  { id: 102, name: 'Exeggcute',  type: 'planta', where: 'carton', code: 'zeecs' },
  { id: 2,   name: 'Ivysaur',    type: 'planta', where: 'carton', code: 'kfehy' },
  { id: 114, name: 'Tangela',    type: 'planta', where: 'carton', code: '2pmas' },
  // Sueltos por la casa: 4 fuego, 7 agua, 6 planta y los 3 pájaros legendarios
  { id: 6,   name: 'Charizard',  type: 'fuego',  where: 'suelto', code: 'kjwe8' },
  { id: 38,  name: 'Ninetales',  type: 'fuego',  where: 'suelto', code: 'bputv' },
  { id: 59,  name: 'Arcanine',   type: 'fuego',  where: 'suelto', code: 'p4cxm' },
  { id: 136, name: 'Flareon',    type: 'fuego',  where: 'suelto', code: '4ajhb' },
  { id: 8,   name: 'Wartortle',  type: 'agua',   where: 'suelto', code: 'q2uz8' },
  { id: 9,   name: 'Blastoise',  type: 'agua',   where: 'suelto', code: '848cs' },
  { id: 55,  name: 'Golduck',    type: 'agua',   where: 'suelto', code: 'gn743' },
  { id: 79,  name: 'Slowpoke',   type: 'agua',   where: 'suelto', code: 'fg9gp' },
  { id: 86,  name: 'Seel',       type: 'agua',   where: 'suelto', code: 'r8825' },
  { id: 134, name: 'Vaporeon',   type: 'agua',   where: 'suelto', code: '3st9k' },
  { id: 130, name: 'Gyarados',   type: 'agua',   where: 'suelto', code: 'ttrt4' },
  { id: 44,  name: 'Gloom',      type: 'planta', where: 'suelto', code: '5h3gn' },
  { id: 45,  name: 'Vileplume',  type: 'planta', where: 'suelto', code: 'fbr8m' },
  { id: 70,  name: 'Weepinbell', type: 'planta', where: 'suelto', code: 'gju57' },
  { id: 71,  name: 'Victreebel', type: 'planta', where: 'suelto', code: 'e6cst' },
  { id: 103, name: 'Exeggutor',  type: 'planta', where: 'suelto', code: 'x4rdg' },
  { id: 46,  name: 'Paras',      type: 'planta', where: 'suelto', code: '6da65' },
  { id: 144, name: 'Articuno',   type: 'legendario', where: 'suelto', code: 'hhyuy', rare: true },
  { id: 145, name: 'Zapdos',     type: 'legendario', where: 'suelto', code: '2fvbe', rare: true },
  { id: 146, name: 'Moltres',    type: 'legendario', where: 'suelto', code: '5kcr2', rare: true }
];

// Card N gets CARD_ORDER[(N - 1) % length]. Interleaved so cards handed out in order spread across the teams.
const CARD_ORDER = (() => {
  const byType = {};
  POKE_TYPE_ORDER.forEach(t => byType[t] = POKEMON.filter(p => p.where === 'carton' && p.type === t));
  const rounds = Math.max(...POKE_TYPE_ORDER.map(t => byType[t].length));
  const out = [];
  for (let i = 0; i < rounds; i++) POKE_TYPE_ORDER.forEach(t => { if (byType[t][i]) out.push(byType[t][i]); });
  return out;
})();

// Gym bosses. weakTo = teams that can attack it. Each team can attack exactly 2 of the 5 leaders.
// Mewtwo has no weakness here, so everybody can win against him.
const POKE_BOSSES = [
  { id: 'brock',   leader: 'Brock',      pokeId: 95,  pokeName: 'Onix',      typeName: 'Roca',   typeColor: '#B6A136', weakTo: ['agua', 'planta'] },
  { id: 'misty',   leader: 'Misty',      pokeId: 121, pokeName: 'Starmie',   typeName: 'Agua',   typeColor: '#6390F0', weakTo: ['planta'] },
  { id: 'erika',   leader: 'Erika',      pokeId: 45,  pokeName: 'Vileplume', typeName: 'Planta', typeColor: '#7AC74C', weakTo: ['fuego'] },
  { id: 'blaine',  leader: 'Blaine',     pokeId: 59,  pokeName: 'Arcanine',  typeName: 'Fuego',  typeColor: '#EE8130', weakTo: ['agua'] },
  { id: 'lorelei', leader: 'Lorelei',    pokeId: 124, pokeName: 'Jynx',      typeName: 'Hielo',  typeColor: '#96D9D6', weakTo: ['fuego'] },
  { id: 'mewtwo',  leader: 'Jefe final', pokeId: 150, pokeName: 'Mewtwo',    typeName: null,     typeColor: null,      weakTo: null }
];

const POKE_POINTS = { normal: 1, rare: 3, fullType: 2, shinyBonus: 2, ditto: 2 };

// Surprise odds in the Pokédex (1 / N). Tweak freely.
const POKE_ODDS = {
  shiny: 25,          // a new capture comes out shiny
  ditto: 20,          // the scanned Pokémon was a Ditto in disguise (only until you catch your Ditto)
  bonus: 12,          // a second wild Pokémon shows up with the capture
  rerollShiny: 25,    // scanning one you already have again: chance to turn it shiny
  rerollCooldownMin: 5
};
const DITTO = { id: 132, name: 'Ditto' };

// =================== Extras (no internet needed) ===================

Object.assign(POKE_ODDS, {
  evolveScans: 3,        // successful re-captures (each after the cooldown) needed to evolve
  eggHatchMin: 15,       // minutes until an egg hatches
  eggShiny: 8,           // shiny odds for a hatched Pokémon
  missingnoBoostMin: 10, // minutes of boosted shiny odds after finding MissingNo
  missingnoShinyDiv: 3,  // shiny odds are divided by this while boosted (1/25 becomes 1/8)
  fluteMin: 5,           // minutes the Snorlax QR stays valid on the TV
  rocket: 15             // a new capture triggers a Team Rocket theft (needs other players online)
});
Object.assign(POKE_POINTS, { snorlax: 3, missingno: 1 });

// Base form id -> evolved form id. Only evolutions whose result is in the Pokédex.
const POKE_EVOLUTIONS = { 4: 5, 5: 6, 37: 38, 58: 59, 77: 78, 7: 8, 8: 9, 54: 55, 129: 130, 43: 44, 44: 45, 69: 70, 70: 71, 102: 103 };

// Hidden egg cards and the MissingNo card. Each phone can collect each egg once.
const EGG_CODES = ['7ha4w', '29cde', 'vx2pd', '2wv7c', 'ej8ca'];
const MISSINGNO_CODE = 'sbexa';
const SNORLAX = { id: 143, name: 'Snorlax' };

// Pokéflauta: the TV shows a QR whose code carries its own expiry, signed with this secret,
// so phones can check it offline. Not real security, just enough so nobody types it by hand.
const FLUTE_SECRET = 'pokeflauta-vtw5b-96zjw';
function simpleHash(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(36);
}
function fluteToken(expiresMs) {
  const e = Math.floor(expiresMs / 1000).toString(36);
  return 'zz' + e + '.' + simpleHash(FLUTE_SECRET + e);
}
// Returns 'ok', 'expired' or 'invalid'.
function checkFluteToken(code) {
  const m = /^zz([0-9a-z]+)\.([0-9a-z]+)$/.exec(code);
  if (!m || simpleHash(FLUTE_SECRET + m[1]) !== m[2]) return 'invalid';
  return Date.now() <= parseInt(m[1], 36) * 1000 + 60000 ? 'ok' : 'expired';
}
function pokeById(id) {
  return POKEMON.find(p => p.id === id) || null;
}

function pokeShinySprite(id) {
  return 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/' + id + '.png';
}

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
// Teams that can attack a boss.
function bossAttackers(boss) {
  return boss.weakTo ? boss.weakTo.slice() : POKE_TYPE_ORDER.slice();
}
