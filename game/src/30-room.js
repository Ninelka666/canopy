// STAGE 1 / room: procedural world per room (analytic terrain, instanced props, particles, day/night)
const ROOM = { cur: null, group: null, size: 110, pois: [], parts: null, kind: '' };
const sm = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
ROOM.edges = [10, 26, 42]; ROOM.colliders = [];
ROOM.poiMask = (x, z) => { let m = 0; for (const q of ROOM.pois) m = Math.max(m, 1 - sm(q.r, q.r + 14, Math.hypot(x - q.x, z - q.z))); return m; };
ROOM.height = (x, z) => {
  if (x > 400) return -60;
  const p = ROOM.cur.seed, a = 1 + (p % 7) * .15, f = .045 + (p % 5) * .006;
  const flat = Math.min(1, Math.max(0, (Math.hypot(x, z) - 6) / 14));
  const n = flat * a * 2.2 * (Math.sin(x * f + p) * Math.cos(z * f * 1.3 + p * .7) + .5 * Math.sin((x + z) * f * 2.1 + p * .3));
  if (!ROOM.village) return n;
  const d = -z; let cliff = 0, ramp = 0;
  for (const e of ROOM.edges) { cliff += sm(e - 1, e + 1, d) * 3; ramp += Math.min(1, Math.max(0, (d - e + 4) / 8)) * 3; }
  const w = 1 - sm(3, 5, Math.abs(x)), terr = cliff * (1 - w) + ramp * w;
  return terr + n * (.12 + .88 * sm(34, 60, Math.abs(x))) * (1 - ROOM.poiMask(x, z));
};
ROOM.load = (floor, idx) => {
  if (ROOM.group) { R.scene.remove(ROOM.group); ROOM.group.traverse(o => { o.geometry && o.geometry.dispose(); }); }
  ROOM.colliders = []; const def = ROOM.cur = TOWER.room(floor, idx); ROOM.village = !!def.village; ROOM.size = def.village ? 230 : 150; VIL.layout(def); const B = BIOMES[def.biome], rnd = G.rngFrom(def.seed), g = ROOM.group = new THREE.Group();
  const S = ROOM.size, seg = Math.round(S * .65), geo = new THREE.PlaneGeometry(S * 2, S * 2, seg, seg); geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position, col = new Float32Array(pos.count * 3), c1 = new THREE.Color(B.g1), c2 = new THREE.Color(B.g2), c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i), h = ROOM.height(x, z); pos.setY(i, h); c.copy(c1).lerp(c2, Math.min(1, Math.max(0, (h + 2) / 4 + Math.sin(x * .3 + z * .2) * .25 + Math.sin(x * 1.1) * Math.cos(z * 1.3) * .12))); if (Math.abs(ROOM.height(x, z + 1) - h) > 1.1) c.set(0x9a7a52).lerp(c2, .15); col.set([c.r, c.g, c.b], i * 3); }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
  const gt = TEX.grass().clone(); gt.needsUpdate = true; gt.repeat.set(S / 5, S / 5); const ter = new THREE.Mesh(geo, R.toon(0xffffff, { vertexColors: true, map: gt })); ter.receiveShadow = true; g.add(ter);
  FOL.begin();
  // props
  const N = Math.floor((170 + rnd() * 120) * (S / 110) * (S / 110) * .55), shapes = { tree: new THREE.ConeGeometry(1.5, 5, 7), rock: new THREE.DodecahedronGeometry(1.4), crystal: new THREE.OctahedronGeometry(1.2), cactus: new THREE.CapsuleGeometry(.5, 3, 4, 8), spike: new THREE.ConeGeometry(.8, 4, 5), mushroom: new THREE.SphereGeometry(1.4, 10, 6, 0, 6.3, 0, 1.7) };
  const prop = new THREE.InstancedMesh(shapes[B.prop], R.toon(B.pc, { emissive: B.prop === 'crystal' ? B.pc : 0, emissiveIntensity: .35 }), N); prop.castShadow = true;
  const trunk = B.prop === 'tree' ? new THREE.InstancedMesh(new THREE.CylinderGeometry(.3, .5, 5, 7), R.toon(0x8a5a3a, { map: TEX.wood() }), N) : null;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), p = new THREE.Vector3(); let k = 0;
  for (let i = 0; i < N; i++) {
    const x = (rnd() - .5) * S * 1.9, z = (rnd() - .5) * S * 1.9; if (Math.hypot(x, z) < 9) continue; if (ROOM.village && Math.abs(x) < 34 && z > -78 && z < 24) continue; if (ROOM.pois.some(q => Math.hypot(x - q.x, z - q.z) < q.r + 4)) continue;
    const s = .6 + rnd() * 1.4, y = ROOM.height(x, z); e.set(B.prop === 'crystal' ? (rnd() - .5) * .5 : 0, rnd() * 6.28, B.prop === 'crystal' ? (rnd() - .5) * .5 : 0); q.setFromEuler(e);
    const lift = B.prop === 'tree' ? 3.5 * s : B.prop === 'cactus' ? 2 * s : B.prop === 'rock' ? .6 * s : 2 * s;
    sc.set(s, s * (B.prop === 'crystal' ? 1.8 : 1), s); p.set(x, y + lift, z); m.compose(p, q, sc); prop.setMatrixAt(k, m);
    if (trunk) { p.set(x, y + 2.5 * s, z); sc.set(s, s, s); m.compose(p, q, sc); trunk.setMatrixAt(k, m); } k++;
  }
  prop.count = B.prop === 'tree' && !ROOM.noLeaf ? 0 : k; g.add(prop); if (trunk) { trunk.count = k; trunk.castShadow = true; g.add(trunk); }
  // portal ring at spawn (return point)
  const ring = R.mesh(new THREE.TorusGeometry(2.2, .18, 10, 40), 0x7ad8ff, .03); ring.position.set(ROOM.village ? -11 : 0, ROOM.height(ROOM.village ? -11 : 0, ROOM.village ? 5 : -6) + 2.4, ROOM.village ? 5 : -6); ring.rotation.y = 0; ring.material.emissive = new THREE.Color(0x4ab0ff); ring.name = 'portal'; g.add(ring);
  // ambient particles
  const PN = 500, pp = new Float32Array(PN * 3), seeds = new Float32Array(PN * 3); for (let i = 0; i < PN; i++) { seeds[i * 3] = rnd(); seeds[i * 3 + 1] = rnd(); seeds[i * 3 + 2] = rnd(); }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  ROOM.seeds = seeds; ROOM.parts = new THREE.Points(pg, new THREE.PointsMaterial({ color: B.pcol, size: B.part === 'snow' ? .25 : .18, transparent: true, opacity: .85, depthWrite: false })); ROOM.parts.frustumCulled = false; g.add(ROOM.parts);
  if (B.prop === 'tree' && trunk) for (let i = 0; i < k; i++) { trunk.getMatrixAt(i, m); p.setFromMatrixPosition(m); const gx = p.x, gz = p.z, gy = ROOM.height(gx, gz), sc2 = new THREE.Vector3().setFromMatrixScale(m).x * 1.15; for (let j = 0; j < 3; j++) FOL.crown(gx + (j - 1) * 1.2 * sc2, gy + 5.2 * sc2 + (j % 2) * 1.2 * sc2, gz + ((j * 7) % 3 - 1) * 1.0 * sc2, 2.3 * sc2, rnd, [[0x2f8a42, 0x7ad04a], [0x3a9a4a, 0x9ae060], [0x2a7a46, 0x6ac050]][(i + j) % 3], 14); }
  VIL.build(def, g, rnd); EN.spawn(def, g);
  GRS.build(g, G.rngFrom(def.seed ^ 77), def.village ? 9000 : 4500, (x, z) => Math.hypot(x, z) > 3 && !ROOM.colliders.some(c => Math.hypot(x - c.x, z - c.z) < c.r) && !(def.village && Math.abs(x) < 3.5 && z < 2 && z > -60) && Math.abs(ROOM.height(x, z + 1) - ROOM.height(x, z)) < .6 && !ROOM.pois.some(q => Math.hypot(x - q.x, z - q.z) < q.r - 4 && G.hash(x | 0, z | 0) % 3), BIOMES[def.biome].prop === 'tree' ? [0x3f9a3a, 0x9ae060] : [new THREE.Color(B.g2).multiplyScalar(1.1).getHex(), new THREE.Color(B.g1).multiplyScalar(1.15).getHex()]);
  FOL.finish(g);
  R.scene.add(g); ROOM.kind = B.part; ROOM.B = B;
  R.scene.fog = new THREE.Fog(B.sky, 60, 190);
  ROOM.ring = ring; ROOM.apply();
  G.onRoom && G.onRoom(def);
};
ROOM.apply = () => { // day / night cycle from game time (120 s per day)
  const d = (G.t / G.DAY) % 1, sun = Math.sin(d * Math.PI * 2), day = Math.max(0, Math.min(1, sun * 1.6 + .5)), B = ROOM.B;
  R.sun.intensity = .2 + day * .5; R.hemi.intensity = .38 + day * .28;
  R.sun.position.set(Math.cos(d * Math.PI * 2) * 50, 20 + sun * 40, 25); R.skyU.sun.value.copy(R.sun.position).normalize(); R.skyU.glow.value = day; R.sun.color.setHex(0xffe0b0).lerp(new THREE.Color(0xff9a60), Math.max(0, 1 - Math.abs(sun) * 2.2) * .8); R.hemi.color.setHex(0xcfe4ff); R.hemi.groundColor.setHex(0x6a7a48);
  const hor = new THREE.Color(B.sky).multiplyScalar(.3 + .7 * day), top = new THREE.Color(B.sky).lerp(new THREE.Color(0x2a6ee0), .55).multiplyScalar(.15 + .85 * day); R.skyU.bot.value.copy(hor); R.skyU.top.value.copy(top); R.scene.fog.color.copy(hor); R.cloudMat.color.setScalar(.3 + .7 * day);
};
G.use('room', {
  update() {
    if (!ROOM.cur) return; ROOM.apply();
    const a = ROOM.parts.geometry.attributes.position, s = ROOM.seeds, t = G.t, k = ROOM.kind, cx = G.focus ? G.focus.x : 0, cz = G.focus ? G.focus.z : 0, cy = G.focus ? G.focus.y : 0;
    for (let i = 0; i < a.count; i++) {
      const u = s[i * 3], v = s[i * 3 + 1], w = s[i * 3 + 2];
      let x = (u - .5) * 60, z = (w - .5) * 60, y;
      if (k === 'snow') y = 20 - ((t * 2 + v * 20) % 20), x += Math.sin(t + v * 9) * 1.2;
      else if (k === 'embers' || k === 'bubbles') y = (t * 1.5 + v * 14) % 14, x += Math.sin(t * .8 + v * 9) * 1.5;
      else if (k === 'dust') y = 1 + v * 4, x += (t * 2 + u * 60) % 60 - 30;
      else y = 1 + v * 8 + Math.sin(t + u * 20) * .7, x += Math.sin(t * .5 + v * 9) * 2, z += Math.cos(t * .4 + u * 9) * 2;
      a.setXYZ(i, cx + x, cy + y - (k === 'dust' ? 0 : 0), cz + z);
    }
    a.needsUpdate = true; ROOM.ring.rotation.z = t * .6;
  }
});
