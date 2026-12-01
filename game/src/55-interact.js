// STAGE 2 / interact: gathering, inventory, XP and levels, karma and reputation, quests (story, daily), NPC dialogue and trading
const INV = { herb: 0, mushroom: 0, crystal: 0, coins: 20, salve: 1 };
const PROG = { lvl: 1, xp: 0, karma: 0, rep: 0, done: {}, active: null, day: -1 };
const QUESTS = {
  q1: { title: 'Herb Gathering', need: { herb: 5 }, coins: 40, xp: 40, offer: 'Welcome, traveler. The Tower woke the old grove, and my potions are running low.\nBring me 5 Moonherbs (purple flowers) and I will pay you.', talk: 'The Moonherbs grow all over the village. Look for purple flowers.', done: 'Wonderful! These are fresh.' },
  q2: { title: 'Treasures of the Grove', need: { mushroom: 3, crystal: 2 }, coins: 90, xp: 90, choice: 1, offer: 'The village shrine needs 3 Sunshrooms (orange) and 2 Aether Crystals (blue).\nThe crystals are rarer, search the terraces.', talk: 'Sunshrooms hide under the trees. Aether Crystals glow blue.', done: 'You found them! The shrine will shine again.\nThe village is poor. Will you donate half your reward?' },
  daily: { title: 'Daily: Bountiful Harvest', need: { herb: 8 }, coins: 60, xp: 50, daily: 1, offer: 'A new day, a new order! The healers need 8 Moonherbs.\nThis request returns every in-game day.', talk: 'The healers are waiting for their Moonherbs.', done: 'Perfect, the healers will be glad.' },
};
function toast(m) { const t = $('toast'); t.textContent = m; t.style.opacity = 1; clearTimeout(toast.h); toast.h = setTimeout(() => t.style.opacity = 0, 2600); }
function addXp(n) { PROG.xp += n; while (PROG.xp >= PROG.lvl * 30) { PROG.xp -= PROG.lvl * 30; PROG.lvl++; PL.hp = 100; toast('LEVEL UP! You are level ' + PROG.lvl); } }
function dlg(name, text, btns) {
  G.state = 'dialog'; const d = $('dlg'); d.hidden = false; d.innerHTML = `<b>${name}</b><p>${text}</p>`;
  for (const b of btns) { const e = document.createElement('button'); e.textContent = b.label; e.onclick = b.fn; d.appendChild(e); }
}
function closeDlg() { $('dlg').hidden = true; if (G.state === 'dialog') G.state = 'play'; }
const need = q => Object.entries(q.need).map(([k, v]) => `${GK[k].n} ${Math.min(INV[k], v)}/${v}`).join(', ');
function finishQuest(id, donate) {
  const q = QUESTS[id]; for (const k in q.need) INV[k] -= q.need[k];
  const coins = Math.round(q.coins * (donate ? .5 : 1)); INV.coins += coins; addXp(q.xp);
  if (q.choice) { PROG.karma += donate ? 5 : -2; PROG.rep += donate ? 15 : 3; } else PROG.rep += 2;
  if (q.daily) PROG.day = Math.floor(G.t / 120); else PROG.done[id] = 1;
  PROG.active = null; toast(`Quest complete! +${coins} coins, +${q.xp} XP` + (q.choice ? (donate ? '  (Karma +5, Village reputation +15)' : '  (Karma -2)') : '')); closeDlg();
}
function elderTalk() {
  const N = 'Elder Lyra', a = PROG.active, day = Math.floor(G.t / 120);
  if (a) { const q = QUESTS[a], ok = Object.entries(q.need).every(([k, v]) => INV[k] >= v);
    if (!ok) return dlg(N, q.talk + '\n\nProgress: ' + need(q), [{ label: 'I will keep looking', fn: closeDlg }]);
    if (q.choice) return dlg(N, q.done, [{ label: 'Keep the full reward', fn: () => finishQuest(a, 0) }, { label: 'Donate half to the village', fn: () => finishQuest(a, 1) }]);
    return dlg(N, q.done, [{ label: 'Turn in', fn: () => finishQuest(a, 0) }]); }
  const next = ['q1', 'q2'].find(id => !PROG.done[id]) || (PROG.day !== day ? 'daily' : null);
  if (!next) return dlg(N, 'You have done all I can ask today. Come back tomorrow.\nThe glowing ring near the village leads to other rooms of the Tower. Use [ and ] to travel.', [{ label: 'Farewell', fn: closeDlg }]);
  const q = QUESTS[next]; dlg(N, q.offer + '\n\nReward: ' + q.coins + ' coins, ' + q.xp + ' XP', [{ label: 'Accept quest', fn: () => { PROG.active = next; closeDlg(); toast('Quest accepted: ' + q.title); } }, { label: 'Not now', fn: closeDlg }]);
}
const price = k => Math.max(1, Math.round(GK[k].price * (.8 + .4 * ((G.hash(Math.floor(G.t / 120), k.length * 7) % 100) / 100))));
function merchantTalk(msg) {
  const N = 'Merchant Tobin', btns = [];
  for (const k in GK) if (INV[k] > 0) btns.push({ label: `Sell all ${GK[k].n} (${INV[k]}) for ${INV[k] * price(k)}`, fn: () => { INV.coins += INV[k] * price(k); INV[k] = 0; merchantTalk('Pleasure doing business!'); } });
  btns.push({ label: 'Buy Healing Salve (15)', fn: () => { if (INV.coins >= 15) { INV.coins -= 15; INV.salve++; merchantTalk('A fine salve. Press H to use it.'); } else merchantTalk('Not enough coins.'); } });
  btns.push({ label: 'Leave', fn: closeDlg });
  dlg(N, (msg || 'Fresh prices today! Prices change every day.') + `\n\nYour coins: ${INV.coins}   |   Today: Moonherb ${price('herb')}, Sunshroom ${price('mushroom')}, Crystal ${price('crystal')}`, btns);
}
let near = null;
G.use('interact', {
  update(dt) {
    const gaz = G.state === 'play'; near = null; let bd = 1e9;
    for (const e of VIL.gath) {
      if (!e.alive) { if (G.t > e.t) { e.alive = true; e.mesh.visible = true; } continue; }
      e.mesh.rotation.y = G.t * .8 + e.x; e.mesh.position.y = ROOM.height(e.x, e.z) + (e.kind === 'crystal' ? Math.sin(G.t * 2 + e.x) * .12 : 0);
      const d = Math.hypot(PL.x - e.x, PL.z - e.z); if (gaz && d < 2.4 && d < bd) { bd = d; near = { type: 'g', e }; }
    }
    const day = Math.floor(G.t / 120);
    for (const n of VIL.npcs) {
      const d = Math.hypot(PL.x - n.x, PL.z - n.z); if (d < 9) n.mesh.rotation.y = Math.atan2(PL.x - n.x, PL.z - n.z);
      animate(0, n.a.parts); n.mark.visible = n.role === 'elder' && !PROG.active && (['q1', 'q2'].some(id => !PROG.done[id]) || PROG.day !== day);
      n.mark.position.set(n.x, n.y + 3.6 + Math.sin(G.t * 3) * .2, n.z);
      if (gaz && d < 3.2 && d < bd + 100) { bd = d - 100; near = { type: 'n', n }; }
    }
    $('prompt').hidden = !near || G.state !== 'play';
    if (near) $('prompt').textContent = near.type === 'g' ? '[F] Gather ' + GK[near.e.kind].n : '[F] Talk to ' + near.n.name;
    if (gaz && near && G.keyPressed('KeyF')) {
      if (near.type === 'g') { const e = near.e; e.alive = false; e.mesh.visible = false; e.t = G.t + 50; INV[e.kind]++; addXp(GK[e.kind].xp); toast('+1 ' + GK[e.kind].n); }
      else near.n.role === 'elder' ? elderTalk() : merchantTalk();
    } else G.keyPressed('KeyF');
    if (G.state === 'play' || G.state === 'dialog') {
      $('inv').hidden = $('quest').hidden = false;
      $('inv').textContent = `Lv ${PROG.lvl}   XP ${PROG.xp}/${PROG.lvl * 30}\nCoins ${INV.coins}   Salves ${INV.salve}\nMoonherb ${INV.herb}  Sunshroom ${INV.mushroom}  Crystal ${INV.crystal}\nKarma ${PROG.karma}   Village rep ${PROG.rep}`;
      const a = PROG.active; $('quest').textContent = a ? 'QUEST: ' + QUESTS[a].title + '\n' + need(QUESTS[a]) : 'No active quest.\nTalk to Elder Lyra.';
    }
  }
});
