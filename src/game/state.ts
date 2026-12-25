import { assets } from '../engine/assets';
import { SaveManager } from '../engine/save';
import { AIRole, BattleUnit, Facing, PokeType, RoleTendency, UnitMoveSlot } from '../tactics/types';
import { CHARACTERS } from './data/characters';
import { getMove } from './data/moves';
import {
  getSpeciesArchetype,
  getSpeciesRoleTendencies,
  getUnlockedMoveIds,
  SPECIES,
} from './data/species';

/** Up to 10 Precious Named Story Companions deploy alongside Hero Commander on grand warfields! */
export const MAX_ACTIVE_PARTY = 10;

export type GameDifficulty = 'story' | 'standard' | 'veteran' | 'lunatic';

export const DIFFICULTY_META: Record<
  GameDifficulty,
  {
    name: string;
    shortTag: string;
    color: string;
    enemyHpMult: number;
    enemyOffMult: number;
    enemyDefMult: number;
    expMult: number;
    desc: string;
  }
> = {
  story: {
    name: '叙事战记',
    shortTag: '叙事',
    color: '#389860',
    enemyHpMult: 0.85,
    enemyOffMult: 0.82,
    enemyDefMult: 0.86,
    expMult: 1.25,
    desc: '敌军攻防适度下调、经验加成+25%，适合沉浸体验二十八幕战记小说',
  },
  standard: {
    name: '标准军略',
    shortTag: '标准',
    color: '#3878c8',
    enemyHpMult: 1.0,
    enemyOffMult: 1.0,
    enemyDefMult: 1.0,
    expMult: 1.05,
    desc: '经典火纹/皇骑均衡难度，讲究兵种分工、地形高差与克制配合',
  },
  veteran: {
    name: '硬核宿将',
    shortTag: '硬核',
    color: '#c87028',
    enemyHpMult: 1.18,
    enemyOffMult: 1.14,
    enemyDefMult: 1.12,
    expMult: 1.0,
    desc: '敌军编队更耐打且火力凶猛，必须善用ZOC卡位、地雷破甲与两翼奇袭',
  },
  lunatic: {
    name: '神奥修罗',
    shortTag: '修罗',
    color: '#b82830',
    enemyHpMult: 1.32,
    enemyOffMult: 1.25,
    enemyDefMult: 1.22,
    expMult: 0.95,
    desc: '极限战棋挑战！敌军精锐披坚执锐，每一步站位与药剂调配皆关乎生死',
  },
};

export interface RosterPokemon {
  uid: string;
  speciesId: string;
  nickname?: string;
  companionId?: string;
  bondGroup?: 'grassroots_trio';
  bio?: string;
  temporarilyMissing?: boolean;
  bonusMoves?: string[];
  level: number;
  exp: number;
  heldItem?: string;
  inParty: boolean;
  /** Player-chosen 4-move loadout (never silently overwritten on level-up, rest, or evolution!) */
  equippedMoves?: string[];
  movePPs: Record<string, number>;
}

export interface PlayerHabitProfile {
  battlesSampled: number;
  meleeAttacks: number;
  rangedAttacks: number;
  aoeAttacks: number;
  statusBuffMoves: number;
  defensiveWaits: number;
  earlyRushHits: number;
  typeUsage: Partial<Record<PokeType, number>>;
}

export interface CampaignSaveData {
  version: number;
  heroId: 'lucas' | 'dawn';
  starterId: string;
  difficulty?: GameDifficulty;
  /** Recorded player combat habits used by subsequent enemy commanders to adapt counter-tactics! */
  habitProfile?: PlayerHabitProfile;
  /** Current interconnected Sinnoh map ID (20 full handcrafted maps & dungeons!) */
  currentMapId: string;
  worldX: number;
  worldY: number;
  worldFacing: Facing;
  badges: string[];
  clearedEncounters: string[];
  openedChests: string[];
  /** Solved dungeon switches, gates, and boulder mechanisms persisted across maps! */
  solvedMechanisms: string[];
  unlockedMaps: string[];
  roster: RosterPokemon[];
  inventory: Record<string, number>;
  caughtSpecies: string[];
}

export const saveStore = new SaveManager<CampaignSaveData>('poke_sinnoh_warepic_v10');

let uidCounter = 1;
export function nextUid(prefix = 'pt'): string {
  uidCounter++;
  return `${prefix}_${Date.now().toString(36)}_${uidCounter}`;
}

/**
 * Canonical GBA Pokémon / Fire Emblem Multi-Turn Tactical Stat Curve:
 * - Lv.5 Opening:  HP ~ 22..27 ("二十来血"), Atk/Def/SpAtk/SpDef/Spd ~ 5..9 ("十以内攻防")
 * - Lv.16 1st Evo: HP ~ 48..60, Atk/Def ~ 16..23
 * - Lv.30 Mid-War: HP ~ 98..122, Atk/Def ~ 28..42
 * - Lv.45 Endgame: HP ~ 155..198, Atk/Def ~ 42..64 (prevents late-game 1-shot wipeouts so squads entangle for 3–4 turns!)
 */
export function calcScaledStats(speciesId: string, level: number) {
  const sp = SPECIES[speciesId] ?? SPECIES.pikachu;
  const statScale = 0.24 + level * 0.032;
  const lateLv = Math.max(0, level - 14);
  return {
    maxHp: Math.round(
      sp.baseHp * (0.16 + level * 0.0155 + lateLv * 0.0058) + 7 + level * 0.88 + lateLv * 0.70
    ),
    atk: Math.max(4, Math.round(sp.baseAtk * statScale)),
    def: Math.max(4, Math.round(sp.baseDef * statScale)),
    spAtk: Math.max(4, Math.round(sp.baseSpAtk * statScale)),
    spDef: Math.max(4, Math.round(sp.baseSpDef * statScale)),
    spd: Math.max(4, Math.round(sp.baseSpd * statScale)),
  };
}

export interface CompanionProfileMeta {
  nickname?: string;
  companionId?: string;
  bondGroup?: 'grassroots_trio';
  bio?: string;
  bonusMoves?: string[];
}

export function getRosterActiveMoveIds(rp: RosterPokemon): string[] {
  if (rp.equippedMoves && rp.equippedMoves.length > 0) {
    return rp.equippedMoves.slice(0, 4);
  }
  const fromPP = Object.keys(rp.movePPs ?? {});
  if (fromPP.length > 0) {
    return fromPP.slice(0, 4);
  }
  const unlocked = [...getUnlockedMoveIds(rp.speciesId, rp.level)];
  for (const bm of rp.bonusMoves ?? []) {
    if (!unlocked.includes(bm)) unlocked.push(bm);
  }
  return unlocked.slice(-4);
}

export function createRosterPokemon(
  speciesId: string,
  level: number,
  inParty = true,
  meta?: CompanionProfileMeta
): RosterPokemon {
  const sp = SPECIES[speciesId] ?? SPECIES.pikachu;
  assets.preloadSpecies([sp.dexNo]);
  const unlocked = [...getUnlockedMoveIds(speciesId, level)];
  for (const bm of meta?.bonusMoves ?? []) {
    if (!unlocked.includes(bm)) unlocked.push(bm);
  }
  const activeMoves = unlocked.slice(-4);
  const movePPs: Record<string, number> = {};
  for (const mId of activeMoves) {
    movePPs[mId] = getMove(mId).maxPP;
  }
  return {
    uid: nextUid(meta?.companionId ?? speciesId),
    speciesId,
    nickname: meta?.nickname,
    companionId: meta?.companionId,
    bondGroup: meta?.bondGroup,
    bio: meta?.bio,
    bonusMoves: meta?.bonusMoves,
    level,
    exp: 0,
    inParty,
    equippedMoves: [...activeMoves],
    movePPs,
  };
}

export function recruitStoryPokemon(
  state: CampaignSaveData,
  speciesId: string,
  level: number,
  meta?: CompanionProfileMeta
): RosterPokemon {
  // If rejoining a temporarily missing companion (e.g. Mentor Duan Feng!), restore & level them up!
  if (meta?.companionId) {
    const existing = state.roster.find((r) => r.companionId === meta.companionId);
    if (existing) {
      existing.temporarilyMissing = false;
      existing.level = Math.max(existing.level, level);
      existing.inParty = true;
      if (meta.bio) existing.bio = meta.bio;
      saveStore.save(state);
      return existing;
    }
  }

  const activeCount = state.roster.filter((r) => r.inParty && !r.temporarilyMissing).length;
  const mon = createRosterPokemon(speciesId, level, activeCount < MAX_ACTIVE_PARTY, meta);
  state.roster.push(mon);
  if (!state.caughtSpecies.includes(speciesId)) {
    state.caughtSpecies.push(speciesId);
  }
  saveStore.save(state);
  return mon;
}

export function createNewCampaign(
  heroId: 'lucas' | 'dawn',
  starterId: 'turtwig' | 'chimchar' | 'piplup',
  difficulty: GameDifficulty = 'standard'
): CampaignSaveData {
  const starterMetaMap: Record<'turtwig' | 'chimchar' | 'piplup', CompanionProfileMeta> = {
    turtwig: {
      nickname: '青盾·草苗龟',
      companionId: 'starter_partner',
      bio: '前年在201号冻土沟里被你抱回家烘暖的幼龟。左前甲有一道替你挡落冰砸出的浅凹，走路慢，却习惯在宿营时默默趴在帐篷迎风口。',
    },
    chimchar: {
      nickname: '赤炎·小火焰猴',
      companionId: 'starter_partner',
      bio: '寒灾第一年偷溜进你家柴房烤火的野猴。夜里总怕尾火被风吹灭，听见动静永远第一个跳上矮墙探路，从不肯落在队伍后头。',
    },
    piplup: {
      nickname: '沧澜·波加曼',
      companionId: 'starter_partner',
      bio: '心齐湖支流封冻时迷路走到双叶井台的小企鹅。不爱让人摸头，摔倒了会自己拍净雪渣站起来，打起仗来却死死钉在后排替前锋清扫侧翼。',
    },
  };

  const starter = createRosterPokemon(starterId, 5, true, starterMetaMap[starterId]);

  const data: CampaignSaveData = {
    version: 11,
    heroId,
    starterId,
    difficulty,
    currentMapId: 'map1_twinleaf_201',
    worldX: 24,
    worldY: 34,
    worldFacing: 0,
    badges: [],
    clearedEncounters: [],
    openedChests: [],
    solvedMechanisms: [],
    unlockedMaps: ['map1_twinleaf_201'],
    roster: [starter],
    caughtSpecies: [starterId],
    habitProfile: {
      battlesSampled: 0,
      meleeAttacks: 0,
      rangedAttacks: 0,
      aoeAttacks: 0,
      statusBuffMoves: 0,
      defensiveWaits: 0,
      earlyRushHits: 0,
      typeUsage: {},
    },
    inventory: {
      potion: 8,
      super_potion: 4,
      pp_ether: 4,
      guard_charm: 1,
      apricorn: 5,
      berry_oran: 5,
      berry_leppa: 4,
      stardust: 2,
    },
  };
  saveStore.save(data);
  return data;
}

export function syncUnitProgressToRoster(state: CampaignSaveData, unit: BattleUnit) {
  if (!unit.rosterUid) return;
  const rp = state.roster.find((r) => r.uid === unit.rosterUid);
  if (!rp) return;
  rp.level = unit.level;
  rp.exp = unit.exp;
  rp.speciesId = unit.speciesId;
  rp.equippedMoves = unit.moves.map((s) => s.moveId).slice(0, 4);
  const updatedPP: Record<string, number> = {};
  for (const slot of unit.moves) {
    updatedPP[slot.moveId] = slot.pp;
  }
  rp.movePPs = updatedPP;
  if (!state.caughtSpecies.includes(unit.speciesId)) {
    state.caughtSpecies.push(unit.speciesId);
  }
  saveStore.save(state);
}

export function restPartyAtCamp(state: CampaignSaveData) {
  for (const rp of state.roster) {
    const activeMoves = getRosterActiveMoveIds(rp);
    rp.equippedMoves = [...activeMoves];
    rp.movePPs = {};
    for (const mId of activeMoves) {
      rp.movePPs[mId] = getMove(mId).maxPP;
    }
  }
  saveStore.save(state);
}

export function evolveRosterMember(
  state: CampaignSaveData,
  rp: RosterPokemon,
  toSpeciesId: string,
  preserveExistingMoves = true
) {
  const nextSp = SPECIES[toSpeciesId];
  if (!nextSp) return;
  assets.preloadSpecies([nextSp.dexNo]);
  const oldSp = SPECIES[rp.speciesId];
  const prevMoves = getRosterActiveMoveIds(rp);
  rp.speciesId = toSpeciesId;
  if (rp.nickname && oldSp && rp.nickname.includes(oldSp.name)) {
    rp.nickname = rp.nickname.replace(oldSp.name, nextSp.name);
  }
  const unlocked = [...getUnlockedMoveIds(toSpeciesId, rp.level)];
  for (const bm of rp.bonusMoves ?? []) {
    if (!unlocked.includes(bm)) unlocked.push(bm);
  }
  let activeMoves: string[];
  if (preserveExistingMoves && prevMoves.length > 0) {
    activeMoves = [...prevMoves];
    for (const mId of unlocked) {
      if (activeMoves.length >= 4) break;
      if (!activeMoves.includes(mId)) activeMoves.push(mId);
    }
  } else {
    activeMoves = unlocked.slice(-4);
  }
  rp.equippedMoves = activeMoves.slice(0, 4);
  const updatedPP: Record<string, number> = {};
  for (const mId of rp.equippedMoves) {
    updatedPP[mId] = getMove(mId).maxPP;
  }
  rp.movePPs = updatedPP;
  if (!state.caughtSpecies.includes(toSpeciesId)) {
    state.caughtSpecies.push(toSpeciesId);
  }
  saveStore.save(state);
}

export function buildHeroTrainerUnit(
  state: CampaignSaveData,
  x: number,
  y: number,
  facing: Facing = 2
): BattleUnit {
  const heroChar = CHARACTERS[state.heroId] ?? CHARACTERS.lucas;
  const partyLevels = state.roster.filter((r) => !r.temporarilyMissing).map((r) => r.level);
  const lv = Math.max(5, ...partyLevels);
  const lateLv = Math.max(0, lv - 14);
  const maxHp = Math.round(22 + lv * 2.5 + lateLv * 1.15);

  const cmdMoves = ['trainer_first_aid', 'trainer_order_atk', 'trainer_order_def', 'sapper_mine'];
  const moves: UnitMoveSlot[] = cmdMoves.map((mId) => {
    const def = getMove(mId);
    return { moveId: mId, pp: def.maxPP, maxPP: def.maxPP };
  });

  return {
    uid: 'hero_trainer',
    team: 'player',
    isTrainer: true,
    isHeroLeader: true,
    trainerId: state.heroId,
    trainerPortrait: state.heroId,
    trainerTag: '主角训练家',
    speciesId: 'turtwig',
    archetype: 'support',
    roleTags: ['leader', 'healer'],
    dexNo: 0,
    name: heroChar.name,
    abilityId: 'inner_focus',
    level: lv,
    exp: 0,
    x,
    y,
    renderX: x,
    renderY: y,
    facing,
    hp: maxHp,
    maxHp,
    atk: 4 + Math.round(lv * 0.65),
    def: 5 + Math.round(lv * 0.85),
    spAtk: 4 + Math.round(lv * 0.65),
    spDef: 5 + Math.round(lv * 0.85),
    spd: 5 + Math.round(lv * 0.65),
    moveRange: 4,
    jump: 2,
    types: ['Normal'],
    moveMode: 'walk',
    moves,
    status: 'none',
    statusTurns: 0,
    atkStage: 0,
    defStage: 0,
    spdStage: 0,
    wt: 0,
    moved: false,
    acted: false,
  };
}

export function rosterToBattleUnit(rp: RosterPokemon, x: number, y: number, facing: Facing = 2): BattleUnit {
  const sp = SPECIES[rp.speciesId] ?? SPECIES.pikachu;
  assets.preloadSpecies([sp.dexNo]);
  const st = calcScaledStats(rp.speciesId, rp.level);
  const activeMoves = getRosterActiveMoveIds(rp);
  rp.equippedMoves = [...activeMoves];
  const moves: UnitMoveSlot[] = activeMoves.map((mId) => {
    const def = getMove(mId);
    const curPP = rp.movePPs[mId] !== undefined ? Math.min(def.maxPP, rp.movePPs[mId]) : def.maxPP;
    return { moveId: mId, pp: curPP, maxPP: def.maxPP };
  });

  return {
    uid: rp.uid,
    rosterUid: rp.uid,
    team: 'player',
    speciesId: rp.speciesId,
    archetype: getSpeciesArchetype(rp.speciesId),
    roleTags: getSpeciesRoleTendencies(rp.speciesId, rp.bondGroup, false),
    companionId: rp.companionId,
    bondGroup: rp.bondGroup,
    bio: rp.bio,
    dexNo: sp.dexNo,
    name: rp.nickname ?? sp.name,
    abilityId: sp.abilityId,
    level: rp.level,
    exp: rp.exp,
    x,
    y,
    renderX: x,
    renderY: y,
    facing,
    hp: st.maxHp,
    maxHp: st.maxHp,
    atk: st.atk,
    def: st.def,
    spAtk: st.spAtk,
    spDef: st.spDef,
    spd: st.spd,
    moveRange: sp.moveRange,
    jump: sp.jump,
    types: [...sp.types],
    moveMode: sp.moveMode,
    moves,
    heldItem: rp.heldItem,
    status: 'none',
    statusTurns: 0,
    atkStage: 0,
    defStage: 0,
    spdStage: 0,
    wt: 0,
    moved: false,
    acted: false,
  };
}

export interface UnitSpawnSpec {
  actorKey?: string;
  isTrainer?: boolean;
  trainerId?: string;
  speciesId: string;
  nickname?: string;
  companionId?: string;
  bondGroup?: 'grassroots_trio';
  roleTags?: RoleTendency[];
  isVipRescue?: boolean;
  bonusMoves?: string[];
  level: number;
  x: number;
  y: number;
  facing?: Facing;
  team?: 'enemy' | 'ally';
  isBoss?: boolean;
  aiRole?: AIRole;
  trainerTag?: string;
  trainerPortrait?: string;
  hpMult?: number;
  offMult?: number;
  defMult?: number;
  spdMult?: number;
  heldItem?: string;
}

export function spawnStageBattleUnit(
  spec: UnitSpawnSpec,
  index: number,
  difficulty: GameDifficulty = 'standard'
): BattleUnit {
  const team = spec.team ?? 'enemy';
  const isEnemy = team === 'enemy';
  const diffMeta = DIFFICULTY_META[difficulty] ?? DIFFICULTY_META.standard;
  const defaultRole: AIRole = spec.aiRole ?? (spec.isBoss ? 'boss' : index < 4 ? 'vanguard' : 'guard');

  if (spec.isTrainer && spec.trainerId) {
    const ch = CHARACTERS[spec.trainerId] ?? CHARACTERS.grunt_m;
    const lv = spec.level;
    const lateLv = Math.max(0, lv - 14);
    const baseTrainerHp = 24 + lv * 3.0 + lateLv * 1.45;
    const maxHp = Math.round(
      baseTrainerHp * (isEnemy ? 1.22 * diffMeta.enemyHpMult : 1.18) * (spec.hpMult ?? 1)
    );
    const cmdMoves = ['trainer_order_atk', 'trainer_order_def', 'trainer_first_aid', 'trainer_stone_toss'];
    return {
      uid: spec.actorKey ?? `trainer_${team}_${index}_${spec.trainerId}`,
      team,
      isTrainer: true,
      trainerId: spec.trainerId,
      trainerPortrait: spec.trainerId,
      trainerTag: ch.title,
      isBoss: spec.isBoss,
      isVipRescue: spec.isVipRescue,
      aiRole: isEnemy ? 'boss' : 'vanguard',
      speciesId: 'turtwig',
      archetype: 'support',
      roleTags: ['leader', 'healer'],
      dexNo: 0,
      name: spec.nickname ?? ch.name,
      abilityId: 'inner_focus',
      level: lv,
      exp: 0,
      x: spec.x,
      y: spec.y,
      renderX: spec.x,
      renderY: spec.y,
      facing: spec.facing ?? (team === 'ally' ? 0 : 2),
      hp: maxHp,
      maxHp,
      atk: Math.round((4 + Math.round(lv * 0.6)) * (isEnemy ? diffMeta.enemyOffMult : 1)),
      def: Math.round((5 + Math.round(lv * 0.8)) * (isEnemy ? diffMeta.enemyDefMult : 1)),
      spAtk: Math.round((4 + Math.round(lv * 0.6)) * (isEnemy ? diffMeta.enemyOffMult : 1)),
      spDef: Math.round((5 + Math.round(lv * 0.8)) * (isEnemy ? diffMeta.enemyDefMult : 1)),
      spd: 5 + Math.round(lv * 0.6),
      moveRange: 4,
      jump: 2,
      types: ['Normal'],
      moveMode: 'walk',
      moves: cmdMoves.map((mId) => {
        const d = getMove(mId);
        return { moveId: mId, pp: d.maxPP, maxPP: d.maxPP };
      }),
      status: 'none',
      statusTurns: 0,
      atkStage: 0,
      defStage: 0,
      spdStage: 0,
      wt: 0,
      moved: false,
      acted: false,
    };
  }

  const sp = SPECIES[spec.speciesId] ?? SPECIES.starly;
  assets.preloadSpecies([sp.dexNo]);
  const st = calcScaledStats(spec.speciesId, spec.level);

  // Tuned for 10–30 Turn Multi-Wave SRPG Line Warfare + 4-Tier Player-Selectable Difficulty!
  // Player companions have heroic sustain across 3 enemy echelon waves; regular enemies deal steady attritional pressure without overwhelming!
  const hpFactor = !isEnemy ? 1.24 : (spec.isBoss ? 1.65 : 1.02) * diffMeta.enemyHpMult;
  const offFactor =
    (!isEnemy ? 1.02 : (spec.isBoss ? 0.85 : 0.75) * diffMeta.enemyOffMult) * (spec.offMult ?? 1);
  const defFactor =
    (!isEnemy ? 1.12 : (spec.isBoss ? 1.06 : 0.96) * diffMeta.enemyDefMult) * (spec.defMult ?? 1);

  const maxHp = Math.max(10, Math.round(st.maxHp * hpFactor * (spec.hpMult ?? 1)));
  const unlocked = [...getUnlockedMoveIds(spec.speciesId, spec.level)];
  for (const bm of spec.bonusMoves ?? []) {
    if (!unlocked.includes(bm)) unlocked.push(bm);
  }
  const activeMoves = unlocked.slice(-4);
  const moves: UnitMoveSlot[] = activeMoves.map((mId) => {
    const def = getMove(mId);
    return { moveId: mId, pp: def.maxPP, maxPP: def.maxPP };
  });

  return {
    uid: spec.actorKey ?? `${team}_${index}_${spec.speciesId}`,
    team,
    isBoss: spec.isBoss,
    isVipRescue: spec.isVipRescue,
    aiRole: defaultRole,
    trainerTag: spec.trainerTag ?? (team === 'ally' ? '友军义士' : '敌方军团'),
    trainerPortrait: spec.trainerPortrait,
    speciesId: spec.speciesId,
    archetype: getSpeciesArchetype(spec.speciesId),
    roleTags: spec.roleTags ?? getSpeciesRoleTendencies(spec.speciesId, spec.bondGroup, false),
    companionId: spec.companionId,
    bondGroup: spec.bondGroup,
    dexNo: sp.dexNo,
    name: spec.nickname ?? sp.name,
    abilityId: sp.abilityId,
    level: spec.level,
    exp: 0,
    x: spec.x,
    y: spec.y,
    renderX: spec.x,
    renderY: spec.y,
    facing: spec.facing ?? (team === 'ally' ? 0 : 2),
    hp: maxHp,
    maxHp,
    atk: Math.round(st.atk * offFactor),
    def: Math.round(st.def * defFactor),
    spAtk: Math.round(st.spAtk * offFactor),
    spDef: Math.round(st.spDef * defFactor),
    spd: Math.max(4, Math.round(st.spd * (spec.spdMult ?? 1))),
    heldItem: spec.heldItem,
    moveRange: sp.moveRange,
    jump: sp.jump,
    types: [...sp.types],
    moveMode: sp.moveMode,
    moves,
    status: 'none',
    statusTurns: 0,
    atkStage: 0,
    defStage: 0,
    spdStage: 0,
    wt: 0,
    moved: false,
    acted: false,
  };
}

export function addItem(state: CampaignSaveData, itemId: string, count = 1) {
  state.inventory[itemId] = (state.inventory[itemId] ?? 0) + count;
}

export function getLevelCap(_badgeCount: number): number {
  return 50;
}
