// STAGE 4 / bag + shop UI: inventory by category, collection book, equipment with real stats, consumables, Tobin's market (buy/sell)
const USE = { salve: () => heal(30), potion: () => heal(80), bread: () => heal(15), tonic: () => { PL.stamina = 100; toast('Stamina restored'); }, elixir: () => { PROG.might = G.t + 90; toast('Elixir of Might: +30% damage for 90 s'); } };
function heal(n) { PL.hp = Math.min(PL.maxhp, PL.hp + n); EN.popup('+' + n, '#6aff9a', PL.x, PL.y + 2.3, PL.z); }
function useItem(id) { if (!(INV[id] > 0) || !USE[id]) return; if (['salve', 'potion', 'bread'].includes(id) && PL.hp >= PL.maxhp) return toast('HP is already full'); INV[id]--; USE[id](); }
PROG.found = {};
function pickMsg(id, n, silent) { INV[id] = INV[id] || 0; const it = ITEMS[id], first = !PROG.found[id]; PROG.found[id] = 1; if (!silent) { addXp(RAR[it.rar].xp * n); } if (G.state === 'play') EN.popup('+' + n + ' ' + it.n, RAR[it.rar].col, PL.x, PL.y + 2.6, PL.z); if (first) toast(`New item! ${it.n} (${RAR[it.rar].n})  Collection ${Object.keys(PROG.found).length}/${Object.values(ITEMS).filter(i => !['cons', 'gear'].includes(i.cat)).length}`); }
const dot = it => `<i class="dot" style="background:#${it.c.toString(16).padStart(6, '0')}"></i>`;
const nm = id => `<span class="nm" style="color:${RAR[ITEMS[id].rar].col}">${ITEMS[id].n}</span>`;
let bagTab = 'All', shopTab = 'Potions & Food';
const CATS = { All: null, Resources: ['plant', 'mushroom', 'food', 'ore', 'wood', 'misc', 'water', 'drop'], Consumables: ['cons'], Gear: ['gear'] };
function renderBag() {
  const b = $('bag'), st = EQ.stats(), total = Object.values(ITEMS).filter(i => !['cons', 'gear'].includes(i.cat)).length;
  const ids = Object.keys(ITEMS).filter(id => INV[id] > 0 && (!CATS[bagTab] || CATS[bagTab].includes(ITEMS[id].cat)));
  b.innerHTML = `<h3>BAG  |  Coins ${INV.coins}  |  Collection ${Object.keys(PROG.found).length}/${total}</h3><div class="tabs">${Object.keys(CATS).map(t => `<button data-t="${t}" class="${t === bagTab ? 'on' : ''}">${t}</button>`).join('')}</div>
  <div class="cols"><div>${ids.length ? ids.map(id => { const it = ITEMS[id], eq = EQUIP[it.slot] === id; return `<div class="irow">${dot(it)}${nm(id)}<span class="ds">${it.desc}</span><span class="pr">x${INV[id]}</span>${it.cat === 'cons' ? `<button data-a="use" data-id="${id}">Use</button>` : ''}${it.cat === 'gear' ? `<button data-a="eq" data-id="${id}">${eq ? 'Unequip' : 'Equip'}</button>` : ''}</div>`; }).join('') : '<p>Nothing here yet. Gather resources with F, loot monsters, or visit the market.</p>'}</div>
  <div class="eqb"><b>EQUIPMENT</b>\nWeapon: ${EQUIP.weapon ? ITEMS[EQUIP.weapon].n : '-'}\nArmor: ${EQUIP.armor ? ITEMS[EQUIP.armor].n : '-'}\nAccessory: ${EQUIP.acc ? ITEMS[EQUIP.acc].n : '-'}\n\n<b>STATS</b>\nBonus damage +${st.dmg}\nBonus HP +${st.hp}\nDamage reduction ${Math.round(st.def * 100)}%\nBonus crit +${Math.round(st.crit * 100)}%\nMove speed +${Math.round(st.spd * 100)}%\nMax HP ${PL.maxhp}\n\nI or Esc to close</div></div>`;
}
function openBag() { G.state = 'bag'; $('bag').hidden = false; renderBag(); }
const bagClick = e => { const t = e.target.closest('button'); if (!t) return; if (t.dataset.t) bagTab = t.dataset.t; const id = t.dataset.id; if (t.dataset.a === 'use') useItem(id); if (t.dataset.a === 'eq') { const s = ITEMS[id].slot; EQUIP[s] = EQUIP[s] === id ? null : id; } renderBag(); };
function renderShop(msg) {
  const s = $('shop'), tabs = [...Object.keys(SHOP), 'Sell'];
  let rows = '';
  if (shopTab === 'Sell') { const ids = Object.keys(ITEMS).filter(id => INV[id] > 0 && !(EQUIP[ITEMS[id].slot] === id && INV[id] === 1)); rows = ids.length ? ids.map(id => `<div class="irow">${dot(ITEMS[id])}${nm(id)}<span class="ds">${ITEMS[id].desc}  (you have ${INV[id]})</span><span class="pr">${sellPrice(id)}c</span><button data-a="sell1" data-id="${id}">Sell 1</button><button data-a="sellall" data-id="${id}">Sell all</button></div>`).join('') : '<p>You have nothing to sell.</p>'; }
  else rows = SHOP[shopTab].map(id => `<div class="irow">${dot(ITEMS[id])}${nm(id)}<span class="ds">${ITEMS[id].desc}${ITEMS[id].cat === 'gear' ? '  [' + ITEMS[id].slot + ']' : ''}</span><span class="pr">${buyPrice(id)}c</span><button data-a="buy1" data-id="${id}">Buy</button>${ITEMS[id].cat === 'gear' ? '' : `<button data-a="buy5" data-id="${id}">x5</button>`}</div>`).join('');
  s.innerHTML = `<h3>TOBIN'S MARKET  |  Coins ${INV.coins}  |  Prices change daily</h3><div class="tabs">${tabs.map(t => `<button data-t="${t}" class="${t === shopTab ? 'on' : ''}">${t}</button>`).join('')}<button data-a="close" style="float:right">Close (Esc)</button></div>${msg ? `<p style="color:#ffe9a0">${msg}</p>` : ''}${rows}`;
}
function openShop() { G.state = 'shop'; $('dlg').hidden = true; $('shop').hidden = false; renderShop(); }
const shopClick = e => { const t = e.target.closest('button'); if (!t) return; if (t.dataset.t) { shopTab = t.dataset.t; return renderShop(); } const a = t.dataset.a, id = t.dataset.id; let msg = '';
  if (a === 'close') return closeDlg();
  if (a === 'buy1' || a === 'buy5') { const n = a === 'buy5' ? 5 : 1, c = buyPrice(id) * n; if (INV.coins < c) msg = 'Not enough coins.'; else { INV.coins -= c; INV[id] = (INV[id] || 0) + n; PROG.found[id] = 1; msg = `Bought ${n} x ${ITEMS[id].n} for ${c}c`; } }
  if (a === 'sell1' || a === 'sellall') { const n = a === 'sellall' ? INV[id] - (EQUIP[ITEMS[id].slot] === id ? 1 : 0) : 1; if (n > 0) { INV[id] -= n; INV.coins += sellPrice(id) * n; msg = `Sold ${n} x ${ITEMS[id].n} for ${sellPrice(id) * n}c`; } }
  renderShop(msg); };
G.use('bag', { init() { $('bag').onclick = bagClick; $('shop').onclick = shopClick; }, update() { if (G.keyPressed('KeyI')) { if (G.state === 'play') openBag(); else if (G.state === 'bag') closeDlg(); } } });
