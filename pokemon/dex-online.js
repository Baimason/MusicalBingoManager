// Online part of the Pokédex: leaderboard sync, Team Rocket, raids and duels.
// Loaded after the main script of dex.html, so it uses its globals (state, render, queuePopup, toast...).

(function () {
  const css = `
  #onlineCard .row { display: flex; gap: 8px; margin-top: 8px; }
  #onlineCard .row button { flex: 1; font-size: 14px; padding: 10px; }
  #onlineStatus { font-size: 12px; color: #8a7a5c; }
  #onlineCard .row button:disabled { opacity: .5; }
  .room-code { font-size: 54px; font-weight: 900; letter-spacing: 4px; text-align: center; background: white; color: #1a1a1a; border-radius: 16px; padding: 10px 0; margin: 10px 0 14px; }
  .code-input { display: block; width: 100%; box-sizing: border-box; font-size: 40px; font-weight: 900; letter-spacing: 8px; text-align: center; padding: 12px; border-radius: 14px; border: 3px solid #1a1a1a; margin: 14px 0; }
  .qrbox.small { width: fit-content; margin: 6px auto 10px; }
  .qrbox.small canvas { width: 160px; height: 160px; }
  #raidBanner { position: sticky; top: 92px; z-index: 6; margin: 0 0 14px; background: #C0262D; color: white; border: 3px solid #1A1A1A; border-radius: 14px; padding: 10px 12px; display: flex; align-items: center; gap: 10px; animation: pulse 1.2s infinite; }
  #raidBanner img { width: 54px; height: 54px; object-fit: contain; }
  #raidBanner b { flex: 1; font-size: 15px; }
  #raidBanner button { padding: 8px 12px; font-size: 14px; background: #FFCB05; }
  @keyframes pulse { 0%, 100% { box-shadow: 0 0 0 0 rgba(192,38,45,.6); } 50% { box-shadow: 0 0 0 8px rgba(192,38,45,0); } }
  .fullview { position: fixed; inset: 0; z-index: 25; background: #1D2C5E; color: white; display: flex; flex-direction: column; align-items: center; padding: 16px; overflow-y: auto; }
  .fullview h2 { margin: 6px 0; text-align: center; }
  .fullview .sub { color: #C9D6F2; font-size: 14px; text-align: center; margin-bottom: 10px; }
  .fullview .close { position: absolute; top: 10px; right: 12px; background: white; padding: 6px 12px; font-size: 14px; }
  .hpbar { width: 100%; max-width: 420px; height: 22px; border: 3px solid white; border-radius: 12px; overflow: hidden; background: #0E1735; }
  .hpbar > div { height: 100%; background: linear-gradient(90deg, #4CAF50, #8BC34A); transition: width .25s; }
  .hpbar.low > div { background: linear-gradient(90deg, #E53935, #FF7043); }
  #raidBoss { width: min(60vw, 260px); height: min(60vw, 260px); object-fit: contain; margin: 8px 0; }
  #raidBoss.hit { animation: hit .15s; }
  @keyframes hit { 0% { transform: translateX(0); filter: brightness(1); } 50% { transform: translateX(-8px); filter: brightness(2.5); } 100% { transform: translateX(0); } }
  #tapBtn { width: min(70vw, 280px); height: min(70vw, 280px); border-radius: 50%; background: radial-gradient(circle at 50% 40%, #FFE27A, #FFCB05 60%, #E0A800); border: 6px solid white; display: flex; flex-direction: column; align-items: center; justify-content: center; font-size: 26px; font-weight: 900; color: #1D2C5E; touch-action: manipulation; user-select: none; -webkit-user-select: none; margin: 10px 0; position: relative; }
  #tapBtn img { width: 45%; height: 45%; object-fit: contain; pointer-events: none; }
  #tapBtn:active { transform: scale(.95); }
  #tapBtn.off { filter: grayscale(1); opacity: .6; }
  .dmgfloat { position: absolute; font-weight: 900; font-size: 26px; color: white; text-shadow: 0 0 4px #000; pointer-events: none; animation: floatUp .7s forwards; }
  @keyframes floatUp { 0% { opacity: 1; transform: translateY(0); } 100% { opacity: 0; transform: translateY(-70px); } }
  .pick-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(96px, 1fr)); gap: 8px; width: 100%; max-width: 520px; }
  .pick { background: white; color: #1A1A1A; border: 3px solid #1A1A1A; border-radius: 12px; padding: 6px; text-align: center; font-size: 12px; font-weight: bold; position: relative; }
  .pick img { width: 64px; height: 64px; object-fit: contain; display: block; margin: 0 auto; }
  .pick .eff { font-size: 10px; margin-top: 2px; }
  .pick.sel { border-color: #FFCB05; box-shadow: 0 0 0 3px #FFCB05; }
  .pick.used { opacity: .3; }
  .qrbox { background: white; padding: 12px; border-radius: 16px; margin: 10px 0; }
  .qrbox canvas { width: min(72vw, 300px); height: min(72vw, 300px); display: block; image-rendering: pixelated; }
  .vs-row { display: flex; align-items: center; justify-content: center; gap: 10px; margin: 10px 0; }
  .vs-row .side { text-align: center; width: 40%; }
  .vs-row img { width: 100%; max-width: 140px; aspect-ratio: 1; object-fit: contain; }
  .rounds { font-size: 14px; margin: 8px 0; text-align: center; line-height: 1.6; }
  .team-mini { display: flex; gap: 6px; justify-content: center; margin: 6px 0; }
  .team-mini img { width: 56px; height: 56px; object-fit: contain; background: rgba(255,255,255,.12); border-radius: 10px; }
  .team-mini img.used { opacity: .25; }
  .fullview button.big { margin-top: 12px; background: #FFCB05; min-width: 200px; }
  .lost-list { width: 100%; max-width: 420px; }
  .lost-list .item { background: rgba(255,255,255,.1); border-radius: 12px; padding: 10px; margin: 6px 0; display: flex; align-items: center; gap: 10px; }
  .lost-list .item b { flex: 1; }
  `;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  const MEOWTH = 52, POKEBALL_IMG = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png';
  const dexBase = location.origin + location.pathname;
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));

  function setRegionTitle(r) {
    const t = r ? 'Pokédex de la región de ' + r : 'Pokédex del Bingo';
    $('dexTitle').textContent = t;
    document.title = t;
  }
  try { setRegionTitle(localStorage.getItem('pokedex_region') || ''); } catch (e) {}

  // ---------- UI scaffolding ----------
  const main = document.querySelector('main');
  const hostBtn = $('btnHost');
  main.insertAdjacentHTML('afterbegin', '<div id="raidBanner" class="hidden"></div>');
  hostBtn.insertAdjacentHTML('beforebegin', `
    <div class="card" id="onlineCard">
      <b>Juego en línea</b> <span id="onlineStatus">conectando...</span>
      <div class="row" id="onlineRow">
        <button id="btnDuel" disabled>Crear sala de duelo</button>
        <button id="btnJoin" disabled>Unirme con código</button>
      </div>
      <div class="row"><button id="btnLost" class="hidden">Pokébolas perdidas</button></div>
    </div>`);
  document.body.insertAdjacentHTML('beforeend', `
    <div class="fullview hidden" id="raidView"></div>
    <div class="fullview hidden" id="duelView"></div>
    <div class="fullview hidden" id="lostView"></div>`);

  function drawQRTo(canvas, text) {
    const qr = qrcode(0, 'M'); qr.addData(text); qr.make();
    const n = qr.getModuleCount(), q = 3, size = 600, cell = size / (n + q * 2);
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, size, size); ctx.fillStyle = '#000';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) ctx.fillRect(Math.floor((c + q) * cell), Math.floor((r + q) * cell), Math.ceil(cell), Math.ceil(cell));
  }

  function myMons() {
    // Captured, not stolen. Used as attackers in raids and duels.
    return POKEMON.filter(p => state.caught[p.code] && !state.caught[p.code].stolen)
      .map(p => ({ code: p.code, id: p.id, name: p.name, type: p.type, dtype: p.duelType || p.type, shiny: !!state.caught[p.code].shiny }));
  }
  const spriteOf = m => m.shiny ? pokeShinySprite(m.id) : pokeSprite(m.id);

  // ---------- Leaderboard sync ----------
  let syncTimer = null;
  window.afterRender = sc => {
    if (!Online.available || !state.name) return;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => {
      Online.ref('players/' + Online.uid).update({
        name: state.name, pts: sc.pts, count: sc.count, shinies: sc.shinies, seen: firebase.database.ServerValue.TIMESTAMP
      });
    }, 800);
  };

  let players = {};

  async function start() {
    const ok = await Online.ready;
    if (!ok) {
      $('onlineStatus').textContent = 'sin conexión (' + (Online.error || 'error desconocido') + ')';
      $('onlineRow').innerHTML = '<button id="btnRetry">Reintentar</button>';
      $('btnRetry').onclick = () => location.reload();
      if (pendingOnline || window.queuedOnlineCode) toast('No se pudo conectar. Revisá el internet y tocá Reintentar');
      return;
    }
    $('onlineStatus').textContent = 'conectado';
    $('btnDuel').disabled = false; $('btnJoin').disabled = false;
    firebase.database().ref('.info/connected').on('value', s => { $('onlineStatus').textContent = s.val() ? 'conectado' : 'sin conexión'; });
    Online.ref('players').on('value', s => { players = s.val() || {}; });
    Online.ref('config/region').on('value', s => {
      const r = (s.val() || '').trim();
      try { localStorage.setItem('pokedex_region', r); } catch (e) {}
      setRegionTitle(r);
    });
    Online.ref('bonus/' + Online.uid).on('value', s => {
      const b = s.val() || {};
      window.onlineBonusDetail = b;
      onlineBonus = Object.values(b).reduce((a, v) => a + (v || 0), 0);
      render();
    });
    setInterval(() => render(), 60000);
    render();
    watchRockets();
    watchRaid();
    $('btnDuel').onclick = createDuel;
    $('btnJoin').onclick = showJoin;
    $('btnLost').onclick = showLost;
    // A code scanned before the connection was ready.
    if (pendingOnline) { const p = pendingOnline; pendingOnline = null; onlineCode(p.kind, p.code); }
  }

  // ---------- Team Rocket ----------
  let myLost = {}; // rockets where I hold the lost Pokéball

  window.afterNewCapture = p => {
    if (!Online.available || !roll(POKE_ODDS.rocket || 15)) return;
    const now = Online.now();
    const others = Object.entries(players).filter(([uid, pl]) => uid !== Online.uid && pl && pl.name && pl.seen && now - pl.seen < 10 * 60000);
    if (!others.length) return;
    const pool = POKEMON.filter(x => !x.rare && state.caught[x.code] && !state.caught[x.code].shiny && !state.caught[x.code].stolen);
    if (!pool.length) return;
    const victimMon = pool[Math.floor(Math.random() * pool.length)];
    const [holderUid, holder] = others[Math.floor(Math.random() * others.length)];
    const ref = Online.ref('rockets').push();
    ref.set({ victimUid: Online.uid, victimName: state.name, holderUid, holderName: holder.name, code: victimMon.code, status: 'lost', t: firebase.database.ServerValue.TIMESTAMP });
    state.caught[victimMon.code].stolen = ref.key;
    saveState(); render();
    queuePopup({
      kind: 'ditto', header: '¡Prepárense para los problemas!', img: pokeSprite(MEOWTH), title: '¡El Team Rocket se robó a ' + victimMon.name + '!',
      text: 'En la huida se les cayó la Pokébola cerca de otra persona. Cuando aparezca, escaneá el QR de esa Pokébola para recuperarlo.',
      muted: true, button: '¡Team Rocket!'
    });
  };

  function watchRockets() {
    Online.ref('rockets').orderByChild('holderUid').equalTo(Online.uid).on('value', s => {
      myLost = {};
      const all = s.val() || {};
      Object.entries(all).forEach(([id, r]) => {
        const p = pokeByKey(r.code);
        if (r.status === 'lost') {
          myLost[id] = r;
          if (!state.seen['rk' + id]) {
            state.seen['rk' + id] = 1; saveState();
            queuePopup({ kind: 'normal', header: 'El Team Rocket dejó una Pokébola perdida junto a vos', img: POKEBALL_IMG, title: 'Pokébola perdida',
              text: 'Tiene una etiqueta: es de ' + r.victimName + '. Adentro hay un ' + (p ? p.name : 'Pokémon') + '. Buscá a ' + r.victimName + ' y mostrale el QR en "Pokébolas perdidas".',
              muted: true, button: 'Voy a buscarlo' });
          }
        } else if (r.status === 'returned' && !state.seen['rkok' + id]) {
          state.seen['rkok' + id] = 1; saveState();
          queuePopup({ kind: 'shiny', header: '¡Buena acción!', img: p ? pokeSprite(p.id) : POKEBALL_IMG, title: r.victimName + ' recuperó a ' + (p ? p.name : 'su Pokémon'),
            text: '+' + ONLINE_POINTS.rocketReturn + ' puntos para la tabla final' });
        }
      });
      const n = Object.keys(myLost).length;
      $('btnLost').classList.toggle('hidden', n === 0);
      $('btnLost').textContent = 'Pokébolas perdidas (' + n + ')';
      if (!$('lostView').classList.contains('hidden')) showLost();
    });
  }

  function showLost() {
    const v = $('lostView');
    const items = Object.entries(myLost);
    v.innerHTML = '<button class="close" id="lostClose">Cerrar</button><h2>Pokébolas perdidas</h2>' +
      '<div class="sub">No son tuyas: buscá al dueño y que escanee el QR con su Pokédex.</div>' +
      (items.length ? '<div class="lost-list">' + items.map(([id, r]) => '<div class="item"><img src="' + POKEBALL_IMG + '" width="40" style="image-rendering:pixelated"><b>De ' + esc(r.victimName) + '</b><button data-id="' + id + '">Mostrar QR</button></div>').join('') + '</div>' : '<div class="sub">Ya no tenés ninguna.</div>') +
      '<div id="lostQR"></div>';
    v.classList.remove('hidden');
    $('lostClose').onclick = () => v.classList.add('hidden');
    v.querySelectorAll('button[data-id]').forEach(b => b.onclick = () => {
      const r = myLost[b.dataset.id];
      $('lostQR').innerHTML = '<div class="sub" style="margin-top:10px">' + esc(r.victimName) + ', escaneá esto:</div><div class="qrbox"><canvas></canvas></div>';
      drawQRTo($('lostQR').querySelector('canvas'), dexBase + '#rk' + b.dataset.id);
    });
  }

  async function scanRocket(id) {
    const snap = await Online.ref('rockets/' + id).get();
    const r = snap.val();
    if (!r) { toast('Esa Pokébola ya no existe'); return; }
    const p = pokeByKey(r.code);
    if (r.victimUid !== Online.uid) {
      queuePopup({ kind: 'normal', header: 'Esta Pokébola no es tuya', img: POKEBALL_IMG, title: 'Es de ' + r.victimName, text: 'Que la escanee ' + r.victimName + ' para recuperar su Pokémon', muted: true });
      return;
    }
    if (r.status === 'returned') { toast('Ya habías recuperado ese Pokémon'); return; }
    await Online.ref('rockets/' + id).update({ status: 'returned', returnedAt: firebase.database.ServerValue.TIMESTAMP });
    await Online.addBonus(r.holderUid, 'rocket', ONLINE_POINTS.rocketReturn);
    if (state.caught[r.code]) delete state.caught[r.code].stolen;
    saveState(); render();
    queuePopup({ kind: 'normal', header: '¡Recuperaste tu Pokémon!', img: p ? pokeSprite(p.id) : POKEBALL_IMG, title: p ? p.name : 'Pokémon',
      text: 'Gracias a ' + r.holderName + ', que ganó ' + ONLINE_POINTS.rocketReturn + ' puntos por la buena acción' });
  }

  // ---------- Raids ----------
  let raid = null, raidJoined = null, myDmg = 0, sentDmg = 0, lastTap = 0, flushTimer = null;

  function watchRaid() {
    Online.ref('raid').on('value', s => {
      raid = s.val();
      updateRaidBanner();
      if (raid && raidJoined && raidJoined.raidId === raid.id) renderRaidView();
      if (raid && (raid.status === 'won' || raid.status === 'escaped')) finishRaid();
    });
  }

  function updateRaidBanner() {
    const b = $('raidBanner');
    const open = raid && (raid.status === 'lobby' || raid.status === 'active') && state.name;
    const joined = open && raidJoined && raidJoined.raidId === raid.id;
    if (!open || joined) { b.classList.add('hidden'); return; }
    const boss = raidBoss(raid.bossKey);
    b.innerHTML = '<img src="' + (boss.shiny ? pokeShinySprite(boss.id) : pokeSprite(boss.id)) + '"><b>¡Raid! Apareció ' + esc(boss.name) + '</b><button id="raidJoinBtn">Unirse</button>';
    b.classList.remove('hidden');
    $('raidJoinBtn').onclick = showAttackerPicker;
  }

  function showAttackerPicker() {
    const boss = raidBoss(raid.bossKey);
    let mons = myMons();
    if (!mons.length) mons = [{ code: 'eevee', id: 133, name: 'Eevee prestado', type: null, shiny: false }];
    mons = mons.map(m => Object.assign(m, { mult: raidMultiplier(m.type, boss.type) * (m.shiny ? 1.25 : 1) })).sort((a, b) => b.mult - a.mult);
    const v = $('raidView');
    v.innerHTML = '<button class="close" id="raidClose">Cerrar</button><h2>¿Con quién vas a pelear?</h2>' +
      '<div class="sub">Contra ' + esc(boss.name) + (boss.type ? ' (tipo ' + POKE_TYPES[boss.type].name + ')' : ', que no tiene debilidad') + '. Los de arriba le pegan más.</div>' +
      '<div class="pick-grid">' + mons.map((m, i) => '<div class="pick" data-i="' + i + '"><img src="' + spriteOf(m) + '">' + esc(m.name) + (m.shiny ? ' ✦' : '') +
        '<div class="eff">' + multLabel(m.mult) + ' x' + (Math.round(m.mult * 100) / 100) + '</div></div>').join('') + '</div>';
    v.classList.remove('hidden');
    $('raidClose').onclick = () => v.classList.add('hidden');
    v.querySelectorAll('.pick').forEach(el => el.onclick = () => joinRaid(mons[+el.dataset.i]));
  }

  async function joinRaid(m) {
    raidJoined = { raidId: raid.id, attacker: m, mult: m.mult };
    myDmg = 0; sentDmg = 0;
    await Online.ref('raid/joined/' + Online.uid).set({ n: state.name, id: m.id, shiny: m.shiny, name: m.name });
    updateRaidBanner();
    renderRaidView(true);
  }

  function renderRaidView(build) {
    const v = $('raidView');
    const boss = raidBoss(raid.bossKey);
    if (build || !$('tapBtn')) {
      v.innerHTML = '<button class="close" id="raidClose">Salir</button>' +
        '<h2>' + esc(boss.name) + '</h2><div class="hpbar" id="raidHp"><div></div></div>' +
        '<img id="raidBoss" src="' + (boss.shiny ? pokeShinySprite(boss.id) : pokeSprite(boss.id)) + '">' +
        '<div class="sub" id="raidMsg"></div>' +
        '<div id="tapBtn"><img src="' + spriteOf(raidJoined.attacker) + '"><span>¡TOCÁ!</span></div>' +
        '<div class="sub" id="raidMine"></div>';
      v.classList.remove('hidden');
      $('raidClose').onclick = () => v.classList.add('hidden');
      $('tapBtn').addEventListener('pointerdown', onTap);
    }
    const hp = raid.status === 'lobby' ? 1 : Math.max(0, (raid.hp || 0) / (raid.maxHp || 1));
    $('raidHp').firstElementChild.style.width = (hp * 100) + '%';
    $('raidHp').classList.toggle('low', hp < 0.25);
    const active = raid.status === 'active';
    $('tapBtn').classList.toggle('off', !active);
    if (raid.status === 'lobby') {
      const left = Math.max(0, Math.ceil(((raid.startAt || 0) - Online.now()) / 1000));
      $('raidMsg').textContent = 'Esperando a que empiece' + (left ? ' (' + left + ' s)' : '...') + '. ¡Preparate para tocar sin parar!';
    } else if (active) {
      const left = Math.max(0, Math.ceil(((raid.endAt || 0) - Online.now()) / 1000));
      $('raidMsg').textContent = '¡Tocá! Quedan ' + left + ' s antes de que huya';
    }
    $('raidMine').textContent = 'Tu daño: ' + Math.round(myDmg) + '  ·  ' + raidJoined.attacker.name + ' ' + multLabel(raidJoined.mult);
  }
  setInterval(() => { if (raid && raidJoined && raidJoined.raidId === raid.id && !$('raidView').classList.contains('hidden') && $('tapBtn')) renderRaidView(); }, 1000);

  function onTap(e) {
    e.preventDefault();
    if (!raid || raid.status !== 'active') return;
    const now = performance.now();
    if (now - lastTap < 1000 / RAID_CFG.maxTapsPerSec) return;
    lastTap = now;
    const d = RAID_CFG.dmgPerTap * raidJoined.mult;
    myDmg += d;
    const btn = $('tapBtn');
    const f = document.createElement('div');
    f.className = 'dmgfloat'; f.textContent = '-' + Math.round(d);
    const rect = btn.getBoundingClientRect();
    f.style.left = ((e.clientX || rect.left + rect.width / 2) - rect.left - 15) + 'px';
    f.style.top = ((e.clientY || rect.top + rect.height / 2) - rect.top - 20) + 'px';
    btn.appendChild(f); setTimeout(() => f.remove(), 700);
    const boss = $('raidBoss'); boss.classList.remove('hit'); void boss.offsetWidth; boss.classList.add('hit');
    if (navigator.vibrate) { try { navigator.vibrate(15); } catch (er) {} }
    $('raidMine').textContent = 'Tu daño: ' + Math.round(myDmg) + '  ·  ' + raidJoined.attacker.name + ' ' + multLabel(raidJoined.mult);
    if (!flushTimer) flushTimer = setTimeout(flushDmg, 300);
  }

  function flushDmg() {
    flushTimer = null;
    if (!raid || raid.status !== 'active' || myDmg === sentDmg) return;
    sentDmg = myDmg;
    Online.ref('raid/dmg/' + Online.uid).set({ d: Math.round(myDmg), n: state.name });
  }

  function finishRaid() {
    const key = 'raid' + raid.id;
    if (state.seen[key]) return;
    const participated = raidJoined && raidJoined.raidId === raid.id && myDmg > 0;
    if (!participated) return;
    state.seen[key] = 1;
    const boss = raidBoss(raid.bossKey);
    $('raidView').classList.add('hidden');
    if (raid.status === 'escaped') {
      state.stats.raids++; state.stats.raidDmg += myDmg;
      saveState();
      queuePopup({ kind: 'normal', header: '¡' + boss.name + ' huyó!', img: boss.shiny ? pokeShinySprite(boss.id) : pokeSprite(boss.id), title: 'Se escapó', text: 'No le bajaron toda la vida a tiempo. Será la próxima', muted: true });
      return;
    }
    // Everybody who hit it captures it.
    let text;
    if (boss.id === SNORLAX.id) { if (!state.snorlax) state.snorlax = { t: Date.now(), shiny: !!boss.shiny }; text = 'Snorlax quedó en tu Pokédex'; }
    else if (pokeById(boss.id)) {
      const p = pokeById(boss.id), c = state.caught[p.code];
      if (!c) { register(p, !!boss.shiny); text = ptsText(p, !!boss.shiny); }
      else if (boss.shiny && !c.shiny) { c.shiny = true; text = 'Ya lo tenías, ¡ahora es shiny!'; }
      else text = 'Ya lo tenías en tu Pokédex';
    } else {
      if (!state.raidMons[boss.id]) state.raidMons[boss.id] = { t: Date.now(), shiny: !!boss.shiny };
      text = boss.name + ' quedó en tu Pokédex, +' + POKE_POINTS.snorlax + ' puntos';
    }
    const lastHit = raid.winnerUid === Online.uid;
    state.stats.raids++; state.stats.raidDmg += myDmg; if (lastHit) state.stats.lastHits++;
    saveState(); render();
    queuePopup({
      kind: lastHit || boss.shiny ? 'shiny' : 'normal',
      header: lastHit ? '¡Diste el golpe final!' : '¡Derrotaron a ' + boss.name + '!',
      img: boss.shiny ? pokeShinySprite(boss.id) : pokeSprite(boss.id), title: '¡Capturaste a ' + boss.name + '!',
      text: text + (lastHit ? '. +' + ONLINE_POINTS.raidLastHit + ' puntos por el último golpe, ¡y te ganaste el premio!' : '. El último golpe fue de ' + (raid.winnerName || 'alguien'))
    });
  }

  // ---------- Duels ----------
  let duel = null, duelId = null, duelSide = null, duelPick = [];

  function needThree() {
    if (myMons().length >= 3) return true;
    toast('Necesitás al menos 3 Pokémon en tu Pokédex para pelear');
    return false;
  }

  // Rooms use a 6 digit code. A code is reused once its old duel is finished or older than 30 minutes.
  async function createDuel() {
    if (!needThree()) return;
    const mine = { a: { uid: Online.uid, name: state.name }, status: 'waiting', t: Online.now() };
    for (let tries = 0; tries < 8; tries++) {
      const code = String(Math.floor(100000 + Math.random() * 900000));
      const res = await Online.ref('duels/' + code).transaction(d =>
        (!d || d.status === 'done' || Online.now() - (d.t || 0) > 30 * 60000) ? mine : undefined);
      if (res.committed) { openDuel(code, 'a'); return; }
    }
    toast('No se pudo crear la sala, probá otra vez');
  }

  function showJoin() {
    if (!needThree()) return;
    const v = $('duelView');
    v.classList.remove('hidden');
    v.innerHTML = '<button class="close" id="duelClose">Cerrar</button><h2>Unirme a un duelo</h2>' +
      '<div class="sub">Escribí el código de 6 números que ve tu rival en su pantalla</div>' +
      '<input id="joinCode" class="code-input" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="off" placeholder="000000">' +
      '<button class="big" id="joinOk">Entrar</button>';
    $('duelClose').onclick = () => v.classList.add('hidden');
    const go = () => {
      const c = $('joinCode').value.replace(/\D/g, '');
      if (c.length !== 6) { toast('El código tiene 6 números'); return; }
      joinDuel(c);
    };
    $('joinOk').onclick = go;
    $('joinCode').addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
    setTimeout(() => $('joinCode').focus(), 50);
  }

  async function joinDuel(id) {
    const ref = Online.ref('duels/' + id);
    const d = (await ref.get()).val();
    if (!d || d.status === 'done') { toast('No hay ninguna sala abierta con el código ' + id); return; }
    if (d.a && d.a.uid === Online.uid) { openDuel(id, 'a'); return; }
    if (d.b && d.b.uid === Online.uid) { openDuel(id, 'b'); return; }
    if (d.status !== 'waiting') { toast('Ese duelo ya empezó con otra persona'); return; }
    if (!needThree()) return;
    const res = await ref.child('b').transaction(b => b ? undefined : { uid: Online.uid, name: state.name });
    if (!res.committed) { toast('Alguien se te adelantó en ese duelo'); return; }
    await ref.update({ status: 'picking' });
    openDuel(id, 'b');
  }

  function openDuel(id, side) {
    if (duelId) Online.ref('duels/' + duelId).off();
    duelId = id; duelSide = side; duelPick = [];
    Online.ref('duels/' + id).on('value', s => { duel = s.val(); renderDuel(); });
  }

  function closeDuel() {
    if (duel && duel.status === 'waiting' && duelSide === 'a') Online.ref('duels/' + duelId).remove();
    if (duelId) Online.ref('duels/' + duelId).off();
    duelId = null; duel = null;
    $('duelView').classList.add('hidden');
  }

  const other = s => s === 'a' ? 'b' : 'a';
  // Round resolution: type advantage first, then strength (legendary > evolution > basic), then a coin flip
  // seeded by the duel and round so both phones get the same result.
  const power = m => m.rare ? 3 : m.evo ? 2 : 1;
  function coin(seed) { let h = 2166136261; for (const ch of seed) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) % 2 === 0; }
  function roundWinner(ma, mb, seed) {
    if (typeBeats(ma.type, mb.type)) return { w: 'a', why: 'tipo' };
    if (typeBeats(mb.type, ma.type)) return { w: 'b', why: 'tipo' };
    if (power(ma) !== power(mb)) return { w: power(ma) > power(mb) ? 'a' : 'b', why: 'fuerza' };
    return { w: coin(seed) ? 'a' : 'b', why: 'suerte' };
  }
  const monByCode = code => { const p = pokeByKey(code); return p ? { code, id: p.id, name: p.name, type: p.duelType || p.type, rare: !!p.rare, evo: p.where === 'evo' } : null; };

  function renderDuel() {
    const v = $('duelView');
    v.classList.remove('hidden');
    if (!duel) { v.innerHTML = '<button class="close" id="duelClose">Cerrar</button><h2>El duelo se canceló</h2>'; $('duelClose').onclick = closeDuel; return; }
    const me = duel[duelSide], rival = duel[other(duelSide)];
    let html = '<button class="close" id="duelClose">' + (duel.status === 'done' ? 'Cerrar' : 'Salir') + '</button>';

    if (duel.status === 'waiting') {
      html += '<h2>Sala de duelo</h2><div class="sub">Tu rival toca "Unirme con código" y escribe:</div>' +
        '<div class="room-code">' + duelId.replace(/^(\d{3})(\d{3})$/, '$1 $2') + '</div>' +
        '<div class="sub">o escanea este QR</div><div class="qrbox small"><canvas id="duelQR"></canvas></div><div class="sub">Esperando rival...</div>';
      v.innerHTML = html; drawQRTo($('duelQR'), dexBase + '#dl' + duelId);
    } else {
      const myTeam = duel['team' + duelSide.toUpperCase()], rivalTeam = duel['team' + other(duelSide).toUpperCase()];
      if (duel.status === 'picking' && !myTeam) {
        const mons = myMons();
        html += '<h2>Elegí 3 Pokémon</h2><div class="sub">Contra ' + esc(rival ? rival.name : '...') + '. Fuego le gana a Planta y Hielo, Planta a Agua, Agua a Fuego, Eléctrico a Agua y Hielo a Planta. Si ningún tipo tiene ventaja gana el más fuerte (legendario, luego evolución). Peleás 1 contra 1, gana quien se lleve 2 de 3 rondas.</div>' +
          '<div class="pick-grid">' + mons.map((m, i) => '<div class="pick' + (duelPick.includes(m.code) ? ' sel' : '') + '" data-code="' + m.code + '"><img src="' + spriteOf(m) + '">' + esc(m.name) +
          '<div class="eff">' + POKE_TYPES[m.dtype].name + '</div></div>').join('') + '</div>' +
          '<button class="big" id="teamOk"' + (duelPick.length === 3 ? '' : ' disabled') + '>Listo (' + duelPick.length + ' de 3)</button>';
        v.innerHTML = html;
        v.querySelectorAll('.pick').forEach(el => el.onclick = () => {
          const c = el.dataset.code;
          if (duelPick.includes(c)) duelPick = duelPick.filter(x => x !== c);
          else if (duelPick.length < 3) duelPick.push(c);
          renderDuel();
        });
        $('teamOk').onclick = async () => {
          await Online.ref('duels/' + duelId + '/team' + duelSide.toUpperCase()).set(duelPick);
        };
      } else if (duel.status === 'picking') {
        if (myTeam && rivalTeam) { const id = duelId; setTimeout(() => Online.ref('duels/' + id).update({ status: 'battle' }), 0); }
        html += '<h2>Equipo listo</h2><div class="sub">Esperando a que ' + esc(rival ? rival.name : 'tu rival') + ' elija...</div>';
        v.innerHTML = html;
      } else {
        // battle or done
        const rounds = duel.rounds || [];
        const results = [];
        for (let r = 0; r < 3; r++) {
          const rd = rounds[r];
          if (!rd || !rd.a || !rd.b) break;
          const ma = monByCode(rd.a), mb = monByCode(rd.b);
          const rw = roundWinner(ma, mb, duelId + '_' + duel.t + '_' + r);
          results.push({ ma, mb, w: rw.w, why: rw.why });
        }
        const myWins = results.filter(x => x.w === duelSide).length, rivalWins = results.filter(x => x.w === other(duelSide)).length;
        const finished = results.length === 3 || myWins >= 2 || rivalWins >= 2;
        const usedMine = results.map(x => x[duelSide === 'a' ? 'ma' : 'mb'].code);
        const usedRival = results.map(x => x[duelSide === 'a' ? 'mb' : 'ma'].code);
        const cur = rounds[results.length] || {};
        html += '<h2>' + esc(me.name) + ' ' + myWins + ' : ' + rivalWins + ' ' + esc(rival.name) + '</h2>';
        html += '<div class="sub">Equipo de ' + esc(rival.name) + '</div><div class="team-mini">' + rivalTeam.map(c => { const m = monByCode(c); return '<img class="' + (usedRival.includes(c) ? 'used' : '') + '" src="' + pokeSprite(m.id) + '">'; }).join('') + '</div>';
        if (results.length) {
          const last = results[results.length - 1];
          const mine = duelSide === 'a' ? last.ma : last.mb, theirs = duelSide === 'a' ? last.mb : last.ma;
          html += '<div class="vs-row"><div class="side"><img src="' + pokeSprite(mine.id) + '"><div>' + esc(mine.name) + '</div></div><b>VS</b><div class="side"><img src="' + pokeSprite(theirs.id) + '"><div>' + esc(theirs.name) + '</div></div></div>' +
            '<div class="sub">Ronda ' + results.length + ': ' + (last.w === duelSide ? '¡la ganaste' : 'la ganó ' + esc(rival.name)) +
            (last.why === 'tipo' ? ', ' + POKE_TYPES[(last.w === 'a' ? last.ma : last.mb).type].name + ' le gana a ' + POKE_TYPES[(last.w === 'a' ? last.mb : last.ma).type].name
              : last.why === 'fuerza' ? ', ' + esc((last.w === 'a' ? last.ma : last.mb).name) + ' es más fuerte' : ', ¡por pura suerte!') +
            (last.w === duelSide ? '!' : '') + '</div>';
        }
        if (finished) {
          const iWin = myWins > rivalWins, draw = myWins === rivalWins;
          html += '<h2>' + (draw ? 'Empate' : iWin ? '¡Ganaste el duelo!' : 'Ganó ' + esc(rival.name)) + '</h2>' +
            (iWin ? '<div class="sub">+' + ONLINE_POINTS.duelWin + ' puntos para la tabla final</div>' : '');
          if (duel.status !== 'done') { const id = duelId, w = draw ? 'draw' : (myWins > rivalWins ? duelSide : other(duelSide)); setTimeout(() => Online.ref('duels/' + id).update({ status: 'done', winner: w }), 0); }
          const seenKey = 'dl' + duelId + '_' + duel.t;
          if (!state.seen['st' + seenKey]) {
            state.seen['st' + seenKey] = 1;
            const st = state.stats;
            if (draw) st.duelD++; else if (iWin) st.duelW++; else st.duelL++;
            results.forEach(x => { if (x.w === duelSide) { const m = duelSide === 'a' ? x.ma : x.mb; st.monWins[m.code] = (st.monWins[m.code] || 0) + 1; } });
            saveState();
          }
          if (iWin && !state.seen[seenKey]) { state.seen[seenKey] = 1; saveState(); Online.addBonus(Online.uid, 'duel', ONLINE_POINTS.duelWin); }
        } else if (!cur[duelSide]) {
          html += '<div class="sub">Ronda ' + (results.length + 1) + ': ¿a quién mandás?</div><div class="pick-grid">' +
            myTeam.filter(c => !usedMine.includes(c)).map(c => { const m = monByCode(c); return '<div class="pick" data-code="' + c + '"><img src="' + pokeSprite(m.id) + '">' + esc(m.name) + '<div class="eff">' + POKE_TYPES[m.type].name + '</div></div>'; }).join('') + '</div>';
        } else {
          html += '<div class="sub">Ronda ' + (results.length + 1) + ': esperando a que ' + esc(rival.name) + ' elija...</div>';
        }
        v.innerHTML = html;
        v.querySelectorAll('.pick').forEach(el => el.onclick = () => {
          Online.ref('duels/' + duelId + '/rounds/' + results.length + '/' + duelSide).set(el.dataset.code);
        });
      }
    }
    $('duelClose').onclick = closeDuel;
  }

  // ---------- Scanned online codes ----------
  let pendingOnline = null;
  window.onlineCode = (kind, code) => {
    if (!Online.available) { pendingOnline = { kind, code }; toast('Conectando...'); return; }
    if (kind === 'rocket') scanRocket(code.slice(2));
    else if (kind === 'duel') joinDuel(code.slice(2));
  };
  if (window.queuedOnlineCode) { const q = window.queuedOnlineCode; window.queuedOnlineCode = null; window.onlineCode(q.kind, q.code); }

  start();
})();
