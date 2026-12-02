// STAGE 1 / ui: character creator (race, class, appearance) and HUD. All text is English.
const UI = {};
const PRESETS = [
  { name: 'Kaito', race: 'human', cls: 'warrior', gender: 'm', hs: 4, hair: '#2a2a3a', eyes: '#ff9a3a', skin: '#f6cfae', outfit: '#c03a3a', h: 1.02, b: 1.1 },
  { name: 'Sakura', race: 'human', cls: 'mage', gender: 'f', hs: 1, hair: '#ff7ab8', eyes: '#b070ff', skin: '#ffd9c0', outfit: '#7a3ae0', h: 1, b: .95 },
  { name: 'Ren', race: 'elf', cls: 'archer', gender: 'm', hs: 2, hair: '#e8f0e0', eyes: '#5affc8', skin: '#fde0c8', outfit: '#2f8a4a', h: 1.08, b: .9 },
  { name: 'Yuki', race: 'dark_elf', cls: 'assassin', gender: 'f', hs: 2, hair: '#a8c8ff', eyes: '#ff4a6a', skin: '#c8b0e0', outfit: '#2a2a40', h: .98, b: .9 },
  { name: 'Aria', race: 'human', cls: 'paladin', gender: 'f', hs: 3, hair: '#ffe08a', eyes: '#5ad0ff', skin: '#ffe3cf', outfit: '#e8e8f8', h: 1.04, b: 1.05 },
  { name: 'Dante', race: 'demon', cls: 'warrior', gender: 'm', hs: 4, hair: '#ff4a6a', eyes: '#ffd86a', skin: '#e8a0a0', outfit: '#3a1a4a', h: 1.1, b: 1.15 },
  { name: 'Fenn', race: 'beastkin', cls: 'druid', gender: 'f', hs: 5, hair: '#c88a4a', eyes: '#b8ff6a', skin: '#f4d0b0', outfit: '#5a9a3a', h: .95, b: 1 },
  { name: 'Gorim', race: 'dwarf', cls: 'engineer', gender: 'm', hs: 0, hair: '#c86a2a', eyes: '#5a3a1a', skin: '#f0c0a0', outfit: '#c89a3a', h: .88, b: 1.25 },
];
const $ = id => document.getElementById(id);
UI.sel = (id, label, items, key) => `<label>${tr(label)}<select id="${id}">${items.map(i => `<option value="${i.id}" ${i.locked ? 'disabled' : ''}>${i.name}${i.locked ? ' [' + tr('LOCKED') + ': ' + i.locked + ']' : ''}</option>`).join('')}</select></label>`;
UI.buildCreator = () => {
  const hs = ['Short', 'Twin tails', 'Ponytail', 'Long', 'Spiky', 'Bob'].map((n, i) => ({ id: i, name: tr(n) }));
  $('creator').innerHTML = `<h2>${tr('CHOOSE YOUR HERO')}</h2><div id="presets">${PRESETS.map((p, i) => `<button data-i="${i}">${p.name}<small>${CLASSES.find(c => c.id === p.cls).name}</small></button>`).join('')}</div>
  <label>${tr('Name')}<input id="cName" value="${HERO.name}" maxlength="16"></label>
  ${UI.sel('cRace', 'Race', RACES)}${UI.sel('cCls', 'Class', CLASSES)}
  <label>${tr('Body')}<select id="cGender"><option value="f">${tr('Feminine')}</option><option value="m">${tr('Masculine')}</option></select></label>
  ${UI.sel('cHs', 'Hairstyle', hs)}
  <div class="row"><label>${tr('Hair')}<input type="color" id="cHair" value="${HERO.hair}"></label><label>${tr('Eyes')}<input type="color" id="cEyes" value="${HERO.eyes}"></label><label>${tr('Skin')}<input type="color" id="cSkin" value="${HERO.skin}"></label><label>${tr('Outfit')}<input type="color" id="cOut" value="${HERO.outfit}"></label></div>
  <label>${tr('Height')}<input type="range" id="cH" min=".85" max="1.2" step=".01" value="1"></label>
  <label>${tr('Build')}<input type="range" id="cB" min=".8" max="1.3" step=".01" value="1"></label>
  <label><input type="checkbox" id="cAcc" checked> ${tr('Accessory')}</label>
  <pre id="cInfo"></pre><button id="enter">${tr('ENTER THE TOWER')}</button>`;
  const upd = () => {
    Object.assign(HERO, { name: $('cName').value, race: $('cRace').value, cls: $('cCls').value, gender: $('cGender').value, hairStyle: +$('cHs').value, hair: $('cHair').value, eyes: $('cEyes').value, skin: $('cSkin').value, outfit: $('cOut').value, height: +$('cH').value, build: +$('cB').value, acc: $('cAcc').checked ? 1 : 0 });
    const r = RACES.find(x => x.id === HERO.race), c = CLASSES.find(x => x.id === HERO.cls), s = HERO.stats();
    $('cInfo').textContent = Object.entries(s).map(([k, v]) => tr(k) + ' ' + v).join('  ') + '\n' + tr('Race passive') + ': ' + r.passive + '\n' + tr('Weakness') + ': ' + r.weak + '\n' + tr('Starting skill') + ': ' + c.skill + ' - ' + c.desc;
    HERO.rebuild();
  };
  $('creator').querySelectorAll('input,select').forEach(e => e.addEventListener('input', upd));
  $('presets').querySelectorAll('button').forEach(b => b.onclick = () => { const p = PRESETS[+b.dataset.i]; const set = (id, v) => { $(id).value = v; }; set('cName', p.name); set('cRace', p.race); set('cCls', p.cls); set('cGender', p.gender); set('cHs', p.hs); set('cHair', p.hair); set('cEyes', p.eyes); set('cSkin', p.skin); set('cOut', p.outfit); set('cH', p.h); set('cB', p.b); upd(); });
  $('presets').querySelector('button').click();
  $('enter').onclick = () => { PL.reset(); UI.enter(); };
};
UI.enter = () => { G.state = 'play'; G.camDist = 7; G.camPitch = .45; G.camYaw = 0; $('creator').hidden = true; $('hud').hidden = false; $('hint').hidden = false; $('clock').hidden = false; window.__playing = true; };
UI.go = (f, i) => { G.roomFloor = f; G.roomIdx = i; ROOM.load(f, i); PL.reset(); SAVE.write(); };
G.onRoom = d => { const B = BIOMES[d.biome]; $('rname').textContent = `${tr('Floor')} ${d.floor} / ${tr('Room')} ${d.idx}  -  ${d.title ? tr(d.title) : B.n}`; $('rinfo').textContent = `${d.types.map(tr).join(' + ')}  |  ${tr('Danger')} ${d.danger}/10  |  ${B.rule}` + (d.boss ? '  |  ' + tr('BOSS') : ''); };
UI.hud = () => { $('hpf').style.width = Math.max(0, PL.hp / PL.maxhp * 100) + '%'; $('stf').style.width = PL.stamina + '%'; const d = (G.t / G.DAY) % 1; $('clock').textContent = tr('Day') + ' ' + (1 + Math.floor(G.t / G.DAY)) + '  ' + String(Math.floor(d * 24)).padStart(2, '0') + ':' + String(Math.floor(d * 24 * 60) % 60).padStart(2, '0') + '   ' + tr(SAVE.status || ''); };
G.use('ui', { init() { UI.buildCreator(); UI.go(1, 1); HERO.rebuild(); G.state = 'creator'; $('creator').hidden = false; } });
