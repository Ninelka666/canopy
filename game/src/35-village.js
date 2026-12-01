// STAGE 2 / village: terraced elven village (A-frame houses, stairs, big leafy trees, banners, market), gatherables, NPCs
const VIL = { npcs: [], gath: [] };
const GK = { herb: { n: 'Moonherb', c: 0xb070ff, xp: 6, price: 3 }, mushroom: { n: 'Sunshroom', c: 0xff8a3a, xp: 8, price: 5 }, crystal: { n: 'Aether Crystal', c: 0x5ad0ff, xp: 14, price: 12 } };
const T = (c, o) => R.toon(c, o), M = (geo, c, o = 0) => R.mesh(geo, c, o);
function box(w, h, d, c, o = .02) { return M(new THREE.BoxGeometry(w, h, d), c, o); }
VIL.house = (x, z, s, yaw, tall) => {
  const g = new THREE.Group(), y = ROOM.height(x, z); g.position.set(x, y - .3, z); g.rotation.y = yaw; g.scale.setScalar(s);
  const body = box(4, 3.2, 4, 0xb8743a); body.position.y = 1.6; g.add(body);
  for (const [px, pz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) { const p = box(.3, 3.4, .3, 0x6a3a1e, .015); p.position.set(px, 1.7, pz); g.add(p); }
  const band = box(4.1, .22, 4.1, 0x6a3a1e, .015); band.position.y = 2.2; g.add(band);
  const rh = tall ? 7 : 4.8, roof = M(new THREE.ConeGeometry(3.7, rh, 4), 0x1f9a8e, .035); roof.rotation.y = Math.PI / 4; roof.position.y = 3.2 + rh / 2; g.add(roof);
  const rim = M(new THREE.ConeGeometry(4.3, .9, 4), 0xe8803a, .03); rim.rotation.y = Math.PI / 4; rim.position.y = 3.35; g.add(rim);
  const fin = M(new THREE.ConeGeometry(.12, 1, 6), 0xffd86a, .02); fin.position.y = 3.2 + rh + .4; g.add(fin);
  const door = box(1.2, 2, .2, 0x3a2010, .02); door.position.set(0, 1, 2.05); g.add(door);
  const arch = M(new THREE.CylinderGeometry(.6, .6, .2, 12, 1, false, 0, Math.PI), 0x3a2010, .02); arch.rotation.set(Math.PI / 2, 0, Math.PI / 2); arch.position.set(0, 2, 2.05); g.add(arch);
  for (const sx of [-1, 1]) { const w = box(.9, .9, .1, 0xffd070, .015); w.material = new THREE.MeshBasicMaterial({ color: 0xffcc66 }); w.position.set(sx * 1.4, 1.9, 2.03); g.add(w); }
  const lan = M(new THREE.SphereGeometry(.18, 8, 8), 0xffc060, 0); lan.material = new THREE.MeshBasicMaterial({ color: 0xffd080 }); lan.position.set(1.1, 2.2, 2.3); g.add(lan);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  ROOM.colliders.push({ x, z, r: 3.1 * s }); return g;
};
VIL.tree = (x, z, s, rnd) => {
  const g = new THREE.Group(), y = ROOM.height(x, z); g.position.set(x, y - .2, z); g.scale.setScalar(s);
  const trunk = M(new THREE.CylinderGeometry(.55, 1.0, 7, 8), 0x7a5238, .03); trunk.position.y = 3.5; trunk.rotation.z = (rnd() - .5) * .15; g.add(trunk);
  for (let i = 0; i < 3; i++) { const b = M(new THREE.CylinderGeometry(.18, .3, 3, 6), 0x7a5238, 0); b.position.set((i - 1) * 1.2, 6, 0); b.rotation.z = (i - 1) * -.7; g.add(b); }
  const gr = [0x2f9a46, 0x3fb256, 0x238a3e, 0x55c466];
  for (let i = 0; i < 11; i++) { const r = 2 + rnd() * 1.6, b = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), T(gr[Math.floor(rnd() * 4)])); b.position.set((rnd() - .5) * 7, 7 + rnd() * 3.5, (rnd() - .5) * 7); b.castShadow = true; g.add(b); }
  ROOM.colliders.push({ x, z, r: .9 * s }); return g;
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
VIL.stairs = g => { for (const e of ROOM.edges) for (let i = 0; i < 10; i++) { const z = -(e - 4 + i * .8 + .4), s = box(5, .3, .85, 0xb8bcc6, .015); s.position.set(0, ROOM.height(0, z) - .02, z); s.receiveShadow = true; g.add(s); } };
VIL.gather = (kind, x, z) => {
  const g = new THREE.Group(), y = ROOM.height(x, z), k = GK[kind]; g.position.set(x, y, z);
  if (kind === 'herb') { for (let i = 0; i < 4; i++) { const l = M(new THREE.ConeGeometry(.09, .7, 5), 0x3fb256, 0); l.position.set((i - 1.5) * .12, .35, 0); l.rotation.z = (i - 1.5) * .25; g.add(l); } const f = M(new THREE.SphereGeometry(.2, 8, 8), k.c, .02); f.position.y = .85; f.material.emissive = new THREE.Color(k.c).multiplyScalar(.35); g.add(f); }
  else if (kind === 'mushroom') { const st = M(new THREE.CylinderGeometry(.12, .16, .5, 8), 0xf4e8d0, .02); st.position.y = .25; const cap = M(new THREE.SphereGeometry(.42, 12, 8, 0, 6.3, 0, 1.6), k.c, .02); cap.position.y = .5; g.add(st, cap); }
  else { const c = M(new THREE.OctahedronGeometry(.45), k.c, .02); c.scale.y = 1.7; c.position.y = .8; c.material.emissive = new THREE.Color(k.c).multiplyScalar(.6); g.add(c); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return { kind, x, z, mesh: g, alive: true, t: 0 };
};
VIL.tag = (text, col = '#ffffff') => { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d'); x.font = 'bold 30px system-ui'; x.textAlign = 'center'; x.lineWidth = 6; x.strokeStyle = '#1a1030'; x.strokeText(text, 128, 42); x.fillStyle = col; x.fillText(text, 128, 42); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, transparent: true })); s.scale.set(3.2, .8, 1); s.renderOrder = 20; return s; };
VIL.npc = (g, name, role, x, z, app) => {
  const a = Object.assign({ gender: 'f', hairStyle: 2, height: 1, build: 1, acc: 0, parts: {} }, app), m = HERO.build3d(a), y = ROOM.height(x, z); m.position.set(x, y, z); g.add(m);
  const tag = VIL.tag(name, '#ffffff'); tag.position.set(x, y + 2.9 * a.height, z); g.add(tag);
  const mark = VIL.tag('!', '#ffd86a'); mark.scale.set(1.2, 1.2, 1); g.add(mark);
  ROOM.colliders.push({ x, z, r: .7 }); return { name, role, x, z, y, a, mesh: m, tag, mark };
};
VIL.build = (def, g, rnd) => {
  VIL.npcs = []; VIL.gath = []; const r = G.rngFrom(def.seed ^ 0x5bd1);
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
    const bu = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), T(0x2f8a46), 90); k = 0;
    for (let i = 0; i < 90; i++) { const x = (r() - .5) * 90, z = 16 - r() * 90; if (Math.abs(x) < 5 || ROOM.colliders.some(c => Math.hypot(x - c.x, z - c.z) < c.r + 1.2)) continue; const s = .6 + r() * .9; m.compose(new THREE.Vector3(x, ROOM.height(x, z) + s * .45, z), new THREE.Quaternion(), new THREE.Vector3(s * 1.2, s * .8, s * 1.2)); bu.setMatrixAt(k++, m); }
    bu.count = k; bu.castShadow = true; g.add(bu);
    VIL.npcs.push(VIL.npc(g, 'Elder Lyra', 'elder', -7, -3, { race: 'elf', hair: '#e8f0ff', eyes: '#7affc8', skin: '#ffe0c8', outfit: '#2fa88e', hairStyle: 3, gender: 'f' }));
    VIL.npcs.push(VIL.npc(g, 'Merchant Tobin', 'merchant', 9, -15.2, { race: 'dwarf', hair: '#c86a2a', eyes: '#5a3a1a', skin: '#f0c0a0', outfit: '#d84a6a', hairStyle: 0, gender: 'm', height: .92, build: 1.2 }));
  }
  // gatherables: scattered by seed so every room has something to collect
  const n = def.village ? 34 : 26, W = def.village ? [[-40, 40], [-65, 20]] : [[-ROOM.size * .8, ROOM.size * .8], [-ROOM.size * .8, ROOM.size * .8]];
  for (let i = 0; i < n; i++) {
    const x = W[0][0] + r() * (W[0][1] - W[0][0]), z = W[1][0] + r() * (W[1][1] - W[1][0]); if (Math.hypot(x, z) < 6 || Math.abs(x) < 4 && def.village) continue;
    if (ROOM.colliders.some(c => Math.hypot(x - c.x, z - c.z) < c.r + 1.2)) continue; if (Math.abs(ROOM.height(x + 1, z) - ROOM.height(x, z)) > .8) continue;
    const q = r(), kind = q < .45 ? 'herb' : q < .8 ? 'mushroom' : 'crystal', e = VIL.gather(kind, x, z); g.add(e.mesh); VIL.gath.push(e);
  }
};
