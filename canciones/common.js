// Shared by index.html (player) and cartas.html (card printing).
// The song database is canciones.csv, exactly as the spreadsheet downloads it.

const QR_PREFIX = 'MUS-'; // Printed QR codes hold plain text such as MUS-017, never a URL.

const DEFAULT_START = 30; // Second where a song starts when its Inicio cell is empty.

function parseCsv(text) {
  const rows = [];
  let row = [], cell = '', quoted = false;
  text = text.replace(/^\uFEFF/, '');
  const firstLine = text.split('\n', 1)[0]; // Some locales export with semicolons.
  const sep = (firstLine.match(/;/g) || []).length > (firstLine.match(/,/g) || []).length ? ';' : ',';
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === sep) { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (c !== '\r') cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

function normalizeCode(raw) {
  const m = /^\D*(\d{1,4})$/.exec(String(raw || '').trim());
  return m ? m[1].padStart(3, '0') : null;
}

// Only accepts this game's QR codes, so any other QR is ignored.
function codeFromQr(text) {
  const t = String(text || '').trim().toUpperCase();
  return t.startsWith(QR_PREFIX) ? normalizeCode(t.slice(QR_PREFIX.length)) : null;
}

// Accepts watch, youtu.be, shorts, embed and music.youtube.com links. ?t=30 sets the start second.
function parseYouTube(link) {
  const s = String(link || '').trim();
  const m = /(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/.exec(s) || /^([\w-]{11})$/.exec(s);
  if (!m) return null;
  const t = /[?&](?:t|start)=(?:(\d+)m)?(\d+)?s?/.exec(s);
  return { id: m[1], start: t ? (+(t[1] || 0)) * 60 + (+(t[2] || 0)) : null };
}

// Accepts 45, 45.0 or 1:05. Returns null when the cell is empty or not a time.
function parseStart(raw) {
  const s = String(raw === undefined ? '' : raw).trim();
  const m = /^(\d+):([0-5]?\d)$/.exec(s);
  if (m) return +m[1] * 60 + +m[2];
  return /^\d+([.,]\d+)?$/.test(s) ? Math.floor(parseFloat(s.replace(',', '.'))) : null;
}

async function loadSongs() {
  const res = await fetch('canciones.csv?v=' + Date.now(), { cache: 'no-store' });
  if (!res.ok) throw new Error('canciones.csv ' + res.status);
  const rows = parseCsv(await res.text());
  const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
  const head = rows.shift().map(plain);
  const col = name => head.findIndex(h => h.startsWith(name));
  const c = { code: col('codigo'), artist: col('artista'), title: col('cancion'), year: col('ano'), link: col('link'), start: col('inicio') };
  const songs = new Map();
  for (const r of rows) {
    const code = normalizeCode(r[c.code]);
    if (!code) continue;
    if (songs.has(code)) console.warn('Duplicated code', code);
    // The Inicio column wins, then ?t= in the link, then the default.
    const video = parseYouTube(r[c.link]), own = parseStart(r[c.start]);
    if (video) video.start = own !== null ? own : video.start !== null ? video.start : DEFAULT_START;
    songs.set(code, {
      code,
      artist: (r[c.artist] || '').trim(),
      title: (r[c.title] || '').trim(),
      year: parseInt(r[c.year], 10) || null,
      start: own, // As written in the Inicio column, null if empty.
      video
    });
  }
  return songs;
}

function loadYouTubeApi() {
  return new Promise((resolve, reject) => {
    if (window.YT && YT.Player) return resolve();
    window.onYouTubeIframeAPIReady = resolve;
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    s.onerror = () => reject(new Error('youtube'));
    document.head.appendChild(s);
  });
}

const DECADES = { 1950: '#7A4CC2', 1960: '#D92E62', 1970: '#D9540B', 1980: '#0F857A', 1990: '#2857CC', 2000: '#A3188F', 2010: '#94690A', 2020: '#357F2A' };
function decadeColor(year) {
  return DECADES[Math.floor(year / 10) * 10] || '#4A4668';
}
