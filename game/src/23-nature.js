// STAGE 3b / nature: leaf-card foliage with spherical normals (painterly crowns), swaying grass tufts
R.timeU = { value: 0 };
G.use('nature', { update() { R.timeU.value = G.t; } });
const FOL = { cards: [] };
FOL.begin = () => { FOL.cards = []; };
// scatter leaf cards inside a sphere; shading normals point away from the crown centre
FOL.crown = (cx, cy, cz, rad, rnd, pal, count) => {
  const n = count || Math.max(6, Math.round(rad * rad * 4.2));
  for (let i = 0; i < n; i++) { let x, y, z; do { x = rnd() * 2 - 1; y = rnd() * 2 - 1; z = rnd() * 2 - 1; } while (x * x + y * y + z * z > 1); const h = (y + 1) / 2; FOL.cards.push([cx + x * rad, cy + y * rad * .85, cz + z * rad, cx, cy - rad * .2, cz, 1.25 + rnd() * .85, rnd, pal, h]); }
};
FOL.finish = g => {
  const n = FOL.cards.length; if (!n) return; const geo = new THREE.PlaneGeometry(1, 1), ctr = new Float32Array(n * 3);
  const mat = new THREE.MeshToonMaterial({ map: TEX.leaf(), alphaTest: .45, side: THREE.DoubleSide, gradientMap: R.toonGrad });
  mat.onBeforeCompile = s => {
    s.vertexShader = 'attribute vec3 aCenter;\n' + s.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\n vec3 wc = (instanceMatrix * vec4(0.,0.,0.,1.)).xyz; vNormal = normalize((viewMatrix * vec4(normalize(wc - aCenter), 0.)).xyz);');
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize(vNormal);');
  };
  const im = new THREE.InstancedMesh(geo, mat, n), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), p = new THREE.Vector3(), c = new THREE.Color(), lo = new THREE.Color(), hi = new THREE.Color();
  FOL.cards.forEach((k, i) => { const r = G.rngFrom(i * 977 + 13); e.set(r() * 6.28, r() * 6.28, r() * 6.28); q.setFromEuler(e); const s = k[6]; sc.set(s, s, s); p.set(k[0], k[1], k[2]); m.compose(p, q, sc); im.setMatrixAt(i, m);
    lo.set(k[8][0]); hi.set(k[8][1]); c.copy(lo).lerp(hi, Math.min(1, k[9] * 1.1 + (r() - .5) * .35)); im.setColorAt(i, c); ctr.set([k[3], k[4], k[5]], i * 3); });
  geo.setAttribute('aCenter', new THREE.InstancedBufferAttribute(ctr, 3)); im.castShadow = true; im.frustumCulled = false;
  im.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: mat.map, alphaTest: .45 }); g.add(im); FOL.cards = [];
};
// grass tufts: two crossed quads, wind sway, upward normals
const GRS = {};
GRS.geo = () => { const a = new THREE.PlaneGeometry(1, 1).translate(0, .5, 0), b = new THREE.PlaneGeometry(1, 1).translate(0, .5, 0).rotateY(Math.PI / 2), g = new THREE.BufferGeometry(); const cat = (k, sz) => { const o = new Float32Array(a.attributes[k].array.length * 2); o.set(a.attributes[k].array); o.set(b.attributes[k].array, a.attributes[k].array.length); g.setAttribute(k, new THREE.BufferAttribute(o, sz)); }; cat('position', 3); cat('normal', 3); cat('uv', 2); const idx = Array.from(a.index.array); g.setIndex([...idx, ...idx.map(i => i + 4)]); return g; };
GRS.build = (g, rnd, count, ok, cols = [0x3f9a3a, 0x8ad055]) => {
  const mat = new THREE.MeshToonMaterial({ map: TEX.blade(), alphaTest: .5, side: THREE.DoubleSide, gradientMap: R.toonGrad });
  mat.onBeforeCompile = s => {
    s.uniforms.uTime = R.timeU; s.vertexShader = 'uniform float uTime;\n' + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = vec3(position); transformed.x += sin(uTime * 1.8 + (instanceMatrix[3].x + instanceMatrix[3].z) * .6) * .16 * position.y; transformed.z += cos(uTime * 1.5 + instanceMatrix[3].x * .5) * .1 * position.y;').replace('#include <fog_vertex>', '#include <fog_vertex>\n vNormal = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz);');
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize(vNormal);');
  };
  const im = new THREE.InstancedMesh(GRS.geo(), mat, count), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color(), a = new THREE.Color(cols[0]), b = new THREE.Color(cols[1]); let k = 0;
  const S = ROOM.size * .95; for (let i = 0; i < count * 2 && k < count; i++) { const x = (rnd() * 2 - 1) * S, z = (rnd() * 2 - 1) * S; if (!ok(x, z)) continue; const s = .7 + rnd() * .9; e.set(0, rnd() * 6.28, 0); q.setFromEuler(e); m.compose(new THREE.Vector3(x, ROOM.height(x, z) - .05, z), q, new THREE.Vector3(s * 1.1, s * .9, s * 1.1)); im.setMatrixAt(k, m); c.copy(a).lerp(b, rnd()); im.setColorAt(k, c); k++; }
  im.count = k; im.frustumCulled = false; g.add(im); return im;
};
