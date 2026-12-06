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
      return { name: p.name, avatar: p.avatar || '', pts: (p.pts || 0) + extra, count: p.count || 0, shinies: p.shinies || 0, extra };
    }).sort((a, b) => b.pts - a.pts);
  }

  function renderTabla() {
    const rows = tableRows();
    $('tablaList').innerHTML = rows.length ? '<table style="width:100%; font-size:14px; border-collapse:collapse;">' +
      '<tr style="text-align:left;"><th>#</th><th>Nombre</th><th>Pokémon</th><th>Shiny</th><th>Extras</th><th>Puntos</th></tr>' +
      rows.map((r, i) => '<tr style="border-top:1px solid #eee;"><td>' + (i + 1) + '</td><td>' + esc(r.name) + '</td><td>' + r.count + '</td><td>' + r.shinies + '</td><td>' + r.extra + '</td><td><b>' + r.pts + '</b></td></tr>').join('') +
      '</table>' : 'Todavía no hay jugadores conectados.';
    if (tablaShown) syncChannel.postMessage({ tipo: 'tabla', rows: rows.slice(0, 10) });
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
    if (!confirm('Esto borra TODO lo online: jugadores, tabla, raids, duelos y Pokébolas perdidas. Las Pokédex de los teléfonos no se borran. ¿Seguir?')) return;
    if (!confirm('¿Seguro? No se puede deshacer.')) return;
    await Online.ref().remove();
  };
  syncChannel.addEventListener('message', e => {
    if (e.data && e.data.tipo === 'conectada') { relayRaid(); if (tablaShown) renderTabla(); }
  });

  start();
})();
