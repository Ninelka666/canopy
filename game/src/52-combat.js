// STAGE 2 / combat: real-time melee + ranged + special, block, dodge i-frames, enemy AI with telegraphs, weaknesses, boss phases
const EN = { list: [], proj: [], pops: [], rings: [] };
const ETYPE = {
  slime: { n: 'Slime', hp: 30, dmg: 5, spd: 2.8, aggro: 14, rng: 1.7, wind: .5, cd: 1.4, xp: 8, coins: 2, weak: 'fire', roam: 5 },
  wolf: { n: 'Wolf', hp: 48, dmg: 8, spd: 6.8, aggro: 22, rng: 2, wind: .4, cd: 1.2, xp: 14, coins: 4, weak: 'lightning', roam: 9 },
  goblin: { n: 'Goblin', hp: 62, dmg: 10, spd: 4.2, aggro: 18, rng: 2.1, wind: .55, cd: 1.5, xp: 18, coins: 6, weak: 'nature', roam: 4 },
  chief: { n: 'Goblin Chief', hp: 240, dmg: 17, spd: 3.8, aggro: 24, rng: 3, wind: .85, cd: 2.1, xp: 90, coins: 45, weak: 'nature', roam: 3, scale: 1.7 },
  skeleton: { n: 'Skeleton', hp: 58, dmg: 11, spd: 3.8, aggro: 18, rng: 2.2, wind: .7, cd: 1.7, xp: 20, coins: 6, weak: 'light', resist: 'dark', roam: 4 },
  boss: { n: 'Grove Guardian', hp: 700, dmg: 22, spd: 3.2, aggro: 40, rng: 4, wind: 1, cd: 2.6, xp: 300, coins: 150, weak: 'fire', resist: 'nature', roam: 0, scale: 2.8, boss: 1 },
};
const mk = (geo, c, o = .02) => R.mesh(geo, c, o);
const BUILD = {
  slime(e) { const g = new THREE.Group(), c = [0x6ad86a, 0x6ac8e8, 0xc86ae8][e.v % 3], b = mk(new THREE.SphereGeometry(.7, 16, 12), c); b.scale.y = .75; b.position.y = .5; b.material.transparent = true; b.material.opacity = .92; g.add(b); for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.SphereGeometry(.12, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff })), p = new THREE.Mesh(new THREE.SphereGeometry(.06, 6, 6), new THREE.MeshBasicMaterial({ color: 0x111122 })); w.position.set(s * .25, .62, .55); p.position.z = .09; w.add(p); g.add(w); } e.parts = { body: b }; return g; },
  wolf(e) { const g = new THREE.Group(), c = 0x7a8aa8, body = mk(new THREE.CapsuleGeometry(.34, .9, 4, 10), c); body.rotation.x = Math.PI / 2; body.position.y = .8; const head = mk(new THREE.SphereGeometry(.3, 10, 8), c); head.position.set(0, .95, .8); const sn = mk(new THREE.ConeGeometry(.14, .35, 6), 0xdde0ee); sn.rotation.x = Math.PI / 2; sn.position.set(0, .88, 1.1); g.add(body, head, sn);
    for (const s of [-1, 1]) { const ear = mk(new THREE.ConeGeometry(.09, .22, 5), c); ear.position.set(s * .17, 1.25, .75); g.add(ear); const eye = new THREE.Mesh(new THREE.SphereGeometry(.05, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffd040 })); eye.position.set(s * .13, 1.02, 1.04); g.add(eye); }
    const tail = mk(new THREE.ConeGeometry(.12, .7, 6), c); tail.position.set(0, .95, -.85); tail.rotation.x = -1.2; g.add(tail); const legs = [];
    for (const [x, z] of [[-.2, .5], [.2, .5], [-.2, -.5], [.2, -.5]]) { const l = new THREE.Group(); l.position.set(x, .6, z); const b = mk(new THREE.BoxGeometry(.14, .6, .14), c, .012); b.position.y = -.3; l.add(b); g.add(l); legs.push(l); } e.parts = { legs, tail }; return g; },
  goblin(e) { const a = { race: 'dark_elf', cls: 'none', gender: 'm', hairStyle: 0, hair: '#3f6a2f', eyes: '#ffe040', skin: '#7acb5a', outfit: e.type === 'chief' ? '#a02a2a' : '#7a5a30', height: e.type === 'chief' ? 1.05 : .82, build: e.type === 'chief' ? 1.3 : 1, acc: 0, parts: {} }; const g = HERO.build3d(a); e.parts = a.parts; const club = new THREE.Group(), s = mk(new THREE.CylinderGeometry(.06, .13, .8, 6), 0x7a5238), sp = mk(new THREE.SphereGeometry(.16, 6, 6), 0x5a3a20); s.position.y = .35; sp.position.y = .78; club.add(s, sp); club.position.set(0, -.58, .1); club.rotation.x = 1.3; a.parts.armR.add(club); if (e.type === 'chief') { const c = mk(new THREE.ConeGeometry(.3, .5, 6), 0xffd86a); c.position.set(0, 2.2, 0); g.add(c); } return g; },
  skeleton(e) { const a = { race: 'undead', cls: 'warrior', gender: 'm', hairStyle: 0, hair: '#d8d4c0', eyes: '#ff3030', skin: '#ece8d8', outfit: '#8a8878', height: 1, build: .8, acc: 0, parts: {} }; const g = HERO.build3d(a); e.parts = a.parts; return g; },
  boss(e) { const g = new THREE.Group(), bark = 0x6a4a2e, tr = mk(new THREE.CapsuleGeometry(.9, 2.4, 6, 12), bark, .03); tr.position.y = 2; g.add(tr); const gr = [0x2f9a46, 0x3fb256, 0x55c466, 0x238a3e]; const crown = new THREE.Group(); for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(.9 + (i % 3) * .3, 1), R.toon(gr[i % 4])); b.position.set(Math.cos(i * 2.1) * 1.1, 4.4 + (i % 3) * .5, Math.sin(i * 2.1) * 1.1); crown.add(b); } g.add(crown);
    for (const s of [-1, 1]) { const eye = new THREE.Mesh(new THREE.SphereGeometry(.16, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffe040 })); eye.position.set(s * .38, 3.3, .8); g.add(eye); }
    const mouth = new THREE.Mesh(new THREE.BoxGeometry(.5, .1, .1), new THREE.MeshBasicMaterial({ color: 0x331a10 })); mouth.position.set(0, 2.8, .88); g.add(mouth); const arms = {};
    for (const s of [-1, 1]) { const ar = new THREE.Group(); ar.position.set(s * 1.1, 3.1, 0); const l = mk(new THREE.CapsuleGeometry(.28, 2.2, 4, 8), bark); l.position.y = -1.2; const f = mk(new THREE.IcosahedronGeometry(.5, 1), 0x3fb256); f.position.y = -2.5; ar.add(l, f); g.add(ar); arms[s < 0 ? 'armL' : 'armR'] = ar; }
    for (let i = 0; i < 5; i++) { const r = mk(new THREE.ConeGeometry(.3, 1.4, 5), bark); r.position.set(Math.cos(i * 1.26) * 1.2, .2, Math.sin(i * 1.26) * 1.2); r.rotation.set(Math.sin(i * 1.26) * 1.2, 0, -Math.cos(i * 1.26) * 1.2); g.add(r); } e.parts = arms; return g; },
};
BUILD.chief = BUILD.goblin;
EN.spawnOne = (g, type, x, z, v = 0, lvl = 1) => {
  const d = ETYPE[type], e = { type, d, v, x, z, hx: x, hz: z, hp: d.hp * lvl, max: d.hp * lvl, state: 'idle', cd: 1, wt: 0, kx: 0, kz: 0, flash: 0, dead: false, rt: 0, face: 0, ph: 1, sum: 0, mats: [], wx: x, wz: z, wtm: 0, lvl };
  e.g = BUILD[type](e); e.g.scale.multiplyScalar(d.scale || 1); g.add(e.g);
  e.g.traverse(o => { if (o.isMesh && o.material.emissive && o.material.isMeshToonMaterial) e.mats.push(o.material); });
  const bw = 1.6, back = new THREE.Sprite(new THREE.SpriteMaterial({ color: 0x1a1030, depthTest: false })), fill = new THREE.Sprite(new THREE.SpriteMaterial({ color: 0xff4a6a, depthTest: false }));
  for (const s of [back, fill]) { s.center.set(0, .5); s.renderOrder = 21; g.add(s); } back.scale.set(bw + .1, .22, 1); fill.scale.set(bw, .14, 1); e.bar = { back, fill, w: bw, h: (d.boss ? 7.4 : type === 'chief' ? 3.9 : type === 'wolf' ? 1.9 : type === 'slime' ? 1.7 : 2.9) };
  back.visible = fill.visible = false; e.y = ROOM.height(x, z); EN.place(e); EN.list.push(e); return e;
};
EN.place = e => { e.g.position.set(e.x, ROOM.height(e.x, e.z), e.z); e.g.rotation.y = e.face; };
EN.spawn = (def, g) => {
  for (const p of EN.proj) R.scene.remove(p.m); for (const p of EN.pops) R.scene.remove(p.s); for (const r of EN.rings) R.scene.remove(r.m);
  EN.list = []; EN.proj = []; EN.pops = []; EN.rings = []; const r = G.rngFrom(def.seed ^ 0xabc), lvl = 1 + (def.floor - 1) * .18;
  const rr = (a, b) => a + r() * (b - a);
  if (def.village) {
    for (let i = 0; i < 9; i++) EN.spawnOne(g, 'slime', rr(-90, 90), rr(45, 140), i, lvl);
    for (let i = 0; i < 6; i++) EN.spawnOne(g, 'wolf', rr(-110, 110), rr(70, 170), i, lvl);
    const c = POI.camp; for (let i = 0; i < 8; i++) { const a = r() * 6.28, d = 4 + r() * 9; EN.spawnOne(g, 'goblin', c.x + Math.cos(a) * d, c.z + Math.sin(a) * d, i, lvl); } EN.spawnOne(g, 'chief', c.x, c.z - 3, 0, lvl);
    const u = POI.ruins; for (let i = 0; i < 6; i++) { const a = r() * 6.28, d = 5 + r() * 11; EN.spawnOne(g, 'skeleton', u.x + Math.cos(a) * d, u.z + Math.sin(a) * d, i, lvl); }
    EN.boss = EN.spawnOne(g, 'boss', POI.arena.x, POI.arena.z, 0, 1);
  } else {
    const types = BIOMES[def.biome].g1 > 0x888888 ? ['slime', 'wolf'] : ['skeleton', 'wolf', 'slime'], n = 6 + Math.floor(def.danger * 1.5);
    for (let i = 0; i < n; i++) { const x = rr(-ROOM.size * .8, ROOM.size * .8), z = rr(-ROOM.size * .8, ROOM.size * .8); if (Math.hypot(x, z) < 20) continue; EN.spawnOne(g, types[i % types.length], x, z, i, lvl); }
  }
};
EN.popup = (txt, col, x, y, z, big) => { txt = tr(txt); const c = document.createElement('canvas'); c.width = 192; c.height = 64; const q = c.getContext('2d'); q.font = 'bold ' + (big ? 40 : 34) + 'px system-ui'; q.textAlign = 'center'; q.lineWidth = 6; q.strokeStyle = '#1a1030'; q.strokeText(txt, 96, 44); q.fillStyle = col; q.fillText(txt, 96, 44); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, transparent: true })); s.scale.set(2.4, .8, 1); s.position.set(x, y, z); s.renderOrder = 22; R.scene.add(s); EN.pops.push({ s, t: 0 }); };
PL.maxhp = 100; PL.inv = 0; PL.atkCd = 0; PL.spCd = 0; PL.swing = 0; PL.combo = 0; PL.comboT = 0; PL.block = false; PL.noHit = 0;
EN.pdmg = () => { const st = HERO.stats(), main = MAIN[HERO.cls] || 'INT'; return (6 + st[main] * 1.3 + PROG.lvl * 1.6 + EQ.stats().dmg) * (INV.blade ? 1.25 : 1) * (G.t < (PROG.might || 0) ? 1.3 : 1); };
EN.hit = (e, dmg, kb, elem) => {
  if (e.dead) return; let m = 1, tag = ''; if (elem && e.d.weak === elem) { m = 1.5; tag = ' WEAK!'; } else if (elem && e.d.resist === elem) { m = .6; tag = ' resist'; }
  const crit = Math.random() < .08 + (INV.charm ? .1 : 0) + HERO.stats().LCK * .004 + EQ.stats().crit; if (crit) m *= 1.8; dmg = Math.round(dmg * m); e.hp -= dmg; e.flash = .12;
  const dx = e.x - PL.x, dz = e.z - PL.z, l = Math.hypot(dx, dz) || 1, k = e.d.boss ? kb * .1 : kb; e.kx = dx / l * k; e.kz = dz / l * k; if (e.state === 'idle') e.state = 'chase'; if (e.state === 'wind' && !e.d.boss && kb > 6) { e.state = 'chase'; e.cd = .6; }
  EN.popup(dmg + (crit ? '!' : '') + tag, tag.includes('WEAK') ? '#ffd86a' : crit ? '#ff8aff' : '#ffffff', e.x, e.y + e.bar.h, e.z, crit);
  e.bar.back.visible = e.bar.fill.visible = true; if (e.hp <= 0) EN.die(e);
};
EN.die = e => {
  e.dead = true; e.g.visible = false; e.rt = G.t + (e.d.boss ? 120 : e.type === 'chief' ? 70 : 45); const c = Math.round(e.d.coins * (1 + PROG.lvl * .1)); INV.coins += c; addXp(Math.round(e.d.xp * (e.lvl || 1)));
  EN.popup('+' + c + 'c', '#ffd86a', e.x, e.y + 1.5, e.z); if (e.d.boss && !INV.heart) { INV.heart = 1; toast('Guardian Heart acquired! Max HP +20'); } QUEST.onKill(e.type);
  const DR = { slime: [['slimegel', .9], ['clay', .2]], wolf: [['wolfpelt', .75], ['wolffang', .45]], goblin: [['gobtooth', .8], ['flint', .3], ['copper', .2]], chief: [['gobtooth', 1], ['gold', .5], ['dragonpepper', .4]], skeleton: [['boneshard', .9], ['coal', .3], ['ghostcap', .12]], boss: [['guardianbark', 1], ['spiritwood', 1], ['moonstone', .6]] }[e.type] || []; let dy = 2.2; for (const [id, ch] of DR) if (Math.random() < ch) { pickMsg(id, 1, 1); EN.popup('+' + ITEMS[id].n, RAR[ITEMS[id].rar].col, e.x, e.y + dy, e.z); dy += .7; }
};
EN.ring = (x, z, r, col, t) => { const m = new THREE.Mesh(new THREE.RingGeometry(.9, 1, 40), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .8, side: THREE.DoubleSide, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, ROOM.height(x, z) + .15, z); R.scene.add(m); EN.rings.push({ m, r, t: 0, dur: t, col }); };
EN.hurt = (n, e) => {
  if (PL.roll > 0 || PL.inv > 0 || PL.hp <= 0) return; n *= 1 - Math.min(.6, EQ.stats().def); if (PL.block) { n *= .25; PL.stamina = Math.max(0, PL.stamina - 12); }
  n = Math.max(1, Math.round(n)); PL.hp -= n; PL.inv = .45; PL.noHit = 6; EN.popup('-' + n, '#ff6a6a', PL.x, PL.y + 2.3, PL.z);
  if (e) { const dx = PL.x - e.x, dz = PL.z - e.z, l = Math.hypot(dx, dz) || 1; PL.kx = dx / l * 6; PL.kz = dz / l * 6; }
  if (PL.hp <= 0) { PL.hp = PL.maxhp; const lost = Math.floor(INV.coins * .15); INV.coins -= lost; PL.x = 0; PL.z = 6; PL.secret = 0; toast('You were defeated. Lost ' + lost + ' coins. Respawned at the village.'); for (const q of EN.list) if (q.state !== 'idle') { q.state = 'idle'; } }
};
EN.flashMats = (e, t) => { for (const m of e.mats) m.emissive.setRGB(t > 0 ? .9 : e.state === 'wind' ? .5 + Math.sin(G.t * 40) * .3 : 0, t > 0 ? .9 : 0, t > 0 ? .9 : 0); };
EN.near = (maxD, cone) => { let best = null, bd = maxD; for (const e of EN.list) { if (e.dead) continue; const d = Math.hypot(e.x - PL.x, e.z - PL.z); if (d >= bd) continue; if (cone) { const a = Math.atan2(e.x - PL.x, e.z - PL.z), df = Math.abs(((a - PL.face + 9.42) % 6.283) - 3.14159); if (df > cone) continue; } best = e; bd = d; } return best; };
EN.attack = () => {
  const cls = HERO.cls, d = EN.pdmg(), el = ELEM[cls]; PL.comboT = 1.1; PL.combo = (PL.combo % 3) + 1; const cm = [0, 1, 1.2, 1.9][PL.combo];
  PL.atkCd = RANGED[cls] ? .5 : .32 + (PL.combo === 3 ? .15 : 0); PL.swing = .26;
  if (RANGED[cls]) { const t = EN.near(32, 1.0), a = t ? Math.atan2(t.x - PL.x, t.z - PL.z) : PL.face; PL.face = a; const m = new THREE.Mesh(new THREE.SphereGeometry(cls === 'archer' ? .12 : .25, 8, 8), new THREE.MeshBasicMaterial({ color: { mage: 0xff7a3a, archer: 0xe8f4ff, necromancer: 0x9aff6a, summoner: 0xffa8e8, alchemist: 0x7aff8a, engineer: 0xffe040, druid: 0xb8ff6a }[cls] })); m.position.set(PL.x, PL.y + 1.4, PL.z); R.scene.add(m); EN.proj.push({ m, vx: Math.sin(a) * 28, vz: Math.cos(a) * 28, t: 0, dmg: d * 1.1 * cm, el }); }
  else { const lock = EN.near(4.5); if (lock) PL.face = Math.atan2(lock.x - PL.x, lock.z - PL.z); for (const e of EN.list) { if (e.dead) continue; const dx = e.x - PL.x, dz = e.z - PL.z, dist = Math.hypot(dx, dz) - (e.d.scale || 1) * .5; if (dist > 3.2) continue; const a = Math.atan2(dx, dz), df = Math.abs(((a - PL.face + 9.42) % 6.283) - 3.14159); if (df < 1.25) EN.hit(e, d * cm, PL.combo === 3 ? 9 : 4, el === 'none' ? null : el); } PL.lunge = PL.combo === 3 ? .12 : .06; }
};
EN.special = () => {
  if (PL.spCd > 0 || PL.stamina < 25) return; PL.stamina -= 25; PL.spCd = 6; const d = EN.pdmg() * 2.3, el = ELEM[HERO.cls]; EN.ring(PL.x, PL.z, 7, { fire: 0xff7a3a, light: 0xfff0a0, dark: 0xb06aff, nature: 0xb8ff6a, lightning: 0xffe040 }[el] || 0x8ad8ff, .4); PL.swing = .4;
  for (const e of EN.list) if (!e.dead && Math.hypot(e.x - PL.x, e.z - PL.z) < 7.5) EN.hit(e, d, 11, el === 'none' ? null : el);
};
EN.updateEnemy = (e, dt) => {
  if (e.dead) { if (G.t > e.rt) { e.dead = false; e.hp = e.max; e.g.visible = true; e.x = e.hx; e.z = e.hz; e.state = 'idle'; e.bar.back.visible = e.bar.fill.visible = false; } return; }
  const d = e.d, dx = PL.x - e.x, dz = PL.z - e.z, dist = Math.hypot(dx, dz), safe = ROOM.village && Math.abs(PL.x) < 36 && PL.z > -80 && PL.z < 26 && !PL.secret;
  e.cd -= dt; e.flash -= dt; let mvx = 0, mvz = 0, sp = d.spd * (d.boss && e.hp < e.max * .5 ? 1.3 : 1);
  if (e.state === 'idle') { if (!safe && dist < d.aggro && PL.hp > 0 && PL.x < 400) e.state = 'chase'; else { e.wtm -= dt; if (e.wtm <= 0) { e.wtm = 2 + Math.random() * 3; const a = Math.random() * 6.28, r = d.roam * Math.random(); e.wx = e.hx + Math.cos(a) * r; e.wz = e.hz + Math.sin(a) * r; } const wx = e.wx - e.x, wz = e.wz - e.z, l = Math.hypot(wx, wz); if (l > .5) { mvx = wx / l * sp * .35; mvz = wz / l * sp * .35; e.face = Math.atan2(wx, wz); } } }
  else if (e.state === 'chase') {
    const home = Math.hypot(e.x - e.hx, e.z - e.hz); if (safe || PL.hp <= 0 || dist > d.aggro * 2.2 || home > (d.boss ? 60 : 55)) { e.state = 'idle'; e.wx = e.hx; e.wz = e.hz; e.wtm = 5; e.hp = Math.min(e.max, e.hp + e.max * .3); }
    else { e.face = Math.atan2(dx, dz); const want = d.boss ? 3.2 : d.rng * .8; if (dist > want) { mvx = dx / dist * sp; mvz = dz / dist * sp; } if (e.cd <= 0) { if (dist < d.rng + (d.boss ? 3 : 0)) { e.state = 'wind'; e.wt = d.wind; e.atk = 'melee'; if (d.boss) { e.atk = Math.random() < .6 ? 'slam' : 'swing'; if (e.atk === 'slam') EN.ring(e.x, e.z, 7, 0xff4040, d.wind); } } else if (d.boss && dist > 11) { e.state = 'wind'; e.wt = .9; e.atk = 'charge'; e.cdir = Math.atan2(dx, dz); EN.ring(e.x, e.z, 3, 0xff8a40, .9); } }
      if (d.boss && e.hp < e.max * .5 && G.t > e.sum) { e.sum = G.t + 14; for (let i = 0; i < 2; i++) { const s = EN.spawnOne(e.g.parent, 'slime', e.x + (i ? 5 : -5), e.z + 3, i, 1); s.state = 'chase'; s.minion = 1; s.rt = G.t + 1e9; } EN.popup('Summon!', '#b8ff6a', e.x, e.y + 8, e.z, 1); } }
  } else if (e.state === 'wind') {
    e.wt -= dt; if (e.atk !== 'charge') e.face = Math.atan2(dx, dz);
    if (e.wt <= 0) { if (e.atk === 'slam') { if (dist < 7.3) EN.hurt(d.dmg * 1.3, e); EN.ring(e.x, e.z, 7.5, 0xffffff, .25); } else if (e.atk === 'charge') { e.state = 'charge'; e.ct = .65; return; } else if (dist < d.rng * 1.35 + (e.atk === 'swing' ? 2 : 0)) EN.hurt(d.dmg, e); e.cd = d.cd; e.state = 'chase'; }
  } else if (e.state === 'charge') { e.ct -= dt; mvx = Math.sin(e.cdir) * 20; mvz = Math.cos(e.cdir) * 20; e.face = e.cdir; if (dist < 3.2) { EN.hurt(d.dmg * 1.1, e); e.ct = 0; } if (e.ct <= 0) { e.state = 'chase'; e.cd = d.cd; } }
  e.x += (mvx + e.kx) * dt; e.z += (mvz + e.kz) * dt; e.kx *= Math.pow(.02, dt); e.kz *= Math.pow(.02, dt); if (ROOM.village && !PL.secret) for (const c of ROOM.colliders) { const cx = e.x - c.x, cz = e.z - c.z, l = Math.hypot(cx, cz); if (l < c.r + .6) { e.x = c.x + cx / (l || 1) * (c.r + .6); e.z = c.z + cz / (l || 1) * (c.r + .6); } }
  const lim = ROOM.size - 3; e.x = Math.max(-lim, Math.min(lim, e.x)); e.z = Math.max(-lim, Math.min(lim, e.z)); const ny = ROOM.height(e.x, e.z); e.y = ny; EN.place(e);
  const t = G.t, P = e.parts, mv = Math.hypot(mvx, mvz) > .3;
  if (e.type === 'slime') { P.body.scale.set(1 + Math.sin(t * 7 + e.v) * .08, .75 - Math.sin(t * 7 + e.v) * .1, 1 + Math.sin(t * 7 + e.v) * .08); e.g.position.y += mv ? Math.abs(Math.sin(t * 6 + e.v)) * .4 : 0; if (e.state === 'wind') e.g.scale.setScalar(1 + (1 - e.wt / d.wind) * .25); else e.g.scale.setScalar(1); }
  else if (e.type === 'wolf') { P.legs.forEach((l, i) => l.rotation.x = mv ? Math.sin(t * 14 + i * 1.6) * .9 : 0); P.tail.rotation.z = Math.sin(t * 5) * .4; if (e.state === 'wind') e.g.position.y += .3; }
  else if (e.type === 'boss') { const w = e.state === 'wind' ? (1 - e.wt / d.wind) : 0; P.armL.rotation.x = e.atk === 'swing' || e.atk === 'melee' ? -w * 2.2 : -w * 3; P.armR.rotation.x = P.armL.rotation.x; if (!w) P.armL.rotation.x = P.armR.rotation.x = Math.sin(t * 1.5) * .15; }
  else if (P && P.legL) { const sw = mv ? Math.sin(t * 9 + e.v) * .8 : 0; P.legL.rotation.x = sw; P.legR.rotation.x = -sw; P.armL.rotation.x = -sw * .6; P.armR.rotation.x = e.state === 'wind' ? -2 + (1 - e.wt / d.wind) * 2.6 : sw * .6; }
  EN.flashMats(e, e.flash);
  const b = e.bar; b.back.position.set(e.x - b.w / 2 - .05, ny + b.h, e.z); b.fill.position.set(e.x - b.w / 2, ny + b.h, e.z); b.fill.scale.x = Math.max(.001, b.w * e.hp / e.max);
};
G.use('combat', {
  update(dt) {
    PL.maxhp = Math.round(70 + HERO.stats().VIT * 4 + PROG.lvl * 6 + (INV.heart ? 20 : 0) + EQ.stats().hp); if (PL.hp > PL.maxhp) PL.hp = PL.maxhp;
    if (G.state !== 'creator' && G.state !== 'menu') for (const e of EN.list) EN.updateEnemy(e, dt);
    if (G.state !== 'play') return; const k = G.keys;
    PL.atkCd -= dt; PL.spCd -= dt; PL.inv -= dt; PL.noHit -= dt; PL.comboT -= dt; if (PL.comboT <= 0) PL.combo = 0; PL.swing -= dt;
    PL.block = !!k.KeyB && PL.stamina > 1 && PL.roll <= 0; if (PL.block) PL.stamina = Math.max(0, PL.stamina - 10 * dt);
    if (PL.noHit <= 0 && PL.hp < PL.maxhp) PL.hp = Math.min(PL.maxhp, PL.hp + dt * 1.5);
    if (PL.kx) { const nx = PL.x + PL.kx * dt, nz = PL.z + PL.kz * dt; if (!ROOM.colliders.some(c => Math.hypot(nx - c.x, nz - c.z) < c.r + .4) && (ROOM.height(nx, nz) - PL.y) < .6) { PL.x = nx; PL.z = nz; } PL.kx *= Math.pow(.02, dt); PL.kz *= Math.pow(.02, dt); if (Math.abs(PL.kx) < .1) PL.kx = PL.kz = 0; }
    if (PL.lunge) { const nx = PL.x + Math.sin(PL.face) * 6 * PL.lunge, nz = PL.z + Math.cos(PL.face) * 6 * PL.lunge; if (!ROOM.colliders.some(c => Math.hypot(nx - c.x, nz - c.z) < c.r + .4)) { PL.x = nx; PL.z = nz; } PL.lunge = 0; }
    if ((k.KeyJ || k.Mouse0) && PL.atkCd <= 0 && PL.roll <= 0) EN.attack();
    if (G.keyPressed('KeyK') | G.keyPressed('KeyR') | G.keyPressed('Mouse1')) EN.special();
    const P = HERO.parts; if (P.armR) { if (PL.swing > 0) P.armR.rotation.x = RANGED[HERO.cls] ? -1.5 : -2.4 + (1 - PL.swing / .26) * 2.8; if (PL.block) { P.armL.rotation.x = -1.4; P.armR.rotation.x = -1.4; } }
    for (const p of EN.proj) { p.t += dt; p.m.position.x += p.vx * dt; p.m.position.z += p.vz * dt; for (const e of EN.list) if (!e.dead && Math.hypot(e.x - p.m.position.x, e.z - p.m.position.z) < 1.1 * (e.d.scale || 1) && !p.dead) { p.dead = 1; EN.hit(e, p.dmg, 3, p.el); } if (p.t > 1.2) p.dead = 1; if (p.dead) R.scene.remove(p.m); }
    EN.proj = EN.proj.filter(p => !p.dead);
    for (const r of EN.rings) { r.t += dt; const f = Math.min(1, r.t / r.dur); r.m.scale.setScalar(r.r * (r.dur < .3 || r.col === 0xffffff ? f : 1) + .01); r.m.material.opacity = .85 * (1 - (r.dur < .5 && r.col !== 0xff4040 && r.col !== 0xff8a40 ? f : f * .3)); if (r.t >= r.dur + (r.col === 0xff4040 || r.col === 0xff8a40 ? 0 : .1)) { r.dead = 1; R.scene.remove(r.m); } } EN.rings = EN.rings.filter(r => !r.dead);
  }
});
G.use('popups', { update(dt) { for (const p of EN.pops) { p.t += dt; p.s.position.y += dt * 1.6; p.s.material.opacity = Math.max(0, 1 - p.t / .9); if (p.t > .9) { p.dead = 1; R.scene.remove(p.s); p.s.material.map.dispose(); } } EN.pops = EN.pops.filter(p => !p.dead); } });
