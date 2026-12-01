// STAGE 1 / character: anime-style hero built from primitives (race features, hair, eyes, outfit, build, height)
const HERO = { name: 'Hero', race: 'human', cls: 'warrior', gender: 'f', hairStyle: 0, hair: '#ff7ab8', eyes: '#5ad0ff', skin: '#ffd9c0', outfit: '#3a6fe0', height: 1, build: 1, acc: 1, group: null, parts: {} };
HERO.build3d = () => {
  const A = HERO, race = RACES.find(r => r.id === A.race), skin = new THREE.Color(A.skin), g = new THREE.Group(), P = A.parts = {};
  const bw = .34 * A.build * (A.gender === 'm' ? 1.12 : 1), box = (geo, col, o = .02) => R.mesh(geo, col, o);
  const body = box(new THREE.CapsuleGeometry(bw, .55, 6, 12), A.outfit); body.position.y = 1.0; g.add(body); P.body = body;
  const skirt = box(new THREE.CylinderGeometry(bw * .9, bw * 1.5, .4, 12), new THREE.Color(A.outfit).multiplyScalar(.75)); skirt.position.y = .66; g.add(skirt);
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
  if (A.acc) { const ribbon = box(new THREE.TorusGeometry(.1, .035, 6, 12), 0xff4a6a); ribbon.position.set(.22, .3, .12); ribbon.rotation.y = 1; head.add(ribbon); }
  if (race.tail) { const tail = box(new THREE.ConeGeometry(.13, .8, 8), race.horns ? new THREE.Color(A.skin).multiplyScalar(.8) : hc); tail.position.set(0, .55, -.4); tail.rotation.x = -1.1; g.add(tail); P.tail = tail; }
  g.scale.setScalar(A.height); g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
};
HERO.rebuild = () => {
  const pos = HERO.group ? HERO.group.position.clone() : new THREE.Vector3(), rot = HERO.group ? HERO.group.rotation.y : 0;
  if (HERO.group) R.scene.remove(HERO.group);
  HERO.group = HERO.build3d(); HERO.group.position.copy(pos); HERO.group.rotation.y = rot; R.scene.add(HERO.group);
};
HERO.stats = () => { const r = RACES.find(x => x.id === HERO.race), c = CLASSES.find(x => x.id === HERO.cls), s = { STR: 5, DEX: 5, INT: 5, VIT: 5, LCK: 5 }; for (const o of [r.st, c.st]) for (const k in o) s[k] += o[k]; return s; };
