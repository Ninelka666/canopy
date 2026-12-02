// STAGE 5 / bag + shop UI: inventory, collection book (all 54 resources with where-to-find hints), relics, equipment, market
const USE = { salve: () => heal(30), potion: () => heal(80), bread: () => heal(15), tonic: () => { PL.stamina = 100; toast('Stamina restored'); }, elixir: () => { PROG.might = G.t + 90; toast('Elixir of Might: +30% damage for 90 s'); } };
function heal(n) { PL.hp = Math.min(PL.maxhp, PL.hp + n); EN.popup('+' + n, '#6aff9a', PL.x, PL.y + 2.3, PL.z); }
function useItem(id) { if (!(INV[id] > 0) || !USE[id]) return; if (['salve', 'potion', 'bread'].includes(id) && PL.hp >= PL.maxhp) return toast('HP is already full'); INV[id]--; USE[id](); }
PROG.found = {};
const RES_TOTAL = () => Object.values(ITEMS).filter(i => CATS_RES.includes(i.cat)).length;
function pickMsg(id, n, silent) { INV[id] = INV[id] || 0; const it = ITEMS[id], first = !PROG.found[id]; PROG.found[id] = 1; if (!silent) addXp(RAR[it.rar].xp * n); if (G.state === 'play') EN.popup('+' + n + ' ' + it.n, RAR[it.rar].col, PL.x, PL.y + 2.6, PL.z); if (first) toast(`New item! ${it.n} (${RAR[it.rar].n})  Collection ${foundCount()}/${RES_TOTAL()}`); }
const dot = it => `<i class="dot" style="background:#${it.c.toString(16).padStart(6, '0')}"></i>`;
const nm = id => `<span class="nm" style="color:${RAR[ITEMS[id].rar].col}">${ITEMS[id].n}</span>`;
let selQ = null;
function questDetail(id) {
  const q = Q[id], s = PROG.q[id] || {}, st = state(id), done = st === 'done', rd = isReady(id), L = [];
  const ck = ok => ok ? '[x]' : '[ ]';
  L.push(`<b style="color:#8ad8ff;font-size:16px">${tr(q.t)}</b>`);
  L.push(q.giver ? `${tr('From')}: ${tr(GIVER_NAME[q.giver] || q.giver)}` : tr('Hidden quest'));
  L.push('', tr(q.offer || q.desc || ''), '', `<b>${tr('Objectives')}</b>`);
  if (q.kind === 'gather') for (const [k, v] of Object.entries(q.need)) L.push(`${ck((INV[k] || 0) >= v)} ${ITEMS[k].n}: ${Math.min(INV[k] || 0, v)}/${v}   (${hintOf(ITEMS[k])})`);
  else if (q.kind === 'kill') L.push(`${ck(rd)} ${tr(prog(id))}   (${tr(KILL_WHERE[q.mon === 'any' ? 'slime' : q.mon[0]]) }${q.mon === 'any' ? ', ' + tr('any monsters') : ''})`);
  else if (q.kind === 'reach') L.push(`${ck(!!s.reached)} ${tr('Find ' + q.label)}   (${tr(REACH_WHERE[q.at])})`);
  else if (q.kind === 'deliver') L.push(`${ck(false)} ${tr(prog(id))}   (${tr('talk to them and press F')})`);
  else if (q.kind === 'collect') L.push(`${ck(rd)} ${tr(prog(id))}   (${tr('Collection tab')})`);
  else L.push(`${ck(rd)} ${tr(prog(id))}`);
  if (q.giver && st === 'active') L.push('', rd ? `<span style="color:#8aff8a">${tr('Ready! Report to')} ${tr(GIVER_NAME[q.giver])}</span>` : `${tr('Then report to')} ${tr(GIVER_NAME[q.giver])}`);
  const rw = [`${q.coins} ${tr('coins')}`, `${q.xp} ${tr('XP')}`]; if (q.item) rw.push(ITEMS[q.item] ? ITEMS[q.item].n : ITEMTXT[q.item]); if (q.give) for (const [g, n] of q.give) rw.push(n + 'x ' + ITEMS[g].n);
  L.push('', `<b>${tr('Reward')}</b>: ${rw.join(', ')}`); if (done) L.push(tr('Completed'));
  return L.join('\n');
}
let bagTab = 'Quests', shopTab = 'Potions & Food';
const CATS = { Quests: 'quests', All: null, Resources: CATS_RES, Consumables: ['cons'], Gear: ['gear'], Relics: ['relic'], Collection: 'book' };
const hintOf = i => i.cat === 'drop' ? MOB_OF[i.id] : tr(ZONE_HINT[i.zone] || '');
function renderBag() {
  const b = $('bag'), st = EQ.stats(), tab = CATS[bagTab];
  let rows = '';
  if (tab === 'book') rows = Object.values(ITEMS).filter(i => CATS_RES.includes(i.cat)).map(i => PROG.found[i.id] ? `<div class="irow">${dot(i)}${nm(i.id)}<span class="ds">${i.desc}  |  ${hintOf(i)}</span><span class="pr">x${INV[i.id] || 0}</span></div>` : `<div class="irow" style="opacity:.6"><i class="dot" style="background:#333"></i><span class="nm">???</span><span class="ds">${tr('Hint')}: ${hintOf(i)}  (${RAR[i.rar].n})</span><span class="pr"></span></div>`).join('');
  else if (tab === 'quests') { const act = Object.keys(Q).filter(id => state(id) === 'active').sort((a, c) => isReady(c) - isReady(a)); if (!act.includes(selQ)) selQ = act[0] || null; rows = act.length ? act.map(id => `<div class="irow qrow ${id === selQ ? 'sel' : ''}" data-q="${id}"><span class="nm" style="width:210px;color:${isReady(id) ? '#8aff8a' : '#e8f0ff'}">${tr(Q[id].t)}</span><span class="ds">${isReady(id) ? tr('report back') : tr(prog(id))}</span></div>`).join('') : `<p>${tr('No active quests.')}</p><p style="opacity:.8">${tr('Talk to the villagers (yellow markers on the map).')}</p>`; }
  else if (bagTab === 'Relics') rows = Object.keys(RELIC_DEF).map(id => `<div class="irow" style="${INV[id] ? '' : 'opacity:.55'}">${dot(ITEMS[id])}${INV[id] ? nm(id) : '<span class="nm">???</span>'}<span class="ds">${ITEMS[id].desc}</span><span class="pr">${INV[id] ? tr('owned') : ''}</span></div>`).join('') + `<p style="font-size:12px;opacity:.8">${tr('Relics are keys: sealed gates in other worlds open only for the right relic. Find them in Lyrenvale.')}</p>`;
  else { const ids = Object.keys(ITEMS).filter(id => INV[id] > 0 && (!tab || tab.includes(ITEMS[id].cat))); rows = ids.length ? ids.map(id => { const it = ITEMS[id], eq = EQUIP[it.slot] === id; return `<div class="irow">${dot(it)}${nm(id)}<span class="ds">${it.desc}</span><span class="pr">x${INV[id]}</span>${it.cat === 'cons' ? `<button data-a="use" data-id="${id}">${tr('Use')}</button>` : ''}${it.cat === 'gear' ? `<button data-a="eq" data-id="${id}">${tr(eq ? 'Unequip' : 'Equip')}</button>` : ''}</div>`; }).join('') : `<p>${tr('Nothing here yet. Gather resources with F, loot monsters, or visit the market.')}</p>`; }
  b.innerHTML = `<h3>${tr('BAG')}  |  ${tr('Coins')} ${INV.coins}  |  ${tr('Collection')} ${foundCount()}/${RES_TOTAL()}</h3><div class="tabs">${Object.keys(CATS).map(t => `<button data-t="${t}" class="${t === bagTab ? 'on' : ''}">${tr(t)}</button>`).join('')}<button data-a="savenow" style="float:right">${tr('Save now')}</button></div>
  <div class="cols"><div>${rows}</div>
  ${tab === 'quests' ? `<div class="eqb" style="width:340px">${selQ ? questDetail(selQ) : tr('Click a quest to see details.')}</div>` : ''}${tab === 'quests' ? '' : `<div class="eqb"><b>${tr('EQUIPMENT')}</b>\n${tr('Weapon')}: ${EQUIP.weapon ? ITEMS[EQUIP.weapon].n : '-'}\n${tr('Armor')}: ${EQUIP.armor ? ITEMS[EQUIP.armor].n : '-'}\n${tr('Accessory')}: ${EQUIP.acc ? ITEMS[EQUIP.acc].n : '-'}\n\n<b>${tr('STATS')}</b>\n${tr('Bonus damage')} +${st.dmg}\n${tr('Bonus HP')} +${st.hp}\n${tr('Damage reduction')} ${Math.round(st.def * 100)}%\n${tr('Bonus crit')} +${Math.round(st.crit * 100)}%\n${tr('Move speed')} +${Math.round(st.spd * 100)}%\n${tr('Max HP')} ${PL.maxhp}\n\n${tr('I or Esc to close')}</div>`}</div>`;
}
function openBag() { G.state = 'bag'; $('bag').hidden = false; renderBag(); }
const bagClick = e => { const qr = e.target.closest('[data-q]'); if (qr) { selQ = qr.dataset.q; return renderBag(); } const t = e.target.closest('button'); if (!t) return; if (t.dataset.t) bagTab = t.dataset.t; const id = t.dataset.id; if (t.dataset.a === 'savenow') SAVE.write(true); if (t.dataset.a === 'use') useItem(id); if (t.dataset.a === 'eq') { const s = ITEMS[id].slot; EQUIP[s] = EQUIP[s] === id ? null : id; } renderBag(); };
function renderShop(msg) {
  const s = $('shop'), tabs = [...Object.keys(SHOP), 'Sell'];
  let rows = '';
  if (shopTab === 'Sell') { const ids = Object.keys(ITEMS).filter(id => INV[id] > 0 && ITEMS[id].cat !== 'relic' && !(EQUIP[ITEMS[id].slot] === id && INV[id] === 1)); rows = ids.length ? ids.map(id => `<div class="irow">${dot(ITEMS[id])}${nm(id)}<span class="ds">${ITEMS[id].desc}  (${tr('you have')} ${INV[id]})</span><span class="pr">${sellPrice(id)}c</span><button data-a="sell1" data-id="${id}">${tr('Sell 1')}</button><button data-a="sellall" data-id="${id}">${tr('Sell all')}</button></div>`).join('') : `<p>${tr('You have nothing to sell.')}</p>`; }
  else rows = SHOP[shopTab].map(id => `<div class="irow">${dot(ITEMS[id])}${nm(id)}<span class="ds">${ITEMS[id].desc}${ITEMS[id].cat === 'gear' ? '  [' + tr(ITEMS[id].slot) + ']' : ''}</span><span class="pr">${buyPrice(id)}c</span><button data-a="buy1" data-id="${id}">${tr('Buy')}</button>${ITEMS[id].cat === 'gear' ? '' : `<button data-a="buy5" data-id="${id}">x5</button>`}</div>`).join('');
  s.innerHTML = `<h3>${tr("TOBIN'S MARKET")}  |  ${tr('Coins')} ${INV.coins}  |  ${tr('Prices change daily')}</h3><div class="tabs">${tabs.map(t => `<button data-t="${t}" class="${t === shopTab ? 'on' : ''}">${tr(t)}</button>`).join('')}<button data-a="close" style="float:right">${tr('Close (Esc)')}</button></div>${msg ? `<p style="color:#ffe9a0">${tr(msg)}</p>` : ''}${rows}`;
}
function openShop() { G.state = 'shop'; $('dlg').hidden = true; $('shop').hidden = false; renderShop(); }
const shopClick = e => { const t = e.target.closest('button'); if (!t) return; if (t.dataset.t) { shopTab = t.dataset.t; return renderShop(); } const a = t.dataset.a, id = t.dataset.id; let msg = '';
  if (a === 'close') return closeDlg();
  if (a === 'buy1' || a === 'buy5') { const n = a === 'buy5' ? 5 : 1, c = buyPrice(id) * n; if (INV.coins < c) msg = 'Not enough coins.'; else { INV.coins -= c; INV[id] = (INV[id] || 0) + n; PROG.found[id] = 1; msg = `Bought ${n} x ${ITEMS[id].n} for ${c}c`; } }
  if (a === 'sell1' || a === 'sellall') { const n = a === 'sellall' ? INV[id] - (EQUIP[ITEMS[id].slot] === id ? 1 : 0) : 1; if (n > 0) { INV[id] -= n; INV.coins += sellPrice(id) * n; msg = `Sold ${n} x ${ITEMS[id].n} for ${sellPrice(id) * n}c`; } }
  renderShop(msg); };
G.use('bag', { init() { $('quest').onclick = e => { const l = e.target.closest('[data-q]'); if (G.state !== 'play') return; if (l) selQ = l.dataset.q; bagTab = 'Quests'; openBag(); }; $('bag').onclick = bagClick; $('shop').onclick = shopClick; }, update() { if (G.keyPressed('KeyI')) { if (G.state === 'play') openBag(); else if (G.state === 'bag') closeDlg(); } } });
