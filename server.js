const http = require('http');
const fs = require('fs');
const path = require('path');
const ROOT = __dirname;
const DATA = path.join(ROOT, 'data', 'progress.json');
const PORT = process.env.PORT || 3000;
const members = [
  'Safa Balloumi 🪻', 'Malek ben Hmida 🌸', 'Nour Benali 🌺', 'Ameni Ben Abdallah 🪷',
  'Maram Abdellaoui 💐', 'Tasnim Werghemmi 🌻', 'Yasmine Riabi 🌷', 'Ameni Wesleti 🦋',
  'Amani Zouinekh 🎀', 'Nourane M 💗', 'Rania Mzoughi 💞', 'Tasnim Bouhadi 🤍',
  'Tasnimet 🩷', 'Mariem Werghemi 💌', 'Nour Wesleti 💖', 'Fatma Touzri ❤️'
];
const sections = {
  'Salat': ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'],
  'Adhkar': [
    'SubhanAllah (33 times)', 'Alhamdulillah (33 times)', 'Lailahaellallah (33 times)',
    'Allahu Akbar (33 times)', 'Astaghfirullah (100 times)',
    'Salat upon the Prophet ﷺ (100 times)', 'Morning Adhkar', 'Evening Adhkar',
    'Ayat Al-Kursi before sleep'
  ]
};
const tasks = Object.values(sections).flat();
function normalizeProgress(value) {
  if (!Array.isArray(value)) return Array(tasks.length).fill(false);
  // Older project versions stored only the nine Adhkar tasks. Preserve those check-ins.
  if (value.length === 9) return [...Array(5).fill(false), ...value];
  return value.length === tasks.length ? value : Array(tasks.length).fill(false);
}
function readData() { try { return JSON.parse(fs.readFileSync(DATA, 'utf8')); } catch { return {}; } }
function send(res, status, data, type = 'application/json; charset=utf-8') { res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store', 'Access-Control-Allow-Origin': '*' }); res.end(type.startsWith('application/json') ? JSON.stringify(data) : data); }
function validDate(s) { return /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s + 'T00:00:00Z')); }
const server = http.createServer((req, res) => {
  const u = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  if (req.method === 'GET' && u.pathname === '/api/config') return send(res, 200, { members, tasks, sections });
  if (req.method === 'GET' && u.pathname === '/api/day') {
    const date = u.searchParams.get('date'); if (!validDate(date)) return send(res, 400, { error: 'Invalid date' });
    const all = readData(), records = {}; for (const [name, value] of Object.entries(all[date] || {})) records[name] = normalizeProgress(value); return send(res, 200, { date, records });
  }
  if (req.method === 'GET' && u.pathname === '/api/history') {
    const member = u.searchParams.get('member'); if (!members.includes(member)) return send(res, 400, { error: 'Unknown member' });
    const all = readData(), history = [];
    for (const [date, records] of Object.entries(all)) if (records[member]) history.push({ date, done: normalizeProgress(records[member]) });
    history.sort((a, b) => b.date.localeCompare(a.date)); return send(res, 200, { history });
  }
  if (req.method === 'POST' && u.pathname === '/api/progress') {
    let body = ''; req.on('data', c => { body += c; if (body.length > 10000) req.destroy(); });
    req.on('end', () => {
      try {
        const { date, member, done } = JSON.parse(body);
        if (!validDate(date) || !members.includes(member) || !Array.isArray(done) || done.length !== tasks.length || done.some(v => typeof v !== 'boolean')) return send(res, 400, { error: 'Invalid progress data' });
        const all = readData(); all[date] = all[date] || {}; all[date][member] = done;
        fs.mkdirSync(path.dirname(DATA), { recursive: true }); fs.writeFileSync(DATA, JSON.stringify(all, null, 2));
        return send(res, 200, { ok: true, date, member, done });
      } catch { return send(res, 400, { error: 'Invalid JSON' }); }
    }); return;
  }
  let file = u.pathname === '/' ? 'index.html' : decodeURIComponent(u.pathname).replace(/^\/+/, '');
  const full = path.resolve(ROOT, 'public', file);
  if (!full.startsWith(path.resolve(ROOT, 'public') + path.sep)) return send(res, 403, 'Forbidden', 'text/plain');
  fs.readFile(full, (err, buf) => { if (err) return send(res, 404, 'Not found', 'text/plain'); const ext = path.extname(full); const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png' }; send(res, 200, buf, types[ext] || 'application/octet-stream'); });
});
server.listen(PORT, () => console.log(`Our Journey to Jannah is running at http://localhost:${PORT}`));
