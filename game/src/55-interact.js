// STAGE 2 / interact: gathering, inventory, XP, karma/reputation, quest engine (gather, hunt, boss, deliver, explore, hidden), dialogue, trading, portal gate
const INV = { coins: 20, salve: 2, bread: 2 };
const PROG = { doors: {}, lvl: 1, xp: 0, karma: 0, rep: 0, q: {}, count: 0, unlocked: false, chests: {} };
const GATE = 10;
const Q = {
  herb: { t: 'Herb Gathering', giver: 'elder', kind: 'gather', need: { moonherb: 5 }, coins: 40, xp: 40, req: [], offer: 'Welcome, traveler. The Tower woke the old grove and my potions are running low.\nBring me 5 Moonherbs (purple flowers on the meadows).', ready: 'Wonderful, these are fresh!' },
  treasure: { t: 'Treasures of the Grove', giver: 'elder', kind: 'gather', need: { sunshroom: 3, aether: 2 }, coins: 90, xp: 90, choice: 1, req: ['herb'], offer: 'The village shrine needs 3 Sunshrooms (orange) and 2 Aether Crystals (blue). Sunshrooms grow in the forest, crystals in rocky places near the cliffs and the cave.', ready: 'You found them! The shrine will shine again.\nThe village is poor. Will you donate half your reward?' },
  letter: { t: "Lyra's Letter", giver: 'elder', kind: 'deliver', to: 'merchant', coins: 35, xp: 35, req: ['herb'], offer: 'Take this sealed letter to Merchant Tobin at the market stall. Do not open it.' },
  tower: { t: 'Eyes on the Watchtower', giver: 'elder', kind: 'reach', at: 'tower', label: 'the Watchtower', coins: 75, xp: 80, req: ['letter'], offer: 'Scout the old Watchtower on the northern plateau (a golden beam will mark it) and report what you see.', ready: 'So the tower still stands. Good news.' },
  cave: { t: 'The Whispering Cave', giver: 'elder', kind: 'reach', at: 'cave', label: 'the Whispering Cave', coins: 90, xp: 100, item: 'sun_sigil', req: ['tower'], offer: 'Far to the north-east lies a cave that hums with blue light. Find it (a golden beam will mark it) and come back.', ready: 'Aether crystals everywhere... then the stories are true.' },
  slime: { t: 'Slime Trouble', giver: 'guard', kind: 'kill', mon: ['slime'], n: 6, coins: 50, xp: 60, req: [], offer: 'Slimes in the southern fields are eating the crops. Defeat 6 of them.\nTip: fire magic burns them (WEAK!).', ready: 'The fields are safer. Take your pay.' },
  wolf: { t: 'Wolf Pack', giver: 'guard', kind: 'kill', mon: ['wolf'], n: 5, coins: 75, xp: 85, req: ['slime'], offer: 'A wolf pack hunts our travelers in the south. Kill 5 wolves. They are fast, so use your dodge roll (Space).', ready: 'Five wolves down. You fight well.' },
  goblin: { t: 'Clear the Goblin Camp', giver: 'guard', kind: 'kill', mon: ['goblin', 'chief'], n: 8, coins: 120, xp: 140, req: ['wolf'], offer: 'Goblins raided a cart. Their camp is to the EAST. Slay 8 goblins, their Chief is tough. Block with B, strike with J, and use K for your special.', ready: 'The camp is broken! The village owes you.' },
  skeleton: { t: 'Restless Bones', giver: 'guard', kind: 'kill', mon: ['skeleton'], n: 5, coins: 110, xp: 130, req: ['goblin'], offer: 'Skeletons rise in the western ruins. Destroy 5. Light magic and holy strikes work best.', ready: 'May they rest in peace.' },
  boss: { t: 'The Grove Guardian', giver: 'guard', kind: 'kill', mon: ['boss'], n: 1, coins: 300, xp: 320, req: ['skeleton'], offer: 'Far north on the plateau sleeps the Grove Guardian, an ancient treant. It slams the ground and charges. When hurt it calls slimes. Beat it and you are a hero.', ready: 'You felled the Guardian! Legends will be told.' },
  d_gather: { t: 'Daily: Bountiful Harvest', giver: 'elder', kind: 'gather', need: { moonherb: 8 }, coins: 60, xp: 50, daily: 1, req: [], offer: 'A new day, a new order! The healers need 8 Moonherbs. This returns every day.', ready: 'Perfect, the healers will be glad.' },
  d_hunt: { t: 'Daily: Patrol', giver: 'guard', kind: 'kill', mon: 'any', n: 5, coins: 70, xp: 70, daily: 1, req: [], offer: 'Patrol the wilds today: defeat any 5 monsters. New orders every day.', ready: 'Good patrol. Here is your coin.' },
  bun: { t: "Mina's Sweet Buns", giver: 'baker', kind: 'gather', need: { honey: 2, wildberry: 5, hazelnut: 3 }, coins: 60, xp: 60, give: [['bread', 5]], req: [], offer: 'The festival is coming and my oven is idle! I need 2 Wild Honey, 5 Wild Berries and 3 Hazelnuts from the meadows.', ready: 'Smells wonderful already! Take some fresh bread.' },
  pie: { t: 'Pie Delivery', giver: 'baker', kind: 'deliver', pkg: 'pie', to: 'smith', coins: 30, xp: 30, req: ['bun'], offer: 'Please take this warm pie to Smith Gorn, he forgot his lunch again.' },
  d_bake: { t: 'Daily: Fresh Pies', giver: 'baker', kind: 'gather', need: { wildberry: 4, apple: 2 }, coins: 40, xp: 35, daily: 1, req: [], offer: "Today's batch needs 4 Wild Berries and 2 Forest Apples.", ready: 'Fresh pies by noon, thank you!' },
  forge: { t: "Gorn's Forge Order", giver: 'smith', kind: 'gather', need: { iron: 6, coal: 4, copper: 3 }, coins: 120, xp: 110, item: 'cog_key', req: [], offer: 'My forge is out of stock. Bring 6 Iron Ore, 4 Coal and 3 Copper Ore from the rocky places.\nI will pay well and give you a Cog Key I found in the Tower.', ready: 'Fine metal! The Tower still hides many locks. This key will open one.' },
  catch: { t: "Olav's Catch", giver: 'fisher', kind: 'gather', need: { fish: 5, shrimp: 1 }, coins: 70, xp: 70, item: 'tide_pearl', req: [], offer: 'The pond is full of fish but my back hurts. Bring 5 Pond Fish and a Glow Shrimp (press F at the pond edge).\nI will give you a Tide Pearl.', ready: 'A fine catch! This pearl opens gates in water worlds.' },
  herbs2: { t: "Faye's Rare Herbs", giver: 'herbalist', kind: 'gather', need: { frostmint: 2, dreamfern: 2, bloodroot: 2 }, coins: 100, xp: 100, give: [['potion', 3]], req: [], offer: 'I am brewing a great remedy. I need 2 Frostmint, 2 Dreamfern and 2 Bloodroot from the forest on the plateau.', ready: 'Perfect. Take these potions, you will need them.' },
  trophy: { t: "Brann's Trophies", giver: 'hunter', kind: 'gather', need: { wolfpelt: 3, wolffang: 2, gobtooth: 4 }, coins: 110, xp: 120, give: [['clover', 1]], req: ['slime'], offer: 'I trade in trophies. Bring 3 Wolf Pelts, 2 Wolf Fangs and 4 Goblin Teeth. Monsters drop them.', ready: 'Excellent trophies. Take this lucky charm.' },
  bounty: { t: 'Chief Bounty', giver: 'hunter', kind: 'kill', mon: ['chief'], n: 1, coins: 150, xp: 160, item: 'ember_core', req: ['goblin'], offer: 'The Goblin Chief still lives in the eastern camp. Kill him and I will give you an Ember Core.', ready: 'The Chief is dead! This Ember Core opens gates in fiery worlds.' },
  research: { t: "Edric's Research", giver: 'scholar', kind: 'gather', need: { spidersilk: 2, ghostcap: 1, quartz: 2 }, coins: 90, xp: 100, item: 'aether_lens', req: [], offer: 'I study the old world. Bring 2 Spider Silk and 1 Ghostcap from the western ruins, and 2 Quartz.\nI will give you an Aether Lens.', ready: 'Fascinating! This lens opens gates in space and academy worlds.' },
  lumber: { t: "Wren's Lumber", giver: 'carpenter', kind: 'gather', need: { oaklog: 6, birch: 4, resin: 2 }, coins: 80, xp: 80, give: [['leather_vest', 1]], req: [], offer: 'I am rebuilding the bridge. I need 6 Oak Logs, 4 Birch Branches and 2 Amber Resin (chop trees with F!).', ready: 'Sturdy wood! Take this vest as thanks.' },
  d_wood: { t: 'Daily: Firewood', giver: 'carpenter', kind: 'gather', need: { oaklog: 5 }, coins: 45, xp: 40, daily: 1, req: [], offer: 'I need 5 Oak Logs for today.', ready: 'Just in time, thank you!' },
  pippy: { t: "Pip's Treasure Box", giver: 'pip', kind: 'gather', need: { feather: 3, clay: 2, flint: 2 }, coins: 25, xp: 30, give: [['bread', 3]], req: [], offer: 'I am building a secret treasure box! Can you find 3 Feathers, 2 Clay and 2 Flint? Pretty please!', ready: 'Wow, you are the best! Shh, I heard the hollow of the big old tree glows at night.' },
  field: { t: 'Field Researcher', giver: 'elder', kind: 'collect', n: 15, coins: 120, xp: 120, req: ['herb'], offer: 'Study the grove. Discover 15 different resources (open the Collection in your bag with I).', ready: 'You know the grove well.' },
  naturalist: { t: 'Master Naturalist', giver: 'elder', kind: 'collect', n: 30, coins: 300, xp: 300, give: [['potion', 3]], req: ['field'], offer: 'Discover 30 different resources. The Collection tab tells you where to look.', ready: 'Few know the Tower like you.' },
  grand: { t: 'Grand Collection', giver: 'elder', kind: 'collect', n: 50, coins: 800, xp: 800, give: [['crystal_wand', 1]], req: ['naturalist'], offer: 'Discover 50 different resources. Gather, fish, chop, hunt: every kind counts.', ready: 'Legendary! Take the Crystal Wand.' },
  chests: { t: "Treasure Hunter's Trail", hidden: 1, desc: 'A trail of hidden chests. Search behind towers, at pond edges and at the back of ruins.', kind: 'chests', n: 3, coins: 220, xp: 220, item: 'charm' },
  mira: { t: "Mira's Locket", hidden: 1, desc: "Mira's ghost lost her locket near the southern pond. Find it and return it to her at night in the western ruins.", kind: 'locket', coins: 130, xp: 160, karma: 3, item: 'spirit_seed' },
  slab: { t: 'The Sealed Slab', hidden: 1, desc: 'The Old Key fits a keyhole somewhere. Look for a glowing slab in the western ruins.', kind: 'secret', coins: 160, xp: 260, item: 'blade' },
};
const ITEMTXT = { pie: "Mina's Pie",  heart: 'Guardian Heart (+20 max HP)', charm: "Wanderer's Charm (+crit)", blade: 'Moonlit Blade (+25% dmg)', key: 'Old Key', letter: "Lyra's Letter", locket: "Mira's Locket" };
const day = () => Math.floor(G.t / G.DAY);
function toast(m) { const t = $('toast'); t.textContent = tr(m); t.style.opacity = 1; clearTimeout(toast.h); toast.h = setTimeout(() => t.style.opacity = 0, 3000); }
function addXp(n) { PROG.xp += n; while (PROG.xp >= PROG.lvl * 30) { PROG.xp -= PROG.lvl * 30; PROG.lvl++; PL.hp = PL.maxhp; toast('LEVEL UP! You are level ' + PROG.lvl); } }
function dlg(name, text, btns) { G.state = 'dialog'; const d = $('dlg'); d.hidden = false; d.innerHTML = `<b>${tr(name)}</b><p>${tr(text)}</p>`; for (const b of btns) { const e = document.createElement('button'); e.textContent = tr(b.label); e.onclick = b.fn; d.appendChild(e); } }
function closeDlg() { $('dlg').hidden = true; $('shop').hidden = true; $('bag').hidden = true; if (['dialog', 'shop', 'bag'].includes(G.state)) G.state = 'play'; }
function state(id) { const s = PROG.q[id]; if (!s) return 'none'; if (s.s === 'done') return Q[id].daily && s.day !== day() ? 'none' : 'done'; return s.s; }
const avail = id => !Q[id].hidden && state(id) === 'none' && Q[id].req.every(r => state(r) === 'done');
function isReady(id) { const q = Q[id], s = PROG.q[id]; if (state(id) !== 'active') return false; if (q.kind === 'gather') return Object.entries(q.need).every(([k, v]) => INV[k] >= v); if (q.kind === 'kill') return s.n >= q.n; if (q.kind === 'reach') return !!s.reached; if (q.kind === 'collect') return foundCount() >= q.n; return false; }
function foundCount() { return Object.keys(PROG.found).filter(id => ITEMS[id] && CATS_RES.includes(ITEMS[id].cat)).length; }
function prog(id) { const q = Q[id], s = PROG.q[id] || {}; if (q.kind === 'gather') return Object.entries(q.need).map(([k, v]) => `${GK[k].n} ${Math.min(INV[k] || 0, v)}/${v}`).join(', '); if (q.kind === 'kill') return `${q.mon === 'any' ? 'Monsters' : { slime: 'Slimes', wolf: 'Wolves', goblin: 'Goblins', chief: 'Goblin Chief', skeleton: 'Skeletons', boss: 'Guardian' }[q.mon[0]]} ${Math.min(s.n || 0, q.n)}/${q.n}`; if (q.kind === 'reach') return s.reached ? 'Report back' : 'Find ' + q.label; if (q.kind === 'collect') return `Discovered ${Math.min(foundCount(), q.n)}/${q.n} kinds`; if (q.kind === 'deliver') return 'Deliver to ' + (q.to === 'merchant' ? 'Merchant Tobin' : q.to === 'smith' ? 'Smith Gorn' : q.to); if (q.kind === 'chests') return `Hidden chests ${Object.keys(PROG.chests).filter(k => k !== 'secret').length}/3`; if (q.kind === 'locket') return INV.locket ? 'Return the locket to Mira (night)' : "Find Mira's Locket"; if (q.kind === 'secret') return INV.key ? 'Find the lock that fits the Old Key' : 'Find the key'; return ''; }
function accept(id) { PROG.q[id] = { s: 'active', n: 0, day: day() }; if (Q[id].kind === 'deliver') INV[Q[id].pkg || 'letter'] = 1; closeDlg(); toast('Quest accepted: ' + Q[id].t); }
function complete(id, donate) {
  const q = Q[id]; if (q.kind === 'gather') for (const k in q.need) INV[k] -= q.need[k]; if (q.kind === 'deliver') INV[q.pkg || 'letter'] = 0; if (q.give) for (const [gid, gn] of q.give) { INV[gid] = (INV[gid] || 0) + gn; PROG.found[gid] = 1; }
  const c = Math.round(q.coins * (donate ? .5 : 1)); INV.coins += c; addXp(q.xp); if (q.item) { INV[q.item] = (INV[q.item] || 0) + 1; PROG.found[q.item] = 1; } if (q.karma) PROG.karma += q.karma;
  if (q.choice) { PROG.karma += donate ? 5 : -2; PROG.rep += donate ? 15 : 3; } else PROG.rep += 2;
  PROG.q[id] = { s: 'done', day: day() }; PROG.count++; let m = `Quest complete: ${q.t}  +${c} coins, +${q.xp} XP`; if (q.item) m += `  |  ${ITEMS[q.item] ? ITEMS[q.item].n : ITEMTXT[q.item]}`; if (q.give) m += '  |  ' + q.give.map(([gid, gn]) => gn + 'x ' + ITEMS[gid].n).join(', '); if (q.choice) m += donate ? '  |  Karma +5' : '  |  Karma -2'; toast(m); closeDlg();
  if (!PROG.unlocked && PROG.count >= GATE) { PROG.unlocked = true; setTimeout(() => toast('The Tower portal awakens! (' + PROG.count + ' quests done) Step into the glowing ring and press F.'), 3200); }
}
const QUEST = {
  onKill(type) { for (const id in Q) { const q = Q[id]; if (q.kind !== 'kill' || state(id) !== 'active') continue; if (q.mon === 'any' || q.mon.includes(type)) { const s = PROG.q[id]; if (s.n < q.n && ++s.n >= q.n) toast(`Objective complete: ${q.t}. Report to ${q.giver === 'guard' ? 'Captain Rowan' : 'Elder Lyra'}`); } } },
  openChest(id) { if (PROG.chests[id]) return; PROG.chests[id] = 1; const c = 30 + (G.hash(id.length, 5) % 40); INV.coins += c; toast(`Hidden chest found! +${c} coins`);
    if (!PROG.q.chests) { PROG.q.chests = { s: 'active' }; setTimeout(() => toast("Hidden quest discovered: Treasure Hunter's Trail (find 3 chests)"), 3300); }
    if (Object.keys(PROG.chests).filter(k => k !== 'secret').length >= 3 && state('chests') === 'active') complete('chests'); },
  hollow() { INV.key = 1; if (!PROG.q.slab) PROG.q.slab = { s: 'active' }; toast('You found an Old Key in the hollow! Hidden quest: The Sealed Slab'); },
  slab() { if (!INV.key) return dlg('Glowing slab', 'Ancient runes cover the stone. There is a keyhole, but you have no key.\nSomething in the world must hold it.', [{ label: 'Step back', fn: closeDlg }]); closeDlg(); PL.x = 500; PL.z = 8; PL.secret = 1; toast('The slab opens, a hidden passage leads to a secret room!'); },
  secretChest() { INV.blade = 1; INV.void_shard = 1; PROG.found.void_shard = 1; complete('slab'); },
};
const RUMORS = ['They say the northern plateau holds a golden watchtower. Climb the stairs in the village centre.', 'A giant old tree west of the plateau hums at night. Check it for a glowing hollow.', 'In the western ruins stands a slab with a keyhole. What fits it, I wonder?', 'Three treasure chests are hidden: behind the watchtower, by the southern pond, and at the back of the ruins.', 'A ghost girl wanders the western ruins, but only at night.', 'Wolves roam the south, goblins camp in the east, skeletons haunt the ruins, and the Guardian sleeps far north.'];
let rumor = 0;
function giverTalk(role, name) {
  const ids = Object.keys(Q).filter(id => Q[id].giver === role), ready = ids.filter(isReady), av = ids.filter(avail), act = ids.filter(id => state(id) === 'active' && !isReady(id)), btns = [];
  let text = GREET[role] || ''; const dv = Object.keys(Q).filter(id => Q[id].kind === 'deliver' && state(id) === 'active' && Q[id].to === role);
  if (act.length) text += '\n\nIn progress:\n' + act.map(id => ' - ' + Q[id].t + ': ' + tr(prog(id))).join('\n');
  if (!ready.length && !av.length && !act.length) text += '\nNothing more for now. Come back tomorrow for new orders.';
  for (const id of dv) btns.push({ label: 'Deliver: ' + Q[id].t, fn: () => dlg(name, 'Thank you for bringing this!', [{ label: 'Accept reward', fn: () => complete(id) }]) });
  for (const id of ready) btns.push({ label: 'Report: ' + Q[id].t, fn: () => Q[id].choice ? dlg(name, Q[id].ready, [{ label: 'Keep the full reward', fn: () => complete(id, 0) }, { label: 'Donate half to the village', fn: () => complete(id, 1) }]) : dlg(name, Q[id].ready + `\n\nReward: ${Q[id].coins} coins, ${Q[id].xp} XP`, [{ label: 'Accept reward', fn: () => complete(id) }]) });
  for (const id of av.slice(0, 3)) btns.push({ label: 'Quest: ' + Q[id].t, fn: () => dlg(name, Q[id].offer + `\n\nReward: ${Q[id].coins} coins, ${Q[id].xp} XP`, [{ label: 'Accept', fn: () => accept(id) }, { label: 'Not now', fn: closeDlg }]) });
  btns.push({ label: 'Leave', fn: closeDlg }); dlg(name, text, btns);
}
function merchantTalk(msg) {
  const N = 'Merchant Tobin', btns = [];
  for (const id of Object.keys(Q).filter(i => Q[i].kind === 'deliver' && state(i) === 'active' && Q[i].to === 'merchant')) btns.push({ label: 'Deliver: ' + Q[id].t, fn: () => complete(id) });
  btns.push({ label: 'Open the market (buy and sell)', fn: openShop });
  btns.push({ label: 'Ask for rumors', fn: () => merchantTalk('"' + RUMORS[rumor++ % RUMORS.length] + '"') }); btns.push({ label: 'Leave', fn: closeDlg });
  dlg(N, msg || 'Welcome to my market! Potions, food, gear and materials. I buy anything you gather.', btns);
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
    for (const e of VIL.gath) { if (!e.alive) { if (G.t > e.t) e.alive = true; else continue; } const d = Math.hypot(PL.x - e.x, PL.z - e.z); e.mesh.visible = d < 95; if (!e.mesh.visible) continue; e.mesh.rotation.y = G.t * .8 + e.x; if (play && d < 2.4) cand(d, { label: 'Gather ' + ITEMS[e.id].n + ' (' + RAR[ITEMS[e.id].rar].n + ')', fn: () => { e.alive = false; e.mesh.visible = false; e.t = G.t + (ITEMS[e.id].rar === 'c' ? 50 : 100); const n = ITEMS[e.id].rar === 'c' && G.frame % 3 === 0 ? 2 : 1; INV[e.id] = (INV[e.id] || 0) + n; pickMsg(e.id, n); } }); }
    for (const n of VIL.npcs) {
      const d = Math.hypot(PL.x - n.x, PL.z - n.z); if (d < 9 && n.mesh.visible) n.mesh.rotation.y = Math.atan2(PL.x - n.x, PL.z - n.z); animate(0, n.a.parts);
      const ids = Object.keys(Q).filter(id => Q[id].giver === n.role); n.mark.visible = ids.some(id => avail(id) || isReady(id)); n.mark.position.set(n.x, n.y + 3.6 + Math.sin(G.t * 3) * .2, n.z);
      if (play && d < 3.2 && n.mesh.visible) cand(d - 100, { label: 'Talk to ' + n.name, fn: () => n.role === 'merchant' ? merchantTalk() : n.role === 'ghost' ? ghostTalk() : giverTalk(n.role, n.name) });
    }
    for (const a of VIL.act) { const l = a.label(); if (a.mesh) a.mesh.visible = l !== null || !!PROG.chests[a.id]; if (play && l !== null && (a.test ? a.test() : Math.hypot(PL.x - a.x, PL.z - a.z) < a.r) && (PL.secret ? a.x > 400 : a.x < 400)) cand(Math.hypot(PL.x - a.x, PL.z - a.z) - 50, { label: l, fn: a.fn }); }
    if (ROOM.ring) { const rp = ROOM.ring.position, d = Math.hypot(PL.x - rp.x, PL.z - rp.z), ok = PROG.unlocked; ROOM.ring.material.color.setHex(ok ? 0x7ad8ff : 0x9a7070); ROOM.ring.material.emissive.setHex(ok ? 0x4ab0ff : 0x401010); if (play && d < 3.2) cand(d - 50, { label: ok ? 'Use the Tower portal' : `Sealed portal (${PROG.count}/${GATE} quests)`, fn: portalTalk }); }
    for (const id of ['tower', 'cave']) { const q = Q[id], b = VIL.beacons[q.at]; if (b) b.visible = state(id) === 'active' && !PROG.q[id].reached; if (state(id) === 'active' && !PROG.q[id].reached && ROOM.village) { const P = POI[q.at]; if (Math.hypot(PL.x - P.x, PL.z - P.z) < 9) { PROG.q[id].reached = true; toast(`Discovered: ${q.label}. Return to Elder Lyra.`); } } }
    $('prompt').hidden = !near || G.state !== 'play'; if (near) $('prompt').textContent = '[F] ' + tr(near.label);
    if (play && G.keyPressed('KeyF')) { if (near) near.fn(); } else if (!play) G.keyPressed('KeyF');
    if (G.state === 'play' || G.state === 'dialog') {
      $('inv').hidden = $('quest').hidden = false;
      const keyItems = ['heart', 'charm', 'blade', 'key', 'letter', 'pie', 'locket'].filter(k => INV[k]).map(k => ITEMS[k] ? ITEMS[k].n : ITEMTXT[k]).join(', '), kinds = Object.keys(ITEMS).filter(id => INV[id] > 0).length, tot = Object.keys(ITEMS).filter(id => INV[id] > 0).reduce((a, id) => a + INV[id], 0);
      $('inv').textContent = `${HERO.name}   ${tr('Lv')} ${PROG.lvl}   ${tr('XP')} ${PROG.xp}/${PROG.lvl * 30}\n${tr('HP')} ${Math.ceil(PL.hp)}/${PL.maxhp}   ${tr('Coins')} ${INV.coins}\n${tr('Bag')}: ${tot} / ${kinds}  (I)   ${tr('Collection')} ${foundCount()}/54\n${tr('Karma')} ${PROG.karma}   ${tr('Village rep')} ${PROG.rep}\n${tr('Quests done')} ${PROG.count}/${GATE}  ${tr('Portal')}: ${tr(PROG.unlocked ? 'OPEN' : 'sealed')}\n${tr('Relics')} ${Object.keys(RELIC_DEF).filter(k => INV[k]).length}/8` + (keyItems ? '\n' + tr('Special') + ': ' + keyItems : '');
      const act = Object.keys(Q).filter(id => state(id) === 'active').sort((a, b) => isReady(b) - isReady(a)), line = id => (isReady(id) ? '[' + tr('DONE') + '] ' : '') + Q[id].t + ': ' + (isReady(id) ? tr('report back') : tr(prog(id))), esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;'); const qh = act.length ? act.slice(0, 3).map(id => `<div class="ql" data-q="${id}">${esc(line(id))}</div>`).join('') + (act.length > 3 ? `<div class="ql dim">${esc(tr('+' + (act.length - 3) + ' more (I)'))}</div>` : '') : `<div class="ql dim">${esc(tr('No active quests.'))}</div>`; if (qh !== updateTracker.last) { updateTracker.last = qh; $('quest').innerHTML = qh; }
    }
  }
});

const GREET = { elder: 'The grove listens to those who help it.', guard: 'Stay sharp out there. Monsters do not rest.', baker: 'Welcome to my bakery! Everything is baked fresh.', smith: 'Hot forge, honest metal. What do you need?', fisher: 'Quiet day at the pond. Fish are biting.', herbalist: 'Every plant has a secret. Care to learn one?', hunter: 'The wild is dangerous, but it pays.', scholar: 'Knowledge is the only treasure that grows when shared.', carpenter: 'Wood, nails and patience. That is all it takes.', pip: 'Hi! Wanna play? I found a shiny feather once!' };

function updateTracker() {}
const GIVER_NAME = { elder: 'Elder Lyra', guard: 'Captain Rowan', baker: 'Baker Mina', smith: 'Smith Gorn', fisher: 'Fisher Olav', herbalist: 'Herbalist Faye', hunter: 'Hunter Brann', scholar: 'Scholar Edric', carpenter: 'Carpenter Wren', pip: 'Pip', merchant: 'Merchant Tobin' };
const KILL_WHERE = { slime: 'Southern fields', wolf: 'Southern fields, further south', goblin: 'Goblin camp in the east (C on the map)', chief: 'Goblin camp in the east (C on the map)', skeleton: 'Western ruins (R on the map)', boss: 'Boss arena far north (B on the map)' };
const REACH_WHERE = { tower: 'Watchtower on the northern plateau (T on the map)', cave: 'Cave far in the north-east (V on the map)' };
