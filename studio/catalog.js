/* Glencraft Studio catalogue: every player, character, mob, prop, block and plant from the game.
   Each entry has its OWN skins list. GLB models also show the textures built into the file (found when it loads).
   looks = the colour versions the game itself uses (from game.html HD mob catalogue c135/c137/c138). */
(function () {
  const M = 'assets/models/', A = 'assets/tex/', T = 'studio/tex/', TH = 'studio/thumbs/';
  const ext = (id, name, file, slot, thumb, hd) => ({id, name, file, slot: slot || 'auto', thumb, hd: !!hd});
  const ghost = (name, col, op) => ({name, mcol: {Ghost_Main: col}, op: op || 0.62});
  const C = [
    // ---------- players & characters ----------
    {id: 'player', cat: 'players', icon: '🧍', name: 'Player (Scottish Lad)', file: M + 'scottish-base-v2/scottish-far.glb', hd: M + 'scottish-base-v2/scottish-base.glb',
      note: 'Phone version loads first. Tap "Load HD" in View for the full 4K one (big file, best on TV).',
      extra: [ext('p_skin', 'Skin detail', A + 'skin-detail-mdl.webp', 'auto', TH + 'a_skin-detail-mdl.jpg'), ext('p_hair', 'Hair strands', A + 'hair-strand-1471.webp', 'auto', TH + 'a_hair-strand-1471.jpg'),
        ext('p_hand', 'Hand skin detail', A + 'hand-skin-detail-mdl.webp', 'auto', TH + 'a_hand-skin-detail-mdl.jpg'), ext('p_hand2', 'First-person hand skin', M + 'fp-hands-1275/hand-skin.png', 'auto', null), ext('p_linen', 'Soft linen sleeve', M + 'fp-hands-1275/linen-soft.png', 'auto', null)]},
    {id: 'player_jet', cat: 'players', icon: '🚀', name: 'Player with Jetpack (HD)', file: M + 'scottish-base-v2/scottish-base-with-jetpack.glb', heavy: true},
    {id: 'highlander', cat: 'players', icon: '🏴', name: 'Highlander (Buff)', file: M + 'scottish-buff-v1/scottish-buff-far.glb', hd: M + 'scottish-buff-v1/scottish-buff-near-jetpack.glb',
      note: 'Phone version loads first. "Load HD" in View gets the full one (big file).'},
    {id: 'crystal', cat: 'players', icon: '💎', name: 'Crystal Armour', file: M + 'scottish-base-v2/crystal-armour-far.glb', hd: M + 'scottish-base-v2/crystal-armour.glb',
      looks: [{name: 'Original'}, {name: 'Ice blue', mcol: {Far_ArmorTintable: 0x9fd8ff, ArmorTintable: 0x9fd8ff}}, {name: 'Gold', mcol: {Far_ArmorTintable: 0xe8c060, ArmorTintable: 0xe8c060}}, {name: 'Ruby', mcol: {Far_ArmorTintable: 0xd04050, ArmorTintable: 0xd04050}}]},
    {id: 'clansman', cat: 'players', icon: '⚔️', name: 'Clansman', file: M + 'clansman.glb'},
    // ---------- animals ----------
    {id: 'sheep', cat: 'animals', icon: '🐑', name: 'Sheep', file: M + 'sheep2.glb',
      looks: [{name: 'White'}, {name: 'Cream', tint: 0xe4d6b4}, {name: 'Grey', tint: 0x8c8a86}, {name: 'Brown', tint: 0x6e5038}, {name: 'Black', tint: 0x2e2a28}],
      extra: [ext('sh2', 'Sheep fleece 2K', A + 'sheep2_2k.webp', 'TexMap', TH + 'a_sheep2_2k.jpg'), ext('sh2s', 'Sheared sheep 2K', A + 'sheep2s_2k.webp', 'TexMap', TH + 'a_sheep2s_2k.jpg'),
        ext('sh4', 'Sheep fleece 4K (TV)', A + 'sheep2_4k.webp', 'TexMap', TH + 'a_sheep2_4k.jpg', 1), ext('sh4s', 'Sheared sheep 4K (TV)', A + 'sheep2s_4k.webp', 'TexMap', TH + 'a_sheep2s_4k.jpg', 1)]},
    {id: 'sheep_old', cat: 'animals', icon: '🐑', name: 'Sheep (old HD)', file: M + 'sheep.glb'},
    {id: 'pig', cat: 'animals', icon: '🐖', name: 'Pig', file: M + 'pig3.glb', extra: [ext('pig2k', 'Pig skin 2K', A + 'pig3_2k.webp', 'PigSkin', TH + 'a_pig3_2k.jpg')]},
    {id: 'duck', cat: 'animals', icon: '🦆', name: 'Duck', file: M + 'duck.glb'},
    {id: 'haggis', cat: 'animals', icon: '🟤', name: 'Haggis', file: M + 'haggis.glb'},
    {id: 'haggis2', cat: 'animals', icon: '🟤', name: 'Haggis (furry HD)', file: M + 'haggis2.glb'},
    {id: 'hound', cat: 'animals', icon: '🐕', name: 'Hound', file: M + 'hound.glb', looks: [{name: 'Hound', tint: 0x9a5a48}, {name: 'Comet Collie', tint: 0x7a96e0, emis: 0x101c40}, {name: 'Plain'}]},
    {id: 'bee', cat: 'animals', icon: '🐝', name: 'Bee', file: M + 'bee.glb'},
    {id: 'frog', cat: 'animals', icon: '🐸', name: 'Puddock Gob (Frog)', file: M + 'frog.glb', looks: [{name: 'Puddock Gob', mcol: {Frog_Main: 0x6f8a4a, Frog_Secondary: 0xb8b088}}, {name: 'Original'}]},
    {id: 'horse', cat: 'animals', icon: '🦄', name: 'White Horse / Unicorn', file: M + 'whorse.glb', looks: [{name: 'Original'}, {name: 'Unicorn', mcol: {Main: 0xf4f2f6, Main_Light: 0xe2e0ea, Hair: 0xd8e4f4, Hooves: 0xb8c0d0, Muzzle: 0xd8ccd4}, emis: 0x1a1a22}]},
    {id: 'dragon', cat: 'animals', icon: '🐉', name: 'Dragon', file: M + 'dragon.glb'},
    // ---------- monsters ----------
    {id: 'zombie', cat: 'monsters', icon: '🧟', name: 'Zombie', file: M + 'zombie.glb'},
    {id: 'skeleton', cat: 'monsters', icon: '💀', name: 'Skeleton', file: M + 'skeleton.glb', looks: [{name: 'Skeleton'}, {name: 'Black Skeleton', tint: 0x3a3a40}, {name: 'Blaze Skeleton', mcol: {Skeleton: 0xffa860}, emis: 0x5a1a00}]},
    {id: 'spider', cat: 'monsters', icon: '🕷️', name: 'Spider', file: M + 'spider.glb'},
    {id: 'imp', cat: 'monsters', icon: '😈', name: 'Imp', file: M + 'imp.glb'},
    {id: 'ghost', cat: 'monsters', icon: '👻', name: 'Ghost', file: M + 'ghost.glb', looks: [ghost('Ghost', 0xe8e4f0), ghost('Linen Ghaist', 0xf2f2f2), ghost('Mist Moaner', 0xd0d6dc, 0.5), ghost("Greetin' Bairn", 0xe6eef2), {name: 'Solid'}]},
    {id: 'yeti', cat: 'monsters', icon: '🦍', name: 'Snaw Yeti', file: M + 'yeti.glb'},
    {id: 'giant', cat: 'monsters', icon: '🗿', name: 'Crag Gruff (Giant)', file: M + 'giant.glb'},
    {id: 'slime', cat: 'monsters', icon: '🟢', name: 'Sludge Sooker (Slime)', file: M + 'slime.glb', looks: [{name: 'Sludge Sooker', mcol: {Body: 0x6f8a5a}, op: 0.88}, {name: 'Droplet', mcol: {Body: 0x7f9a66}, op: 0.88}, {name: 'Original'}]},
    {id: 'skull', cat: 'monsters', icon: '☠️', name: 'Skull Wisp', file: M + 'skull.glb', looks: [{name: 'Skull Wisp', mcol: {Main: 0xd8ccae, Main_Light: 0xf0e8d0}, emis: 0x2a2418}, {name: 'Original'}]},
    {id: 'robot', cat: 'monsters', icon: '🤖', name: 'Govan Gearheid (Robot)', file: M + 'robot.glb', looks: [{name: 'Govan Gearheid', mcol: {Main: 0x9aa3ab}}, {name: 'Original'}]},
    // ---------- classic mobs (built in code, copied from the game) ----------
    {id: 'c_sheep', cat: 'classic', icon: '🐑', name: 'Classic Blackface Sheep', classic: 'sheep', looks: [{name: 'Plain'}, {name: 'With tam o\' shanter', tam: true}],
      extra: ['wool', 'wool_blue', 'wool_orange', 'wool_purple', 'wool_yellow', 'sheep_wool', 'sheep_face'].map(k => ext('t_' + k, k.replace(/_/g, ' '), T + k + '.' + (k.startsWith('wool_') ? 'jpg' : 'jpg'), 'wool', TH + 'tex_' + k + '.jpg'))},
    {id: 'c_haggis', cat: 'classic', icon: '🟤', name: 'Classic Haggis', classic: 'haggis', extra: ['haggis_fur', 'haggis_coat'].map(k => ext('t_' + k, k.replace(/_/g, ' '), T + k + '.jpg', 'haggis_fur', TH + 'tex_' + k + '.jpg'))},
    {id: 'c_zombie', cat: 'classic', icon: '🧟', name: 'Classic Zombie', classic: 'zombie', extra: [ext('t_zombie_skin', 'zombie skin', T + 'zombie_skin.jpg', 'zombie_skin', TH + 'tex_zombie_skin.jpg')]},
    {id: 'c_skeleton', cat: 'classic', icon: '💀', name: 'Classic Skeleton Archer', classic: 'skeleton', extra: ['bone_skin', 'bone_rib'].map(k => ext('t_' + k, k.replace(/_/g, ' '), T + k + '.jpg', k, TH + 'tex_' + k + '.jpg'))},
    {id: 'c_treeman', cat: 'classic', icon: '🌳', name: 'Treeman', classic: 'treeman', extra: ['treeman_bark', 'leaves'].map(k => ext('t_' + k, k.replace(/_/g, ' '), T + k + '.jpg', k, TH + 'tex_' + k + '.jpg'))},
    {id: 'c_spider', cat: 'classic', icon: '🕷️', name: 'Classic Cave Spider', classic: 'spider'},
    {id: 'c_puffer', cat: 'classic', icon: '🌱', name: 'Turf Puffer', classic: 'puffer', extra: ['grass_top', 'grass_side', 'dirt'].map(k => ext('t_' + k, k.replace(/_/g, ' '), T + k + '.jpg', k, TH + 'tex_' + k + '.jpg'))},
    {id: 'c_duck', cat: 'classic', icon: '🦆', name: 'Classic Mallard Duck', classic: 'duck', extra: [ext('t_duck_feather', 'duck feather', T + 'duck_feather.jpg', 'auto', TH + 'tex_duck_feather.jpg')]},
    {id: 'c_creeper', cat: 'classic', icon: '🟩', name: 'Thistle Creeper', classic: 'creeper', extra: ['creeper_skin', 'creeper_face'].map(k => ext('t_' + k, k.replace(/_/g, ' '), T + k + '.jpg', k, TH + 'tex_' + k + '.jpg'))},
    // ---------- props ----------
    {id: 'pistol', cat: 'props', icon: '🔫', name: 'Service Pistol', file: 'assets/guns/gun_pistol_2k.glb', hd: 'assets/guns/gun_pistol_4k.glb'},
    {id: 'rifle', cat: 'props', icon: '🎯', name: 'Bolt-Action Rifle', file: 'assets/guns/gun_rifle_2k.glb', hd: 'assets/guns/gun_rifle_4k.glb'}
  ];
  // blocks & plants (generated list); fold the five wool colours into one Wool block
  const B = (window.CATALOG_BLOCKS || []).slice(), wools = B.filter(b => /^block_wool/.test(b.id));
  if (wools.length > 1) { const w = wools.find(b => b.id === 'block_wool') || wools[0]; w.skins = wools.flatMap(b => b.skins.map(s => Object.assign({}, s, {name: b.name.replace('Wool ', '') || 'White'}))); w.skins[0].name = 'White';
    for (const b of wools) if (b !== w) B.splice(B.indexOf(b), 1); }
  for (const b of B) b.icon = b.kind === 'plant' ? '🌸' : '🧱';
  window.CATALOG = C.concat(B);
  window.CATS = [['all', 'Everything'], ['players', 'Players & People'], ['animals', 'Animals'], ['monsters', 'Monsters'], ['classic', 'Classic Mobs'], ['props', 'Weapons'], ['blocks', 'Blocks'], ['plants', 'Plants']];
})();
