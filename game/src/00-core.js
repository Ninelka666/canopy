// STAGE 1 / core: module registry, seeded RNG, input, fixed-step loop (exactly 1/60 s)
const DT = 1 / 60;
const G = { modules: [], t: 0, frame: 0, W: 1920, H: 1080, dens: 1, mode: 'PLAY', keys: {}, running: false, state: 'menu', drag: 0 };
G.use = (name, m) => { G.modules.push({ name, ...m }); };
G.hash = (...a) => { let h = 2166136261; for (const v of a) { h ^= (v | 0) + 0x9e3779b9; h = Math.imul(h ^ (h >>> 15), 2246822507); h ^= h >>> 13; } return h >>> 0; };
G.rngFrom = seed => () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
addEventListener('keydown', e => { G.keys[e.code] = true; if (G.state === 'play' && /^(Arrow|Space)/.test(e.code)) e.preventDefault(); });
addEventListener('keyup', e => { G.keys[e.code] = false; });
addEventListener('mousemove', e => { if (G.drag && G.state !== 'menu') G.camYaw -= e.movementX * .005, G.camPitch = Math.max(.1, Math.min(1.2, G.camPitch + e.movementY * .004)); });
// LMB = attack (hold to chain), RMB drag = orbit camera, MMB = special
addEventListener('mousedown', e => { if (e.target.id !== 'c') return; if (e.button === 0) G.keys.Mouse0 = true; if (e.button === 2) G.drag = 1; if (e.button === 1) { G.keys.Mouse1 = true; e.preventDefault(); } });
addEventListener('mouseup', e => { if (e.button === 0) G.keys.Mouse0 = false; if (e.button === 2) G.drag = 0; if (e.button === 1) G.keys.Mouse1 = false; });
addEventListener('contextmenu', e => { if (e.target.id === 'c') e.preventDefault(); });
addEventListener('blur', () => { G.keys.Mouse0 = G.keys.Mouse1 = false; G.drag = 0; });
G.DAY = 60; G.isNight = () => Math.sin(((G.t / G.DAY) % 1) * Math.PI * 2) < -.15;
G.camYaw = 0; G.camPitch = .45; G.camDist = 7;
G.update = () => { for (const m of G.modules) m.update && m.update(DT); G.t += DT; G.frame++; };
