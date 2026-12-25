export type AbilityId =
  | 'overgrow'
  | 'blaze'
  | 'torrent'
  | 'intimidate'
  | 'levitate'
  | 'technician'
  | 'rough_skin'
  | 'clear_body'
  | 'inner_focus'
  | 'synchronize'
  | 'static'
  | 'flame_body'
  | 'motor_drive'
  | 'flash_fire'
  | 'water_absorb'
  | 'volt_absorb'
  | 'thick_fat'
  | 'dry_skin'
  | 'mold_breaker'
  | 'serene_grace'
  | 'snow_warning'
  | 'pressure'
  | 'adaptability'
  | 'guts';

export interface AbilityDef {
  id: AbilityId;
  name: string;
  desc: string;
}

export const ABILITIES: Record<AbilityId, AbilityDef> = {
  overgrow: {
    id: 'overgrow',
    name: '茂盛',
    desc: 'HP 低于 1/3 时，草属性招式威力提升至 1.5 倍！',
  },
  blaze: {
    id: 'blaze',
    name: '猛火',
    desc: 'HP 低于 1/3 时，火属性招式威力提升至 1.5 倍！',
  },
  torrent: {
    id: 'torrent',
    name: '激流',
    desc: 'HP 低于 1/3 时，水属性招式威力提升至 1.5 倍！',
  },
  intimidate: {
    id: 'intimidate',
    name: '威吓',
    desc: '开战或逼近时震慑周围敌军，令 2 格内敌方攻击力下降！',
  },
  levitate: {
    id: 'levitate',
    name: '飘浮',
    desc: '悬浮于半空，完全免疫地面属性招式（如地震），并可跨越水泽与熔岩！',
  },
  technician: {
    id: 'technician',
    name: '技术高手',
    desc: '威力 60 及以下的招式（如子弹拳、音速拳、电光一闪、燕返）威力提升 1.5 倍！',
  },
  rough_skin: {
    id: 'rough_skin',
    name: '粗糙皮肤',
    desc: '受到近身攻击时，坚硬鳞甲反伤攻击者 1/8 最大 HP！',
  },
  clear_body: {
    id: 'clear_body',
    name: '恒净之躯',
    desc: '纯粹的金属躯体，攻击与防御绝不会被对手的招式或威吓降低！',
  },
  inner_focus: {
    id: 'inner_focus',
    name: '精神力',
    desc: '心神合一，会心一击率提升 10%，且不受催眠困扰！',
  },
  synchronize: {
    id: 'synchronize',
    name: '同步',
    desc: '陷入灼伤、麻痹或中毒时，将相同异常状态同步传染给攻击者！',
  },
  static: {
    id: 'static',
    name: '静电',
    desc: '体表带电，受到近身攻击时有 30% 概率令对手陷入麻痹！',
  },
  flame_body: {
    id: 'flame_body',
    name: '火焰之躯',
    desc: '浑身炽热，受到近身攻击时有 30% 概率令对手陷入灼伤！',
  },
  motor_drive: {
    id: 'motor_drive',
    name: '电气引擎',
    desc: '完全免疫电属性伤害，被电击命中时反而强化自身攻击！',
  },
  flash_fire: {
    id: 'flash_fire',
    name: '引火',
    desc: '完全免疫火属性伤害，吸收火焰强化自身攻势！',
  },
  water_absorb: {
    id: 'water_absorb',
    name: '储水',
    desc: '完全免疫水属性伤害，被水系招式命中时回复 25% 最大 HP！',
  },
  volt_absorb: {
    id: 'volt_absorb',
    name: '蓄电',
    desc: '完全免疫电属性伤害，被电系招式命中时回复 25% 最大 HP！',
  },
  thick_fat: {
    id: 'thick_fat',
    name: '厚脂肪',
    desc: '厚实脂肪护体，受到的火属性与冰属性伤害减半！',
  },
  dry_skin: {
    id: 'dry_skin',
    name: '干燥皮肤',
    desc: '吸收水属性攻击并回复 25% HP（但受到火属性伤害增加 25%）。',
  },
  mold_breaker: {
    id: 'mold_breaker',
    name: '破格',
    desc: '霸道突击，攻击时无视目标的飘浮、厚脂肪、储水、引火等防御特性！',
  },
  serene_grace: {
    id: 'serene_grace',
    name: '天恩',
    desc: '天赐恩泽，招式附带的异常状态触发概率翻倍，且会心率+10%！',
  },
  snow_warning: {
    id: 'snow_warning',
    name: '降雪',
    desc: '唤起暴雪气场，冰属性招式威力提升 20%，每回合冻伤紧邻敌军！',
  },
  pressure: {
    id: 'pressure',
    name: '压迫感',
    desc: '神圣威压令自身受到的伤害降低 10%，且攻击者额外多消耗 1 点 PP！',
  },
  adaptability: {
    id: 'adaptability',
    name: '适应力',
    desc: '同属性招式一致加成（STAB）由 1.2 倍大幅强化为 1.5 倍！',
  },
  guts: {
    id: 'guts',
    name: '毅力',
    desc: '陷入灼伤、麻痹或中毒时斗志爆发，物理攻击反而提升至 1.45 倍！',
  },
};

export function getAbility(id?: AbilityId): AbilityDef {
  return (id && ABILITIES[id]) || ABILITIES.inner_focus;
}
