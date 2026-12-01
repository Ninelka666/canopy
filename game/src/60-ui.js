// STAGE 1 / ui: character creator (race, class, appearance) and HUD. All text is English.
const UI = {};
const $ = id => document.getElementById(id);
UI.sel = (id, label, items, key) => `<label>${label}<select id="${id}">${items.map(i => `<option value="${i.id}" ${i.locked ? 'disabled' : ''}>${i.name}${i.locked ? ' [LOCKED: ' + i.locked + ']' : ''}</option>`).join('')}</select></label>`;
UI.buildCreator = () => {
  const hs = ['Short', 'Twin tails', 'Ponytail', 'Long'].map((n, i) => ({ id: i, name: n }));
  $('creator').innerHTML = `<h2>CREATE YOUR HERO</h2>
  <label>Name<input id="cName" value="${HERO.name}" maxlength="16"></label>
  ${UI.sel('cRace', 'Race', RACES)}${UI.sel('cCls', 'Class', CLASSES)}
  <label>Body<select id="cGender"><option value="f">Feminine</option><option value="m">Masculine</option></select></label>
  ${UI.sel('cHs', 'Hairstyle', hs)}
  <div class="row"><label>Hair<input type="color" id="cHair" value="${HERO.hair}"></label><label>Eyes<input type="color" id="cEyes" value="${HERO.eyes}"></label><label>Skin<input type="color" id="cSkin" value="${HERO.skin}"></label><label>Outfit<input type="color" id="cOut" value="${HERO.outfit}"></label></div>
  <label>Height<input type="range" id="cH" min=".85" max="1.2" step=".01" value="1"></label>
  <label>Build<input type="range" id="cB" min=".8" max="1.3" step=".01" value="1"></label>
  <label><input type="checkbox" id="cAcc" checked> Accessory</label>
  <pre id="cInfo"></pre><button id="enter">ENTER THE TOWER</button>`;
  const upd = () => {
    Object.assign(HERO, { name: $('cName').value, race: $('cRace').value, cls: $('cCls').value, gender: $('cGender').value, hairStyle: +$('cHs').value, hair: $('cHair').value, eyes: $('cEyes').value, skin: $('cSkin').value, outfit: $('cOut').value, height: +$('cH').value, build: +$('cB').value, acc: $('cAcc').checked ? 1 : 0 });
    const r = RACES.find(x => x.id === HERO.race), c = CLASSES.find(x => x.id === HERO.cls), s = HERO.stats();
    $('cInfo').textContent = Object.entries(s).map(([k, v]) => k + ' ' + v).join('  ') + '\nRace passive: ' + r.passive + '\nWeakness: ' + r.weak + '\nStarting skill: ' + c.skill + ' - ' + c.desc;
    HERO.rebuild();
  };
  $('creator').querySelectorAll('input,select').forEach(e => e.addEventListener('input', upd)); upd();
  $('enter').onclick = () => { G.state = 'play'; G.camDist = 7; G.camPitch = .45; G.camYaw = 0; PL.reset(); $('creator').hidden = true; $('hud').hidden = false; $('hint').hidden = false; };
};
UI.go = (f, i) => { G.roomFloor = f; G.roomIdx = i; ROOM.load(f, i); PL.reset(); };
G.onRoom = d => { const B = BIOMES[d.biome]; $('rname').textContent = `Floor ${d.floor} / Room ${d.idx}  -  ${d.title || B.n}`; $('rinfo').textContent = `${d.types.join(' + ')}  |  Danger ${d.danger}/10  |  ${B.rule}` + (d.boss ? '  |  BOSS' : ''); };
UI.hud = () => { $('hpf').style.width = PL.hp + '%'; $('stf').style.width = PL.stamina + '%'; const d = (G.t / 120) % 1; $('clock').textContent = 'Day ' + (1 + Math.floor(G.t / 120)) + '  ' + String(Math.floor(d * 24)).padStart(2, '0') + ':' + String(Math.floor(d * 24 * 60) % 60).padStart(2, '0'); };
G.use('ui', { init() { UI.buildCreator(); UI.go(1, 1); HERO.rebuild(); G.state = 'creator'; $('creator').hidden = false; } });
