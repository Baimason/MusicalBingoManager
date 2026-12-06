// Shared data for the Pokémon layer of the bingo (control panel, screen and phone Pokédex).
// Three teams with the classic triangle: fuego > planta > agua > fuego.

const POKE_TYPES = {
  fuego:      { name: 'Fuego',      color: '#EE8130', dark: '#9C4A0E', strong: ['planta', 'hielo'] },
  agua:       { name: 'Agua',       color: '#6390F0', dark: '#2A4FA0', strong: ['fuego'] },
  planta:     { name: 'Planta',     color: '#7AC74C', dark: '#3F7A1E', strong: ['agua'] },
  // Eevee and Jolteon only (no team uses these types).
  normal:     { name: 'Normal',     color: '#C6C6A7', dark: '#6D6D4E', strong: [] },
  electrico:  { name: 'Eléctrico',  color: '#F7D02C', dark: '#8F7600', strong: ['agua'] },
  // Articuno's duel type.
  hielo:      { name: 'Hielo',      color: '#96D9D6', dark: '#3E8A87', strong: ['planta'] },
  // Pokédex groups that are not battle types.
  eevee:      { name: 'Eevee',      color: '#C8A27A', dark: '#6B4F2E', strong: [] },
  legendario: { name: 'Legendario', color: '#E8B923', dark: '#7A5A00', strong: [] }
};
const POKE_TYPE_ORDER = ['fuego', 'agua', 'planta'];
const POKE_DEX_GROUPS = ['fuego', 'agua', 'planta', 'eevee', 'legendario'];

// where: 'carton' = printed in the center of a bingo card (has a QR),
//        'suelto' = loose card hidden around the house (has a QR),
//        'evo'    = only obtainable by evolving (no QR, its key starts with "e").
// group: Pokédex row it counts for (defaults to its type). rare: legendary bird, worth more.
// code: key in the Pokédex and, for cartones/sueltos, the code inside the QR.
const POKEMON = [
  // ---- Cartones: only basic Pokémon (5 fuego, 9 agua, 6 planta) ----
  { id: 4,   name: 'Charmander', type: 'fuego',  where: 'carton', code: '9fzfe' },
  { id: 37,  name: 'Vulpix',     type: 'fuego',  where: 'carton', code: 'qn7dh' },
  { id: 58,  name: 'Growlithe',  type: 'fuego',  where: 'carton', code: '2enfq' },
  { id: 77,  name: 'Ponyta',     type: 'fuego',  where: 'carton', code: '5dy9u' },
  { id: 126, name: 'Magmar',     type: 'fuego',  where: 'carton', code: 'esczx' },
  { id: 7,   name: 'Squirtle',   type: 'agua',   where: 'carton', code: 'eqtqp' },
  { id: 54,  name: 'Psyduck',    type: 'agua',   where: 'carton', code: '57tvv' },
  { id: 60,  name: 'Poliwag',    type: 'agua',   where: 'carton', code: 'w5mku' },
  { id: 129, name: 'Magikarp',   type: 'agua',   where: 'carton', code: '2k25u' },
  { id: 116, name: 'Horsea',     type: 'agua',   where: 'carton', code: '7282a' },
  { id: 118, name: 'Goldeen',    type: 'agua',   where: 'carton', code: 'eqajr' },
  { id: 120, name: 'Staryu',     type: 'agua',   where: 'carton', code: 'z95a7' },
  { id: 79,  name: 'Slowpoke',   type: 'agua',   where: 'carton', code: 'fg9gp' },
  { id: 86,  name: 'Seel',       type: 'agua',   where: 'carton', code: 'r8825' },
  { id: 1,   name: 'Bulbasaur',  type: 'planta', where: 'carton', code: 'njmn8' },
  { id: 43,  name: 'Oddish',     type: 'planta', where: 'carton', code: 'up869' },
  { id: 69,  name: 'Bellsprout', type: 'planta', where: 'carton', code: 'vs5fs' },
  { id: 102, name: 'Exeggcute',  type: 'planta', where: 'carton', code: 'zeecs' },
  { id: 46,  name: 'Paras',      type: 'planta', where: 'carton', code: '6da65' },
  { id: 114, name: 'Tangela',    type: 'planta', where: 'carton', code: '2pmas' },
  // ---- Sueltos: the remaining basics and the legendary birds ----
  { id: 133, name: 'Eevee',      type: 'normal', group: 'eevee', where: 'suelto', code: 'ytfk9' },
  { id: 90,  name: 'Shellder',   type: 'agua',   where: 'suelto', code: 'wbg5f' },
  { id: 98,  name: 'Krabby',     type: 'agua',   where: 'suelto', code: 'mduq8' },
  { id: 131, name: 'Lapras',     type: 'agua',   where: 'suelto', code: 'v77m2' },
  { id: 144, name: 'Articuno',   type: 'legendario', where: 'suelto', code: 'hhyuy', rare: true, duelType: 'hielo' },
  { id: 145, name: 'Zapdos',     type: 'legendario', where: 'suelto', code: '2fvbe', rare: true, duelType: 'electrico' },
  { id: 146, name: 'Moltres',    type: 'legendario', where: 'suelto', code: '5kcr2', rare: true, duelType: 'fuego' },
  // ---- Evolutions: no QR, only by re-capturing or with an evolution stone ----
  { id: 5,   name: 'Charmeleon', type: 'fuego',  where: 'evo', code: 'e5' },
  { id: 6,   name: 'Charizard',  type: 'fuego',  where: 'evo', code: 'e6' },
  { id: 38,  name: 'Ninetales',  type: 'fuego',  where: 'evo', code: 'e38' },
  { id: 59,  name: 'Arcanine',   type: 'fuego',  where: 'evo', code: 'e59' },
  { id: 78,  name: 'Rapidash',   type: 'fuego',  where: 'evo', code: 'e78' },
  { id: 8,   name: 'Wartortle',  type: 'agua',   where: 'evo', code: 'e8' },
  { id: 9,   name: 'Blastoise',  type: 'agua',   where: 'evo', code: 'e9' },
  { id: 55,  name: 'Golduck',    type: 'agua',   where: 'evo', code: 'e55' },
  { id: 61,  name: 'Poliwhirl',  type: 'agua',   where: 'evo', code: 'e61' },
  { id: 62,  name: 'Poliwrath',  type: 'agua',   where: 'evo', code: 'e62' },
  { id: 130, name: 'Gyarados',   type: 'agua',   where: 'evo', code: 'e130' },
  { id: 117, name: 'Seadra',     type: 'agua',   where: 'evo', code: 'e117' },
  { id: 119, name: 'Seaking',    type: 'agua',   where: 'evo', code: 'e119' },
  { id: 121, name: 'Starmie',    type: 'agua',   where: 'evo', code: 'e121' },
  { id: 80,  name: 'Slowbro',    type: 'agua',   where: 'evo', code: 'e80' },
  { id: 87,  name: 'Dewgong',    type: 'agua',   where: 'evo', code: 'e87' },
  { id: 91,  name: 'Cloyster',   type: 'agua',   where: 'evo', code: 'e91' },
  { id: 99,  name: 'Kingler',    type: 'agua',   where: 'evo', code: 'e99' },
  { id: 2,   name: 'Ivysaur',    type: 'planta', where: 'evo', code: 'e2' },
  { id: 3,   name: 'Venusaur',   type: 'planta', where: 'evo', code: 'e3' },
  { id: 44,  name: 'Gloom',      type: 'planta', where: 'evo', code: 'e44' },
  { id: 45,  name: 'Vileplume',  type: 'planta', where: 'evo', code: 'e45' },
  { id: 70,  name: 'Weepinbell', type: 'planta', where: 'evo', code: 'e70' },
  { id: 71,  name: 'Victreebel', type: 'planta', where: 'evo', code: 'e71' },
  { id: 103, name: 'Exeggutor',  type: 'planta', where: 'evo', code: 'e103' },
  { id: 47,  name: 'Parasect',   type: 'planta', where: 'evo', code: 'e47' },
  { id: 134, name: 'Vaporeon',   type: 'agua',      group: 'eevee', where: 'evo', code: 'e134' },
  { id: 135, name: 'Jolteon',    type: 'electrico', group: 'eevee', where: 'evo', code: 'e135' },
  { id: 136, name: 'Flareon',    type: 'fuego',     group: 'eevee', where: 'evo', code: 'e136' }
];
const pokeGroup = p => p.group || p.type;

// How each Pokémon evolves. recap: id it becomes after re-capturing its line `n` times (default POKE_ODDS.evolveScans).
// stone: { stoneType: id }. Re-captures always happen on the basic's QR and push the whole line forward.
const POKE_EVOS = {
  4: { recap: 5 }, 5: { recap: 6 },
  37: { stone: { fuego: 38 } },
  58: { stone: { fuego: 59 } },
  77: { recap: 78 },
  7: { recap: 8 }, 8: { recap: 9 },
  54: { recap: 55 },
  60: { recap: 61 }, 61: { stone: { agua: 62 } },
  129: { recap: 130, n: 10 },
  116: { recap: 117 },
  118: { recap: 119 },
  120: { stone: { agua: 121 } },
  79: { recap: 80 },
  86: { recap: 87 },
  90: { stone: { agua: 91 } },
  98: { recap: 99 },
  1: { recap: 2 }, 2: { recap: 3 },
  43: { recap: 44 }, 44: { stone: { hoja: 45 } },
  69: { recap: 70 }, 70: { stone: { hoja: 71 } },
  102: { stone: { hoja: 103 } },
  46: { recap: 47 },
  133: { stone: { fuego: 136, agua: 134, trueno: 135 } }
};

// Evolution stones: loose QR cards. Each phone can pick up each card once; stones go to the bag until used.
const STONE_TYPES = {
  fuego:  { name: 'Piedra Fuego',  color: '#EE8130' },
  agua:   { name: 'Piedra Agua',   color: '#6390F0' },
  hoja:   { name: 'Piedra Hoja',   color: '#7AC74C' },
  trueno: { name: 'Piedra Trueno', color: '#F7D02C' }
};
const STONES = [
  { code: 'meacj', type: 'fuego' },  { code: 'usyxf', type: 'fuego' },
  { code: '6azer', type: 'agua' },   { code: '3fsfm', type: 'agua' },
  { code: 'n6gmu', type: 'hoja' },   { code: 'ef4ym', type: 'hoja' },
  { code: 'nb62q', type: 'trueno' }, { code: 'f4rnz', type: 'trueno' }
];
function stoneSprite(type) {
  const file = { fuego: 'fire-stone', agua: 'water-stone', hoja: 'leaf-stone', trueno: 'thunder-stone' }[type];
  return 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/' + file + '.png';
}

// Team symbols for later group games (card N gets TEAM_SYMBOLS[(N - 1) % 5]).
const TEAM_SYMBOLS = ['estrella', 'circulo', 'triangulo', 'cuadrado', 'diamante'];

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

const POKE_POINTS = { normal: 1, evo: 2, rare: 3, fullType: 2, shinyBonus: 2, ditto: 2 };

// Surprise odds in the Pokédex (1 / N). Tweak freely.
const POKE_ODDS = {
  shiny: 25,          // a new capture comes out shiny
  ditto: 20,          // the scanned Pokémon was a Ditto in disguise (only until you catch your Ditto)
  bonus: 12,          // a second wild Pokémon shows up with the capture
  rerollShiny: 25,    // scanning one you already have again: chance to turn it shiny
  rerollShinyLegend: 8, // same, for the legendary birds
  recapGift: 8,       // re-capturing a Pokémon with nothing left to evolve brings a stone or an egg
  shinyTrainFactor: 0.7, // a shiny trains the next stages of its line into shiny 30% faster (3 to 2, Magikarp 10 to 7)
  stoneCooldownMin: 15,  // each stone QR can be picked up again after this many minutes
  rerollCooldownMin: 5,
  rerollCooldownLegendMin: 15  // longer wait for the legendary birds, so nobody farms them
};
const DITTO = { id: 132, name: 'Ditto' };

// =================== Extras (no internet needed) ===================

Object.assign(POKE_ODDS, {
  evolveScans: 3,        // successful re-captures (each after the cooldown) needed to evolve
  eggHatchMin: 15,       // minutes until an egg hatches
  eggShiny: 8,           // shiny odds for a hatched Pokémon
  eggSpecial: 10,        // an egg hatches Lapras or Eevee (the only way besides their loose card)
  missingnoBoostMin: 10, // minutes of boosted shiny odds after finding MissingNo
  missingnoShinyDiv: 3,  // shiny odds are divided by this while boosted (1/25 becomes 1/8)
  fluteMin: 5,           // minutes the Snorlax QR stays valid on the TV
  rocket: 15             // a new capture triggers a Team Rocket theft (needs other players online)
});
Object.assign(POKE_POINTS, { snorlax: 3, missingno: 1 });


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
// Scannable Pokémon (cartones and sueltos) by the code in their QR.
function pokeByCode(code) {
  return POKEMON.find(p => p.code === code && p.where !== 'evo') || null;
}
// Any Pokémon by its Pokédex key (evolutions included).
function pokeByKey(key) {
  return POKEMON.find(p => p.code === key) || null;
}
function typeBeats(a, b) {
  return !!(a && b && POKE_TYPES[a].strong.includes(b));
}
// Teams that can attack a boss.
function bossAttackers(boss) {
  return boss.weakTo ? boss.weakTo.slice() : POKE_TYPE_ORDER.slice();
}

// Trainer avatars: official trainer sprites hosted by Pokémon Showdown (80x80).
const TRAINER_AVATARS = ['red', 'blue', 'ethan', 'lyra', 'kris', 'silver', 'brendan', 'may', 'lucas', 'dawn', 'hilbert', 'hilda',
  'nate', 'rosa', 'calem', 'serena', 'victor', 'gloria', 'brock', 'misty', 'ltsurge', 'erika', 'koga', 'janine', 'sabrina',
  'blaine', 'giovanni', 'whitney', 'morty', 'jasmine', 'clair', 'lance', 'bruno', 'karen', 'cynthia', 'steven', 'wallace',
  'elesa', 'skyla', 'iris', 'n', 'lillie', 'oak', 'nurse', 'rocketgrunt', 'rocketgruntf', 'youngster', 'lass', 'bugcatcher',
  'hiker', 'swimmer', 'acetrainer', 'pokemonranger', 'pokemonbreeder'];
function trainerSprite(key) { return 'https://play.pokemonshowdown.com/sprites/trainers/' + (key || 'red') + '.png'; }
