// STAGE 3b / post-processing: MSAA scene target, bloom, filmic color grade, vignette
const POST = { ok: false };
G.use('post', {
  init() {
    try {
      const w = Math.round(G.W * G.dens), h = Math.round(G.H * G.dens), o = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat };
      POST.scene = new THREE.WebGLRenderTarget(w, h, { ...o, samples: 4 }); POST.scene.depthBuffer = true;
      const hw = w >> 1, hh = h >> 1; POST.a = new THREE.WebGLRenderTarget(hw, hh, o); POST.b = new THREE.WebGLRenderTarget(hw, hh, o); POST.c = new THREE.WebGLRenderTarget(hw >> 1, hh >> 1, o); POST.d = new THREE.WebGLRenderTarget(hw >> 1, hh >> 1, o);
      const vs = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
      const mat = (fs, u) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: vs, fragmentShader: fs, depthTest: false, depthWrite: false });
      POST.bright = mat('uniform sampler2D t; varying vec2 vUv; void main(){ vec3 c = texture2D(t, vUv).rgb; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(.86, 1.15, l), 1.); }', { t: { value: null } });
      POST.blur = mat('uniform sampler2D t; uniform vec2 d; varying vec2 vUv; void main(){ vec3 s = texture2D(t, vUv).rgb * .227; s += (texture2D(t, vUv + d * 1.38).rgb + texture2D(t, vUv - d * 1.38).rgb) * .316; s += (texture2D(t, vUv + d * 3.23).rgb + texture2D(t, vUv - d * 3.23).rgb) * .070; gl_FragColor = vec4(s, 1.); }', { t: { value: null }, d: { value: new THREE.Vector2() } });
      POST.comp = mat(`uniform sampler2D t; uniform sampler2D b1; uniform sampler2D b2; varying vec2 vUv;
        void main(){ vec3 c = texture2D(t, vUv).rgb; vec3 bl = texture2D(b1, vUv).rgb * .32 + texture2D(b2, vUv).rgb * .45; c += bl;
          vec3 a = (c * (2.51 * c + .03)) / (c * (2.43 * c + .59) + .14); c = mix(c, a, .3);
          float l = dot(c, vec3(.299, .587, .114)); c = mix(vec3(l), c, 1.2); c = (c - .5) * 1.07 + .5;
          c = mix(c, c * vec3(1.04, 1.0, .93), smoothstep(.45, 1., l)); c += (1. - smoothstep(0., .5, l)) * vec3(-.012, .0, .035);
          float v = smoothstep(1.15, .3, length(vUv - .5) * 1.3); c *= mix(.76, 1., v); gl_FragColor = vec4(clamp(c, 0., 1.), 1.); }`, { t: { value: null }, b1: { value: null }, b2: { value: null } });
      POST.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), POST.bright); POST.quad.frustumCulled = false; POST.qs = new THREE.Scene(); POST.qs.add(POST.quad); POST.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); POST.ok = true;
    } catch (e) { POST.ok = false; console.warn('post disabled', e); }
  }
});
POST.pass = (m, target) => { POST.quad.material = m; R.renderer.setRenderTarget(target); R.renderer.render(POST.qs, POST.cam); };
POST.render = () => {
  if (!POST.ok) return R.renderer.render(R.scene, R.camera);
  const r = R.renderer; r.setRenderTarget(POST.scene); r.render(R.scene, R.camera);
  POST.bright.uniforms.t.value = POST.scene.texture; POST.pass(POST.bright, POST.a);
  const bl = (src, tmp, dst, k) => { POST.blur.uniforms.t.value = src.texture; POST.blur.uniforms.d.value.set(k / src.width, 0); POST.pass(POST.blur, tmp); POST.blur.uniforms.t.value = tmp.texture; POST.blur.uniforms.d.value.set(0, k / tmp.height); POST.pass(POST.blur, dst); };
  bl(POST.a, POST.b, POST.a, 1.2); bl(POST.a, POST.b, POST.a, 1.8);
  bl(POST.a, POST.c, POST.d, 1.4); bl(POST.d, POST.c, POST.d, 1.8);
  POST.comp.uniforms.t.value = POST.scene.texture; POST.comp.uniforms.b1.value = POST.a.texture; POST.comp.uniforms.b2.value = POST.d.texture; POST.pass(POST.comp, null);
};
