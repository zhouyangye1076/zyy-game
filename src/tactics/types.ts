import type { AbilityId } from '../game/data/abilities';

export type PokeType =
  | 'Normal'
  | 'Fire'
  | 'Water'
  | 'Grass'
  | 'Electric'
  | 'Ice'
  | 'Fighting'
  | 'Poison'
  | 'Ground'
  | 'Flying'
  | 'Psychic'
  | 'Bug'
  | 'Rock'
  | 'Ghost'
  | 'Dragon'
  | 'Dark'
  | 'Steel'
  | 'Fairy';

export type TerrainType =
  | 'grass'
  | 'tall_grass'
  | 'road'
  | 'town_floor'
  | 'cave_floor'
  | 'mine_floor'
  | 'ice_slide'
  | 'stairs'
  | 'bridge'
  | 'water'
  | 'rock'
  | 'snow'
  | 'lava'
  | 'sand'
  | 'gym_floor'
  | 'galactic_floor'
  | 'electric_tile'
  | 'heal_spring'
  | 'ruin'
  | 'distortion'
  | 'switch_off'
  | 'switch_on'
  | 'warp_cyan'
  | 'warp_gold'
  | 'iron_gate'
  | 'portal_mat';

export type PropType =
  | 'tree_oak'
  | 'tree_maple_red'
  | 'tree_maple_gold'
  | 'tree_pine'
  | 'pokecenter'
  | 'pokemart'
  | 'gym_arena'
  | 'prof_lab'
  | 'house_pink'
  | 'house_teal'
  | 'house_green'
  | 'dojo_small'
  | 'chateau_grand'
  | 'ruin_shrine'
  | 'ruin_temple'
  | 'galactic_tower'
  | 'lighthouse'
  | 'cave_entrance'
  | 'flowerbed'
  | 'fence_h'
  | 'statue_dragon'
  | 'rock_peak'
  | 'snow_peak'
  | 'boulder'
  | 'signpost'
  | 'item_ball'
  | 'stone_well'
  | 'wood_bridge'
  | 'street_lamp'
  | 'lantern'
  | 'cut_tree';

export type FieldSkill = 'fly' | 'surf' | 'strength' | 'cut';

/**
 * Organic Multi-Role Tendencies (`自然多职业偏好` — derived from stats & moves, supporting 1–2 tags per unit!):
 * `坦克` | `战士` | `刺客` | `法师` | `射手` | `炮台` | `奶妈` | `草根` | `领袖`
 */
export type RoleTendency =
  | 'tank'
  | 'warrior'
  | 'assassin'
  | 'mage'
  | 'archer'
  | 'artillery'
  | 'healer'
  | 'grassroots'
  | 'leader';

export const ROLE_TENDENCY_META: Record<
  RoleTendency,
  { tag: string; color: string; desc: string }
> = {
  tank: { tag: '坦克', color: '#44689c', desc: '高血厚甲，扼守咽喉吸收火力' },
  warrior: { tag: '战士', color: '#b84838', desc: '攻守兼备，正面撕裂敌军防线' },
  assassin: { tag: '刺客', color: '#2878b8', desc: '高机动高爆发，迂回奇袭敌后脆皮' },
  mage: { tag: '法师', color: '#7c48b8', desc: '高特攻低物防，远程法术专破重甲' },
  archer: { tag: '射手', color: '#388898', desc: '2-3格精准远程点射与防空压制' },
  artillery: { tag: '炮台', color: '#a85428', desc: '超远程范围重火力轰炸，近身脆弱' },
  healer: { tag: '奶妈', color: '#2e9464', desc: '远程治疗续航与净化援护' },
  grassroots: { tag: '草根', color: '#7c7444', desc: '资质平凡却重情重义，兄弟结阵同心死战' },
  leader: { tag: '领袖', color: '#9c7824', desc: '统帅全军，号令攻防、布设战术地雷' },
};

export type UnitArchetype = 'tank' | 'striker' | 'flier' | 'artillery' | 'support';

export const ARCHETYPE_META: Record<
  UnitArchetype,
  { tag: string; name: string; color: string; rule: string }
> = {
  tank: {
    tag: '坦克',
    name: '重装坦克',
    color: '#486898',
    rule: '高防前排卡位(ZOC)，保护后排',
  },
  striker: {
    tag: '战士',
    name: '近战先锋',
    color: '#c04438',
    rule: '正面攻坚破甲，贴身压制远程',
  },
  flier: {
    tag: '刺客',
    name: '机动奇袭',
    color: '#2e80c8',
    rule: '翻山渡水绕后切脆皮，惧防空火力',
  },
  artillery: {
    tag: '炮台',
    name: '远程火力',
    color: '#7c48b8',
    rule: '2-3格高伤低防，远程轰击免受近战反击',
  },
  support: {
    tag: '奶妈',
    name: '统帅医护',
    color: '#2e8c60',
    rule: '二线治疗、号令增益与布雷支援',
  },
};

export const FIELD_SKILL_META: Record<FieldSkill, { tag: string; name: string; color: string; desc: string }> = {
  fly: { tag: '飞', name: '飞行越障', color: '#4890d8', desc: '跨越岩石/栅栏/树木/水泽与5层悬崖遮挡' },
  surf: { tag: '浪', name: '冲浪渡水', color: '#2878c8', desc: '战场水泽畅行回血，同行时大地图可渡过河流湖泊' },
  strength: { tag: '力', name: '怪力移石', color: '#b86828', desc: '推动迷宫巨石机关，战场可撞飞近身岩石障碍' },
  cut: { tag: '斩', name: '居合斩树', color: '#389848', desc: '劈开挡路荆棘小树，开辟隐藏捷径与侧翼通道' },
};

export function getUnitFieldSkills(u: {
  speciesId?: string;
  types: PokeType[];
  moveMode: MoveMode;
  abilityId?: string;
  isTrainer?: boolean;
}): FieldSkill[] {
  if (u.isTrainer) return [];
  const out: FieldSkill[] = [];
  const sid = u.speciesId ?? '';

  if (
    u.types.includes('Flying') ||
    u.moveMode === 'fly' ||
    u.moveMode === 'levitate' ||
    u.abilityId === 'levitate'
  ) {
    out.push('fly');
  }
  if (u.types.includes('Water') || u.moveMode === 'swim') {
    out.push('surf');
  }
  if (
    u.types.includes('Fighting') ||
    u.types.includes('Rock') ||
    u.types.includes('Ground') ||
    u.types.includes('Steel') ||
    u.types.includes('Dragon') ||
    ['turtwig', 'grotle', 'torterra', 'monferno', 'infernape', 'empoleon', 'gyarados', 'luxray', 'electivire', 'magmortar', 'snorlax', 'munchlax'].includes(sid)
  ) {
    out.push('strength');
  }
  if (
    u.types.includes('Grass') ||
    u.types.includes('Bug') ||
    ['chimchar', 'monferno', 'infernape', 'piplup', 'prinplup', 'empoleon', 'shinx', 'luxio', 'luxray', 'sneasel', 'weavile', 'riolu', 'lucario', 'gible', 'gabite', 'garchomp', 'gallade'].includes(sid)
  ) {
    out.push('cut');
  }
  return out;
}

/**
 * 4 Cardinal Directions on the NDS Orthogonal Map:
 * 0: 北面 / 背面 (Up / North, -Y)
 * 1: 右 (Right / East, +X)
 * 2: 正面 (Down / South, +Y)
 * 3: 左 (Left / West, -X)
 */
export type Facing = 0 | 1 | 2 | 3;

export type MoveMode = 'walk' | 'swim' | 'fly' | 'levitate';

export type StatusEffect = 'none' | 'burn' | 'paralyze' | 'poison' | 'sleep';

export type AOEShape = 'single' | 'line' | 'cross' | 'diamond' | 'ring' | 'self';

export interface ArenaBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

export interface TacticalMove {
  id: string;
  name: string;
  type: PokeType;
  category: 'Physical' | 'Special' | 'Status';
  power: number;
  maxPP: number;
  minRange: number;
  maxRange: number;
  aoe: AOEShape;
  aoeRadius?: number;
  vTolerance: number;
  /** Priority move tag ('fast' = quick priority strike, immune to melee counterattack) */
  priority?: 'fast' | 'normal' | 'heavy';
  critBonus?: number;
  healPercent?: number;
  /** Drains % of dealt damage back to attacker (e.g. 吸取 / 超级吸取 / 终极吸取) */
  drainPercent?: number;
  /** Fixed nostalgic damage (e.g. 龙之怒 25 固定伤害) */
  fixedDamage?: number;
  inflictStatus?: StatusEffect;
  statusChance?: number;
  selfBuff?: 'atk' | 'def' | 'sp' | 'spd' | 'atk2' | 'def2';
  allyBuff?: 'atk' | 'def' | 'spd' | 'atk_spd';
  enemyDebuff?: 'atk' | 'def' | 'spd';
  debuffChance?: number;
  /** Places a tactical guerrilla landmine on an empty adjacent tile (`地雷战` mechanic!) */
  placeMine?: 'blast';
  isBasic?: boolean;
  desc: string;
}

export interface TileCell {
  terrain: TerrainType;
  height: number; // 0..5 pseudo-3D elevation
  deco?: PropType;
  /** Pushable Strength boulder for dungeon puzzles! */
  pushBoulder?: boolean;
  /** Puzzle gate ID controlled by switches/levers/keys */
  gateId?: string;
  /** Puzzle switch / statue lever ID */
  switchId?: string;
  /** Paired warp pad destination on this map */
  warpTo?: { x: number; y: number };
  /** Authentic Pokémon Platinum one-way jump ledge ('S' = can hop North->South, blocks South->North!) */
  ledge?: 'S';
  /** Blocks walking */
  blocked?: boolean;
  /** Multi-tile building footprint [widthX, depthY] placed on top-left corner (x, y) */
  buildingFootprint?: [number, number];
  /** Tactical Guerrilla Landmine (`地雷战` — explodes when enemy ground unit steps on tile, dealing 35% HP, -1 Def & halting move!) */
  landmine?: { team: 'player' | 'enemy'; kind: 'blast' };
  /** Named sub-area banner */
  regionId?: string;
}

export interface UnitMoveSlot {
  moveId: string;
  pp: number;
  maxPP: number;
}

export type UnitEmote = '!' | '?' | '...' | '怒' | '♪' | '汗' | '♥';

export type AIRole = 'vanguard' | 'guard' | 'boss';

export interface BattleUnit {
  uid: string;
  team: 'player' | 'ally' | 'enemy';
  isTrainer?: boolean;
  isHeroLeader?: boolean;
  trainerId?: string;
  isBoss?: boolean;
  aiRole?: AIRole;
  aiActivated?: boolean;
  trainerTag?: string;
  trainerPortrait?: string;
  speciesId: string;
  archetype?: UnitArchetype;
  roleTags?: RoleTendency[];
  companionId?: string;
  bondGroup?: 'grassroots_trio';
  gritUsed?: boolean;
  bio?: string;
  isVipRescue?: boolean;
  dexNo: number;
  name: string;
  abilityId: AbilityId;
  level: number;
  exp: number;
  x: number;
  y: number;
  facing: Facing;

  hp: number;
  maxHp: number;
  atk: number;
  def: number;
  spAtk: number;
  spDef: number;
  spd: number;
  moveRange: number;
  jump: number;

  types: PokeType[];
  moveMode: MoveMode;
  moves: UnitMoveSlot[];
  heldItem?: string;

  status: StatusEffect;
  statusTurns: number;
  /** Positive = buffed (+1..+3), Negative = debuffed (-1..-3) */
  atkStage: number;
  defStage: number;
  spdStage: number;
  /** Tactics Ogre / HOMM5 Initiative Wait-Time counter (0 = acting now; lower acts sooner!) */
  wt: number;

  moved: boolean;
  acted: boolean;
  rosterUid?: string;

  // Open-world exploration & NPC metadata
  hideOverheadBar?: boolean;
  overheadQuestTag?: string;
  npcId?: string;
  encounterId?: string;

  // Live animation & cutscene choreography state
  displayHp?: number;
  walkCycle?: number;
  lungeX?: number;
  lungeY?: number;
  renderX?: number;
  renderY?: number;
  renderH?: number;
  jumpArc?: number;
  flashFrames?: number;
  animState?: 'idle' | 'walk' | 'attack' | 'hurt' | 'throw';
  animTimer?: number;
  emote?: UnitEmote;
  emoteTimer?: number;
  hiddenInCutscene?: boolean;
  /** True once this unit's Fire Emblem style defeat/retreat quote has been queued/played */
  retreatQuotePlayed?: boolean;
  /** Keeps a 0-HP unit visibly reeling on the map until its retreat quote finishes */
  retreatPending?: boolean;
  /** Smooth post-quote flicker & dissolve fade-out timer (seconds) before disappearing */
  retreatFadeTimer?: number;
}
