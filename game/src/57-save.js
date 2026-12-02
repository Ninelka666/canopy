// STAGE 6 / save: autosave to localStorage (every ~15 s, on room change, on quest complete, on exit), Continue / New game, copyable save code
const SAVE = { key: 'toiw_save_v1', warned: false };
SAVE.collect = () => ({ v: 1, ts: Date.now(), hero: Object.fromEntries(['name', 'race', 'cls', 'gender', 'hairStyle', 'hair', 'eyes', 'skin', 'outfit', 'height', 'build', 'acc'].map(k => [k, HERO[k]])), prog: PROG, inv: INV, equip: EQUIP, t: G.t, room: [G.roomFloor, G.roomIdx], pos: PL.secret ? [-122, 22] : [PL.x, PL.z], hp: PL.hp });
SAVE.status = ''; SAVE.cache = null; SAVE.cloud = null; SAVE.lastKey = ''; SAVE.busy = false;
SAVE.readLocal = () => { try { const s = localStorage.getItem(SAVE.key); return s ? JSON.parse(s) : null; } catch (e) { return null; } };
SAVE.read = () => { const a = SAVE.readLocal(), b = SAVE.cache; return a && b ? ((b.ts || 0) > (a.ts || 0) ? b : a) : a || b; };
// cloud save: private per-viewer document in the artifact db (data/users/<id>/save), used when the viewer can write there
SAVE.initCloud = async () => {
  try {
    if (!window.claude || !claude.use) return; const to = new Promise(r => setTimeout(() => r(null), 10000));
    const [db, user] = await Promise.race([Promise.all([claude.use('db'), claude.use('user')]), to.then(() => [null, null])]); if (!db || !user) return;
    const id = await user.id(); if (!id) return; const ref = db.collection('data/users/' + id).doc('save'), snap = await ref.get();
    if (snap.exists) { try { SAVE.cache = JSON.parse(snap.data().json); } catch (e) {} }
    SAVE.cloud = ref; if (typeof renderPanel === 'function' && !window.__started) renderPanel();
  } catch (e) { SAVE.cloud = null; }
};
SAVE.write = (manual) => {
  if (!window.__playing) return false; const d = SAVE.collect(), json = JSON.stringify(d); let ok = false;
  try { localStorage.setItem(SAVE.key, json); ok = true; } catch (e) {}
  if (SAVE.cloud && !SAVE.busy) { const key = JSON.stringify({ ...d, ts: 0 }); if (key !== SAVE.lastKey || manual) { SAVE.busy = true; SAVE.cloud.set({ json, ts: d.ts }).then(() => { SAVE.lastKey = key; SAVE.status = 'Saved (cloud)'; }).catch(() => { SAVE.cloud = null; SAVE.status = ok ? 'Saved (browser)' : 'NOT SAVED'; }).finally(() => { SAVE.busy = false; }); ok = true; } else ok = true; }
  if (!SAVE.cloud || !ok) SAVE.status = ok ? 'Saved (browser)' : 'NOT SAVED';
  if (!ok && !SAVE.warned) { SAVE.warned = true; toast('Saving is blocked in this browser mode. Use the save code in the main menu.'); }
  if (manual) toast(ok ? 'Game saved' : 'Saving failed. Use the save code in the main menu.'); return ok;
};
SAVE.clear = () => { try { localStorage.removeItem(SAVE.key); } catch (e) {} SAVE.cache = null; SAVE.lastKey = ''; if (SAVE.cloud) SAVE.cloud.delete().catch(() => {}); };
SAVE.apply = d => {
  Object.assign(HERO, d.hero); HERO.rebuild();
  for (const k in INV) delete INV[k]; Object.assign(INV, d.inv); Object.assign(EQUIP, { weapon: null, armor: null, acc: null }, d.equip);
  for (const k in d.prog) PROG[k] = d.prog[k]; PROG.found = PROG.found || {}; PROG.chests = PROG.chests || {}; PROG.doors = PROG.doors || {}; PROG.q = PROG.q || {};
  G.t = d.t || 0; UI.go(d.room[0], d.room[1]); PL.x = d.pos[0]; PL.z = d.pos[1]; PL.hp = d.hp || PL.maxhp; UI.enter();
};
SAVE.code = () => btoa(unescape(encodeURIComponent(JSON.stringify(SAVE.collect()))));
SAVE.decode = c => JSON.parse(decodeURIComponent(escape(atob(c.trim()))));
G.use('save', { update() { if (window.__playing && G.frame % 900 === 0 && (G.state === 'play' || G.state === 'dialog')) SAVE.write(); } });
addEventListener('beforeunload', () => SAVE.write());
SAVE.initCloud();
