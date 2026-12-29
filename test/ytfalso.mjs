// yt-dlp de mentira para la prueba
import fs from 'node:fs'; const a = process.argv.slice(2), o = a[a.indexOf('-o') + 1], v = a.at(-1).slice(-11);
if (v.startsWith('mal')) { console.error('WARNING: x\nERROR: [youtube] ' + v + ': Video unavailable'); process.exit(1); }
if (!v.startsWith('vivo')) fs.writeFileSync(o.replace('%(title).90B', 'Tema ' + v.slice(0, 3)).replace('%(id)s', v).replace('%(ext)s', a.includes('-x') ? 'mp3' : 'm4a'), Buffer.alloc(500, 1));
