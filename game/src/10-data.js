// STAGE 1 / data: races, classes, 20 world themes, tower generator (100 floors x 100 rooms = 10,000)
const RACES = [
  { id: 'human', name: 'Human', st: { STR: 1, DEX: 1, INT: 1, VIT: 1, LCK: 1 }, passive: 'Adaptable: +10% XP', weak: 'No elemental affinity', ear: 0 },
  { id: 'elf', name: 'Elf', st: { DEX: 3, INT: 2, VIT: -1 }, passive: 'Forest Step: faster in nature worlds', weak: 'Frail vs. iron', ear: 1 },
  { id: 'dark_elf', name: 'Dark Elf', st: { DEX: 3, INT: 2, LCK: -1 }, passive: 'Night Sight: sees in darkness', weak: 'Weak to Light', ear: 1 },
  { id: 'dwarf', name: 'Dwarf', st: { STR: 3, VIT: 3, DEX: -2 }, passive: 'Stonehide: mining bonus, poison resist', weak: 'Slow swimmer', ear: 0 },
  { id: 'demon', name: 'Demon', st: { STR: 2, INT: 2, LCK: -2 }, passive: 'Hellfire Blood: fire resist', weak: 'Weak to Light', ear: 0, horns: 1 },
  { id: 'angel', name: 'Angel', st: { INT: 3, LCK: 2, STR: -1 }, passive: 'Blessing: slow health regen', weak: 'Weak to Dark', ear: 0, wings: 1, locked: 'Reach floor 10' },
  { id: 'draconid', name: 'Draconid', st: { STR: 3, VIT: 2, DEX: -1 }, passive: 'Scales: physical resist', weak: 'Weak to Ice', ear: 0, tail: 1, horns: 1 },
  { id: 'beastkin', name: 'Beastkin', st: { DEX: 3, STR: 1, INT: -1 }, passive: 'Instinct: tracks creatures', weak: 'Weak to poison', ear: 2, tail: 1 },
  { id: 'vampire', name: 'Vampire', st: { STR: 1, DEX: 2, INT: 2, VIT: -1 }, passive: 'Lifesteal on hits', weak: 'Weak to Light, daylight drains', ear: 1 },
  { id: 'undead', name: 'Undead', st: { VIT: 3, STR: 1, LCK: -2 }, passive: 'No hunger or thirst', weak: 'Weak to Light and Fire', ear: 0 },
  { id: 'cyber', name: 'Cybernetic', st: { INT: 3, STR: 2, LCK: -1 }, passive: 'Needs no sleep, weak to Lightning', weak: 'Needs repair, not healing', ear: 0, locked: 'Clear a Space world' },
  { id: 'ancient', name: 'Ancient Race', st: { INT: 4, LCK: 3, VIT: -2 }, passive: 'Hidden stats awakened early', weak: 'Unknown', ear: 1, locked: 'Find the first secret room' },
];
const CLASSES = [
  { id: 'warrior', name: 'Warrior', st: { STR: 4, VIT: 3 }, skill: 'Cleave', desc: 'Melee tank with combo chains' },
  { id: 'mage', name: 'Mage', st: { INT: 5, VIT: -1 }, skill: 'Fireball', desc: 'Elemental ranged magic' },
  { id: 'archer', name: 'Archer', st: { DEX: 4, LCK: 1 }, skill: 'Piercing Shot', desc: 'Long-range precision' },
  { id: 'assassin', name: 'Assassin', st: { DEX: 4, STR: 1 }, skill: 'Shadow Step', desc: 'Burst damage and evasion' },
  { id: 'paladin', name: 'Paladin', st: { STR: 2, VIT: 3, INT: 1 }, skill: 'Holy Guard', desc: 'Block, heal, smite' },
  { id: 'necromancer', name: 'Necromancer', st: { INT: 4, LCK: 1 }, skill: 'Raise Skeleton', desc: 'Undead minions and curses', locked: 'Defeat a boss' },
  { id: 'summoner', name: 'Summoner', st: { INT: 3, LCK: 2 }, skill: 'Call Spirit', desc: 'Fights through summoned beasts' },
  { id: 'alchemist', name: 'Alchemist', st: { INT: 3, DEX: 2 }, skill: 'Volatile Flask', desc: 'Potions, bombs, transmutation' },
  { id: 'engineer', name: 'Engineer', st: { INT: 3, DEX: 1, VIT: 1 }, skill: 'Deploy Turret', desc: 'Gadgets, traps, automation' },
  { id: 'druid', name: 'Druid', st: { INT: 2, VIT: 2, LCK: 1 }, skill: 'Thorn Bloom', desc: 'Nature magic and shapeshifting' },
];
// 20 themes: sky, fog, ground colors, light, prop shape/color, ambient particles, survival rule
const BIOMES = [
  { n: 'Elven Forest', sky: 0x9fe3ff, g1: 0x4fae5a, g2: 0x2f7d46, prop: 'tree', pc: 0x2f9e4d, part: 'motes', pcol: 0xfff3a0, rule: 'Calm. Herbs grow quickly' },
  { n: 'Medieval Kingdom', sky: 0xbfe3ff, g1: 0x8cc36a, g2: 0x6fa354, prop: 'tree', pc: 0x5c8f3c, part: 'motes', pcol: 0xffffff, rule: 'Safe roads, tolls apply' },
  { n: 'Desert Oasis', sky: 0xffd9a0, g1: 0xe8c47a, g2: 0xd2a655, prop: 'cactus', pc: 0x4ca35a, part: 'dust', pcol: 0xf3d9a4, rule: 'Heat: drink water often' },
  { n: 'Frozen Wastes', sky: 0xd6f0ff, g1: 0xeaf6ff, g2: 0xbfe0f5, prop: 'spike', pc: 0x9fe3ff, part: 'snow', pcol: 0xffffff, rule: 'Cold: wear warm clothing' },
  { n: 'Deep Caverns', sky: 0x1a1830, g1: 0x56506a, g2: 0x3c3750, prop: 'crystal', pc: 0x7fa8ff, part: 'motes', pcol: 0x9fc0ff, rule: 'Poison vapors in low areas' },
  { n: 'Volcanic Land', sky: 0x5a2418, g1: 0x4a3a3a, g2: 0x2a2020, prop: 'rock', pc: 0xff6a2a, part: 'embers', pcol: 0xff8a3a, rule: 'Heat and fire eruptions' },
  { n: 'Floating Isles', sky: 0x8fd0ff, g1: 0x9ae27a, g2: 0x6fc46a, prop: 'tree', pc: 0xffa6d8, part: 'motes', pcol: 0xffffff, rule: 'Wind pushes you off edges' },
  { n: 'Alien Planet', sky: 0x2a1a4a, g1: 0x6a4aa8, g2: 0x4a2f88, prop: 'crystal', pc: 0x5affc8, part: 'motes', pcol: 0x5affc8, rule: 'Low oxygen: bring a tank' },
  { n: 'Xeno Civilization', sky: 0x1a2a3a, g1: 0x3a5a6a, g2: 0x2a4050, prop: 'spike', pc: 0x5ad0ff, part: 'dust', pcol: 0x5ad0ff, rule: 'Hostile sentries' },
  { n: 'Sunken World', sky: 0x4aa8d0, g1: 0x6ac0c0, g2: 0x3a90a8, prop: 'mushroom', pc: 0xff8aa8, part: 'bubbles', pcol: 0xd8f6ff, rule: 'Oxygen drains underwater' },
  { n: 'Prehistoric Jungle', sky: 0xa8e08a, g1: 0x3c8a3a, g2: 0x2a6a2e, prop: 'tree', pc: 0x1f7a2f, part: 'motes', pcol: 0xd8ff8a, rule: 'Predators roam at night' },
  { n: 'Demon Realm', sky: 0x3a0a1a, g1: 0x5a2030, g2: 0x3a1020, prop: 'spike', pc: 0xff2a4a, part: 'embers', pcol: 0xff4a6a, rule: 'Curses sap sanity' },
  { n: 'Magic Academy', sky: 0xd0b8ff, g1: 0xb8a8e8, g2: 0x9888d0, prop: 'crystal', pc: 0xffd86a, part: 'motes', pcol: 0xfff0a0, rule: 'Mana regen boosted' },
  { n: 'Clockwork City', sky: 0xd8c8a0, g1: 0xa89878, g2: 0x887858, prop: 'rock', pc: 0xc8a050, part: 'dust', pcol: 0xe8d8a8, rule: 'Moving machinery hazards' },
  { n: 'Lost Ruins', sky: 0xc8d8b0, g1: 0x8aa070, g2: 0x687a58, prop: 'rock', pc: 0xb0b0a0, part: 'dust', pcol: 0xe0e0c0, rule: 'Hidden traps' },
  { n: 'Giant World', sky: 0xa8d8f0, g1: 0x7ac05a, g2: 0x5aa04a, prop: 'tree', pc: 0x3a8a3a, part: 'motes', pcol: 0xffffff, rule: 'Everything is huge, stay hidden' },
  { n: 'Lost Archipelago', sky: 0x7ad8e8, g1: 0xf0e0a0, g2: 0x70c8a0, prop: 'cactus', pc: 0x3aa860, part: 'motes', pcol: 0xffffff, rule: 'Storms and tides' },
  { n: 'Time-Fractured Land', sky: 0xe0c0f0, g1: 0xc8a0d0, g2: 0xa080b8, prop: 'crystal', pc: 0xff9ad8, part: 'motes', pcol: 0xffc0f0, rule: 'Time skips randomly' },
  { n: 'Land of the Dead', sky: 0x28302a, g1: 0x4a5a4a, g2: 0x30402f, prop: 'spike', pc: 0xa8c0a0, part: 'dust', pcol: 0x9ab09a, rule: 'Undead rise at night' },
  { n: 'Unknown Dimension', sky: 0x100820, g1: 0x2a1a4a, g2: 0x1a0a3a, prop: 'mushroom', pc: 0xff5aff, part: 'motes', pcol: 0xff7aff, rule: 'Rules change every minute' },
];
const ROOM_TYPES = ['Survival', 'Farm Land', 'Hunting Ground', 'Mine', 'Cave', 'Dungeon', 'Exploration', 'Trade Town', 'NPC Settlement', 'Workshop', 'Forge', 'Alchemy Lab', 'Battle Arena', 'Trial', 'Puzzle', 'Trap Room', 'World Event', 'Treasure Room', 'Secret Room'];
const TOWER = { floors: 100, rooms: 100, seed: 777 };
// Deterministic room definition: same (floor, room) always yields the same room, so 10,000 rooms need no storage
TOWER.room = (floor, idx) => {
  const h = G.hash(TOWER.seed, floor, idx), r = G.rngFrom(h);
  const primary = (floor - 1) % BIOMES.length, biome = r() < .65 ? primary : Math.floor(r() * BIOMES.length);
  const boss = idx === TOWER.rooms, secret = !boss && r() < .06;
  const types = boss ? ['Boss Room'] : secret ? ['Secret Room', ROOM_TYPES[Math.floor(r() * 12)]] : [ROOM_TYPES[Math.floor(r() * 17)], ...(r() < .3 ? [ROOM_TYPES[Math.floor(r() * 17)]] : [])];
  if (floor === 1 && idx === 1) return { floor, idx, seed: h, biome: 0, types: ['NPC Settlement', 'Trade Town'], danger: 1, boss: false, secret: false, village: true, title: 'Elven Village of Lyrenvale' };
  return { floor, idx, seed: h, biome, types: [...new Set(types)], danger: Math.min(10, 1 + Math.floor(floor / 11 + r() * 2 + (boss ? 3 : 0))), boss, secret };
};

const ELEM = { warrior: 'none', mage: 'fire', archer: 'air', assassin: 'dark', paladin: 'light', necromancer: 'dark', summoner: 'spirit', alchemist: 'poison', engineer: 'lightning', druid: 'nature' };
const RANGED = { mage: 1, archer: 1, necromancer: 1, summoner: 1, alchemist: 1, engineer: 1, druid: 1 };
const MAIN = { warrior: 'STR', paladin: 'STR', assassin: 'DEX', archer: 'DEX' };
