// Pokémon layer for the control panel: battles, gym bosses, reference, card QR codes and loose cards.
// Loaded after the main script of index.html, so it can use syncChannel, templateImg, loadImageFile, etc.

const POKE_CFG_KEY = 'bingo_pokemon_cfg_v1';
const DEFAULT_DEX_URL = 'https://baimason.github.io/MusicalBingoManager/pokemon/dex.html';

let pokeCfg = (() => {
  try {
    const c = JSON.parse(localStorage.getItem(POKE_CFG_KEY) || 'null');
    if (c) return { numCards: c.numCards || 20, dexUrl: c.dexUrl || DEFAULT_DEX_URL };
  } catch (e) {}
  return { numCards: 20, dexUrl: DEFAULT_DEX_URL };
})();
function savePokeCfg() { localStorage.setItem(POKE_CFG_KEY, JSON.stringify(pokeCfg)); }

function dexLink(poke) { return pokeCfg.dexUrl + '#' + poke.code; }

function lightenHex(hex, amount) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const mix = v => Math.round(v + (255 - v) * amount);
  return '#' + [mix(r), mix(g), mix(b)].map(v => v.toString(16).padStart(2, '0')).join('');
}

// =================== Images ===================

const spriteCache = {};
function loadSprite(id) {
  if (!spriteCache[id]) {
    spriteCache[id] = new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => { delete spriteCache[id]; reject(new Error('sprite ' + id)); };
      img.src = pokeSprite(id);
    });
  }
  return spriteCache[id];
}

const urlImgCache = {};
function loadUrlImage(url) {
  if (!urlImgCache[url]) urlImgCache[url] = new Promise((resolve, reject) => {
    const img = new Image(); img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img); img.onerror = () => { delete urlImgCache[url]; reject(new Error(url)); };
    img.src = url;
  });
  return urlImgCache[url];
}

async function loadCardPokemonImages(numCards) {
  const out = [];
  for (let i = 1; i <= numCards; i++) out.push(await loadSprite(pokeForCard(i).id));
  return out;
}

// =================== QR ===================

function drawQR(ctx, text, x, y, size) {
  const qr = qrcode(0, 'M');
  qr.addData(text);
  qr.make();
  const count = qr.getModuleCount();
  const quiet = 3;
  const cell = size / (count + quiet * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(x, y, size, size);
  ctx.fillStyle = '#000000';
  for (let r = 0; r < count; r++) {
    for (let c = 0; c < count; c++) {
      if (qr.isDark(r, c)) {
        ctx.fillRect(Math.floor(x + (c + quiet) * cell), Math.floor(y + (r + quiet) * cell), Math.ceil(cell), Math.ceil(cell));
      }
    }
  }
}

function drawLabeledQR(ctx, text, label, x, y, size) {
  ctx.fillStyle = '#FFFFFF';
  drawRoundedRect(ctx, x - 8, y - 8, size + 16, size + 16, 12);
  ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#1A1A1A'; ctx.stroke();
  drawQR(ctx, text, x, y, size);
  // Small label tab on top of the QR frame so people know which one is which.
  ctx.font = 'bold 22px Arial';
  const tw = ctx.measureText(label).width + 20;
  drawRoundedRect(ctx, x + size / 2 - tw / 2, y - 8 - 30, tw, 30, 8);
  ctx.fillStyle = '#1A1A1A'; ctx.fill();
  ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center';
  ctx.fillText(label, x + size / 2, y - 8 - 8);
}

function drawCardQR(canvas, poke) {
  const ctx = canvas.getContext('2d');
  const size = parseInt(document.getElementById('qrSizeInput').value) || 190;
  const num = id => document.getElementById(id).value;
  const x = num('qrXInput') === '' ? canvas.width - size - 44 : parseFloat(num('qrXInput'));
  const y = num('qrYInput') === '' ? canvas.height - size - 44 : parseFloat(num('qrYInput'));
  drawLabeledQR(ctx, dexLink(poke), 'Atrapame', x, y, size);
  if (document.getElementById('dexQrInput').checked) {
    const dx = num('dexQrXInput') === '' ? 44 : parseFloat(num('dexQrXInput'));
    const dy = num('dexQrYInput') === '' ? y : parseFloat(num('dexQrYInput'));
    drawLabeledQR(ctx, pokeCfg.dexUrl, 'Tu Pokédex', dx, dy, size);
  }
}

// Small team symbol next to "Cartón N°", for group games after the bingo.
const SYMBOL_NAMES = { estrella: 'Estrella', circulo: 'Círculo', triangulo: 'Triángulo', cuadrado: 'Cuadrado', diamante: 'Diamante' };
function teamSymbolFor(cardNum) { return TEAM_SYMBOLS[(cardNum - 1) % TEAM_SYMBOLS.length]; }
function drawSymbolShape(ctx, sym, cx, cy, r) {
  ctx.beginPath();
  if (sym === 'circulo') ctx.arc(cx, cy, r, 0, Math.PI * 2);
  else if (sym === 'cuadrado') ctx.rect(cx - r * 0.85, cy - r * 0.85, r * 1.7, r * 1.7);
  else if (sym === 'triangulo') { ctx.moveTo(cx, cy - r); ctx.lineTo(cx + r * 0.95, cy + r * 0.8); ctx.lineTo(cx - r * 0.95, cy + r * 0.8); ctx.closePath(); }
  else if (sym === 'diamante') { ctx.moveTo(cx, cy - r); ctx.lineTo(cx + r * 0.75, cy); ctx.lineTo(cx, cy + r); ctx.lineTo(cx - r * 0.75, cy); ctx.closePath(); }
  else { // estrella
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * 0.45 : r;
      const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
      if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y);
    }
    ctx.closePath();
  }
}
function drawTeamSymbol(canvas, cardNum) {
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  drawSymbolShape(ctx, teamSymbolFor(cardNum), W / 2 - 178, H - 142, 16);
  ctx.fillStyle = '#1D2C5E'; ctx.fill();
}

// =================== Loose cards PDF ===================

function drawEgg(ctx, cx, cy, s) {
  ctx.save();
  ctx.beginPath(); ctx.ellipse(cx, cy + 0.06 * s, 0.4 * s, 0.5 * s, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#FFF6DD'; ctx.fill(); ctx.lineWidth = 0.04 * s; ctx.strokeStyle = '#1A1A1A'; ctx.stroke();
  ctx.fillStyle = '#7AC74C';
  [[-0.16, -0.12, 0.1, 0.08], [0.12, 0.16, 0.13, 0.1], [-0.1, 0.32, 0.07, 0.05], [0.16, -0.2, 0.06, 0.05]].forEach(([x, y, rx, ry]) => {
    ctx.beginPath(); ctx.ellipse(cx + x * s, cy + y * s, rx * s, ry * s, 0, 0, Math.PI * 2); ctx.fill();
  });
  ctx.restore();
}

function drawMissingno(ctx, cx, cy, s) {
  let seed = 7; const r = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const pal = ['#1A1A1A', '#5B4A8B', '#B8B8B8', '#FFFFFF', '#8E6FD8'];
  const bw = s / 10, bh = s / 15;
  for (let y = 0; y < 14; y++) for (let x = 0; x < 7; x++) {
    if (x > 4 && y < 5) continue;
    ctx.fillStyle = pal[Math.floor(r() * pal.length)];
    ctx.fillRect(cx - s * 0.35 + x * bw, cy - s * 0.5 + y * bh, bw + 1, bh + 1);
  }
}

// Special loose cards that are not Pokémon: eggs and MissingNo.
function drawStoneCard(canvas, stone, img) {
  const W = 1125, H = 750;
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  const st = STONE_TYPES[stone.type];
  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.setLineDash([14, 10]); ctx.strokeStyle = '#BBBBBB'; ctx.lineWidth = 3; ctx.strokeRect(1.5, 1.5, W - 3, H - 3); ctx.restore();
  drawRoundedRect(ctx, 24, 24, W - 48, H - 48, 34);
  ctx.fillStyle = '#FFFBF2'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = st.color; ctx.stroke();
  ctx.save(); drawRoundedRect(ctx, 24, 24, W - 48, H - 48, 34); ctx.clip();
  ctx.fillStyle = st.color; ctx.fillRect(24, 24, W - 48, 108); ctx.restore();
  ctx.fillStyle = '#1A1A1A'; ctx.textAlign = 'left'; ctx.font = 'bold 44px Arial';
  ctx.fillText('¡Una piedra evolutiva!', 60, 96);
  ctx.beginPath(); ctx.arc(300, 400, 220, 0, Math.PI * 2);
  ctx.fillStyle = lightenHex(st.color, 0.65); ctx.fill();
  if (img) { ctx.imageSmoothingEnabled = false; ctx.drawImage(img, 300 - 160, 400 - 160, 320, 320); ctx.imageSmoothingEnabled = true; }
  ctx.textAlign = 'center'; ctx.fillStyle = '#1A1A1A'; ctx.font = 'bold 50px Arial';
  ctx.fillText(st.name, 300, 682);
  const qs = 440, qx = W - qs - 70, qy = 160;
  drawQR(ctx, pokeCfg.dexUrl + '#' + stone.code, qx, qy, qs);
  ctx.font = 'bold 30px Arial';
  ctx.fillText('Escaneá con tu Pokédex', qx + qs / 2, qy + qs + 46);
  ctx.font = '26px Arial'; ctx.fillStyle = '#5A5A5A';
  ctx.fillText('Hace evolucionar a algunos Pokémon', qx + qs / 2, qy + qs + 86);
}

function drawSpecialCard(canvas, kind, code) {
  const W = 1125, H = 750;
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  const glitch = kind === 'missingno';
  const color = glitch ? '#5B4A8B' : '#E9DCC0';
  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.setLineDash([14, 10]); ctx.strokeStyle = '#BBBBBB'; ctx.lineWidth = 3; ctx.strokeRect(1.5, 1.5, W - 3, H - 3); ctx.restore();
  drawRoundedRect(ctx, 24, 24, W - 48, H - 48, 34);
  ctx.fillStyle = glitch ? '#F1EEF7' : '#FFFBF2'; ctx.fill();
  ctx.lineWidth = 10; ctx.strokeStyle = color; ctx.stroke();
  ctx.save(); drawRoundedRect(ctx, 24, 24, W - 48, H - 48, 34); ctx.clip();
  ctx.fillStyle = color; ctx.fillRect(24, 24, W - 48, 108);
  if (glitch) {
    for (let i = 0; i < 26; i++) { ctx.fillStyle = ['#f0f', '#0ff', '#1A1A1A', '#fff'][i % 4]; ctx.fillRect(24 + Math.random() * (W - 48), 24 + Math.random() * (H - 48), 20 + Math.random() * 120, 6 + Math.random() * 14); }
  }
  ctx.restore();
  ctx.fillStyle = glitch ? '#FFFFFF' : '#1A1A1A';
  ctx.textAlign = 'left'; ctx.font = 'bold 44px ' + (glitch ? 'monospace' : 'Arial');
  ctx.fillText(glitch ? '¡¿Un P0kém0n salvaj3?!' : '¡Encontraste un huevo!', 60, 96);
  ctx.beginPath(); ctx.arc(300, 400, 220, 0, Math.PI * 2);
  ctx.fillStyle = glitch ? '#DCD3EE' : '#E8F5DC'; ctx.fill();
  if (glitch) drawMissingno(ctx, 300, 400, 360); else drawEgg(ctx, 300, 390, 360);
  ctx.textAlign = 'center'; ctx.fillStyle = '#1A1A1A'; ctx.font = 'bold 54px ' + (glitch ? 'monospace' : 'Arial');
  ctx.fillText(glitch ? 'MISSINGNO.' : 'Huevo', 300, 682);
  const qs = 440, qx = W - qs - 70, qy = 160;
  drawQR(ctx, pokeCfg.dexUrl + '#' + code, qx, qy, qs);
  ctx.font = 'bold 30px Arial';
  ctx.fillText(glitch ? 'Esc4neá s1 te atrev3s' : 'Escaneá con tu Pokédex', qx + qs / 2, qy + qs + 46);
  ctx.font = '26px Arial'; ctx.fillStyle = '#5A5A5A';
  ctx.fillText(glitch ? '???' : 'Eclosiona en ' + POKE_ODDS.eggHatchMin + ' min', qx + qs / 2, qy + qs + 86);
}

function drawLooseCard(canvas, poke, img) {
  const W = 1125, H = 750;
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  const ty = POKE_TYPES[poke.type];
  const borderColor = poke.rare ? '#D4A017' : ty.color;

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, W, H);

  // light dashed cut line on the edge
  ctx.save();
  ctx.setLineDash([14, 10]);
  ctx.strokeStyle = '#BBBBBB'; ctx.lineWidth = 3;
  ctx.strokeRect(1.5, 1.5, W - 3, H - 3);
  ctx.restore();

  drawRoundedRect(ctx, 24, 24, W - 48, H - 48, 34);
  ctx.fillStyle = '#FFFBF2'; ctx.fill();
  ctx.lineWidth = poke.rare ? 16 : 10; ctx.strokeStyle = borderColor; ctx.stroke();

  // header band
  ctx.save();
  drawRoundedRect(ctx, 24, 24, W - 48, H - 48, 34);
  ctx.clip();
  ctx.fillStyle = ty.color;
  ctx.fillRect(24, 24, W - 48, 108);
  ctx.restore();

  ctx.fillStyle = '#1A1A1A';
  ctx.textAlign = 'left';
  ctx.font = 'bold 44px Arial';
  ctx.fillText('¡Un Pokémon salvaje apareció!', 60, 96);
  if (poke.rare) {
    ctx.textAlign = 'right';
    ctx.font = 'bold 40px Arial';
    ctx.fillText(poke.type === 'legendario' ? 'LEGENDARIO ★' : 'RARO ★', W - 60, 96);
  }

  // sprite on a colored circle
  ctx.beginPath();
  ctx.arc(300, 400, 220, 0, Math.PI * 2);
  ctx.fillStyle = lightenHex(ty.color, 0.6); ctx.fill();
  if (img) ctx.drawImage(img, 300 - 200, 400 - 200, 400, 400);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#1A1A1A';
  ctx.font = 'bold 54px Arial';
  ctx.fillText(poke.name, 300, 682);

  // QR
  const qs = 440;
  const qx = W - qs - 70, qy = 160;
  drawQR(ctx, dexLink(poke), qx, qy, qs);
  ctx.font = 'bold 30px Arial';
  ctx.fillText('Escaneá con tu Pokédex', qx + qs / 2, qy + qs + 46);
  ctx.font = '26px Arial';
  ctx.fillStyle = ty.dark;
  ctx.fillText('Tipo ' + ty.name, qx + qs / 2, qy + qs + 86);
}

async function generateLoosePDF() {
  const progress = document.getElementById('cardsProgress');
  const btn = document.getElementById('generateLooseBtn');
  btn.disabled = true;
  const loose = POKEMON.filter(p => p.where === 'suelto');
  progress.textContent = 'Cargando imágenes de los Pokémon...';
  let imgs;
  try {
    imgs = await Promise.all(loose.map(p => loadSprite(p.id)));
  } catch (err) {
    alert('No se pudieron cargar las imágenes de los Pokémon, revisá la conexión a internet.');
    btn.disabled = false; progress.textContent = '';
    return;
  }
  const { jsPDF } = window.jspdf;
  const pdf = new jsPDF({ unit: 'in', format: 'letter' });
  const cw = 3.75, ch = 2.5, left = 0.5, top = 0.5;
  const canvas = document.createElement('canvas');
  let stoneImgs = {};
  try { for (const t of Object.keys(STONE_TYPES)) stoneImgs[t] = await loadUrlImage(stoneSprite(t)); } catch (e) { stoneImgs = {}; }
  const items = loose.map((p, i) => ({ p, img: imgs[i] }))
    .concat(STONES.map(s => ({ stone: s })))
    .concat(EGG_CODES.map(code => ({ special: 'egg', code })))
    .concat([{ special: 'missingno', code: MISSINGNO_CODE }]);
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    if (it.stone) drawStoneCard(canvas, it.stone, stoneImgs[it.stone.type]);
    else if (it.special) drawSpecialCard(canvas, it.special, it.code); else drawLooseCard(canvas, it.p, it.img);
    const pos = i % 8;
    if (i > 0 && pos === 0) pdf.addPage();
    const col = pos % 2, row = Math.floor(pos / 2);
    pdf.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', left + col * cw, top + row * ch, cw, ch);
    progress.textContent = 'Generando suelto ' + (i + 1) + ' de ' + items.length + '...';
    await new Promise(r => setTimeout(r, 0));
  }
  pdf.save('pokemon_sueltos.pdf');
  progress.textContent = 'Listo, se descargó el PDF con ' + loose.length + ' Pokémon sueltos, ' + STONES.length + ' piedras, ' + EGG_CODES.length + ' huevos y MissingNo.';
  btn.disabled = false;
}

// =================== Battles and bosses ===================

function parseCardList(str) {
  const seen = new Set();
  return (str || '').split(/[^0-9]+/).map(s => parseInt(s, 10))
    .filter(n => n > 0 && !seen.has(n) && seen.add(n));
}

function pokeInfo(card) {
  const p = pokeForCard(card);
  return { card, pokeId: p.id, name: p.name, type: p.type };
}

function runBattle(cards) {
  const fighters = cards.map(pokeInfo);
  let alive = fighters.slice();
  const rounds = [];
  for (let guard = 0; guard < 30; guard++) {
    const rolls = alive.map(f => {
      const roll = 1 + Math.floor(Math.random() * 6);
      const beats = alive.filter(o => o !== f && typeBeats(f.type, o.type)).length;
      return { card: f.card, roll, bonus: beats * 2, total: roll + beats * 2 };
    });
    rounds.push(rolls);
    const max = Math.max(...rolls.map(r => r.total));
    const top = rolls.filter(r => r.total === max).map(r => r.card);
    if (top.length === 1) return { kind: 'battle', fighters, rounds, winner: top[0] };
    alive = alive.filter(f => top.includes(f.card));
  }
  const last = rounds[rounds.length - 1];
  return { kind: 'battle', fighters, rounds, winner: last[0].card };
}

function runBoss(boss, excluded) {
  const attackers = bossAttackers(boss);
  const eligible = [];
  for (let c = 1; c <= pokeCfg.numCards; c++) {
    if (excluded.includes(c)) continue;
    if (attackers.includes(pokeForCard(c).type)) eligible.push(c);
  }
  const winner = eligible.length ? eligible[Math.floor(Math.random() * eligible.length)] : null;
  return { kind: 'boss', boss, attackers, eligible, winner, winnerInfo: winner ? pokeInfo(winner) : null };
}

function sendPokeEvent(ev) {
  syncChannel.postMessage({ tipo: 'poke', evento: ev });
}

function typePill(t) {
  const ty = POKE_TYPES[t];
  return '<span class="type-pill" style="background:' + ty.color + '">' + ty.name + '</span>';
}

function chipHTML(info) {
  return '<div class="poke-chip"><img src="' + pokeSprite(info.pokeId) + '" alt="">Cartón ' + info.card + ': ' + info.name + ' ' + typePill(info.type) + '</div>';
}

// =================== Panel UI ===================

function renderBattlePreview() {
  const cards = parseCardList(document.getElementById('battleCardsInput').value);
  document.getElementById('battlePreview').innerHTML = cards.map(c => chipHTML(pokeInfo(c))).join('');
}

function renderBosses() {
  const grid = document.getElementById('bossGrid');
  grid.innerHTML = '';
  POKE_BOSSES.forEach(b => {
    const el = document.createElement('div');
    el.className = 'boss-card';
    const weak = bossAttackers(b).map(typePill).join(' ');
    el.innerHTML = '<img src="' + pokeSprite(b.pokeId) + '" alt=""><div class="ld">' + b.leader + '</div>' +
      '<div class="pk">' + b.pokeName + (b.typeName ? ', tipo ' + b.typeName : '') + '</div>' +
      '<div style="margin-top:4px;">' + (b.weakTo ? weak : '<span style="font-size:11px;">Todos atacan</span>') + '</div>';
    el.onclick = () => {
      const excluded = parseCardList(document.getElementById('bossExcludeInput').value);
      const ev = runBoss(b, excluded);
      sendPokeEvent(ev);
      const res = document.getElementById('bossResult');
      if (!ev.winner) {
        res.innerHTML = 'No hay cartones que puedan atacar a ' + b.pokeName + '.';
      } else {
        res.innerHTML = 'Atacan: ' + ev.attackers.map(typePill).join(' ') + ' (' + ev.eligible.length + ' cartones)<br>' +
          '<span class="win">Gana el cartón ' + ev.winner + ', ' + ev.winnerInfo.name + '</span>';
      }
    };
    grid.appendChild(el);
  });
}

function renderReference() {
  const rt = document.getElementById('refTypes');
  rt.innerHTML = POKE_TYPE_ORDER.map(t => {
    const beats = POKE_TYPES[t].strong;
    return '<div style="margin:3px 0;">' + typePill(t) + ' le gana a ' + beats.map(typePill).join(' ') + '</div>';
  }).join('');

  const rc = document.getElementById('refCards');
  rc.innerHTML = '';
  for (let c = 1; c <= pokeCfg.numCards; c++) {
    const p = pokeForCard(c);
    const d = document.createElement('div');
    d.style.borderLeftColor = POKE_TYPES[p.type].color;
    d.textContent = 'Cartón ' + c + ': ' + p.name + ' · ' + SYMBOL_NAMES[teamSymbolFor(c)];
    rc.appendChild(d);
  }
  const rl = document.getElementById('refLoose');
  rl.innerHTML = '';
  POKEMON.filter(p => p.where === 'suelto').forEach(p => {
    const d = document.createElement('div');
    d.style.borderLeftColor = POKE_TYPES[p.type].color;
    d.textContent = p.name + (p.rare ? ' ★' : '');
    rl.appendChild(d);
  });
  STONES.forEach(s => { const d = document.createElement('div'); d.style.borderLeftColor = STONE_TYPES[s.type].color; d.textContent = STONE_TYPES[s.type].name; rl.appendChild(d); });
  EGG_CODES.forEach((code, i) => { const d = document.createElement('div'); d.style.borderLeftColor = '#E9DCC0'; d.textContent = 'Huevo ' + (i + 1); rl.appendChild(d); });
  const mn = document.createElement('div'); mn.style.borderLeftColor = '#5B4A8B'; mn.textContent = 'MissingNo. (escondelo bien)'; rl.appendChild(mn);
}

function openPokePanel() {
  document.getElementById('pokeNumCardsInput').value = pokeCfg.numCards;
  document.getElementById('dexUrlInput').value = pokeCfg.dexUrl;
  renderReference();
  renderBattlePreview();
  document.getElementById('pokeOverlay').classList.remove('hidden');
}

document.getElementById('pokeToggle').onclick = openPokePanel;
document.getElementById('closePokeBtn').onclick = () => document.getElementById('pokeOverlay').classList.add('hidden');
document.getElementById('pokeScreenBackBtn').onclick = () => syncChannel.postMessage({ tipo: 'pokeCerrar' });

document.querySelectorAll('.poke-tabs button').forEach(b => {
  b.onclick = () => {
    document.querySelectorAll('.poke-tabs button').forEach(x => x.classList.toggle('on', x === b));
    document.querySelectorAll('.poke-tab').forEach(t => t.classList.toggle('hidden', t.id !== 'tab-' + b.dataset.tab));
  };
});

document.getElementById('battleCardsInput').addEventListener('input', renderBattlePreview);
document.getElementById('battleBtn').onclick = () => {
  const cards = parseCardList(document.getElementById('battleCardsInput').value);
  const res = document.getElementById('battleResult');
  if (cards.length < 2) { res.textContent = 'Escribí al menos dos números de cartón.'; return; }
  const ev = runBattle(cards);
  sendPokeEvent(ev);
  const w = ev.fighters.find(f => f.card === ev.winner);
  res.innerHTML = ev.rounds.map((r, i) => 'Ronda ' + (i + 1) + ': ' + r.map(x => 'C' + x.card + ' ' + x.roll + (x.bonus ? '+' + x.bonus : '') + '=' + x.total).join(', ')).join('<br>') +
    '<br><span class="win">Gana el cartón ' + w.card + ', ' + w.name + '</span>';
};

document.getElementById('pokeSaveBtn').onclick = () => {
  pokeCfg.numCards = Math.max(1, parseInt(document.getElementById('pokeNumCardsInput').value) || 20);
  pokeCfg.dexUrl = document.getElementById('dexUrlInput').value.trim() || DEFAULT_DEX_URL;
  savePokeCfg();
  renderReference();
  document.getElementById('pokeSaveBtn').textContent = 'Guardado';
  setTimeout(() => document.getElementById('pokeSaveBtn').textContent = 'Guardar ajustes', 1200);
};

document.getElementById('generateLooseBtn').onclick = generateLoosePDF;


// =================== Pokéflauta (Snorlax a media partida) ===================

const FLUTE_KEY = 'bingo_pokemon_flute_v1';
let fluteState = (() => { try { return JSON.parse(localStorage.getItem(FLUTE_KEY) || 'null') || { done: false }; } catch (e) { return { done: false }; } })();
let fluteActive = null; // { url, expires, song }

function saveFlute() { localStorage.setItem(FLUTE_KEY, JSON.stringify(fluteState)); }

function fluteTarget() { return Math.max(1, Math.ceil(SONGS.length / 2)); }

function renderFluteStatus() {
  const el = document.getElementById('fluteStatus');
  if (!el) return;
  if (fluteActive && Date.now() < fluteActive.expires) el.textContent = 'Snorlax está despierto en la pantalla ahora mismo.';
  else if (fluteState.done) el.textContent = 'La Pokéflauta ya sonó en esta partida.';
  else el.textContent = 'Va a sonar con la canción número ' + fluteTarget() + ' que se cante (van ' + called.length + ').';
}

function startFlute(songNum) {
  const expires = Date.now() + POKE_ODDS.fluteMin * 60000;
  fluteActive = { url: pokeCfg.dexUrl + '#' + fluteToken(expires), expires, song: songNum };
  fluteState.done = true;
  saveFlute();
  syncChannel.postMessage({ tipo: 'flauta', url: fluteActive.url, expires });
  renderFluteStatus();
}

function endFlute() {
  if (!fluteActive) return;
  fluteActive = null;
  syncChannel.postMessage({ tipo: 'flautaFin' });
  renderFluteStatus();
}

const playSongBase = playSong;
playSong = function (num, manual) {
  if (fluteActive && fluteActive.song !== num) endFlute();
  playSongBase(num, manual);
  if (!fluteState.done && called.length === fluteTarget()) startFlute(num);
};

syncChannel.addEventListener('message', e => {
  if (e.data && e.data.tipo === 'conectada' && fluteActive && Date.now() < fluteActive.expires) {
    syncChannel.postMessage({ tipo: 'flauta', url: fluteActive.url, expires: fluteActive.expires });
  }
});

document.getElementById('fluteNowBtn').onclick = () => startFlute(currentNum);
document.getElementById('fluteResetBtn').onclick = () => { endFlute(); fluteState.done = false; saveFlute(); renderFluteStatus(); };
document.getElementById('pokeToggle').addEventListener('click', renderFluteStatus);
setInterval(() => { if (fluteActive && Date.now() > fluteActive.expires) endFlute(); }, 5000);
// When the bingo is reset, the flute can sound again in the new game.
document.getElementById('resetBtn').addEventListener('click', () => setTimeout(() => {
  if (called.length === 0) { endFlute(); fluteState.done = false; saveFlute(); }
}, 0));
document.getElementById('saveSongsBtn').addEventListener('click', () => setTimeout(() => {
  if (called.length === 0) { endFlute(); fluteState.done = false; saveFlute(); }
}, 0));
