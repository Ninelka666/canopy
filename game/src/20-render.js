// STAGE 1 / render: three.js toon (cel) shading, outlines, sky, lights, fog
const R = { scene: null, camera: null, renderer: null, sun: null, hemi: null };
R.toonGrad = (() => { const t = new THREE.DataTexture(new Uint8Array([70, 130, 200, 255]), 4, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
R.toon = (color, extra) => new THREE.MeshToonMaterial({ color, gradientMap: R.toonGrad, ...extra });
R.outlineMat = (th = .025) => { const m = new THREE.MeshBasicMaterial({ color: 0x2a1a30, side: THREE.BackSide }); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normalize(normal) * ' + th.toFixed(4) + ';'); }; return m; };
R.mesh = (geo, color, outline = .02, extra) => { const m = new THREE.Mesh(geo, R.toon(color, extra)); m.castShadow = true; if (outline) { const o = new THREE.Mesh(geo, R.outlineMat(outline)); m.add(o); } return m; };
G.use('render', {
  init() {
    const cv = document.getElementById('c');
    R.renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: true });
    R.renderer.setPixelRatio(G.dens); R.renderer.setSize(G.W, G.H, false);
    R.renderer.shadowMap.enabled = true; R.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    R.scene = new THREE.Scene();
    R.camera = new THREE.PerspectiveCamera(50, G.W / G.H, .1, 400);
    R.hemi = new THREE.HemisphereLight(0xffffff, 0x556677, .6); R.scene.add(R.hemi);
    R.sun = new THREE.DirectionalLight(0xfff0d8, .8); R.sun.position.set(30, 50, 20); R.sun.castShadow = true;
    R.sun.shadow.mapSize.set(2048, 2048); R.sun.shadow.bias = -.001; R.sun.shadow.normalBias = .06; const c = R.sun.shadow.camera; c.left = c.bottom = -45; c.right = c.top = 45; c.near = 1; c.far = 140;
    R.scene.add(R.sun, R.sun.target);
    R.skyU = { top: { value: new THREE.Color(0x3a7ae0) }, bot: { value: new THREE.Color(0xcfeaff) }, sun: { value: new THREE.Vector3(0, 1, 0) }, glow: { value: 1 } };
    R.sky = new THREE.Mesh(new THREE.SphereGeometry(300, 24, 16), new THREE.ShaderMaterial({ uniforms: R.skyU, side: THREE.BackSide, depthWrite: false, fog: false,
      vertexShader: 'varying vec3 v; void main(){ v = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: 'uniform vec3 top; uniform vec3 bot; uniform vec3 sun; uniform float glow; varying vec3 v; void main(){ vec3 c = mix(bot, top, pow(clamp(v.y,0.,1.), .5)); float d = max(dot(normalize(v), normalize(sun)), 0.); c += vec3(1.,.82,.55) * (pow(d, 12.) * .35 + pow(d, 400.) * 1.6) * glow; gl_FragColor = vec4(c, 1.); }' }));
    R.sky.renderOrder = -10; R.sky.frustumCulled = false; R.scene.add(R.sky);
    R.clouds = new THREE.Group(); const cm = new THREE.MeshToonMaterial({ color: 0xffffff, emissive: 0x7a8aa8, fog: false, gradientMap: R.toonGrad });
    for (let i = 0; i < 14; i++) { const c = new THREE.Group(), r = G.rngFrom(900 + i); for (let j = 0; j < 5; j++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(6 + r() * 6, 1), cm); b.position.set((j - 2) * 8 + r() * 4, r() * 3, r() * 6); b.scale.y = .55; c.add(b); } const a = i / 14 * 6.28; c.position.set(Math.cos(a) * 190, 55 + r() * 40, Math.sin(a) * 190); c.userData.a = a; R.clouds.add(c); }
    R.scene.add(R.clouds); R.cloudMat = cm;
  },
  update() { if (!R.clouds) return; for (const c of R.clouds.children) { const a = c.userData.a + G.t * .004; c.position.x = Math.cos(a) * 190; c.position.z = Math.sin(a) * 190; c.lookAt(0, c.position.y, 0); } },
  render() { R.sky.position.copy(R.camera.position); R.clouds.position.x = R.camera.position.x; R.clouds.position.z = R.camera.position.z; POST.render(); }
});
