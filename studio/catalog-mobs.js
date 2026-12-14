/* Glencraft Studio: every mob gets its own folder. Adds the mobs the game builds in code (night mobs, wolf, dog, cat, farmer, cyborg,
   yellow creeper, popstar, wizard, unicorn and more, copied from the game into studio/mobs-extra.js, loaded only when picked),
   and the old looks from Glencraft's history (studio/catalog-history.js). */
(function () {
  const C = window.CATALOG, TH = 'studio/thumbs/', H = window.HISTORY || {}, HT = window.HISTORY_TEX || {};
  const byId = id => C.find(e => e.id === id);
  const P = (id, name, icon, cat, proc, more) => Object.assign({id, cat, icon, name, proc, thumb: TH + id + '.jpg'}, more || {});
  const NM = {nm01: '⚙️', nm02: '🐀', nm03: '🤖', nm04: '🌿', nm05: '🤡', nm06: '🧥', nm07: '❄️', nm08: '🗿', nm09: '🩹', nm10: '👻', nm11: '🧙‍♀️', nm12: '⚓', nm13: '🍼', nm14: '🎩', nm15: '🪨', nm16: '👁️', nm17: '🔨',
    nm18: '🟢', nm19: '🌾', nm20: '🌫️', nm21: '🐦‍⬛', nm22: '⛈️', nm23: '🥽', nm24: '💀', nm25: '🐸', nm26: '🏴‍☠️', nm27: '🪝', nm28: '☄️', nm29: '😢', nm30: '⚡', nm31: '🦭', nm32: '🪼', nm33: '🦕', nm34: '🐴', nmwisp: '💀', nmdrop: '💧', nmwizard: '🧙', nmunicorn: '🦄'};
  const NMN = {nm01: 'Rivet Reiver', nm02: 'Dreich Gnawer', nm03: 'Govan Gearheid', nm04: 'Tangle Tam', nm05: 'Merry Mischanter', nm06: 'Cowl Creepie', nm07: 'Snaw Brute', nm08: 'Timmer Tiki', nm09: 'Barrow Bandager', nm10: 'Linen Ghaist', nm11: 'Moss Hag Morag', nm12: 'Admiral Skelp',
    nm13: "Sneerin' Swaddle", nm14: 'Lang Hat Lurker', nm15: 'Crag Gruff', nm16: 'Glower Orb', nm17: 'Anvil Heid', nm18: 'Sludge Sooker', nm19: 'Thistle Phantom', nm20: 'Mist Moaner', nm21: 'Pest Corbie', nm22: 'Thunner Cloudie', nm23: 'Glaikit Goggler', nm24: 'Skull Seer',
    nm25: 'Puddock Gob', nm26: 'Sunken Swabbies', nm27: 'Cleek Jack', nm28: 'Comet Collie', nm29: "Greetin' Bairn", nm30: 'Crackle Conger', nm31: 'Moonlit Selkie', nm32: 'Wraith Jeelie', nm33: 'Deep Beastie', nm34: 'Drookit Kelpie', nmwisp: 'Skull Wisp', nmdrop: 'Droplet', nmwizard: 'Wizard', nmunicorn: 'Unicorn'};
  const add = [];
  // night mobs: the game's own 3D build, plus the original picture version (Oct 2026) for the first 29
  for (const k in NMN) { add.push(P('mx_' + k, NMN[k] + ' (night mob)', NM[k], 'nightmobs', {mod: 'nm', nm: k}, {grp: 'f_' + k}));
    if (/^nm(0\d|1\d|2\d)$/.test(k) && +k.slice(2) <= 29) add.push(P('mx_' + k + '_pic', NMN[k] + ' · Oct 2026 picture version', NM[k], 'nightmobs', {mod: 'nm', nm: k, pic: true}, {grp: 'f_' + k, hist: '2026-10-25', histName: 'Original picture look · Oct 2026'})); }
  add.push(
    P('mx_wolf', 'Wolf', '🐺', 'animals', {mod: 'canine', fn: 'buildCanine', args: ['wolf']}, {grp: 'f_wolf'}),
    P('mx_dog', 'Scottish Dog (collie)', '🐕', 'animals', {mod: 'canine', fn: 'buildCanine', args: ['dog']}, {grp: 'f_wolf'}),
    P('mx_cat', 'Black Cat', '🐈‍⬛', 'animals', {mod: 'canine', fn: 'buildCanine', args: ['cat']}, {grp: 'f_cat'}),
    P('mx_farmer0', 'Farmer', '👨‍🌾', 'players', {mod: 'farmer', fn: 'makeFarmer', args: [0]}, {grp: 'f_farmer'}),
    P('mx_farmer1', 'Farmer 2', '👩‍🌾', 'players', {mod: 'farmer', fn: 'makeFarmer', args: [1]}, {grp: 'f_farmer'}),
    P('mx_farmer2', 'Farmer 3', '👨‍🌾', 'players', {mod: 'farmer', fn: 'makeFarmer', args: [2]}, {grp: 'f_farmer'}),
    P('mx_cyborg', 'Cyborg Creeper', '🦾', 'monsters', {mod: 'cyborg', fn: 'makeCyborg'}, {grp: 'f_creeper'}),
    P('mx_ycreeper', 'Yellow Creeper (yellow guy)', '🟨', 'monsters', {mod: 'yellow', yellow: true}, {grp: 'f_creeper'}),
    P('mx_bee', 'Bee (built in code)', '🐝', 'animals', {mod: 'bee', fn: 'makeBee'}, {grp: 'f_bee'}),
    P('mx_nspider', 'Night Spider', '🕷️', 'monsters', {mod: 'nspider', fn: 'makeNightSpider'}, {grp: 'f_spider'}),
    P('mx_pighd', 'Pig (built in code, photo skin)', '🐖', 'animals', {mod: 'pighd', fn: 'makePigHD'}, {grp: 'f_pig'}),
    P('mx_clansman', 'Clansman (built in code)', '⚔️', 'players', {mod: 'c100', obj: 'S', wobj: '__c100', fn: 'model'}, {grp: 'f_clansman'}),
    P('mx_egypt0', 'Egyptian Folk', '🏺', 'players', {mod: 'egypt', obj: 'U', wobj: '__c240', fn: 'make', args: [0, false]}, {grp: 'f_egypt'}),
    P('mx_egypt1', 'Egyptian Folk 2', '🏺', 'players', {mod: 'egypt', obj: 'U', wobj: '__c240', fn: 'make', args: [1, false]}, {grp: 'f_egypt'}),
    P('mx_egypt2', 'Egyptian Folk 3', '🏺', 'players', {mod: 'egypt', obj: 'U', wobj: '__c240', fn: 'make', args: [2, false]}, {grp: 'f_egypt'}),
    P('mx_pharaoh', 'Pharaoh', '👑', 'players', {mod: 'egypt', obj: 'U', wobj: '__c240', fn: 'make', args: [0, true]}, {grp: 'f_egypt'}),
    P('mx_paladien', 'Paladien (Agartha)', '🛡️', 'players', {mod: 'paladien', fn: 'make', args: [{X: 0, Z: 0, R: 3, Y: 0, ok: 72}]}, {grp: 'f_paladien'}),
    P('mx_popstar', 'Popstar (giant)', '🎤', 'players', {mod: 'popcore', win: '__popstarCore', fn: 'make'}, {grp: 'f_popstar'}),
    P('mx_guardian', 'Guardian', '🗡️', 'monsters', {mod: 'top', fn: 'makeHumanoid', args: ['guardian']}, {grp: 'f_guardian'}),
    P('mx_imp', 'Imp (built in code)', '😈', 'monsters', {mod: 'top', fn: 'hellModel', args: ['imp']}, {grp: 'f_imp'}),
    P('mx_hound', 'Hell Hound (built in code)', '🐕', 'monsters', {mod: 'top', fn: 'hellModel', args: ['hound']}, {grp: 'f_hound'}),
    P('mx_ghost', 'Ghost (built in code)', '👻', 'monsters', {mod: 'top', fn: 'hellModel', args: ['ghost']}, {grp: 'f_ghost'}),
    P('mx_blazeskel', 'Blaze Skeleton (built in code)', '🔥', 'monsters', {mod: 'top', fn: 'hellModel', args: ['blazeskel']}, {grp: 'f_skeleton'}),
    P('mx_dragon', 'Dragon (built in code)', '🐉', 'animals', {mod: 'top', fn: 'hellModel', args: ['dragon']}, {grp: 'f_dragon'}),
    {id: 'pig_oct', cat: 'animals', icon: '🐖', name: 'Pig · Oct 2026 (first HD pig)', file: 'studio/history/pig_oct2026.glb', grp: 'f_pig', hist: '2026-10-26', histName: 'First HD pig · Oct 2026'},
    {id: 'pig_nov', cat: 'animals', icon: '🐖', name: 'Pig · Nov 2026 (pig v2)', file: 'studio/history/pig_nov2026.glb', grp: 'f_pig', hist: '2026-11-02', histName: 'Pig v2 · Nov 2026'}
  );
  // where the models already in the studio go
  const G = {player: 'f_player', player_jet: 'f_player', highlander: 'f_highlander', crystal: 'f_player', clansman: 'f_clansman', sheep: 'f_sheep', sheep_old: 'f_sheep', c_sheep: 'f_sheep', pig: 'f_pig', duck: 'f_duck', c_duck: 'f_duck',
    haggis: 'f_haggis', haggis2: 'f_haggis', c_haggis: 'f_haggis', hound: 'f_hound', bee: 'f_bee', frog: 'f_nm25', horse: 'f_horse', dragon: 'f_dragon', zombie: 'f_zombie', c_zombie: 'f_zombie', skeleton: 'f_skeleton', c_skeleton: 'f_skeleton',
    spider: 'f_spider', c_spider: 'f_spider', imp: 'f_imp', ghost: 'f_ghost', yeti: 'f_nm07', giant: 'f_nm15', slime: 'f_nm18', skull: 'f_nmwisp', robot: 'f_nm03', c_treeman: 'f_treeman', c_puffer: 'f_puffer', c_creeper: 'f_creeper', pistol: 'f_pistol', rifle: 'f_rifle'};
  for (const e of C) { if (G[e.id]) e.grp = G[e.id]; if (e.cat === 'classic') e.cat = {c_sheep: 'animals', c_haggis: 'animals', c_duck: 'animals', c_puffer: 'monsters', c_treeman: 'monsters'}[e.id] || 'monsters'; }
  for (const id of ['yeti', 'giant', 'slime', 'skull', 'robot', 'frog']) { const e = byId(id); if (e) e.cat = 'nightmobs'; }
  // nm folders with a model already in the studio take its category
  window.CATALOG = C.concat(add);
  const ALL = window.CATALOG;
  // folder names + icons
  const F = window.FOLDERS = {f_player: ['Player', '🧍'], f_highlander: ['Highlander', '🏴'], f_clansman: ['Clansman', '⚔️'], f_farmer: ['Farmers', '👨‍🌾'], f_egypt: ['Egyptian Folk', '🏺'], f_paladien: ['Paladien', '🛡️'], f_popstar: ['Popstar', '🎤'],
    f_sheep: ['Sheep', '🐑'], f_pig: ['Pig', '🐖'], f_duck: ['Duck', '🦆'], f_haggis: ['Haggis', '🟤'], f_wolf: ['Wolf & Dog', '🐺'], f_cat: ['Cat', '🐈‍⬛'], f_bee: ['Bee', '🐝'], f_horse: ['Horse & Unicorn', '🦄'], f_dragon: ['Dragon', '🐉'],
    f_zombie: ['Zombie', '🧟'], f_skeleton: ['Skeleton', '💀'], f_spider: ['Spider', '🕷️'], f_imp: ['Imp', '😈'], f_hound: ['Hell Hound', '🐕'], f_ghost: ['Ghost', '👻'], f_creeper: ['Creeper', '🟩'], f_treeman: ['Treeman', '🌳'], f_puffer: ['Turf Puffer', '🌱'], f_guardian: ['Guardian', '🗡️'],
    f_pistol: ['Service Pistol', '🔫'], f_rifle: ['Rifle', '🎯']};
  for (const k in NMN) F['f_' + k] = [NMN[k], NM[k]];
  F.f_nmunicorn = ['Unicorn (night)', '🦄']; F.f_nmwizard = ['Wizard', '🧙'];
  // the unicorn night mob and the white horse share a folder; the wizard has its own
  for (const e of ALL) { if (e.id === 'mx_nmunicorn') { e.grp = 'f_horse'; e.cat = 'animals'; } }
  // history skins: picture files for a model go in its skins list (labelled with the month), loaded only when tapped
  for (const id in H) { const e = ALL.find(x => x.id === id); if (!e) continue; e.extra = (e.extra || []).concat(H[id]); }
  for (const e of ALL) { const list = e.skins || e.extra; if (!list) continue; const extraH = [];
    for (const s of list) { const m = /studio\/tex\/([a-z0-9_]+)\.(jpg|png)$/.exec(s.file || ''); if (!m || !HT[m[1]]) continue; for (const h of HT[m[1]]) if (!list.some(x => x.id === h.id) && !extraH.some(x => x.id === h.id)) extraH.push(Object.assign({}, h, {slot: s.slot, name: (s.name.split(' - ')[0] !== s.name ? s.name.split(' - ')[0] + ' - ' : '') + h.name})); }
    list.push(...extraH); }
  for (const e of ALL) { if (!e.grp) e.grp = 'x_' + e.id; if (!F[e.grp]) F[e.grp] = [e.name, e.icon || '•']; }
  window.CATS = [['all', 'Everything'], ['players', 'Players & People'], ['animals', 'Animals'], ['monsters', 'Monsters'], ['nightmobs', 'Night Mobs'], ['props', 'Weapons'], ['blocks', 'Blocks'], ['plants', 'Plants']];
})();
