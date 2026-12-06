// Online layer (Firebase Realtime Database): raids, Team Rocket, duels and the global leaderboard.
// Needs, before this file: firebase-app-compat, firebase-auth-compat, firebase-database-compat and pokemon-data.js.
// If Firebase cannot load (no internet), Online.available stays false and everything else keeps working offline.

const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyDWxnDYtEl34ERbUh-U0YsrzbyXIsTepy8',
  authDomain: 'bingo-pokemon-76ebb.firebaseapp.com',
  databaseURL: 'https://bingo-pokemon-76ebb-default-rtdb.firebaseio.com',
  projectId: 'bingo-pokemon-76ebb',
  storageBucket: 'bingo-pokemon-76ebb.firebasestorage.app',
  messagingSenderId: '641682800612',
  appId: '1:641682800612:web:a36d56a19417cb2d7091f1'
};

// Everything lives under raids/<GAME_ID>/ (the security rules only allow that subtree).
const ONLINE_QS = new URLSearchParams(location.search);
// ?game=prueba uses a separate area for testing without touching the real event.
const GAME_ID = (ONLINE_QS.get('game') || 'evento').replace(/[^a-z0-9_-]/gi, '');

// Raid bosses. type null = no weakness, everybody hits normal.
const RAID_BOSSES = [
  { key: 'gyarados-rojo', id: 130, name: 'Gyarados rojo', shiny: true, type: 'agua' },
  { key: 'charizard', id: 6, name: 'Charizard', type: 'fuego' },
  { key: 'venusaur', id: 3, name: 'Venusaur', type: 'planta' },
  { key: 'blastoise', id: 9, name: 'Blastoise', type: 'agua' },
  { key: 'snorlax', id: 143, name: 'Snorlax', type: null },
  { key: 'mewtwo', id: 150, name: 'Mewtwo', type: null }
];
// Boss HP = hpPerPlayer x players who joined x difficulty. The host starts the fight by hand.
const RAID_CFG = { hpPerPlayer: 3600, dmgPerTap: 10, maxTapsPerSec: 8, durationSec: 75 };
const RAID_DIFFICULTY = { facil: 0.6, normal: 1, dificil: 1.5 };
const ONLINE_POINTS = { rocketReturn: 3, duelWin: 3, raidLastHit: 5, raidJoin: 1, raidTop: [3, 2, 1] };
// Damage ranking of a raid: highest first, ties broken by uid so every device agrees.
function raidRanking(dmg) {
  return Object.keys(dmg || {}).map(uid => ({ uid, d: (dmg[uid] && dmg[uid].d) || 0, n: (dmg[uid] && dmg[uid].n) || '' }))
    .filter(x => x.d > 0).sort((a, b) => (b.d - a.d) || (a.uid < b.uid ? -1 : 1));
}

function raidBoss(key) { return RAID_BOSSES.find(b => b.key === key) || null; }
function raidMultiplier(attType, bossType) {
  if (!bossType) return 1;
  if (attType === 'legendario') return 1.5;
  if (typeBeats(attType, bossType)) return 2;
  if (typeBeats(bossType, attType)) return 0.5;
  return 1;
}
function multLabel(m) {
  return m >= 2 ? 'Súper efectivo' : m > 1 ? 'Muy efectivo' : m < 1 ? 'Poco efectivo' : 'Normal';
}

const Online = {
  available: false,
  uid: null,
  db: null,
  ready: null,
  ref(path) { return this.db.ref('raids/' + GAME_ID + (path ? '/' + path : '')); },
  now() { return Date.now() + (this.offset || 0); },
  // Adds n points to bonus/<uid>/<kind> atomically.
  addBonus(uid, kind, n) { return this.ref('bonus/' + uid + '/' + kind).transaction(v => (v || 0) + n); }
};

Online._connect = async function () {
  firebase.initializeApp(FIREBASE_CONFIG);
  const emu = ONLINE_QS.get('emu');
  if (emu) {
    firebase.auth().useEmulator('http://localhost:9099');
    firebase.database().useEmulator('localhost', 9000);
  }
  // ?solo=1 keeps the session in memory only, so several tabs of one browser act as different players (testing).
  if (ONLINE_QS.get('solo')) await firebase.auth().setPersistence(firebase.auth.Auth.Persistence.NONE);
  const cred = await firebase.auth().signInAnonymously();
  Online.uid = cred.user.uid;
  Online.db = firebase.database();
  Online.db.ref('.info/serverTimeOffset').on('value', s => { Online.offset = s.val() || 0; });
  // If the session is ever dropped (for example another tab of this browser changed the stored login), sign in again.
  // Listeners are cancelled by the server when that happens, so reload to attach them again (at most twice a minute).
  firebase.auth().onAuthStateChanged(u => {
    if (u) { Online.uid = u.uid; return; }
    firebase.auth().signInAnonymously().then(() => {
      let n = [];
      try { n = JSON.parse(sessionStorage.getItem('bp_relogin') || '[]').filter(t => Date.now() - t < 60000); } catch (e) {}
      if (n.length >= 2) return;
      n.push(Date.now());
      try { sessionStorage.setItem('bp_relogin', JSON.stringify(n)); } catch (e) {}
      location.reload();
    }).catch(e => console.warn('Re-login failed:', e));
  });
  Online.available = true;
  return true;
};

Online.ready = (async () => {
  if (typeof firebase === 'undefined') { Online.error = 'no cargó Firebase'; return false; }
  const timeout = new Promise((_, rej) => setTimeout(() => rej({ code: 'tardó demasiado en conectar' }), 15000));
  return Promise.race([Online._connect(), timeout]).catch(e => {
    console.warn('Online features unavailable:', e);
    Online.error = (e && (e.code || e.message)) || String(e);
    return false;
  });
})();

