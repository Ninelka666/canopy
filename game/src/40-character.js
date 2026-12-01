// STAGE 1 / character: anime-style hero built from primitives (race features, hair, eyes, outfit, build, height)
const HERO = { name: 'Hero', race: 'human', cls: 'warrior', gender: 'f', hairStyle: 0, hair: '#ff7ab8', eyes: '#5ad0ff', skin: '#ffd9c0', outfit: '#3a6fe0', height: 1, build: 1, acc: 1, group: null, parts: {} };
HERO.build3d = (A = HERO) => {
  const race = RACES.find(r => r.id === A.race), skin = new THREE.Color(A.skin), g = new THREE.Group(), P = A.parts = {};
  const bw = .34 * A.build * (A.gender === 'm' ? 1.12 : 1), box = (geo, col, o = .02) => R.mesh(geo, col, o);
  const body = box(new THREE.CapsuleGeometry(bw, .55, 6, 12), A.outfit); body.position.y = 1.0; g.add(body); P.body = body;
  const male = A.gender === 'm', skirt = box(new THREE.CylinderGeometry(bw * .9, bw * (male ? 1.08 : 1.5), male ? .3 : .4, 12), new THREE.Color(A.outfit).multiplyScalar(.75)); skirt.position.y = male ? .7 : .66; g.add(skirt);
  for (const s of [-1, 1]) {
    const leg = new THREE.Group(); leg.position.set(s * .15 * A.build, .55, 0); const l = box(new THREE.CapsuleGeometry(.1, .45, 4, 8), skin); l.position.y = -.28; const boot = box(new THREE.SphereGeometry(.14, 10, 8), 0x3a2a40); boot.position.set(0, -.58, .04); boot.scale.set(1, .7, 1.3); leg.add(l, boot); g.add(leg); P[s < 0 ? 'legL' : 'legR'] = leg;
    const arm = new THREE.Group(); arm.position.set(s * (bw + .12), 1.3, 0); const a = box(new THREE.CapsuleGeometry(.085, .45, 4, 8), skin); a.position.y = -.28; const glove = box(new THREE.SphereGeometry(.11, 8, 8), new THREE.Color(A.outfit).multiplyScalar(.6)); glove.position.y = -.58; arm.add(a, glove); g.add(arm); P[s < 0 ? 'armL' : 'armR'] = arm;
  }
  const head = new THREE.Group(); head.position.y = 1.78; g.add(head); P.head = head;
  const face = box(new THREE.SphereGeometry(.34, 20, 16), skin); face.scale.set(1, .95, .95); head.add(face);
  for (const s of [-1, 1]) { // large anime eyes
    const eye = new THREE.Mesh(new THREE.CircleGeometry(.105, 20), new THREE.MeshBasicMaterial({ color: A.eyes })); eye.position.set(s * .12, -.01, .318); eye.scale.set(1, 1.3, 1); eye.rotation.y = s * .35;
    const pup = new THREE.Mesh(new THREE.CircleGeometry(.045, 14), new THREE.MeshBasicMaterial({ color: 0x1a1030 })); pup.position.set(0, -.01, .004); eye.add(pup);
    const hl = new THREE.Mesh(new THREE.CircleGeometry(.025, 10), new THREE.MeshBasicMaterial({ color: 0xffffff })); hl.position.set(.03, .045, .008); eye.add(hl); head.add(eye);
    if (race.ear) { const ear = box(new THREE.ConeGeometry(.07, race.ear === 1 ? .32 : .26, 6), race.ear === 1 ? skin : new THREE.Color(A.hair)); ear.position.set(s * (race.ear === 1 ? .36 : .2), race.ear === 1 ? .02 : .34, 0); ear.rotation.z = -s * (race.ear === 1 ? 1.25 : .25); head.add(ear); }
    if (race.horns) { const h = box(new THREE.ConeGeometry(.06, .3, 6), 0xe8e0d0); h.position.set(s * .2, .33, .02); h.rotation.z = -s * .45; head.add(h); }
    if (race.wings) { const w = box(new THREE.ConeGeometry(.3, 1.1, 4), 0xffffff, .015); w.position.set(s * .35, 1.2, -.3); w.rotation.set(0, 0, s * .9); g.add(w); }
  }
  const mouth = new THREE.Mesh(new THREE.PlaneGeometry(.06, .015), new THREE.MeshBasicMaterial({ color: 0x8a3a4a })); mouth.position.set(0, -.14, .325); head.add(mouth);
  const hc = new THREE.Color(A.hair), cap = box(new THREE.SphereGeometry(.375, 20, 14, 0, 6.3, 0, 1.75), hc); cap.position.y = .02; cap.rotation.x = -.15; head.add(cap);
  const fringe = box(new THREE.SphereGeometry(.36, 16, 8, 0, 6.3, .9, .55), hc); fringe.position.set(0, .03, .05); fringe.scale.set(1, 1, 1.05); head.add(fringe);
  if (A.hairStyle === 1) for (const s of [-1, 1]) { const t = box(new THREE.CapsuleGeometry(.1, .75, 4, 8), hc); t.position.set(s * .38, -.2, -.05); t.rotation.z = s * .12; head.add(t); } // twin tails
  if (A.hairStyle === 2) { const b = box(new THREE.CapsuleGeometry(.16, .55, 4, 8), hc); b.position.set(0, -.2, -.36); b.rotation.x = .25; head.add(b); } // ponytail
  if (A.hairStyle === 3) { const b = box(new THREE.SphereGeometry(.4, 14, 10, 0, 6.3, 1.5, 1.4), hc); b.position.set(0, -.12, -.06); head.add(b); } // long
  if (A.hairStyle === 4) for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28, c = box(new THREE.ConeGeometry(.11, .38, 5), hc); c.position.set(Math.sin(a) * .26, .33 + (i % 2) * .05, Math.cos(a) * .26 - .04); c.rotation.set(Math.cos(a) * .7, 0, -Math.sin(a) * .7); head.add(c); } // spiky
  if (A.hairStyle === 5) { const b = box(new THREE.SphereGeometry(.42, 14, 10, 0, 6.3, 1.1, 1.0), hc); b.position.set(0, -.08, -.02); head.add(b); } // bob
  HERO.gear(A, g, P, head, bw);
  if (A.acc) { const ribbon = box(new THREE.TorusGeometry(.1, .035, 6, 12), 0xff4a6a); ribbon.position.set(.22, .3, .12); ribbon.rotation.y = 1; head.add(ribbon); }
  if (race.tail) { const tail = box(new THREE.ConeGeometry(.13, .8, 8), race.horns ? new THREE.Color(A.skin).multiplyScalar(.8) : hc); tail.position.set(0, .55, -.4); tail.rotation.x = -1.1; g.add(tail); P.tail = tail; }
  g.scale.setScalar(A.height * (A.gender === 'm' ? 1.05 : 1)); g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
};
HERO.rebuild = () => {
  const pos = HERO.group ? HERO.group.position.clone() : new THREE.Vector3(), rot = HERO.group ? HERO.group.rotation.y : 0;
  if (HERO.group) R.scene.remove(HERO.group);
  HERO.group = HERO.build3d(); HERO.group.position.copy(pos); HERO.group.rotation.y = rot; R.scene.add(HERO.group);
};
HERO.stats = () => { const r = RACES.find(x => x.id === HERO.race), c = CLASSES.find(x => x.id === HERO.cls), s = { STR: 5, DEX: 5, INT: 5, VIT: 5, LCK: 5 }; for (const o of [r.st, c.st]) for (const k in o) s[k] += o[k]; return s; };

// Class gear: each class gets a distinct silhouette (weapon in right hand = P.weapon, so it swings with the arm)
HERO.gear = (A, g, P, head, bw) => {
  const mk = (geo, c, o = .012) => R.mesh(geo, c, o), hand = m => { m.position.set(0, -.58, .1); P.armR.add(m); P.weapon = m; };
  const pads = c => { for (const s of [-1, 1]) { const p = mk(new THREE.SphereGeometry(.17, 10, 8), c); p.position.set(s * (bw + .1), 1.42, 0); p.scale.y = .7; g.add(p); } };
  const cape = c => { const p = new THREE.Mesh(new THREE.PlaneGeometry(.8, 1.2), new THREE.MeshToonMaterial({ color: c, side: THREE.DoubleSide, gradientMap: R.toonGrad })); p.position.set(0, 1.0, -bw - .08); p.rotation.x = .12; g.add(p); };
  const staff = (c, orb) => { const w = new THREE.Group(), s = mk(new THREE.CylinderGeometry(.04, .05, 1.7, 6), 0x7a5238); s.position.y = .25; const o = mk(new THREE.SphereGeometry(.14, 10, 8), orb); o.material.emissive = new THREE.Color(orb).multiplyScalar(.7); o.position.y = 1.15; w.add(s, o); w.rotation.x = .25; hand(w); };
  const goggles = () => { const t = mk(new THREE.TorusGeometry(.2, .03, 6, 14), 0xc8a050); t.position.set(0, .2, .27); t.rotation.x = .3; head.add(t); };
  switch (A.cls) {
    case 'warrior': { pads(0xc0c8d8); const w = new THREE.Group(), b = mk(new THREE.BoxGeometry(.08, 1.0, .03), 0xdde4f0), gd = mk(new THREE.BoxGeometry(.34, .07, .07), 0xffd86a); b.position.y = .55; gd.position.y = .05; w.add(b, gd); w.rotation.x = 1.4; hand(w); const bp = mk(new THREE.BoxGeometry(bw * 2.1, .35, bw * 1.5), 0xaab4c8); bp.position.y = 1.15; g.add(bp); break; }
    case 'paladin': { pads(0xffd86a); cape(0xc03a3a); const w = new THREE.Group(), b = mk(new THREE.BoxGeometry(.08, .85, .03), 0xf4f4ff), gd = mk(new THREE.BoxGeometry(.3, .07, .07), 0xffd86a); b.position.y = .5; w.add(b, gd); w.rotation.x = 1.4; hand(w); const sh = mk(new THREE.CylinderGeometry(.36, .36, .06, 14), 0xf0f0ff); sh.rotation.z = Math.PI / 2; sh.rotation.y = 0; sh.position.set(-.1, -.3, .1); const em = mk(new THREE.CylinderGeometry(.14, .14, .08, 10), 0xffd86a); em.rotation.z = Math.PI / 2; em.position.set(-.13, -.3, .1); P.armL.add(sh, em); break; }
    case 'mage': { const hat = mk(new THREE.ConeGeometry(.3, .75, 12), new THREE.Color(A.outfit).multiplyScalar(.8)), br = mk(new THREE.CylinderGeometry(.5, .5, .04, 16), new THREE.Color(A.outfit).multiplyScalar(.7)); hat.position.y = .72; br.position.y = .36; hat.rotation.z = .12; head.add(hat, br); staff(0, 0x7ad8ff); break; }
    case 'archer': { const hood = mk(new THREE.SphereGeometry(.4, 14, 10, 0, 6.3, 0, 1.4), 0x2f7a46); hood.position.set(0, .03, -.04); head.add(hood); const bow = mk(new THREE.TorusGeometry(.5, .03, 6, 16, 3.1), 0x8a5a2a); bow.rotation.set(0, 0, -1.55); bow.position.set(.1, -.4, .2); P.armL.add(bow); const q = mk(new THREE.CylinderGeometry(.1, .09, .6, 8), 0x6a3a1e); q.position.set(.15, 1.2, -bw - .12); q.rotation.z = .3; g.add(q); break; }
    case 'assassin': { const m = mk(new THREE.BoxGeometry(.5, .2, .1), 0x2a2a40, .01); m.position.set(0, -.15, .26); head.add(m); const d = new THREE.Group(), b = mk(new THREE.BoxGeometry(.05, .5, .02), 0xdde4f0); b.position.y = .3; d.add(b); d.rotation.x = 1.4; hand(d); const d2 = d.clone(); d2.position.set(0, -.58, .1); P.armL.add(d2); const sc = mk(new THREE.BoxGeometry(.9, .12, .6), 0x2a2a40, .01); sc.position.y = 1.52; sc.scale.set(1, 1, .9); g.add(sc); break; }
    case 'necromancer': { const c = mk(new THREE.ConeGeometry(.4, .5, 10, 1, true), 0x2a1a3a); c.position.set(0, .26, -.05); c.material.side = THREE.DoubleSide; head.add(c); staff(0, 0x9aff6a); const sk = mk(new THREE.SphereGeometry(.13, 8, 8), 0xece8d8); sk.position.set(0, 1.45, 0); P.weapon.add(sk); break; }
    case 'summoner': { staff(0, 0xffa8e8); const o = mk(new THREE.SphereGeometry(.14, 10, 8), 0x9ad8ff); o.material.emissive = new THREE.Color(0x4ab0ff); g.add(o); P.orb = o; break; }
    case 'alchemist': { goggles(); const fl = new THREE.Group(), f = mk(new THREE.SphereGeometry(.14, 10, 8), 0x7aff8a); f.material.emissive = new THREE.Color(0x2aaa4a); f.position.y = .1; const nk = mk(new THREE.CylinderGeometry(.04, .05, .14, 6), 0xdde4f0); nk.position.y = .27; fl.add(f, nk); hand(fl); const bag = mk(new THREE.BoxGeometry(.5, .4, .25), 0x8a5a2a); bag.position.set(0, 1.0, -bw - .1); g.add(bag); break; }
    case 'engineer': { goggles(); const w = new THREE.Group(), s = mk(new THREE.CylinderGeometry(.04, .04, .7, 6), 0xaab4c8), hd = mk(new THREE.TorusGeometry(.1, .04, 6, 10, 4.5), 0xaab4c8); s.position.y = .3; hd.position.y = .7; w.add(s, hd); w.rotation.x = 1.3; hand(w); const bp = mk(new THREE.CylinderGeometry(.22, .22, .5, 10), 0xc89a3a); bp.position.set(0, 1.1, -bw - .15); g.add(bp); const gr = mk(new THREE.TorusGeometry(.12, .04, 6, 10), 0x8a8a9a); gr.position.set(0, 1.25, -bw - .38); P.gearWheel = gr; g.add(gr); break; }
    case 'druid': { for (let i = -1; i <= 1; i++) { const l = mk(new THREE.ConeGeometry(.07, .3, 5), 0x4fc060); l.position.set(i * .13, .38, .22); l.rotation.z = -i * .5; head.add(l); } staff(0, 0xb8ff6a); const m = mk(new THREE.SphereGeometry(.2, 8, 6, 0, 6.3, 0, 1.2), 0x3a8a46); m.position.y = 1.5; m.scale.set(1.5, .8, 1.2); g.add(m); break; }
  }
};
