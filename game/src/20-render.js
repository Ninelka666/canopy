// STAGE 1 / render: three.js toon (cel) shading, outlines, sky, lights, fog
const R = { scene: null, camera: null, renderer: null, sun: null, hemi: null };
R.toonGrad = (() => { const t = new THREE.DataTexture(new Uint8Array([70, 130, 200, 255]), 4, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
R.toon = (color, extra) => new THREE.MeshToonMaterial({ color, gradientMap: R.toonGrad, ...extra });
R.outlineMat = (th = .025) => { const m = new THREE.MeshBasicMaterial({ color: 0x1a1030, side: THREE.BackSide }); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normalize(normal) * ' + th.toFixed(4) + ';'); }; return m; };
R.mesh = (geo, color, outline = .02) => { const m = new THREE.Mesh(geo, R.toon(color)); m.castShadow = true; if (outline) { const o = new THREE.Mesh(geo, R.outlineMat(outline)); m.add(o); } return m; };
G.use('render', {
  init() {
    const cv = document.getElementById('c');
    R.renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: true });
    R.renderer.setPixelRatio(G.dens); R.renderer.setSize(G.W, G.H, false);
    R.renderer.shadowMap.enabled = true; R.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    R.renderer.outputEncoding = THREE.sRGBEncoding;
    R.scene = new THREE.Scene();
    R.camera = new THREE.PerspectiveCamera(50, G.W / G.H, .1, 400);
    R.hemi = new THREE.HemisphereLight(0xffffff, 0x556677, .6); R.scene.add(R.hemi);
    R.sun = new THREE.DirectionalLight(0xfff0d8, .8); R.sun.position.set(30, 50, 20); R.sun.castShadow = true;
    R.sun.shadow.mapSize.set(2048, 2048); const c = R.sun.shadow.camera; c.left = c.bottom = -45; c.right = c.top = 45; c.near = 1; c.far = 140;
    R.scene.add(R.sun, R.sun.target);
  },
  render() { R.renderer.render(R.scene, R.camera); }
});
