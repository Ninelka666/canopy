// STAGE 2 / interact: gathering, inventory, XP, karma/reputation, quest engine (gather, hunt, boss, deliver, explore, hidden), dialogue, trading, portal gate
const INV = { herb: 0, mushroom: 0, crystal: 0, coins: 20, salve: 1 };
const PROG = { lvl: 1, xp: 0, karma: 0, rep: 0, q: {}, count: 0, unlocked: false, chests: {} };
const GATE = 10;
const Q = {
  herb: { t: 'Herb Gathering', giver: 'elder', kind: 'gather', need: { herb: 5 }, coins: 40, xp: 40, req: [], offer: 'Welcome, traveler. The Tower woke the old grove and my potions are running low.\nBring me 5 Moonherbs (purple flowers).', ready: 'Wonderful, these are fresh!' },
  treasure: { t: 'Treasures of the Grove', giver: 'elder', kind: 'gather', need: { mushroom: 3, crystal: 2 }, coins: 90, xp: 90, choice: 1, req: ['herb'], offer: 'The village shrine needs 3 Sunshrooms (orange) and 2 Aether Crystals (blue). Search the plateau and the fields.', ready: 'You found them! The shrine will shine again.\nThe village is poor. Will you donate half your reward?' },
  letter: { t: "Lyra's Letter", giver: 'elder', kind: 'deliver', to: 'merchant', coins: 35, xp: 35, req: ['herb'], offer: 'Take this sealed letter to Merchant Tobin at the market stall. Do not open it.' },
  tower: { t: 'Eyes on the Watchtower', giver: 'elder', kind: 'reach', at: 'tower', label: 'the Watchtower', coins: 75, xp: 80, req: ['letter'], offer: 'Scout the old Watchtower on the northern plateau (a golden beam will mark it) and report what you see.', ready: 'So the tower still stands. Good news.' },
  cave: { t: 'The Whispering Cave', giver: 'elder', kind: 'reach', at: 'cave', label: 'the Whispering Cave', coins: 90, xp: 100, req: ['tower'], offer: 'Far to the north-east lies a cave that hums with blue light. Find it (a golden beam will mark it) and come back.', ready: 'Aether crystals everywhere... then the stories are true.' },
  slime: { t: 'Slime Trouble', giver: 'guard', kind: 'kill', mon: ['slime'], n: 6, coins: 50, xp: 60, req: [], offer: 'Slimes in the southern fields are eating the crops. Defeat 6 of them.\nTip: fire magic burns them (WEAK!).', ready: 'The fields are safer. Take your pay.' },
  wolf: { t: 'Wolf Pack', giver: 'guard', kind: 'kill', mon: ['wolf'], n: 5, coins: 75, xp: 85, req: ['slime'], offer: 'A wolf pack hunts our travelers in the south. Kill 5 wolves. They are fast, so use your dodge roll (Space).', ready: 'Five wolves down. You fight well.' },
  goblin: { t: 'Clear the Goblin Camp', giver: 'guard', kind: 'kill', mon: ['goblin', 'chief'], n: 8, coins: 120, xp: 140, req: ['wolf'], offer: 'Goblins raided a cart. Their camp is to the EAST. Slay 8 goblins, their Chief is tough. Block with B, strike with J, and use K for your special.', ready: 'The camp is broken! The village owes you.' },
  skeleton: { t: 'Restless Bones', giver: 'guard', kind: 'kill', mon: ['skeleton'], n: 5, coins: 110, xp: 130, req: ['goblin'], offer: 'Skeletons rise in the western ruins. Destroy 5. Light magic and holy strikes work best.', ready: 'May they rest in peace.' },
  boss: { t: 'The Grove Guardian', giver: 'guard', kind: 'kill', mon: ['boss'], n: 1, coins: 300, xp: 320, req: ['skeleton'], offer: 'Far north on the plateau sleeps the Grove Guardian, an ancient treant. It slams the ground and charges. When hurt it calls slimes. Beat it and you are a hero.', ready: 'You felled the Guardian! Legends will be told.' },
  d_gather: { t: 'Daily: Bountiful Harvest', giver: 'elder', kind: 'gather', need: { herb: 8 }, coins: 60, xp: 50, daily: 1, req: [], offer: 'A new day, a new order! The healers need 8 Moonherbs. This returns every day.', ready: 'Perfect, the healers will be glad.' },
  d_hunt: { t: 'Daily: Patrol', giver: 'guard', kind: 'kill', mon: 'any', n: 5, coins: 70, xp: 70, daily: 1, req: [], offer: 'Patrol the wilds today: defeat any 5 monsters. New orders every day.', ready: 'Good patrol. Here is your coin.' },
  chests: { t: "Treasure Hunter's Trail", hidden: 1, kind: 'chests', n: 3, coins: 220, xp: 220, item: 'charm' },
  mira: { t: "Mira's Locket", hidden: 1, kind: 'locket', coins: 130, xp: 160, karma: 3 },
  slab: { t: 'The Sealed Slab', hidden: 1, kind: 'secret', coins: 160, xp: 260, item: 'blade' },
};
const ITEMTXT = { heart: 'Guardian Heart (+20 max HP)', charm: "Wanderer's Charm (+crit)", blade: 'Moonlit Blade (+25% dmg)', key: 'Old Key', letter: "Lyra's Letter", locket: "Mira's Locket" };
const day = () => Math.floor(G.t / G.DAY);
function toast(m) { const t = $('toast'); t.textContent = m; t.style.opacity = 1; clearTimeout(toast.h); toast.h = setTimeout(() => t.style.opacity = 0, 3000); }
function addXp(n) { PROG.xp += n; while (PROG.xp >= PROG.lvl * 30) { PROG.xp -= PROG.lvl * 30; PROG.lvl++; PL.hp = PL.maxhp; toast('LEVEL UP! You are level ' + PROG.lvl); } }
function dlg(name, text, btns) { G.state = 'dialog'; const d = $('dlg'); d.hidden = false; d.innerHTML = `<b>${name}</b><p>${text}</p>`; for (const b of btns) { const e = document.createElement('button'); e.textContent = b.label; e.onclick = b.fn; d.appendChild(e); } }
function closeDlg() { $('dlg').hidden = true; if (G.state === 'dialog') G.state = 'play'; }
function state(id) { const s = PROG.q[id]; if (!s) return 'none'; if (s.s === 'done') return Q[id].daily && s.day !== day() ? 'none' : 'done'; return s.s; }
const avail = id => !Q[id].hidden && state(id) === 'none' && Q[id].req.every(r => state(r) === 'done');
function isReady(id) { const q = Q[id], s = PROG.q[id]; if (state(id) !== 'active') return false; if (q.kind === 'gather') return Object.entries(q.need).every(([k, v]) => INV[k] >= v); if (q.kind === 'kill') return s.n >= q.n; if (q.kind === 'reach') return !!s.reached; return false; }
function prog(id) { const q = Q[id], s = PROG.q[id] || {}; if (q.kind === 'gather') return Object.entries(q.need).map(([k, v]) => `${GK[k].n} ${Math.min(INV[k], v)}/${v}`).join(', '); if (q.kind === 'kill') return `${q.mon === 'any' ? 'Monsters' : q.mon[0] === 'goblin' ? 'Goblins' : q.mon[0] === 'boss' ? 'Guardian' : q.mon[0] + 's'} ${Math.min(s.n || 0, q.n)}/${q.n}`; if (q.kind === 'reach') return s.reached ? 'Report back' : 'Find ' + q.label; if (q.kind === 'deliver') return 'Deliver to Merchant Tobin'; if (q.kind === 'chests') return `Hidden chests ${Object.keys(PROG.chests).filter(k => k !== 'secret').length}/3`; if (q.kind === 'locket') return INV.locket ? 'Return the locket to Mira (night)' : "Find Mira's Locket"; if (q.kind === 'secret') return INV.key ? 'Find the lock that fits the Old Key' : 'Find the key'; return ''; }
function accept(id) { PROG.q[id] = { s: 'active', n: 0, day: day() }; if (Q[id].kind === 'deliver') INV.letter = 1; closeDlg(); toast('Quest accepted: ' + Q[id].t); }
function complete(id, donate) {
  const q = Q[id]; if (q.kind === 'gather') for (const k in q.need) INV[k] -= q.need[k]; if (q.kind === 'deliver') INV.letter = 0;
  const c = Math.round(q.coins * (donate ? .5 : 1)); INV.coins += c; addXp(q.xp); if (q.item) { INV[q.item] = 1; } if (q.karma) PROG.karma += q.karma;
  if (q.choice) { PROG.karma += donate ? 5 : -2; PROG.rep += donate ? 15 : 3; } else PROG.rep += 2;
  PROG.q[id] = { s: 'done', day: day() }; PROG.count++; let m = `Quest complete: ${q.t}  +${c} coins, +${q.xp} XP`; if (q.item) m += `  |  ${ITEMTXT[q.item]}`; if (q.choice) m += donate ? '  |  Karma +5' : '  |  Karma -2'; toast(m); closeDlg();
  if (!PROG.unlocked && PROG.count >= GATE) { PROG.unlocked = true; setTimeout(() => toast('The Tower portal awakens! (' + PROG.count + ' quests done) Step into the glowing ring and press F.'), 3200); }
}
const QUEST = {
  onKill(type) { for (const id in Q) { const q = Q[id]; if (q.kind !== 'kill' || state(id) !== 'active') continue; if (q.mon === 'any' || q.mon.includes(type)) { const s = PROG.q[id]; if (s.n < q.n && ++s.n >= q.n) toast(`Objective complete: ${q.t}. Report to ${q.giver === 'guard' ? 'Captain Rowan' : 'Elder Lyra'}`); } } },
  openChest(id) { if (PROG.chests[id]) return; PROG.chests[id] = 1; const c = 30 + (G.hash(id.length, 5) % 40); INV.coins += c; toast(`Hidden chest found! +${c} coins`);
    if (!PROG.q.chests) { PROG.q.chests = { s: 'active' }; setTimeout(() => toast("Hidden quest discovered: Treasure Hunter's Trail (find 3 chests)"), 3300); }
    if (Object.keys(PROG.chests).filter(k => k !== 'secret').length >= 3 && state('chests') === 'active') complete('chests'); },
  hollow() { INV.key = 1; if (!PROG.q.slab) PROG.q.slab = { s: 'active' }; toast('You found an Old Key in the hollow! Hidden quest: The Sealed Slab'); },
  slab() { if (!INV.key) return dlg('Glowing slab', 'Ancient runes cover the stone. There is a keyhole, but you have no key.\nSomething in the world must hold it.', [{ label: 'Step back', fn: closeDlg }]); closeDlg(); PL.x = 500; PL.z = 8; PL.secret = 1; toast('The slab opens, a hidden passage leads to a secret room!'); },
  secretChest() { INV.blade = 1; complete('slab'); },
};
const RUMORS = ['They say the northern plateau holds a golden watchtower. Climb the stairs in the village centre.', 'A giant old tree west of the plateau hums at night. Check it for a glowing hollow.', 'In the western ruins stands a slab with a keyhole. What fits it, I wonder?', 'Three treasure chests are hidden: behind the watchtower, by the southern pond, and at the back of the ruins.', 'A ghost girl wanders the western ruins, but only at night.', 'Wolves roam the south, goblins camp in the east, skeletons haunt the ruins, and the Guardian sleeps far north.'];
let rumor = 0;
function giverTalk(role, name) {
  const ids = Object.keys(Q).filter(id => Q[id].giver === role), ready = ids.filter(isReady), av = ids.filter(avail), act = ids.filter(id => state(id) === 'active' && !isReady(id)), btns = [];
  let text = role === 'elder' ? 'The grove listens to those who help it.' : 'Stay sharp out there. Monsters do not rest.';
  if (act.length) text += '\n\nIn progress:\n' + act.map(id => ' - ' + Q[id].t + ': ' + prog(id)).join('\n');
  if (!ready.length && !av.length && !act.length) text += '\nNothing more for now. Come back tomorrow for new orders.';
  for (const id of ready) btns.push({ label: 'Report: ' + Q[id].t, fn: () => Q[id].choice ? dlg(name, Q[id].ready, [{ label: 'Keep the full reward', fn: () => complete(id, 0) }, { label: 'Donate half to the village', fn: () => complete(id, 1) }]) : dlg(name, Q[id].ready + `\n\nReward: ${Q[id].coins} coins, ${Q[id].xp} XP`, [{ label: 'Accept reward', fn: () => complete(id) }]) });
  for (const id of av.slice(0, 3)) btns.push({ label: 'Quest: ' + Q[id].t, fn: () => dlg(name, Q[id].offer + `\n\nReward: ${Q[id].coins} coins, ${Q[id].xp} XP`, [{ label: 'Accept', fn: () => accept(id) }, { label: 'Not now', fn: closeDlg }]) });
  btns.push({ label: 'Leave', fn: closeDlg }); dlg(name, text, btns);
}
const price = k => Math.max(1, Math.round(GK[k].price * (.8 + .4 * ((G.hash(day(), k.length * 7) % 100) / 100))));
function merchantTalk(msg) {
  const N = 'Merchant Tobin', btns = [];
  if (state('letter') === 'active') btns.push({ label: "Deliver Lyra's letter", fn: () => { complete('letter'); } });
  for (const k in GK) if (INV[k] > 0) btns.push({ label: `Sell all ${GK[k].n} (${INV[k]}) for ${INV[k] * price(k)}`, fn: () => { INV.coins += INV[k] * price(k); INV[k] = 0; merchantTalk('Pleasure doing business!'); } });
  btns.push({ label: 'Buy Healing Salve (15)', fn: () => { if (INV.coins >= 15) { INV.coins -= 15; INV.salve++; merchantTalk('A fine salve. Press H to use it.'); } else merchantTalk('Not enough coins.'); } });
  btns.push({ label: 'Ask for rumors', fn: () => merchantTalk('"' + RUMORS[rumor++ % RUMORS.length] + '"') }); btns.push({ label: 'Leave', fn: closeDlg });
  dlg(N, (msg || 'Fresh prices today! They change every day.') + `\n\nCoins: ${INV.coins}  |  Today: Moonherb ${price('herb')}, Sunshroom ${price('mushroom')}, Crystal ${price('crystal')}`, btns);
}
function ghostTalk() {
  const N = 'Mira (ghost)', st = state('mira');
  if (st === 'none') return dlg(N, "...you can see me? Long ago I lost my locket near the southern pond. It is all I have left. Will you bring it back? Only at night can I be seen.", [{ label: 'I will find it', fn: () => { PROG.q.mira = { s: 'active' }; closeDlg(); toast("Hidden quest discovered: Mira's Locket"); } }, { label: 'Not now', fn: closeDlg }]);
  if (INV.locket) return dlg(N, 'My locket! Thank you... may the grove bless you.', [{ label: 'Return the locket', fn: () => { INV.locket = 0; complete('mira'); } }]);
  dlg(N, 'Please find my locket. It lies near the southern pond.', [{ label: 'Leave', fn: closeDlg }]);
}
function portalTalk() {
  if (!PROG.unlocked) return dlg('Sealed portal', `The portal ring is sealed. It answers only to a hero who has completed ${GATE} quests.\nQuests completed: ${PROG.count}/${GATE}`, [{ label: 'Step back', fn: closeDlg }]);
  const go = (f, i) => () => { closeDlg(); UI.go(f, i); toast(`Floor ${f} / Room ${i}`); }, f = G.roomFloor, i = G.roomIdx;
  dlg('Tower portal', `Floor ${f}, Room ${i}. Choose a destination:`, [{ label: 'Return to Lyrenvale (1-1)', fn: go(1, 1) }, { label: 'Next room', fn: go(f, i % TOWER.rooms + 1) }, { label: 'Previous room', fn: go(f, (i + TOWER.rooms - 2) % TOWER.rooms + 1) }, { label: 'Next floor', fn: go(Math.min(TOWER.floors, f + 1), 1) }, { label: 'Previous floor', fn: go(Math.max(1, f - 1), 1) }, { label: 'Close', fn: closeDlg }]);
}
let near = null;
G.use('interact', {
  update(dt) {
    const play = G.state === 'play'; near = null; let bd = 1e9; const cand = (d, o) => { if (d < bd) { bd = d; near = o; } };
    for (const e of VIL.gath) { if (!e.alive) { if (G.t > e.t) { e.alive = true; e.mesh.visible = true; } continue; } e.mesh.rotation.y = G.t * .8 + e.x; e.mesh.position.y = ROOM.height(e.x, e.z) + (e.kind === 'crystal' ? Math.sin(G.t * 2 + e.x) * .12 : 0); const d = Math.hypot(PL.x - e.x, PL.z - e.z); if (play && d < 2.4) cand(d, { label: 'Gather ' + GK[e.kind].n, fn: () => { e.alive = false; e.mesh.visible = false; e.t = G.t + 50; INV[e.kind]++; addXp(GK[e.kind].xp); toast('+1 ' + GK[e.kind].n); } }); }
    for (const n of VIL.npcs) {
      const d = Math.hypot(PL.x - n.x, PL.z - n.z); if (d < 9 && n.mesh.visible) n.mesh.rotation.y = Math.atan2(PL.x - n.x, PL.z - n.z); animate(0, n.a.parts);
      const ids = n.role === 'elder' || n.role === 'guard' ? Object.keys(Q).filter(id => Q[id].giver === n.role) : []; n.mark.visible = ids.some(id => avail(id) || isReady(id)); n.mark.position.set(n.x, n.y + 3.6 + Math.sin(G.t * 3) * .2, n.z);
      if (play && d < 3.2 && n.mesh.visible) cand(d - 100, { label: 'Talk to ' + n.name, fn: () => n.role === 'elder' ? giverTalk('elder', 'Elder Lyra') : n.role === 'guard' ? giverTalk('guard', 'Captain Rowan') : n.role === 'ghost' ? ghostTalk() : merchantTalk() });
    }
    for (const a of VIL.act) { const l = a.label(); if (a.mesh) a.mesh.visible = l !== null || !!PROG.chests[a.id]; if (play && l !== null && Math.hypot(PL.x - a.x, PL.z - a.z) < a.r && (PL.secret ? a.x > 400 : a.x < 400)) cand(Math.hypot(PL.x - a.x, PL.z - a.z) - 50, { label: l, fn: a.fn }); }
    if (ROOM.ring) { const rp = ROOM.ring.position, d = Math.hypot(PL.x - rp.x, PL.z - rp.z), ok = PROG.unlocked; ROOM.ring.material.color.setHex(ok ? 0x7ad8ff : 0x9a7070); ROOM.ring.material.emissive.setHex(ok ? 0x4ab0ff : 0x401010); if (play && d < 3.2) cand(d - 50, { label: ok ? 'Use the Tower portal' : `Sealed portal (${PROG.count}/${GATE} quests)`, fn: portalTalk }); }
    for (const id of ['tower', 'cave']) { const q = Q[id], b = VIL.beacons[q.at]; if (b) b.visible = state(id) === 'active' && !PROG.q[id].reached; if (state(id) === 'active' && !PROG.q[id].reached && ROOM.village) { const P = POI[q.at]; if (Math.hypot(PL.x - P.x, PL.z - P.z) < 9) { PROG.q[id].reached = true; toast(`Discovered: ${q.label}. Return to Elder Lyra.`); } } }
    $('prompt').hidden = !near || G.state !== 'play'; if (near) $('prompt').textContent = '[F] ' + near.label;
    if (play && G.keyPressed('KeyF')) { if (near) near.fn(); } else if (!play) G.keyPressed('KeyF');
    if (G.state === 'play' || G.state === 'dialog') {
      $('inv').hidden = $('quest').hidden = false;
      const keyItems = ['heart', 'charm', 'blade', 'key', 'letter', 'locket'].filter(k => INV[k]).map(k => ITEMTXT[k]).join(', ');
      $('inv').textContent = `${HERO.name}   Lv ${PROG.lvl}   XP ${PROG.xp}/${PROG.lvl * 30}\nHP ${Math.ceil(PL.hp)}/${PL.maxhp}   Coins ${INV.coins}   Salves ${INV.salve}\nMoonherb ${INV.herb}  Sunshroom ${INV.mushroom}  Crystal ${INV.crystal}\nKarma ${PROG.karma}   Village rep ${PROG.rep}\nQuests done ${PROG.count}/${GATE}  Portal: ${PROG.unlocked ? 'OPEN' : 'sealed'}` + (keyItems ? '\nItems: ' + keyItems : '');
      const act = Object.keys(Q).filter(id => state(id) === 'active'); $('quest').textContent = act.length ? 'QUESTS\n' + act.map(id => (isReady(id) ? '[DONE] ' : '- ') + Q[id].t + ': ' + (isReady(id) ? 'report back' : prog(id))).join('\n') : 'No active quests.\nTalk to Elder Lyra and Captain Rowan.';
    }
  }
});
