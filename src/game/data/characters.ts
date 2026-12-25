export interface CharacterProfile {
  id: string;
  name: string;
  title: string;
  faction: 'ally' | 'gym' | 'galactic' | 'town';
  accent: string;
  portrait: string;
  /** Genuine 4x4 NDS Overworld Walking Sprite Sheet (Row 0=Down, 1=Left, 2=Right, 3=Up) */
  overworldSheet: string;
}

export const CHARACTERS: Record<string, CharacterProfile> = {
  lucas: {
    id: 'lucas',
    name: '明辉',
    title: '双叶义勇少年统帅',
    faction: 'ally',
    accent: '#5b88b8',
    portrait: './assets/trainers/lucas.png',
    overworldSheet: './assets/overworld/dp_hero.png',
  },
  dawn: {
    id: 'dawn',
    name: '小光',
    title: '双叶义勇少女统帅',
    faction: 'ally',
    accent: '#c96f88',
    portrait: './assets/trainers/dawn.png',
    overworldSheet: './assets/overworld/dp_heroine.png',
  },
  barry: {
    id: 'barry',
    name: '阿驯',
    title: '双叶先锋游骑 · 挚友',
    faction: 'ally',
    accent: '#d48d3b',
    portrait: './assets/trainers/barry.png',
    overworldSheet: './assets/overworld/chars/sinnoh_barry.png',
  },
  rowan: {
    id: 'rowan',
    name: '山梨博士',
    title: '神奥博物院宿儒',
    faction: 'ally',
    accent: '#8fa0b5',
    portrait: './assets/trainers/rowan.png',
    overworldSheet: './assets/overworld/chars/sinnoh_rowan.png',
  },
  cynthia: {
    id: 'cynthia',
    name: '竹兰',
    title: '神奥冠军 · 古史守望者',
    faction: 'ally',
    accent: '#d6b665',
    portrait: './assets/trainers/cynthia.png',
    overworldSheet: './assets/overworld/chars/sinnoh_cynthia.png',
  },
  looker: {
    id: 'looker',
    name: '帅哥 (Looker)',
    title: '国际刑警密探调查官',
    faction: 'ally',
    accent: '#b88d58',
    portrait: './assets/trainers/looker.png',
    overworldSheet: './assets/overworld/chars/sinnoh_looker.png',
  },
  riley: {
    id: 'riley',
    name: '亚玄',
    title: '钢铁岛波导武士',
    faction: 'ally',
    accent: '#4a7fb8',
    portrait: './assets/trainers/riley.png',
    overworldSheet: './assets/overworld/chars/sinnoh_riley.png',
  },

  // Town & War-Camp NPCs (100% Matching Portraits, Mugshots & 4x4 Overworld Sheets!)
  nurse: {
    id: 'nurse',
    name: '乔伊',
    title: '战地军医帐疗养师',
    faction: 'town',
    accent: '#d47c94',
    portrait: './assets/trainers/nurse.png',
    overworldSheet: './assets/overworld/chars/sinnoh_nurse.png',
  },
  blacksmith: {
    id: 'blacksmith',
    name: '钢铁老匠',
    title: '军需圆柑雷与古铁匠师',
    faction: 'town',
    accent: '#c49038',
    portrait: './assets/trainers/blacksmith.png',
    overworldSheet: './assets/overworld/chars/sinnoh_blacksmith.png',
  },
  mom: {
    id: 'mom',
    name: '妈妈',
    title: '双叶故园守望慈母',
    faction: 'town',
    accent: '#c97e63',
    portrait: './assets/trainers/mom.png',
    overworldSheet: './assets/overworld/chars/sinnoh_mom.png',
  },
  elder: {
    id: 'elder',
    name: '神奥长老',
    title: '天冠山古史守祠长老',
    faction: 'town',
    accent: '#b8a682',
    portrait: './assets/trainers/elder.png',
    overworldSheet: './assets/overworld/chars/sinnoh_elder.png',
  },
  relearner: {
    id: 'relearner',
    name: '招式回忆爷爷',
    title: '神奥古招式传承学者',
    faction: 'town',
    accent: '#7ea87e',
    portrait: './assets/trainers/relearner.png',
    overworldSheet: './assets/overworld/chars/sinnoh_relearner.png',
  },

  // Team Galactic
  cyrus: {
    id: 'cyrus',
    name: '赤日',
    title: '银河军团统帅 · 断界者',
    faction: 'galactic',
    accent: '#62b2b8',
    portrait: './assets/trainers/cyrus.png',
    overworldSheet: './assets/overworld/chars/sinnoh_cyrus.png',
  },
  mars: {
    id: 'mars',
    name: '伙星',
    title: '银河军团三大统领',
    faction: 'galactic',
    accent: '#cc5262',
    portrait: './assets/trainers/mars.png',
    overworldSheet: './assets/overworld/chars/sinnoh_mars.png',
  },
  jupiter: {
    id: 'jupiter',
    name: '岁星',
    title: '银河军团三大统领',
    faction: 'galactic',
    accent: '#a46ec8',
    portrait: './assets/trainers/jupiter.png',
    overworldSheet: './assets/overworld/chars/sinnoh_jupiter.png',
  },
  saturn: {
    id: 'saturn',
    name: '镇星',
    title: '银河军团三大统领',
    faction: 'galactic',
    accent: '#548ec4',
    portrait: './assets/trainers/saturn.png',
    overworldSheet: './assets/overworld/chars/sinnoh_saturn.png',
  },
  charon: {
    id: 'charon',
    name: '冥王',
    title: '银河军团首席机关博士',
    faction: 'galactic',
    accent: '#a48494',
    portrait: './assets/trainers/charon.png',
    overworldSheet: './assets/overworld/chars/sinnoh_charon.png',
  },
  grunt_m: {
    id: 'grunt_m',
    name: '银河队士兵',
    title: '银河征讨军步卒',
    faction: 'galactic',
    accent: '#66b4b0',
    portrait: './assets/trainers/grunt_m.png',
    overworldSheet: './assets/overworld/chars/sinnoh_grunt_m.png',
  },
  grunt_f: {
    id: 'grunt_f',
    name: '银河队女兵',
    title: '银河征讨军斥候',
    faction: 'galactic',
    accent: '#66b4b0',
    portrait: './assets/trainers/grunt_f.png',
    overworldSheet: './assets/overworld/chars/sinnoh_grunt_f.png',
  },

  // Sinnoh Gym Leaders (Fortress Wardens)
  roark: {
    id: 'roark',
    name: '瓢太',
    title: '黑金矿城守将 · 磐岩壁垒',
    faction: 'gym',
    accent: '#b88c48',
    portrait: './assets/trainers/roark.png',
    overworldSheet: './assets/overworld/chars/sinnoh_roark.png',
  },
  gardenia: {
    id: 'gardenia',
    name: '菜种',
    title: '百代林砦守将 · 苍林巡卫',
    faction: 'gym',
    accent: '#5ea462',
    portrait: './assets/trainers/gardenia.png',
    overworldSheet: './assets/overworld/chars/sinnoh_gardenia.png',
  },
  maylene: {
    id: 'maylene',
    name: '阿李',
    title: '帷幕武城守将 · 赤足拳豪',
    faction: 'gym',
    accent: '#c85e5e',
    portrait: './assets/trainers/maylene.png',
    overworldSheet: './assets/overworld/chars/sinnoh_maylene.png',
  },
  wake: {
    id: 'wake',
    name: '吉宪',
    title: '湿原水寨守将 · 激流假面',
    faction: 'gym',
    accent: '#4c96c4',
    portrait: './assets/trainers/wake.png',
    overworldSheet: './assets/overworld/chars/sinnoh_wake.png',
  },
  fantina: {
    id: 'fantina',
    name: '梅丽莎',
    title: '家缘古城守将 · 冥灯挽歌',
    faction: 'gym',
    accent: '#9260b8',
    portrait: './assets/trainers/fantina.png',
    overworldSheet: './assets/overworld/chars/sinnoh_fantina.png',
  },
  candice: {
    id: 'candice',
    name: '小菘',
    title: '切锋雪塞守将 · 凛霜冰华',
    faction: 'gym',
    accent: '#7cb4cc',
    portrait: './assets/trainers/candice.png',
    overworldSheet: './assets/overworld/chars/sinnoh_candice.png',
  },
  volkner: {
    id: 'volkner',
    name: '电次',
    title: '滨海烽燧守将 · 雷霆孤星',
    faction: 'gym',
    accent: '#d4b046',
    portrait: './assets/trainers/volkner.png',
    overworldSheet: './assets/overworld/chars/sinnoh_volkner.png',
  },
};

/** Returns the Fire Emblem GBA style close-up pixel bust mugshot for any character ID */
export function getCharacterMugshot(charId: string): string {
  const profile = CHARACTERS[charId] ?? CHARACTERS.lucas;
  const base = profile.portrait.split('/').pop() ?? 'lucas.png';
  return `./assets/mugshots/${base}`;
}
