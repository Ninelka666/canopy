// STAGE 5 / language: English + Russian. localize() translates data tables once at start; tr() translates dynamic UI text via dictionary and templates
const LANG = { cur: 'en', missing: new Set() };
try { LANG.cur = localStorage.getItem('toiw_lang') || 'en'; } catch (e) {}
const RU = {};
const R_ = (o) => Object.assign(RU, o);
function tr(s) {
  if (LANG.cur === 'en' || typeof s !== 'string' || !s) return s; if (RU[s]) return RU[s];
  if (s.includes('\n')) return s.split('\n').map(tr).join('\n'); if (s.includes('  |  ')) return s.split('  |  ').map(tr).join('  |  ');
  for (const [re, f] of TR_RULES) { const m = s.match(re); if (m) return f(m); }
  if (/[A-Za-z]{3,}/.test(s)) LANG.missing.add(s); return s;
}
const TR_RULES = [];
const rule = (re, f) => TR_RULES.push([re, f]);
function localize() {
  if (LANG.cur === 'en') return;
  for (const id in ITEMS) { const i = ITEMS[id]; i.n = tr(i.n); i.desc = tr(i.desc); }
  for (const k in RAR) RAR[k].n = tr(RAR[k].n);
  for (const r of RACES) { r.name = tr(r.name); r.passive = tr(r.passive); r.weak = tr(r.weak); if (r.locked) r.locked = tr(r.locked); }
  for (const c of CLASSES) { c.name = tr(c.name); c.skill = tr(c.skill); c.desc = tr(c.desc); if (c.locked) c.locked = tr(c.locked); }
  for (const b of BIOMES) { b.n = tr(b.n); b.rule = tr(b.rule); }
  for (let i = 0; i < ROOM_TYPES.length; i++) ROOM_TYPES[i] = tr(ROOM_TYPES[i]);
  for (const id in Q) { const q = Q[id]; for (const f of ['t', 'offer', 'ready', 'talk', 'label']) if (q[f]) q[f] = tr(q[f]); }
  for (const k in ITEMTXT) ITEMTXT[k] = tr(ITEMTXT[k]);
  for (const k in ZONE_HINT) ZONE_HINT[k] = tr(ZONE_HINT[k]); for (const k in MOB_OF) MOB_OF[k] = tr(MOB_OF[k]);
  for (let i = 0; i < RUMORS.length; i++) RUMORS[i] = tr(RUMORS[i]);
  TOWER.title = tr('Elven Village of Lyrenvale');
}
