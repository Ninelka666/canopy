// STAGE 1 / player: third-person movement, sprint, dodge roll, camera orbit, walk animation, creator and HUD
const PL = { x: 0, z: 0, kx: 0, kz: 0, secret: 0, vx: 0, vz: 0, y: 0, face: 0, roll: 0, rollCd: 0, stamina: 100, hp: 100, walk: 0 };
G.focus = PL; G.roomFloor = 1; G.roomIdx = 1;
PL.reset = () => { PL.x = 0; PL.z = 0; PL.roll = 0; };
G.use('player', {
  update(dt) {
    const H = HERO.group; if (!H) return;
    if (G.state === 'creator') { // slow showcase orbit around the hero
      G.camYaw = Math.sin(G.t * .6) * .7; G.camPitch = .22; G.camDist = 4.2; PL.y = ROOM.height(0, 0); H.position.set(0, PL.y, 0); H.rotation.y = 0;
      R.camera.position.set(Math.sin(G.camYaw) * 4.2, PL.y + 1.6, Math.cos(G.camYaw) * 4.2); R.camera.lookAt(0, PL.y + 1.2, 0); animate(0); return;
    }
    if (G.state !== 'play') return;
    const k = G.keys, ix = (k.KeyD ? 1 : 0) - (k.KeyA ? 1 : 0), iz = (k.KeyS ? 1 : 0) - (k.KeyW ? 1 : 0);
    if (k.ArrowLeft || k.KeyQ) G.camYaw += 2 * dt; if (k.ArrowRight || k.KeyE) G.camYaw -= 2 * dt;
    const sprint = k.ShiftLeft && PL.stamina > 1 && (ix || iz), sp = (sprint ? 10 : 6) * (PL.block ? .5 : 1), c = Math.cos(G.camYaw), s = Math.sin(G.camYaw);
    let wx = ix * c + iz * s, wz = -ix * s + iz * c; const l = Math.hypot(wx, wz) || 1; wx /= l; wz /= l;
    PL.rollCd -= dt;
    if (k.Space && PL.roll <= 0 && PL.rollCd <= 0 && PL.stamina >= 20) { PL.roll = .4; PL.rollCd = .8; PL.stamina -= 20; PL.rvx = ix || iz ? wx : Math.sin(PL.face); PL.rvz = ix || iz ? wz : Math.cos(PL.face); }
    const mv = (dx, dz) => { for (const [ax, az] of [[dx, 0], [0, dz]]) { const nx = PL.x + ax, nz = PL.z + az, d = Math.hypot(ax, az); if (!d) continue; if ((ROOM.height(nx, nz) - ROOM.height(PL.x, PL.z)) / d > .85) continue; if (ROOM.colliders.some(c => Math.hypot(nx - c.x, nz - c.z) < c.r + .4)) continue; PL.x = nx; PL.z = nz; } };
    if (PL.roll > 0) { PL.roll -= dt; mv(PL.rvx * 14 * dt, PL.rvz * 14 * dt); PL.face = Math.atan2(PL.rvx, PL.rvz); }
    else if (ix || iz) { mv(wx * sp * dt, wz * sp * dt); PL.face = Math.atan2(wx, wz); PL.walk += dt * sp * 1.6; }
    PL.stamina = Math.max(0, Math.min(100, PL.stamina + (sprint ? -15 : 12) * dt));
    if (PL.secret) { PL.x = Math.max(486, Math.min(514, PL.x)); PL.z = Math.max(-14, Math.min(14, PL.z)); } else { const lim = ROOM.size - 4; PL.x = Math.max(-lim, Math.min(lim, PL.x)); PL.z = Math.max(-lim, Math.min(lim, PL.z)); }
    PL.y = ROOM.height(PL.x, PL.z); H.position.set(PL.x, PL.y + (PL.roll > 0 ? .25 : 0), PL.z); H.rotation.y = PL.face; H.rotation.x = PL.roll > 0 ? (.4 - PL.roll) / .4 * 6.28 : 0;
    animate(ix || iz ? 1 : 0);
    const d = G.camDist, cy = ROOM.height(PL.x - Math.sin(G.camYaw) * 0, PL.z) , cx = PL.x + Math.sin(G.camYaw) * d * Math.cos(G.camPitch), cz = PL.z + Math.cos(G.camYaw) * d * Math.cos(G.camPitch);
    R.camera.position.set(cx, Math.max(PL.y + 1.6 + Math.sin(G.camPitch) * d, ROOM.height(cx, cz) + 1.3), cz); R.camera.lookAt(PL.x, PL.y + 1.3, PL.z);
    if (PROG.unlocked && !PL.secret) {
    if (G.keyPressed('BracketRight')) UI.go(G.roomFloor, G.roomIdx % TOWER.rooms + 1);
    if (G.keyPressed('BracketLeft')) UI.go(G.roomFloor, (G.roomIdx + TOWER.rooms - 2) % TOWER.rooms + 1);
    if (G.keyPressed('Equal')) UI.go(Math.min(TOWER.floors, G.roomFloor + 1), 1);
    if (G.keyPressed('Minus')) UI.go(Math.max(1, G.roomFloor - 1), 1);
    }
    UI.hud();
    if (G.keyPressed('KeyH') && INV.salve > 0 && PL.hp < 100) { INV.salve--; PL.hp = Math.min(100, PL.hp + 30); toast('Healing Salve used'); }
  }
});
function animate(moving, P = HERO.parts) {
  const t = G.t, sw = moving ? Math.sin(PL.walk * 2.2) * .8 : 0;
  if (!P.legL) return; P.legL.rotation.x = sw; P.legR.rotation.x = -sw; P.armL.rotation.x = -sw * .8; P.armR.rotation.x = sw * .8;
  if (P.orb) P.orb.position.set(Math.cos(t * 2) * .8, 1.7 + Math.sin(t * 3) * .1, Math.sin(t * 2) * .8); if (P.gearWheel) P.gearWheel.rotation.z = t * 2;
  P.head.rotation.z = Math.sin(t * 1.2) * .03; P.body.position.y = 1.0 + Math.sin(t * 2) * .012; if (P.tail) P.tail.rotation.z = Math.sin(t * 3) * .3;
}
const prev = {}; G.keyPressed = c => { const d = !!G.keys[c] && !prev[c]; prev[c] = !!G.keys[c]; return d; };
