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
  .pk-title { font-weight: 900; color: #FFCB05; -webkit-text-stroke: 6px #2A75BB; paint-order: stroke fill; text-shadow: 3px 4px 0 #13204A; letter-spacing: .5px; text-align: center; font-size: 30px; line-height: 1.15; }
  .fullview h2.pk-title { font-size: 30px; margin: 8px 0 6px; }
  .pk-title.round-ask { font-size: 34px; margin-top: 8px; }
  .pk-title.big-end { font-size: 36px; animation: pkpop2 .5s cubic-bezier(.2,1.6,.4,1); }
  @keyframes pkpop2 { 0% { transform: scale(.3); } 100% { transform: scale(1); } }
  .duel-top { display: flex; align-items: center; justify-content: space-between; width: 100%; max-width: 460px; gap: 6px; margin-top: 34px; }
  .tchip { display: flex; align-items: center; gap: 6px; background: #2A75BB; border: 3px solid white; border-radius: 14px; padding: 3px 10px 3px 3px; max-width: 40%; min-width: 0; }
  .tchip.right { flex-direction: row-reverse; padding: 3px 3px 3px 10px; background: #C0262D; }
  .tchip img { width: 38px; height: 38px; flex: none; image-rendering: pixelated; background: rgba(255,255,255,.85); border-radius: 10px; }
  .tchip span { font-weight: 900; font-size: 13px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .score { flex: none; font-size: 30px; font-weight: 900; color: #FFCB05; -webkit-text-stroke: 4px #13204A; paint-order: stroke fill; }
  .mini-vs { font-size: 26px; font-weight: 900; font-style: italic; color: #FF9A1F; -webkit-text-stroke: 4px #13204A; paint-order: stroke fill; }
  .team-label { margin: 12px 0 4px !important; font-weight: bold; }
  .team-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; width: 100%; max-width: 330px; }
  .team-row .tm { min-width: 0; background: rgba(255,255,255,.14); border-radius: 12px; padding: 3px; text-align: center; transition: opacity .3s; }
  .team-row.rival .tm { background: rgba(255,90,90,.22); }
  .team-row .tm img { width: 100%; max-width: 74px; aspect-ratio: 1; height: auto; object-fit: contain; display: block; margin: 0 auto; }
  .team-row .tm.used { opacity: .25; filter: grayscale(1); }
  .team-row .ty { display: block; font-size: 9px; font-weight: bold; color: #13204A; border-radius: 6px; padding: 1px 0; }
  #teamView { z-index: 35; }
  .owner-lost { position: sticky; top: 0; z-index: 15; background: #E3350D; color: white; font-weight: bold; text-align: center; padding: 8px; font-size: 13px; }
  .saved-note { background: #FFCB05; color: #13204A; font-weight: 900; border-radius: 12px; padding: 8px 12px; margin: 4px 0 8px; text-align: center; max-width: 460px; }
  .type-help { font-size: 12px; background: rgba(255,255,255,.1); border-radius: 10px; padding: 8px 10px; margin-bottom: 10px; max-width: 460px; text-align: center; color: #E6ECFA; line-height: 1.4; }
  .vs-row .side.lost img { filter: grayscale(1) brightness(.7); }
  .round-res { font-size: 20px; font-weight: 900; text-align: center; margin-bottom: 4px; }
  .round-res.good { color: #7CFC9A; } .round-res.bad { color: #FF8A80; }

  #duelFx { position: fixed; inset: 0; z-index: 60; overflow: hidden; color: white; }
  #duelFx .fx-skip { position: absolute; bottom: 18px; width: 100%; text-align: center; font-size: 12px; opacity: .55; }
  /* VS intro */
  .fx-intro { background: #0B1230; }
  .fx-intro .vs-band { position: absolute; left: -10%; width: 120%; height: 30%; display: flex; align-items: center; gap: 14px; padding: 0 16%; box-sizing: border-box; border-top: 5px solid white; border-bottom: 5px solid white; }
  .fx-intro .vs-band.left { top: 18%; background: linear-gradient(90deg, #0E3C8C, #2A75BB 60%, #5DB6FF); transform: skewY(-4deg); animation: bandL .45s cubic-bezier(.2,.9,.3,1) both; }
  .fx-intro .vs-band.right { top: 54%; background: linear-gradient(270deg, #7A0F14, #C0262D 60%, #FF6B5E); transform: skewY(-4deg); flex-direction: row-reverse; animation: bandR .45s cubic-bezier(.2,.9,.3,1) .15s both; }
  .fx-intro .vs-band img { width: 31vw; max-width: 150px; image-rendering: pixelated; transform: skewY(4deg); filter: drop-shadow(4px 4px 0 rgba(0,0,0,.35)); }
  .fx-intro .vs-band span { font-size: 9vw; font-weight: 900; transform: skewY(4deg); text-shadow: 3px 3px 0 #0B1230; max-width: 45vw; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .fx-intro .vs-text { position: absolute; top: 50%; left: 50%; font-size: 30vw; font-weight: 900; font-style: italic; color: #FFB300; -webkit-text-stroke: 10px #13204A; paint-order: stroke fill; text-shadow: 6px 8px 0 #E3350D; transform: translate(-50%, -54%); animation: vsSlam .5s cubic-bezier(.3,1.8,.5,1) .55s both, vsShake .3s 1.05s; }
  @keyframes bandL { from { transform: translateX(-110%) skewY(-4deg); } to { transform: translateX(0) skewY(-4deg); } }
  @keyframes bandR { from { transform: translateX(110%) skewY(-4deg); } to { transform: translateX(0) skewY(-4deg); } }
  @keyframes vsSlam { from { transform: translate(-50%, -54%) scale(3.5) rotate(-12deg); opacity: 0; } to { transform: translate(-50%, -54%) scale(1) rotate(0); opacity: 1; } }
  @keyframes vsShake { 0%,100% { margin-left: 0; } 25% { margin-left: -10px; } 75% { margin-left: 10px; } }
  /* Round battle */
  .fx-battle { background: linear-gradient(180deg, #8FD3FF 0%, #CFEFFF 45%, #9BD67A 46%, #6DB84E 100%); }
  .fx-battle .fx-round { position: absolute; top: 4%; width: 100%; text-align: center; font-size: 26px; font-weight: 900; color: white; -webkit-text-stroke: 5px #13204A; paint-order: stroke fill; }
  .fx-mon { position: absolute; width: 46vw; max-width: 230px; text-align: center; }
  .fx-mon img { width: 100%; aspect-ratio: 1; object-fit: contain; filter: drop-shadow(0 10px 0 rgba(0,0,0,.18)); }
  .fx-mon b { display: inline-block; background: white; color: #13204A; border: 3px solid #13204A; border-radius: 10px; padding: 2px 10px; font-size: 16px; }
  .fx-mon.rival { top: 11%; right: 4%; animation: inR .6s ease-out both; }
  .fx-mon.mine { top: 41%; left: 4%; animation: inL .6s ease-out both; }
  .fx-mon.rival .atk { animation: atkR .35s ease-in 1s both; }
  .fx-mon.mine .atk { animation: atkL .35s ease-in 1s both; }
  .fx-mon.loses img { animation: hurt .5s 1.4s both, faint .6s ease-in 2s forwards; }
  .fx-mon.loses b { animation: fadeAway .4s 2.3s forwards; }
  @keyframes fadeAway { to { opacity: 0; } }
  .fx-mon.wins img { animation: cheer .5s 2s 2 both; }
  @keyframes inR { from { transform: translateX(120%); } to { transform: translateX(0); } }
  @keyframes inL { from { transform: translateX(-120%); } to { transform: translateX(0); } }
  @keyframes atkR { 0% { transform: translate(0,0); } 50% { transform: translate(-28vw, 18vh) scale(1.08); } 100% { transform: translate(0,0); } }
  @keyframes atkL { 0% { transform: translate(0,0); } 50% { transform: translate(28vw, -18vh) scale(1.08); } 100% { transform: translate(0,0); } }
  @keyframes hurt { 0%,100% { transform: translateX(0); filter: none; } 20%,60% { transform: translateX(-12px); filter: brightness(3); } 40%,80% { transform: translateX(12px); filter: none; } }
  @keyframes faint { to { transform: translateY(40%) scaleY(.4); opacity: 0; filter: grayscale(1); } }
  @keyframes cheer { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-22px); } }
  .fx-flash { position: absolute; inset: 0; background: white; opacity: 0; animation: flash .45s 1.25s; pointer-events: none; }
  @keyframes flash { 0% { opacity: 0; } 30% { opacity: .95; } 100% { opacity: 0; } }
  .fx-banner { position: absolute; left: 0; right: 0; bottom: 9%; text-align: center; padding: 0 12px; animation: bannerIn .45s cubic-bezier(.3,1.7,.5,1) 2.1s both; }
  .fx-banner .pk-title { font-size: 44px; }
  .fx-small { font-size: 17px; font-weight: 900; color: white; -webkit-text-stroke: 4px #13204A; paint-order: stroke fill; margin-top: 4px; }
  .fx-who { display: inline-block; margin-top: 10px; font-size: 22px; font-weight: 900; padding: 6px 16px; border-radius: 14px; border: 3px solid #13204A; color: #13204A; }
  .fx-who.good { background: #7CFC9A; } .fx-who.bad { background: #FF8A80; }
  @keyframes bannerIn { from { transform: scale(2.6); opacity: 0; } to { transform: scale(1); opacity: 1; } }
  /* Final result */
  .fx-finish { display: flex; align-items: center; justify-content: center; background: radial-gradient(circle, #2A75BB, #0B1230 75%); }
  .fx-finish.bad, .fx-end.bad { }
  .fx-end { text-align: center; padding: 20px; animation: bannerIn .5s cubic-bezier(.3,1.7,.5,1) both; }
  .fx-end img { width: 48vw; max-width: 220px; image-rendering: pixelated; animation: cheer .6s .5s 3; }
  .fx-end .pk-title { font-size: 42px; margin-top: 8px; }
  .fx-end.good::before { content: ''; position: fixed; inset: -50%; background: repeating-conic-gradient(rgba(255,203,5,.16) 0 10deg, transparent 10deg 20deg); animation: spin 8s linear infinite; z-index: -1; }
  @keyframes spin { to { transform: rotate(360deg); } }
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
    <div class="fullview hidden" id="lostView"></div>
    <div class="fullview hidden" id="teamView"></div>`);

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
  // Saved duel team: preselected in every duel and editable from the trainer card.
  const TYPE_SORT = ['fuego', 'agua', 'planta', 'electrico', 'hielo', 'normal'];
  function savedTeam() { const own = myMons().map(m => m.code); return (state.team || []).filter(c => own.includes(c)).slice(0, 6); }
  // Chosen ones first, then by type and Pokédex number. Computed once per screen so the grid does not jump while picking.
  function pickOrder(selected) {
    const ti = t => { const i = TYPE_SORT.indexOf(t); return i < 0 ? 99 : i; };
    return myMons().sort((a, b) => (selected.includes(b.code) - selected.includes(a.code)) || (ti(a.dtype) - ti(b.dtype)) || (a.id - b.id)).map(m => m.code);
  }
  function pickGridHtml(order, selected) {
    const byCode = Object.fromEntries(myMons().map(m => [m.code, m]));
    return '<div class="pick-grid">' + order.filter(c => byCode[c]).map(c => { const m = byCode[c];
      return '<div class="pick' + (selected.includes(c) ? ' sel' : '') + '" data-code="' + c + '"><img src="' + spriteOf(m) + '">' + esc(m.name) +
        '<div class="eff" style="color:' + POKE_TYPES[m.dtype].dark + '">' + POKE_TYPES[m.dtype].name + '</div></div>'; }).join('') + '</div>';
  }
  let teamEdit = null, teamEditOrder = null;
  window.openTeamEditor = () => { teamEdit = savedTeam(); teamEditOrder = pickOrder(teamEdit); renderTeamEditor(); };
  function renderTeamEditor() {
    const v = $('teamView'), max = Math.min(6, myMons().length);
    v.innerHTML = '<button class="close" id="teamClose">Cancelar</button><h2 class="pk-title">Mi equipo de duelo</h2>' +
      '<div class="sub">Elegí hasta 6. Va a venir marcado en cada duelo y lo podés cambiar ahí mismo antes de pelear.</div>' +
      (max ? pickGridHtml(teamEditOrder, teamEdit) + '<button class="big" id="teamSave">Guardar (' + teamEdit.length + ' de ' + max + ')</button>'
        : '<div class="sub">Todavía no tenés Pokémon. ¡Salí a capturar!</div>');
    v.classList.remove('hidden');
    $('teamClose').onclick = () => v.classList.add('hidden');
    v.querySelectorAll('.pick').forEach(el => el.onclick = () => {
      const c = el.dataset.code;
      if (teamEdit.includes(c)) teamEdit = teamEdit.filter(x => x !== c); else if (teamEdit.length < max) teamEdit.push(c);
      renderTeamEditor();
    });
    if ($('teamSave')) $('teamSave').onclick = () => { state.team = teamEdit.slice(); saveState(); v.classList.add('hidden'); if (typeof showHostView === 'function' && !$('hostView').classList.contains('hidden')) showHostView(); toast('Equipo guardado'); };
  }

  // ---------- Leaderboard sync ----------
  let syncTimer = null;
  window.afterRender = sc => {
    if (!Online.available || !state.name) return;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => {
      Online.ref('players/' + Online.uid).update({
        name: state.name, avatar: state.avatar || 'red', pts: sc.pts - ((state.ev && state.ev.base) || 0) + (state.eventCarry || 0), count: sc.count, shinies: sc.shinies,
        code: state.code, seen: firebase.database.ServerValue.TIMESTAMP
      });
      syncSave(sc);
    }, 800);
  };

  // ---------- Saved games (trainer code) ----------
  // saves/<code> keeps a copy of the whole Pokédex so it can be recovered on another phone or after the browser wiped it.
  let saveOwnerLost = false, lastSaveJson = '', ownerWatch = null;
  async function syncSave(sc) {
    if (!Online.available || !state.name || saveOwnerLost) return;
    const ref = Online.ref('saves/' + state.code);
    if (!state.synced) {
      // Claim the code. A brand new code that already belongs to someone else just gets replaced.
      const res = await ref.child('owner').transaction(o => (!o || o === state.deviceId) ? state.deviceId : undefined);
      if (!res.committed) { state.code = newTrainerCode(); saveState(); return syncSave(sc); }
      state.synced = true; saveState();
    }
    watchOwner();
    const data = JSON.stringify(state);
    if (data === lastSaveJson) return;
    lastSaveJson = data;
    ref.update({ owner: state.deviceId, name: state.name, avatar: state.avatar || 'red', global: globalPoints(sc), count: sc.count, shinies: sc.shinies,
      t: firebase.database.ServerValue.TIMESTAMP, data });
  }
  function watchOwner() {
    if (ownerWatch === state.code) return;
    ownerWatch = state.code;
    Online.ref('saves/' + state.code + '/owner').on('value', s => {
      const o = s.val();
      if (o && o !== state.deviceId && state.synced && !saveOwnerLost) {
        saveOwnerLost = true;
        toast('Tu partida se recuperó en otro teléfono. Seguí jugando allá.');
        const bar = document.createElement('div');
        bar.className = 'owner-lost';
        bar.textContent = 'Esta Pokédex ya no se guarda: tu partida se recuperó en otro teléfono.';
        document.body.prepend(bar);
      }
    });
  }

  window.openRecover = () => {
    const v = $('teamView');
    v.innerHTML = '<button class="close" id="recClose">Cancelar</button><h2 class="pk-title">Recuperar mi partida</h2>' +
      '<div class="sub">Escribí tu código de entrenador. Lo encontrás en "Mi ficha de entrenador" de tu Pokédex anterior, o pedíselo al anfitrión.</div>' +
      '<input id="recCode" class="code-input" maxlength="6" autocomplete="off" autocapitalize="characters" placeholder="ABC123" style="text-transform:uppercase">' +
      '<button class="big" id="recOk">Recuperar</button><div class="sub" id="recMsg"></div>';
    v.classList.remove('hidden');
    $('recClose').onclick = () => { v.classList.add('hidden'); if (!state.name) showNamePrompt(); };
    $('recOk').onclick = async () => {
      const code = $('recCode').value.toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (code.length !== 6) { $('recMsg').textContent = 'El código tiene 6 letras y números.'; return; }
      if (!Online.available) { $('recMsg').textContent = 'Necesitás internet para recuperar tu partida.'; return; }
      $('recMsg').textContent = 'Buscando...';
      const snap = await Online.ref('saves/' + code).get();
      const sv = snap.val();
      if (!sv || !sv.data) { $('recMsg').textContent = 'No encontré ninguna partida con ese código. Revisalo o preguntale al anfitrión.'; return; }
      const mine = Object.keys(state.caught).length;
      if (code !== state.code && mine && !confirm('Esto reemplaza la Pokédex de este teléfono (' + mine + ' Pokémon) por la partida de ' + sv.name + '. ¿Seguir?')) return;
      let data; try { data = JSON.parse(sv.data); } catch (e) { $('recMsg').textContent = 'Esa partida está dañada.'; return; }
      data.code = code; data.deviceId = state.deviceId; data.synced = true;
      // Points earned online in the current event stay with the old phone's account, so carry them over.
      if (data.ev && data.ev.id === currentEventId) { data.eventCarry = (data.eventCarry || 0) + (data.lastEventBonus || 0); data.lastEventBonus = 0; }
      await Online.ref('saves/' + code + '/owner').set(state.deviceId);
      window.restoringSave = true;
      localStorage.setItem(STORE_KEY, JSON.stringify(data));
      location.reload();
    };
  };

  // ---------- Events: each event has its own score; the global score adds every event ----------
  let currentEventId = null;
  // Points of everything caught before a moment (event ids carry their start time), so the event score
  // only counts what was caught during the event, however late this phone hears about it.
  function pointsBefore(ts) {
    const real = state, old = x => x && (x.t || 0) < ts;
    const caught = {}; Object.entries(real.caught).forEach(([k, v]) => { if (old(v)) caught[k] = v; });
    const raidMons = {}; Object.entries(real.raidMons || {}).forEach(([k, v]) => { if (old(v)) raidMons[k] = v; });
    try {
      state = Object.assign({}, real, { caught, raidMons, ditto: old(real.ditto) ? real.ditto : null, snorlax: old(real.snorlax) ? real.snorlax : null,
        missingno: real.missingno && (real.missingno.t === undefined || real.missingno.t < ts) ? real.missingno : null });
      return computeScore().pts;
    } finally { state = real; }
  }
  function watchEvent() {
    Online.ref('config/eventId').on('value', s => {
      const id = s.val() || 'inicial';
      currentEventId = id;
      const start = id === 'inicial' ? 0 : (parseInt(id.slice(2), 36) || 0);
      if (!state.ev) { state.ev = { id, base: start ? pointsBefore(start) : 0 }; saveState(); }
      else if (state.ev.id !== id) {
        state.bonusArchive = (state.bonusArchive || 0) + (state.lastEventBonus || 0) + (state.eventCarry || 0);
        state.lastEventBonus = 0; state.eventCarry = 0;
        state.ev = { id, base: start ? pointsBefore(start) : computeScore().pts };
        saveState();
        if (state.name) toast('¡Empezó un evento nuevo! Tu Pokédex sigue igual y los puntos del evento arrancan de cero.');
      }
      render();
    });
  }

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
    watchEvent();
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
      if (currentEventId && state.ev && state.ev.id === currentEventId && state.lastEventBonus !== onlineBonus) { state.lastEventBonus = onlineBonus; saveState(); }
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
    // Legendaries use their element against the boss, never below their usual x1.5.
    const baseMult = m => m.type === 'legendario' && m.dtype ? Math.max(1.5, raidMultiplier(m.dtype, boss.type)) : raidMultiplier(m.type, boss.type);
    mons = mons.map(m => Object.assign(m, { mult: baseMult(m) * (m.shiny ? 1.25 : 1) })).sort((a, b) => b.mult - a.mult);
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
    // HP from the damage list itself, so it drops even if the host's panel is in a background tab.
    const dealt = Object.values(raid.dmg || {}).reduce((a, x) => a + ((x && x.d) || 0), 0);
    const hp = raid.status === 'lobby' ? 1 : raid.status === 'won' ? 0 : Math.max(0, ((raid.maxHp || 0) - dealt) / (raid.maxHp || 1));
    $('raidHp').firstElementChild.style.width = (hp * 100) + '%';
    $('raidHp').classList.toggle('low', hp < 0.25);
    const active = raid.status === 'active';
    $('tapBtn').classList.toggle('off', !active);
    if (raid.status === 'lobby') {
      $('raidMsg').textContent = 'Esperando a que el anfitrión empiece la pelea. ¡Preparate para tocar sin parar!';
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
    const rank = raidRanking(raid.dmg).findIndex(x => x.uid === Online.uid);
    const podium = rank >= 0 ? (ONLINE_POINTS.raidTop[rank] || 0) : 0;
    const extra = '. +' + ONLINE_POINTS.raidJoin + ' por participar' + (podium ? ', +' + podium + ' por quedar ' + ['primero', 'segundo', 'tercero'][rank] + ' en daño' : '');
    state.stats.raids++; state.stats.raidDmg += myDmg; if (lastHit) state.stats.lastHits++;
    saveState(); render();
    queuePopup({
      kind: lastHit || boss.shiny ? 'shiny' : 'normal', ball: 'auto',
      header: lastHit ? '¡Diste el golpe final!' : '¡Derrotaron a ' + boss.name + '!',
      img: boss.shiny ? pokeShinySprite(boss.id) : pokeSprite(boss.id), title: '¡Capturaste a ' + boss.name + '!',
      text: text + extra + (lastHit ? '. +' + ONLINE_POINTS.raidLastHit + ' puntos por el último golpe, ¡y te ganaste el premio!' : '. El último golpe fue de ' + (raid.winnerName || 'alguien'))
    });
  }

  // ---------- Duels ----------
  let duel = null, duelId = null, duelSide = null, duelPick = [], duelOrder = null, duelPrefilled = false;

  function needThree() {
    if (myMons().length >= 3) return true;
    toast('Necesitás al menos 3 Pokémon en tu Pokédex para pelear');
    return false;
  }

  // Rooms use a 6 digit code. A code is reused once its old duel is finished or older than 30 minutes.
  async function createDuel() {
    if (!needThree()) return;
    const mine = { a: { uid: Online.uid, name: state.name, avatar: state.avatar || 'red' }, status: 'waiting', t: Online.now() };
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
    const res = await ref.child('b').transaction(b => b ? undefined : { uid: Online.uid, name: state.name, avatar: state.avatar || 'red' });
    if (!res.committed) { toast('Alguien se te adelantó en ese duelo'); return; }
    await ref.update({ status: 'picking' });
    openDuel(id, 'b');
  }

  function openDuel(id, side) {
    if (duelId) Online.ref('duels/' + duelId).off();
    duelId = id; duelSide = side; duelPick = savedTeam(); duelPrefilled = duelPick.length > 0; duelOrder = pickOrder(duelPick); fxRounds = -1; fxIntro = false; fxEnd = false;
    Online.ref('duels/' + id).on('value', s => { duel = s.val(); renderDuel(); });
  }

  function closeDuel() {
    if (duel && duel.status === 'waiting' && duelSide === 'a') Online.ref('duels/' + duelId).remove();
    if (duelId) Online.ref('duels/' + duelId).off();
    duelId = null; duel = null;
    $('duelView').classList.add('hidden');
    clearFx();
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
  // Team entries are Pokémon codes, with a trailing * when that Pokémon is shiny for its owner.
  const monByCode = entry => {
    const shiny = /\*$/.test(entry), code = entry.replace(/\*$/, ''), p = pokeByKey(code);
    return p ? { code, entry, id: p.id, name: p.name, type: p.duelType || p.type, rare: !!p.rare, evo: p.where === 'evo', shiny } : null;
  };
  const monImg = m => m.shiny ? pokeShinySprite(m.id) : pokeSprite(m.id);
  const TEAM_MAX = 6, ROUNDS = 3;

  // ----- Animations (overlay above the duel view, queued so nothing overlaps) -----
  let fxQueue = Promise.resolve(), fxRounds = -1, fxIntro = false, fxEnd = false, fxSkip = null;
  function clearFx() { const f = $('duelFx'); if (f) f.remove(); }
  function playFx(html, ms, cls) {
    fxQueue = fxQueue.then(() => new Promise(res => {
      clearFx();
      const f = document.createElement('div');
      f.id = 'duelFx'; f.className = cls; f.innerHTML = html + '<div class="fx-skip">tocá para seguir</div>';
      document.body.appendChild(f);
      let done = false;
      const end = () => { if (done) return; done = true; f.remove(); res(); };
      f.onclick = end;
      setTimeout(end, ms);
    }));
  }
  function introFx(me, rival) {
    playFx('<div class="vs-band left"><img src="' + trainerSprite(me.avatar) + '"><span>' + esc(me.name) + '</span></div>' +
      '<div class="vs-band right"><img src="' + trainerSprite(rival.avatar) + '"><span>' + esc(rival.name) + '</span></div>' +
      '<div class="vs-text">VS</div>', 2800, 'fx-intro');
  }
  function roundFx(n, mine, theirs, iWon, why) {
    const win = iWon ? mine : theirs, lose = iWon ? theirs : mine;
    const big = why === 'tipo' ? '¡Súper eficaz!' : why === 'fuerza' ? '¡Más fuerte!' : '¡Golpe de suerte!';
    const small = why === 'tipo' ? POKE_TYPES[win.type].name + ' le gana a ' + POKE_TYPES[lose.type].name
      : why === 'fuerza' ? win.name + ' tiene más poder' : 'Nadie tenía ventaja';
    playFx('<div class="fx-round">Ronda ' + n + '</div>' +
      '<div class="fx-mon rival ' + (iWon ? 'loses' : 'wins') + '"><div class="atk"><img src="' + monImg(theirs) + '"><b>' + esc(theirs.name) + '</b></div></div>' +
      '<div class="fx-mon mine ' + (iWon ? 'wins' : 'loses') + '"><div class="atk"><img src="' + monImg(mine) + '"><b>' + esc(mine.name) + '</b></div></div>' +
      '<div class="fx-flash"></div>' +
      '<div class="fx-banner"><div class="pk-title">' + big + '</div><div class="fx-small">' + esc(small) + '</div>' +
      '<div class="fx-who ' + (iWon ? 'good' : 'bad') + '">' + (iWon ? '¡Ganaste la ronda!' : 'Ronda para ' + esc(duel[other(duelSide)].name)) + '</div></div>',
      4200, 'fx-battle');
  }
  function endFx(iWin, me, rival) {
    const w = iWin ? me : rival;
    playFx('<div class="fx-end ' + (iWin ? 'good' : 'bad') + '"><img src="' + trainerSprite(w.avatar) + '">' +
      '<div class="pk-title">' + (iWin ? '¡Ganaste el duelo!' : '¡Ganó ' + esc(rival.name) + '!') + '</div>' +
      (iWin ? '<div class="fx-small">+' + ONLINE_POINTS.duelWin + ' puntos para la tabla final</div>' : '<div class="fx-small">Será la próxima</div>') + '</div>',
      3500, 'fx-finish');
  }

  function trainerChip(t, right) {
    return '<div class="tchip' + (right ? ' right' : '') + '"><img src="' + trainerSprite(t && t.avatar) + '"><span>' + esc(t ? t.name : '...') + '</span></div>';
  }
  function teamRow(team, used, cls) {
    return '<div class="team-row ' + cls + '">' + team.map(e => { const m = monByCode(e); return '<div class="tm' + (used.includes(e) ? ' used' : '') + '"><img src="' + monImg(m) + '"><span class="ty" style="background:' + POKE_TYPES[m.type].color + '">' + POKE_TYPES[m.type].name + '</span></div>'; }).join('') + '</div>';
  }

  function renderDuel() {
    const v = $('duelView');
    v.classList.remove('hidden');
    if (!duel) { v.innerHTML = '<button class="close" id="duelClose">Cerrar</button><h2 class="pk-title">El duelo se canceló</h2>'; $('duelClose').onclick = closeDuel; return; }
    const me = duel[duelSide], rival = duel[other(duelSide)];
    let html = '<button class="close" id="duelClose">' + (duel.status === 'done' ? 'Cerrar' : 'Salir') + '</button>';

    if (duel.status === 'waiting') {
      html += '<h2 class="pk-title">Sala de duelo</h2><div class="sub">Tu rival toca "Unirme con código" y escribe:</div>' +
        '<div class="room-code">' + duelId.replace(/^(\d{3})(\d{3})$/, '$1 $2') + '</div>' +
        '<div class="sub">o escanea este QR</div><div class="qrbox small"><canvas id="duelQR"></canvas></div><div class="sub">Esperando rival...</div>';
      v.innerHTML = html; drawQRTo($('duelQR'), dexBase + '#dl' + duelId);
      $('duelClose').onclick = closeDuel;
      return;
    }

    const myTeam = duel['team' + duelSide.toUpperCase()], rivalTeam = duel['team' + other(duelSide).toUpperCase()];
    if (duel.status === 'picking' && !myTeam) {
      const mons = myMons(), max = Math.min(TEAM_MAX, mons.length);
      html += '<div class="duel-top">' + trainerChip(me) + '<div class="mini-vs">VS</div>' + trainerChip(rival, true) + '</div>' +
        '<h2 class="pk-title">Armá tu equipo</h2>' + (duelPrefilled ? '<div class="saved-note">Ya marqué tu equipo guardado. Tocá Listo o cambiá los que quieras.</div>' : '') + '<div class="sub">Elegí hasta ' + max + ' Pokémon. Tu rival va a ver tu equipo y vos el suyo, y después pelean 3 rondas de 1 contra 1, eligiendo cada ronda a quién mandar. Gana quien se lleve 2.</div>' +
        '<div class="type-help">Fuego vence a Planta y Hielo · Agua vence a Fuego · Planta vence a Agua · Eléctrico vence a Agua · Hielo vence a Planta. Sin ventaja de tipo gana el más fuerte: legendario, luego evolución.</div>' +
        pickGridHtml(duelOrder, duelPick) +
        '<button class="big" id="teamOk"' + (duelPick.length >= Math.min(3, max) ? '' : ' disabled') + '>Listo (' + duelPick.length + ' de ' + max + ')</button>';
      v.innerHTML = html;
      v.querySelectorAll('.pick').forEach(el => el.onclick = () => {
        const c = el.dataset.code;
        if (duelPick.includes(c)) duelPick = duelPick.filter(x => x !== c);
        else if (duelPick.length < max) duelPick.push(c);
        renderDuel();
      });
      $('teamOk').onclick = async () => {
        const own = myMons();
        state.team = duelPick.slice(); saveState();
        await Online.ref('duels/' + duelId + '/team' + duelSide.toUpperCase()).set(duelPick.map(c => c + (own.find(m => m.code === c).shiny ? '*' : '')));
      };
      $('duelClose').onclick = closeDuel;
      return;
    }
    if (duel.status === 'picking') {
      if (myTeam && rivalTeam) { const id = duelId; setTimeout(() => Online.ref('duels/' + id).update({ status: 'battle' }), 0); }
      html += '<div class="duel-top">' + trainerChip(me) + '<div class="mini-vs">VS</div>' + trainerChip(rival, true) + '</div>' +
        '<h2 class="pk-title">Equipo listo</h2><div class="sub">Esperando a que ' + esc(rival ? rival.name : 'tu rival') + ' arme el suyo...</div>' + teamRow(myTeam, [], 'mine');
      v.innerHTML = html;
      $('duelClose').onclick = closeDuel;
      return;
    }

    // battle or done
    if (!fxIntro) { fxIntro = true; introFx(me, rival); }
    const rounds = duel.rounds || [];
    const results = [];
    for (let r = 0; r < ROUNDS; r++) {
      const rd = rounds[r];
      if (!rd || !rd.a || !rd.b) break;
      const ma = monByCode(rd.a), mb = monByCode(rd.b);
      const rw = roundWinner(ma, mb, duelId + '_' + duel.t + '_' + r);
      results.push({ ma, mb, ea: rd.a, eb: rd.b, w: rw.w, why: rw.why });
    }
    const myWins = results.filter(x => x.w === duelSide).length, rivalWins = results.filter(x => x.w === other(duelSide)).length;
    const finished = results.length === ROUNDS || myWins >= 2 || rivalWins >= 2;
    const mineOf = x => duelSide === 'a' ? x.ma : x.mb, theirsOf = x => duelSide === 'a' ? x.mb : x.ma;
    const usedMine = results.map(x => duelSide === 'a' ? x.ea : x.eb);
    const usedRival = results.map(x => duelSide === 'a' ? x.eb : x.ea);
    const cur = rounds[results.length] || {};

    // Animate rounds this phone has not shown yet (a reconnect only animates the latest one).
    if (fxRounds < 0) fxRounds = Math.max(0, results.length - 1);
    while (fxRounds < results.length) {
      const x = results[fxRounds];
      roundFx(fxRounds + 1, mineOf(x), theirsOf(x), x.w === duelSide, x.why);
      fxRounds++;
    }

    html += '<div class="duel-top">' + trainerChip(me) + '<div class="score">' + myWins + ' : ' + rivalWins + '</div>' + trainerChip(rival, true) + '</div>';
    html += '<div class="sub team-label">Equipo de ' + esc(rival.name) + '</div>' + teamRow(rivalTeam, usedRival, 'rival');
    if (results.length) {
      const last = results[results.length - 1], mine = mineOf(last), theirs = theirsOf(last), iWon = last.w === duelSide;
      html += '<div class="vs-row"><div class="side ' + (iWon ? 'won' : 'lost') + '"><img src="' + monImg(mine) + '"><div>' + esc(mine.name) + '</div></div><b class="mini-vs">VS</b>' +
        '<div class="side ' + (iWon ? 'lost' : 'won') + '"><img src="' + monImg(theirs) + '"><div>' + esc(theirs.name) + '</div></div></div>' +
        '<div class="round-res ' + (iWon ? 'good' : 'bad') + '">Ronda ' + results.length + ': ' + (iWon ? '¡la ganaste!' : 'la ganó ' + esc(rival.name)) + '</div>';
    }
    if (finished) {
      const iWin = myWins > rivalWins, draw = myWins === rivalWins;
      html += '<h2 class="pk-title big-end">' + (draw ? 'Empate' : iWin ? '¡Ganaste el duelo!' : '¡Ganó ' + esc(rival.name) + '!') + '</h2>' +
        (iWin ? '<div class="sub">+' + ONLINE_POINTS.duelWin + ' puntos para la tabla final</div>' : '');
      if (!fxEnd) { fxEnd = true; if (!draw) endFx(iWin, me, rival); }
      if (duel.status !== 'done') { const id = duelId, w = draw ? 'draw' : (myWins > rivalWins ? duelSide : other(duelSide)); setTimeout(() => Online.ref('duels/' + id).update({ status: 'done', winner: w }), 0); }
      const seenKey = 'dl' + duelId + '_' + duel.t;
      if (!state.seen['st' + seenKey]) {
        state.seen['st' + seenKey] = 1;
        const st = state.stats;
        if (draw) st.duelD++; else if (iWin) st.duelW++; else st.duelL++;
        results.forEach(x => { if (x.w === duelSide) { const m = mineOf(x); st.monWins[m.code] = (st.monWins[m.code] || 0) + 1; } });
        saveState();
      }
      if (iWin && !state.seen[seenKey]) { state.seen[seenKey] = 1; saveState(); Online.addBonus(Online.uid, 'duel', ONLINE_POINTS.duelWin); }
    } else if (!cur[duelSide]) {
      html += '<div class="pk-title round-ask">Ronda ' + (results.length + 1) + '</div><div class="sub">¿A quién mandás?</div><div class="pick-grid">' +
        myTeam.filter(e => !usedMine.includes(e)).map(e => { const m = monByCode(e); return '<div class="pick" data-code="' + e + '"><img src="' + monImg(m) + '">' + esc(m.name) + '<div class="eff" style="color:' + POKE_TYPES[m.type].dark + '">' + POKE_TYPES[m.type].name + '</div></div>'; }).join('') + '</div>';
    } else {
      const m = monByCode(cur[duelSide]);
      html += '<div class="pk-title round-ask">Ronda ' + (results.length + 1) + '</div><div class="sub">Mandaste a ' + esc(m.name) + '. Esperando a que ' + esc(rival.name) + ' elija...</div>';
    }
    html += '<div class="sub team-label">Tu equipo</div>' + teamRow(myTeam, usedMine, 'mine');
    v.innerHTML = html;
    v.querySelectorAll('.pick').forEach(el => el.onclick = () => {
      Online.ref('duels/' + duelId + '/rounds/' + results.length + '/' + duelSide).set(el.dataset.code);
    });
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
