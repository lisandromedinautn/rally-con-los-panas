// Rocola: la lista de temas de la sala. Cualquiera sugiere links de YouTube, el que dirige aprueba y los baja (lo mismo que hace YtDownloader: yt-dlp + ffmpeg).
// La lista vive en rocola/lista.txt, un link por renglón: con ese archivo se muda a la PC de otro, que después baja los temas en la suya.
import { spawn } from 'node:child_process'; import crypto from 'node:crypto'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const HOSTS = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtu.be']), ID = /^[\w-]{11}$/, TOPE = 200, TOPEP = 40, PORCABEZA = 5, DURA = 20 * 60, LIMITE = 10 * 60000;
export const link = v => 'https://www.youtube.com/watch?v=' + v;
export const idDeArchivo = f => /\[([\w-]{11})\]\.\w+$/.exec(f)?.[1] || '';
export function idVideo(s) {
  let u; try { u = new URL(/^https?:/i.test(s) ? s : 'https://' + s); } catch { return ''; } if (!HOSTS.has(u.hostname)) return '';
  const v = u.hostname === 'youtu.be' ? u.pathname.slice(1).split('/')[0] : u.searchParams.get('v') ?? /^\/(?:shorts|embed|live)\/([\w-]+)/.exec(u.pathname)?.[1] ?? ''; return ID.test(v) ? v : '';
}
const limpio = (s, n = 90) => String(s ?? '').replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
// un renglón: el link y, si está, el título. Lo que empieza con # es comentario
export function leerLista(txt) {
  const L = []; for (const r of String(txt).split(/\r?\n/)) { if (/^\s*(#|$)/.test(r)) continue; const P = r.trim().split(/\s+/); let t = []; const vs = []; for (const p of P) { const v = idVideo(p); v ? vs.push(v) : t.push(p); } for (const v of vs) if (!L.some(x => x.v === v)) L.push({ v, t: vs.length === 1 ? limpio(t.join(' ')) : '' }); } return L;
}
export function crearRocola({ dir, base, mus, cambio, nueva }) {
  const ARCH = path.join(dir, 'lista.txt'), YT = process.env.YTDLP_PATH || path.join(base, 'bin', process.platform === 'win32' ? 'yt-dlp.exe' : 'yt-dlp'), KBPS = [128, 192, 256, 320].includes(+process.env.CALIDAD) ? +process.env.CALIDAD : 128;
  let lista = [], pend = [], cola = [], act = '', paso = ''; const mal = new Map(), listos = new Set();
  try { lista = leerLista(fs.readFileSync(ARCH, 'utf8')).slice(0, TOPE); } catch {}
  const mirar = () => { listos.clear(); try { for (const f of fs.readdirSync(mus)) { const v = idDeArchivo(f); if (v) listos.add(v); } } catch {} }; mirar();
  const texto = () => '# Rocola de Rally Revancha: un link de YouTube por renglón, con el título al lado (opcional)\n' + lista.map(x => `${link(x.v)}  ${x.t}`.trim() + '\n').join('');
  const guardar = () => { try { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(ARCH + '.tmp', texto()); fs.renameSync(ARCH + '.tmp', ARCH); } catch (e) { console.log('No pude guardar la rocola:', e.message); } };
  const hay = v => lista.some(x => x.v === v) || pend.some(x => x.v === v);
  // el nombre del tema sale de YouTube sin bajar nada; si no contesta, queda el link
  async function titular(x) { if (x.t || process.env.TITULOS === 'no') return; try { const r = await fetch('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent(link(x.v)), { signal: AbortSignal.timeout(6000) }); if (!r.ok) return; const t = limpio((await r.json()).title); if (!t || x.t) return; x.t = t; if (lista.includes(x)) guardar(); cambio(); } catch {} }
  const api = {
    texto, ver: () => ({ t: 'rocola', pend: pend.map(({ v, t, de }) => ({ v, t, de })), lista: lista.map(({ v, t }) => ({ v, t, e: v === act ? 'baja' : cola.includes(v) ? 'cola' : listos.has(v) ? 'listo' : mal.has(v) ? 'mal' : 'falta', m: mal.get(v) })), paso }),
    // los temas de la rocola suenan mientras estén en la lista; los demás archivos de musica/, siempre
    suena: f => { const v = idDeArchivo(f); return !v || lista.some(x => x.v === v); },
    // devuelve qué pasó, para contárselo al que lo mandó
    sugerir(txt, de, k, directo) {
      const L = leerLista(txt); if (!L.length) return { n: 0, m: 'Pegá un link de YouTube.' }; let n = 0, m = '';
      for (const x of L) { if (hay(x.v)) { const p = pend.findIndex(q => q.v === x.v); if (directo && p >= 0) { lista.push(pend.splice(p, 1)[0]); n++; } else m = 'Ese tema ya está.'; continue; }
        if (directo ? lista.length >= TOPE : pend.length >= TOPEP) { m = 'La rocola está llena.'; break; } if (!directo && pend.filter(q => q.k === k).length >= PORCABEZA) { m = `Podés tener ${PORCABEZA} sugerencias esperando.`; break; }
        const q = { v: x.v, t: x.t, de, k }; (directo ? lista : pend).push(q); n++; titular(q); }
      if (n) { if (directo) { guardar(); nueva(); } cambio(); } return { n, m: n ? '' : m };
    },
    aprobar(v) { const i = pend.findIndex(x => x.v === v); if (i < 0 || lista.length >= TOPE) return; lista.push(pend.splice(i, 1)[0]); guardar(); nueva(); cambio(); },
    sacar(v) { const n = lista.length; pend = pend.filter(x => x.v !== v); lista = lista.filter(x => x.v !== v); cola = cola.filter(x => x !== v); mal.delete(v); if (lista.length !== n) { guardar(); nueva(); } cambio(); },
    bajar() { mirar(); for (const { v } of lista) if (!listos.has(v) && v !== act && !cola.includes(v)) { mal.delete(v); cola.push(v); } cambio(); if (!act) seguir(); },
  };
  let andando = false;
  async function seguir() {
    if (andando || !cola.length) return; andando = true;
    try {
      paso = 'Preparando la descarga…'; cambio(); await conseguir(); const ff = await corre('ffmpeg', ['-version'], 8000).then(() => true, () => !!process.env.FFMPEG_PATH); paso = '';
      while (cola.length) { const v = act = cola.shift(); cambio(); try { await tema(v, ff); listos.add(v); mal.delete(v); act = ''; nueva(); } catch (e) { mal.set(v, limpio(e.message, 160)); console.log('Rocola:', link(v), e.message); } act = ''; cambio(); }
    } catch (e) { for (const v of cola) mal.set(v, limpio(e.message, 160)); cola = []; console.log('Rocola:', e.message); } finally { paso = ''; act = ''; andando = false; cambio(); if (cola.length) seguir(); }
  }
  async function tema(v, ff) {
    const tmp = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'rocola-'));
    try {
      const a = ['--no-playlist', '--no-progress', '--js-runtimes', 'node', '--match-filter', `!is_live & duration<?${DURA}`, ...(ff ? ['-x', '--audio-format', 'mp3', '--audio-quality', KBPS + 'K', '--embed-metadata', '--embed-thumbnail', '--convert-thumbnails', 'jpg'] : ['-f', 'bestaudio[ext=m4a]/bestaudio[ext=webm]']), '-o', path.join(tmp, '%(title).90B [%(id)s].%(ext)s')];
      if (process.env.FFMPEG_PATH) a.push('--ffmpeg-location', process.env.FFMPEG_PATH); await corre(YT, [...a, '--', link(v)], LIMITE);
      const f = (await fs.promises.readdir(tmp)).find(f => idDeArchivo(f) === v && /\.(mp3|m4a|webm)$/.test(f)); if (!f) throw new Error(`No se bajó: es un vivo o dura más de ${DURA / 60} minutos`);
      await fs.promises.mkdir(mus, { recursive: true }); const d = path.join(mus, f); await fs.promises.copyFile(path.join(tmp, f), d + '.tmp'); await fs.promises.rename(d + '.tmp', d);
      const x = lista.find(x => x.v === v); if (x && !x.t) { x.t = limpio(f.replace(/ \[[\w-]{11}\]\.\w+$/, '')); guardar(); }
    } finally { await fs.promises.rm(tmp, { recursive: true, force: true }).catch(() => {}); }
  }
  // yt-dlp: se baja solo la primera vez, de su GitHub y con la suma verificada. YouTube cambia seguido: a los 15 días se renueva
  async function conseguir() {
    let st = null; try { st = fs.statSync(YT); } catch {} if (process.env.YTDLP_PATH) { if (!st) throw new Error('No encuentro el yt-dlp de YTDLP_PATH'); return; } if (st && Date.now() - st.mtimeMs < 15 * 864e5) return;
    try {
      const AS = { win32: 'yt-dlp.exe', darwin: 'yt-dlp_macos', linux: process.arch === 'arm64' ? 'yt-dlp_linux_aarch64' : 'yt-dlp_linux' }[process.platform]; if (!AS) throw new Error('sistema no soportado'); const trae = async u => { const r = await fetch(u, { signal: AbortSignal.timeout(180000) }); if (!r.ok) throw new Error('GitHub respondió ' + r.status); return r; };
      const R = await (await trae('https://api.github.com/repos/yt-dlp/yt-dlp/releases?per_page=20')).json(), r = R.find(r => !r.draft && !r.prerelease && Date.now() - new Date(r.published_at) >= 864e5), de = n => r?.assets.find(a => a.name === n)?.browser_download_url; if (!de(AS) || !de('SHA2-256SUMS')) throw new Error('no hay una versión para bajar');
      const suma = (await (await trae(de('SHA2-256SUMS'))).text()).split('\n').find(l => l.trim().endsWith(' ' + AS))?.split(/\s+/)[0], b = Buffer.from(await (await trae(de(AS))).arrayBuffer()); if (crypto.createHash('sha256').update(b).digest('hex') !== suma) throw new Error('la suma de verificación no coincide');
      fs.mkdirSync(path.dirname(YT), { recursive: true }); fs.writeFileSync(YT + '.tmp', b, { mode: 0o755 }); fs.renameSync(YT + '.tmp', YT);
    } catch (e) { if (!st) throw new Error('No pude bajar yt-dlp: ' + e.message); console.log('Sigo con el yt-dlp que hay:', e.message); }
  }
  return api;
}
function corre(cmd, args, ms) {
  if (/\.m?js$/.test(cmd)) { args = [cmd, ...args]; cmd = process.execPath; }
  return new Promise((ok, no) => {
    const h = spawn(cmd, args, { windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'] }); let err = '', tarde = false; h.stderr.on('data', d => { err = (err + d).slice(-8000); }); const t = setTimeout(() => { tarde = true; h.kill(); }, ms);
    h.on('error', e => { clearTimeout(t); no(new Error(`No se pudo abrir ${path.basename(cmd)}: ${e.message}`)); });
    h.on('close', c => { clearTimeout(t); if (c === 0) return ok(); no(new Error(tarde ? 'Tardó demasiado' : (err.split('\n').reverse().find(l => l.includes('ERROR')) || path.basename(cmd) + ' falló').replace(/^.*?ERROR:\s*/, '').trim())); });
  });
}
