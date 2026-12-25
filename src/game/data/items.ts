export type ItemCategory = 'material' | 'medicine' | 'stone' | 'held';

export interface GameItemDef {
  id: string;
  name: string;
  category: ItemCategory;
  icon: string;
  color: string;
  battleUsable?: boolean;
  healHp?: number;
  cureStatus?: boolean;
  restorePP?: number;
  desc: string;
}

export const ITEMS: Record<string, GameItemDef> = {
  // Battle Loot Materials (Crafting loop for Medicines, Evolution Stones & Tactical Relics!)
  apricorn: {
    id: 'apricorn',
    name: '神奥圆柑果',
    category: 'material',
    icon: './assets/items/apricorn.png',
    color: '#e87848',
    desc: '神奥山林结出的坚韧果实，用于调配浓缩伤药与锻造战术护符。',
  },
  berry_oran: {
    id: 'berry_oran',
    name: '橙橙果',
    category: 'material',
    icon: './assets/items/berry_oran.png',
    color: '#4ca8ff',
    desc: '甘甜多汁的蓝果，用于调配各类伤药与回血剩饭护符。',
  },
  berry_leppa: {
    id: 'berry_leppa',
    name: '苹野果',
    category: 'material',
    icon: './assets/items/berry_leppa.png',
    color: '#ff5e5e',
    desc: '蕴含活力的红果，提炼PP回复补剂的核心原料。',
  },
  stardust: {
    id: 'stardust',
    name: '星之沙',
    category: 'material',
    icon: './assets/items/stardust.png',
    color: '#ffe07d',
    desc: '天冠山脉闪烁灵光的星沙，合成进化石与疾风护符的催化剂。',
  },
  shard_red: {
    id: 'shard_red',
    name: '红色碎片',
    category: 'material',
    icon: './assets/items/shard_red.png',
    color: '#ff6b4a',
    desc: '神奥古矿脉发掘的赤晶，可炼成火之石、熔岩增幅器与木炭。',
  },
  shard_blue: {
    id: 'shard_blue',
    name: '蓝色碎片',
    category: 'material',
    icon: './assets/items/shard_blue.png',
    color: '#4da6ff',
    desc: '古代苍蓝结晶，可炼成水之石、冰之石与神秘水滴。',
  },
  shard_yellow: {
    id: 'shard_yellow',
    name: '黄色碎片',
    category: 'material',
    icon: './assets/items/shard_yellow.png',
    color: '#ffd43b',
    desc: '古代雷光结晶，可炼成雷之石、电力增幅器与磁铁。',
  },
  shard_green: {
    id: 'shard_green',
    name: '绿色碎片',
    category: 'material',
    icon: './assets/items/shard_green.png',
    color: '#57cc99',
    desc: '古代翠绿结晶，可炼成叶之石、觉醒之石与奇迹种子。',
  },
  kings_metal: {
    id: 'kings_metal',
    name: '神奥精金',
    category: 'material',
    icon: './assets/items/kings_metal.png',
    color: '#c2cfe0',
    desc: '银河队干部与道馆试炼授予的稀有精金，可锻造金属膜、守护重铠与锐利之爪。',
  },

  // Medicines & PP Restoratives (Usable in combat by Trainer or any unit!)
  potion: {
    id: 'potion',
    name: '伤药',
    category: 'medicine',
    icon: './assets/items/potion.png',
    color: '#58d68d',
    battleUsable: true,
    healHp: 25,
    desc: '恢复己方伙伴 25 点 HP。',
  },
  super_potion: {
    id: 'super_potion',
    name: '好伤药',
    category: 'medicine',
    icon: './assets/items/super_potion.png',
    color: '#34e89e',
    battleUsable: true,
    healHp: 60,
    desc: '恢复己方伙伴 60 点 HP。',
  },
  full_restore: {
    id: 'full_restore',
    name: '全复药',
    category: 'medicine',
    icon: './assets/items/full_restore.png',
    color: '#9bf8cb',
    battleUsable: true,
    healHp: 999,
    cureStatus: true,
    desc: '完全回满生命值，并解除一切异常状态！',
  },
  pp_ether: {
    id: 'pp_ether',
    name: 'PP多项补剂',
    category: 'medicine',
    icon: './assets/items/pp_ether.png',
    color: '#ff7aa8',
    battleUsable: true,
    restorePP: 6,
    desc: '使目标所有招式立即恢复 6 点 PP！',
  },
  pp_max_elixir: {
    id: 'pp_max_elixir',
    name: 'PP全补灵药',
    category: 'medicine',
    icon: './assets/items/pp_max_elixir.png',
    color: '#d980fa',
    battleUsable: true,
    restorePP: 99,
    desc: '使目标所有招式的 PP 完全回满！',
  },

  // Evolution Items
  fire_stone: {
    id: 'fire_stone',
    name: '火之石',
    category: 'stone',
    icon: './assets/items/fire_stone.png',
    color: '#ff6b35',
    desc: '可令伊布进化为火伊布。',
  },
  water_stone: {
    id: 'water_stone',
    name: '水之石',
    category: 'stone',
    icon: './assets/items/water_stone.png',
    color: '#3a86ff',
    desc: '可令伊布进化为水伊布。',
  },
  thunder_stone: {
    id: 'thunder_stone',
    name: '雷之石',
    category: 'stone',
    icon: './assets/items/thunder_stone.png',
    color: '#ffbe0b',
    desc: '可令皮卡丘进化为雷丘、伊布进化为雷伊布。',
  },
  leaf_stone: {
    id: 'leaf_stone',
    name: '叶之石 (苔岩结晶)',
    category: 'stone',
    icon: './assets/items/leaf_stone.png',
    color: '#57cc99',
    desc: '蕴含百代森林苔岩气息，可令毒蔷薇进化为【罗丝雷朵】、伊布进化为【叶伊布】！',
  },
  ice_stone: {
    id: 'ice_stone',
    name: '冰之石 (冰岩结晶)',
    category: 'stone',
    icon: './assets/items/ice_stone.png',
    color: '#90e0ef',
    desc: '蕴含切锋冰原冻岩气息，可令伊布进化为【冰伊布】！',
  },
  dawn_stone: {
    id: 'dawn_stone',
    name: '觉醒之石',
    category: 'stone',
    icon: './assets/items/dawn_stone.png',
    color: '#64dfdf',
    desc: '神奥秘宝！可令奇鲁莉安进化为双刃剑豪【艾路雷朵】！',
  },
  metal_coat: {
    id: 'metal_coat',
    name: '金属膜',
    category: 'stone',
    icon: './assets/items/metal_coat.png',
    color: '#adb5bd',
    desc: '特殊金属涂层，可令飞天螳螂进化为【巨钳螳螂】！',
  },
  electirizer: {
    id: 'electirizer',
    name: '电力增幅器',
    category: 'stone',
    icon: './assets/items/electirizer.png',
    color: '#ffd166',
    desc: '澎湃电力引擎，可令电击兽进化为【电击魔兽】！',
  },
  magmarizer: {
    id: 'magmarizer',
    name: '熔岩增幅器',
    category: 'stone',
    icon: './assets/items/magmarizer.png',
    color: '#ff6b4a',
    desc: '炽热熔岩核心，可令鸭嘴火兽进化为【鸭嘴炎兽】！',
  },

  // Classic SRPG Tactical Held Equipment / Relics!
  guard_charm: {
    id: 'guard_charm',
    name: '守护护符',
    category: 'held',
    icon: './assets/items/kings_metal.png',
    color: '#9ec5fe',
    desc: '【战术装备】物防与特防提升 28%，前排盾卫承受集火必备！',
  },
  swift_plume: {
    id: 'swift_plume',
    name: '疾风星羽',
    category: 'held',
    icon: './assets/items/stardust.png',
    color: '#a8f5e8',
    desc: '【战术装备】战棋移动力 +1 格，走位突袭与救援极佳！',
  },
  leftovers: {
    id: 'leftovers',
    name: '吃剩的东西',
    category: 'held',
    icon: './assets/items/leftovers.png',
    color: '#7bf1a8',
    desc: '【战术装备】每回合开始自动恢复自身 12% 最大 HP。',
  },
  razor_claw: {
    id: 'razor_claw',
    name: '锐利之爪',
    category: 'held',
    icon: './assets/items/razor_claw.png',
    color: '#e5e5e5',
    desc: '【战术装备】会心暴击率 +20%！（亦可作为进化媒介令纽拉进化为玛狃拉）',
  },
  charcoal: {
    id: 'charcoal',
    name: '木炭',
    category: 'held',
    icon: './assets/items/charcoal.png',
    color: '#ff7b54',
    desc: '【战术装备】火属性招式威力提升 22%。',
  },
  mystic_water: {
    id: 'mystic_water',
    name: '神秘水滴',
    category: 'held',
    icon: './assets/items/mystic_water.png',
    color: '#4ea8de',
    desc: '【战术装备】水与冰属性招式威力提升 22%。',
  },
  magnet: {
    id: 'magnet',
    name: '磁铁',
    category: 'held',
    icon: './assets/items/magnet.png',
    color: '#ffd166',
    desc: '【战术装备】电属性招式威力提升 22%。',
  },
  miracle_seed: {
    id: 'miracle_seed',
    name: '奇迹种子',
    category: 'held',
    icon: './assets/items/miracle_seed.png',
    color: '#80ed99',
    desc: '【战术装备】草属性招式威力提升 22%。',
  },
};

export interface CraftingRecipe {
  id: string;
  outputId: string;
  outputCount: number;
  badgeReq: number;
  costs: { itemId: string; count: number }[];
}

export const RECIPES: CraftingRecipe[] = [
  { id: 'r_potion', outputId: 'potion', outputCount: 3, badgeReq: 0, costs: [{ itemId: 'berry_oran', count: 2 }] },
  {
    id: 'r_super_potion',
    outputId: 'super_potion',
    outputCount: 2,
    badgeReq: 0,
    costs: [
      { itemId: 'berry_oran', count: 2 },
      { itemId: 'apricorn', count: 2 },
    ],
  },
  {
    id: 'r_full_restore',
    outputId: 'full_restore',
    outputCount: 2,
    badgeReq: 2,
    costs: [
      { itemId: 'berry_oran', count: 2 },
      { itemId: 'shard_green', count: 1 },
      { itemId: 'stardust', count: 1 },
    ],
  },
  { id: 'r_pp_ether', outputId: 'pp_ether', outputCount: 2, badgeReq: 0, costs: [{ itemId: 'berry_leppa', count: 2 }] },
  {
    id: 'r_pp_max',
    outputId: 'pp_max_elixir',
    outputCount: 1,
    badgeReq: 1,
    costs: [
      { itemId: 'berry_leppa', count: 2 },
      { itemId: 'stardust', count: 1 },
    ],
  },
  {
    id: 'r_guard_charm',
    outputId: 'guard_charm',
    outputCount: 1,
    badgeReq: 0,
    costs: [
      { itemId: 'apricorn', count: 3 },
      { itemId: 'stardust', count: 1 },
    ],
  },
  {
    id: 'r_swift_plume',
    outputId: 'swift_plume',
    outputCount: 1,
    badgeReq: 1,
    costs: [
      { itemId: 'stardust', count: 2 },
      { itemId: 'apricorn', count: 2 },
    ],
  },
  {
    id: 'r_leftovers',
    outputId: 'leftovers',
    outputCount: 1,
    badgeReq: 0,
    costs: [
      { itemId: 'berry_oran', count: 3 },
      { itemId: 'apricorn', count: 2 },
    ],
  },
  {
    id: 'r_dawn_stone',
    outputId: 'dawn_stone',
    outputCount: 1,
    badgeReq: 1,
    costs: [
      { itemId: 'shard_green', count: 2 },
      { itemId: 'stardust', count: 1 },
    ],
  },
  {
    id: 'r_thunder_stone',
    outputId: 'thunder_stone',
    outputCount: 1,
    badgeReq: 0,
    costs: [
      { itemId: 'shard_yellow', count: 2 },
      { itemId: 'stardust', count: 1 },
    ],
  },
  {
    id: 'r_fire_stone',
    outputId: 'fire_stone',
    outputCount: 1,
    badgeReq: 0,
    costs: [
      { itemId: 'shard_red', count: 2 },
      { itemId: 'stardust', count: 1 },
    ],
  },
  {
    id: 'r_water_stone',
    outputId: 'water_stone',
    outputCount: 1,
    badgeReq: 0,
    costs: [
      { itemId: 'shard_blue', count: 2 },
      { itemId: 'stardust', count: 1 },
    ],
  },
  {
    id: 'r_leaf_stone',
    outputId: 'leaf_stone',
    outputCount: 1,
    badgeReq: 1,
    costs: [
      { itemId: 'shard_green', count: 2 },
      { itemId: 'berry_oran', count: 1 },
    ],
  },
  {
    id: 'r_ice_stone',
    outputId: 'ice_stone',
    outputCount: 1,
    badgeReq: 2,
    costs: [
      { itemId: 'shard_blue', count: 2 },
      { itemId: 'stardust', count: 1 },
    ],
  },
  {
    id: 'r_metal_coat',
    outputId: 'metal_coat',
    outputCount: 1,
    badgeReq: 1,
    costs: [
      { itemId: 'kings_metal', count: 2 },
      { itemId: 'stardust', count: 1 },
    ],
  },
  {
    id: 'r_electirizer',
    outputId: 'electirizer',
    outputCount: 1,
    badgeReq: 2,
    costs: [
      { itemId: 'shard_yellow', count: 2 },
      { itemId: 'kings_metal', count: 1 },
    ],
  },
  {
    id: 'r_magmarizer',
    outputId: 'magmarizer',
    outputCount: 1,
    badgeReq: 2,
    costs: [
      { itemId: 'shard_red', count: 2 },
      { itemId: 'kings_metal', count: 1 },
    ],
  },
  {
    id: 'r_razor_claw',
    outputId: 'razor_claw',
    outputCount: 1,
    badgeReq: 1,
    costs: [
      { itemId: 'kings_metal', count: 2 },
      { itemId: 'shard_red', count: 1 },
    ],
  },
  { id: 'r_charcoal', outputId: 'charcoal', outputCount: 1, badgeReq: 0, costs: [{ itemId: 'shard_red', count: 2 }] },
  { id: 'r_mystic_water', outputId: 'mystic_water', outputCount: 1, badgeReq: 0, costs: [{ itemId: 'shard_blue', count: 2 }] },
  { id: 'r_magnet', outputId: 'magnet', outputCount: 1, badgeReq: 0, costs: [{ itemId: 'shard_yellow', count: 2 }] },
  { id: 'r_miracle_seed', outputId: 'miracle_seed', outputCount: 1, badgeReq: 0, costs: [{ itemId: 'shard_green', count: 2 }] },
];
