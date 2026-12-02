// STAGE 2 / village: terraced elven village (A-frame houses, stairs, big leafy trees, banners, market), gatherables, NPCs
const VIL = { npcs: [], gath: [], act: [], anim: [], beacons: {} };
const POI = { camp: { x: 110, z: 10, r: 17 }, ruins: { x: -115, z: 15, r: 19 }, tower: { x: 70, z: -100, r: 10 }, tree: { x: -60, z: -110, r: 12 }, cave: { x: 150, z: -120, r: 12 }, arena: { x: 0, z: -175, r: 21 }, pond: { x: 40, z: 75, r: 15 } };
VIL.layout = def => { ROOM.pois = def.village ? Object.values(POI) : []; };
const T = (c, o) => R.toon(c, o), M = (geo, c, o = 0) => R.mesh(geo, c, o);
function box(w, h, d, c, o = .02) { return M(new THREE.BoxGeometry(w, h, d), c, o); }
VIL.house = (x, z, s, yaw, tall) => {
  const g = new THREE.Group(), y = ROOM.height(x, z); g.position.set(x, y - .3, z); g.rotation.y = yaw; g.scale.setScalar(s);
  const body = R.mesh(new THREE.BoxGeometry(4, 3.2, 4), 0xd8a068, .02, { map: TEX.wood() }); body.position.y = 1.6; g.add(body);
  for (const [px, pz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) { const p = box(.3, 3.4, .3, 0x6a3a1e, .015); p.position.set(px, 1.7, pz); g.add(p); }
  const band = box(4.1, .22, 4.1, 0x6a3a1e, .015); band.position.y = 2.2; g.add(band);
  const rh = tall ? 7 : 4.8, roof = R.mesh(new THREE.ConeGeometry(3.7, rh, 4), 0x2fb0a0, .035, { map: TEX.roof() }); roof.rotation.y = Math.PI / 4; roof.position.y = 3.2 + rh / 2; g.add(roof);
  const rim = M(new THREE.ConeGeometry(4.3, .9, 4), 0xe8803a, .03); rim.rotation.y = Math.PI / 4; rim.position.y = 3.35; g.add(rim);
  const fin = M(new THREE.ConeGeometry(.12, 1, 6), 0xffd86a, .02); fin.position.y = 3.2 + rh + .4; g.add(fin);
  for (const sx of [-1, 1]) { const bm = box(.14, 3.2, .14, 0x5a2e14, .01); bm.position.set(sx * 1.2, 1.6, 2.06); bm.rotation.z = sx * .45; bm.scale.y = .9; g.add(bm); const sh = box(.38, 1.0, .08, 0x2fb0a0, .01); sh.position.set(sx * 2.05, 1.9, 2.02); g.add(sh); const fb = box(1.0, .3, .35, 0x7a4a24, .01); fb.position.set(sx * 1.4, 1.2, 2.2); g.add(fb); for (let f = 0; f < 4; f++) { const fl = M(new THREE.SphereGeometry(.12, 6, 6), [0xff9ad8, 0xffd86a, 0xb070ff, 0xff7a5a][f], 0); fl.position.set(sx * 1.4 - .35 + f * .23, 1.5, 2.2); g.add(fl); } }
  const ch = R.mesh(new THREE.BoxGeometry(.7, 2, .7), 0xb0aca0, .02, { map: TEX.stone() }); ch.position.set(1.1, 3.2 + rh * .35, -.6); g.add(ch); 
  const door = box(1.2, 2, .2, 0x3a2010, .02); door.position.set(0, 1, 2.05); g.add(door);
  const arch = M(new THREE.CylinderGeometry(.6, .6, .2, 12, 1, false, 0, Math.PI), 0x3a2010, .02); arch.rotation.set(Math.PI / 2, 0, Math.PI / 2); arch.position.set(0, 2, 2.05); g.add(arch);
  for (const sx of [-1, 1]) { const w = box(.9, .9, .1, 0xffd070, .015); w.material = new THREE.MeshBasicMaterial({ color: 0xffcc66 }); w.position.set(sx * 1.4, 1.9, 2.03); g.add(w); }
  const lan = M(new THREE.SphereGeometry(.18, 8, 8), 0xffc060, 0); lan.material = new THREE.MeshBasicMaterial({ color: 0xffd080 }); lan.position.set(1.1, 2.2, 2.3); g.add(lan);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  ROOM.colliders.push({ x, z, r: 3.1 * s }); return g;
};
VIL.tree = (x, z, s, rnd) => {
  const g = new THREE.Group(), y = ROOM.height(x, z); g.position.set(x, y - .2, z); g.scale.setScalar(s);
  const trunk = R.mesh(new THREE.CylinderGeometry(.55, 1.0, 7, 8), 0x9a6a44, .03, { map: TEX.wood() }); trunk.position.y = 3.5; trunk.rotation.z = (rnd() - .5) * .15; g.add(trunk);
  for (let i = 0; i < 3; i++) { const b = M(new THREE.CylinderGeometry(.18, .3, 3, 6), 0x7a5238, 0); b.position.set((i - 1) * 1.2, 6, 0); b.rotation.z = (i - 1) * -.7; g.add(b); }
  const gr = [0x2f9a46, 0x3fb256, 0x238a3e, 0x55c466];
  const pals = [[0x2f8a42, 0x7ad04a], [0x3a9a4a, 0x9ae060], [0x238a46, 0x62c455], [0x4aa650, 0xb4ee70]]; for (let i = 0; i < 11; i++) { const r = 2 + rnd() * 1.6; FOL.crown(x + (rnd() - .5) * 7 * s, y + (7 + rnd() * 3.5) * s, z + (rnd() - .5) * 7 * s, r * s, rnd, pals[Math.floor(rnd() * 4)], Math.round(r * r * 5.5)); }
  ROOM.colliders.push({ x, z, r: .9 * s }); const st = { t: 0 }; VIL.act.push({ x, z, r: 2.6 * s, label: () => G.t > st.t ? 'Chop tree for wood' : null, fn: () => { st.t = G.t + 60; const w = ['oaklog', 'birch', 'willow', 'elderbark', 'resin', 'spiritwood'], wt = [30, 20, 20, 14, 12, 4]; let q = G.hash(x | 0, z | 0, G.frame) % 100, i = 0; while (i < 5 && (q -= wt[i]) >= 0) i++; INV[w[i]] = (INV[w[i]] || 0) + 1 + (G.frame % 2); pickMsg(w[i], 1 + (G.frame % 2)); } }); return g;
};
VIL.banner = (x, z, c) => { const g = new THREE.Group(), y = ROOM.height(x, z); g.position.set(x, y, z); const pole = M(new THREE.CylinderGeometry(.06, .08, 3.6, 6), 0x6a3a1e, .01); pole.position.y = 1.8; const f = new THREE.Mesh(new THREE.PlaneGeometry(.9, 1.7), new THREE.MeshToonMaterial({ color: c, side: THREE.DoubleSide, gradientMap: R.toonGrad })); f.position.set(.5, 2.6, 0); const top = M(new THREE.SphereGeometry(.12, 8, 8), 0xffd86a, 0); top.position.y = 3.7; g.add(pole, f, top); return g; };
VIL.stall = (x, z) => {
  const g = new THREE.Group(), y = ROOM.height(x, z); g.position.set(x, y, z);
  const counter = box(4, 1.1, 1.3, 0xa86a36); counter.position.set(0, .55, .6); g.add(counter);
  for (const sx of [-1, 1]) { const p = box(.2, 3, .2, 0x6a3a1e, .01); p.position.set(sx * 2, 1.5, -.6); g.add(p); const p2 = box(.2, 2.4, .2, 0x6a3a1e, .01); p2.position.set(sx * 2, 1.2, 1.4); g.add(p2); }
  for (let i = 0; i < 8; i++) { const st = box(.52, .1, 2.6, i % 2 ? 0x9ad8f0 : 0xff9ab0, .01); st.position.set(-1.8 + i * .52, 2.75 - .02 * i * 0, .4); st.rotation.x = .28; g.add(st); }
  for (let i = 0; i < 5; i++) { const it = M(new THREE.SphereGeometry(.16, 8, 8), [0xff6a6a, 0xffd86a, 0x8ae06a, 0xb070ff, 0x5ad0ff][i], 0); it.position.set(-1.4 + i * .7, 1.28, .6); g.add(it); }
  const crate = box(.9, .9, .9, 0x8a5a2a); crate.position.set(2.7, .45, .8); const crate2 = box(.8, .8, .8, 0x9a6a30); crate2.position.set(-2.8, .4, .9); g.add(crate, crate2);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); ROOM.colliders.push({ x, z: z + .6, r: 2.2 }); return g;
};
VIL.stairs = g => { for (const e of ROOM.edges) for (let i = 0; i < 10; i++) { const z = -(e - 4 + i * .8 + .4), s = R.mesh(new THREE.BoxGeometry(5, .3, .85), 0xa4a8b4, .015, { map: TEX.stone() }); s.position.set(0, ROOM.height(0, z) - .02, z); s.receiveShadow = true; g.add(s); } };
VIL.gather = (id, x, z) => {
  const g = new THREE.Group(), y = ROOM.height(x, z), it = ITEMS[id], k = it.c, glowy = it.rar !== 'c'; g.position.set(x, y, z);
  const em = (m, f = .4) => { m.material.emissive = new THREE.Color(k).multiplyScalar(f); return m; };
  if (it.cat === 'plant') { for (let i = 0; i < 4; i++) { const l = M(new THREE.ConeGeometry(.09, .7, 5), 0x3fb256, 0); l.position.set((i - 1.5) * .12, .35, 0); l.rotation.z = (i - 1.5) * .25; g.add(l); } const fl = em(M(new THREE.SphereGeometry(.2, 8, 8), k, .02), glowy ? .6 : .25); fl.position.y = .85; g.add(fl); }
  else if (it.cat === 'mushroom') { const st = M(new THREE.CylinderGeometry(.12, .16, .5, 8), 0xf4e8d0, .02); st.position.y = .25; const cap = em(M(new THREE.SphereGeometry(.42, 12, 8, 0, 6.3, 0, 1.6), k, .02), glowy ? .5 : .15); cap.position.y = .5; g.add(st, cap); }
  else if (it.cat === 'food') { const b = M(new THREE.SphereGeometry(.6, 10, 8), 0x2f8a46, .02); b.scale.y = .75; b.position.y = .45; g.add(b); for (let i = 0; i < 6; i++) { const f = M(new THREE.SphereGeometry(.11, 8, 6), k, 0); f.position.set(Math.cos(i * 1.1) * .45, .5 + (i % 2) * .2, Math.sin(i * 1.1) * .45); g.add(f); } }
  else if (it.cat === 'ore') { const r = M(new THREE.DodecahedronGeometry(.6), id === 'coal' ? 0x2a2a30 : 0x7a7a88, .02); r.scale.y = .8; r.position.y = .4; g.add(r); for (let i = 0; i < 3; i++) { const c = em(M(new THREE.OctahedronGeometry(.2), k, .01), id === 'coal' ? 0 : .5); c.scale.y = 1.8; c.position.set(Math.cos(i * 2.1) * .35, .75, Math.sin(i * 2.1) * .35); c.rotation.z = (i - 1) * .4; g.add(c); } }
  else if (it.cat === 'wood') { const l = M(new THREE.CylinderGeometry(.17, .2, 1.3, 8), k, .02); l.rotation.z = Math.PI / 2; l.position.y = .2; const e = M(new THREE.CircleGeometry(.16, 8), 0xe8c898, 0); e.rotation.y = Math.PI / 2; e.position.set(.66, .2, 0); g.add(l, e); if (glowy) em(l, .35); }
  else { const m = em(M(new THREE.SphereGeometry(.35, 8, 6), k, .02), glowy ? .4 : 0); m.scale.y = id === 'spidersilk' ? .15 : .55; m.position.y = .2; g.add(m); if (id === 'feather') { const f = M(new THREE.ConeGeometry(.08, .7, 4), 0xffffff, .01); f.position.y = .5; f.rotation.z = .5; g.add(f); } }
  if (it.rar === 'r' || it.rar === 'e') { const s = new THREE.Mesh(new THREE.SphereGeometry(.07, 6, 6), new THREE.MeshBasicMaterial({ color: it.rar === 'e' ? 0xd08aff : 0x9ad8ff })); g.add(s); VIL.anim.push(t => s.position.set(Math.cos(t * 2 + x) * .5, .9 + Math.sin(t * 3 + x) * .3, Math.sin(t * 2 + x) * .5)); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return { id, kind: id, x, z, mesh: g, alive: true, t: 0 };
};
VIL.tag = (text, col = '#ffffff') => { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d'); x.font = 'bold 30px system-ui'; x.textAlign = 'center'; x.lineWidth = 6; x.strokeStyle = '#1a1030'; x.strokeText(text, 128, 42); x.fillStyle = col; x.fillText(text, 128, 42); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, transparent: true })); s.scale.set(3.2, .8, 1); s.renderOrder = 20; return s; };
VIL.npc = (g, name, role, x, z, app) => {
  const a = Object.assign({ gender: 'f', hairStyle: 2, height: 1, build: 1, acc: 0, parts: {} }, app), m = HERO.build3d(a), y = ROOM.height(x, z); m.position.set(x, y, z); g.add(m);
  name = tr(name); const tag = VIL.tag(name, '#ffffff'); tag.position.set(x, y + 2.9 * a.height, z); g.add(tag);
  const mark = VIL.tag('!', '#ffd86a'); mark.scale.set(1.2, 1.2, 1); g.add(mark);
  ROOM.colliders.push({ x, z, r: .7 }); return { name, role, x, z, y, a, mesh: m, tag, mark };
};
VIL.edgeWall = (def, g) => {
  const S = ROOM.size, r = G.rngFrom(def.seed ^ 0xed9e), pal = [[0x2a7a3e, 0x62b84a], [0x226a3a, 0x4ea046], [0x2f8a42, 0x7ad04a]];
  for (let i = 0; i < 150; i++) { const t = i / 150 * 4, side = Math.floor(t), u = (t - side) * 2 * S - S, off = S - 1 + r() * 6; const x = side === 0 ? u : side === 1 ? off : side === 2 ? -u : -off, z = side === 0 ? -off : side === 1 ? u : side === 2 ? off : -u; const rad = 5 + r() * 3; FOL.crown(x, ROOM.height(x, z) + rad * .8, z, rad, r, pal[i % 3], 36); }
};
VIL.build = (def, g, rnd) => {
  VIL.edgeWall(def, g);
  VIL.npcs = []; VIL.gath = []; VIL.act = []; VIL.anim = []; VIL.beacons = {}; const r = G.rngFrom(def.seed ^ 0x5bd1);
  if (def.village) {
    VIL.stairs(g);
    for (const [x, z, s, yaw, t] of [[-17, -2, 1.1, .35, 0], [18, -4, 1, -.4, 0], [-16, -19, 1.05, .2, 1], [17, -18, 1.1, -.3, 0], [-14, -35, 1.15, .3, 0], [15, -34, 1, -.25, 1], [-20, -52, 1.2, .4, 1], [0, -56, 1.5, 0, 1], [20, -51, 1.1, -.4, 0]]) g.add(VIL.house(x, z, s, yaw, t));
    g.add(VIL.stall(9, -17));
    for (const [x, z, c] of [[-5, 3, 0x8a4ad8], [5, 3, 0xff8a3a], [-5, -14, 0x1f9a8e], [5, -14, 0x8a4ad8], [-5, -30, 0xff8a3a], [5, -30, 0x1f9a8e], [-4, -46, 0x8a4ad8], [4, -46, 0xff8a3a]]) g.add(VIL.banner(x, z, c));
    for (let i = 0; i < 26; i++) { const side = i % 2 ? 1 : -1, x = side * (26 + r() * 22), z = 14 - r() * 80; g.add(VIL.tree(x, z, 1.1 + r() * .8, r)); }
    for (const [x, z] of [[-30, -60], [30, -62], [-10, -70], [12, -72], [0, -80]]) g.add(VIL.tree(x, z, 1.8 + r() * .5, r));
    // flowers + bushes
    const N = 260, fl = new THREE.InstancedMesh(new THREE.ConeGeometry(.12, .5, 5), T(0xffffff), N), cols = [0xff9ad8, 0xffd86a, 0xb070ff, 0xffffff, 0xff7a5a], m = new THREE.Matrix4(); let k = 0;
    for (let i = 0; i < N; i++) { const x = (r() - .5) * 80, z = 18 - r() * 90; if (Math.abs(x) < 4.5 || ROOM.colliders.some(c => Math.hypot(x - c.x, z - c.z) < c.r + .5)) continue; if (Math.abs(ROOM.height(x, z + 1) - ROOM.height(x, z)) > .5) continue; m.makeTranslation(x, ROOM.height(x, z) + .25, z); fl.setMatrixAt(k, m); fl.setColorAt(k, new THREE.Color(cols[i % 5])); k++; }
    fl.count = k; g.add(fl);
    for (let i = 0; i < 110; i++) { const x = (r() - .5) * 90, z = 16 - r() * 90; if (Math.abs(x) < 5 || ROOM.colliders.some(c => Math.hypot(x - c.x, z - c.z) < c.r + 1.2)) continue; const s = .8 + r() * 1.0; FOL.crown(x, ROOM.height(x, z) + s * .7, z, s * 1.3, r, [[0x2a7a42, 0x6ac050], [0x3a8a46, 0x8ad45a]][i % 2], 16); }
    VIL.pois(g, r);
    VIL.npcs.push(VIL.npc(g, 'Captain Rowan', 'guard', 8, 12, { race: 'human', cls: 'warrior', gender: 'm', hairStyle: 4, hair: '#3a3a4a', eyes: '#ff9a3a', skin: '#f0c8a8', outfit: '#4a6ac8', build: 1.15 }));
    for (const [nm, role, x, z, app] of [['Baker Mina', 'baker', -12, 9, { race: 'human', gender: 'f', hair: '#c88a4a', eyes: '#6a4a2a', skin: '#ffe0c8', outfit: '#f0a0c0', hairStyle: 2 }], ['Smith Gorn', 'smith', 16, 3, { race: 'dwarf', gender: 'm', hair: '#8a4a2a', eyes: '#4a3a2a', skin: '#e8b890', outfit: '#6a6a7a', hairStyle: 0, height: .9, build: 1.3, cls: 'engineer' }], ['Fisher Olav', 'fisher', 50, 68, { race: 'human', gender: 'm', hair: '#8a8a98', eyes: '#4a6a8a', skin: '#e8c0a0', outfit: '#3a7aa0', hairStyle: 0, build: 1.1 }], ['Herbalist Faye', 'herbalist', -17, -14, { race: 'beastkin', gender: 'f', hair: '#7aa84a', eyes: '#ffd040', skin: '#f4d8b8', outfit: '#4a9a5a', hairStyle: 5, cls: 'druid' }], ['Hunter Brann', 'hunter', -8, 22, { race: 'human', gender: 'm', hair: '#5a3a2a', eyes: '#4a6a3a', skin: '#e8b890', outfit: '#6a7a3a', hairStyle: 4, cls: 'archer' }], ['Scholar Edric', 'scholar', -92, 28, { race: 'elf', gender: 'm', hair: '#d8d8e8', eyes: '#7a9aff', skin: '#f6dcc8', outfit: '#5a4a9a', hairStyle: 2, cls: 'mage' }], ['Carpenter Wren', 'carpenter', 21, -13, { race: 'human', gender: 'f', hair: '#3a2a1a', eyes: '#8a5a2a', skin: '#e8b890', outfit: '#b87a3a', hairStyle: 2, build: 1.1 }], ['Pip', 'pip', 3, -5, { race: 'human', gender: 'f', hair: '#ffb84a', eyes: '#5ad0ff', skin: '#ffe0c8', outfit: '#e86a6a', hairStyle: 1, height: .7, build: .9 }]]) VIL.npcs.push(VIL.npc(g, nm, role, x, z, app));
    VIL.npcs.push(VIL.npc(g, 'Elder Lyra', 'elder', -7, -3, { race: 'elf', hair: '#e8f0ff', eyes: '#7affc8', skin: '#ffe0c8', outfit: '#2fa88e', hairStyle: 3, gender: 'f' }));
    VIL.npcs.push(VIL.npc(g, 'Merchant Tobin', 'merchant', 9, -15.2, { race: 'dwarf', hair: '#c86a2a', eyes: '#5a3a1a', skin: '#f0c0a0', outfit: '#d84a6a', hairStyle: 0, gender: 'm', height: .92, build: 1.2 }));
  }
  else if (def.boss || G.hash(def.seed, 9) % 100 < 40) VIL.gate(g, def);
  // gatherables: every gatherable item has a home zone; each item is guaranteed at least twice, plus rarity-weighted extras
  const ZONES = def.village ? { meadow: () => [(r() - .5) * 420, -25 + r() * 235], forest: () => [(r() - .5) * 430, -215 + r() * 170], rocks: () => { const c = [[150, -120], [70, -100], [-70, -60], [110, -30], [-130, -80], [-190, 120], [190, 100], [-180, -170], [190, -190], [0, -205], [-200, -20], [200, 20], [-90, 150], [100, 160]][Math.floor(r() * 14)], a = r() * 6.28, d = 6 + r() * 26; return [c[0] + Math.cos(a) * d, c[1] + Math.sin(a) * d]; }, ruins: () => { const a = r() * 6.28, d = 8 + r() * 24; return [POI.ruins.x + Math.cos(a) * d, POI.ruins.z + Math.sin(a) * d]; }, camp: () => { const a = r() * 6.28, d = 8 + r() * 22; return [POI.camp.x + Math.cos(a) * d, POI.camp.z + Math.sin(a) * d]; }, pond: () => { const a = r() * 6.28, d = 8 + r() * 14; return [POI.pond.x + Math.cos(a) * d, POI.pond.z + Math.sin(a) * d]; } } : { meadow: () => [(r() - .5) * ROOM.size * 1.6, (r() - .5) * ROOM.size * 1.6] };
  const pool = Object.values(ITEMS).filter(i => !['cons', 'gear', 'drop', 'water'].includes(i.cat)).filter(i => ZONES[i.zone] || !def.village), extras = { meadow: 190, forest: 160, rocks: 90, ruins: 14, camp: 12, pond: 0 };
  const place = (it, zone) => { for (let t = 0; t < 12; t++) { const [x, z] = (ZONES[zone] || ZONES.meadow)(); if (Math.abs(x) > ROOM.size - 6 || Math.abs(z) > ROOM.size - 6) continue; if (Math.hypot(x, z) < 5 || (def.village && Math.abs(x) < 4 && z < 2 && z > -60)) continue; if (ROOM.colliders.some(c => Math.hypot(x - c.x, z - c.z) < c.r + 1.2) || ROOM.pois.some(q => Math.hypot(x - q.x, z - q.z) < q.r - 3 && zone !== 'ruins' && zone !== 'camp')) continue; if (Math.abs(ROOM.height(x + 1, z) - ROOM.height(x, z)) > .8) continue; const e = VIL.gather(it.id, x, z); g.add(e.mesh); VIL.gath.push(e); return; } };
  for (const it of pool) for (let i = 0; i < (def.village ? (it.rar === 'e' ? 1 : 2) : 1); i++) place(it, it.zone);
  const wsum = zone => pool.filter(i => i.zone === zone || !def.village); for (const zone in (def.village ? extras : { meadow: 60 })) { const list = wsum(zone), tot = list.reduce((a, i) => a + RAR[i.rar].w, 0); for (let n = 0; n < (def.village ? extras[zone] : 60); n++) { let q = r() * tot, pick = list[0]; for (const i of list) { q -= RAR[i.rar].w; if (q <= 0) { pick = i; break; } } place(pick, zone); } }
};

const glow = (c, geo) => new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: c }));
VIL.sparkle = (g, x, y, z, c, n = 5) => { for (let i = 0; i < n; i++) { const s = glow(c, new THREE.SphereGeometry(.07, 6, 6)); g.add(s); VIL.anim.push(t => s.position.set(x + Math.cos(t * 1.3 + i * 2) * .7, y + .6 + Math.sin(t * 2 + i) * .5 + i * .12, z + Math.sin(t * 1.1 + i * 2) * .7)); } };
VIL.chest = (g, x, z, id) => {
  const c = new THREE.Group(), y = ROOM.height(x, z); c.position.set(x, y, z); c.rotation.y = (x * 7 % 6);
  const b = box(1.1, .6, .75, 0x8a5a2a), lid = M(new THREE.CylinderGeometry(.375, .375, 1.1, 10, 1, false, 0, Math.PI), 0x9a6a30, .02), lk = box(.16, .2, .08, 0xffd86a, .01); b.position.y = .3; lid.rotation.z = Math.PI / 2; lid.rotation.y = Math.PI / 2; lid.position.y = .6; lk.position.set(0, .55, .4); c.add(b, lid, lk); g.add(c); VIL.sparkle(g, x, y, z, 0xffe080, 4);
  VIL.act.push({ x, z, r: 2.3, id, label: () => PROG.chests && PROG.chests[id] ? null : 'Open hidden chest', fn: () => QUEST.openChest(id), mesh: c });
};
VIL.pois = (g, r) => {
  const P = POI, flat = (x, z) => ROOM.height(x, z);
  // goblin camp
  { const c = P.camp, y = flat(c.x, c.z);
    for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28 + .4, x = c.x + Math.cos(a) * 11, z = c.z + Math.sin(a) * 11, t = M(new THREE.ConeGeometry(2.3, 3.4, 6), [0xb86a3a, 0xa04a3a][i % 2], .03); t.position.set(x, flat(x, z) + 1.7, z); t.rotation.y = a; g.add(t); ROOM.colliders.push({ x, z, r: 2 }); }
    const f = M(new THREE.ConeGeometry(.6, 1.4, 6), 0xff8a2a, 0); f.material = new THREE.MeshBasicMaterial({ color: 0xffa040 }); f.position.set(c.x, y + .9, c.z); g.add(f); for (let i = 0; i < 4; i++) { const l = M(new THREE.CylinderGeometry(.15, .15, 1.6, 6), 0x5a3a20, .01); l.position.set(c.x + Math.cos(i * 1.57) * .6, y + .2, c.z + Math.sin(i * 1.57) * .6); l.rotation.set(Math.sin(i * 1.57) * 1.2, 0, -Math.cos(i * 1.57) * 1.2); g.add(l); }
    const pl = new THREE.PointLight(0xff8a3a, 1.6, 40); pl.position.set(c.x, y + 2, c.z); g.add(pl); VIL.anim.push(t => { f.scale.set(1 + Math.sin(t * 12) * .1, 1 + Math.sin(t * 9) * .2, 1); pl.intensity = 1.4 + Math.sin(t * 11) * .3; });
    for (let i = 0; i < 4; i++) { const b = box(1.1, 1.1, 1.1, [0x8a5a2a, 0xa04a3a, 0x6a8a3a, 0x8a5a2a][i]); b.position.set(c.x + 4 + i * .3, y + .55 + i * 1.1, c.z - 3); b.rotation.y = i; g.add(b); }
    for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28, x = c.x + Math.cos(a) * 14.5, z = c.z + Math.sin(a) * 14.5; if (i % 5 === 0) continue; const p = M(new THREE.ConeGeometry(.2, 2.4, 5), 0x7a5238, .01); p.position.set(x, flat(x, z) + 1.2, z); g.add(p); } }
  // ruins + secret slab
  { const c = P.ruins, y = flat(c.x, c.z), fl = M(new THREE.CylinderGeometry(15, 15, .3, 24), 0x9a9a90, 0); fl.position.set(c.x, y + .05, c.z); fl.receiveShadow = true; g.add(fl);
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28, x = c.x + Math.cos(a) * 13, z = c.z + Math.sin(a) * 13, h = 2 + (i * 37 % 5), p = M(new THREE.CylinderGeometry(.7, .8, h, 8), 0xb8b8a8, .03); p.position.set(x, y + h / 2, z); p.rotation.z = (i % 3 - 1) * .08; g.add(p); ROOM.colliders.push({ x, z, r: .9 }); const cap = box(1.6, .4, 1.6, 0xc8c8b8, .02); cap.position.set(x, y + h + .1, z); if (i % 2) cap.visible = false; g.add(cap); }
    const al = box(3, 1.2, 1.6, 0xa8a898); al.position.set(c.x, y + .6, c.z); g.add(al); ROOM.colliders.push({ x: c.x, z: c.z, r: 1.8 });
    const sx = c.x - 9, sz = c.z + 8, slab = box(3.2, 4, .6, 0x6a6a80); slab.position.set(sx, flat(sx, sz) + 2, sz); slab.rotation.y = .6; g.add(slab); const rn = glow(0xb070ff, new THREE.PlaneGeometry(1.6, 2.6)); rn.position.set(0, 0, .32); slab.add(rn); VIL.anim.push(t => rn.material.color.setRGB(.5 + Math.sin(t * 2) * .2, .25, .9)); ROOM.colliders.push({ x: sx, z: sz, r: 1.6 });
    VIL.act.push({ x: sx, z: sz, r: 3.5, label: () => INV.key ? 'Insert the Old Key into the slab' : 'Examine the glowing slab', fn: () => QUEST.slab() }); }
  // watchtower (reach goal)
  { const c = P.tower, y = flat(c.x, c.z), tw = M(new THREE.CylinderGeometry(2.6, 3.2, 14, 10), 0xb0aca0, .03); tw.position.set(c.x, y + 7, c.z); g.add(tw); const rf = M(new THREE.ConeGeometry(4, 4, 10), 0xc03a3a, .03); rf.position.set(c.x, y + 16, c.z); g.add(rf); const bal = M(new THREE.CylinderGeometry(3.6, 3.6, .5, 10), 0x7a5238, .02); bal.position.set(c.x, y + 14, c.z); g.add(bal); ROOM.colliders.push({ x: c.x, z: c.z, r: 3.3 }); VIL.banner && g.add(VIL.banner(c.x + 5, c.z + 4, 0xc03a3a)); }
  // old tree with hollow (secret key)
  { const c = P.tree, tr = VIL.tree(c.x, c.z, 4.2, r); g.add(tr); const y = flat(c.x, c.z), h = glow(0x8affd8, new THREE.CircleGeometry(.9, 16)); h.scale.y = 1.6; h.position.set(c.x, y + 2.2, c.z + 3.9); g.add(h); VIL.anim.push(t => h.material.color.setRGB(.4 + Math.sin(t * 2) * .15, 1, .8)); VIL.sparkle(g, c.x, y + 1, c.z + 4.6, 0x8affd8, 6);
    VIL.act.push({ x: c.x, z: c.z + 4.6, r: 3.2, label: () => INV.key ? null : 'Examine the glowing hollow', fn: () => QUEST.hollow() }); }
  // cave (reach goal)
  { const c = P.cave, y = flat(c.x, c.z); for (let i = 0; i < 11; i++) { const a = -2.6 + i * .52, x = c.x + Math.sin(a) * 7, z = c.z - Math.cos(a) * 7, s = 3 + (i * 13 % 3), m = M(new THREE.DodecahedronGeometry(s, 0), [0x6a6a78, 0x5a5a68, 0x7a7a88][i % 3], .03); m.position.set(x, y + s * .8, z); m.rotation.set(i, i * 2, 0); g.add(m); ROOM.colliders.push({ x, z, r: s * .85 }); }
    const top = M(new THREE.DodecahedronGeometry(6, 0), 0x5a5a68, .03); top.position.set(c.x, y + 7.5, c.z - 3); top.scale.set(1.3, .8, 1); g.add(top); const dk = glow(0x050510, new THREE.CircleGeometry(3, 16)); dk.position.set(c.x, y + 2.5, c.z - 2); g.add(dk);
    for (let i = 0; i < 6; i++) { const cr = M(new THREE.OctahedronGeometry(.6), 0x5ad0ff, .02); cr.scale.y = 2; cr.material.emissive = new THREE.Color(0x3a90ff); cr.position.set(c.x + (i - 2.5) * 1.4, y + .8, c.z + 4 + (i % 2) * 1.5); g.add(cr); } const pl = new THREE.PointLight(0x5ad0ff, 1.2, 25); pl.position.set(c.x, y + 3, c.z + 3); g.add(pl); }
  { const c = P.cave, x = c.x + 9, z = c.z + 5, y = flat(x, z), r = M(new THREE.OctahedronGeometry(.5), 0x9affe8, .02); r.scale.y = 1.6; r.material.emissive = new THREE.Color(0x4affd0); r.position.set(x, y + 1, z); g.add(r); VIL.sparkle(g, x, y, z, 0x9affe8, 5); VIL.anim.push(t => { r.visible = !INV.frost_rune; r.rotation.y = t * 2; });
    VIL.act.push({ x, z, r: 2.6, label: () => INV.frost_rune ? null : 'Take the glowing Frost Rune', fn: () => { INV.frost_rune = 1; PROG.found.frost_rune = 1; toast('You found the Frost Rune! It opens sealed gates in frozen and cavern worlds.'); } }); }
  // boss arena
  { const c = P.arena, y = flat(c.x, c.z), fl = M(new THREE.CylinderGeometry(17, 17, .4, 28), 0x8a9a7a, 0); fl.position.set(c.x, y + .05, c.z); fl.receiveShadow = true; g.add(fl); const rn = glow(0x6aff9a, new THREE.TorusGeometry(12, .12, 6, 40)); rn.rotation.x = Math.PI / 2; rn.position.set(c.x, y + .4, c.z); g.add(rn); VIL.anim.push(t => rn.material.color.setRGB(.2, .6 + Math.sin(t * 2) * .3, .4));
    for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28, x = c.x + Math.cos(a) * 17, z = c.z + Math.sin(a) * 17, s = box(1.6, 6 + i % 3, 1.6, 0x8a8a98, .03); s.position.set(x, flat(x, z) + 3.2, z); g.add(s); const mo = box(1.7, .4, 1.7, 0x4fb256, .01); mo.position.set(x, flat(x, z) + 6.3 + i % 3, z); g.add(mo); ROOM.colliders.push({ x, z, r: 1.2 }); } }
  // pond + hidden chest
  { const c = P.pond, y = flat(c.x, c.z), w = new THREE.Mesh(new THREE.CircleGeometry(9, 28), new THREE.MeshToonMaterial({ color: 0x4ab0e8, transparent: true, opacity: .8, gradientMap: R.toonGrad })); w.rotation.x = -Math.PI / 2; w.position.set(c.x, y + .12, c.z); g.add(w); VIL.anim.push(t => w.material.opacity = .72 + Math.sin(t * 1.5) * .06);
    for (let i = 0; i < 7; i++) { const lp = M(new THREE.CylinderGeometry(.6, .6, .05, 10), 0x4fc060, 0); lp.position.set(c.x + Math.cos(i * 2.3) * 5, y + .16, c.z + Math.sin(i * 2.3) * 5); g.add(lp); } }
  { const c = POI.pond, y = ROOM.height(c.x, c.z), st = { t: 0 };
    // fishing works anywhere along the shore; fish swim visibly under the surface
    VIL.act.push({ x: c.x, z: c.z, r: 15, test: () => { const d = Math.hypot(PL.x - c.x, PL.z - c.z); return d < 15; }, label: () => G.t > st.t ? 'Fish and collect water' : null, fn: () => { st.t = G.t + 3; const list = Object.values(ITEMS).filter(i => i.cat === 'water'), tot = list.reduce((a, i) => a + RAR[i.rar].w, 0); let q = G.hash(G.frame, (PL.x * 7) | 0) % tot, pick = list[0]; for (const i of list) { q -= RAR[i.rar].w; if (q < 0) { pick = i; break; } } const n = pick.id === 'water' ? 2 : 1; INV[pick.id] = (INV[pick.id] || 0) + n; pickMsg(pick.id, n); toast('You caught: ' + pick.n); } });
    const dock = box(9, .25, 2.2, 0x9a6a3a); dock.position.set(c.x - 8.5, y + .42, c.z); dock.receiveShadow = true; g.add(dock); for (let i = 0; i < 4; i++) { const p = box(.3, 1.4, .3, 0x6a4a28, .01); p.position.set(c.x - 12.5 + i * 2.6, y - .1, c.z + (i % 2 ? 1 : -1)); g.add(p); }
    const post = box(.2, 2.4, .2, 0x6a4a28, .01); post.position.set(c.x - 13.5, y + 1.2, c.z + 2.4); const sign = box(1.8, .8, .12, 0xe8c080); sign.position.set(c.x - 13.5, y + 2.3, c.z + 2.4); const fi = M(new THREE.ConeGeometry(.22, .6, 6), 0x5ad0ff, 0); fi.rotation.z = -Math.PI / 2; fi.position.set(c.x - 13.5, y + 2.3, c.z + 2.5); g.add(post, sign, fi);
    for (let i = 0; i < 10; i++) { const f = new THREE.Group(), col = [0xff9a4a, 0xdde8ff, 0xffd86a, 0x7ad8ff][i % 4], b = M(new THREE.SphereGeometry(.28, 8, 6), col, 0); b.scale.set(1.6, .7, .6); const t = M(new THREE.ConeGeometry(.2, .35, 4), col, 0); t.rotation.z = Math.PI / 2; t.position.x = -.5; f.add(b, t); g.add(f); const rad = 1.5 + (i % 5) * 1.4, sp = (.35 + (i % 3) * .12) * (i % 2 ? 1 : -1), ph = i * 1.7; VIL.anim.push(tt => { const a = ph + tt * sp; f.position.set(c.x + Math.cos(a) * rad, y + .03, c.z + Math.sin(a) * rad); f.rotation.y = -a + (sp > 0 ? -Math.PI / 2 : Math.PI / 2); }); }
    for (let i = 0; i < 5; i++) { const rg = new THREE.Mesh(new THREE.RingGeometry(.9, 1, 28), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .5, side: THREE.DoubleSide, depthWrite: false })); rg.rotation.x = -Math.PI / 2; g.add(rg); const rx = c.x + Math.cos(i * 2.4) * (2 + i * 1.3), rz = c.z + Math.sin(i * 2.4) * (2 + i * 1.3); VIL.anim.push(tt => { const f = ((tt * .5 + i * .37) % 1); rg.position.set(rx, y + .16, rz); rg.scale.setScalar(.2 + f * 1.4); rg.material.opacity = .55 * (1 - f); }); } }
  VIL.chest(g, 84, -116, 'tower'); VIL.chest(g, 49, 84, 'pond'); VIL.chest(g, -133, 33, 'ruins');
  // Mira's locket (visible only during the hidden quest)
  { const x = 34, z = 64, y = flat(x, z), l = glow(0xffe0f8, new THREE.OctahedronGeometry(.35)); l.position.set(x, y + .9, z); g.add(l); VIL.anim.push(t => { l.visible = !!(PROG.q.mira && PROG.q.mira.s === 'active' && !INV.locket); l.rotation.y = t * 2; });
    VIL.act.push({ x, z, r: 2.4, label: () => PROG.q.mira && PROG.q.mira.s === 'active' && !INV.locket ? "Pick up Mira's Locket" : null, fn: () => { INV.locket = 1; toast("You found Mira's Locket. Return it at night."); } }); }
  // Mira the ghost (night only)
  { const n = VIL.npc(g, 'Mira', 'ghost', -106, 4, { race: 'human', hair: '#cfe8ff', eyes: '#9ad8ff', skin: '#e8f4ff', outfit: '#9ac0ff', hairStyle: 3, height: .8 }); n.mesh.traverse(o => { if (o.isMesh && o.material.isMeshToonMaterial) { o.material.transparent = true; o.material.opacity = .55; } }); VIL.npcs.push(n); n.night = 1; }
  // secret room (far away from the map, reachable only through the slab)
  { const sx = 500, y = -60, fl = box(34, 1, 34, 0x2a2040, 0); fl.position.set(sx, y - .5, 0); g.add(fl); for (const [x, z] of [[-10, -10], [10, -10], [-10, 10], [10, 10]]) { const p = M(new THREE.CylinderGeometry(.8, .9, 9, 8), 0x4a3a70, .03); p.position.set(sx + x, y + 4.5, z); g.add(p); const o = glow(0xb070ff, new THREE.SphereGeometry(.45, 10, 8)); o.position.set(sx + x, y + 9.4, z); g.add(o); }
    const pl = new THREE.PointLight(0xb070ff, 2.2, 60); pl.position.set(sx, y + 7, 0); g.add(pl); const ring = glow(0x8a5aff, new THREE.TorusGeometry(4, .1, 6, 40)); ring.rotation.x = Math.PI / 2; ring.position.set(sx, y + .1, 0); g.add(ring); VIL.chest(g, sx, -3, 'secret');
    VIL.act.pop(); const c = g.children[g.children.length - 1];
    VIL.act.push({ x: sx, z: -3, r: 2.4, label: () => INV.blade ? null : 'Open the ancient chest', fn: () => QUEST.secretChest() }); VIL.act.push({ x: sx, z: 11, r: 2.6, label: () => 'Leave the secret room', fn: () => { PL.x = -122; PL.z = 22; PL.secret = 0; toast('You return to the ruins.'); } }); const ex = glow(0xffffff, new THREE.TorusGeometry(1.4, .08, 6, 24)); ex.position.set(sx, y + 1.6, 11); g.add(ex); }
  // quest beacons
  for (const k of ['tower', 'cave']) { const b = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 70, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0xffe080, transparent: true, opacity: .35, side: THREE.DoubleSide, depthWrite: false })); b.position.set(P[k].x, flat(P[k].x, P[k].z) + 35, P[k].z); b.visible = false; g.add(b); VIL.beacons[k] = b; }
  // quest ring portal for non-village rooms handled by interact
};
G.use('village', { update() { for (const f of VIL.anim) f(G.t); for (const n of VIL.npcs) if (n.night) { n.mesh.visible = n.tag.visible = G.isNight(); } } });

// sealed gates in other worlds: need the matching relic from Lyrenvale (relics are keys, not consumed)
VIL.gate = (g, def) => {
  const relic = RELIC_FOR[def.biome], it = ITEMS[relic], x = 14, z = -12, y = ROOM.height(x, z), key = def.floor + '-' + def.idx, col = it.c;
  for (const s of [-1, 1]) { const p = M(new THREE.CylinderGeometry(.7, .85, 6, 8), 0x8a8a98, .03); p.position.set(x + s * 2.4, y + 3, z); g.add(p); }
  const lt = box(6.4, 1, 1.3, 0x9a9aa8, .03); lt.position.set(x, y + 6.4, z); g.add(lt);
  const rn = glow(col, new THREE.PlaneGeometry(3.6, 5.4)); rn.position.set(x, y + 3, z + .05); g.add(rn); const sym = glow(0xffffff, new THREE.OctahedronGeometry(.5)); sym.position.set(x, y + 7.4, z); g.add(sym);
  VIL.anim.push(t => { const o = PROG.doors[key] ? 1 : INV[relic] > 0 ? .75 : .3; rn.material.color.setHex(col).multiplyScalar(o * (.8 + Math.sin(t * 2) * .2)); sym.rotation.y = t; });
  ROOM.colliders.push({ x: x - 2.4, z, r: .9 }, { x: x + 2.4, z, r: .9 });
  VIL.act.push({ x, z: z + 2, r: 3.6, label: () => PROG.doors[key] ? null : INV[relic] > 0 ? 'Open sealed gate' : 'Sealed gate: needs ' + it.n, fn: () => {
    if (!(INV[relic] > 0)) return dlg('Sealed gate', 'The gate bears the sign of the ' + it.n + '.\n' + it.desc + '.\nSearch Lyrenvale for it: complete quests, explore, ask the villagers.', [{ label: 'Step back', fn: closeDlg }]);
    PROG.doors[key] = 1; const coins = 80 + def.floor * 40; INV.coins += coins; const list = Object.values(ITEMS).filter(i => ['plant', 'mushroom', 'ore', 'wood', 'food'].includes(i.cat) && i.rar !== 'c'), got = [];
    for (let i = 0; i < 3; i++) { const pick = list[G.hash(def.seed, i, 5) % list.length]; INV[pick.id] = (INV[pick.id] || 0) + 2; PROG.found[pick.id] = 1; got.push(pick.n); }
    INV.potion = (INV.potion || 0) + 1; addXp(60 + def.floor * 10); toast('The gate opens! +' + coins + ' coins, 2x ' + got.join(', 2x ')); } });
};
