// STAGE 6 / save: autosave to localStorage (every ~15 s, on room change, on quest complete, on exit), Continue / New game, copyable save code
const SAVE = { key: 'toiw_save_v1', warned: false };
SAVE.collect = () => ({ v: 1, ts: Date.now(), hero: Object.fromEntries(['name', 'race', 'cls', 'gender', 'hairStyle', 'hair', 'eyes', 'skin', 'outfit', 'height', 'build', 'acc'].map(k => [k, HERO[k]])), prog: PROG, inv: INV, equip: EQUIP, t: G.t, room: [G.roomFloor, G.roomIdx], pos: PL.secret ? [-122, 22] : [PL.x, PL.z], hp: PL.hp });
SAVE.write = () => { if (!window.__playing) return false; try { localStorage.setItem(SAVE.key, JSON.stringify(SAVE.collect())); return true; } catch (e) { if (!SAVE.warned) { SAVE.warned = true; toast('Saving is blocked in this browser mode. Use the save code in the main menu.'); } return false; } };
SAVE.read = () => { try { const s = localStorage.getItem(SAVE.key); return s ? JSON.parse(s) : null; } catch (e) { return null; } };
SAVE.clear = () => { try { localStorage.removeItem(SAVE.key); } catch (e) {} };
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
