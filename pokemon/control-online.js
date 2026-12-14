// Host side of the online layer: runs the raid (this page is the referee), shows the global leaderboard
// and relays everything to pantalla.html through the BroadcastChannel.

(function () {
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));

  let raid = null, dmgMap = {}, winnerSet = false, hpTimer = null, lastHpWrite = 0;
  let players = {}, bonus = {}, tablaShown = false;

  // ---------- Raid ----------
  function renderRaidPanel() {
    const grid = $('raidBossGrid');
    if (!grid.dataset.built) {
      grid.dataset.built = 1;
      RAID_BOSSES.forEach(b => {
        const el = document.createElement('div');
        el.className = 'boss-card';
        el.innerHTML = '<img src="' + (b.shiny ? pokeShinySprite(b.id) : pokeSprite(b.id)) + '"><div class="ld">' + esc(b.name) + '</div>' +
          '<div class="pk">' + (b.type ? 'Tipo ' + POKE_TYPES[b.type].name : 'Sin debilidad') + '</div>';
        el.onclick = () => startLobby(b);
        grid.appendChild(el);
      });
    }
    const st = $('raidStatus');
    if (!Online.available) { st.textContent = 'Sin conexión con Firebase.'; return; }
    if (!raid || raid.status === 'closed') { st.textContent = 'No hay raid. Elegí un jefe para empezar.'; }
    else {
      const boss = raidBoss(raid.bossKey);
      const joined = Object.keys(raid.joined || {}).length;
      if (raid.status === 'lobby') st.textContent = boss.name + ': sala abierta, ' + joined + (joined === 1 ? ' unido' : ' unidos') + '. Tocá "Empezar la pelea" cuando estén todos.';
      else if (raid.status === 'active') st.textContent = boss.name + ': ¡peleando! Vida ' + Math.round(raid.hp) + ' de ' + raid.maxHp + ', quedan ' + secsLeft(raid.endAt) + ' s.';
      else if (raid.status === 'won') st.textContent = boss.name + ' derrotado. Último golpe: ' + raid.winnerName + '.';
      else if (raid.status === 'escaped') st.textContent = boss.name + ' huyó.';
    }
    $('raidStartNow').disabled = !(raid && raid.status === 'lobby');
    $('raidClose').disabled = !(raid && raid.status !== 'closed');
  }

  const secsLeft = t => Math.max(0, Math.ceil(((t || 0) - Online.now()) / 1000));

  async function startLobby(b) {
    if (!Online.available) return;
    if (raid && (raid.status === 'lobby' || raid.status === 'active') && !confirm('Ya hay un raid en curso. ¿Cambiarlo por ' + b.name + '?')) return;
    dmgMap = {}; winnerSet = false;
    await Online.ref('raid').set({ id: 'r' + Date.now(), bossKey: b.key, status: 'lobby', hp: 0, maxHp: 0 });
  }

  async function beginFight() {
    if (!raid || raid.status !== 'lobby') return;
    const n = Math.max(1, Object.keys(raid.joined || {}).length);
    const maxHp = Math.round(n * RAID_CFG.hpPerPlayer * (RAID_DIFFICULTY[$('raidDiff').value] || 1));
    dmgMap = {}; winnerSet = false;
    await Online.ref('raid').update({ status: 'active', maxHp, hp: maxHp, endAt: Online.now() + RAID_CFG.durationSec * 1000 });
  }

  function onDmg(uid, v) {
    if (!raid || raid.status !== 'active' || winnerSet || !v) return;
    dmgMap[uid] = v;
    if (Online.now() >= raid.endAt) { winnerSet = true; Online.ref('raid').update({ status: 'escaped' }); return; }
    const total = Object.values(dmgMap).reduce((a, x) => a + (x.d || 0), 0);
    if (total >= raid.maxHp) {
      // The write that pushed the total over the max is the last hit (events arrive in server order).
      winnerSet = true;
      clearTimeout(hpTimer); hpTimer = null;
      const finalDmg = Object.assign({}, raid.dmg || {}, dmgMap);
      Online.ref('raid').update({ status: 'won', hp: 0, winnerUid: uid, winnerName: v.n || 'Alguien', dmg: finalDmg });
      Online.addBonus(uid, 'raid', ONLINE_POINTS.raidLastHit);
      // Everyone who hit it: +1, plus the damage podium.
      raidRanking(finalDmg).forEach((x, i) => Online.addBonus(x.uid, 'raid', ONLINE_POINTS.raidJoin + (ONLINE_POINTS.raidTop[i] || 0)));
      return;
    }
    // Write right away when possible: event callbacks are not slowed down in background tabs, timers are.
    if (Date.now() - lastHpWrite >= 250) { lastHpWrite = Date.now(); clearTimeout(hpTimer); hpTimer = null; Online.ref('raid/hp').set(Math.max(0, raid.maxHp - total)); return; }
    if (!hpTimer) hpTimer = setTimeout(() => {
      lastHpWrite = Date.now();
      hpTimer = null;
      if (!raid || raid.status !== 'active' || winnerSet) return;
      const t = Object.values(dmgMap).reduce((a, x) => a + (x.d || 0), 0);
      Online.ref('raid/hp').set(Math.max(0, raid.maxHp - t));
    }, 250);
  }

  function tick() {
    if (!Online.available) return;
    if (!raid) { renderRaidPanel(); return; }
    if (raid.status === 'active' && Online.now() >= raid.endAt && !winnerSet) {
      winnerSet = true;
      Online.ref('raid').update({ status: 'escaped' });
    }
    relayRaid();
    renderRaidPanel();
  }

  function relayRaid() {
    if (!raid) return;
    const boss = raidBoss(raid.bossKey);
    const joined = Object.values(raid.joined || {}).map(j => ({ n: j.n, id: j.id, shiny: j.shiny }));
    const top = raidRanking(raid.dmg).slice(0, 6);
    syncChannel.postMessage({
      tipo: 'raid', dexUrl: pokeCfg.dexUrl,
      raid: { id: raid.id, status: raid.status, boss, hp: raid.status === 'active' ? Math.max(0, raid.maxHp - Object.values(raid.dmg || {}).reduce((a, x) => a + ((x && x.d) || 0), 0)) : raid.hp, maxHp: raid.maxHp, endIn: secsLeft(raid.endAt), winnerName: raid.winnerName, joined, top }
    });
  }

  // ---------- Leaderboard ----------
  function tableRows() {
    return Object.entries(players).filter(([, p]) => p && p.name).map(([uid, p]) => {
      const b = bonus[uid] || {};
      const extra = (b.rocket || 0) + (b.duel || 0) + (b.raid || 0);
      return { name: p.name, avatar: p.avatar || '', pts: (p.pts || 0) + extra, count: p.count || 0, shinies: p.shinies || 0, extra, code: p.code || '' };
    }).sort((a, b) => b.pts - a.pts);
  }

  function renderTabla() {
    const rows = tableRows();
    $('tablaList').innerHTML = rows.length ? '<table style="width:100%; font-size:14px; border-collapse:collapse;">' +
      '<tr style="text-align:left;"><th>#</th><th>Nombre</th><th>Pokémon</th><th>Shiny</th><th>Extras</th><th>Puntos</th></tr>' +
      rows.map((r, i) => '<tr style="border-top:1px solid #eee;"><td>' + (i + 1) + '</td><td>' + esc(r.name) + '</td><td>' + r.count + '</td><td>' + r.shinies + '</td><td>' + r.extra + '</td><td><b>' + r.pts + '</b></td></tr>').join('') +
      '</table>' : 'Todavía no hay jugadores conectados.';
    if (tablaShown === true) syncChannel.postMessage({ tipo: 'tabla', title: 'Tabla del evento', rows: rows.slice(0, 10) });
  }

  // ---------- Wiring ----------
  async function start() {
    renderRaidPanel();
    const ok = await Online.ready;
    if (!ok) { renderRaidPanel(); $('tablaList').textContent = 'Sin conexión con Firebase.'; return; }
    Online.ref('raid').on('value', s => {
      raid = s.val();
      if (raid && raid.status === 'active' && raid.dmg && !Object.keys(dmgMap).length) dmgMap = Object.assign({}, raid.dmg);
      if (raid && raid.status !== 'active') clearTimeout(hpTimer);
      relayRaid(); renderRaidPanel();
    });
    const dmgRef = Online.ref('raid/dmg');
    dmgRef.on('child_added', s => onDmg(s.key, s.val()));
    dmgRef.on('child_changed', s => onDmg(s.key, s.val()));
    Online.ref('players').on('value', s => { players = s.val() || {}; renderTabla(); });
    Online.ref('bonus').on('value', s => { bonus = s.val() || {}; renderTabla(); });
    setInterval(tick, 500);
  }

  // ---------- Region name (shown in every Pokédex) ----------
  async function loadRegion() {
    const ok = await Online.ready;
    if (!ok) return;
    Online.ref('config/region').on('value', s => {
      const v = s.val() || '';
      if (document.activeElement !== $('regionInput')) $('regionInput').value = v;
    });
  }
  $('pokeSaveBtn').addEventListener('click', () => {
    if (!Online.available) return;
    Online.ref('config/region').set($('regionInput').value.trim().slice(0, 30));
  });
  loadRegion();

  $('raidStartNow').onclick = beginFight;
  $('raidClose').onclick = () => { if (Online.available) Online.ref('raid').update({ status: 'closed' }); };
  $('tablaShowBtn').onclick = () => { tablaShown = true; renderTabla(); };
  $('tablaHideBtn').onclick = () => { tablaShown = false; syncChannel.postMessage({ tipo: 'tablaFin' }); };
  $('onlineResetBtn').onclick = async () => {
    if (!Online.available) return;
    if (!confirm('Esto borra TODO lo online, también las partidas guardadas y la tabla global. Descargá antes el respaldo de jugadores. Las Pokédex de los teléfonos no se borran. ¿Seguir?')) return;
    if (!confirm('¿Seguro? No se puede deshacer.')) return;
    await Online.ref().remove();
  };

  // ---------- Events and saved games ----------
  $('newEventBtn').onclick = async () => {
    if (!Online.available) return;
    if (!confirm('Empieza un evento nuevo: se borran la tabla del evento, los raids, los duelos y las Pokébolas perdidas. Las Pokédex y las partidas guardadas se mantienen. ¿Seguir?')) return;
    // Keep this event's final table in the history, so it counts in the global table even for people
    // whose Pokédex never uploads a saved game.
    const oldId = (await Online.ref('config/eventId').get()).val() || 'inicial';
    const rows = tableRows();
    if (rows.length) await Online.ref('history/' + oldId).set({ t: Date.now(), rows: rows.map(r => ({ name: r.name, avatar: r.avatar || '', pts: r.pts, count: r.count, shinies: r.shinies, code: r.code || '' })) });
    await Promise.all(['players', 'bonus', 'raid', 'duels', 'rockets'].map(k => Online.ref(k).remove()));
    await Online.ref('config/eventId').set('ev' + Date.now().toString(36));
    $('savesStatus').textContent = 'Evento nuevo listo. La tabla del evento arranca de cero.';
  };
  $('savesDownloadBtn').onclick = async () => {
    if (!Online.available) { $('savesStatus').textContent = 'Sin conexión con Firebase.'; return; }
    const all = (await Online.ref().get()).val() || {};
    const saves = all.saves || {}, eventId = (all.config && all.config.eventId) || 'inicial';
    // Everything that matters: full saved games, the current event table and bonuses, past event tables and settings.
    const blob = new Blob([JSON.stringify({ app: 'bingo-pokemon-saves', saved: new Date().toISOString(), eventId, saves,
      players: all.players || {}, bonus: all.bonus || {}, history: all.history || {}, config: all.config || {} })], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'partidas_bingo_pokemon_' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    $('savesStatus').textContent = 'Respaldo descargado: ' + Object.keys(saves).length + ' partidas completas, ' + Object.keys(all.players || {}).length + ' jugadores en la tabla del evento, ' + Object.keys(all.history || {}).length + ' eventos anteriores.';
  };
  $('savesLoadBtn').onclick = () => $('savesFileInput').click();
  $('savesFileInput').onchange = async e => {
    const f = e.target.files[0]; e.target.value = '';
    if (!f) return;
    if (!Online.available) { $('savesStatus').textContent = 'Sin conexión con Firebase.'; return; }
    try {
      const j = JSON.parse(await f.text());
      if (j.app !== 'bingo-pokemon-saves' || !j.saves) throw new Error('no es un respaldo de partidas');
      const current = (await Online.ref('saves').get()).val() || {};
      let added = 0, kept = 0;
      for (const [code, sv] of Object.entries(j.saves)) {
        // Never overwrite a save that is newer than the one in the file.
        if (current[code] && (current[code].t || 0) >= (sv.t || 0)) { kept++; continue; }
        await Online.ref('saves/' + code).set(sv); added++;
      }
      const curHist = (await Online.ref('history').get()).val() || {};
      let hist = 0;
      for (const [id, h] of Object.entries(j.history || {})) if (!curHist[id]) { await Online.ref('history/' + id).set(h); hist++; }
      $('savesStatus').textContent = 'Respaldo cargado: ' + added + ' partidas restauradas' + (kept ? ', ' + kept + ' ya estaban al día' : '') + (hist ? ', ' + hist + ' eventos anteriores' : '') + '.';
    } catch (err) { $('savesStatus').textContent = 'No se pudo cargar: ' + err.message; }
  };

  // Global table from saved games.
  let saves = {}, history = {};
  // Saved games already carry their global points. People without a saved game (they never opened the new
  // Pokédex) come from the archived event tables, matched by trainer code when there is one, otherwise by name.
  function globalRows() {
    const out = {};
    Object.entries(saves).forEach(([code, s]) => { if (s && s.name) out['c:' + code] = { name: s.name, avatar: s.avatar || '', pts: s.global || 0, count: s.count || 0, shinies: s.shinies || 0 }; });
    const savedNames = new Set(Object.values(saves).map(s => s && s.name && s.name.trim().toLowerCase()));
    Object.values(history).forEach(h => (h.rows || []).forEach(r => {
      if (r.code && saves[r.code]) return;
      const nm = (r.name || '').trim().toLowerCase();
      if (!r.code && savedNames.has(nm)) return;
      const key = r.code ? 'c:' + r.code : 'n:' + nm;
      const cur = out[key] || (out[key] = { name: r.name, avatar: r.avatar || '', pts: 0, count: 0, shinies: 0 });
      cur.pts += r.pts || 0; cur.count = Math.max(cur.count, r.count || 0); cur.shinies = Math.max(cur.shinies, r.shinies || 0);
    }));
    return Object.values(out).sort((a, b) => b.pts - a.pts);
  }
  function renderGlobal() {
    const rows = globalRows();
    $('globalList').innerHTML = rows.length ? '<table style="width:100%; font-size:14px; border-collapse:collapse;"><tr style="text-align:left;"><th>#</th><th>Nombre</th><th>Pokémon</th><th>Shiny</th><th>Puntos</th></tr>' +
      rows.map((r, i) => '<tr style="border-top:1px solid #eee;"><td>' + (i + 1) + '</td><td>' + esc(r.name) + '</td><td>' + r.count + '</td><td>' + r.shinies + '</td><td><b>' + r.pts + '</b></td></tr>').join('') + '</table>'
      : 'Todavía no hay partidas guardadas.';
    if (tablaShown === 'global') syncChannel.postMessage({ tipo: 'tabla', title: 'Tabla global', rows: rows.slice(0, 10) });
  }
  (async () => { if (await Online.ready) {
    Online.ref('saves').on('value', s => { saves = s.val() || {}; renderGlobal(); });
    Online.ref('history').on('value', s => { history = s.val() || {}; renderGlobal(); });
  } })();
  $('globalShowBtn').onclick = () => { tablaShown = 'global'; renderGlobal(); };
  syncChannel.addEventListener('message', e => {
    if (e.data && e.data.tipo === 'conectada') { relayRaid(); if (tablaShown === 'global') renderGlobal(); else if (tablaShown) renderTabla(); }
  });

  start();
})();
