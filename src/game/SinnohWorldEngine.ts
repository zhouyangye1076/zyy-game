import { assets } from '../engine/assets';
import { GBAAudio } from '../engine/audio';
import { GBAInput } from '../engine/input';
import { decideUnitTurn, ENEMY_TACTIC_META, EnemyTacticMode, reconstructPath } from '../tactics/ai';
import {
  analyzePlayerHabits,
  applyDynamicBattlefieldTerrain,
  EnemyHabitCounterPlan,
  ensureHabitProfile,
  randomizeEncounterEnemySpecs,
  recordBattleCompletedHabit,
  recordPlayerMoveHabit,
  recordPlayerWaitHabit,
} from './battleRandomizer';
import {
  CutsceneGesture,
  inferDialogueStageAction,
  resolveLiveCompanionIdentity,
} from './companionStage';
import {
  buildUnitDefeatRetreatLine,
  shouldPlayDefeatRetreatQuote,
} from './defeatQuotes';
import {
  CombatPreview,
  countGrassrootsBrothersNearby,
  facingFromDelta,
  getActionRecoveryWT,
  getBaseTurnWT,
  getCounterBasicMove,
  getEffectiveSpeed,
  getUnitArchetype,
  MAX_STAT_STAGE,
  previewDamage,
} from '../tactics/combat';
import {
  drawNDSCursor,
  drawNDSProp,
  drawNDSTile,
  drawNDSUnit,
  drawNDSWeatherOverlay,
  drawWarChroniclePatina,
  NDS_TILE_SIZE,
  NDSCamera,
  NDSTileHighlight,
  pickNDSTileAtScreen,
  preloadNDSTileset,
  TERRAIN_NAMES,
  worldToScreenNDS,
} from '../tactics/ndsRenderer';
import {
  canStepElevation,
  computeAOETiles,
  computeMovableTiles,
  computeTargetableTiles,
  findWorldWalkPath,
  isHumanWalkable,
  isTilePassable,
  MovableNode,
} from '../tactics/pathfinding';
import {
  ArenaBounds,
  BattleUnit,
  Facing,
  FieldSkill,
  getUnitFieldSkills,
  PokeType,
  PropType,
  TacticalMove,
  TerrainType,
  TileCell,
} from '../tactics/types';
import { TYPE_META } from '../tactics/typeChart';
import { ABILITIES, getAbility } from './data/abilities';
import { CHARACTERS } from './data/characters';
import { ITEMS } from './data/items';
import { getMove } from './data/moves';
import {
  getSinnohMap,
  MapPortalDef,
  PlayerSplitGroupSpec,
  SINNOH_MAPS,
  SinnohMapDef,
  StoryDialogueLine,
  StoryJoinReward,
  TacticalSplitKind,
  WorldChestDef,
  WorldEncounterDef,
} from './data/sinnohWorld';
import { getNewlyLearnedMoves, getUnlockedMoveIds, SPECIES } from './data/species';
import {
  addItem,
  buildHeroTrainerUnit,
  calcScaledStats,
  CampaignSaveData,
  DIFFICULTY_META,
  evolveRosterMember,
  getLevelCap,
  getRosterActiveMoveIds,
  MAX_ACTIVE_PARTY,
  recruitStoryPokemon,
  restPartyAtCamp,
  RosterPokemon,
  rosterToBattleUnit,
  saveStore,
  spawnStageBattleUnit,
  syncUnitProgressToRoster,
} from './state';

export type EngineSubMode =
  | 'roam_idle'
  | 'roam_walking'
  | 'transition'
  | 'dialogue'
  | 'phase_banner'
  | 'explore'
  | 'move_select'
  | 'unit_walking'
  | 'action_menu'
  | 'skill_select'
  | 'skill_target'
  | 'item_select'
  | 'item_target'
  | 'action_anim'
  | 'ai_turn'
  | 'evolve_anim'
  | 'move_learn'
  | 'victory_summary'
  | 'defeat';

/** Intuitive 2D M×N Grid Cursor Navigation (UP/DOWN moves ±cols across rows; LEFT/RIGHT moves ±1 within row!) */
export function navigateGrid2D(
  curIdx: number,
  totalCount: number,
  cols: number,
  dir: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT'
): number {
  if (totalCount <= 1) return 0;
  const safeIdx = Math.max(0, Math.min(totalCount - 1, curIdx));
  const row = Math.floor(safeIdx / cols);
  const col = safeIdx % cols;
  const totalRows = Math.ceil(totalCount / cols);

  if (dir === 'LEFT') {
    const rowStart = row * cols;
    const rowLen = Math.min(cols, totalCount - rowStart);
    return rowStart + ((col - 1 + rowLen) % rowLen);
  }
  if (dir === 'RIGHT') {
    const rowStart = row * cols;
    const rowLen = Math.min(cols, totalCount - rowStart);
    return rowStart + ((col + 1) % rowLen);
  }
  if (dir === 'UP') {
    const prevRow = (row - 1 + totalRows) % totalRows;
    return Math.min(totalCount - 1, prevRow * cols + col);
  }
  const nextRow = (row + 1) % totalRows;
  return Math.min(totalCount - 1, nextRow * cols + col);
}

export interface ActiveCombatPresentation {
  kind: 'move' | 'item' | 'ai_spotlight';
  attacker: BattleUnit;
  move?: TacticalMove;
  itemId?: string;
  tx: number;
  ty: number;
  afterAction: 'finish_turn' | 'ai_turn';
  usedSlot?: { pp: number; maxPP: number };
  stage: 'windup' | 'vfx_travel' | 'impact_hold';
  timer: number;
  headline: string;
  detailLine: string;
  detailPages?: string[];
  detailPageIdx?: number;
  impactApplied: boolean;
}

interface CutsceneWalkTween {
  unit: BattleUnit;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  prog: number;
  speed: number;
}

export type CalloutIconKind =
  | 'atk_up'
  | 'def_up'
  | 'spd_up'
  | 'atk_down'
  | 'def_down'
  | 'spd_down'
  | 'burn'
  | 'paralyze'
  | 'poison'
  | 'sleep'
  | 'wake';

interface FloatingCallout {
  gx: number;
  gy: number;
  gh: number;
  risePx: number;
  text: string;
  color: string;
  timer: number;
  icon?: CalloutIconKind;
}

interface BattleVFX {
  fromX: number;
  fromY: number;
  gx: number;
  gy: number;
  color: string;
  style:
    | 'bolt'
    | 'beam'
    | 'burst'
    | 'slash'
    | 'fire'
    | 'water'
    | 'ice'
    | 'grass'
    | 'rock'
    | 'status_wave'
    | 'summon_beam';
  timer: number;
  maxTimer: number;
}

interface MultiBuildingAnchor {
  bx: number;
  by: number;
  fw: number;
  fh: number;
  deco: PropType;
}

function charVisualUnits(ch: string): number {
  const code = ch.charCodeAt(0);
  return code <= 0x007f ? 0.56 : 1.0;
}

/**
 * Wraps text strictly into fixed-width visual lines (`maxUnitsPerLine` full-width units per line,
 * `linesPerPage` lines per page) so fixed-height GBA dialogue & battle boxes NEVER overflow or resize!
 */
export function wrapFixedVisualPages(
  rawText: string,
  maxUnitsPerLine: number,
  linesPerPage = 2
): string[] {
  const cleaned = rawText.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [''];

  const NO_START = new Set(['，', '。', '！', '？', '；', '：', '、', '）', '】', '」', '』', '…', '—']);
  const lines: string[] = [];
  let cur = '';
  let curUnits = 0;

  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    const w = charVisualUnits(ch);
    const nextCh = cleaned[i + 1];
    const nextIsTrailingPunct = nextCh ? NO_START.has(nextCh) : false;

    if (
      cur.length > 0 &&
      ((curUnits + w > maxUnitsPerLine && !NO_START.has(ch)) || curUnits + w > maxUnitsPerLine + 1.0)
    ) {
      lines.push(cur.trim());
      cur = ch === ' ' ? '' : ch;
      curUnits = ch === ' ' ? 0 : w;
      continue;
    }

    cur += ch;
    curUnits += w;

    // Break cleanly right after sentence-ending punctuation if line is reasonably filled,
    // or before hitting the cap when the next char isn't trailing punctuation!
    if (
      ('。！？；'.includes(ch) && curUnits >= maxUnitsPerLine * 0.62 && !nextIsTrailingPunct) ||
      (curUnits >= maxUnitsPerLine - 0.55 && !nextIsTrailingPunct && '，、：）—…'.includes(ch))
    ) {
      lines.push(cur.trim());
      cur = '';
      curUnits = 0;
    }
  }
  if (cur.trim()) lines.push(cur.trim());

  const pages: string[] = [];
  for (let i = 0; i < lines.length; i += linesPerPage) {
    pages.push(lines.slice(i, i + linesPerPage).join('\n'));
  }
  return pages.length > 0 ? pages : [''];
}

/**
 * Splits any story dialogue beat into strict 2-line GBA pages calibrated to the exact fixed pixel width
 * of `.fe-speech-box` (`13.6` full-width units/line) or `.fe-chronicle-plaque` (`19.5` units/line)!
 */
export function paginateGbaDialogue(rawText: string, isNarration = false): string[] {
  return wrapFixedVisualPages(rawText, isNarration ? 19.5 : 13.6, 2);
}

/**
 * Resolves terrain-divided & story-split player deployment groups across all 28 chapters!
 * Combines explicit `enc.splitGroups` and `enc.detachment.wingSpawns`, assigning companions by
 * `companionId`, `preferArchetypes`, and `shareRatio` so squads genuinely deploy across separated
 * bridges, cliff plateaus, mine shafts, and flank avenues regardless of roster customization.
 */
export function resolveEncounterSplitAssignments(
  enc: WorldEncounterDef,
  party: RosterPokemon[],
  tiles?: TileCell[][]
): {
  anchors: PlayerSplitGroupSpec[];
  unitGroupIndex: number[];
} {
  const anchors: PlayerSplitGroupSpec[] =
    enc.splitGroups && enc.splitGroups.length > 0
      ? enc.splitGroups
      : (enc.detachment?.wingSpawns ?? []).map((w, _, arr) => ({
          label: w.label,
          x: w.x,
          y: w.y,
          facing: w.facing,
          companionIds: w.companionIds,
          shareRatio: arr.length >= 2 ? 0.32 : 0.42,
        }));

  const canDeployToAnchor = (rp: RosterPokemon, anc: PlayerSplitGroupSpec): boolean => {
    if (!tiles || !tiles[anc.y]?.[anc.x]) return true;
    const proto = rosterToBattleUnit(rp, anc.x, anc.y, anc.facing);
    return isTilePassable(proto, tiles[anc.y][anc.x]);
  };

  const unitGroupIndex = new Array<number>(party.length).fill(-1);
  if (anchors.length === 0 || party.length === 0) {
    return { anchors, unitGroupIndex };
  }

  if (party.length === 1) {
    if (anchors[0].allowSinglePartySplit && canDeployToAnchor(party[0], anchors[0])) {
      unitGroupIndex[0] = 0;
    }
    return { anchors, unitGroupIndex };
  }

  // Pass 1: Route explicit story `companionId` matches while keeping >=1 companion with Hero
  let mainCount = party.length;
  for (let i = 0; i < party.length; i++) {
    const cid = party[i].companionId;
    if (!cid) continue;
    const gIdx = anchors.findIndex((a) => a.companionIds?.includes(cid) && canDeployToAnchor(party[i], a));
    if (gIdx >= 0 && mainCount > 1) {
      unitGroupIndex[i] = gIdx;
      mainCount--;
    }
  }

  // Pass 2: Ensure every split group meets its target share (respecting water/air passability!)
  for (let gIdx = 0; gIdx < anchors.length; gIdx++) {
    const g = anchors[gIdx];
    const defaultRatio = anchors.length === 1 ? 0.45 : 0.3;
    const desired = Math.max(1, Math.round(party.length * (g.shareRatio ?? defaultRatio)));
    let curCount = unitGroupIndex.filter((v) => v === gIdx).length;

    while (curCount < desired && mainCount > 1) {
      let bestIdx = -1;
      for (let i = party.length - 1; i >= 0; i--) {
        if (unitGroupIndex[i] !== -1) continue;
        if (!canDeployToAnchor(party[i], g)) continue;
        const arch = getUnitArchetype({ speciesId: party[i].speciesId });
        if (g.preferArchetypes?.includes(arch)) {
          bestIdx = i;
          break;
        }
        if (bestIdx < 0) bestIdx = i;
      }
      if (bestIdx < 0) break;
      unitGroupIndex[bestIdx] = gIdx;
      curCount++;
      mainCount--;
    }
  }

  return { anchors, unitGroupIndex };
}

export class SinnohWorldEngine {
  public currentMap: SinnohMapDef;
  public tiles: TileCell[][] = [];
  public mapW = 42;
  public mapH = 32;

  /**
   * Unified-Texel Fullscreen NDS 2.5D Orthogonal Camera:
   * Base square tile = 88px * 1.08 zoom = 95px per tile (~3x native HGSS 32px texels!),
   * making human characters ~125px tall and Boss Pokémon ~155–185px tall on fullscreen!
   */
  public cam: NDSCamera = {
    focusX: 28,
    focusY: 23,
    panOffsetX: 0,
    panOffsetY: 0,
    zoom: 1.08,
    shakeX: 0,
    shakeY: 0,
  };

  public worldPhase: 'free_roam' | 'tactical_battle' = 'free_roam';
  public mode: EngineSubMode = 'roam_idle';

  public units: BattleUnit[] = [];
  public heroUnit!: BattleUnit;
  public followerUnit: BattleUnit | null = null;

  // Free-Roam & Dungeon Puzzle Navigation State
  private roamPath: { x: number; y: number }[] = [];
  private roamStepProgress = 0;
  private isIceSliding = false;
  private slideDelta: { dx: number; dy: number } = { dx: 0, dy: 0 };
  private followerPrevTile = { x: 28, y: 22 };
  private pendingRoamInteractAt: { x: number; y: number } | null = null;
  public uiModalOpen = false;

  // GBA Slide-Down Area Entry Signboard Timer
  public areaBannerTitle = '';
  public areaBannerSub = '';
  public areaBannerTimer = 0;

  // Active In-Place Tactical Encounter State
  public activeEncounter: WorldEncounterDef | null = null;
  public arenaBounds: ArenaBounds | undefined = undefined;
  public activeCounterPlan: EnemyHabitCounterPlan | null = null;
  public activeVariationSummary = '';
  private preBattleHeroPos = { x: 28, y: 23, facing: 2 as Facing };

  public turnNumber = 1;
  public escapedCount = 0;
  public currentPhase: 'player' | 'enemy' = 'player';
  public defeatReason = '小队暂时力竭撤回宝可梦中心休整（本战获得的经验、等级与招式已 100% 永久保留！）';

  public cursorX = 28;
  public cursorY = 23;
  public activeUnit: BattleUnit | null = null;
  /** The unit whose turn is currently active on the Speed-Initiative WT timeline! */
  public turnOriginUnit: BattleUnit | null = null;
  public timelineHoverUid: string | null = null;
  public battleNotice: { headline: string; detailLine: string; timer: number } | null = null;
  private actionTickCount = 0;
  private pendingRecoveryKind: 'wait' | 'move' | 'item' = 'wait';
  private pendingRecoveryMove: TacticalMove | undefined = undefined;
  private prevX = 0;
  private prevY = 0;
  private prevFacing: Facing = 2;

  public movableMap = new Map<string, MovableNode>();
  public enemyThreatTiles = new Set<string>();
  public targetableTiles: { x: number; y: number }[] = [];
  /** Filtered valid unit/mine coordinates for instant directional snapping (strictly Enemies for attacks, Allies for heals/buffs!) */
  public selectableTargets: { x: number; y: number }[] = [];
  public activeTargetRule: 'self' | 'ally' | 'enemy' | 'mine' = 'enemy';

  public actionIdx = 0;
  public skillIdx = 0;
  public selectedMove: TacticalMove | null = null;
  public selectedMoveSlot = 0;

  public usableItems: string[] = [];
  public itemIdx = 0;
  public selectedItemId = '';

  public activeDialogue: StoryDialogueLine[] = [];
  public dialogueCursor = 0;
  public dialoguePages: string[] = [];
  public dialoguePageIdx = 0;
  public dialogueChoiceIdx = 0;
  private postDialogueCallback: (() => void) | null = null;
  private triggeredMidTurns = new Set<number>();

  private walkPath: { x: number; y: number }[] = [];
  private walkStepProgress = 0;
  private onWalkComplete: (() => void) | null = null;

  private aiQueue: BattleUnit[] = [];
  private aiDelay = 0;
  private aiPendingDecision: {
    actor: BattleUnit;
    dec: ReturnType<typeof decideUnitTurn>;
    subPhase: 'spotlight' | 'post_walk';
  } | null = null;
  private enemyPhaseFocusCounts = new Map<string, number>();

  /** 3-Tier Adjustable Game Speed: 1 = 标准, 1.5 = 爽快 (default), 2.5 = 极速 */
  public gameSpeed: 1 | 1.5 | 2.5 = 1.5;
  private lastHoverUid = '';

  /** Live GBA Staged Combat Banner & Animation Sequence */
  public activeCombatPresentation: ActiveCombatPresentation | null = null;
  private cutsceneWalks: CutsceneWalkTween[] = [];
  private cutsceneGestures: {
    unit: BattleUnit;
    gesture: CutsceneGesture;
    elapsed: number;
    duration: number;
    dirX: number;
    dirY: number;
  }[] = [];
  public activeSpeakerUid: string | null = null;
  private pendingRetreatQueue: BattleUnit[] = [];
  private retreatDissolveHold: { timer: number; onDone: () => void } | null = null;

  public bannerText = '';
  private bannerTimer = 0;
  private shakeTimer = 0;

  private evolveQueue: { unit: BattleUnit; fromId: string; toId: string }[] = [];
  public activeEvolve: { unit: BattleUnit; fromId: string; toId: string; timer: number } | null = null;
  private resumeAfterEvolve: 'finish_turn' | 'ai_turn' | 'victory_summary' = 'finish_turn';

  public pendingMoveLearns: { unit: BattleUnit; newMoveId: string; levelLearned: number }[] = [];
  public activeMoveLearn: {
    unit: BattleUnit;
    newMoveId: string;
    levelLearned: number;
    cursorIdx: number;
  } | null = null;
  private resumeAfterMoveLearn: 'finish_turn' | 'ai_turn' | 'victory_summary' = 'finish_turn';

  public joinedCompanionsSummary: StoryJoinReward[] = [];
  public lootDrops: { itemId: string; count: number }[] = [];
  public earnedBadge: string | null = null;
  public learnedMovesSummary: { unitName: string; level: number; moveName: string; type: PokeType }[] = [];

  private multiBuildings: MultiBuildingAnchor[] = [];
  private callouts: FloatingCallout[] = [];
  private vfxs: BattleVFX[] = [];
  private tick = 0;
  private isDragging = false;
  private dragLastX = 0;
  private dragLastY = 0;
  private enemyInspectCursorIdx = 0;

  /** Active War-Zone Trajectory Control: Frontline Engagement Set & Physical Wooden Palisade Barricades */
  private warEngagementTiles = new Set<string>();
  private warEngagementFrontRim = new Set<string>();
  private warBarricadeTiles = new Map<
    string,
    { kind: 'portal' | 'later_stage' | 'flank'; targetName?: string; isForwardPortal?: boolean }
  >();

  /** GBA/NDS Multi-Stage Tactical Battle-Entry & Map-Portal Cinematic Transitions */
  private encounterTransition: {
    enc: WorldEncounterDef;
    phase: 'alert' | 'shutter_close' | 'deploy_open';
    timer: number;
    maxTimer: number;
    baseZoom: number;
    postLaunch?: () => void;
  } | null = null;
  private screenFade: {
    phase: 'fade_out' | 'fade_in';
    timer: number;
    maxTimer: number;
    title?: string;
    onMidpoint?: () => void;
    prevMode?: EngineSubMode;
  } | null = null;

  constructor(
    private canvas: HTMLCanvasElement,
    private input: GBAInput,
    public audio: GBAAudio,
    public campaign: CampaignSaveData,
    public callbacks: {
      onUIUpdate: () => void;
      onToast: (msg: string) => void;
      onOpenCampTab: (tab: 'party' | 'relearn' | 'craft' | 'dex') => void;
      onOpenMapTravel: () => void;
      onToggleStartMenu: () => void;
    }
  ) {
    if (!this.campaign.currentMapId || !SINNOH_MAPS.some((m) => m.id === this.campaign.currentMapId)) {
      this.campaign.currentMapId = SINNOH_MAPS[0].id;
      this.campaign.worldX = SINNOH_MAPS[0].defaultSpawn.x;
      this.campaign.worldY = SINNOH_MAPS[0].defaultSpawn.y;
      this.campaign.worldFacing = SINNOH_MAPS[0].defaultSpawn.facing;
    }
    if (!Array.isArray(this.campaign.solvedMechanisms)) {
      this.campaign.solvedMechanisms = [];
    }
    if (!Array.isArray(this.campaign.unlockedMaps) || !this.campaign.unlockedMaps.includes(this.campaign.currentMapId)) {
      this.campaign.unlockedMaps = Array.from(new Set([SINNOH_MAPS[0].id, this.campaign.currentMapId]));
    }
    try {
      const savedSpd = Number(localStorage.getItem('poke_tactics_speed'));
      if (savedSpd === 1 || savedSpd === 1.5 || savedSpd === 2.5) {
        this.gameSpeed = savedSpd;
      }
    } catch {
      // ignore storage errors
    }
    this.currentMap = getSinnohMap(this.campaign.currentMapId);
    this.syncPendingRosterLevelEvolutions();

    this.preloadWorldAssets();
    this.setupMouseCameraControls();
    this.rebuildWorldMap();
    this.enterFreeRoam(true, true);
  }

  /** Ensures any already-overleveled roster companions (including Grassroots Trio on existing saves) evolve cleanly! */
  private syncPendingRosterLevelEvolutions() {
    let dirty = false;
    for (const rp of this.campaign.roster) {
      let guard = 0;
      while (guard++ < 3) {
        const sp = SPECIES[rp.speciesId];
        const lvEvo = sp?.evolutions?.find((e) => e.level !== undefined && rp.level >= e.level);
        if (!lvEvo) break;
        evolveRosterMember(this.campaign, rp, lvEvo.toSpeciesId);
        dirty = true;
      }
    }
    if (dirty) {
      saveStore.save(this.campaign);
    }
  }

  private preloadWorldAssets() {
    preloadNDSTileset();
    for (const ch of Object.values(CHARACTERS)) {
      assets.getImage(ch.overworldSheet);
      assets.getImage(ch.portrait);
    }
    const propFiles = [
      'tree_oak.png', 'tree_maple_red.png', 'tree_maple_gold.png', 'tree_pine.png',
      'pokecenter.png', 'pokemart.png', 'gym_arena.png', 'prof_lab.png',
      'house_pink.png', 'house_teal.png', 'house_green.png', 'dojo_small.png',
      'chateau_grand.png', 'ruin_shrine.png', 'ruin_temple.png', 'galactic_tower.png',
      'lighthouse.png', 'cave_entrance.png', 'flowerbed.png', 'fence_h.png',
      'statue_dragon.png', 'rock_peak.png', 'snow_peak.png', 'boulder.png',
      'signpost.png', 'item_ball.png', 'stone_well.png', 'wood_bridge.png',
      'street_lamp.png', 'lantern.png', 'cut_tree.png',
    ];
    for (const f of propFiles) {
      assets.getImage(`/assets/props/${f}`);
    }
  }

  private setupMouseCameraControls() {
    this.canvas.onwheel = (e) => {
      if (this.uiModalOpen || this.isPlayingTransition()) return;
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.08 : -0.08;
      this.adjustZoom(delta);
    };

    this.canvas.onmousedown = (e) => {
      if (this.uiModalOpen || this.isPlayingTransition()) return;
      if (e.button === 2 || e.button === 1) {
        this.isDragging = true;
        this.dragLastX = e.clientX;
        this.dragLastY = e.clientY;
      }
    };

    window.addEventListener('mousemove', this.handleWindowMouseMove);
    window.addEventListener('mouseup', this.handleWindowMouseUp);
  }

  private handleWindowMouseMove = (e: MouseEvent) => {
    if (!this.isDragging) return;
    const dx = e.clientX - this.dragLastX;
    const dy = e.clientY - this.dragLastY;
    const rect = this.canvas.getBoundingClientRect();
    const scale = this.canvas.width / Math.max(1, rect.width);
    this.cam.panOffsetX = Math.max(-560, Math.min(560, this.cam.panOffsetX + dx * scale));
    this.cam.panOffsetY = Math.max(-380, Math.min(380, this.cam.panOffsetY + dy * scale));
    this.dragLastX = e.clientX;
    this.dragLastY = e.clientY;
  };

  private handleWindowMouseUp = () => {
    this.isDragging = false;
  };

  public destroy() {
    this.canvas.onwheel = null;
    this.canvas.onmousedown = null;
    window.removeEventListener('mousemove', this.handleWindowMouseMove);
    window.removeEventListener('mouseup', this.handleWindowMouseUp);
  }

  public rebuildWorldMap() {
    this.currentMap = getSinnohMap(this.campaign.currentMapId);
    if (!this.campaign.unlockedMaps.includes(this.currentMap.id)) {
      this.campaign.unlockedMaps.push(this.currentMap.id);
    }
    this.tiles = this.currentMap.buildGrid(
      this.campaign.openedChests,
      this.campaign.solvedMechanisms
    );
    this.mapH = this.tiles.length;
    this.mapW = this.tiles[0]?.length || this.currentMap.width;

    this.multiBuildings = [];
    for (let y = 0; y < this.mapH; y++) {
      for (let x = 0; x < this.mapW; x++) {
        const c = this.tiles[y][x];
        if (c.deco && c.buildingFootprint) {
          this.multiBuildings.push({
            bx: x,
            by: y,
            fw: c.buildingFootprint[0],
            fh: c.buildingFootprint[1],
            deco: c.deco,
          });
        }
      }
    }
  }

  public showAreaSignboard() {
    this.areaBannerTitle = `第 ${this.currentMap.order} 境 · ${this.currentMap.name}`;
    this.areaBannerSub = this.currentMap.puzzleHint || this.currentMap.subtitle;
    this.areaBannerTimer = 4.2;
    this.callbacks.onUIUpdate();
  }

  public enterFreeRoam(snapCameraImmediate = false, triggerAreaSign = false) {
    this.rebuildWorldMap();
    this.worldPhase = 'free_roam';
    this.mode = 'roam_idle';
    this.activeEncounter = null;
    this.activeCounterPlan = null;
    this.activeVariationSummary = '';
    this.arenaBounds = undefined;
    this.roamPath = [];
    this.isIceSliding = false;
    this.pendingRoamInteractAt = null;
    this.movableMap.clear();
    this.enemyThreatTiles.clear();
    this.targetableTiles = [];
    this.activeUnit = null;
    this.activeCombatPresentation = null;
    this.aiPendingDecision = null;
    this.cutsceneWalks = [];
    this.cutsceneGestures = [];
    this.activeSpeakerUid = null;
    this.pendingRetreatQueue = [];
    this.retreatDissolveHold = null;

    this.audio.playBGM(this.currentMap.bgm);

    let hx = Math.max(1, Math.min(this.mapW - 2, this.campaign.worldX ?? this.currentMap.defaultSpawn.x));
    let hy = Math.max(1, Math.min(this.mapH - 2, this.campaign.worldY ?? this.currentMap.defaultSpawn.y));
    if (!isHumanWalkable(this.tiles[hy]?.[hx])) {
      hx = this.currentMap.defaultSpawn.x;
      hy = this.currentMap.defaultSpawn.y;
    }
    this.campaign.worldX = hx;
    this.campaign.worldY = hy;

    this.heroUnit = buildHeroTrainerUnit(
      this.campaign,
      hx,
      hy,
      this.campaign.worldFacing ?? this.currentMap.defaultSpawn.facing
    );
    this.heroUnit.hideOverheadBar = true;

    // Spawn #1 Lead Party Pokémon following 1 tile behind Hero (HGSS style!)
    const leadMon = this.campaign.roster.find((r) => r.inParty) ?? this.campaign.roster[0];
    this.followerUnit = null;
    if (leadMon) {
      const backOffsets: Record<Facing, [number, number]> = {
        0: [0, 1],
        1: [-1, 0],
        2: [0, -1],
        3: [1, 0],
      };
      const [bdx, bdy] = backOffsets[this.heroUnit.facing];
      let fx = hx + bdx;
      let fy = hy + bdy;
      if (
        !isHumanWalkable(this.tiles[fy]?.[fx]) ||
        this.tiles[fy]?.[fx]?.terrain === 'portal_mat' ||
        this.tiles[fy]?.[fx]?.warpTo
      ) {
        const alt = (
          [
            [0, 1],
            [-1, 0],
            [1, 0],
            [0, -1],
          ] as [number, number][]
        ).find(([dx, dy]) => {
          const c = this.tiles[hy + dy]?.[hx + dx];
          return isHumanWalkable(c) && c?.terrain !== 'portal_mat' && !c?.warpTo;
        });
        fx = hx + (alt?.[0] ?? 0);
        fy = hy + (alt?.[1] ?? 0);
      }
      this.followerUnit = rosterToBattleUnit(leadMon, fx, fy, this.heroUnit.facing);
      this.followerUnit.uid = 'roam_follower';
      this.followerUnit.hideOverheadBar = true;
      this.followerPrevTile = { x: fx, y: fy };
    }

    const list: BattleUnit[] = [this.heroUnit];
    if (this.followerUnit) list.push(this.followerUnit);

    // Current Map NPCs (Supports both Human Characters & 4-Way Pokémon Campfire Companions, synced to live evolved form!)
    for (const npc of this.currentMap.npcs) {
      let resolvedSpeciesId = npc.speciesId;
      let resolvedCompanionId: string | undefined;
      if (resolvedSpeciesId) {
        const compInfo = resolveLiveCompanionIdentity(npc.nameTag, [], this.campaign);
        if (compInfo) {
          resolvedSpeciesId = compInfo.speciesId;
          resolvedCompanionId = compInfo.profile.companionId;
        }
      }
      const nu = spawnStageBattleUnit(
        {
          actorKey: npc.id,
          isTrainer: !resolvedSpeciesId,
          trainerId: resolvedSpeciesId ? undefined : npc.charId,
          speciesId: resolvedSpeciesId ?? 'turtwig',
          companionId: resolvedCompanionId,
          level: 10,
          x: npc.x,
          y: npc.y,
          facing: npc.facing,
          team: 'ally',
        },
        0
      );
      nu.hideOverheadBar = true;
      nu.overheadQuestTag = npc.nameTag;
      nu.npcId = npc.id;
      list.push(nu);
    }

    // Visible In-World Encounters on Current Map
    for (const enc of this.currentMap.encounters) {
      const cleared = this.campaign.clearedEncounters.includes(enc.id);
      if (cleared && !enc.repeatable) continue;

      if (cleared && enc.repeatable) {
        const leadSpec = enc.units.find((u) => (u.team ?? 'enemy') === 'enemy') ?? enc.units[0];
        const eu = spawnStageBattleUnit(leadSpec, 0);
        eu.hideOverheadBar = true;
        eu.encounterId = enc.id;
        eu.overheadQuestTag = `[可历练] ${enc.name} Lv.${enc.recLevel}`;
        list.push(eu);
      } else {
        enc.units.forEach((spec, idx) => {
          const eu = spawnStageBattleUnit(spec, idx);
          eu.hideOverheadBar = true;
          eu.encounterId = enc.id;
          if (spec.isBoss && spec.isTrainer) {
            eu.overheadQuestTag = `★ ${eu.name} [Lv.${enc.recLevel}]`;
          } else if (idx === 0 && (spec.team ?? 'enemy') === 'enemy') {
            eu.overheadQuestTag = `${enc.name} [Lv.${enc.recLevel}]`;
          }
          list.push(eu);
        });
      }
    }

    this.units = list;
    this.rebuildWarZonePerimeter();
    // Ensure Hero never spawns directly on an active trigger/barricade tile (e.g. after retreat or dev jump)
    const hKey = `${this.heroUnit.x},${this.heroUnit.y}`;
    if (this.warEngagementTiles.has(hKey) || this.warBarricadeTiles.has(hKey)) {
      const safe = this.findNearestOpenStagingTile(this.heroUnit.x, this.heroUnit.y);
      this.heroUnit.x = safe.x;
      this.heroUnit.y = safe.y;
      this.heroUnit.renderX = safe.x;
      this.heroUnit.renderY = safe.y;
      this.campaign.worldX = safe.x;
      this.campaign.worldY = safe.y;
      hx = safe.x;
      hy = safe.y;
      if (this.followerUnit) {
        this.followerUnit.x = safe.x;
        this.followerUnit.y = safe.y;
        this.followerUnit.renderX = safe.x;
        this.followerUnit.renderY = safe.y;
      }
    }
    this.cursorX = hx;
    this.cursorY = hy;
    this.focusCameraOnCoord(hx, hy, snapCameraImmediate);

    // Play Region Chronicle Prologue on first arrival in Free-Roam!
    const prologueKey = `map_prologue_${this.currentMap.id}`;
    if (
      triggerAreaSign &&
      this.currentMap.entryDialogue &&
      this.currentMap.entryDialogue.length > 0 &&
      !this.campaign.solvedMechanisms.includes(prologueKey)
    ) {
      this.campaign.solvedMechanisms.push(prologueKey);
      saveStore.save(this.campaign);
      this.playDialogue(this.currentMap.entryDialogue, () => {
        this.mode = 'roam_idle';
        this.showAreaSignboard();
      });
      return;
    }

    if (triggerAreaSign) {
      this.showAreaSignboard();
    } else {
      this.callbacks.onUIUpdate();
    }
  }

  public refreshFollowerAfterCampChange() {
    if (this.worldPhase === 'free_roam') {
      this.enterFreeRoam(false, false);
    }
  }

  public isPlayingTransition(): boolean {
    return Boolean(this.encounterTransition || (this.screenFade && this.screenFade.phase === 'fade_out'));
  }

  /** Returns the current active mandatory story encounter on `currentMap` (if any remains uncleared) */
  public getPrimaryPendingEncounter(): WorldEncounterDef | undefined {
    return this.currentMap.encounters.find(
      (e) => !e.repeatable && !this.campaign.clearedEncounters.includes(e.id)
    );
  }

  private classifyWarZoneTile(
    enc: WorldEncounterDef,
    laterEncs: WorldEncounterDef[],
    startPos: { x: number; y: number },
    x: number,
    y: number
  ):
    | { tag: 'open' }
    | { tag: 'trigger' }
    | { tag: 'portal_block'; targetName: string; isForward: boolean }
    | { tag: 'later_stage'; targetName: string }
    | { tag: 'flank' } {
    const portal = this.currentMap.portals.find((p) => p.x === x && p.y === y);
    if (portal) {
      const dst = getSinnohMap(portal.toMapId);
      return {
        tag: 'portal_block',
        targetName: dst.name.split('·')[0].trim(),
        isForward: dst.order > this.currentMap.order,
      };
    }

    for (const le of laterEncs) {
      if (x >= le.arena.minX && x <= le.arena.maxX && y >= le.arena.minY && y <= le.arena.maxY) {
        return { tag: 'later_stage', targetName: le.name };
      }
    }

    if (Math.max(Math.abs(x - enc.triggerX), Math.abs(y - enc.triggerY)) <= enc.triggerRadius) {
      return { tag: 'trigger' };
    }
    const foes = enc.units.filter((u) => (u.team ?? 'enemy') === 'enemy');
    for (const f of foes) {
      if (Math.abs(x - f.x) + Math.abs(y - f.y) <= 4) {
        return { tag: 'trigger' };
      }
    }

    const ab = enc.arena;
    const inArenaCore =
      x >= ab.minX + 1 &&
      x <= ab.maxX - 1 &&
      y >= ab.minY + 1 &&
      y <= ab.maxY - 1 &&
      !(enc.id === 'enc19_celestic_cynthia_fresco' && x >= 34) &&
      !(enc.id === 'enc24_galactic_hq_teleporters' && x <= 9);
    if (inArenaCore) {
      return { tag: 'trigger' };
    }

    if (enc.id !== 'enc13_wayward_cave' && foes.length > 0) {
      const heal = this.currentMap.npcs.find((n) => n.role === 'heal');
      const camp =
        enc.id === 'enc28_distortion_cyrus_finale'
          ? { x: 51, y: 42 }
          : !heal || this.currentMap.id === 'map21_hq_sunyshore'
          ? startPos
          : {
              x: Math.round((startPos.x + heal.x) * 0.5),
              y: Math.round((startPos.y + heal.y) * 0.5),
            };
      const foeCx = foes.reduce((s, f) => s + f.x, 0) / foes.length;
      const foeCy = foes.reduce((s, f) => s + f.y, 0) / foes.length;
      const dxFoe = foeCx - camp.x;
      const dyFoe = foeCy - camp.y;
      if (Math.abs(dyFoe) >= Math.abs(dxFoe)) {
        const cordonY = Math.round((enc.triggerY + foeCy) * 0.5);
        if ((dyFoe < 0 && y <= cordonY) || (dyFoe > 0 && y >= cordonY)) return { tag: 'flank' };
      } else {
        const cordonX = Math.round((enc.triggerX + foeCx) * 0.5);
        if ((dxFoe > 0 && x >= cordonX) || (dxFoe < 0 && x <= cordonX)) return { tag: 'flank' };
      }
    }

    return { tag: 'open' };
  }

  /** Rebuilds physical flank/portal war barricades (`fence_h`) & full-frontline engagement zone for active battle! */
  private rebuildWarZonePerimeter() {
    this.warEngagementTiles.clear();
    this.warEngagementFrontRim.clear();
    this.warBarricadeTiles.clear();

    const nonRep = this.currentMap.encounters.filter((e) => !e.repeatable);
    const activeIdx = nonRep.findIndex((e) => !this.campaign.clearedEncounters.includes(e.id));
    if (activeIdx < 0) return;

    const enc = nonRep[activeIdx];
    const later = nonRep.slice(activeIdx + 1).filter(
      (e) => !this.campaign.clearedEncounters.includes(e.id)
    );
    const startOrigin =
      activeIdx === 0 ? this.currentMap.defaultSpawn : nonRep[activeIdx - 1].heroBattlePos;

    for (let y = 0; y < this.mapH; y++) {
      for (let x = 0; x < this.mapW; x++) {
        const cls = this.classifyWarZoneTile(enc, later, startOrigin, x, y);
        if (cls.tag === 'trigger') {
          this.warEngagementTiles.add(`${x},${y}`);
        } else if (cls.tag === 'portal_block') {
          this.warBarricadeTiles.set(`${x},${y}`, {
            kind: 'portal',
            targetName: cls.targetName,
            isForwardPortal: cls.isForward,
          });
        }
      }
    }

    // BFS from staging origin across 'open' tiles to place visible 1-tile-thick wooden palisade choke lines (`fence_h`)!
    const seed =
      this.classifyWarZoneTile(enc, later, startOrigin, startOrigin.x, startOrigin.y).tag === 'open'
        ? startOrigin
        : this.currentMap.defaultSpawn;
    const q: [number, number][] = [[seed.x, seed.y]];
    const openVis = new Set<string>([`${seed.x},${seed.y}`]);

    while (q.length > 0) {
      const [cx, cy] = q.shift()!;
      const curCell = this.tiles[cy]?.[cx];
      if (!curCell) continue;
      const nextCoords: [number, number, boolean][] = [
        [cx, cy + 1, false],
        [cx, cy - 1, false],
        [cx + 1, cy, false],
        [cx - 1, cy, false],
      ];
      if (curCell.warpTo) {
        nextCoords.push([curCell.warpTo.x, curCell.warpTo.y, true]);
      }
      for (const [nx, ny, viaWarp] of nextCoords) {
        const nk = `${nx},${ny}`;
        if (nx < 0 || ny < 0 || nx >= this.mapW || ny >= this.mapH || openVis.has(nk)) continue;
        const cell = this.tiles[ny]?.[nx];
        if (!cell || !isHumanWalkable(cell, true)) continue;
        if (!viaWarp && !canStepElevation(curCell, cell, 1)) continue;
        const cls = this.classifyWarZoneTile(enc, later, startOrigin, nx, ny);
        if (cls.tag === 'open') {
          openVis.add(nk);
          q.push([nx, ny]);
        } else if (cls.tag === 'trigger') {
          this.warEngagementFrontRim.add(nk);
        } else if (cls.tag === 'later_stage') {
          this.warBarricadeTiles.set(nk, { kind: 'later_stage', targetName: cls.targetName });
        } else if (cls.tag === 'flank') {
          this.warBarricadeTiles.set(nk, { kind: 'flank' });
        }
      }
    }
  }

  private findNearestOpenStagingTile(fromX: number, fromY: number): { x: number; y: number } {
    const best: { x: number; y: number; d: number }[] = [];
    for (let y = 1; y < this.mapH - 1; y++) {
      for (let x = 1; x < this.mapW - 1; x++) {
        const k = `${x},${y}`;
        const c = this.tiles[y]?.[x];
        if (
          !c ||
          !isHumanWalkable(c, false) ||
          c.terrain === 'ice_slide' ||
          c.terrain === 'portal_mat' ||
          c.warpTo ||
          this.warEngagementTiles.has(k) ||
          this.warBarricadeTiles.has(k)
        ) {
          continue;
        }
        best.push({ x, y, d: Math.abs(x - fromX) + Math.abs(y - fromY) });
      }
    }
    best.sort((a, b) => a.d - b.d);
    return best[0] ?? { x: this.currentMap.defaultSpawn.x, y: this.currentMap.defaultSpawn.y };
  }

  private triggerWarBarricadeEvent(bx: number, by: number): boolean {
    const info = this.warBarricadeTiles.get(`${bx},${by}`);
    const enc = this.getPrimaryPendingEncounter();
    if (!info || !enc) return false;

    this.roamPath = [];
    this.isIceSliding = false;
    this.pendingRoamInteractAt = null;
    this.heroUnit.animState = 'idle';
    if (this.followerUnit) this.followerUnit.animState = 'idle';
    this.heroUnit.facing = facingFromDelta(bx - this.heroUnit.x, by - this.heroUnit.y, this.heroUnit.facing);

    const hasAtu = this.campaign.roster.find((r) => r.companionId === 'grass_atu');
    const hasDuanfeng = this.campaign.roster.find((r) => r.companionId === 'duanfeng');
    let line: StoryDialogueLine;

    const msg =
      info.kind === 'portal'
        ? info.isForwardPortal
          ? `通往【${info.targetName ?? '前线'}】的隘口已被敌军游骑与拒马木栅彻底封死！不先正面击破眼前的【${enc.chapterLabel} · ${enc.name}】，绝无可能越境通行！`
          : `【${enc.name}】敌军前锋已逼近阵前，后方路口已设下战时警戒栅栏——此刻弃阵后撤会让防线崩溃！若需整备恢复，就在本境营地找医护或按 [C] 调配编队吧。`
        : info.kind === 'later_stage'
        ? `前方【${info.targetName ?? '内城战区'}】方向已被战地拒马封锁——眼下当务之急是先赶赴【${enc.chapterLabel} · ${enc.name}】平定战局！`
        : `侧翼小径已架起战地拒马木栅与警戒哨卡，无法绕过敌军主力偷渡！休整妥当后，从正面战场迎击【${enc.name}】吧！`;

    if (hasAtu) {
      const sp = SPECIES[hasAtu.speciesId] ?? SPECIES.starly;
      line = {
        charId: 'blacksmith',
        speakerName: `阿土 (${sp.name})`,
        pokemonDexPortrait: sp.dexNo,
        side: 'left',
        gesture: 'double_hop',
        text: `……别往拒马那边瞎转了！${msg}`,
      };
    } else if (hasDuanfeng) {
      const sp = SPECIES[hasDuanfeng.speciesId] ?? SPECIES.scyther;
      line = {
        charId: 'riley',
        speakerName: `断风 (${sp.name})`,
        pokemonDexPortrait: sp.dexNo,
        side: 'left',
        gesture: 'challenge_strike',
        text: `且慢，前面木栅有哨卡！${msg}`,
      };
    } else {
      line = {
        charId: 'blacksmith',
        speakerName: '守隘老匠',
        side: 'left',
        text: `后生留步！${msg}`,
      };
    }

    this.audio.sfx('cancel');
    this.playDialogue([line], () => {
      this.mode = 'roam_idle';
      this.callbacks.onUIUpdate();
    });
    return true;
  }

  /** Fast-travels or transitions cleanly to any of the 22 Sinnoh maps with a smooth ink-curtain wipe! */
  public travelToMap(
    toMapId: string,
    toX?: number,
    toY?: number,
    toFacing?: Facing
  ) {
    if (this.worldPhase !== 'free_roam' || this.isPlayingTransition()) return;
    const pending = this.getPrimaryPendingEncounter();
    if (pending) {
      this.audio.sfx('cancel');
      this.callbacks.onToast(
        `当前【${pending.name}】战事未平，战区隘口已封锁，请先击退眼前敌军！（调试跳关请按 F2）`
      );
      return;
    }

    const targetMap = getSinnohMap(toMapId);
    this.roamPath = [];
    this.isIceSliding = false;
    this.heroUnit.animState = 'idle';
    if (this.followerUnit) this.followerUnit.animState = 'idle';
    this.audio.sfx('confirm');

    this.mode = 'transition';
    this.screenFade = {
      phase: 'fade_out',
      timer: 0.22,
      maxTimer: 0.22,
      title: `第 ${targetMap.order} 境 · ${targetMap.name.split('·')[0].trim()}`,
      onMidpoint: () => {
        this.campaign.currentMapId = targetMap.id;
        if (!this.campaign.unlockedMaps.includes(targetMap.id)) {
          this.campaign.unlockedMaps.push(targetMap.id);
        }
        this.campaign.worldX = toX ?? targetMap.defaultSpawn.x;
        this.campaign.worldY = toY ?? targetMap.defaultSpawn.y;
        this.campaign.worldFacing = toFacing ?? targetMap.defaultSpawn.facing;
        saveStore.save(this.campaign);
        this.callouts = [];
        this.vfxs = [];
        this.rebuildWorldMap();
        this.enterFreeRoam(true, true);
      },
    };
    this.callbacks.onUIUpdate();
  }

  // =========================================================================
  // DEVELOPER STAGE-SELECT & MECHANIC SANDBOX API (`[F2]` / `调试` Console)
  // =========================================================================

  /** Teleports immediately to any map & tile (works even from mid-battle!), optionally resetting an encounter or puzzle! */
  public devTeleportToRoam(
    mapId: string,
    x: number,
    y: number,
    facing: Facing = 2,
    opts?: { resetEncounterId?: string; resetMechanismIds?: string[]; solveMechanismIds?: string[] }
  ) {
    for (const m of SINNOH_MAPS) {
      if (!this.campaign.unlockedMaps.includes(m.id)) {
        this.campaign.unlockedMaps.push(m.id);
      }
    }
    if (opts?.resetEncounterId) {
      this.campaign.clearedEncounters = this.campaign.clearedEncounters.filter(
        (id) => id !== opts.resetEncounterId
      );
    }
    if (opts?.resetMechanismIds?.length) {
      const rm = new Set(opts.resetMechanismIds);
      this.campaign.solvedMechanisms = this.campaign.solvedMechanisms.filter((id) => !rm.has(id));
    }
    if (opts?.solveMechanismIds?.length) {
      for (const sid of opts.solveMechanismIds) {
        if (!this.campaign.solvedMechanisms.includes(sid)) {
          this.campaign.solvedMechanisms.push(sid);
        }
      }
    }

    const targetMap = getSinnohMap(mapId);
    this.campaign.currentMapId = targetMap.id;
    this.campaign.worldX = x;
    this.campaign.worldY = y;
    this.campaign.worldFacing = facing;
    saveStore.save(this.campaign);

    this.activeCombatPresentation = null;
    this.battleNotice = null;
    this.activeDialogue = [];
    this.postDialogueCallback = null;
    this.activeEvolve = null;
    this.evolveQueue = [];
    this.encounterTransition = null;
    this.screenFade = null;
    this.roamPath = [];
    this.isIceSliding = false;
    this.callouts = [];
    this.vfxs = [];

    this.audio.sfx('confirm');
    this.rebuildWorldMap();
    this.enterFreeRoam(true, true);
  }

  /** Directly starts any of the 8 tactical encounters on its authentic map grid (with optional intro-dialogue skip)! */
  public devStartEncounterNow(mapId: string, encounterId: string, skipIntroDialogue = false) {
    const targetMap = getSinnohMap(mapId);
    const enc = targetMap.encounters.find((e) => e.id === encounterId);
    if (!enc) return;

    // Auto-solve Oreburgh Mine gate if launching Mine inner encounter so arena & return path are open
    const autoSolve = encounterId === 'enc7_oreburgh_mine' ? ['ore_sw_west', 'ore_sw_east'] : [];
    this.devTeleportToRoam(mapId, enc.heroBattlePos.x, enc.heroBattlePos.y, enc.heroBattlePos.facing, {
      resetEncounterId: encounterId,
      solveMechanismIds: autoSolve,
    });
    this.startInPlaceEncounter(enc);
    if (skipIntroDialogue && this.mode === 'dialogue') {
      this.advanceDialogue(true);
    }
  }

  /** Instantly wins the current tactical battle so victory rewards, companion joins & badges can be tested! */
  public devWinCurrentBattle() {
    if (this.worldPhase !== 'tactical_battle') return;
    this.activeCombatPresentation = null;
    this.activeDialogue = [];
    this.postDialogueCallback = null;
    for (const u of this.units) {
      if (u.team === 'enemy') u.hp = 0;
    }
    this.checkVictoryOrDefeat();
  }

  /** Restores all friendly units' HP, PP, and clears status ailments mid-battle! */
  public devHealBattleSquad() {
    if (this.worldPhase !== 'tactical_battle') return;
    for (const u of this.units) {
      if (u.team !== 'enemy' && u.hp > 0) {
        u.hp = u.maxHp;
        u.displayHp = u.maxHp;
        u.status = 'none';
        u.statusTurns = 0;
        for (const s of u.moves) s.pp = s.maxPP;
      }
    }
    this.audio.sfx('heal');
    this.showBattleNotice('开发者调试', '我方全员 HP 与招式 PP 已完全回满！', 2.0);
  }

  public cycleGameSpeed(): 1 | 1.5 | 2.5 {
    this.gameSpeed = this.gameSpeed === 1 ? 1.5 : this.gameSpeed === 1.5 ? 2.5 : 1;
    try {
      localStorage.setItem('poke_tactics_speed', String(this.gameSpeed));
    } catch {
      // ignore
    }
    this.audio.sfx('cursor');
    this.callbacks.onUIUpdate();
    return this.gameSpeed;
  }

  /** Checks if any active party Pokémon possesses a canonical Field HM Skill (`fly` | `surf` | `strength` | `cut`) */
  public partyHasFieldSkill(skill: FieldSkill): { ok: boolean; userName?: string } {
    for (const rp of this.campaign.roster) {
      if (!rp.inParty) continue;
      const sp = SPECIES[rp.speciesId];
      if (!sp) continue;
      const skills = getUnitFieldSkills({
        speciesId: sp.id,
        types: sp.types,
        moveMode: sp.moveMode,
        abilityId: sp.abilityId,
      });
      if (skills.includes(skill)) {
        return { ok: true, userName: sp.name };
      }
    }
    return { ok: false };
  }

  /** Checks if the active battle unit can execute an adjacent HM Terrain interaction (`居合斩树` or `怪力推石`)! */
  public getAdjacentBattleTerrainAction(unit: BattleUnit | null): {
    kind: 'cut' | 'strength';
    label: string;
    tx: number;
    ty: number;
    dx: number;
    dy: number;
  } | null {
    if (!unit || unit.isTrainer) return null;
    const skills = getUnitFieldSkills(unit);
    const hasCut = skills.includes('cut');
    const hasStr = skills.includes('strength');
    if (!hasCut && !hasStr) return null;

    const dirs: [number, number][] = [
      [0, -1],
      [1, 0],
      [0, 1],
      [-1, 0],
    ];
    for (const [dx, dy] of dirs) {
      const tx: number = unit.x + dx;
      const ty: number = unit.y + dy;
      const cell = this.tiles[ty]?.[tx];
      if (!cell) continue;
      if (hasCut && cell.deco === 'cut_tree') {
        return { kind: 'cut', label: '居合斩树 (劈开小树)', tx, ty, dx, dy };
      }
      if (hasStr && (cell.deco === 'boulder' || cell.pushBoulder)) {
        const bx = tx + dx;
        const by = ty + dy;
        const behind = this.tiles[by]?.[bx];
        const foe = this.unitAt(bx, by);
        const canPushEmpty =
          behind &&
          !behind.blocked &&
          !behind.deco &&
          !behind.pushBoulder &&
          behind.terrain !== 'iron_gate' &&
          !foe;
        const canSmashEnemy = foe && foe.team === 'enemy';
        if (canPushEmpty || canSmashEnemy) {
          return {
            kind: 'strength',
            label: canSmashEnemy ? `怪力撞石 (砸向${foe!.name}!)` : '怪力推石 (推开巨石)',
            tx,
            ty,
            dx,
            dy,
          };
        }
      }
    }
    return null;
  }

  public executeBattleTerrainAction() {
    if (!this.activeUnit) return;
    const act = this.getAdjacentBattleTerrainAction(this.activeUnit);
    if (!act) {
      this.audio.sfx('cancel');
      return;
    }
    const u = this.activeUnit;
    u.facing = facingFromDelta(act.dx, act.dy, u.facing);
    const cell = this.tiles[act.ty][act.tx];

    if (act.kind === 'cut') {
      cell.deco = undefined;
      cell.blocked = false;
      this.audio.sfx('superHit');
      this.addVFX(u.x, u.y, act.tx, act.ty, '#68e060', 'slash', 0.55);
      this.showBattleNotice(`${u.name} 施展【居合斩】！`, '劈开了挡路荆棘小树，开辟新通道！');
      this.awardExp(u, 18);
      this.completeActiveUnitTurn('move');
      return;
    }

    // Strength boulder shove / enemy crash!
    cell.deco = undefined;
    cell.pushBoulder = false;
    cell.blocked = false;
    const bx = act.tx + act.dx;
    const by = act.ty + act.dy;
    const foe = this.unitAt(bx, by);
    this.audio.sfx('superHit');
    this.shakeTimer = 0.22;
    this.addVFX(act.tx, act.ty, bx, by, '#d0a068', 'rock', 0.6);

    if (foe && foe.team === 'enemy') {
      const crashDmg = Math.max(5, Math.round(foe.maxHp * 0.34));
      foe.hp = Math.max(0, foe.hp - crashDmg);
      foe.flashFrames = 14;
      foe.animState = 'hurt';
      foe.animTimer = 0.5;
      this.addCallout(bx, by, `-${crashDmg}!`, '#ffe058');
      this.showBattleNotice(
        `${u.name} 发动【怪力撞石】！`,
        `巨石砸中 ${foe.name}，造成 ${crashDmg} 点伤害${foe.hp <= 0 ? '并将其击倒' : ''}！`
      );
      if (foe.hp <= 0) {
        this.enqueueDefeatRetreatIfEligible(foe);
      }
      this.awardExp(u, 34);
      this.enqueueForcedEnemyCommanderRetreats();
      if (this.pendingRetreatQueue.length > 0) {
        this.playPendingRetreatQuotes(() => {
          if (this.checkVictoryOrDefeat()) return;
          if (this.pendingMoveLearns.length > 0) {
            this.startNextMoveLearn('finish_turn');
            return;
          }
          this.completeActiveUnitTurn('move');
        });
        return;
      }
      if (this.checkVictoryOrDefeat()) return;
    } else if (this.tiles[by]?.[bx] && this.tiles[by][bx].terrain !== 'water') {
      this.tiles[by][bx].deco = 'boulder';
      this.showBattleNotice(`${u.name} 发动【怪力】！`, '将巨石推向了前方阵位！');
      this.awardExp(u, 18);
    }
    if (this.pendingMoveLearns.length > 0) {
      this.startNextMoveLearn('finish_turn');
      return;
    }
    this.completeActiveUnitTurn('move');
  }

  public getCurrentRegionName(): string {
    return this.currentMap.name;
  }

  public getUnsolvedGatesOnCurrentMap(): boolean {
    const rules = this.currentMap.gateRules;
    if (!rules || rules.length === 0) return false;
    return rules.some(
      (r) => !r.requiredSwitches.every((sw) => this.campaign.solvedMechanisms.includes(sw))
    );
  }

  public getNearbyInteractionPrompt(): { label: string; targetX: number; targetY: number } | null {
    if (this.worldPhase !== 'free_roam' || this.mode !== 'roam_idle') return null;
    const hx = this.heroUnit.x;
    const hy = this.heroUnit.y;

    const fDelta: Record<Facing, [number, number]> = {
      0: [0, -1],
      1: [1, 0],
      2: [0, 1],
      3: [-1, 0],
    };
    const [fdx, fdy] = fDelta[this.heroUnit.facing];
    const checkOrder: [number, number][] = [
      [hx + fdx, hy + fdy],
      [hx, hy - 1],
      [hx + 1, hy],
      [hx, hy + 1],
      [hx - 1, hy],
    ];

    for (const [tx, ty] of checkOrder) {
      const cell = this.tiles[ty]?.[tx];
      if (!cell) continue;

      if (cell.deco === 'cut_tree') {
        const cutInfo = this.partyHasFieldSkill('cut');
        return {
          label: cutInfo.ok
            ? `[Z / 点击] 让${cutInfo.userName}使出【居合斩】砍掉小树`
            : `[Z] 挡路小树（需编入草/虫/利爪系宝可梦施展居合斩）`,
          targetX: tx,
          targetY: ty,
        };
      }

      if (cell.pushBoulder) {
        const strInfo = this.partyHasFieldSkill('strength');
        return {
          label: strInfo.ok
            ? `[方向键 / Z] 让${strInfo.userName}使出【怪力】推动巨石`
            : `[Z] 沉重巨石（需怪力宝可梦推动）`,
          targetX: tx,
          targetY: ty,
        };
      }

      if (cell.terrain === 'water' && this.tiles[hy]?.[hx]?.terrain !== 'water') {
        const surfInfo = this.partyHasFieldSkill('surf');
        if (!surfInfo.ok) {
          return { label: `[Z] 清澈水面（同行编入水系宝可梦即可冲浪渡水！）`, targetX: tx, targetY: ty };
        }
      }

      if (cell.terrain === 'iron_gate' && cell.gateId) {
        return { label: `[Z] 查看机关铁闸门封印提示`, targetX: tx, targetY: ty };
      }

      const chest = this.currentMap.chests.find(
        (c) => c.x === tx && c.y === ty && !this.campaign.openedChests.includes(c.id)
      );
      if (chest) {
        return { label: `[Z / 点击] 拾取${chest.label}`, targetX: tx, targetY: ty };
      }

      const portal = this.currentMap.portals.find((p) => p.x === tx && p.y === ty);
      if (portal) {
        const pending = this.getPrimaryPendingEncounter();
        return {
          label: pending ? `[Z] 战线封锁哨卡：${portal.label}` : `[踏上通行毯] ${portal.label}`,
          targetX: tx,
          targetY: ty,
        };
      }

      if (this.warBarricadeTiles.has(`${tx},${ty}`)) {
        return {
          label: `[Z / 点击] 查看战地拒马封锁线`,
          targetX: tx,
          targetY: ty,
        };
      }

      if (this.warEngagementFrontRim.has(`${tx},${ty}`)) {
        const pending = this.getPrimaryPendingEncounter();
        if (pending) {
          return {
            label: `[前进 / Z] 踏入交战阵线：【${pending.chapterLabel} · ${pending.name}】`,
            targetX: tx,
            targetY: ty,
          };
        }
      }

      const npc = this.currentMap.npcs.find((n) => n.x === tx && n.y === ty);
      if (npc) {
        return { label: `[Z / 点击] 与 ${npc.nameTag ?? '旅人'} 交谈`, targetX: tx, targetY: ty };
      }

      const encUnit = this.units.find(
        (u) => u.encounterId && u.x === tx && u.y === ty && u.hp > 0
      );
      if (encUnit?.encounterId) {
        const enc = this.currentMap.encounters.find((e) => e.id === encUnit.encounterId);
        if (enc) {
          return { label: `[Z / 点击] 展开大战【${enc.name}】`, targetX: tx, targetY: ty };
        }
      }
    }
    return null;
  }

  public triggerContextInteraction(tx?: number, ty?: number): boolean {
    const prompt =
      tx !== undefined && ty !== undefined
        ? { targetX: tx, targetY: ty, label: '' }
        : this.getNearbyInteractionPrompt();
    if (!prompt) return false;

    const { targetX, targetY } = prompt;
    const dx = targetX - this.heroUnit.x;
    const dy = targetY - this.heroUnit.y;
    this.heroUnit.facing = facingFromDelta(dx, dy, this.heroUnit.facing);
    this.campaign.worldFacing = this.heroUnit.facing;

    const targetCell = this.tiles[targetY]?.[targetX];
    if (targetCell?.deco === 'cut_tree') {
      const cutInfo = this.partyHasFieldSkill('cut');
      if (!cutInfo.ok) {
        this.audio.sfx('cancel');
        this.callbacks.onToast('这棵小树似乎能砍断！在同行队伍中编入【居合斩】宝可梦即可劈开！');
        return true;
      }
      targetCell.deco = undefined;
      targetCell.blocked = false;
      const cutKey = `${this.currentMap.id}_cut_${targetX}_${targetY}`;
      if (!this.campaign.solvedMechanisms.includes(cutKey)) {
        this.campaign.solvedMechanisms.push(cutKey);
      }
      saveStore.save(this.campaign);
      this.audio.sfx('superHit');
      this.addVFX(this.heroUnit.x, this.heroUnit.y, targetX, targetY, '#68e060', 'slash', 0.55);
      this.addCallout(targetX, targetY, `${cutInfo.userName} 使出居合斩!`, '#78f078');
      this.callbacks.onUIUpdate();
      return true;
    }

    if (targetCell?.terrain === 'water' && !this.partyHasFieldSkill('surf').ok) {
      this.audio.sfx('cursor');
      this.callbacks.onToast('水面波光粼粼……在同行编队中带上【水系/冲浪】宝可梦就能直接下水渡河啦！');
      return true;
    }

    if (targetCell?.pushBoulder && Math.abs(dx) + Math.abs(dy) === 1) {
      return this.tryStartDirectionalRoamStep(dx, dy);
    }

    if (targetCell?.terrain === 'iron_gate') {
      this.audio.sfx('cursor');
      const hint = this.currentMap.puzzleHint || '需解开本区域的石板或雕像机关方可开启铁闸门！';
      this.callbacks.onToast(hint);
      return true;
    }

    const chest = this.currentMap.chests.find(
      (c) => c.x === targetX && c.y === targetY && !this.campaign.openedChests.includes(c.id)
    );
    if (chest) {
      this.openWorldChest(chest);
      return true;
    }

    const portal = this.currentMap.portals.find((p) => p.x === targetX && p.y === targetY);
    if (portal && Math.abs(dx) + Math.abs(dy) <= 1) {
      if (this.warBarricadeTiles.has(`${targetX},${targetY}`)) {
        return this.triggerWarBarricadeEvent(targetX, targetY);
      }
      this.executePortalTransition(portal);
      return true;
    }

    if (this.warBarricadeTiles.has(`${targetX},${targetY}`)) {
      return this.triggerWarBarricadeEvent(targetX, targetY);
    }

    if (this.warEngagementFrontRim.has(`${targetX},${targetY}`)) {
      const pending = this.getPrimaryPendingEncounter();
      if (pending) {
        this.beginEncounterTransition(pending);
        return true;
      }
    }

    const npc = this.currentMap.npcs.find((n) => n.x === targetX && n.y === targetY);
    if (npc) {
      const npcUnit = this.units.find((u) => u.npcId === npc.id);
      if (npcUnit) {
        npcUnit.facing = facingFromDelta(
          this.heroUnit.x - npcUnit.x,
          this.heroUnit.y - npcUnit.y,
          npcUnit.facing
        );
      }
      this.audio.sfx('confirm');
      this.playDialogue(npc.dialogue, () => {
        this.mode = 'roam_idle';
        if (npc.role === 'heal') {
          restPartyAtCamp(this.campaign);
          this.audio.sfx('heal');
          this.addCallout(this.heroUnit.x, this.heroUnit.y, '全队 HP 与 PP 已完全恢复!', '#48d068');
        } else if (npc.role === 'craft') {
          this.callbacks.onOpenCampTab('craft');
        } else if (npc.role === 'party') {
          this.callbacks.onOpenCampTab('party');
        } else if (npc.role === 'relearn') {
          this.callbacks.onOpenCampTab('relearn');
        }
        this.callbacks.onUIUpdate();
      });
      return true;
    }

    const encUnit = this.units.find((u) => u.encounterId && u.x === targetX && u.y === targetY);
    if (encUnit?.encounterId) {
      const enc = this.currentMap.encounters.find((e) => e.id === encUnit.encounterId);
      if (enc) {
        const pending = this.getPrimaryPendingEncounter();
        if (pending && pending.id !== enc.id && !enc.repeatable) {
          return this.triggerWarBarricadeEvent(targetX, targetY);
        }
        this.beginEncounterTransition(enc, encUnit);
        return true;
      }
    }

    return false;
  }

  private openWorldChest(chest: WorldChestDef) {
    this.campaign.openedChests.push(chest.id);
    if (this.tiles[chest.y]?.[chest.x]) {
      this.tiles[chest.y][chest.x].deco = undefined;
    }
    const summary: string[] = [];
    for (const it of chest.items) {
      addItem(this.campaign, it.itemId, it.count);
      summary.push(`${ITEMS[it.itemId]?.name ?? it.itemId} ×${it.count}`);
    }
    saveStore.save(this.campaign);
    this.audio.sfx('catchSuccess');
    this.addVFX(chest.x, chest.y, chest.x, chest.y, '#f8d030', 'burst');
    this.addCallout(chest.x, chest.y, `获得 ${summary.join(' ')}!`, '#f8e058');
    this.callbacks.onToast(`拾取${chest.label}：获得【${summary.join('】【')}】！`);
    this.callbacks.onUIUpdate();
  }

  private executePortalTransition(portal: MapPortalDef) {
    this.travelToMap(portal.toMapId, portal.toX, portal.toY, portal.toFacing);
  }

  private activatePuzzleSwitch(swId: string, sx: number, sy: number) {
    if (this.campaign.solvedMechanisms.includes(swId)) return;
    this.campaign.solvedMechanisms.push(swId);
    if (this.tiles[sy]?.[sx]) {
      this.tiles[sy][sx].terrain = 'switch_on';
    }
    this.audio.sfx('catchSuccess');
    this.addVFX(sx, sy, sx, sy, '#58d8f8', 'burst');
    this.addCallout(sx, sy, '机关已启动!', '#88f0ff');

    let openedGateToast = '';
    for (const rule of this.currentMap.gateRules ?? []) {
      const allSolved = rule.requiredSwitches.every((req) =>
        this.campaign.solvedMechanisms.includes(req)
      );
      if (!allSolved) continue;

      let unlockedAnyTile = false;
      for (let y = 0; y < this.mapH; y++) {
        for (let x = 0; x < this.mapW; x++) {
          if (this.tiles[y][x].gateId === rule.gateId) {
            this.tiles[y][x].terrain = this.resolveUnlockedGateTerrain(x, y);
            this.tiles[y][x].gateId = undefined;
            unlockedAnyTile = true;
            this.addVFX(x, y, x, y, '#f8e058', 'burst');
          }
        }
      }
      if (unlockedAnyTile) {
        openedGateToast = rule.unlockToast;
      }
    }

    saveStore.save(this.campaign);
    this.rebuildWarZonePerimeter();
    if (openedGateToast) {
      this.shakeTimer = 0.25;
      this.audio.sfx('evolve');
      this.callbacks.onToast(openedGateToast);
    } else {
      this.callbacks.onToast('咔嚓！一处机关锁扣已解开，继续寻找其余联动机关吧！');
    }
    this.callbacks.onUIUpdate();
  }

  private resolveUnlockedGateTerrain(gx: number, gy: number): TerrainType {
    const neighbors = [
      this.tiles[gy - 1]?.[gx]?.terrain,
      this.tiles[gy + 1]?.[gx]?.terrain,
      this.tiles[gy]?.[gx - 1]?.terrain,
      this.tiles[gy]?.[gx + 1]?.terrain,
    ];
    if (neighbors.includes('stairs')) return 'stairs';
    if (neighbors.includes('mine_floor')) return 'mine_floor';
    if (neighbors.includes('galactic_floor')) return 'galactic_floor';
    if (neighbors.includes('distortion')) return 'distortion';
    return 'road';
  }

  /**
   * Launches a full 3-stage GBA/NDS SRPG Battle-Entry Cinematic Transition:
   * 1) `alert` (0.45s): Sentry `!` exclamation + facing confrontation + GBA horn fanfare + camera focus/zoom
   * 2) `shutter_close` (0.50s): Opposing iron-and-gold Venetian war shutters + Bronze Chapter Plaque
   * 3) `deploy_open` (0.50s): Shutters part while companions fan out from Hero/Wings onto tactical grid!
   */
  public beginEncounterTransition(enc: WorldEncounterDef, spottedBy?: BattleUnit) {
    if (this.encounterTransition || this.worldPhase === 'tactical_battle') return;
    this.roamPath = [];
    this.isIceSliding = false;
    this.pendingRoamInteractAt = null;
    this.heroUnit.animState = 'idle';
    if (this.followerUnit) this.followerUnit.animState = 'idle';

    // Pick closest visible enemy unit of `enc` on the overworld map to deliver the `!` sentry spot!
    const candidates = this.units.filter((u) => u.encounterId === enc.id && u.hp > 0);
    const spotter =
      spottedBy ??
      candidates.sort(
        (a, b) =>
          Math.abs(a.x - this.heroUnit.x) +
          Math.abs(a.y - this.heroUnit.y) -
          (Math.abs(b.x - this.heroUnit.x) + Math.abs(b.y - this.heroUnit.y))
      )[0];

    if (spotter) {
      spotter.facing = facingFromDelta(
        this.heroUnit.x - spotter.x,
        this.heroUnit.y - spotter.y,
        spotter.facing
      );
      this.heroUnit.facing = facingFromDelta(
        spotter.x - this.heroUnit.x,
        spotter.y - this.heroUnit.y,
        this.heroUnit.facing
      );
      spotter.emote = '!';
      spotter.emoteTimer = 1.0;
      this.addCallout(spotter.x, spotter.y, '! 迎战列阵 !', '#ffe058');
      this.focusCameraOnCoord(
        (this.heroUnit.x + spotter.x) * 0.5,
        (this.heroUnit.y + spotter.y) * 0.5,
        false
      );
    } else {
      this.addCallout(this.heroUnit.x, this.heroUnit.y, '! 敌袭接战 !', '#ffe058');
    }

    this.audio.sfx('encounter');
    this.shakeTimer = 0.16;
    this.mode = 'transition';
    this.encounterTransition = {
      enc,
      phase: 'alert',
      timer: 0.46,
      maxTimer: 0.46,
      baseZoom: this.cam.zoom,
    };
    this.callbacks.onUIUpdate();
  }

  private updateTransitions(dt: number): boolean {
    const spd = this.gameSpeed === 2.5 ? 1.45 : this.gameSpeed === 1.5 ? 1.15 : 1.0;

    if (this.screenFade) {
      this.screenFade.timer -= dt * spd;
      if (this.screenFade.timer <= 0) {
        if (this.screenFade.phase === 'fade_out') {
          const mid = this.screenFade.onMidpoint;
          const title = this.screenFade.title;
          this.screenFade = {
            phase: 'fade_in',
            timer: 0.26,
            maxTimer: 0.26,
            title,
          };
          mid?.();
          this.callbacks.onUIUpdate();
        } else {
          this.screenFade = null;
          if (this.mode === 'transition') {
            this.mode = this.worldPhase === 'free_roam' ? 'roam_idle' : 'explore';
          }
          this.callbacks.onUIUpdate();
        }
      }
      // Pause world input during fade_out; allow smooth fade_in over active scene
      return this.screenFade !== null && this.screenFade.phase === 'fade_out';
    }

    if (this.encounterTransition) {
      const tr = this.encounterTransition;
      tr.timer -= dt * spd;

      if (tr.phase === 'alert') {
        const p = 1 - Math.max(0, tr.timer / tr.maxTimer);
        this.cam.zoom = Number((tr.baseZoom + p * 0.1).toFixed(3));
        if (tr.timer <= 0) {
          tr.phase = 'shutter_close';
          tr.timer = 0.52;
          tr.maxTimer = 0.52;
        }
        return true;
      }

      if (tr.phase === 'shutter_close') {
        if (tr.timer <= 0) {
          this.cam.zoom = tr.baseZoom;
          const launchCb = this.startInPlaceEncounter(tr.enc, true);
          tr.postLaunch = launchCb;
          tr.phase = 'deploy_open';
          tr.timer = 0.52;
          tr.maxTimer = 0.52;
          this.mode = 'transition';
          this.callbacks.onUIUpdate();
        }
        return true;
      }

      if (tr.phase === 'deploy_open') {
        if (tr.timer <= 0) {
          const doneCb = tr.postLaunch;
          this.encounterTransition = null;
          doneCb?.();
          this.callbacks.onUIUpdate();
        }
        return true;
      }
    }

    if (this.retreatDissolveHold) {
      this.retreatDissolveHold.timer -= dt * spd;
      if (this.retreatDissolveHold.timer <= 0) {
        const done = this.retreatDissolveHold.onDone;
        this.retreatDissolveHold = null;
        done();
        this.callbacks.onUIUpdate();
      }
      return true;
    }

    return false;
  }

  /**
   * GRAND ARMY IN-PLACE TACTICAL DEPLOYMENT:
   * Deploys Hero Trainer + up to 10 Active Party Pokémon + Guest Story Allies vs 9–16 Enemy Legion Units!
   * When `deferStartForTransition === true`, companions fan out dynamically from Hero/Wing anchors during shutter open!
   */
  public startInPlaceEncounter(
    enc: WorldEncounterDef,
    deferStartForTransition = false
  ): (() => void) | undefined {
    this.preBattleHeroPos = {
      x: this.heroUnit.x,
      y: this.heroUnit.y,
      facing: this.heroUnit.facing,
    };

    this.worldPhase = 'tactical_battle';
    this.activeEncounter = enc;
    this.arenaBounds = enc.arena;
    this.turnNumber = 1;
    this.escapedCount = 0;
    this.triggeredMidTurns.clear();
    this.pendingRetreatQueue = [];
    this.retreatDissolveHold = null;
    // Reset to clean base grid before applying fresh per-entry procedural terrain & enemy variations!
    this.rebuildWorldMap();
    this.clearAllBattlefieldMines();

    this.campaign.habitProfile = ensureHabitProfile(this.campaign.habitProfile);
    this.activeCounterPlan = analyzePlayerHabits(this.campaign.habitProfile, Boolean(enc.isTutorial));
    const battleSeed = Math.floor(Math.random() * 0x7fffffff) || 1337;
    const terrainVar = applyDynamicBattlefieldTerrain(enc, this.tiles, [], battleSeed);
    const enemyVar = randomizeEncounterEnemySpecs(
      enc,
      enc.units,
      this.tiles,
      this.activeCounterPlan,
      battleSeed
    );
    this.activeVariationSummary = [terrainVar.terrainNote, enemyVar.rosterNote]
      .filter(Boolean)
      .join(' · ');

    for (const pm of enc.prelaidMines ?? []) {
      if (this.tiles[pm.y]?.[pm.x]) {
        this.tiles[pm.y][pm.x].landmine = { team: pm.team, kind: 'blast' };
      }
    }
    this.joinedCompanionsSummary = [];
    this.lootDrops = [];
    this.earnedBadge = null;
    this.learnedMovesSummary = [];
    this.pendingMoveLearns = [];
    this.activeMoveLearn = null;
    this.roamPath = [];
    this.isIceSliding = false;
    this.pendingRoamInteractAt = null;

    this.audio.playBGM(enc.bgm);

    const hx = enc.heroBattlePos.x;
    const hy = enc.heroBattlePos.y;
    const hFacing = enc.heroBattlePos.facing;

    const battleHero = buildHeroTrainerUnit(this.campaign, hx, hy, hFacing);
    battleHero.hideOverheadBar = false;
    this.heroUnit = battleHero;

    const curDiff = this.campaign.difficulty ?? 'standard';
    const tutEase = enc.id === 'enc1_r201_barry' ? 0.76 : enc.isTutorial ? 0.84 : 1.0;
    const npcCombatUnits = enemyVar.specs.map((spec, idx) => {
      const easedSpec =
        tutEase < 1 && (spec.team ?? 'enemy') === 'enemy'
          ? {
              ...spec,
              offMult: (spec.offMult ?? 1) * tutEase,
              hpMult: (spec.hpMult ?? 1) * (enc.id === 'enc1_r201_barry' ? 0.85 : 0.9),
            }
          : spec;
      const u = spawnStageBattleUnit(easedSpec, idx, curDiff);
      u.hideOverheadBar = false;
      return u;
    });

    const taken = new Set<string>([`${hx},${hy}`]);
    const placedCoords: { x: number; y: number }[] = [{ x: hx, y: hy }];
    for (const u of npcCombatUnits) {
      taken.add(`${u.x},${u.y}`);
      placedCoords.push({ x: u.x, y: u.y });
    }

    // Compute forward & lateral tactical formation vectors
    const fwdMap: Record<Facing, [number, number]> = {
      0: [0, -1],
      1: [1, 0],
      2: [0, 1],
      3: [-1, 0],
    };

    const buildFormationOffsets = (facing: Facing, includeFrontStep = false): [number, number][] => {
      const [fx, fy] = fwdMap[facing];
      const [rx, ry] = [-fy, fx];
      const base: [number, number][] = [
        [fx * 2, fy * 2],
        [fx - rx, fy - ry],
        [fx + rx, fy + ry],
        [-rx * 2, -ry * 2],
        [rx * 2, ry * 2],
        [-fx - rx, -fy - ry],
        [-fx + rx, -fy + ry],
        [-fx * 2, -fy * 2],
        [-fx * 2 - rx, -fy * 2 - ry],
        [-fx * 2 + rx, -fy * 2 + ry],
        [-rx * 3, -ry * 3],
        [rx * 3, ry * 3],
        [-fx - rx * 2, -fy - ry * 2],
        [-fx + rx * 2, -fy + ry * 2],
        [fx * 2 - rx, fy * 2 - ry],
        [fx * 2 + rx, fy * 2 + ry],
      ];
      return includeFrontStep ? [[0, 0], [fx, fy], ...base] : base;
    };

    // Sort deployed party by SRPG Archetype Echelon:
    // Frontline Tanks (`重甲`) take vanguard slots -> Strikers/Fliers (`突击/飞兵`) on wings -> Artillery/Support (`远程/支援`) safely in rear!
    const echelonOrder: Record<string, number> = {
      tank: 0,
      striker: 1,
      flier: 2,
      artillery: 3,
      support: 4,
    };
    const formationSlots = buildFormationOffsets(hFacing, false);

    const { rawParty, caughtUpNames } = this.prepareBattlePartyForEncounter(enc);
    const party = [...rawParty].sort(
      (a, b) =>
        (echelonOrder[getUnitArchetype({ speciesId: a.speciesId })] ?? 2) -
        (echelonOrder[getUnitArchetype({ speciesId: b.speciesId })] ?? 2)
    );

    const enemyUnits = npcCombatUnits.filter((u) => u.team === 'enemy');
    const findDeploySpot = (
      prefX: number,
      prefY: number,
      anchorX: number,
      anchorY: number,
      unitProto: BattleUnit
    ): { x: number; y: number } => {
      const candidates: { x: number; y: number; score: number }[] = [];
      for (let y = enc.arena.minY; y <= enc.arena.maxY; y++) {
        for (let x = enc.arena.minX; x <= enc.arena.maxX; x++) {
          if (taken.has(`${x},${y}`)) continue;
          if (!this.tiles[y]?.[x] || !isTilePassable(unitProto, this.tiles[y][x])) continue;
          const distAnchor = Math.abs(x - anchorX) + Math.abs(y - anchorY);
          const distPref = Math.abs(x - prefX) + Math.abs(y - prefY);
          const minEnemyDist = enemyUnits.reduce(
            (best, e) => Math.min(best, Math.abs(x - e.x) + Math.abs(y - e.y)),
            99
          );
          // Avoid spawning right on top of enemy frontline or stacking vertically behind allies
          const safetyPenalty = minEnemyDist <= 1 ? 20 : minEnemyDist === 2 ? 6 : 0;
          let crowdPenalty = 0;
          for (const pc of placedCoords) {
            const dx = Math.abs(x - pc.x);
            const dy = Math.abs(y - pc.y);
            if (dx === 0 && dy === 1) crowdPenalty += 2.8;
            else if (dx === 1 && dy === 0) crowdPenalty += 1.5;
          }
          candidates.push({
            x,
            y,
            score: distPref + distAnchor * 0.18 + safetyPenalty + crowdPenalty,
          });
        }
      }
      candidates.sort((a, b) => a.score - b.score);
      const pick = candidates[0] ?? { x: anchorX, y: anchorY };
      taken.add(`${pick.x},${pick.y}`);
      placedCoords.push({ x: pick.x, y: pick.y });
      return pick;
    };

    const splitPlan = resolveEncounterSplitAssignments(enc, party, this.tiles);
    const wingCounters = new Map<number, number>();
    let mainAnchorCounter = 0;

    const playerMons = party.map((rp, idx) => {
      const wingIdx = splitPlan.unitGroupIndex[idx] ?? -1;

      let anchorX = hx;
      let anchorY = hy;
      let unitFacing: Facing = hFacing;
      let prefX = hx;
      let prefY = hy;

      if (wingIdx >= 0 && splitPlan.anchors[wingIdx]) {
        const wing = splitPlan.anchors[wingIdx];
        const wSlot = wingCounters.get(wingIdx) ?? 0;
        wingCounters.set(wingIdx, wSlot + 1);
        anchorX = wing.x;
        anchorY = wing.y;
        unitFacing = wing.facing;
        const wOffsets = buildFormationOffsets(wing.facing, true);
        const [ox, oy] = wOffsets[wSlot] ?? [0, 0];
        prefX = wing.x + ox;
        prefY = wing.y + oy;
      } else {
        const arch = getUnitArchetype({ speciesId: rp.speciesId });
        const curMainIdx = mainAnchorCounter++;
        // Keep fragile Ranged Artillery & Support in rear/side slots even in small 4-unit opening squads!
        const slotIdx =
          (arch === 'artillery' || arch === 'support') && party.length <= 5
            ? Math.min(formationSlots.length - 1, curMainIdx + 2)
            : curMainIdx;
        const [ox, oy] = formationSlots[slotIdx] ?? formationSlots[curMainIdx] ?? [0, 0];
        prefX = hx + ox;
        prefY = hy + oy;
      }

      const proto = rosterToBattleUnit(rp, prefX, prefY, unitFacing);
      const spot = findDeploySpot(prefX, prefY, anchorX, anchorY, proto);
      proto.x = spot.x;
      proto.y = spot.y;
      proto.hideOverheadBar = false;
      if (idx > 0 && wingIdx < 0 && enc.introDialogue.some((d) => d.summonActors)) {
        proto.hiddenInCutscene = true;
        proto.renderX = spot.x;
        proto.renderY = spot.y;
      } else if (deferStartForTransition && (spot.x !== anchorX || spot.y !== anchorY)) {
        proto.renderX = anchorX;
        proto.renderY = anchorY;
        proto.animState = 'walk';
        this.cutsceneWalks.push({
          unit: proto,
          fromX: anchorX,
          fromY: anchorY,
          toX: spot.x,
          toY: spot.y,
          prog: 0,
          speed: 2.35,
        });
        this.addVFX(anchorX, anchorY, spot.x, spot.y, '#ffe888', 'summon_beam', 0.48);
      } else {
        proto.renderX = spot.x;
        proto.renderY = spot.y;
      }
      return proto;
    });

    this.units = [battleHero, ...playerMons, ...npcCombatUnits];
    this.cursorX = battleHero.x;
    this.cursorY = battleHero.y;
    this.focusCameraOnCoord(
      (battleHero.x + enc.triggerX) * 0.5,
      (battleHero.y + enc.triggerY) * 0.5,
      deferStartForTransition
    );

    const launchTurnOne = () => {
      for (const u of this.units) u.hiddenInCutscene = false;
      this.triggerBattleOpeningAbilities();
      if (!this.battleNotice) {
        const posture = this.getBattleTacticalPostureSummary();
        const counterLine = this.activeCounterPlan?.counterNotice ?? '';
        const varSuffix = this.activeVariationSummary ? `（战场动态：${this.activeVariationSummary}）` : '';
        if (enc.isTutorial) {
          this.showBattleNotice(
            enc.id === 'enc1_r201_barry'
              ? '【实战教学·第一课】移动走位、兵种分工与桥头卡位'
              : '【实战教学·第二课】属性克制、远程炮台与峭壁石阶',
            enc.id === 'enc1_r201_barry'
              ? '左上角会随操作实时给出提示，友军伙伴也会在战斗中逐步指导！'
              : '留意右上角【克制倍率】与南岸【二层峭壁石阶】，善用远程与治疗！',
            4.2
          );
        } else if (counterLine) {
          this.showBattleNotice(
            `【敌情反制 · ${this.activeCounterPlan?.counterTag}】敌阵：${posture.enemyTag}`,
            `${counterLine}${varSuffix}`,
            4.2
          );
        } else if (enc.detachment) {
          const catchNote =
            caughtUpNames.length > 0
              ? `分线同步 Lv.${Math.max(1, enc.recLevel - 2)}+ · 敌阵【${posture.enemyTag}】${varSuffix}`
              : `${posture.splitDetail || enc.detachment.parallelFrontNote}${varSuffix}`;
          this.showBattleNotice(
            `【${enc.detachment.squadName} · ${posture.ourTag}】对决【${posture.enemyTag}】！`,
            catchNote,
            3.6
          );
        } else {
          this.showBattleNotice(
            `战役态势：【我军·${posture.ourTag}】对决【敌军·${posture.enemyTag}】！`,
            `${posture.splitDetail || posture.enemyDesc}${varSuffix}`,
            3.6
          );
        }
      }
      this.initBattleInitiative();
    };

    const beginBattleFlow = () => {
      if (enc.introDialogue.length > 0) {
        this.playDialogue(enc.introDialogue, launchTurnOne);
      } else {
        launchTurnOne();
      }
    };

    if (deferStartForTransition) {
      return beginBattleFlow;
    }
    beginBattleFlow();
    return undefined;
  }

  /**
   * Resolves the deployed player squad for an encounter:
   * - `deployAllRoster`: All-Hands Grand Finale (all 14 named companions deploy together!)
   * - `assignedCompanionIds`: Dedicated Split-Front Sub-Squad (deploys assigned companions even if previously in reserve)
   * - Default: Player's active `inParty` roster up to `MAX_ACTIVE_PARTY`.
   * Automatically brings under-leveled sub-squad companions up to `recLevel - 2` (with level evolutions & moves)
   * so nobody ever falls behind when rotating across parallel war fronts!
   */
  private prepareBattlePartyForEncounter(enc: WorldEncounterDef): {
    rawParty: RosterPokemon[];
    caughtUpNames: string[];
  } {
    const det = enc.detachment;
    const available = this.campaign.roster.filter((r) => !r.temporarilyMissing);
    let selected: RosterPokemon[] = [];

    if (det?.deployAllRoster) {
      selected = [...available];
    } else if (det?.assignedCompanionIds && det.assignedCompanionIds.length > 0) {
      const assignedSet = new Set(det.assignedCompanionIds);
      for (const cid of det.assignedCompanionIds) {
        const found = available.find((r) => r.companionId === cid);
        if (found && !selected.includes(found)) {
          selected.push(found);
        }
      }
      // Fallback padding if testing with a custom/partial roster that lacks some story companions
      const minTarget = Math.min(MAX_ACTIVE_PARTY, Math.max(5, det.assignedCompanionIds.length));
      if (selected.length < minTarget) {
        for (const r of available) {
          if (selected.length >= minTarget) break;
          if (!selected.includes(r) && !assignedSet.has(r.companionId ?? '') && r.inParty) {
            selected.push(r);
          }
        }
        for (const r of available) {
          if (selected.length >= minTarget) break;
          if (!selected.includes(r)) {
            selected.push(r);
          }
        }
      }
    } else {
      selected = available.filter((r) => r.inParty).slice(0, MAX_ACTIVE_PARTY);
      if (selected.length === 0 && available.length > 0) {
        selected = [available[0]];
      }
    }

    // Automatic War-Front Experience Sync so rotating sub-squads are always battle-ready!
    const floorLv = Math.max(1, enc.recLevel - 2);
    const caughtUpNames: string[] = [];
    let dirty = false;

    for (const rp of selected) {
      let memberDirty = false;
      if (det && rp.level < floorLv) {
        rp.level = floorLv;
        memberDirty = true;
        const display = (rp.nickname ?? SPECIES[rp.speciesId]?.name ?? rp.speciesId).split('·')[0];
        caughtUpNames.push(display);
      }
      let guard = 0;
      while (guard++ < 3) {
        const sp = SPECIES[rp.speciesId];
        const lvEvo = sp?.evolutions?.find((e) => e.level !== undefined && rp.level >= e.level);
        if (!lvEvo) break;
        evolveRosterMember(this.campaign, rp, lvEvo.toSpeciesId);
        memberDirty = true;
      }
      if (memberDirty) {
        dirty = true;
        const activeMoves = getRosterActiveMoveIds(rp);
        for (const mId of getUnlockedMoveIds(rp.speciesId, rp.level)) {
          if (activeMoves.length >= 4) break;
          if (!activeMoves.includes(mId)) activeMoves.push(mId);
        }
        rp.equippedMoves = activeMoves.slice(0, 4);
        rp.movePPs = {};
        for (const mId of rp.equippedMoves) {
          rp.movePPs[mId] = getMove(mId).maxPP;
        }
      }
    }

    if (dirty) {
      saveStore.save(this.campaign);
    }

    return { rawParty: selected, caughtUpNames };
  }

  /** Canonical Battle-Entry Abilities: e.g. 【威吓 Intimidate】 lowers nearby enemies' Attack (Arrow on sprite, text in bottom box!) */
  private triggerBattleOpeningAbilities() {
    const logs: string[] = [];
    for (const u of this.units) {
      if (u.hp <= 0 || u.isTrainer || u.abilityId !== 'intimidate') continue;
      if (u.team === 'enemy' && u.aiRole !== 'vanguard') continue;

      const targets = this.units.filter((t) => {
        if (t.hp <= 0 || t.isTrainer) return false;
        const opposing = (u.team === 'enemy') !== (t.team === 'enemy');
        if (!opposing) return false;
        return Math.abs(t.x - u.x) + Math.abs(t.y - u.y) <= 4;
      });

      if (targets.length > 0) {
        const hitNames: string[] = [];
        for (const t of targets) {
          if (t.abilityId !== 'clear_body' && t.atkStage > -MAX_STAT_STAGE) {
            t.atkStage = Math.max(-MAX_STAT_STAGE, t.atkStage - 1);
            this.addIconCallout(t.x, t.y, 'atk_down');
            hitNames.push(t.name);
          }
        }
        if (hitNames.length > 0) {
          logs.push(`${u.name}发动【威吓】令${hitNames.slice(0, 2).join('、')}物攻下降`);
        }
      }
    }
    if (logs.length > 0) {
      this.showBattleNotice('开战特性发动！', `${logs.join('；')}！`, 3.0);
    }
  }

  public getActiveEnemyTactic(): EnemyTacticMode {
    return (
      this.activeCounterPlan?.overrideTactic ??
      this.activeEncounter?.enemyTactic ??
      'phalanx'
    );
  }

  public getActiveTutorialCoachTip(): { title: string; body: string } | null {
    const enc = this.activeEncounter;
    if (!enc?.isTutorial || this.worldPhase !== 'tactical_battle') return null;
    if (
      this.mode === 'dialogue' ||
      this.mode === 'action_anim' ||
      this.mode === 'ai_turn' ||
      this.mode === 'victory_summary' ||
      this.mode === 'defeat' ||
      this.mode === 'evolve_anim' ||
      this.mode === 'move_learn'
    ) {
      return null;
    }
    const isLesson2 = enc.id !== 'enc1_r201_barry';
    switch (this.mode) {
      case 'explore':
        return {
          title: isLesson2 ? '◆ 教学指引 · 观察敌情' : '◆ 教学指引 · 第1步：选定行动同伴',
          body: '按方向键移动光标，或直接按 [Z] 聚焦当前轮到行动的己方单位（点敌军可查看其威胁范围）。',
        };
      case 'move_select':
        return isLesson2
          ? {
              title: '◆ 教学指引 · 峭壁阻挡与石阶山口',
              body: '陡峭山崖陆军爬不上去，必须走【石阶】上下；唯有飞行/飘浮宝可梦可直接飞越峭壁！法师宜留后排2格。',
            }
          : {
              title: '◆ 教学指引 · 第2步：移动与兵种站位',
              body: '蓝格为可走范围：坦克宜卡住2格木桥头挡路，深草丛可减伤；刺客/飞行系可跨河侧击，主将留后排支援！',
            };
      case 'action_menu':
        return {
          title: '◆ 教学指引 · 第3步：下达战术指令',
          body: '【战斗】施放招式，【背包】给受伤友军喂伤药；若走错位置，按 [X] 或选【撤回】即可重走！',
        };
      case 'skill_select':
        return isLesson2
          ? {
              title: '◆ 教学指引 · 属性克制与物/特分工',
              body: '超能克毒、水/草克岩石、电/岩克飞行！对高物防岩石怪用【特攻】更痛，灰色无目标表示射程内无敌军。',
            }
          : {
              title: '◆ 教学指引 · 查看招式威力与射程',
              body: '留意每招的【威力·物/特】与下方【射程】：射程 2-3 可隔空白嫖近战敌军，不会吃到反击！',
            };
      case 'skill_target':
      case 'item_target':
        return {
          title: '◆ 教学指引 · 第4步：快速锁敌与伤害预测',
          body: '按 ▲▼◀▶ 可在射程内有效目标间一键切换！先看右上角【预计掉血与克制倍率】，确认无误按 [Z] 出手！',
        };
      default:
        return null;
    }
  }

  public getBattleTacticalPostureSummary(): {
    ourTag: string;
    splitDetail: string;
    enemyMode: EnemyTacticMode;
    enemyTag: string;
    enemyColor: string;
    enemyDesc: string;
    counterTag: string;
  } {
    const enc = this.activeEncounter;
    const enemyMode: EnemyTacticMode = this.getActiveEnemyTactic();
    const meta = ENEMY_TACTIC_META[enemyMode];
    const wingCount =
      (enc?.splitGroups?.length ?? 0) > 0
        ? enc!.splitGroups!.length
        : enc?.detachment?.wingSpawns?.length ?? 0;
    const kindMap: Record<TacticalSplitKind, string> = {
      terrain_divide: '地形分兵',
      story_split: '剧情分兵',
      pincer_breach: '分路夹击',
    };
    const ourTag = enc?.isTutorial
      ? '实战教学'
      : wingCount > 0
      ? `${enc?.splitKind ? kindMap[enc.splitKind] : '分兵'}(${wingCount + 1}路)`
      : '主力合阵';
    const wingNames = (
      enc?.splitGroups?.map((g) => g.label) ??
      enc?.detachment?.wingSpawns?.map((w) => w.label) ??
      []
    ).join(' / ');
    const splitDetail = enc?.splitBrief
      ? enc.splitBrief
      : wingNames
      ? `分兵阵位：主阵 + ${wingNames}`
      : '';
    const counterTag = this.activeCounterPlan?.counterTag ?? '';
    return {
      ourTag,
      splitDetail,
      enemyMode,
      enemyTag: counterTag ? `${meta.tag}·${counterTag}` : meta.tag,
      enemyColor: meta.color,
      enemyDesc: [
        `${meta.title}——${meta.desc}`,
        this.activeCounterPlan?.counterNotice ?? '',
        this.activeVariationSummary ? `本局随机地形/配兵：${this.activeVariationSummary}` : '',
      ]
        .filter(Boolean)
        .join(' ｜ '),
      counterTag,
    };
  }

  private syncAllPlayerUnitsToRoster() {
    for (const u of this.units) {
      if (u.team === 'player' && u.rosterUid) {
        syncUnitProgressToRoster(this.campaign, u);
      }
    }
  }

  private clearAllBattlefieldMines() {
    for (let y = 0; y < this.mapH; y++) {
      for (let x = 0; x < this.mapW; x++) {
        if (this.tiles[y]?.[x]?.landmine) {
          this.tiles[y][x].landmine = undefined;
        }
      }
    }
  }

  public finishBattleAndResumeExploration(wasVictory: boolean) {
    this.clearAllBattlefieldMines();
    this.syncAllPlayerUnitsToRoster();
    this.campaign.habitProfile = ensureHabitProfile(this.campaign.habitProfile);
    recordBattleCompletedHabit(this.campaign.habitProfile);
    saveStore.save(this.campaign);

    if (wasVictory) {
      let rx = this.heroUnit.x;
      let ry = this.heroUnit.y;
      if (!isHumanWalkable(this.tiles[ry]?.[rx])) {
        rx = this.preBattleHeroPos.x;
        ry = this.preBattleHeroPos.y;
      }
      this.campaign.worldX = rx;
      this.campaign.worldY = ry;
      this.campaign.worldFacing = this.heroUnit.facing;
      restPartyAtCamp(this.campaign);
      this.enterFreeRoam(false, false);
      this.screenFade = { phase: 'fade_in', timer: 0.28, maxTimer: 0.28 };
      if (!this.getPrimaryPendingEncounter()) {
        this.callbacks.onToast('本境战事已平定！各处封锁路障已解除，可自由探索全境或前往下一战区！');
      }
    } else {
      // Defeat retains 100% of earned levels, EXP, learned moves & evolutions, returning to map's safe spawn / Nurse!
      const healNpc = this.currentMap.npcs.find((n) => n.role === 'heal');
      let safeX = this.currentMap.defaultSpawn.x;
      let safeY = this.currentMap.defaultSpawn.y;
      if (healNpc && isHumanWalkable(this.tiles[healNpc.y + 1]?.[healNpc.x])) {
        safeX = healNpc.x;
        safeY = healNpc.y + 1;
      }
      this.campaign.worldX = safeX;
      this.campaign.worldY = safeY;
      this.campaign.worldFacing = 2;
      restPartyAtCamp(this.campaign);
      this.enterFreeRoam(true, false);
      this.screenFade = { phase: 'fade_in', timer: 0.28, maxTimer: 0.28 };
      this.callbacks.onToast('已在营地/宝可梦中心完全恢复！本战获得的经验、等级与新招式已 100% 保留！');
    }
  }

  public retreatFromBattleToRoam() {
    this.clearAllBattlefieldMines();
    this.syncAllPlayerUnitsToRoster();
    this.audio.sfx('cancel');
    this.rebuildWarZonePerimeter();
    const safe = this.findNearestOpenStagingTile(this.preBattleHeroPos.x, this.preBattleHeroPos.y);
    this.campaign.worldX = safe.x;
    this.campaign.worldY = safe.y;
    restPartyAtCamp(this.campaign);
    this.enterFreeRoam(false, false);
    this.screenFade = { phase: 'fade_in', timer: 0.26, maxTimer: 0.26 };
    this.callbacks.onToast('已率队撤回本境营地整备（已获经验、等级与新学招式均已保留！）');
  }

  private focusCameraOnCoord(gx: number, gy: number, immediate = false) {
    this.cam.panOffsetX = 0;
    this.cam.panOffsetY = 0;
    const h = this.tiles[Math.round(gy)]?.[Math.round(gx)]?.height ?? 1;
    if (immediate) {
      this.cam.focusX = gx;
      this.cam.focusY = gy;
      this.cam.focusH = h;
      this.cam.targetFocusX = gx;
      this.cam.targetFocusY = gy;
    } else {
      this.cam.targetFocusX = gx;
      this.cam.targetFocusY = gy;
      if (this.cam.focusH === undefined) this.cam.focusH = h;
    }
  }

  public triggerUnitGesture(
    unit: BattleUnit,
    gesture: CutsceneGesture,
    dirX = 0,
    dirY = 0
  ) {
    this.cutsceneGestures = this.cutsceneGestures.filter((g) => g.unit.uid !== unit.uid);
    unit.jumpArc = 0;
    unit.lungeX = 0;
    unit.lungeY = 0;

    const duration =
      gesture === 'double_hop' || gesture === 'challenge_strike'
        ? 0.5
        : gesture === 'cheer_hop'
        ? 0.54
        : gesture === 'recoil_back' || gesture === 'shiver'
        ? 0.46
        : 0.36;

    if (gesture === 'challenge_strike') {
      unit.animState = unit.isTrainer ? 'throw' : 'attack';
      unit.animTimer = duration;
    } else if (gesture === 'recoil_back') {
      unit.animState = 'hurt';
      unit.animTimer = duration;
    }

    this.cutsceneGestures.push({
      unit,
      gesture,
      elapsed: 0,
      duration,
      dirX: Math.sign(dirX),
      dirY: Math.sign(dirY),
    });
  }

  private resolveDialogueSpeakerUnit(beat: StoryDialogueLine): BattleUnit | undefined {
    if (beat.narration) return undefined;

    // 1. Named Pokémon companion (matches live unit on battlefield / camp first!)
    const compInfo = resolveLiveCompanionIdentity(beat.speakerName, this.units, this.campaign);
    if (compInfo) {
      if (compInfo.liveUnit) return compInfo.liveUnit;
      const hiddenComp = this.units.find(
        (u) =>
          (u.hp > 0 || u.retreatPending) &&
          !u.isTrainer &&
          (u.companionId === compInfo.profile.companionId ||
            u.name === compInfo.profile.callSign ||
            u.name.startsWith(`${compInfo.profile.callSign}·`))
      );
      if (hiddenComp) return hiddenComp;
    }

    // 2. Hero leader
    if (beat.charId === 'hero') {
      return this.units.find((u) => u.isHeroLeader) ?? this.heroUnit;
    }

    // 3. Explicit focusActor when it matches the speaker's side or trainerId / speakerName
    if (beat.focusActor && beat.focusActor !== 'hero_trainer') {
      const explicit = this.units.find(
        (u) => (u.hp > 0 || u.retreatPending) && (u.uid === beat.focusActor || u.npcId === beat.focusActor)
      );
      if (explicit) {
        const sameSide =
          (beat.side === 'right' && explicit.team === 'enemy') ||
          (beat.side === 'left' && explicit.team !== 'enemy') ||
          explicit.trainerId === beat.charId ||
          (beat.speakerName && explicit.name.includes(beat.speakerName));
        if (sameSide) return explicit;
      }
    }

    // 4. Trainer character or Free-Roam NPC on screen matching charId / speakerName
    if (beat.speakerName) {
      const byName = this.units.find(
        (u) =>
          (u.hp > 0 || u.retreatPending) &&
          (u.name === beat.speakerName ||
            u.overheadQuestTag?.includes(beat.speakerName!))
      );
      if (byName) return byName;
    }

    const byTrainer = this.units.find(
      (u) => (u.hp > 0 || u.retreatPending) && u.isTrainer && u.trainerId === beat.charId
    );
    if (byTrainer) return byTrainer;

    if (this.worldPhase === 'free_roam') {
      const npcDef = this.currentMap.npcs.find((n) => n.charId === beat.charId && !n.speciesId);
      if (npcDef) {
        const npcUnit = this.units.find((u) => u.npcId === npcDef.id);
        if (npcUnit) return npcUnit;
      }
    }

    return undefined;
  }

  private applyBeatChoreography(beat: StoryDialogueLine) {
    const findActor = (key: string) =>
      this.units.find(
        (u) =>
          u.uid === key ||
          u.npcId === key ||
          u.companionId === key ||
          u.trainerId === key ||
          ((key === 'hero' || key === 'hero_trainer') && u.isHeroLeader)
      );

    if (beat.narration) {
      this.activeSpeakerUid = null;
    }

    const speakerUnit = this.resolveDialogueSpeakerUnit(beat);
    if (speakerUnit) {
      // Never let a speaking Pokémon remain invisible on the battlefield!
      if (speakerUnit.hiddenInCutscene) {
        speakerUnit.hiddenInCutscene = false;
        speakerUnit.flashFrames = 10;
        this.addVFX(
          this.heroUnit.x,
          this.heroUnit.y,
          speakerUnit.x,
          speakerUnit.y,
          '#fff2a6',
          'summon_beam',
          0.5
        );
      }
      this.activeSpeakerUid = speakerUnit.uid;
    } else if (!beat.narration) {
      this.activeSpeakerUid = null;
    }

    const explicitFocus = beat.focusActor ? findActor(beat.focusActor) : undefined;
    const primaryFocus =
      explicitFocus && beat.focusActor !== 'hero_trainer'
        ? explicitFocus
        : speakerUnit ?? explicitFocus;

    if (primaryFocus) {
      this.cursorX = primaryFocus.x;
      this.cursorY = primaryFocus.y;
      if (
        speakerUnit &&
        speakerUnit.uid !== primaryFocus.uid &&
        Math.abs(speakerUnit.x - primaryFocus.x) + Math.abs(speakerUnit.y - primaryFocus.y) <= 10
      ) {
        this.focusCameraOnCoord(
          (speakerUnit.x + primaryFocus.x) * 0.5,
          (speakerUnit.y + primaryFocus.y) * 0.5,
          false
        );
      } else {
        this.focusCameraOnCoord(primaryFocus.x, primaryFocus.y, false);
      }
    }

    if (beat.moveActor) {
      const actor = findActor(beat.moveActor.actor);
      if (actor) {
        actor.hiddenInCutscene = false;
        const oldX = actor.renderX ?? actor.x;
        const oldY = actor.renderY ?? actor.y;
        actor.facing =
          beat.moveActor.facing ??
          facingFromDelta(beat.moveActor.x - actor.x, beat.moveActor.y - actor.y, actor.facing);
        actor.x = beat.moveActor.x;
        actor.y = beat.moveActor.y;
        const dist = Math.max(1, Math.hypot(actor.x - oldX, actor.y - oldY));
        actor.renderX = oldX;
        actor.renderY = oldY;
        actor.animState = 'walk';
        actor.walkCycle = 0;
        this.cutsceneWalks = this.cutsceneWalks.filter((w) => w.unit.uid !== actor.uid);
        this.cutsceneWalks.push({
          unit: actor,
          fromX: oldX,
          fromY: oldY,
          toX: actor.x,
          toY: actor.y,
          prog: 0,
          speed: 3.4 / dist,
        });
        this.audio.sfx('step');
      }
    }

    // Expressive On-Screen Dialogue Acting: Mutual Facing + Gesture Hop/Strike/Recoil + Pixel Emote!
    if (speakerUnit && !beat.narration) {
      const isWalkingNow = this.cutsceneWalks.some((w) => w.unit.uid === speakerUnit.uid);
      let listener: BattleUnit | undefined;
      if (explicitFocus && explicitFocus.uid !== speakerUnit.uid) {
        listener = explicitFocus;
      } else if (this.worldPhase === 'free_roam') {
        listener = speakerUnit.uid === this.heroUnit.uid ? undefined : this.heroUnit;
      } else if (speakerUnit.team === 'enemy') {
        listener = this.heroUnit;
      } else {
        const actionProbe = inferDialogueStageAction(beat);
        if (actionProbe.gesture === 'challenge_strike' || actionProbe.gesture === 'recoil_back') {
          listener = this.units
            .filter((u) => u.team === 'enemy' && u.hp > 0 && !u.hiddenInCutscene)
            .sort(
              (a, b) =>
                Math.abs(a.x - speakerUnit.x) +
                Math.abs(a.y - speakerUnit.y) -
                (Math.abs(b.x - speakerUnit.x) + Math.abs(b.y - speakerUnit.y))
            )[0];
        } else if (speakerUnit.uid !== this.heroUnit.uid) {
          listener = this.heroUnit;
        }
      }

      let dirX = 0;
      let dirY = 0;
      if (listener && (listener.x !== speakerUnit.x || listener.y !== speakerUnit.y)) {
        dirX = Math.sign(listener.x - speakerUnit.x);
        dirY = Math.sign(listener.y - speakerUnit.y);
        if (!isWalkingNow) {
          speakerUnit.facing = facingFromDelta(
            listener.x - speakerUnit.x,
            listener.y - speakerUnit.y,
            speakerUnit.facing
          );
        }
        // Nearby comrade / Hero turns attentively toward the speaker!
        if (
          listener.team === speakerUnit.team &&
          Math.abs(listener.x - speakerUnit.x) + Math.abs(listener.y - speakerUnit.y) <= 5 &&
          !this.cutsceneWalks.some((w) => w.unit.uid === listener!.uid)
        ) {
          listener.facing = facingFromDelta(
            speakerUnit.x - listener.x,
            speakerUnit.y - listener.y,
            listener.facing
          );
        }
      } else {
        const fwd: Record<Facing, [number, number]> = {
          0: [0, -1],
          1: [1, 0],
          2: [0, 1],
          3: [-1, 0],
        };
        [dirX, dirY] = fwd[speakerUnit.facing];
      }

      const stageAct = inferDialogueStageAction(beat);
      if (!isWalkingNow && !beat.summonActors) {
        this.triggerUnitGesture(speakerUnit, stageAct.gesture, dirX, dirY);
      }
      if (stageAct.emote && !beat.emote) {
        speakerUnit.emote = stageAct.emote;
        speakerUnit.emoteTimer = 1.85;
      }
    }

    if (beat.emote) {
      const actor = findActor(beat.emote.actor) ?? speakerUnit;
      if (actor) {
        actor.emote = beat.emote.mark;
        actor.emoteTimer = 2.0;
        this.audio.sfx('cursor');
      }
    }

    if (beat.summonActors) {
      const thrower = findActor(beat.summonActors.thrower);
      if (thrower) {
        thrower.animState = 'throw';
        thrower.animTimer = 0.65;
      }
      this.audio.sfx('throwBall');

      const toReveal: BattleUnit[] = [];
      for (const tKey of beat.summonActors.targets) {
        if (tKey === 'ALL_PLAYER_MONS') {
          toReveal.push(...this.units.filter((u) => u.team === 'player' && !u.isTrainer));
        } else {
          const found = findActor(tKey);
          if (found) toReveal.push(found);
        }
      }

      for (const mon of toReveal) {
        mon.hiddenInCutscene = false;
        mon.flashFrames = 10;
        this.addVFX(
          thrower?.x ?? mon.x,
          thrower?.y ?? mon.y,
          mon.x,
          mon.y,
          '#fff2a6',
          'summon_beam'
        );
      }
    }
  }

  public playDialogue(lines: StoryDialogueLine[], onDone: () => void) {
    this.activeDialogue = lines.map((l) => ({ ...l }));
    this.dialogueCursor = 0;
    this.dialogueChoiceIdx = 0;
    this.dialoguePages = this.activeDialogue[0]
      ? paginateGbaDialogue(this.activeDialogue[0].text, Boolean(this.activeDialogue[0].narration))
      : [];
    this.dialoguePageIdx = 0;
    this.postDialogueCallback = onDone;
    this.mode = 'dialogue';
    if (this.activeDialogue[0]) this.applyBeatChoreography(this.activeDialogue[0]);
    this.callbacks.onUIUpdate();
  }

  public isWaitingForDialogueChoice(): boolean {
    if (this.mode !== 'dialogue' || this.activeDialogue.length === 0) return false;
    const cur = this.activeDialogue[this.dialogueCursor];
    if (!cur?.choices || cur.choices.length === 0) return false;
    return this.dialoguePageIdx + 1 >= this.dialoguePages.length;
  }

  public chooseDialogueOption(optIdx: number) {
    const cur = this.activeDialogue[this.dialogueCursor];
    if (!cur?.choices || cur.choices.length === 0) return;
    const picked = cur.choices[Math.max(0, Math.min(cur.choices.length - 1, optIdx))];
    this.audio.sfx('confirm');

    if (picked.flagId && !this.campaign.solvedMechanisms.includes(picked.flagId)) {
      this.campaign.solvedMechanisms.push(picked.flagId);
      saveStore.save(this.campaign);
    }

    if (picked.battleEffect && this.worldPhase === 'tactical_battle') {
      const friendlies = this.units.filter((u) => u.team !== 'enemy' && u.hp > 0);
      if (picked.battleEffect === 'morale_def') {
        for (const f of friendlies) {
          f.defStage = Math.min(MAX_STAT_STAGE, f.defStage + 1);
          this.addIconCallout(f.x, f.y, 'def_up');
        }
      } else if (picked.battleEffect === 'resolve_atk') {
        for (const f of friendlies) {
          f.atkStage = Math.min(MAX_STAT_STAGE, f.atkStage + 1);
          this.addIconCallout(f.x, f.y, 'atk_up');
        }
      } else if (picked.battleEffect === 'guerrilla_mine') {
        for (const f of friendlies) {
          this.shiftUnitSpeedStage(f, 1);
        }
        if (this.tiles[17]?.[16] && !this.tiles[17][16].blocked && !this.unitAt(16, 17)) {
          this.tiles[17][16].landmine = { team: 'player', kind: 'blast' };
        }
      }
    }

    cur.choices = undefined;
    if (picked.followUp.length > 0) {
      this.activeDialogue.splice(
        this.dialogueCursor + 1,
        0,
        ...picked.followUp.map((l) => ({ ...l }))
      );
    }
    this.dialogueChoiceIdx = 0;
    this.advanceDialogue(false);
  }

  public getCurrentDialoguePageText(): string {
    if (this.dialoguePages.length > 0) {
      return this.dialoguePages[this.dialoguePageIdx] ?? this.dialoguePages[0];
    }
    return this.activeDialogue[this.dialogueCursor]?.text ?? '';
  }

  public advanceDialogue(skipAll = false) {
    if (skipAll) {
      this.audio.sfx('confirm');
      for (let i = this.dialogueCursor + 1; i < this.activeDialogue.length; i++) {
        const b = this.activeDialogue[i];
        if (b.summonActors || b.moveActor) this.applyBeatChoreography(b);
      }
      const cb = this.postDialogueCallback;
      this.activeSpeakerUid = null;
      this.activeDialogue = [];
      this.dialoguePages = [];
      this.dialoguePageIdx = 0;
      this.postDialogueCallback = null;
      cb?.();
      return;
    }

    // Flip to next 2-line GBA large-font page within the current speech beat first!
    if (this.dialoguePageIdx + 1 < this.dialoguePages.length) {
      this.audio.sfx('cursor');
      this.dialoguePageIdx++;
      if (this.activeSpeakerUid) {
        const spk = this.units.find((u) => u.uid === this.activeSpeakerUid);
        if (spk && !this.cutsceneWalks.some((w) => w.unit.uid === spk.uid)) {
          this.triggerUnitGesture(spk, 'talk_hop');
        }
      }
      this.callbacks.onUIUpdate();
      return;
    }

    if (this.isWaitingForDialogueChoice()) {
      return;
    }

    this.audio.sfx('confirm');
    if (this.dialogueCursor + 1 >= this.activeDialogue.length) {
      const cb = this.postDialogueCallback;
      this.activeSpeakerUid = null;
      this.activeDialogue = [];
      this.dialoguePages = [];
      this.dialoguePageIdx = 0;
      this.dialogueChoiceIdx = 0;
      this.postDialogueCallback = null;
      cb?.();
    } else {
      this.dialogueCursor++;
      this.dialogueChoiceIdx = 0;
      const nextBeat = this.activeDialogue[this.dialogueCursor];
      this.dialoguePages = paginateGbaDialogue(nextBeat.text, Boolean(nextBeat.narration));
      this.dialoguePageIdx = 0;
      this.applyBeatChoreography(nextBeat);
      this.callbacks.onUIUpdate();
    }
  }

  private handleDialogueInput() {
    if (this.isWaitingForDialogueChoice()) {
      const choices = this.activeDialogue[this.dialogueCursor]?.choices ?? [];
      if (this.input.justPressedOrRepeated('UP')) {
        this.dialogueChoiceIdx = (this.dialogueChoiceIdx - 1 + choices.length) % choices.length;
        this.audio.sfx('cursor');
        this.callbacks.onUIUpdate();
      } else if (this.input.justPressedOrRepeated('DOWN')) {
        this.dialogueChoiceIdx = (this.dialogueChoiceIdx + 1) % choices.length;
        this.audio.sfx('cursor');
        this.callbacks.onUIUpdate();
      } else if (this.input.justPressed('A') || this.input.justPressed('START')) {
        this.chooseDialogueOption(this.dialogueChoiceIdx);
      }
      return;
    }
    if (this.input.justPressed('A') || this.input.justPressed('START')) {
      this.advanceDialogue(false);
    } else if (this.input.justPressed('B') || this.input.justPressed('R')) {
      this.advanceDialogue(true);
    }
  }

  public adjustZoom(delta: number) {
    this.cam.zoom = Math.max(0.75, Math.min(1.5, Number((this.cam.zoom + delta).toFixed(2))));
  }

  public resetCameraView() {
    this.cam.zoom = 1.0;
    this.cam.panOffsetX = 0;
    this.cam.panOffsetY = 0;
  }

  /** Cycles cursor across living visible enemy units so Top-Right Enemy Dock & threat range work 100% by keyboard (`[Q]`)! */
  public focusNextEnemyUnit(delta = 1) {
    const foes = this.units.filter((u) => u.team === 'enemy' && u.hp > 0 && !u.hiddenInCutscene);
    if (foes.length === 0) return;
    const curAtIdx = foes.findIndex((u) => u.x === this.cursorX && u.y === this.cursorY);
    this.enemyInspectCursorIdx =
      curAtIdx >= 0
        ? (curAtIdx + delta + foes.length) % foes.length
        : this.enemyInspectCursorIdx % foes.length;
    const foe = foes[this.enemyInspectCursorIdx];
    this.cursorX = foe.x;
    this.cursorY = foe.y;
    this.focusCameraOnCoord(foe.x, foe.y, false);
    this.enemyThreatTiles.clear();
    const em = computeMovableTiles(foe, this.tiles, this.units, this.arenaBounds);
    for (const k of em.keys()) this.enemyThreatTiles.add(k);
    this.audio.sfx('cursor');
    this.callbacks.onUIUpdate();
  }

  public unitAt(x: number, y: number): BattleUnit | undefined {
    return this.units.find((u) => u.hp > 0 && !u.hiddenInCutscene && u.x === x && u.y === y);
  }

  public getHoveredUnit(): BattleUnit | undefined {
    return this.unitAt(this.cursorX, this.cursorY) ?? this.activeUnit ?? undefined;
  }

  public getHoveredTerrainInfo(): { height: number; name: string } {
    const cell = this.tiles[this.cursorY]?.[this.cursorX];
    if (!cell) return { height: 0, name: '' };
    return { height: cell.height, name: TERRAIN_NAMES[cell.terrain] };
  }

  /** Projects a map tile (gx, gy) to `#map-stage` CSS pixel coordinates so menus & forecasts anchor right beside the player's eye focus! */
  public getTileScreenAnchor(gx: number, gy: number): {
    sx: number;
    sy: number;
    ts: number;
    viewW: number;
    viewH: number;
  } {
    const viewW = this.canvas.clientWidth || this.canvas.width || 960;
    const viewH = this.canvas.clientHeight || this.canvas.height || 720;
    const scaleX = viewW / Math.max(1, this.canvas.width);
    const scaleY = viewH / Math.max(1, this.canvas.height);
    const h = this.tiles[gy]?.[gx]?.height ?? 1;
    const pt = worldToScreenNDS(gx, gy, h, this.canvas.width, this.canvas.height, this.cam, this.tiles);
    const ts = Math.round(NDS_TILE_SIZE * this.cam.zoom * scaleX);
    return {
      sx: Math.round(pt.sx * scaleX),
      sy: Math.round(pt.sy * scaleY),
      ts,
      viewW,
      viewH,
    };
  }

  public getDuelForecast(): {
    attacker: BattleUnit;
    defender: BattleUnit;
    move: TacticalMove;
    preview: CombatPreview;
    friendlyFireNote?: string;
  } | null {
    if (this.mode === 'skill_target' && this.activeUnit && this.selectedMove) {
      const target = this.unitAt(this.cursorX, this.cursorY);
      if (
        target &&
        target.team === 'enemy' &&
        target.uid !== this.activeUnit.uid &&
        this.selectedMove.category !== 'Status'
      ) {
        const isSplash =
          this.selectedMove.aoe === 'ring'
            ? Math.abs(target.x - this.activeUnit.x) + Math.abs(target.y - this.activeUnit.y) > 1
            : false;

        let friendlyFireNote: string | undefined;
        if (this.selectedMove.aoe !== 'single' && this.selectedMove.aoe !== 'self') {
          const aimX = this.selectedMove.aoe === 'ring' ? this.activeUnit.x : this.cursorX;
          const aimY = this.selectedMove.aoe === 'ring' ? this.activeUnit.y : this.cursorY;
          const blast = computeAOETiles(
            this.activeUnit.x,
            this.activeUnit.y,
            aimX,
            aimY,
            this.selectedMove,
            this.tiles,
            this.arenaBounds
          );
          const hitAllies: string[] = [];
          const immuneAllies: string[] = [];
          for (const cell of blast) {
            const occ = this.unitAt(cell.x, cell.y);
            if (!occ || occ.uid === this.activeUnit.uid || occ.team === 'enemy') continue;
            const aSplash =
              this.selectedMove.aoe === 'ring'
                ? Math.abs(occ.x - this.activeUnit.x) + Math.abs(occ.y - this.activeUnit.y) > 1
                : occ.x !== aimX || occ.y !== aimY;
            const apv = previewDamage(
              this.activeUnit,
              occ,
              this.selectedMove,
              this.tiles,
              this.activeUnit.x,
              this.activeUnit.y,
              false,
              false,
              this.units,
              aSplash
            );
            const shortName = occ.name.split('·')[0];
            if (apv.typeTag === 'immune') {
              immuneAllies.push(shortName);
            } else if (apv.expectedDamage > 0) {
              hitAllies.push(`${shortName}-${apv.expectedDamage}`);
            }
          }
          if (hitAllies.length > 0) {
            friendlyFireNote = `⚠ 友军误伤：${hitAllies.join('、')}`;
          } else if (immuneAllies.length > 0) {
            friendlyFireNote = `★ 友军免伤/吸收：${immuneAllies.join('、')}`;
          }
        }

        return {
          attacker: this.activeUnit,
          defender: target,
          move: this.selectedMove,
          preview: previewDamage(
            this.activeUnit,
            target,
            this.selectedMove,
            this.tiles,
            this.activeUnit.x,
            this.activeUnit.y,
            false,
            false,
            this.units,
            isSplash
          ),
          friendlyFireNote,
        };
      }
    }
    return null;
  }

  public getAvailableCommands(): { key: 'skill' | 'medicine' | 'wait'; label: string; sub: string }[] {
    if (this.activeUnit?.isTrainer) {
      return [
        { key: 'skill', label: '战斗号令', sub: '急救喷雾 / 攻防号令' },
        { key: 'medicine', label: '背包伤药', sub: '0-3格投喂伤药与PP剂' },
        { key: 'wait', label: '原地待机', sub: '结束本单位回合' },
      ];
    }
    return [
      { key: 'skill', label: '战斗招式', sub: '施展宝可梦技能' },
      { key: 'medicine', label: '背包伤药', sub: '自身或邻格恢复' },
      { key: 'wait', label: '原地待机', sub: '结束本单位回合' },
    ];
  }

  // =========================================================================
  // TACTICS OGRE / HOMM5 / SHINING FORCE SPEED-DRIVEN `WT` INITIATIVE ENGINE
  // =========================================================================

  public showBattleNotice(headline: string, detailLine = '', holdSec = 2.6) {
    this.battleNotice = { headline, detailLine, timer: holdSec };
    this.callbacks.onUIUpdate();
  }

  public addCallout(gx: number, gy: number, text: string, color = '#f8f8f8') {
    const gh = this.tiles[gy]?.[gx]?.height ?? 1;
    this.callouts.push({ gx, gy, gh, risePx: 0, text, color, timer: 1.9 });
  }

  public addIconCallout(gx: number, gy: number, icon: CalloutIconKind) {
    const gh = this.tiles[gy]?.[gx]?.height ?? 1;
    this.callouts.push({ gx, gy, gh, risePx: 0, text: '', color: '#ffffff', timer: 1.85, icon });
  }

  private shiftUnitSpeedStage(target: BattleUnit, delta: number): boolean {
    const prevStage = target.spdStage ?? 0;
    const nextStage = Math.max(-MAX_STAT_STAGE, Math.min(MAX_STAT_STAGE, prevStage + delta));
    if (nextStage === prevStage) return false;
    const oldEff = getEffectiveSpeed(target);
    target.spdStage = nextStage;
    const newEff = getEffectiveSpeed(target);
    target.wt = Math.max(3, Math.round(target.wt * (oldEff / newEff)));
    this.addIconCallout(target.x, target.y, delta > 0 ? 'spd_up' : 'spd_down');
    return true;
  }

  private shiftUnitCombatStage(target: BattleUnit, stat: 'atk' | 'def', delta: number): boolean {
    const prevStage = stat === 'atk' ? target.atkStage : target.defStage;
    const nextStage = Math.max(-MAX_STAT_STAGE, Math.min(MAX_STAT_STAGE, prevStage + delta));
    if (nextStage === prevStage) return false;
    if (stat === 'atk') {
      target.atkStage = nextStage;
      this.addIconCallout(target.x, target.y, delta > 0 ? 'atk_up' : 'atk_down');
    } else {
      target.defStage = nextStage;
      this.addIconCallout(target.x, target.y, delta > 0 ? 'def_up' : 'def_down');
    }
    return true;
  }

  public initBattleInitiative() {
    this.turnNumber = 1;
    this.actionTickCount = 0;
    this.turnOriginUnit = null;
    this.activeUnit = null;
    this.enemyThreatTiles.clear();
    this.enemyPhaseFocusCounts.clear();

    this.units.forEach((u, idx) => {
      if (u.hp <= 0) return;
      u.moved = false;
      u.acted = false;
      const rearDelay = u.team === 'enemy' && (u.aiRole === 'boss' || u.isTrainer) ? 20 : 0;
      u.wt = Math.round(getBaseTurnWT(u) * 0.62) + rearDelay + (idx % 7);
    });

    this.advanceToNextInitiativeTurn(true);
  }

  /**
   * Projects the exact upcoming turn execution order (Slot 0 = Current Acting Unit + Next N Units)
   * for the bottom Tactics Ogre / HOMM5 Initiative Timeline Bar!
   */
  public getInitiativeQueue(count = 9): { unit: BattleUnit; isCurrent: boolean }[] {
    const current = this.turnOriginUnit && this.turnOriginUnit.hp > 0 ? this.turnOriginUnit : this.activeUnit;
    const pool = this.units.filter(
      (u) =>
        u.hp > 0 &&
        !u.hiddenInCutscene &&
        !(u.team === 'enemy' && u.isTrainer && !u.aiActivated)
    );
    if (pool.length === 0) return [];

    // Preview active unit's recovery WT based on currently hovered/selected move!
    let previewMove: TacticalMove | undefined = undefined;
    if (current && current.team === 'player') {
      if (this.mode === 'skill_target' && this.selectedMove) {
        previewMove = this.selectedMove;
      } else if (this.mode === 'skill_select') {
        const sl = current.moves[this.skillIdx];
        if (sl) previewMove = getMove(sl.moveId);
      }
    }

    const sim = pool.map((u, idx) => ({
      unit: u,
      wt:
        current && u.uid === current.uid
          ? getActionRecoveryWT(
              u,
              previewMove ? 'move' : this.mode === 'item_select' || this.mode === 'item_target' ? 'item' : 'move',
              previewMove
            )
          : Math.max(2, u.wt) + idx * 0.01,
    }));

    const out: { unit: BattleUnit; isCurrent: boolean }[] = [];
    if (current && pool.some((u) => u.uid === current.uid)) {
      out.push({ unit: current, isCurrent: true });
    }

    while (out.length < count && sim.length > 0) {
      sim.sort((a, b) => a.wt - b.wt || getEffectiveSpeed(b.unit) - getEffectiveSpeed(a.unit));
      const pick = sim[0];
      out.push({ unit: pick.unit, isCurrent: out.length === 0 });
      pick.wt += getBaseTurnWT(pick.unit);
    }

    return out;
  }

  private processUnitTurnStartEffects(u: BattleUnit): { skippedReason: string | null } {
    const notes: string[] = [];
    const cell = this.tiles[u.y]?.[u.x];
    let heal = 0;
    if (cell?.terrain === 'heal_spring') heal += Math.round(u.maxHp * 0.16);
    else if (cell?.terrain === 'gym_floor' || cell?.terrain === 'ruin') heal += Math.round(u.maxHp * 0.08);
    if (u.heldItem === 'leftovers') heal += Math.round(u.maxHp * 0.12);
    if (heal > 0 && u.hp < u.maxHp) {
      const gain = Math.min(u.maxHp - u.hp, heal);
      u.hp += gain;
      this.addCallout(u.x, u.y, `+${gain}`, '#48d068');
      notes.push(`回复了 ${gain} HP`);
    }

    if (u.abilityId === 'snow_warning' && !u.isTrainer) {
      for (const foe of this.units) {
        if (foe.hp <= 0 || (foe.team === 'enemy') === (u.team === 'enemy')) continue;
        if (foe.types.includes('Ice')) continue;
        if (Math.abs(foe.x - u.x) + Math.abs(foe.y - u.y) <= 2) {
          const hailDmg = Math.max(1, Math.round(foe.maxHp * 0.08));
          foe.hp = Math.max(1, foe.hp - hailDmg);
          this.addVFX(u.x, u.y, foe.x, foe.y, '#98d8d8', 'burst');
          this.addCallout(foe.x, foe.y, `-${hailDmg}`, '#88e8f8');
          notes.push(`【降雪】冰雹擦伤 ${foe.name} ${hailDmg} HP`);
        }
      }
    }

    if (u.status === 'burn' || u.status === 'poison') {
      const frac = u.status === 'poison' ? 0.12 : 0.1;
      const dot = Math.max(1, Math.round(u.maxHp * frac));
      u.hp = Math.max(1, u.hp - dot);
      this.addIconCallout(u.x, u.y, u.status);
      this.addCallout(u.x, u.y, `-${dot}`, '#f07890');
      notes.push(`受${u.status === 'burn' ? '灼伤' : '中毒'}影响损失 ${dot} 点 HP`);
      if (--u.statusTurns <= 0) {
        u.status = 'none';
        notes.push('异常状态消退了');
      }
    } else if (u.status === 'sleep') {
      if (u.abilityId === 'inner_focus' || --u.statusTurns <= 0) {
        u.status = 'none';
        this.addIconCallout(u.x, u.y, 'wake');
        notes.push(`${u.name} 苏醒过来了`);
      } else {
        this.addIconCallout(u.x, u.y, 'sleep');
        return { skippedReason: `${this.formatUnitSidePrefix(u)} 正在熟睡，本回合无法行动！` };
      }
    } else if (u.status === 'paralyze') {
      const fullPara = Math.random() < 0.2;
      if (--u.statusTurns <= 0) {
        const oldEff = getEffectiveSpeed(u);
        u.status = 'none';
        const newEff = getEffectiveSpeed(u);
        u.wt = Math.max(2, Math.round(u.wt * (oldEff / newEff)));
        notes.push(`${u.name} 解除了麻痹`);
      } else if (fullPara) {
        this.addIconCallout(u.x, u.y, 'paralyze');
        return { skippedReason: `${this.formatUnitSidePrefix(u)} 身体麻痹僵直，无法动弹！` };
      }
    }

    if (notes.length > 0) {
      this.showBattleNotice(`${this.formatUnitSidePrefix(u)} 的行动回合`, `${notes.join('；')}！`, 2.2);
    }
    return { skippedReason: null };
  }

  public advanceToNextInitiativeTurn(isOpening = false) {
    this.movableMap.clear();
    this.targetableTiles = [];
    this.selectedMove = null;
    this.enemyThreatTiles.clear();
    this.aiPendingDecision = null;
    this.aiQueue = [];

    if (this.checkVictoryOrDefeat()) return;

    for (let safety = 0; safety < 48; safety++) {
      const alive = this.units.filter((u) => u.hp > 0 && !u.hiddenInCutscene);
      if (alive.length === 0) return;

      this.actionTickCount++;
      // When every active combatant has completed its action for this round, start a fresh Round and restore everyone from gray/still back to ready!
      if (!isOpening && alive.every((u) => u.acted)) {
        this.turnNumber++;
        for (const u of alive) {
          u.acted = false;
        }
        this.enemyPhaseFocusCounts.clear();

        // Check Hold-the-Line Survival Victory (`坚守阵线 N 回合`) at the start of the new round!
        const obj = this.activeEncounter?.objective;
        if (obj?.kind === 'defend_turns' && obj.targetTurn && this.turnNumber > obj.targetTurn) {
          this.triggerEncounterVictory();
          return;
        }

        if (this.activeEncounter?.midEvents) {
          const ev = this.activeEncounter.midEvents.find(
            (m) => m.turn === this.turnNumber && !this.triggeredMidTurns.has(m.turn)
          );
          if (ev) {
            this.triggeredMidTurns.add(ev.turn);
            if (ev.spawns) {
              const curDiff = this.campaign.difficulty ?? 'standard';
              ev.spawns.forEach((sp, idx) => {
                const spawned = spawnStageBattleUnit(sp, 90 + idx, curDiff);
                // Ensure mid-battle reinforcement never overlaps an occupied tile!
                if (this.unitAt(spawned.x, spawned.y)) {
                  const offsets = [
                    [1, 0], [-1, 0], [0, 1], [0, -1],
                    [1, 1], [-1, 1], [1, -1], [-1, -1], [2, 0], [-2, 0],
                  ];
                  for (const [ox, oy] of offsets) {
                    const tx = spawned.x + ox;
                    const ty = spawned.y + oy;
                    if (
                      this.arenaBounds &&
                      tx >= this.arenaBounds.minX &&
                      tx <= this.arenaBounds.maxX &&
                      ty >= this.arenaBounds.minY &&
                      ty <= this.arenaBounds.maxY &&
                      !this.unitAt(tx, ty) &&
                      this.tiles[ty]?.[tx] &&
                      isTilePassable(spawned, this.tiles[ty][tx])
                    ) {
                      spawned.x = tx;
                      spawned.y = ty;
                      spawned.renderX = tx;
                      spawned.renderY = ty;
                      break;
                    }
                  }
                }
                spawned.hideOverheadBar = false;
                spawned.wt = Math.round(getBaseTurnWT(spawned) * 0.45);
                const backStep: Record<Facing, [number, number]> = {
                  0: [0, 1],
                  1: [-1, 0],
                  2: [0, -1],
                  3: [1, 0],
                };
                const [bx, by] = backStep[spawned.facing];
                spawned.renderX = spawned.x + bx;
                spawned.renderY = spawned.y + by;
                spawned.animState = 'walk';
                spawned.emote = '!';
                spawned.emoteTimer = 1.6;
                spawned.flashFrames = 10;
                this.cutsceneWalks.push({
                  unit: spawned,
                  fromX: spawned.x + bx,
                  fromY: spawned.y + by,
                  toX: spawned.x,
                  toY: spawned.y,
                  prog: 0,
                  speed: 2.8,
                });
                this.units.push(spawned);
              });
            }
            if (ev.removeActors) {
              for (const rk of ev.removeActors) {
                const rem = this.units.find((u) => u.uid === rk || u.companionId === rk);
                if (rem) {
                  this.addVFX(rem.x, rem.y, rem.x, rem.y, '#dce8f8', 'burst', 0.55);
                  rem.hp = 0;
                  rem.hiddenInCutscene = true;
                }
              }
            }
            if (ev.markMissingCompanionId) {
              const rp = this.campaign.roster.find((r) => r.companionId === ev.markMissingCompanionId);
              if (rp) {
                rp.temporarilyMissing = true;
                saveStore.save(this.campaign);
              }
            }
            const spawnDramaticRecruit = (rec: NonNullable<typeof ev.hatchCompanion>) => {
              const rp = recruitStoryPokemon(this.campaign, rec.speciesId, rec.level, {
                nickname: rec.nickname,
                companionId: rec.companionId,
                bondGroup: rec.bondGroup,
                bio: rec.bio,
                bonusMoves: rec.bonusMoves,
              });
              // Find open tile closest to requested (x,y) or beside Hero!
              let sx = rec.x;
              let sy = rec.y;
              if (this.unitAt(sx, sy) || !this.tiles[sy]?.[sx] || this.tiles[sy][sx].blocked) {
                const dirs = [
                  [0, -1],
                  [1, 0],
                  [-1, 0],
                  [0, 1],
                  [1, -1],
                  [-1, -1],
                ];
                for (const [dx, dy] of dirs) {
                  const tx = this.heroUnit.x + dx;
                  const ty = this.heroUnit.y + dy;
                  if (!this.unitAt(tx, ty) && this.tiles[ty]?.[tx] && !this.tiles[ty][tx].blocked) {
                    sx = tx;
                    sy = ty;
                    break;
                  }
                }
              }
              const joined = rosterToBattleUnit(rp, sx, sy, rec.facing ?? this.heroUnit.facing);
              joined.hideOverheadBar = false;
              joined.wt = 0;
              joined.flashFrames = 14;
              this.units.push(joined);
              this.audio.sfx('evolve');
              this.addVFX(this.heroUnit.x, this.heroUnit.y, sx, sy, '#ffe878', 'summon_beam', 0.9);
            };
            if (ev.hatchCompanion) spawnDramaticRecruit(ev.hatchCompanion);
            if (ev.rejoinCompanion) spawnDramaticRecruit(ev.rejoinCompanion);
            if (ev.storyShock) {
              const sk = ev.storyShock;
              const shocked = this.units.filter((u) => {
                if (u.team !== 'enemy' || u.hp <= 0 || u.hiddenInCutscene) return false;
                if (sk.allBosses && u.isBoss) return true;
                return Boolean(sk.targetActorKeys?.includes(u.uid));
              });
              for (const su of shocked) {
                if (sk.hpDropPercent && sk.hpDropPercent > 0) {
                  const drop = Math.max(4, Math.round((su.maxHp * sk.hpDropPercent) / 100));
                  su.hp = Math.max(1, su.hp - drop);
                }
                if (sk.defStageDrop && sk.defStageDrop > 0) {
                  su.defStage = Math.max(-MAX_STAT_STAGE, su.defStage - sk.defStageDrop);
                  this.addIconCallout(su.x, su.y, 'def_down');
                }
                su.flashFrames = 20;
                this.triggerUnitGesture(
                  su,
                  'recoil_back',
                  Math.sign(this.heroUnit.x - su.x),
                  Math.sign(this.heroUnit.y - su.y)
                );
                this.addVFX(this.heroUnit.x, this.heroUnit.y, su.x, su.y, '#ffe058', 'bolt', 0.85);
                this.addCallout(su.x, su.y, '剧情破甲!', '#ffe048');
              }
              if (shocked.length > 0) {
                this.focusCameraOnCoord(shocked[0].x, shocked[0].y, false);
                this.audio.sfx('superHit');
                this.shakeTimer = 0.3;
                this.showBattleNotice(sk.banner, sk.detail, 3.4);
              }
            }

            this.playDialogue(ev.dialogue, () => this.advanceToNextInitiativeTurn(false));
            return;
          }
        }
      }

      alive.sort(
        (a, b) =>
          a.wt - b.wt ||
          getEffectiveSpeed(b) - getEffectiveSpeed(a) ||
          (a.team === 'player' ? -1 : 1)
      );
      const next = alive[0];
      const deltaWt = Math.max(0, next.wt);
      for (const u of alive) {
        u.wt = Math.max(0, u.wt - deltaWt);
      }

      // Fast-skip unactivated rear-echelon AI guards/bosses holding post BEFORE moving camera!
      if (next.team !== 'player') {
        const probeDec = decideUnitTurn(
          next,
          this.tiles,
          this.units,
          getMove,
          this.arenaBounds,
          this.turnNumber,
          undefined,
          this.getEnemyObjectivePushGoal(),
          this.getActiveEnemyTactic(),
          this.activeCounterPlan?.aiMod
        );
        if (probeDec.path.length <= 1 && probeDec.actionType === 'wait') {
          next.facing = probeDec.endFacing;
          next.acted = true;
          next.wt += getBaseTurnWT(next);
          continue;
        }
      }

      next.moved = false;
      next.acted = false;
      this.turnOriginUnit = next;
      this.activeUnit = next;

      const { skippedReason } = this.processUnitTurnStartEffects(next);
      if (skippedReason) {
        next.acted = true;
        next.wt += Math.round(getBaseTurnWT(next) * 0.85);
        this.cursorX = next.x;
        this.cursorY = next.y;
        this.focusCameraOnCoord(next.x, next.y, false);
        this.bannerText = skippedReason;
        this.bannerTimer = 0.72;
        this.showBattleNotice('状态限制！', skippedReason, 1.8);
        this.mode = 'phase_banner';
        this.callbacks.onUIUpdate();
        return;
      }

      if (next.team === 'player') {
        // Smoothly glide directly to this acting Pokémon/Trainer — NEVER snap back to Hero!
        this.currentPhase = 'player';
        this.cursorX = next.x;
        this.cursorY = next.y;
        this.prevX = next.x;
        this.prevY = next.y;
        this.prevFacing = next.facing;
        this.focusCameraOnCoord(next.x, next.y, isOpening);
        this.movableMap = computeMovableTiles(next, this.tiles, this.units, this.arenaBounds);
        this.mode = 'move_select';
        this.callbacks.onUIUpdate();
        return;
      } else {
        this.currentPhase = next.team === 'enemy' ? 'enemy' : 'player';
        this.aiQueue = [next];
        this.aiPendingDecision = null;
        this.aiDelay = 0.16;
        this.mode = 'ai_turn';
        this.callbacks.onUIUpdate();
        return;
      }
    }
  }

  private addVFX(
    fromX: number,
    fromY: number,
    gx: number,
    gy: number,
    color: string,
    style: BattleVFX['style'],
    duration = 0.72
  ) {
    this.vfxs.push({ fromX, fromY, gx, gy, color, style, timer: duration, maxTimer: duration });
  }

  /** Re-focuses camera & movement range onto the unit currently acting on the Speed-Initiative Bar! */
  public focusNextReadyPlayer() {
    const actor =
      this.turnOriginUnit && this.turnOriginUnit.team === 'player' && this.turnOriginUnit.hp > 0
        ? this.turnOriginUnit
        : this.units.find((u) => u.team === 'player' && u.hp > 0 && !u.hiddenInCutscene);
    if (!actor) return;
    this.activeUnit = actor;
    this.cursorX = actor.x;
    this.cursorY = actor.y;
    this.prevX = actor.x;
    this.prevY = actor.y;
    this.prevFacing = actor.facing;
    this.enemyThreatTiles.clear();
    if (!actor.moved) {
      this.movableMap = computeMovableTiles(actor, this.tiles, this.units, this.arenaBounds);
      this.mode = 'move_select';
    } else {
      this.mode = 'action_menu';
    }
    this.focusCameraOnCoord(actor.x, actor.y, false);
    this.audio.sfx('cursor');
    this.callbacks.onUIUpdate();
  }

  /** Quick-Wait shortcut for the currently acting player unit (fast 65%–80% WT recovery!) */
  public endPlayerPhase() {
    if (this.currentPhase !== 'player') return;
    if (!this.activeUnit && this.turnOriginUnit?.team === 'player') {
      this.activeUnit = this.turnOriginUnit;
    }
    if (this.activeUnit && this.activeUnit.team === 'player') {
      this.audio.sfx('confirm');
      this.completeActiveUnitTurn('wait');
    }
  }

  public completeActiveUnitTurn(
    actionKind: 'wait' | 'move' | 'item' = this.pendingRecoveryKind,
    usedMove: TacticalMove | undefined = this.pendingRecoveryMove
  ) {
    const actor = this.activeUnit ?? this.turnOriginUnit;
    this.pendingRecoveryKind = 'wait';
    this.pendingRecoveryMove = undefined;
    if (actor) {
      actor.acted = true;
      actor.wt += getActionRecoveryWT(actor, actionKind, usedMove);
      this.cursorX = actor.x;
      this.cursorY = actor.y;

      // Check Tactical Escape Zone Evacuation (`保存实力·战略撤退`) when a friendly unit finishes its turn on green escape tiles!
      const esc = this.activeEncounter?.objective?.escapeZone;
      if (
        esc &&
        actor.team === 'player' &&
        !actor.isHeroLeader &&
        actor.x >= esc.minX &&
        actor.x <= esc.maxX &&
        actor.y >= esc.minY &&
        actor.y <= esc.maxY
      ) {
        this.escapedCount++;
        syncUnitProgressToRoster(this.campaign, actor);
        actor.hiddenInCutscene = true;
        this.audio.sfx('catchSuccess');
        this.addCallout(actor.x, actor.y, `${actor.name} 安全突围!`, '#88ffbc');
        this.showBattleNotice('同伴安全突围！', `${actor.name} 已突破封锁进入东岸安全区（已撤离 ${this.escapedCount} 名伙伴）！`, 2.0);
      }
    }
    this.activeUnit = null;
    this.turnOriginUnit = null;
    this.movableMap.clear();
    this.advanceToNextInitiativeTurn(false);
  }

  private beginPathWalk(unit: BattleUnit, path: { x: number; y: number }[], onDone: () => void) {
    if (path.length <= 1) {
      const dest = path[0] ?? { x: unit.x, y: unit.y };
      unit.x = dest.x;
      unit.y = dest.y;
      unit.renderX = dest.x;
      unit.renderY = dest.y;
      unit.jumpArc = 0;
      unit.animState = 'idle';
      onDone();
      return;
    }
    this.walkPath = path;
    this.walkStepProgress = 0;
    unit.animState = 'walk';
    this.activeUnit = unit;
    this.onWalkComplete = () => {
      unit.animState = 'idle';
      onDone();
    };
    this.mode = 'unit_walking';
    this.callbacks.onUIUpdate();
  }

  public undoMove() {
    if (!this.activeUnit) return;
    this.activeUnit.x = this.prevX;
    this.activeUnit.y = this.prevY;
    this.activeUnit.renderX = this.prevX;
    this.activeUnit.renderY = this.prevY;
    this.activeUnit.facing = this.prevFacing;
    this.activeUnit.moved = false;
    this.cursorX = this.prevX;
    this.cursorY = this.prevY;
    this.mode = 'move_select';
    this.audio.sfx('cancel');
    this.callbacks.onUIUpdate();
  }

  public chooseCommand(cmd: 'skill' | 'medicine' | 'wait' | 'undo') {
    if (!this.activeUnit) return;
    if (cmd === 'undo') {
      this.undoMove();
      return;
    }
    if (cmd === 'skill') {
      const firstReadyIdx = this.activeUnit.moves.findIndex(
        (s, idx) => s.pp > 0 && this.hasValidTargetForMoveSlot(idx)
      );
      this.skillIdx = firstReadyIdx >= 0 ? firstReadyIdx : 0;
      this.mode = 'skill_select';
      this.audio.sfx('confirm');
      this.callbacks.onUIUpdate();
    } else if (cmd === 'medicine') {
      this.usableItems = Object.keys(this.campaign.inventory).filter((id) => {
        const d = ITEMS[id];
        return Boolean(d?.battleUsable && (this.campaign.inventory[id] ?? 0) > 0);
      });
      if (this.usableItems.length === 0) {
        this.audio.sfx('cancel');
        this.showBattleNotice('背包提示', '当前没有可用的伤药或 PP 补剂！', 1.8);
        return;
      }
      this.itemIdx = 0;
      this.mode = 'item_select';
      this.audio.sfx('confirm');
      this.callbacks.onUIUpdate();
    } else {
      if (this.activeUnit.team === 'player') {
        this.campaign.habitProfile = ensureHabitProfile(this.campaign.habitProfile);
        recordPlayerWaitHabit(this.campaign.habitProfile);
      }
      // Auto-guard toward nearest living enemy when standing by so frontline tanks don't expose their back!
      const nearestFoe = this.units
        .filter((f) => f.team === 'enemy' && f.hp > 0 && !f.hiddenInCutscene)
        .sort(
          (a, b) =>
            Math.abs(a.x - this.activeUnit!.x) +
            Math.abs(a.y - this.activeUnit!.y) -
            (Math.abs(b.x - this.activeUnit!.x) + Math.abs(b.y - this.activeUnit!.y))
        )[0];
      if (nearestFoe) {
        this.activeUnit.facing = facingFromDelta(
          nearestFoe.x - this.activeUnit.x,
          nearestFoe.y - this.activeUnit.y,
          this.activeUnit.facing
        );
      }
      this.audio.sfx('confirm');
      this.completeActiveUnitTurn('wait');
    }
  }

  /**
   * Computes strict SRPG target filtering for any move:
   * - Beneficial moves (`healPercent / selfBuff / allyBuff`) -> ONLY Allies (`team !== 'enemy'`)
   * - Damaging / Debuff / InflictStatus moves -> ONLY Enemies (`team === 'enemy'`)
   * - Sapper Landmine (`placeMine`) -> ONLY empty walkable adjacent land tiles
   */
  public computeMoveTargetContext(
    unit: BattleUnit,
    move: TacticalMove
  ): {
    rangeTiles: { x: number; y: number }[];
    selectableTargets: { x: number; y: number }[];
    rule: 'self' | 'ally' | 'enemy' | 'mine';
    emptyReason: string;
  } {
    if (move.placeMine) {
      const raw = computeTargetableTiles(unit.x, unit.y, move, this.tiles, this.arenaBounds).filter(
        (t) => {
          const c = this.tiles[t.y]?.[t.x];
          return (
            c &&
            !c.blocked &&
            !c.deco &&
            !c.pushBoulder &&
            !c.landmine &&
            c.terrain !== 'water' &&
            !this.unitAt(t.x, t.y)
          );
        }
      );
      return {
        rangeTiles: raw,
        selectableTargets: raw,
        rule: 'mine',
        emptyReason: '身旁四格没有空闲的陆地格可供暗埋地雷！',
      };
    }

    if (move.aoe === 'self') {
      const selfTile = [{ x: unit.x, y: unit.y }];
      return { rangeTiles: selfTile, selectableTargets: selfTile, rule: 'self', emptyReason: '' };
    }

    const isBeneficial = Boolean(move.healPercent || move.selfBuff || move.allyBuff);
    if (isBeneficial) {
      const raw = computeTargetableTiles(unit.x, unit.y, move, this.tiles, this.arenaBounds);
      const allies = raw.filter((t) => {
        const occ = this.unitAt(t.x, t.y);
        if (!occ || occ.team === 'enemy') return false;
        if (move.allyBuff === 'atk_spd' && occ.isTrainer) return false;
        return true;
      });
      allies.sort((a, b) => {
        const ua = this.unitAt(a.x, a.y)!;
        const ub = this.unitAt(b.x, b.y)!;
        if (move.healPercent) {
          return ua.hp / ua.maxHp - ub.hp / ub.maxHp;
        }
        return ua.atkStage - ub.atkStage || ub.atk + ub.spAtk - (ua.atk + ua.spAtk);
      });
      return {
        rangeTiles: raw,
        selectableTargets: allies,
        rule: 'ally',
        emptyReason: '射程范围内没有可支援的己方同伴！',
      };
    }

    // Offensive & Harmful Status Moves -> Strictly Enemies ONLY!
    if (move.aoe === 'ring') {
      const ringTiles = computeAOETiles(
        unit.x,
        unit.y,
        unit.x,
        unit.y,
        move,
        this.tiles,
        this.arenaBounds
      );
      const foeTiles = ringTiles.filter((t) => {
        const occ = this.unitAt(t.x, t.y);
        return Boolean(occ && occ.team === 'enemy');
      });
      foeTiles.sort((a, b) => {
        const ua = this.unitAt(a.x, a.y)!;
        const ub = this.unitAt(b.x, b.y)!;
        return (
          Math.abs(a.x - unit.x) +
          Math.abs(a.y - unit.y) -
          (Math.abs(b.x - unit.x) + Math.abs(b.y - unit.y)) || ua.hp - ub.hp
        );
      });
      return {
        rangeTiles: ringTiles,
        selectableTargets: foeTiles,
        rule: 'enemy',
        emptyReason: '周围范围格内没有可攻击的敌军目标！',
      };
    }

    const raw = computeTargetableTiles(unit.x, unit.y, move, this.tiles, this.arenaBounds);
    const directFoes = raw.filter((t) => {
      const occ = this.unitAt(t.x, t.y);
      return Boolean(occ && occ.team === 'enemy');
    });
    directFoes.sort((a, b) => {
      const ua = this.unitAt(a.x, a.y)!;
      const ub = this.unitAt(b.x, b.y)!;
      return (
        Math.abs(a.x - unit.x) +
        Math.abs(a.y - unit.y) -
        (Math.abs(b.x - unit.x) + Math.abs(b.y - unit.y)) || ua.hp - ub.hp
      );
    });

    let selectable = directFoes;
    if (selectable.length === 0 && move.aoe !== 'single') {
      selectable = raw.filter((t) => {
        const occHere = this.unitAt(t.x, t.y);
        if (occHere && occHere.team !== 'enemy') return false;
        const blast = computeAOETiles(
          unit.x,
          unit.y,
          t.x,
          t.y,
          move,
          this.tiles,
          this.arenaBounds
        );
        return blast.some((b) => {
          const bo = this.unitAt(b.x, b.y);
          return Boolean(bo && bo.team === 'enemy');
        });
      });
    }

    return {
      rangeTiles: raw,
      selectableTargets: selectable,
      rule: 'enemy',
      emptyReason: `射程(${move.minRange}-${move.maxRange}格)内没有可攻击的敌军！`,
    };
  }

  public hasValidTargetForMoveSlot(slotIdx: number): boolean {
    if (!this.activeUnit) return false;
    const slot = this.activeUnit.moves[slotIdx];
    if (!slot || slot.pp <= 0) return false;
    const ctx = this.computeMoveTargetContext(this.activeUnit, getMove(slot.moveId));
    return ctx.selectableTargets.length > 0;
  }

  public selectSkillSlot(slotIdx: number) {
    if (!this.activeUnit) return;
    const slot = this.activeUnit.moves[slotIdx];
    if (!slot || slot.pp <= 0) {
      this.audio.sfx('cancel');
      this.addCallout(this.activeUnit.x, this.activeUnit.y, 'PP不足！请使用PP补剂', '#f07898');
      return;
    }
    const move = getMove(slot.moveId);
    const ctx = this.computeMoveTargetContext(this.activeUnit, move);
    if (ctx.selectableTargets.length === 0) {
      this.audio.sfx('cancel');
      this.showBattleNotice('射程内无有效目标', ctx.emptyReason, 1.9);
      return;
    }

    this.selectedMoveSlot = slotIdx;
    this.selectedMove = move;
    this.targetableTiles = ctx.rangeTiles;
    this.selectableTargets = ctx.selectableTargets;
    this.activeTargetRule = ctx.rule;

    const first = this.selectableTargets[0];
    this.cursorX = first.x;
    this.cursorY = first.y;
    this.focusCameraOnCoord(first.x, first.y, false);

    this.mode = 'skill_target';
    this.audio.sfx('confirm');
    this.callbacks.onUIUpdate();
  }

  public selectUsableItem(itemId: string) {
    if (!this.activeUnit) return;
    this.selectedItemId = itemId;
    const maxR = this.activeUnit.isTrainer ? 3 : 1;
    const rawRange: { x: number; y: number }[] = [];

    const b = this.arenaBounds ?? { minX: 0, maxX: this.mapW - 1, minY: 0, maxY: this.mapH - 1 };
    for (let y = b.minY; y <= b.maxY; y++) {
      for (let x = b.minX; x <= b.maxX; x++) {
        const d = Math.abs(x - this.activeUnit.x) + Math.abs(y - this.activeUnit.y);
        if (d <= maxR) rawRange.push({ x, y });
      }
    }

    const allyTargets = rawRange.filter((t) => {
      const occ = this.unitAt(t.x, t.y);
      return Boolean(occ && occ.team !== 'enemy');
    });
    allyTargets.sort((a, b) => {
      const ua = this.unitAt(a.x, a.y)!;
      const ub = this.unitAt(b.x, b.y)!;
      return ua.hp / ua.maxHp - ub.hp / ub.maxHp;
    });

    if (allyTargets.length === 0) {
      this.audio.sfx('cancel');
      this.showBattleNotice('无可用目标', '作用范围内没有己方伙伴！', 1.8);
      return;
    }

    this.targetableTiles = rawRange;
    this.selectableTargets = allyTargets;
    this.activeTargetRule = 'ally';
    this.cursorX = allyTargets[0].x;
    this.cursorY = allyTargets[0].y;
    this.focusCameraOnCoord(this.cursorX, this.cursorY, false);

    this.mode = 'item_target';
    this.audio.sfx('confirm');
    this.callbacks.onUIUpdate();
  }

  public update(dt: number) {
    this.tick += dt;

    if (this.areaBannerTimer > 0) {
      this.areaBannerTimer -= dt;
      if (this.areaBannerTimer <= 0) {
        this.areaBannerTimer = 0;
        this.callbacks.onUIUpdate();
      }
    }

    if (this.battleNotice && !this.activeCombatPresentation) {
      this.battleNotice.timer -= dt;
      if (this.battleNotice.timer <= 0) {
        this.battleNotice = null;
        this.callbacks.onUIUpdate();
      }
    }

    if (this.cam.targetFocusX !== undefined && this.cam.targetFocusY !== undefined) {
      const camSpeed = this.isIceSliding ? 15.0 : 11.5;
      this.cam.focusX += (this.cam.targetFocusX - this.cam.focusX) * Math.min(1, dt * camSpeed);
      this.cam.focusY += (this.cam.targetFocusY - this.cam.focusY) * Math.min(1, dt * camSpeed);
    }
    const targetElev =
      this.tiles[Math.max(0, Math.min(this.mapH - 1, Math.round(this.cam.focusY)))]?.[
        Math.max(0, Math.min(this.mapW - 1, Math.round(this.cam.focusX)))
      ]?.height ?? 1;
    if (this.cam.focusH === undefined) {
      this.cam.focusH = targetElev;
    } else {
      this.cam.focusH += (targetElev - this.cam.focusH) * Math.min(1, dt * 8.5);
    }

    if (this.shakeTimer > 0) {
      this.shakeTimer -= dt;
      this.cam.shakeX = (Math.random() - 0.5) * 8;
      this.cam.shakeY = (Math.random() - 0.5) * 8;
    } else {
      this.cam.shakeX = 0;
      this.cam.shakeY = 0;
    }

    for (const c of this.callouts) {
      c.risePx += dt * 15;
      c.timer -= dt;
    }
    this.callouts = this.callouts.filter((c) => c.timer > 0);

    for (const v of this.vfxs) v.timer -= dt;
    this.vfxs = this.vfxs.filter((v) => v.timer > 0);

    // Smoothly animate Cutscene Actor Walking (never teleport!)
    for (const cw of this.cutsceneWalks) {
      cw.prog = Math.min(1, cw.prog + dt * cw.speed);
      cw.unit.renderX = cw.fromX + (cw.toX - cw.fromX) * cw.prog;
      cw.unit.renderY = cw.fromY + (cw.toY - cw.fromY) * cw.prog;
      cw.unit.walkCycle = (cw.unit.walkCycle ?? 0) + dt * 4.2;
      if (cw.prog >= 1) {
        cw.unit.renderX = cw.toX;
        cw.unit.renderY = cw.toY;
        cw.unit.animState = 'idle';
      }
    }
    this.cutsceneWalks = this.cutsceneWalks.filter((cw) => cw.prog < 1);

    // Animate Expressive Cutscene & Combat Sprite Gestures (Hops, Strikes, Lunges, Recoils, Shivers!)
    for (const cg of this.cutsceneGestures) {
      cg.elapsed += dt;
      const p = Math.min(1, cg.elapsed / cg.duration);
      const u = cg.unit;
      if (p >= 1) {
        u.jumpArc = 0;
        u.lungeX = 0;
        u.lungeY = 0;
        continue;
      }
      switch (cg.gesture) {
        case 'talk_hop':
          u.jumpArc = Math.sin(p * Math.PI) * 11;
          break;
        case 'double_hop':
          u.jumpArc = Math.abs(Math.sin(p * Math.PI * 2)) * 14;
          break;
        case 'cheer_hop':
          u.jumpArc = Math.abs(Math.sin(p * Math.PI * 2)) * 13;
          break;
        case 'challenge_strike': {
          const s = Math.sin(p * Math.PI);
          u.jumpArc = s * 7;
          u.lungeX = cg.dirX * s * 0.3;
          u.lungeY = cg.dirY * s * 0.3;
          break;
        }
        case 'step_forward': {
          const s = Math.sin(p * Math.PI);
          u.jumpArc = s * 4;
          u.lungeX = cg.dirX * s * 0.2;
          u.lungeY = cg.dirY * s * 0.2;
          break;
        }
        case 'recoil_back': {
          const s = Math.sin(p * Math.PI);
          u.lungeX = -cg.dirX * s * 0.24;
          u.lungeY = -cg.dirY * s * 0.24;
          break;
        }
        case 'shiver':
          u.lungeX = Math.sin(p * Math.PI * 6) * 0.1;
          break;
      }
    }
    this.cutsceneGestures = this.cutsceneGestures.filter((cg) => cg.elapsed < cg.duration);

    // Smooth GBA HP Bar Drain / Fill Interpolation (`displayHp -> hp`)
    for (const u of this.units) {
      if (u.displayHp === undefined) {
        u.displayHp = u.hp;
      } else if (Math.abs(u.displayHp - u.hp) > 0.25) {
        const rate = Math.max(8, u.maxHp * 1.1) * dt;
        if (u.displayHp > u.hp) u.displayHp = Math.max(u.hp, u.displayHp - rate);
        else u.displayHp = Math.min(u.hp, u.displayHp + rate);
      } else {
        u.displayHp = u.hp;
      }

      if (u.flashFrames && u.flashFrames > 0) u.flashFrames--;
      if (u.retreatFadeTimer && u.retreatFadeTimer > 0) {
        u.retreatFadeTimer = Math.max(0, u.retreatFadeTimer - dt);
      }
      if (u.emoteTimer && u.emoteTimer > 0) {
        u.emoteTimer -= dt;
        if (u.emoteTimer <= 0) u.emote = undefined;
      }
      if (
        u.animTimer &&
        u.animTimer > 0 &&
        this.mode !== 'unit_walking' &&
        this.mode !== 'roam_walking' &&
        this.mode !== 'action_anim' &&
        !this.cutsceneWalks.some((cw) => cw.unit.uid === u.uid)
      ) {
        u.animTimer -= dt;
        if (u.animTimer <= 0) u.animState = 'idle';
      }
    }

    if (this.updateTransitions(dt)) return;
    if (this.uiModalOpen) return;

    // =========================================================================
    // FREE-ROAM NDS MULTI-MAP & DUNGEON PUZZLE EXPLORATION LOOP
    // =========================================================================
    if (this.worldPhase === 'free_roam') {
      if (this.mode === 'dialogue') {
        this.handleDialogueInput();
        return;
      }
      this.updateFreeRoam(dt);
      return;
    }

    // =========================================================================
    // IN-PLACE TACTICAL BATTLE LOOP
    // =========================================================================
    const pressedB = this.input.justPressed('B');

    switch (this.mode) {
      case 'dialogue':
        this.handleDialogueInput();
        break;

      case 'phase_banner':
        this.bannerTimer -= dt;
        if (this.bannerTimer <= 0) {
          this.advanceToNextInitiativeTurn(false);
        }
        break;

      case 'unit_walking':
        this.updateUnitWalking(dt);
        break;

      case 'action_anim':
        this.updateCombatPresentation(dt);
        break;

      case 'explore':
        this.handleGridNavigation(pressedB);
        if (this.input.justPressed('R')) this.focusNextReadyPlayer();
        if (this.input.justPressed('L')) this.focusNextEnemyUnit(1);
        if (this.input.justPressed('START')) {
          this.audio.sfx('confirm');
          this.callbacks.onToggleStartMenu();
        }
        break;

      case 'move_select':
        this.handleMoveSelect(pressedB);
        break;

      case 'action_menu': {
        // 2x2 Grid: [0: skill, 1: medicine] / [2: wait, 3: undo] + optional [4: terrain_hm (居合斩树 / 怪力推石)]!
        const cmdKeys: ('skill' | 'medicine' | 'wait' | 'undo')[] = ['skill', 'medicine', 'wait', 'undo'];
        const hasTerrainHm = Boolean(this.getAdjacentBattleTerrainAction(this.activeUnit));
        const totalCmds = hasTerrainHm ? 5 : 4;
        if (this.actionIdx >= totalCmds) this.actionIdx = 0;
        if (pressedB) {
          this.undoMove();
        } else {
          const dir = this.input.justPressedOrRepeated('UP')
            ? 'UP'
            : this.input.justPressedOrRepeated('DOWN')
            ? 'DOWN'
            : this.input.justPressedOrRepeated('LEFT')
            ? 'LEFT'
            : this.input.justPressedOrRepeated('RIGHT')
            ? 'RIGHT'
            : null;
          if (dir) {
            this.actionIdx = navigateGrid2D(this.actionIdx, totalCmds, 2, dir);
            this.audio.sfx('cursor');
            this.callbacks.onUIUpdate();
          } else if (this.input.justPressed('A')) {
            if (this.actionIdx === 4 && hasTerrainHm) {
              this.executeBattleTerrainAction();
            } else {
              this.chooseCommand(cmdKeys[this.actionIdx] ?? 'skill');
            }
          }
        }
        break;
      }

      case 'skill_select':
        if (pressedB) {
          this.mode = 'action_menu';
          this.audio.sfx('cancel');
          this.callbacks.onUIUpdate();
        } else if (this.activeUnit) {
          // 2x2 GBA Move Box: UP/DOWN moves vertically across rows (±2), LEFT/RIGHT moves horizontally (±1)!
          const len = this.activeUnit.moves.length;
          const dir = this.input.justPressedOrRepeated('UP')
            ? 'UP'
            : this.input.justPressedOrRepeated('DOWN')
            ? 'DOWN'
            : this.input.justPressedOrRepeated('LEFT')
            ? 'LEFT'
            : this.input.justPressedOrRepeated('RIGHT')
            ? 'RIGHT'
            : null;
          if (dir && len > 0) {
            this.skillIdx = navigateGrid2D(this.skillIdx, len, 2, dir);
            this.audio.sfx('cursor');
            this.callbacks.onUIUpdate();
          } else if (this.input.justPressed('A')) {
            this.selectSkillSlot(this.skillIdx);
          }
        }
        break;

      case 'skill_target':
        this.handleSkillTarget(pressedB);
        break;

      case 'item_select':
        if (pressedB) {
          this.mode = 'action_menu';
          this.audio.sfx('cancel');
          this.callbacks.onUIUpdate();
        } else if (this.usableItems.length > 0) {
          const len = this.usableItems.length;
          if (this.input.justPressedOrRepeated('UP')) {
            this.itemIdx = (this.itemIdx - 1 + len) % len;
            this.audio.sfx('cursor');
            this.callbacks.onUIUpdate();
          } else if (this.input.justPressedOrRepeated('DOWN')) {
            this.itemIdx = (this.itemIdx + 1) % len;
            this.audio.sfx('cursor');
            this.callbacks.onUIUpdate();
          } else if (this.input.justPressed('A')) {
            this.selectUsableItem(this.usableItems[this.itemIdx]);
          }
        }
        break;

      case 'item_target':
        this.handleItemTarget(pressedB);
        break;

      case 'ai_turn':
        this.updateAITurn(dt);
        break;

      case 'evolve_anim':
        this.updateEvolveAnim(dt);
        break;

      case 'move_learn':
        if (this.activeMoveLearn) {
          const totalChoices = this.activeMoveLearn.unit.moves.length + 1;
          if (pressedB) {
            this.confirmMoveLearnChoice(this.activeMoveLearn.unit.moves.length);
          } else if (this.input.justPressedOrRepeated('UP')) {
            this.activeMoveLearn.cursorIdx =
              (this.activeMoveLearn.cursorIdx - 1 + totalChoices) % totalChoices;
            this.audio.sfx('cursor');
            this.callbacks.onUIUpdate();
          } else if (this.input.justPressedOrRepeated('DOWN')) {
            this.activeMoveLearn.cursorIdx = (this.activeMoveLearn.cursorIdx + 1) % totalChoices;
            this.audio.sfx('cursor');
            this.callbacks.onUIUpdate();
          } else if (this.input.justPressed('A')) {
            this.confirmMoveLearnChoice(this.activeMoveLearn.cursorIdx);
          }
        }
        break;

      case 'victory_summary':
      case 'defeat':
        if (this.input.justPressed('A')) {
          this.audio.sfx('confirm');
          this.finishBattleAndResumeExploration(this.mode === 'victory_summary');
        }
        break;
    }
  }

  private getHeldCardinalDelta(): { dx: number; dy: number } {
    const dir =
      this.input.getHeldDirection() ??
      (this.input.justPressed('UP')
        ? 'UP'
        : this.input.justPressed('DOWN')
        ? 'DOWN'
        : this.input.justPressed('LEFT')
        ? 'LEFT'
        : this.input.justPressed('RIGHT')
        ? 'RIGHT'
        : null);
    if (dir === 'UP') return { dx: 0, dy: -1 };
    if (dir === 'DOWN') return { dx: 0, dy: 1 };
    if (dir === 'LEFT') return { dx: -1, dy: 0 };
    if (dir === 'RIGHT') return { dx: 1, dy: 0 };
    return { dx: 0, dy: 0 };
  }

  private updateFreeRoam(dt: number) {
    const hit = pickNDSTileAtScreen(
      this.input.pointer.x,
      this.input.pointer.y,
      this.tiles,
      this.cam,
      this.canvas.width,
      this.canvas.height
    );
    if (this.input.pointer.moved && hit) {
      this.cursorX = hit.x;
      this.cursorY = hit.y;
    }

    // Authentic GBA/NDS Start Menu Trigger ([Space]) when not sliding on ice!
    if (!this.isIceSliding && this.input.justPressed('START')) {
      this.audio.sfx('confirm');
      this.callbacks.onToggleStartMenu();
      return;
    }

    if (this.mode === 'roam_idle' && this.input.justPressed('A')) {
      if (this.triggerContextInteraction()) return;
    }

    if (!this.isIceSliding && this.input.pointer.justClicked && hit) {
      const hx = this.heroUnit.x;
      const hy = this.heroUnit.y;
      const dist = Math.abs(hit.x - hx) + Math.abs(hit.y - hy);
      const hitCell = this.tiles[hit.y]?.[hit.x];

      // If standing on ice_slide, clicking anywhere launches a straight cardinal slide in that direction!
      if (this.tiles[hy]?.[hx]?.terrain === 'ice_slide' && dist >= 1) {
        const cdx = Math.abs(hit.x - hx) >= Math.abs(hit.y - hy) ? Math.sign(hit.x - hx) : 0;
        const cdy = cdx === 0 ? Math.sign(hit.y - hy) : 0;
        if (cdx !== 0 || cdy !== 0) {
          this.tryStartDirectionalRoamStep(cdx, cdy);
          return;
        }
      }

      const isInteractiveTile =
        Boolean(hitCell?.pushBoulder) ||
        hitCell?.deco === 'cut_tree' ||
        hitCell?.terrain === 'iron_gate' ||
        this.warBarricadeTiles.has(`${hit.x},${hit.y}`) ||
        this.currentMap.npcs.some((n) => n.x === hit.x && n.y === hit.y) ||
        this.currentMap.chests.some(
          (c) => c.x === hit.x && c.y === hit.y && !this.campaign.openedChests.includes(c.id)
        ) ||
        this.units.some((u) => u.encounterId && u.x === hit.x && u.y === hit.y);

      if (dist <= 1 && this.warBarricadeTiles.has(`${hit.x},${hit.y}`)) {
        this.triggerWarBarricadeEvent(hit.x, hit.y);
        return;
      }
      if (dist === 1 && isInteractiveTile) {
        if (this.triggerContextInteraction(hit.x, hit.y)) return;
      }

      const occSet = new Set<string>();
      for (const u of this.units) {
        if (u.uid !== this.heroUnit.uid && u.uid !== 'roam_follower' && u.hp > 0) {
          occSet.add(`${u.x},${u.y}`);
        }
      }
      for (const bk of this.warBarricadeTiles.keys()) {
        occSet.add(bk);
      }
      const allowSurf = this.partyHasFieldSkill('surf').ok;
      const path = findWorldWalkPath(hx, hy, hit.x, hit.y, this.tiles, occSet, 38, allowSurf);
      if (path.length >= 2) {
        this.roamPath = path;
        this.roamStepProgress = 0;
        this.pendingRoamInteractAt = isInteractiveTile ? { x: hit.x, y: hit.y } : null;
        this.beginNextRoamStep();
        return;
      } else {
        this.audio.sfx('cancel');
      }
    }

    if (this.mode === 'roam_walking' && this.roamPath.length >= 2) {
      const isRunning = !this.isIceSliding && this.input.isHeld('B');
      const spdMult = this.gameSpeed === 2.5 ? 1.3 : this.gameSpeed === 1 ? 0.88 : 1.05;
      const stepSpeed = this.isIceSliding ? 11.5 : (isRunning ? 7.4 : 5.2) * spdMult;
      this.roamStepProgress += dt * stepSpeed;
      if (!this.isIceSliding) {
        this.heroUnit.walkCycle = (this.heroUnit.walkCycle ?? 0) + dt * stepSpeed * 1.05;
        if (this.followerUnit) {
          this.followerUnit.walkCycle = (this.followerUnit.walkCycle ?? 0) + dt * stepSpeed * 1.05;
        }
      }
      const a = this.roamPath[0];
      const b = this.roamPath[1];

      if (this.roamStepProgress >= 1) {
        const carry = this.isIceSliding ? 0 : Math.min(0.42, this.roamStepProgress - 1);
        this.roamPath.shift();
        this.roamStepProgress = 0;
        this.heroUnit.x = b.x;
        this.heroUnit.y = b.y;
        this.heroUnit.renderX = b.x;
        this.heroUnit.renderY = b.y;
        this.heroUnit.renderH = this.tiles[b.y][b.x].height;
        this.heroUnit.jumpArc = 0;

        if (this.followerUnit) {
          this.followerUnit.x = a.x;
          this.followerUnit.y = a.y;
          this.followerUnit.renderX = a.x;
          this.followerUnit.renderY = a.y;
          this.followerUnit.renderH = this.tiles[a.y][a.x].height;
          this.followerUnit.facing = facingFromDelta(b.x - a.x, b.y - a.y, this.followerUnit.facing);
          this.followerUnit.jumpArc = 0;
        }

        const stepDx = b.x - a.x;
        const stepDy = b.y - a.y;

        this.campaign.worldX = b.x;
        this.campaign.worldY = b.y;
        this.campaign.worldFacing = this.heroUnit.facing;
        this.cursorX = b.x;
        this.cursorY = b.y;
        this.focusCameraOnCoord(b.x, b.y, false);

        // Check Portals, Warp Pads, Puzzle Switches, Ice Sliding & Encounters!
        if (this.onHeroArrivedAtTile(b.x, b.y, stepDx, stepDy)) return;

        // If hopping over a 2-step Ledge path (roamPath still has landing tile), finish the hop first!
        if (this.roamPath.length >= 2) {
          this.beginNextRoamStep();
          this.roamStepProgress = carry;
        } else {
          const held = this.getHeldCardinalDelta();
          if (held.dx !== 0 || held.dy !== 0) {
            this.pendingRoamInteractAt = null;
            if (this.tryStartDirectionalRoamStep(held.dx, held.dy, carry)) {
              // Fall straight through to interpolate renderX/renderY on this very frame (ZERO 1-frame hitch!)
            } else {
              this.roamPath = [];
              this.isIceSliding = false;
              this.heroUnit.animState = 'idle';
              if (this.followerUnit) this.followerUnit.animState = 'idle';
              this.mode = 'roam_idle';
              this.callbacks.onUIUpdate();
              return;
            }
          } else {
            this.roamPath = [];
            this.isIceSliding = false;
            this.heroUnit.animState = 'idle';
            if (this.followerUnit) this.followerUnit.animState = 'idle';
            this.mode = 'roam_idle';
            saveStore.save(this.campaign);

            if (
              this.pendingRoamInteractAt &&
              Math.abs(this.pendingRoamInteractAt.x - b.x) +
                Math.abs(this.pendingRoamInteractAt.y - b.y) ===
                1
            ) {
              const target = this.pendingRoamInteractAt;
              this.pendingRoamInteractAt = null;
              this.triggerContextInteraction(target.x, target.y);
            } else {
              this.pendingRoamInteractAt = null;
              this.callbacks.onUIUpdate();
            }
            return;
          }
        }
      }

      const curA = this.roamPath[0];
      const curB = this.roamPath[1];
      const t = this.roamStepProgress;
      this.heroUnit.renderX = curA.x + (curB.x - curA.x) * t;
      this.heroUnit.renderY = curA.y + (curB.y - curA.y) * t;
      const hA = this.tiles[curA.y][curA.x].height;
      const hB = this.tiles[curB.y][curB.x].height;
      this.heroUnit.renderH = hA + (hB - hA) * t;
      const isLedgeHop = this.tiles[curA.y]?.[curA.x]?.ledge === 'S' || this.tiles[curB.y]?.[curB.x]?.ledge === 'S';
      this.heroUnit.jumpArc = isLedgeHop ? Math.sin(t * Math.PI) * 14 : 0;

      if (this.followerUnit) {
        const fa = this.followerPrevTile;
        const fb = curA;
        this.followerUnit.renderX = fa.x + (fb.x - fa.x) * t;
        this.followerUnit.renderY = fa.y + (fb.y - fa.y) * t;
        const fhA = this.tiles[fa.y]?.[fa.x]?.height ?? hA;
        this.followerUnit.renderH = fhA + (hA - fhA) * t;
        if (fb.x !== fa.x || fb.y !== fa.y) {
          this.followerUnit.facing = facingFromDelta(fb.x - fa.x, fb.y - fa.y, this.followerUnit.facing);
        }
      }

      this.cam.targetFocusX = this.heroUnit.renderX;
      this.cam.targetFocusY = this.heroUnit.renderY;
      return;
    }

    const held = this.getHeldCardinalDelta();
    if (held.dx !== 0 || held.dy !== 0) {
      this.tryStartDirectionalRoamStep(held.dx, held.dy);
    }
  }

  private beginNextRoamStep() {
    if (this.roamPath.length < 2) return;
    const a = this.roamPath[0];
    const b = this.roamPath[1];
    this.followerPrevTile = this.followerUnit
      ? { x: this.followerUnit.x, y: this.followerUnit.y }
      : { x: a.x, y: a.y };
    this.heroUnit.facing = facingFromDelta(b.x - a.x, b.y - a.y, this.heroUnit.facing);
    // Keep crisp standing slide pose when gliding across ice!
    this.heroUnit.animState = this.isIceSliding ? 'idle' : 'walk';
    if (this.followerUnit) this.followerUnit.animState = this.isIceSliding ? 'idle' : 'walk';
    this.mode = 'roam_walking';
    if (!this.isIceSliding) {
      this.audio.sfx('step');
    }
  }

  private tryStartDirectionalRoamStep(dx: number, dy: number, initialCarry = 0): boolean {
    const hx = this.heroUnit.x;
    const hy = this.heroUnit.y;
    const nx = hx + dx;
    const ny = hy + dy;
    this.heroUnit.facing = facingFromDelta(dx, dy, this.heroUnit.facing);
    this.campaign.worldFacing = this.heroUnit.facing;

    if (nx < 0 || nx >= this.mapW || ny < 0 || ny >= this.mapH) {
      this.heroUnit.animState = 'idle';
      if (this.followerUnit) this.followerUnit.animState = 'idle';
      this.mode = 'roam_idle';
      this.callbacks.onUIUpdate();
      return false;
    }

    const curCell = this.tiles[hy][hx];
    const nextCell = this.tiles[ny][nx];

    // Diegetic War-Zone Barricade & Portal Sentry Intercept (`战时拒马路障 + 哨卡拦截事件`)!
    if (this.warBarricadeTiles.has(`${nx},${ny}`)) {
      this.isIceSliding = false;
      this.triggerWarBarricadeEvent(nx, ny);
      return false;
    }

    const occupied = this.units.some(
      (u) =>
        u.uid !== this.heroUnit.uid &&
        u.uid !== 'roam_follower' &&
        u.hp > 0 &&
        u.x === nx &&
        u.y === ny
    );

    // DUNGEON PUZZLE MECHANIC 1: Strength Boulder Pushing (怪力推石压板机关!)
    if (nextCell.pushBoulder && !occupied && !this.isIceSliding) {
      const bx = nx + dx;
      const by = ny + dy;
      const behindCell = this.tiles[by]?.[bx];
      const behindOcc = this.units.some(
        (u) =>
          u.uid !== this.heroUnit.uid &&
          u.uid !== 'roam_follower' &&
          u.hp > 0 &&
          u.x === bx &&
          u.y === by
      );
      if (
        behindCell &&
        !behindOcc &&
        behindCell.height === nextCell.height &&
        !behindCell.blocked &&
        !behindCell.deco &&
        !behindCell.pushBoulder &&
        behindCell.terrain !== 'water' &&
        behindCell.terrain !== 'lava' &&
        behindCell.terrain !== 'iron_gate' &&
        behindCell.terrain !== 'portal_mat'
      ) {
        nextCell.pushBoulder = false;
        this.audio.sfx('hit');
        if (
          behindCell.switchId &&
          !this.campaign.solvedMechanisms.includes(behindCell.switchId)
        ) {
          // Boulder locks solidly into recessed pressure switch!
          behindCell.pushBoulder = false;
          this.addCallout(bx, by, '巨石压合石板!', '#f8e058');
          this.activatePuzzleSwitch(behindCell.switchId, bx, by);
        } else {
          behindCell.pushBoulder = true;
          this.addCallout(bx, by, '推动怪力巨石!', '#f8e058');
        }
        // Hero immediately steps into the vacated tile (nx, ny)!
        this.isIceSliding = nextCell.terrain === 'ice_slide';
        this.slideDelta = { dx, dy };
        this.roamPath = [
          { x: hx, y: hy },
          { x: nx, y: ny },
        ];
        this.roamStepProgress = 0;
        this.beginNextRoamStep();
        return true;
      } else {
        this.audio.sfx('cancel');
        this.addCallout(nx, ny, '前方受阻推不动!', '#f08070');
        return false;
      }
    }

    const allowSurf = this.partyHasFieldSkill('surf').ok;
    // Authentic Pokémon Platinum One-Way Jump Ledge ('S'): can ONLY hop North -> South (dy === 1)!
    if (nextCell.ledge === 'S') {
      if (dy !== 1 || dx !== 0) {
        this.isIceSliding = false;
        this.heroUnit.animState = 'idle';
        if (this.followerUnit) this.followerUnit.animState = 'idle';
        this.mode = 'roam_idle';
        return false;
      }
      const landY = ny + 1;
      const landCell = this.tiles[landY]?.[nx];
      const landOcc = this.units.some(
        (u) =>
          u.uid !== this.heroUnit.uid &&
          u.uid !== 'roam_follower' &&
          u.hp > 0 &&
          u.x === nx &&
          u.y === landY
      );
      if (landCell && isHumanWalkable(landCell, allowSurf) && !landOcc) {
        this.roamPath = [
          { x: hx, y: hy },
          { x: nx, y: ny },
          { x: nx, y: landY },
        ];
        this.roamStepProgress = initialCarry;
        this.audio.sfx('confirm');
        this.beginNextRoamStep();
        return true;
      }
    }

    if (!isHumanWalkable(nextCell, allowSurf) || !canStepElevation(curCell, nextCell, 1) || occupied) {
      this.isIceSliding = false;
      this.heroUnit.animState = 'idle';
      if (this.followerUnit) this.followerUnit.animState = 'idle';
      this.mode = 'roam_idle';
      return false;
    }

    if (curCell.terrain !== 'water' && nextCell.terrain === 'water' && allowSurf) {
      const surfMon = this.partyHasFieldSkill('surf').userName ?? '水系伙伴';
      this.addCallout(nx, ny, `乘上${surfMon}冲浪!`, '#78e0ff');
    }

    this.isIceSliding = nextCell.terrain === 'ice_slide';
    this.slideDelta = { dx, dy };
    this.roamPath = [
      { x: hx, y: hy },
      { x: nx, y: ny },
    ];
    this.roamStepProgress = initialCarry;
    this.beginNextRoamStep();
    return true;
  }

  private onHeroArrivedAtTile(hx: number, hy: number, stepDx: number, stepDy: number): boolean {
    const arrivedCell = this.tiles[hy]?.[hx];
    if (!arrivedCell) return false;

    // 1. Inter-Map Portal Transition (`portal_mat`) — gated by War-Zone Barricade if active battle remains!
    const portal = this.currentMap.portals.find((p) => p.x === hx && p.y === hy);
    if (portal) {
      this.isIceSliding = false;
      if (this.warBarricadeTiles.has(`${hx},${hy}`)) {
        this.triggerWarBarricadeEvent(hx, hy);
        return true;
      }
      this.executePortalTransition(portal);
      return true;
    }

    // 2. Dungeon Puzzle Floor Switch / Statue Lever (`switchId`)
    if (
      arrivedCell.switchId &&
      !this.campaign.solvedMechanisms.includes(arrivedCell.switchId)
    ) {
      if (arrivedCell.switchId.startsWith('mine_boulder_')) {
        this.addCallout(hx, hy, '需推怪力巨石压住重力石板!', '#f8d030');
      } else {
        this.activatePuzzleSwitch(arrivedCell.switchId, hx, hy);
      }
    }

    // 3. Galactic HQ / Distortion World Warp Pad (`warpTo`)
    if (arrivedCell.warpTo) {
      const dest = arrivedCell.warpTo;
      this.isIceSliding = false;
      this.roamPath = [];
      this.pendingRoamInteractAt = null;
      this.audio.sfx('catchSuccess');
      this.addVFX(hx, hy, dest.x, dest.y, '#58e8f8', 'summon_beam');

      this.heroUnit.x = dest.x;
      this.heroUnit.y = dest.y;
      this.heroUnit.renderX = dest.x;
      this.heroUnit.renderY = dest.y;
      this.heroUnit.renderH = this.tiles[dest.y]?.[dest.x]?.height ?? 1;
      this.heroUnit.animState = 'idle';

      if (this.followerUnit) {
        this.followerUnit.x = dest.x;
        this.followerUnit.y = dest.y;
        this.followerUnit.renderX = dest.x;
        this.followerUnit.renderY = dest.y;
        this.followerUnit.renderH = this.heroUnit.renderH;
        this.followerUnit.animState = 'idle';
      }

      this.campaign.worldX = dest.x;
      this.campaign.worldY = dest.y;
      this.cursorX = dest.x;
      this.cursorY = dest.y;
      this.mode = 'roam_idle';
      this.focusCameraOnCoord(dest.x, dest.y, false);
      this.addCallout(dest.x, dest.y, '空间传送!', '#88f0ff');
      saveStore.save(this.campaign);
      this.callbacks.onUIUpdate();
      return true;
    }

    // 4. Full-Frontline Story / Gym / Boss Battlefield Engagement & Enemy Sentry Sight Trigger!
    const primaryPending = this.getPrimaryPendingEncounter();
    if (primaryPending && this.warEngagementTiles.has(`${hx},${hy}`)) {
      this.isIceSliding = false;
      this.heroUnit.animState = 'idle';
      if (this.followerUnit) this.followerUnit.animState = 'idle';
      this.beginEncounterTransition(primaryPending);
      return true;
    }
    for (const enc of this.currentMap.encounters) {
      if (this.campaign.clearedEncounters.includes(enc.id)) continue;
      if (primaryPending && enc.id !== primaryPending.id && !enc.repeatable) continue;
      const chebyshev = Math.max(Math.abs(hx - enc.triggerX), Math.abs(hy - enc.triggerY));
      if (chebyshev <= enc.triggerRadius) {
        this.isIceSliding = false;
        this.heroUnit.animState = 'idle';
        if (this.followerUnit) this.followerUnit.animState = 'idle';
        this.beginEncounterTransition(enc);
        return true;
      }
    }

    // 5. Classic Snowpoint Temple Ice Sliding (`ice_slide`): keep sliding straight until hitting boulder/wall or landing on snow/stairs!
    if (arrivedCell.terrain === 'ice_slide' && (stepDx !== 0 || stepDy !== 0)) {
      const nx = hx + stepDx;
      const ny = hy + stepDy;
      const nextCell = this.tiles[ny]?.[nx];
      const occupied = this.units.some(
        (u) =>
          u.uid !== this.heroUnit.uid &&
          u.uid !== 'roam_follower' &&
          u.hp > 0 &&
          u.x === nx &&
          u.y === ny
      );
      if (
        nextCell &&
        isHumanWalkable(nextCell) &&
        canStepElevation(arrivedCell, nextCell, 1) &&
        !occupied
      ) {
        this.isIceSliding = true;
        this.slideDelta = { dx: stepDx, dy: stepDy };
        this.roamPath = [
          { x: hx, y: hy },
          { x: nx, y: ny },
        ];
        this.roamStepProgress = 0;
        this.beginNextRoamStep();
        return true;
      } else {
        // Thud against ice boulder or wall — stop cleanly!
        this.isIceSliding = false;
        this.roamPath = [];
        this.heroUnit.animState = 'idle';
        if (this.followerUnit) this.followerUnit.animState = 'idle';
        this.mode = 'roam_idle';
        this.audio.sfx('cursor');
        saveStore.save(this.campaign);
        this.callbacks.onUIUpdate();
        return true;
      }
    } else if (this.isIceSliding) {
      // Landed off ice onto snow or temple stairs!
      this.isIceSliding = false;
      this.roamPath = [];
      this.heroUnit.animState = 'idle';
      if (this.followerUnit) this.followerUnit.animState = 'idle';
      this.mode = 'roam_idle';
      saveStore.save(this.campaign);
      this.callbacks.onUIUpdate();
      return true;
    }

    return false;
  }

  private updateUnitWalking(dt: number) {
    if (!this.activeUnit || this.walkPath.length < 2) {
      this.onWalkComplete?.();
      return;
    }

    const walkSpeed = 4.2 * this.gameSpeed;
    this.walkStepProgress += dt * walkSpeed;
    this.activeUnit.walkCycle = (this.activeUnit.walkCycle ?? 0) + dt * walkSpeed * 1.1;

    if (this.walkStepProgress >= 1) {
      this.walkPath.shift();
      this.walkStepProgress = 0;
      const cur = this.walkPath[0];
      this.activeUnit.x = cur.x;
      this.activeUnit.y = cur.y;
      this.activeUnit.renderX = cur.x;
      this.activeUnit.renderY = cur.y;
      this.activeUnit.renderH = this.tiles[cur.y][cur.x].height;
      this.activeUnit.jumpArc = 0;
      this.cursorX = cur.x;
      this.cursorY = cur.y;
      this.audio.sfx('step');

      // TACTICAL LANDMINE DETONATION (`地雷战` — Ground enemy stepping onto buried Apricorn Mine explodes & halts!)
      const steppedCell = this.tiles[cur.y]?.[cur.x];
      const u = this.activeUnit;
      const isAirborne =
        u.moveMode === 'fly' ||
        u.moveMode === 'levitate' ||
        u.abilityId === 'levitate' ||
        u.types.includes('Flying');
      if (
        steppedCell?.landmine &&
        !isAirborne &&
        (steppedCell.landmine.team === 'enemy') !== (u.team === 'enemy')
      ) {
        steppedCell.landmine = undefined;
        const mineDmg = Math.max(8, Math.round(u.maxHp * 0.36));
        const minRemain = u.team === 'player' || u.isBoss ? 1 : 0;
        u.hp = Math.max(minRemain, u.hp - mineDmg);
        u.defStage = Math.max(-MAX_STAT_STAGE, u.defStage - 1);
        u.flashFrames = 18;
        u.animState = 'hurt';
        u.animTimer = 0.65;
        u.walkCycle = 0;

        this.audio.sfx('superHit');
        this.shakeTimer = 0.35;
        this.addVFX(cur.x, cur.y, cur.x, cur.y, '#ff7020', 'fire', 0.85);
        this.addIconCallout(cur.x, cur.y, 'def_down');
        this.addCallout(cur.x, cur.y, `-${mineDmg}! 触雷!`, '#ffe048');
        this.showBattleNotice(
          '轰隆！触发埋伏地雷！',
          `${u.name} 踏中爆裂地雷重创 ${mineDmg} HP，护甲炸裂（防御-1阶）并被迫停步！`,
          2.4
        );

        this.walkPath = [cur];
        this.onWalkComplete = null;
        this.aiPendingDecision = null;
        u.moved = true;
        u.acted = true;
        u.wt += getBaseTurnWT(u);
        this.activeUnit = null;
        this.turnOriginUnit = null;
        this.bannerText = `${u.name} 踏中地雷受创停步！`;
        this.bannerTimer = 0.9;
        this.mode = 'phase_banner';
        this.callbacks.onUIUpdate();
        return;
      }

      if (this.walkPath.length < 2) {
        const landedCell = this.tiles[u.y]?.[u.x];
        // Tactical Warp-Pad Teleportation (`银河基地/森之洋馆传送奇袭`)
        if (landedCell?.warpTo) {
          const wt = landedCell.warpTo;
          const inArena =
            !this.arenaBounds ||
            (wt.x >= this.arenaBounds.minX &&
              wt.x <= this.arenaBounds.maxX &&
              wt.y >= this.arenaBounds.minY &&
              wt.y <= this.arenaBounds.maxY);
          if (inArena && !this.unitAt(wt.x, wt.y)) {
            this.addVFX(u.x, u.y, wt.x, wt.y, '#78f0ff', 'burst', 0.45);
            u.x = wt.x;
            u.y = wt.y;
            u.renderX = wt.x;
            u.renderY = wt.y;
            u.renderH = this.tiles[wt.y]?.[wt.x]?.height ?? 1;
            this.cursorX = wt.x;
            this.cursorY = wt.y;
            this.focusCameraOnCoord(wt.x, wt.y, false);
            this.addCallout(wt.x, wt.y, '空间传送!', '#78f0ff');
          }
        } else if (landedCell?.terrain === 'ice_slide' && u.moveMode === 'walk') {
          // Tactical Ice-Skating Glide (up to 2 extra tiles along arrival heading!)
          const fVec: Record<Facing, [number, number]> = {
            0: [0, -1],
            1: [1, 0],
            2: [0, 1],
            3: [-1, 0],
          };
          const [sdx, sdy] = fVec[u.facing];
          let slid = 0;
          for (let step = 0; step < 2; step++) {
            const nx = u.x + sdx;
            const ny = u.y + sdy;
            const nc = this.tiles[ny]?.[nx];
            const inArena =
              !this.arenaBounds ||
              (nx >= this.arenaBounds.minX &&
                nx <= this.arenaBounds.maxX &&
                ny >= this.arenaBounds.minY &&
                ny <= this.arenaBounds.maxY);
            if (
              inArena &&
              nc &&
              nc.height === (this.tiles[u.y]?.[u.x]?.height ?? 1) &&
              isTilePassable(u, nc) &&
              !this.unitAt(nx, ny)
            ) {
              u.x = nx;
              u.y = ny;
              u.renderX = nx;
              u.renderY = ny;
              slid++;
              if (nc.terrain !== 'ice_slide') break;
            } else {
              break;
            }
          }
          if (slid > 0) {
            this.cursorX = u.x;
            this.cursorY = u.y;
            this.focusCameraOnCoord(u.x, u.y, false);
            this.addCallout(u.x, u.y, `冰面滑进+${slid}格!`, '#a8f0ff');
          }
        }

        this.activeUnit.walkCycle = 0;
        const done = this.onWalkComplete;
        this.onWalkComplete = null;
        done?.();
        return;
      }
    }

    const a = this.walkPath[0];
    const b = this.walkPath[1];
    const t = this.walkStepProgress;
    this.activeUnit.facing = facingFromDelta(b.x - a.x, b.y - a.y, this.activeUnit.facing);
    this.activeUnit.renderX = a.x + (b.x - a.x) * t;
    this.activeUnit.renderY = a.y + (b.y - a.y) * t;
    const hA = this.tiles[a.y][a.x].height;
    const hB = this.tiles[b.y][b.x].height;
    this.activeUnit.renderH = hA + (hB - hA) * t;
    const jumpBoost = Math.abs(hB - hA) > 0 ? 14 : 3.5;
    this.activeUnit.jumpArc = Math.sin(t * Math.PI) * jumpBoost;
    this.cam.targetFocusX = this.activeUnit.renderX;
    this.cam.targetFocusY = this.activeUnit.renderY;
  }

  private moveCursorDirectional() {
    let dx = 0;
    let dy = 0;
    if (this.input.justPressedOrRepeated('UP')) dy = -1;
    else if (this.input.justPressedOrRepeated('DOWN')) dy = 1;
    else if (this.input.justPressedOrRepeated('LEFT')) dx = -1;
    else if (this.input.justPressedOrRepeated('RIGHT')) dx = 1;
    if (dx === 0 && dy === 0) return false;

    const b = this.arenaBounds ?? { minX: 0, maxX: this.mapW - 1, minY: 0, maxY: this.mapH - 1 };
    const nx = Math.max(b.minX, Math.min(b.maxX, this.cursorX + dx));
    const ny = Math.max(b.minY, Math.min(b.maxY, this.cursorY + dy));
    if (nx !== this.cursorX || ny !== this.cursorY) {
      this.cursorX = nx;
      this.cursorY = ny;
      this.focusCameraOnCoord(nx, ny, false);
      this.audio.sfx('cursor');
      this.callbacks.onUIUpdate();
      return true;
    }
    return false;
  }

  private syncPointerTile(): { x: number; y: number } | null {
    const px = this.input.pointer.x;
    const py = this.input.pointer.y;
    const hit = pickNDSTileAtScreen(px, py, this.tiles, this.cam, this.canvas.width, this.canvas.height);
    if (this.input.pointer.moved && hit && (hit.x !== this.cursorX || hit.y !== this.cursorY)) {
      if (this.mode === 'skill_target' || this.mode === 'item_target') {
        const isValidSnap = this.selectableTargets.some((t) => t.x === hit.x && t.y === hit.y);
        if (!isValidSnap) return hit;
      }
      const b = this.arenaBounds;
      if (!b || (hit.x >= b.minX && hit.x <= b.maxX && hit.y >= b.minY && hit.y <= b.maxY)) {
        this.cursorX = hit.x;
        this.cursorY = hit.y;
        const hov = this.getHoveredUnit();
        const sig = `${hov?.uid ?? 'none'}_${this.tiles[hit.y]?.[hit.x]?.terrain ?? ''}_${this.mode === 'skill_target' || this.mode === 'item_target' ? `${hit.x},${hit.y}` : ''}`;
        if (sig !== this.lastHoverUid) {
          this.lastHoverUid = sig;
          this.callbacks.onUIUpdate();
        }
      }
    }
    return hit;
  }

  private handleGridNavigation(pressedB: boolean) {
    this.moveCursorDirectional();
    if (pressedB) {
      this.enemyThreatTiles.clear();
      // Pressing B in Free-Inspect mode snaps right back to the unit whose Speed-Initiative turn it is!
      if (this.turnOriginUnit && this.turnOriginUnit.team === 'player') {
        this.focusNextReadyPlayer();
        return;
      }
      this.callbacks.onUIUpdate();
    }

    const hit = this.syncPointerTile();
    const trigger = this.input.justPressed('A') || (this.input.pointer.justClicked && hit !== null);
    if (!trigger) return;

    const occ = this.unitAt(this.cursorX, this.cursorY);
    if (occ && this.turnOriginUnit && occ.uid === this.turnOriginUnit.uid && occ.team === 'player') {
      this.focusNextReadyPlayer();
    } else if (occ && occ.team === 'enemy') {
      this.enemyThreatTiles.clear();
      const em = computeMovableTiles(occ, this.tiles, this.units, this.arenaBounds);
      for (const k of em.keys()) this.enemyThreatTiles.add(k);
      this.audio.sfx('cursor');
      this.callbacks.onUIUpdate();
    } else if (occ && occ.team !== 'enemy') {
      this.audio.sfx('cursor');
      this.callbacks.onUIUpdate();
    }
  }

  private handleMoveSelect(pressedB: boolean) {
    if (!this.activeUnit) return;
    this.moveCursorDirectional();
    if (this.input.justPressed('R')) {
      this.cursorX = this.activeUnit.x;
      this.cursorY = this.activeUnit.y;
      this.focusCameraOnCoord(this.cursorX, this.cursorY, false);
      this.audio.sfx('cursor');
      this.callbacks.onUIUpdate();
      return;
    }
    if (this.input.justPressed('L')) {
      this.focusNextEnemyUnit(1);
      return;
    }
    if (pressedB) {
      this.activeUnit = null;
      this.movableMap.clear();
      this.mode = 'explore';
      this.audio.sfx('cancel');
      this.callbacks.onUIUpdate();
      return;
    }

    const hit = this.syncPointerTile();
    const trigger = this.input.justPressed('A') || (this.input.pointer.justClicked && hit !== null);
    if (!trigger) return;

    const key = `${this.cursorX},${this.cursorY}`;
    if (this.movableMap.has(key)) {
      const path = reconstructPath(this.movableMap, this.cursorX, this.cursorY);
      const unit = this.activeUnit;
      const didWalk = path.length > 1;
      this.beginPathWalk(unit, path, () => {
        unit.moved = didWalk;
        this.focusCameraOnCoord(unit.x, unit.y, false);
        this.actionIdx = 0;
        this.mode = 'action_menu';
        this.callbacks.onUIUpdate();
      });
    } else {
      this.audio.sfx('cancel');
    }
  }

  /**
   * Fire Emblem GBA Style Instant Directional Snap Across `selectableTargets`:
   * Pressing UP / DOWN / LEFT / RIGHT jumps straight to the best valid enemy (or ally) in that direction,
   * with clean deterministic wrap-around if at the edge of the formation!
   */
  private moveTargetSnapDirectional(): boolean {
    const dir = this.input.justPressedOrRepeated('UP')
      ? 'UP'
      : this.input.justPressedOrRepeated('DOWN')
      ? 'DOWN'
      : this.input.justPressedOrRepeated('LEFT')
      ? 'LEFT'
      : this.input.justPressedOrRepeated('RIGHT')
      ? 'RIGHT'
      : null;
    const isCycleLR = !dir && (this.input.justPressed('L') || this.input.justPressed('R'));
    if (!dir && !isCycleLR) return false;

    const pool = this.selectableTargets;
    if (pool.length <= 1) return false;

    let picked: { x: number; y: number } | undefined;

    if (dir) {
      const vec: Record<'UP' | 'DOWN' | 'LEFT' | 'RIGHT', [number, number]> = {
        UP: [0, -1],
        DOWN: [0, 1],
        LEFT: [-1, 0],
        RIGHT: [1, 0],
      };
      const [vx, vy] = vec[dir];
      let bestScore = Infinity;
      for (const cand of pool) {
        if (cand.x === this.cursorX && cand.y === this.cursorY) continue;
        const dx = cand.x - this.cursorX;
        const dy = cand.y - this.cursorY;
        const dot = dx * vx + dy * vy;
        if (dot > 0) {
          const cross = Math.abs(dx * vy - dy * vx);
          const score = dot + cross * 1.85;
          if (score < bestScore) {
            bestScore = score;
            picked = cand;
          }
        }
      }

      if (!picked) {
        // Wrap-around cleanly along the chosen axis so every valid target is reachable even with 1 arrow key!
        const ordered = [...pool].sort((a, b) =>
          dir === 'LEFT' || dir === 'RIGHT' ? a.x - b.x || a.y - b.y : a.y - b.y || a.x - b.x
        );
        const curIdx = ordered.findIndex((t) => t.x === this.cursorX && t.y === this.cursorY);
        const step = dir === 'RIGHT' || dir === 'DOWN' ? 1 : -1;
        picked =
          curIdx >= 0
            ? ordered[(curIdx + step + ordered.length) % ordered.length]
            : ordered[step > 0 ? 0 : ordered.length - 1];
      }
    } else {
      const ordered = [...pool].sort((a, b) => a.y - b.y || a.x - b.x);
      const curIdx = ordered.findIndex((t) => t.x === this.cursorX && t.y === this.cursorY);
      const step = this.input.justPressed('R') ? 1 : -1;
      picked =
        curIdx >= 0
          ? ordered[(curIdx + step + ordered.length) % ordered.length]
          : ordered[step > 0 ? 0 : ordered.length - 1];
    }

    if (picked && (picked.x !== this.cursorX || picked.y !== this.cursorY)) {
      this.cursorX = picked.x;
      this.cursorY = picked.y;
      this.focusCameraOnCoord(picked.x, picked.y, false);
      this.audio.sfx('cursor');
      this.callbacks.onUIUpdate();
      return true;
    }
    return false;
  }

  private handleSkillTarget(pressedB: boolean) {
    if (!this.activeUnit || !this.selectedMove) return;
    if (this.moveTargetSnapDirectional()) return;
    if (pressedB) {
      this.cursorX = this.activeUnit.x;
      this.cursorY = this.activeUnit.y;
      this.selectableTargets = [];
      this.mode = 'skill_select';
      this.audio.sfx('cancel');
      this.callbacks.onUIUpdate();
      return;
    }

    const hit = this.syncPointerTile();
    if (this.input.pointer.justClicked) {
      if (!hit || !this.selectableTargets.some((t) => t.x === hit.x && t.y === hit.y)) {
        this.audio.sfx('cancel');
        return;
      }
      this.cursorX = hit.x;
      this.cursorY = hit.y;
    } else if (!this.input.justPressed('A')) {
      return;
    }

    const valid = this.selectableTargets.some((t) => t.x === this.cursorX && t.y === this.cursorY);
    if (!valid) {
      this.audio.sfx('cancel');
      return;
    }
    const slot = this.activeUnit.moves[this.selectedMoveSlot];
    slot.pp = Math.max(0, slot.pp - 1);
    this.pendingRecoveryKind = 'move';
    this.pendingRecoveryMove = this.selectedMove;
    const aimX = this.selectedMove.aoe === 'ring' ? this.activeUnit.x : this.cursorX;
    const aimY = this.selectedMove.aoe === 'ring' ? this.activeUnit.y : this.cursorY;
    this.selectableTargets = [];
    this.beginMoveSequence(this.activeUnit, this.selectedMove, aimX, aimY, 'finish_turn', slot);
  }

  private handleItemTarget(pressedB: boolean) {
    if (!this.activeUnit) return;
    if (this.moveTargetSnapDirectional()) return;
    if (pressedB) {
      this.cursorX = this.activeUnit.x;
      this.cursorY = this.activeUnit.y;
      this.selectableTargets = [];
      this.mode = 'item_select';
      this.audio.sfx('cancel');
      this.callbacks.onUIUpdate();
      return;
    }

    const hit = this.syncPointerTile();
    if (this.input.pointer.justClicked) {
      if (!hit || !this.selectableTargets.some((t) => t.x === hit.x && t.y === hit.y)) {
        this.audio.sfx('cancel');
        return;
      }
      this.cursorX = hit.x;
      this.cursorY = hit.y;
    } else if (!this.input.justPressed('A')) {
      return;
    }

    const valid = this.selectableTargets.some((t) => t.x === this.cursorX && t.y === this.cursorY);
    const target = this.unitAt(this.cursorX, this.cursorY);
    const def = ITEMS[this.selectedItemId];
    if (!valid || !target || !def || target.team === 'enemy') {
      this.audio.sfx('cancel');
      return;
    }

    this.campaign.inventory[this.selectedItemId]--;
    saveStore.save(this.campaign);
    this.pendingRecoveryKind = 'item';
    this.pendingRecoveryMove = undefined;
    this.selectableTargets = [];
    this.beginItemSequence(this.activeUnit, this.selectedItemId, target.x, target.y, 'finish_turn');
  }

  /** Rubber-banded nostalgic EXP scaling across all 28 war chapters, modulated by chosen Difficulty! */
  private scaleExpByLevel(unitLv: number, refLv: number, baseExp: number): number {
    const diff = refLv - unitLv;
    const mult =
      diff >= 3
        ? 1.55
        : diff === 2
        ? 1.38
        : diff === 1
        ? 1.18
        : diff === 0
        ? 1.0
        : diff === -1
        ? 0.65
        : diff === -2
        ? 0.36
        : 0.16;
    const diffExp = DIFFICULTY_META[this.campaign.difficulty ?? 'standard']?.expMult ?? 1.0;
    return Math.max(4, Math.round(baseExp * mult * diffExp));
  }

  private resolveElementalVFXStyle(move: TacticalMove): BattleVFX['style'] {
    if (move.category === 'Status') return 'status_wave';
    switch (move.type) {
      case 'Fire':
        return 'fire';
      case 'Water':
        return 'water';
      case 'Ice':
        return 'ice';
      case 'Grass':
        return 'grass';
      case 'Electric':
        return 'bolt';
      case 'Rock':
      case 'Ground':
        return 'rock';
      default:
        return move.aoe === 'line' ? 'beam' : move.category === 'Physical' ? 'slash' : 'burst';
    }
  }

  private formatUnitSidePrefix(u: BattleUnit): string {
    if (u.team === 'enemy') return `敌方 ${u.name}`;
    if (u.team === 'ally') return `盟军 ${u.name}`;
    return u.name;
  }

  /**
   * Begins a deliberate, 3-stage GBA Combat Presentation (~2.35s total):
   * Stage 1 (`windup` 0.68s): Announce Move + Attacker Lunge
   * Stage 2 (`vfx_travel` 0.68s): Elemental Pixel VFX travels to targets
   * Stage 3 (`impact_hold` 1.02s): Damage applied, HP bar drains smoothly, Result message shown!
   */
  private beginMoveSequence(
    attacker: BattleUnit,
    move: TacticalMove,
    tx: number,
    ty: number,
    afterAction: 'finish_turn' | 'ai_turn',
    usedSlot?: { pp: number; maxPP: number }
  ) {
    if (tx !== attacker.x || ty !== attacker.y) {
      attacker.facing = facingFromDelta(tx - attacker.x, ty - attacker.y, attacker.facing);
    }
    attacker.animState = attacker.isTrainer ? 'throw' : 'attack';
    attacker.animTimer = 1.35;
    this.activeUnit = attacker;
    this.cursorX = tx;
    this.cursorY = ty;
    this.focusCameraOnCoord((attacker.x + tx) * 0.5, (attacker.y + ty) * 0.5, false);
    this.audio.sfx('confirm');

    const targetUnit = this.unitAt(tx, ty);
    const targetSuffix =
      targetUnit && targetUnit.uid !== attacker.uid ? ` · 目标：${targetUnit.name}` : '';

    this.activeCombatPresentation = {
      kind: 'move',
      attacker,
      move,
      tx,
      ty,
      afterAction,
      usedSlot,
      stage: 'windup',
      timer: 0.68,
      headline: `${this.formatUnitSidePrefix(attacker)} 使出了【${move.name}】！`,
      detailLine: `${TYPE_META[move.type].cn}属性 · ${
        move.category === 'Physical' ? '物理' : move.category === 'Special' ? '特殊' : '变化'
      }招式${targetSuffix}`,
      impactApplied: false,
    };
    this.mode = 'action_anim';
    this.callbacks.onUIUpdate();
  }

  private beginItemSequence(
    attacker: BattleUnit,
    itemId: string,
    tx: number,
    ty: number,
    afterAction: 'finish_turn' | 'ai_turn'
  ) {
    if (tx !== attacker.x || ty !== attacker.y) {
      attacker.facing = facingFromDelta(tx - attacker.x, ty - attacker.y, attacker.facing);
    }
    attacker.animState = attacker.isTrainer ? 'throw' : 'attack';
    attacker.animTimer = 1.2;
    const def = ITEMS[itemId];
    const target = this.unitAt(tx, ty);
    this.activeUnit = attacker;
    this.cursorX = tx;
    this.cursorY = ty;
    this.focusCameraOnCoord((attacker.x + tx) * 0.5, (attacker.y + ty) * 0.5, false);

    this.activeCombatPresentation = {
      kind: 'item',
      attacker,
      itemId,
      tx,
      ty,
      afterAction,
      stage: 'windup',
      timer: 0.55,
      headline: `${this.formatUnitSidePrefix(attacker)} 投喂了【${def?.name ?? '伤药'}】！`,
      detailLine: target ? `正在为 ${target.name} 恢复状态……` : '',
      impactApplied: false,
    };
    this.mode = 'action_anim';
    this.callbacks.onUIUpdate();
  }

  private updateCombatPresentation(dt: number) {
    const seq = this.activeCombatPresentation;
    if (!seq) {
      this.mode = 'explore';
      return;
    }

    const effDt = dt * this.gameSpeed;
    seq.timer -= effDt;

    // Stage 1: Attacker Directional Lunge / Self-Skill Hop Windup (0.68s)
    if (seq.stage === 'windup') {
      const p = Math.max(0, Math.min(1, 1 - seq.timer / 0.68));
      const dx = Math.sign(seq.tx - seq.attacker.x);
      const dy = Math.sign(seq.ty - seq.attacker.y);
      const lungeMag = Math.sin(p * Math.PI) * 0.34;
      if (dx === 0 && dy === 0) {
        seq.attacker.jumpArc = Math.sin(p * Math.PI) * 13;
      } else {
        seq.attacker.lungeX = dx * lungeMag;
        seq.attacker.lungeY = dy * lungeMag;
      }

      if (seq.timer <= 0) {
        seq.attacker.lungeX = 0;
        seq.attacker.lungeY = 0;
        seq.attacker.jumpArc = 0;
        seq.stage = 'vfx_travel';
        seq.timer = 0.68;

        if (seq.kind === 'move' && seq.move) {
          const style = this.resolveElementalVFXStyle(seq.move);
          const color = TYPE_META[seq.move.type].color;
          const aoe = computeAOETiles(
            seq.attacker.x,
            seq.attacker.y,
            seq.tx,
            seq.ty,
            seq.move,
            this.tiles,
            this.arenaBounds
          );
          for (const cell of aoe) {
            this.addVFX(seq.attacker.x, seq.attacker.y, cell.x, cell.y, color, style, 0.72);
          }
        } else {
          this.addVFX(seq.attacker.x, seq.attacker.y, seq.tx, seq.ty, '#68e088', 'summon_beam', 0.68);
        }
        this.callbacks.onUIUpdate();
      }
      return;
    }

    // Stage 2: Elemental Pixel VFX Traveling & Hitting Target (0.68s)
    if (seq.stage === 'vfx_travel') {
      if (seq.timer <= 0) {
        seq.stage = 'impact_hold';
        seq.timer = 1.05;
        seq.impactApplied = true;
        this.focusCameraOnCoord(seq.tx, seq.ty, false);

        if (seq.kind === 'move' && seq.move) {
          const outcomeText = this.applyMoveImpactAndBuildSummary(
            seq.attacker,
            seq.move,
            seq.tx,
            seq.ty,
            seq.usedSlot
          );
          const pages = wrapFixedVisualPages(outcomeText, 27, 2);
          seq.detailPages = pages;
          seq.detailPageIdx = 0;
          seq.detailLine = pages[0];
        } else if (seq.kind === 'item' && seq.itemId) {
          const outcomeText = this.applyItemImpactAndBuildSummary(
            seq.attacker,
            seq.itemId,
            seq.tx,
            seq.ty
          );
          const pages = wrapFixedVisualPages(outcomeText, 27, 2);
          seq.detailPages = pages;
          seq.detailPageIdx = 0;
          seq.detailLine = pages[0];
        }
        this.callbacks.onUIUpdate();
      }
      return;
    }

    // Stage 3: Impact Hit-Stop, Smooth HP Drain & Paginated Fixed-Frame Outcome Readout!
    if (seq.stage === 'impact_hold') {
      const pressedAdvance =
        seq.timer < 0.78 &&
        (this.input.justPressed('A') ||
          this.input.justPressed('START') ||
          this.input.pointer.justClicked);
      if (seq.timer <= 0 || pressedAdvance) {
        if (
          seq.detailPages &&
          seq.detailPageIdx !== undefined &&
          seq.detailPageIdx + 1 < seq.detailPages.length
        ) {
          seq.detailPageIdx++;
          seq.detailLine = seq.detailPages[seq.detailPageIdx];
          seq.timer = 0.92;
          if (pressedAdvance) this.audio.sfx('cursor');
          this.callbacks.onUIUpdate();
          return;
        }
        const afterAction = seq.afterAction;
        const actingUnit = seq.attacker;
        const seqKind = seq.kind;
        const seqMove = seq.move;
        actingUnit.animState = 'idle';
        actingUnit.lungeX = 0;
        actingUnit.lungeY = 0;
        actingUnit.jumpArc = 0;
        this.activeCombatPresentation = null;

        const finishPostCombatResolution = () => {
          if (this.checkVictoryOrDefeat()) return;

          if (this.evolveQueue.length > 0) {
            this.startNextEvolution(afterAction);
          } else if (this.pendingMoveLearns.length > 0) {
            this.startNextMoveLearn(afterAction);
          } else if (afterAction === 'finish_turn') {
            this.completeActiveUnitTurn();
          } else {
            actingUnit.acted = true;
            actingUnit.wt += getActionRecoveryWT(
              actingUnit,
              seqKind === 'item' ? 'item' : 'move',
              seqMove
            );
            this.advanceToNextInitiativeTurn(false);
          }
        };

        this.enqueueForcedEnemyCommanderRetreats();
        if (this.pendingRetreatQueue.length > 0) {
          this.playPendingRetreatQuotes(finishPostCombatResolution);
          return;
        }
        finishPostCombatResolution();
      }
    }
  }

  private applyItemImpactAndBuildSummary(
    attacker: BattleUnit,
    itemId: string,
    tx: number,
    ty: number
  ): string {
    const target = this.unitAt(tx, ty);
    const def = ITEMS[itemId];
    if (!target || !def) return '使用完毕！';
    this.triggerUnitGesture(target, 'cheer_hop');

    this.audio.sfx('heal');
    const parts: string[] = [];
    if (def.healHp) {
      const gain = Math.min(target.maxHp - target.hp, def.healHp);
      target.hp += gain;
      this.addCallout(target.x, target.y, `+${gain}`, '#48d068');
      parts.push(`${target.name} 恢复了 ${gain} 点 HP`);
    }
    if (def.cureStatus) {
      const oldEff = getEffectiveSpeed(target);
      target.status = 'none';
      const newEff = getEffectiveSpeed(target);
      target.wt = Math.max(2, Math.round(target.wt * (oldEff / newEff)));
      this.addIconCallout(target.x, target.y, 'wake');
      parts.push('解除了异常状态');
    }
    if (def.restorePP) {
      for (const s of target.moves) s.pp = Math.min(s.maxPP, s.pp + def.restorePP);
      this.addIconCallout(target.x, target.y, 'atk_up');
      parts.push(def.restorePP >= 50 ? '全招式 PP 完全回满' : `全招式恢复 ${def.restorePP} 点 PP`);
    }
    if (!attacker.isTrainer) {
      this.awardExp(
        attacker,
        this.scaleExpByLevel(attacker.level, this.activeEncounter?.recLevel ?? target.level, 22)
      );
    }
    return parts.length > 0 ? `${parts.join('，')}！` : `${target.name} 状态已恢复！`;
  }

  private applyMoveImpactAndBuildSummary(
    attacker: BattleUnit,
    move: TacticalMove,
    tx: number,
    ty: number,
    usedSlot?: { pp: number; maxPP: number }
  ): string {
    const aoe = computeAOETiles(attacker.x, attacker.y, tx, ty, move, this.tiles, this.arenaBounds);
    if (attacker.team === 'player' && !move.placeMine) {
      const foeHits = aoe.filter((c) => {
        const u = this.unitAt(c.x, c.y);
        return Boolean(u && u.team === 'enemy');
      }).length;
      this.campaign.habitProfile = ensureHabitProfile(this.campaign.habitProfile);
      recordPlayerMoveHabit(
        this.campaign.habitProfile,
        move,
        Math.abs(tx - attacker.x) + Math.abs(ty - attacker.y),
        this.turnNumber,
        foeHits
      );
    }
    let expEarned = 0;
    let triggeredPressure = false;
    const refRecLv = this.activeEncounter?.recLevel ?? attacker.level;
    const logs: string[] = [];

    // 0. Guerrilla Sapper Landmine Placement (`地雷战` — `埋设地雷`)
    if (move.placeMine) {
      const tCell = this.tiles[ty]?.[tx];
      if (tCell && !tCell.landmine && !this.unitAt(tx, ty)) {
        tCell.landmine = {
          team: attacker.team === 'enemy' ? 'enemy' : 'player',
          kind: 'blast',
        };
        this.audio.sfx('confirm');
        this.addCallout(tx, ty, '已暗埋地雷!', '#ffe468');
        logs.push(`在 (${tx},${ty}) 暗埋爆裂圆柑雷（敌方陆军踏入立爆破甲）`);
        if (!attacker.isTrainer) {
          this.awardExp(attacker, this.scaleExpByLevel(attacker.level, refRecLv, 20));
        }
      }
      return `${logs.join('；')}！`;
    }

    for (const cell of aoe) {
      const occ = this.unitAt(cell.x, cell.y);
      if (!occ) continue;

      const sameSide = (attacker.team === 'enemy') === (occ.team === 'enemy');

      if (!sameSide && occ.abilityId === 'pressure' && attacker.abilityId !== 'mold_breaker') {
        triggeredPressure = true;
      }

      // 1. Trainer / Ally Command Buffs (Strictly capped at +2 stages; never stacks infinitely!)
      if (move.allyBuff) {
        if (sameSide) {
          this.audio.sfx('heal');
          this.triggerUnitGesture(occ, 'cheer_hop');
          if (move.allyBuff === 'atk_spd') {
            const aOk = this.shiftUnitCombatStage(occ, 'atk', 1);
            const sOk = this.shiftUnitSpeedStage(occ, 1);
            logs.push(
              aOk || sOk
                ? `${occ.name} 攻击${aOk ? '+1层' : '(已满+2层)'}、速度${sOk ? '+1层' : '(已满+2层)'}`
                : `${occ.name} 的攻速均已达强化上限(+2层)`
            );
          } else if (move.allyBuff === 'atk') {
            logs.push(
              this.shiftUnitCombatStage(occ, 'atk', 1)
                ? `${occ.name} 的攻击提升1层(当前+${occ.atkStage}层)`
                : `${occ.name} 的攻击已达强化上限(+2层)`
            );
          } else if (move.allyBuff === 'spd') {
            logs.push(
              this.shiftUnitSpeedStage(occ, 1)
                ? `${occ.name} 的速度提升1层(行动提前)`
                : `${occ.name} 的速度已达强化上限(+2层)`
            );
          } else if (move.allyBuff === 'def') {
            logs.push(
              this.shiftUnitCombatStage(occ, 'def', 1)
                ? `${occ.name} 的防御提升1层(当前+${occ.defStage}层)`
                : `${occ.name} 的防御已达强化上限(+2层)`
            );
          }
          if (move.healPercent) {
            const gain = Math.max(3, Math.round((occ.maxHp * move.healPercent) / 100));
            occ.hp = Math.min(occ.maxHp, occ.hp + gain);
            this.addCallout(occ.x, occ.y, `+${gain}`, '#48d068');
            logs.push(`恢复 ${gain} HP`);
          }
          expEarned += this.scaleExpByLevel(attacker.level, refRecLv, 22);
        }
        continue;
      }

      // 2. Nostalgic Enemy Stat Debuff Moves (Strictly capped at -2 stages!)
      if (move.category === 'Status' && move.enemyDebuff) {
        if (!sameSide) {
          this.triggerUnitGesture(occ, 'shiver');
          if (occ.abilityId === 'clear_body' && attacker.abilityId !== 'mold_breaker') {
            this.audio.sfx('weakHit');
            logs.push(`${occ.name} 的【恒净之躯】免疫了能力下降`);
          } else if (move.enemyDebuff === 'atk') {
            this.audio.sfx('confirm');
            if (this.shiftUnitCombatStage(occ, 'atk', -1)) {
              logs.push(`${occ.name} 的攻击下降1层(当前${occ.atkStage}层)`);
              expEarned += this.scaleExpByLevel(attacker.level, occ.level, 18);
            } else {
              logs.push(`${occ.name} 的攻击已达削弱下限(-2层)`);
            }
          } else if (move.enemyDebuff === 'spd') {
            this.audio.sfx('confirm');
            if (this.shiftUnitSpeedStage(occ, -1)) {
              logs.push(`${occ.name} 的速度下降1层(行动推迟)`);
              expEarned += this.scaleExpByLevel(attacker.level, occ.level, 18);
            } else {
              logs.push(`${occ.name} 的速度已达削弱下限(-2层)`);
            }
          } else {
            this.audio.sfx('confirm');
            if (this.shiftUnitCombatStage(occ, 'def', -1)) {
              logs.push(`${occ.name} 的防御下降1层(当前${occ.defStage}层)`);
              expEarned += this.scaleExpByLevel(attacker.level, occ.level, 18);
            } else {
              logs.push(`${occ.name} 的防御已达削弱下限(-2层)`);
            }
          }
        }
        continue;
      }

      // 3. Direct Healing Moves (光合作用 / 治愈波动 / 急救喷雾)
      if (move.healPercent && move.category === 'Status') {
        if (sameSide) {
          this.triggerUnitGesture(occ, 'cheer_hop');
          const gain = Math.max(4, Math.round((occ.maxHp * move.healPercent) / 100));
          occ.hp = Math.min(occ.maxHp, occ.hp + gain);
          this.audio.sfx('heal');
          this.addCallout(occ.x, occ.y, `+${gain}`, '#48d068');
          logs.push(`${occ.name} 恢复了 ${gain} 点 HP`);
          expEarned += this.scaleExpByLevel(attacker.level, refRecLv, 24);
        }
        continue;
      }

      // 4. Self-Buff Moves (缩入壳中 / 铁壁+2 / 剑舞+2 / 冥想 — Strictly capped at +2 stages!)
      if (move.selfBuff) {
        if (occ.uid === attacker.uid) {
          this.triggerUnitGesture(attacker, 'cheer_hop');
          this.audio.sfx('heal');
          if (move.id === 'calm_mind') {
            const aOk = this.shiftUnitCombatStage(attacker, 'atk', 1);
            const dOk = this.shiftUnitCombatStage(attacker, 'def', 1);
            logs.push(
              aOk || dOk
                ? `${attacker.name} 的攻防提升了1层(上限+2层)`
                : `${attacker.name} 的攻防已达强化上限(+2层)`
            );
          } else if (move.selfBuff === 'atk2') {
            logs.push(
              this.shiftUnitCombatStage(attacker, 'atk', 2)
                ? `${attacker.name} 的攻击提升至 +${attacker.atkStage}层(已达上限)`
                : `${attacker.name} 的攻击已达强化上限(+2层)`
            );
          } else if (move.selfBuff === 'def2') {
            logs.push(
              this.shiftUnitCombatStage(attacker, 'def', 2)
                ? `${attacker.name} 的防御提升至 +${attacker.defStage}层(已达上限)`
                : `${attacker.name} 的防御已达强化上限(+2层)`
            );
          } else if (move.selfBuff === 'spd') {
            logs.push(
              this.shiftUnitSpeedStage(attacker, 2)
                ? `${attacker.name} 的速度大幅提升(上限+2层)`
                : `${attacker.name} 的速度已达强化上限(+2层)`
            );
          } else if (move.selfBuff === 'atk' || move.selfBuff === 'sp') {
            logs.push(
              this.shiftUnitCombatStage(attacker, 'atk', 1)
                ? `${attacker.name} 的攻击提升1层(当前+${attacker.atkStage}层)`
                : `${attacker.name} 的攻击已达强化上限(+2层)`
            );
          } else {
            logs.push(
              this.shiftUnitCombatStage(attacker, 'def', 1)
                ? `${attacker.name} 的防御提升1层(当前+${attacker.defStage}层)`
                : `${attacker.name} 的防御已达强化上限(+2层)`
            );
          }
          expEarned += this.scaleExpByLevel(attacker.level, refRecLv, 20);
        }
        continue;
      }

      // 5. Pure Status Moves (鬼火 / 催眠术 / 暗黑洞)
      if (move.category === 'Status' && move.inflictStatus) {
        if (!sameSide) {
          if (
            move.inflictStatus === 'sleep' &&
            occ.abilityId === 'inner_focus' &&
            attacker.abilityId !== 'mold_breaker'
          ) {
            this.audio.sfx('weakHit');
            logs.push(`${occ.name} 的特性【精神力】免疫了睡眠`);
            continue;
          }
          const chance = Math.min(
            1,
            (move.statusChance ?? 0.85) * (attacker.abilityId === 'serene_grace' ? 2 : 1)
          );
          if (Math.random() <= chance) {
            const stMsg = this.inflictStatusWithSynchronize(attacker, occ, move.inflictStatus);
            this.audio.sfx('superHit');
            if (stMsg) logs.push(stMsg);
            expEarned += this.scaleExpByLevel(attacker.level, occ.level, 22);
          } else {
            this.audio.sfx('weakHit');
            this.addCallout(occ.x, occ.y, 'MISS', '#a8b8d0');
            logs.push(`但是没有命中 ${occ.name}`);
          }
        }
        continue;
      }

      // Single-target moves never hit allies; Area-of-Effect moves (`ring / cross / diamond / line`) CAN cause tactical Friendly Fire!
      if (occ.uid === attacker.uid || (sameSide && move.aoe === 'single')) continue;
      const isSplash =
        move.aoe === 'ring'
          ? Math.abs(occ.x - attacker.x) + Math.abs(occ.y - attacker.y) > 1
          : move.aoe !== 'single' && (occ.x !== tx || occ.y !== ty);
      const pv = previewDamage(
        attacker,
        occ,
        move,
        this.tiles,
        attacker.x,
        attacker.y,
        false,
        false,
        this.units,
        isSplash
      );

      // 6. Type & Canonical Ability Immunities / Absorptions (Allies with Levitate/Flying/Water Absorb also immune-dodge or absorb friendly AOEs!)
      if (pv.typeTag === 'immune') {
        if (pv.absorbedHealPercent && pv.absorbedHealPercent > 0) {
          const gain = Math.max(3, Math.round((occ.maxHp * pv.absorbedHealPercent) / 100));
          occ.hp = Math.min(occ.maxHp, occ.hp + gain);
          this.audio.sfx('heal');
          const abName = getAbility(occ.abilityId).name;
          this.addCallout(occ.x, occ.y, `+${gain}`, '#48d068');
          logs.push(`${occ.name} 的【${abName}】吸收招式恢复了 ${gain} HP`);
        } else if (occ.abilityId === 'motor_drive' && move.type === 'Electric') {
          this.shiftUnitSpeedStage(occ, 1);
          this.audio.sfx('heal');
          logs.push(`${occ.name} 发动【电气引擎】免疫电击并提升速度`);
        } else if (occ.abilityId === 'flash_fire' && move.type === 'Fire') {
          this.shiftUnitCombatStage(occ, 'atk', 1);
          this.audio.sfx('heal');
          logs.push(`${occ.name} 发动【引火】吸收火焰并提升攻击`);
        } else if (sameSide) {
          this.addCallout(occ.x, occ.y, '免伤', '#98f0c0');
          logs.push(`友军 ${occ.name} 免疫了余波`);
        } else if (pv.abilityNote) {
          this.audio.sfx('weakHit');
          const abName = getAbility(occ.abilityId).name;
          this.addCallout(occ.x, occ.y, '0', '#98d8f8');
          logs.push(`${occ.name} 的特性【${abName}】令攻击无效`);
        } else {
          this.audio.sfx('weakHit');
          this.addCallout(occ.x, occ.y, '0', '#98d8f8');
          logs.push(`对 ${occ.name} 没有效果`);
        }
        continue;
      }

      // 7. Authentic Gen-4 Damage Execution (Sprite shows clean `-dmg` number, bottom box shows full breakdown!)
      const isCrit = move.fixedDamage ? false : Math.random() < pv.critChance;
      const critPv = isCrit
        ? previewDamage(
            attacker,
            occ,
            move,
            this.tiles,
            attacker.x,
            attacker.y,
            true,
            false,
            this.units,
            isSplash
          )
        : pv;
      let dmg = move.fixedDamage ? move.fixedDamage : Math.max(1, critPv.expectedDamage);
      const prevHp = occ.hp;

      // Grassroots Trio Brotherhood Grit (`草根三结义·同心死撑`): When standing near a sworn brother, endures 1 fatal blow at 1 HP!
      let triggeredBrotherGrit = false;
      if (
        prevHp > 1 &&
        dmg >= prevHp &&
        occ.bondGroup === 'grassroots_trio' &&
        !occ.gritUsed &&
        countGrassrootsBrothersNearby(occ, occ.x, occ.y, this.units) > 0
      ) {
        dmg = prevHp - 1;
        occ.gritUsed = true;
        triggeredBrotherGrit = true;
      }

      occ.hp = Math.max(0, occ.hp - dmg);
      occ.flashFrames = 16;
      occ.animState = 'hurt';
      occ.animTimer = 0.55;
      if (occ.hp <= 0) {
        this.enqueueDefeatRetreatIfEligible(occ);
      }
      this.triggerUnitGesture(
        occ,
        'recoil_back',
        Math.sign(attacker.x - occ.x),
        Math.sign(attacker.y - occ.y)
      );
      if (occ.team === 'enemy') occ.aiActivated = true;

      if (pv.typeTag === 'super' || isCrit) {
        this.audio.sfx('superHit');
        this.shakeTimer = 0.24;
      } else if (pv.typeTag === 'resist') {
        this.audio.sfx('weakHit');
      } else {
        this.audio.sfx('hit');
      }

      const tags: string[] = [];
      if (
        attacker.hp <= Math.ceil(attacker.maxHp / 3) &&
        ((attacker.abilityId === 'overgrow' && move.type === 'Grass') ||
          (attacker.abilityId === 'blaze' && move.type === 'Fire') ||
          (attacker.abilityId === 'torrent' && move.type === 'Water'))
      ) {
        tags.push(`${ABILITIES[attacker.abilityId].name}觉醒`);
      }
      if (isCrit) tags.push('会心一击');
      if (pv.isDoubleSuper) tags.push('四倍特克');
      else if (pv.typeTag === 'super') tags.push('克制');
      else if (pv.typeTag === 'resist') tags.push('抵抗');
      if (pv.isExecutionWindow && !pv.isDoubleSuper) tags.push('破绽处决');

      // Pure crisp numeric popup on sprite (-14 or -22!), ZERO overlapping sentences on characters!
      this.addCallout(
        occ.x,
        occ.y,
        `-${dmg}${isCrit || pv.typeTag === 'super' ? '!' : ''}`,
        pv.typeTag === 'super' || isCrit
          ? '#ffe458'
          : pv.typeTag === 'resist'
          ? '#b0c4de'
          : '#ffffff'
      );

      logs.push(
        sameSide
          ? `波及友军 ${occ.name} 误伤 ${dmg} 点 (HP ${prevHp}→${occ.hp})`
          : `${tags.length > 0 ? `${tags.join('·')}！` : ''}对 ${occ.name} 造成 ${dmg} 点伤害 (HP ${prevHp}→${occ.hp})`
      );
      if (triggeredBrotherGrit) {
        this.addCallout(occ.x, occ.y, '兄弟同心死撑1HP!', '#ffe868');
        logs.push(`${occ.name} 靠身旁结义兄弟支撑咬牙挺在 1 HP 未倒`);
      }

      // 8. Nostalgic Drain Moves (吸取 / 超级吸取 / 终极吸取 — drain only from enemies!)
      if (!sameSide && move.drainPercent && dmg > 0 && attacker.hp > 0 && attacker.hp < attacker.maxHp) {
        const drained = Math.max(2, Math.round((dmg * move.drainPercent) / 100));
        attacker.hp = Math.min(attacker.maxHp, attacker.hp + drained);
        this.addCallout(attacker.x, attacker.y, `+${drained}`, '#48d068');
        logs.push(`吸取恢复 ${drained} HP`);
      }

      // 9. Secondary Status Effect & Secondary Speed / Atk / Def Debuff
      if (!sameSide && occ.hp > 0 && move.inflictStatus && occ.status === 'none') {
        const effChance =
          (move.statusChance ?? 0.25) * (attacker.abilityId === 'serene_grace' ? 2 : 1);
        if (
          !(move.inflictStatus === 'sleep' && occ.abilityId === 'inner_focus') &&
          Math.random() < effChance
        ) {
          const stMsg = this.inflictStatusWithSynchronize(attacker, occ, move.inflictStatus);
          if (stMsg) logs.push(stMsg);
        }
      }
      if (occ.hp > 0 && move.enemyDebuff && !sameSide) {
        const debuffOk = Math.random() <= (move.debuffChance ?? 1);
        if (debuffOk && (occ.abilityId !== 'clear_body' || attacker.abilityId === 'mold_breaker')) {
          if (move.enemyDebuff === 'spd') {
            if (this.shiftUnitSpeedStage(occ, -1)) {
              logs.push(`${occ.name} 速度下降1层(行动推迟)`);
            }
          } else if (move.enemyDebuff === 'atk') {
            if (this.shiftUnitCombatStage(occ, 'atk', -1)) {
              logs.push(`${occ.name} 攻击下降1层`);
            }
          } else {
            if (this.shiftUnitCombatStage(occ, 'def', -1)) {
              logs.push(`${occ.name} 防御下降1层`);
            }
          }
        }
      }

      // 10. Contact Reactive Abilities (粗糙皮肤 Rough Skin / 静电 Static / 火焰之躯 Flame Body)
      const isContact =
        !sameSide &&
        move.category === 'Physical' &&
        Math.abs(attacker.x - occ.x) + Math.abs(attacker.y - occ.y) === 1;
      if (isContact && attacker.hp > 0 && !attacker.isTrainer) {
        if (occ.abilityId === 'rough_skin') {
          const recoil = Math.max(2, Math.round(attacker.maxHp / 8));
          attacker.hp = Math.max(1, attacker.hp - recoil);
          this.addCallout(attacker.x, attacker.y, `-${recoil}`, '#f08060');
          logs.push(`受【粗糙皮肤】反伤 ${recoil} HP`);
        } else if (
          occ.abilityId === 'static' &&
          attacker.status === 'none' &&
          !attacker.types.includes('Electric') &&
          Math.random() < 0.3
        ) {
          const oldEff = getEffectiveSpeed(attacker);
          attacker.status = 'paralyze';
          attacker.statusTurns = 3;
          const newEff = getEffectiveSpeed(attacker);
          attacker.wt = Math.max(4, Math.round(attacker.wt * (oldEff / newEff)));
          this.addIconCallout(attacker.x, attacker.y, 'paralyze');
          logs.push(`触碰【静电】陷入麻痹（速度减半）`);
        } else if (
          occ.abilityId === 'flame_body' &&
          attacker.status === 'none' &&
          !attacker.types.includes('Fire') &&
          Math.random() < 0.3
        ) {
          attacker.status = 'burn';
          attacker.statusTurns = 3;
          this.addIconCallout(attacker.x, attacker.y, 'burn');
          logs.push(`触碰【火焰之躯】陷入灼伤`);
        }
      }

      if (sameSide) {
        if (occ.hp <= 0) {
          logs.push(`${occ.name} 力竭退场`);
        }
      } else {
        if (occ.hp <= 0) {
          logs.push(`${occ.name} 倒下了`);
          expEarned += this.scaleExpByLevel(attacker.level, occ.level, 56);
        } else {
          expEarned += this.scaleExpByLevel(attacker.level, occ.level, 24);
          // 10b. 1-Tile Melee Counterattack (unless attacker used a `fast` priority move or is at range >= 2!)
          const postDist = Math.abs(attacker.x - occ.x) + Math.abs(attacker.y - occ.y);
          if (
            postDist === 1 &&
            move.aoe === 'single' &&
            move.priority !== 'fast' &&
            !occ.isTrainer &&
            occ.status !== 'sleep' &&
            attacker.hp > 0
          ) {
            const counterMv = getCounterBasicMove(occ);
            if (counterMv) {
              const rawCnt = previewDamage(occ, attacker, counterMv, this.tiles, occ.x, occ.y, false, true);
              if (rawCnt.typeTag !== 'immune' && rawCnt.expectedDamage > 0) {
                const cntDmg = Math.max(1, Math.round(rawCnt.expectedDamage * 0.5));
                occ.facing = facingFromDelta(attacker.x - occ.x, attacker.y - occ.y, occ.facing);
                attacker.hp = Math.max(1, attacker.hp - cntDmg);
                attacker.flashFrames = 10;
                this.addVFX(occ.x, occ.y, attacker.x, attacker.y, '#ffd878', 'slash', 0.38);
                this.addCallout(attacker.x, attacker.y, `-${cntDmg}`, '#ffb888');
                logs.push(`${occ.name} 近战反击造成 ${cntDmg} HP`);
              }
            }
          }
        }
      }
    }

    // 11. Pressure (压迫感) Extra PP Drain
    if (triggeredPressure && usedSlot && usedSlot.pp > 0) {
      usedSlot.pp = Math.max(0, usedSlot.pp - 1);
      logs.push('受敌方【压迫感】影响额外消耗 1 PP');
    }

    if (attacker.team === 'player' && !attacker.isTrainer && expEarned > 0 && attacker.hp > 0) {
      this.awardExp(attacker, expEarned);
    }

    return logs.length > 0 ? `${logs.join('；')}！` : '招式施展完毕！';
  }

  private inflictStatusWithSynchronize(
    attacker: BattleUnit,
    target: BattleUnit,
    status: BattleUnit['status']
  ): string | null {
    if (status === 'none') return null;
    // Canonical Pokémon Type Status Immunities!
    if (status === 'burn' && target.types.includes('Fire')) return null;
    if (status === 'paralyze' && target.types.includes('Electric')) return null;
    if (status === 'poison' && (target.types.includes('Poison') || target.types.includes('Steel'))) {
      return null;
    }

    const oldEff = getEffectiveSpeed(target);
    target.status = status;
    target.statusTurns = status === 'sleep' ? 2 : 3;
    if (status === 'paralyze') {
      const newEff = getEffectiveSpeed(target);
      target.wt = Math.max(4, Math.round(target.wt * (oldEff / newEff)));
    }
    this.addIconCallout(target.x, target.y, status);

    const mapDesc: Record<string, string> = {
      burn: '陷入灼伤（物攻下降）',
      paralyze: '陷入麻痹（速度减半）',
      poison: '陷入中毒',
      sleep: '陷入沉睡',
    };
    let msg = `${target.name} ${mapDesc[status] ?? '陷入异常状态'}`;

    // Canonical 【同步 Synchronize】 mirrors burn/paralyze/poison back onto attacker!
    if (
      target.abilityId === 'synchronize' &&
      status !== 'sleep' &&
      attacker.uid !== target.uid &&
      !attacker.isTrainer &&
      attacker.status === 'none'
    ) {
      const aOld = getEffectiveSpeed(attacker);
      attacker.status = status;
      attacker.statusTurns = 3;
      if (status === 'paralyze') {
        attacker.wt = Math.max(4, Math.round(attacker.wt * (aOld / getEffectiveSpeed(attacker))));
      }
      this.addIconCallout(attacker.x, attacker.y, status);
      msg += `，【同步】传染给了 ${attacker.name}`;
    }
    return msg;
  }

  /**
   * Awards EXP, levels up stats, unlocks progressive skills, AND immediately saves to persistent roster
   * so progress is NEVER lost even on Defeat or Retreat!
   */
  private awardExp(unit: BattleUnit, amount: number) {
    if (unit.isTrainer) return;
    const cap = getLevelCap(this.campaign.badges.length);
    if (unit.level >= cap) return;
    unit.exp += amount;

    while (unit.exp >= 100 && unit.level < cap) {
      unit.exp -= 100;
      const oldLv = unit.level;
      unit.level++;

      const prevMax = unit.maxHp;
      const st = calcScaledStats(unit.speciesId, unit.level);
      unit.maxHp = st.maxHp;
      unit.hp = Math.min(unit.maxHp, unit.hp + Math.max(2, st.maxHp - prevMax));
      unit.atk = st.atk;
      unit.def = st.def;
      unit.spAtk = st.spAtk;
      unit.spDef = st.spDef;
      unit.spd = st.spd;
      this.addCallout(unit.x, unit.y, `Lv.${unit.level} 升级!`, '#58d8f8');

      const newlyLearned = getNewlyLearnedMoves(unit.speciesId, oldLv, unit.level);
      for (const mId of newlyLearned) {
        const alreadyKnown = unit.moves.some((s) => s.moveId === mId);
        const alreadyQueued = this.pendingMoveLearns.some(
          (p) => p.unit.uid === unit.uid && p.newMoveId === mId
        );
        if (!alreadyKnown && !alreadyQueued) {
          const mv = getMove(mId);
          if (unit.moves.length < 4) {
            unit.moves.push({ moveId: mId, pp: mv.maxPP, maxPP: mv.maxPP });
            this.audio.sfx('catchSuccess');
            this.addVFX(unit.x, unit.y, unit.x, unit.y, '#f8e058', 'burst');
            this.addCallout(unit.x, unit.y, `领悟【${mv.name}】!`, '#f8e058');
            this.learnedMovesSummary.push({
              unitName: unit.name,
              level: unit.level,
              moveName: mv.name,
              type: mv.type,
            });
            this.callbacks.onToast(
              `【${unit.name}】升到了 Lv.${unit.level}，学会了新招式【${mv.name}】！`
            );
          } else {
            // 4 slots full -> NEVER auto-overwrite! Queue manual GBA Move-Replacement choice!
            this.pendingMoveLearns.push({
              unit,
              newMoveId: mId,
              levelLearned: unit.level,
            });
            this.addCallout(unit.x, unit.y, `可学【${mv.name}】!`, '#ffe868');
          }
        }
      }

      // Full evolutionary growth unlocked for all companions (including Grassroots Trio `阿憨/阿鸣/阿土`!)
      const sp = SPECIES[unit.speciesId];
      const lvEvo = sp.evolutions?.find((e) => e.level !== undefined && unit.level >= e.level);
      if (lvEvo && !this.evolveQueue.some((q) => q.unit.uid === unit.uid)) {
        this.evolveQueue.push({ unit, fromId: unit.speciesId, toId: lvEvo.toSpeciesId });
      }
    }

    syncUnitProgressToRoster(this.campaign, unit);
  }

  private startNextEvolution(afterAction: 'finish_turn' | 'ai_turn' | 'victory_summary') {
    const next = this.evolveQueue.shift();
    if (!next) {
      if (afterAction === 'victory_summary') {
        this.mode = 'victory_summary';
        this.callbacks.onUIUpdate();
      } else if (afterAction === 'finish_turn') {
        this.completeActiveUnitTurn();
      } else {
        this.mode = 'ai_turn';
        this.callbacks.onUIUpdate();
      }
      return;
    }
    this.resumeAfterEvolve = afterAction;
    assets.preloadSpecies([SPECIES[next.toId].dexNo]);
    this.activeEvolve = { ...next, timer: 0 };
    this.audio.sfx('evolve');
    this.mode = 'evolve_anim';
    this.callbacks.onUIUpdate();
  }

  private updateEvolveAnim(dt: number) {
    if (!this.activeEvolve) return;
    const prev = this.activeEvolve.timer < 1.5;
    this.activeEvolve.timer += dt;
    if (prev && this.activeEvolve.timer >= 1.5) this.callbacks.onUIUpdate();

    if (this.activeEvolve.timer >= 2.6) {
      const { unit, fromId, toId } = this.activeEvolve;
      const newSp = SPECIES[toId];
      const oldSp = SPECIES[fromId];

      const oldSpName = SPECIES[unit.speciesId]?.name ?? '';
      unit.speciesId = toId;
      unit.dexNo = newSp.dexNo;
      unit.name =
        oldSpName && unit.name.includes(oldSpName)
          ? unit.name.replace(oldSpName, newSp.name)
          : newSp.name;
      unit.abilityId = newSp.abilityId;
      unit.types = [...newSp.types];
      unit.moveMode = newSp.moveMode;
      unit.moveRange = newSp.moveRange;
      unit.jump = newSp.jump;

      const st = calcScaledStats(toId, unit.level);
      unit.maxHp = st.maxHp;
      unit.hp = st.maxHp;
      unit.atk = st.atk;
      unit.def = st.def;
      unit.spAtk = st.spAtk;
      unit.spDef = st.spDef;
      unit.spd = st.spd;

      const oldPrePool = new Set(
        (oldSp?.levelMoves ?? []).filter((m) => m.lv <= unit.level).map((m) => m.id)
      );
      const evoNewIds = newSp.levelMoves
        .filter((m) => m.lv <= unit.level && !oldPrePool.has(m.id))
        .map((m) => m.id);

      for (const mId of evoNewIds) {
        if (
          unit.moves.some((s) => s.moveId === mId) ||
          this.pendingMoveLearns.some((p) => p.unit.uid === unit.uid && p.newMoveId === mId)
        ) {
          continue;
        }
        const m = getMove(mId);
        if (unit.moves.length < 4) {
          unit.moves.push({ moveId: mId, pp: m.maxPP, maxPP: m.maxPP });
          this.learnedMovesSummary.push({
            unitName: unit.name,
            level: unit.level,
            moveName: m.name,
            type: m.type,
          });
        } else {
          this.pendingMoveLearns.push({
            unit,
            newMoveId: mId,
            levelLearned: unit.level,
          });
        }
      }

      const rp = this.campaign.roster.find((r) => r.uid === unit.rosterUid);
      if (rp) {
        rp.level = unit.level;
        rp.exp = unit.exp;
        evolveRosterMember(this.campaign, rp, toId, true);
        syncUnitProgressToRoster(this.campaign, unit);
      }

      this.activeEvolve = null;
      if (this.evolveQueue.length > 0) {
        this.startNextEvolution(this.resumeAfterEvolve);
      } else if (this.pendingMoveLearns.length > 0) {
        this.startNextMoveLearn(this.resumeAfterEvolve);
      } else if (this.resumeAfterEvolve === 'victory_summary') {
        this.mode = 'victory_summary';
        this.callbacks.onUIUpdate();
      } else if (this.resumeAfterEvolve === 'finish_turn') {
        this.completeActiveUnitTurn();
      } else {
        this.advanceToNextInitiativeTurn(false);
      }
    }
  }

  private startNextMoveLearn(afterAction: 'finish_turn' | 'ai_turn' | 'victory_summary') {
    const next = this.pendingMoveLearns.shift();
    if (!next) {
      this.activeMoveLearn = null;
      if (afterAction === 'victory_summary') {
        this.mode = 'victory_summary';
        this.callbacks.onUIUpdate();
      } else if (afterAction === 'finish_turn') {
        this.completeActiveUnitTurn();
      } else {
        this.advanceToNextInitiativeTurn(false);
      }
      return;
    }
    if (next.unit.moves.some((s) => s.moveId === next.newMoveId)) {
      this.startNextMoveLearn(afterAction);
      return;
    }
    if (next.unit.moves.length < 4) {
      const mv = getMove(next.newMoveId);
      next.unit.moves.push({ moveId: next.newMoveId, pp: mv.maxPP, maxPP: mv.maxPP });
      syncUnitProgressToRoster(this.campaign, next.unit);
      this.startNextMoveLearn(afterAction);
      return;
    }
    this.resumeAfterMoveLearn = afterAction;
    this.activeMoveLearn = {
      unit: next.unit,
      newMoveId: next.newMoveId,
      levelLearned: next.levelLearned,
      cursorIdx: 0,
    };
    this.audio.sfx('confirm');
    this.mode = 'move_learn';
    this.callbacks.onUIUpdate();
  }

  public confirmMoveLearnChoice(choiceIdx: number) {
    if (!this.activeMoveLearn) return;
    const { unit, newMoveId, levelLearned } = this.activeMoveLearn;
    const newMv = getMove(newMoveId);

    if (choiceIdx >= 0 && choiceIdx < unit.moves.length) {
      const oldMv = getMove(unit.moves[choiceIdx].moveId);
      unit.moves[choiceIdx] = {
        moveId: newMoveId,
        pp: newMv.maxPP,
        maxPP: newMv.maxPP,
      };
      syncUnitProgressToRoster(this.campaign, unit);
      this.audio.sfx('catchSuccess');
      this.addVFX(unit.x, unit.y, unit.x, unit.y, '#f8e058', 'burst');
      this.addCallout(unit.x, unit.y, `习得【${newMv.name}】!`, '#f8e058');
      this.learnedMovesSummary.push({
        unitName: unit.name,
        level: levelLearned,
        moveName: newMv.name,
        type: newMv.type,
      });
      this.callbacks.onToast(
        `1、2、空！【${unit.name}】忘记了【${oldMv.name}】，学会了【${newMv.name}】！`
      );
    } else {
      syncUnitProgressToRoster(this.campaign, unit);
      this.audio.sfx('cancel');
      this.callbacks.onToast(
        `【${unit.name}】放弃学习【${newMv.name}】（随时可找回忆爷爷免费回忆）！`
      );
    }

    this.activeMoveLearn = null;
    this.startNextMoveLearn(this.resumeAfterMoveLearn);
  }

  private updateAITurn(dt: number) {
    this.aiDelay -= dt * this.gameSpeed;
    if (this.aiDelay > 0) return;

    // SubPhase B: Spotlight pause finished -> Now walk step-by-step along full path!
    if (this.aiPendingDecision && this.aiPendingDecision.subPhase === 'spotlight') {
      const { actor, dec } = this.aiPendingDecision;
      this.beginPathWalk(actor, dec.path, () => {
        actor.moved = true;
        actor.facing = dec.endFacing;
        this.cursorX = actor.x;
        this.cursorY = actor.y;
        this.focusCameraOnCoord(actor.x, actor.y, false);
        // Pause 0.34s after arriving at tile so player clearly sees enemy's position before it attacks!
        this.aiPendingDecision = { actor, dec, subPhase: 'post_walk' };
        this.aiDelay = 0.34;
        this.mode = 'ai_turn';
        this.callbacks.onUIUpdate();
      });
      return;
    }

    // SubPhase C: Post-walk settle finished -> Announce & execute enemy/ally Move!
    if (this.aiPendingDecision && this.aiPendingDecision.subPhase === 'post_walk') {
      const { actor, dec } = this.aiPendingDecision;
      this.aiPendingDecision = null;
      actor.acted = true;

      if (dec.actionType === 'move' && dec.moveSlotIndex !== undefined) {
        const slot = actor.moves[dec.moveSlotIndex];
        if (slot && slot.pp > 0) {
          slot.pp--;
          this.activeCombatPresentation = null;
          this.beginMoveSequence(
            actor,
            getMove(slot.moveId),
            dec.targetX ?? actor.x,
            dec.targetY ?? actor.y,
            'ai_turn',
            slot
          );
          return;
        }
      }

      this.activeCombatPresentation = null;
      actor.wt += getActionRecoveryWT(actor, 'wait');
      this.activeUnit = null;
      this.advanceToNextInitiativeTurn(false);
      return;
    }

    // SubPhase A: Pick next AI unit in queue!
    while (this.aiQueue.length > 0 && this.aiQueue[0].hp <= 0) {
      this.aiQueue.shift();
    }

    if (this.aiQueue.length === 0) {
      this.activeUnit = null;
      this.activeCombatPresentation = null;
      this.advanceToNextInitiativeTurn(false);
      return;
    }

    const actor = this.aiQueue.shift()!;
    const dec = decideUnitTurn(
      actor,
      this.tiles,
      this.units,
      getMove,
      this.arenaBounds,
      this.turnNumber,
      actor.team === 'enemy' ? this.enemyPhaseFocusCounts : undefined,
      this.getEnemyObjectivePushGoal(),
      this.getActiveEnemyTactic(),
      this.activeCounterPlan?.aiMod
    );

    if (dec.path.length <= 1 && dec.actionType === 'wait') {
      actor.moved = true;
      actor.acted = true;
      actor.facing = dec.endFacing;
      actor.wt += getBaseTurnWT(actor);
      this.advanceToNextInitiativeTurn(false);
      return;
    }

    // Spotlight camera on acting enemy/ally for 0.42s BEFORE it starts walking!
    this.activeUnit = actor;
    this.cursorX = actor.x;
    this.cursorY = actor.y;
    if (dec.destX !== actor.x || dec.destY !== actor.y) {
      actor.facing = facingFromDelta(dec.destX - actor.x, dec.destY - actor.y, actor.facing);
    } else if (dec.targetX !== undefined && dec.targetY !== undefined) {
      actor.facing = facingFromDelta(dec.targetX - actor.x, dec.targetY - actor.y, actor.facing);
    }
    this.triggerUnitGesture(actor, 'talk_hop');
    this.focusCameraOnCoord(actor.x, actor.y, false);
    this.activeCombatPresentation = {
      kind: 'ai_spotlight',
      attacker: actor,
      tx: dec.destX,
      ty: dec.destY,
      afterAction: 'ai_turn',
      stage: 'windup',
      timer: 0.42,
      headline: `${this.formatUnitSidePrefix(actor)} (Lv.${actor.level}) 开始行动！`,
      detailLine:
        dec.actionType === 'move' && dec.moveSlotIndex !== undefined
          ? '正在抢占阵位准备出招……'
          : '正在向我方阵线推进……',
      impactApplied: false,
    };
    this.aiPendingDecision = { actor, dec, subPhase: 'spotlight' };
    this.aiDelay = 0.42;
    this.callbacks.onUIUpdate();
  }

  private getEnemyObjectivePushGoal(): { x: number; y: number } | undefined {
    const dz = this.activeEncounter?.objective?.defendZone;
    if (dz) {
      return {
        x: Math.round((dz.minX + dz.maxX) * 0.5),
        y: Math.round((dz.minY + dz.maxY) * 0.5),
      };
    }
    return undefined;
  }

  private triggerEncounterVictory(): boolean {
    if (!this.activeEncounter) return false;
    const enc = this.activeEncounter;
    const isFirstClear = !this.campaign.clearedEncounters.includes(enc.id);

    for (const u of this.units) {
      if (u.team === 'player' && !u.isTrainer && u.rosterUid) {
        this.awardExp(u, this.scaleExpByLevel(u.level, enc.recLevel, 30));
      }
    }
    this.syncAllPlayerUnitsToRoster();
    this.clearAllBattlefieldMines();

    if (isFirstClear) {
      this.campaign.clearedEncounters.push(enc.id);
      if (enc.joinRewards && enc.joinRewards.length > 0) {
        this.joinedCompanionsSummary = [...enc.joinRewards];
        for (const jr of enc.joinRewards) {
          recruitStoryPokemon(this.campaign, jr.speciesId, jr.level, {
            nickname: jr.nickname,
            companionId: jr.companionId,
            bondGroup: jr.bondGroup,
            bio: jr.bio,
            bonusMoves: jr.bonusMoves,
          });
        }
      }
    }

    if (enc.badgeReward && !this.campaign.badges.includes(enc.badgeReward.name)) {
      this.campaign.badges.push(enc.badgeReward.name);
      this.earnedBadge = enc.badgeReward.name;
    }

    this.lootDrops = [];
    for (const d of enc.drops) {
      const cnt = d.min + Math.floor(Math.random() * (d.max - d.min + 1));
      if (cnt > 0) {
        addItem(this.campaign, d.itemId, cnt);
        this.lootDrops.push({ itemId: d.itemId, count: cnt });
      }
    }

    saveStore.save(this.campaign);
    this.audio.sfx('victory');

    const proceedToVictorySummary = () => {
      if (this.evolveQueue.length > 0) {
        this.startNextEvolution('victory_summary');
      } else if (this.pendingMoveLearns.length > 0) {
        this.startNextMoveLearn('victory_summary');
      } else {
        this.mode = 'victory_summary';
        this.callbacks.onUIUpdate();
      }
    };

    if (enc.victoryDialogue.length > 0) {
      this.playDialogue(enc.victoryDialogue, proceedToVictorySummary);
    } else {
      proceedToVictorySummary();
    }
    return true;
  }

  private enqueueDefeatRetreatIfEligible(unit: BattleUnit) {
    if (this.worldPhase !== 'tactical_battle') return;
    if (unit.retreatQuotePlayed || !shouldPlayDefeatRetreatQuote(unit)) return;
    unit.retreatQuotePlayed = true;
    unit.retreatPending = true;
    unit.animState = 'hurt';
    unit.animTimer = 2.0;
    this.pendingRetreatQueue.push(unit);
  }

  /**
   * When all enemy Pokémon are wiped out and no reserve wave remains, any surviving
   * Enemy Trainer Commanders are forced to withdraw — queue their retreat quotes too!
   */
  private enqueueForcedEnemyCommanderRetreats() {
    if (this.worldPhase !== 'tactical_battle' || !this.activeEncounter) return;
    const aliveEnemyMons = this.units.filter(
      (u) => u.team === 'enemy' && !u.isTrainer && u.hp > 0
    );
    if (aliveEnemyMons.length > 0) return;

    const hasPendingEnemyWave = Boolean(
      this.activeEncounter.midEvents?.some(
        (m) =>
          !this.triggeredMidTurns.has(m.turn) &&
          (m.spawns ?? []).some((s) => (s.team ?? 'enemy') === 'enemy')
      )
    );
    if (hasPendingEnemyWave) return;

    const aliveEnemyTrainers = this.units.filter(
      (u) => u.team === 'enemy' && u.isTrainer && u.hp > 0
    );
    for (const et of aliveEnemyTrainers) {
      et.hp = 0;
      this.enqueueDefeatRetreatIfEligible(et);
    }
  }

  private playPendingRetreatQuotes(onAllDone: () => void) {
    const nextFallen = this.pendingRetreatQueue.shift();
    if (!nextFallen) {
      onAllDone();
      return;
    }

    nextFallen.animState = 'hurt';
    nextFallen.animTimer = 2.0;
    const retreatLine = buildUnitDefeatRetreatLine(nextFallen, this.units, this.campaign);

    this.playDialogue([retreatLine], () => {
      nextFallen.retreatPending = false;
      nextFallen.retreatFadeTimer = 0.44;
      nextFallen.flashFrames = 12;
      this.audio.sfx('cancel');
      this.addVFX(
        nextFallen.x,
        nextFallen.y,
        nextFallen.x,
        nextFallen.y,
        nextFallen.team === 'enemy' ? '#ffa078' : '#88e0ff',
        'burst',
        0.44
      );
      this.addCallout(
        nextFallen.x,
        nextFallen.y,
        nextFallen.team === 'enemy' ? `${nextFallen.name} 败退!` : `${nextFallen.name} 退场!`,
        nextFallen.team === 'enemy' ? '#ffd878' : '#98ecff'
      );

      if (this.pendingRetreatQueue.length > 0) {
        this.playPendingRetreatQuotes(onAllDone);
      } else {
        // Hold 0.38s so the player watches the unit flicker and dissolve off the map before next event!
        this.mode = 'action_anim';
        this.retreatDissolveHold = { timer: 0.38, onDone: onAllDone };
        this.callbacks.onUIUpdate();
      }
    });
  }

  private checkVictoryOrDefeat(): boolean {
    const heroAlive = this.units.some((u) => u.isHeroLeader && u.hp > 0);
    const playerMonsAlive = this.units.some(
      (u) => u.team === 'player' && !u.isTrainer && u.hp > 0
    );

    if (!heroAlive || (!playerMonsAlive && this.escapedCount === 0)) {
      this.clearAllBattlefieldMines();
      this.syncAllPlayerUnitsToRoster();
      this.defeatReason = !heroAlive
        ? '主将体力耗尽，残部护送主将暂时退回营地休整（已获经验与等级100%保留）。'
        : '出战伙伴全部力竭倒下，暂时退回营地重整旗鼓（已获经验与等级100%保留）。';
      this.mode = 'defeat';
      this.audio.sfx('cancel');
      this.callbacks.onUIUpdate();
      return true;
    }

    const obj = this.activeEncounter?.objective;

    // 1. VIP Rescue / Protection Failure Check (`小星` or `瓢太` fallen!)
    const fallenVip = this.units.find((u) => u.isVipRescue && u.hp <= 0);
    if (fallenVip) {
      this.clearAllBattlefieldMines();
      this.syncAllPlayerUnitsToRoster();
      this.defeatReason = `护卫/救援目标【${fallenVip.name}】在战火中倒下，战役失利！（已获经验与等级100%保留）`;
      this.mode = 'defeat';
      this.audio.sfx('cancel');
      this.callbacks.onUIUpdate();
      return true;
    }

    // 2. Hold-the-Line Breach Check (`惨烈阻击战` — Enemy breached defended village line!)
    if (obj?.kind === 'defend_turns' && obj.defendZone) {
      const dz = obj.defendZone;
      const breached = this.units.some(
        (u) =>
          u.team === 'enemy' &&
          u.hp > 0 &&
          u.x >= dz.minX &&
          u.x <= dz.maxX &&
          u.y >= dz.minY &&
          u.y <= dz.maxY
      );
      if (breached) {
        this.clearAllBattlefieldMines();
        this.syncAllPlayerUnitsToRoster();
        this.defeatReason = '银河突击队突破了后方守护防线！（已保留全队等级经验，可重新布防阻击）';
        this.mode = 'defeat';
        this.audio.sfx('cancel');
        this.callbacks.onUIUpdate();
        return true;
      }
    }

    // 3. Fighting Retreat Victory Check (`保存实力的战略撤退` — Hero + required comrades reached Escape Zone!)
    if (obj?.kind === 'escape' && obj.escapeZone) {
      const ez = obj.escapeZone;
      const heroOnEscape =
        this.heroUnit.hp > 0 &&
        this.heroUnit.x >= ez.minX &&
        this.heroUnit.x <= ez.maxX &&
        this.heroUnit.y >= ez.minY &&
        this.heroUnit.y <= ez.maxY;
      const remainingFieldCompanions = this.units.filter(
        (u) => u.team === 'player' && !u.isTrainer && u.hp > 0 && !u.hiddenInCutscene
      );
      const minNeed = obj.minEscapeCount ?? 2;
      if (heroOnEscape && (this.escapedCount >= minNeed || remainingFieldCompanions.length === 0)) {
        return this.triggerEncounterVictory();
      }
    }

    // 4. Summit / Fortress Gate Seize Victory Check (`破将夺旗` — Must defeat stronghold Boss AND seize the banner tile!)
    if (obj?.kind === 'seize' && obj.seizeTile) {
      const st = obj.seizeTile;
      const seized = this.units.some(
        (u) => u.team === 'player' && u.hp > 0 && !u.hiddenInCutscene && u.x === st.x && u.y === st.y
      );
      if (seized) {
        const gateBossAlive = this.units.some(
          (u) => u.team === 'enemy' && u.isBoss && u.hp > 0 && !u.hiddenInCutscene
        );
        if (!gateBossAlive) {
          return this.triggerEncounterVictory();
        }
        this.showBattleNotice(
          '城塞总旗仍受守将护持！',
          '须先击破敌军守城主将，方可占领总旗收复阵地！',
          2.6
        );
      }
    }

    // 5. Surgical Commander Assassination Victory Check (`斩首破阵` — Defeat designated enemy commander/core!)
    if (obj?.kind === 'assassinate' && obj.targetBossKey) {
      const targetBoss = this.units.find((u) => u.uid === obj.targetBossKey);
      if (targetBoss && targetBoss.hp <= 0) {
        return this.triggerEncounterVictory();
      }
    }

    const aliveEnemyMons = this.units.filter(
      (u) => u.team === 'enemy' && !u.isTrainer && u.hp > 0
    );
    const pendingEnemyWave = this.activeEncounter?.midEvents
      ?.filter(
        (m) =>
          !this.triggeredMidTurns.has(m.turn) &&
          (m.spawns ?? []).some((s) => (s.team ?? 'enemy') === 'enemy')
      )
      .sort((a, b) => a.turn - b.turn)[0];

    // If the vanguard is wiped out early while reserve echelons are still en route, immediately advance the next wave (zero skipped waves, zero empty turns!)
    if (aliveEnemyMons.length === 0 && pendingEnemyWave) {
      this.triggeredMidTurns.add(pendingEnemyWave.turn);
      const curDiff = this.campaign.difficulty ?? 'standard';
      (pendingEnemyWave.spawns ?? []).forEach((sp, idx) => {
        const spawned = spawnStageBattleUnit(sp, 90 + idx, curDiff);
        if (this.unitAt(spawned.x, spawned.y)) {
          const offsets = [
            [1, 0], [-1, 0], [0, 1], [0, -1],
            [1, 1], [-1, 1], [1, -1], [-1, -1], [2, 0], [-2, 0],
          ];
          for (const [ox, oy] of offsets) {
            const tx = spawned.x + ox;
            const ty = spawned.y + oy;
            if (
              this.arenaBounds &&
              tx >= this.arenaBounds.minX &&
              tx <= this.arenaBounds.maxX &&
              ty >= this.arenaBounds.minY &&
              ty <= this.arenaBounds.maxY &&
              !this.unitAt(tx, ty) &&
              this.tiles[ty]?.[tx] &&
              isTilePassable(spawned, this.tiles[ty][tx])
            ) {
              spawned.x = tx;
              spawned.y = ty;
              spawned.renderX = tx;
              spawned.renderY = ty;
              break;
            }
          }
        }
        spawned.hideOverheadBar = false;
        spawned.wt = Math.round(getBaseTurnWT(spawned) * 0.45);
        this.units.push(spawned);
      });
      this.showBattleNotice(
        '敌军后继梯队紧急压上！',
        '前锋溃败惊动了敌军预备队，新一批增援已提前驰援进入战场！',
        2.6
      );
      return false;
    }

    const aliveEnemyTrainers = this.units.filter(
      (u) => u.team === 'enemy' && u.isTrainer && u.hp > 0
    );
    if (aliveEnemyMons.length === 0 && aliveEnemyTrainers.length > 0) {
      for (const et of aliveEnemyTrainers) {
        et.hp = 0;
        this.addCallout(et.x, et.y, `${et.name} 败退撤离!`, '#f8e058');
      }
    }

    const enemiesAlive = this.units.some((u) => u.team === 'enemy' && u.hp > 0);
    if (!enemiesAlive && this.activeEncounter) {
      return this.triggerEncounterVictory();
    }

    return false;
  }

  public render(ctx: CanvasRenderingContext2D) {
    const W = this.canvas.width;
    const H = this.canvas.height;
    ctx.fillStyle =
      this.currentMap.weather === 'distortion_void'
        ? '#121024'
        : this.currentMap.weather === 'blizzard'
        ? '#1e2c38'
        : '#18281c';
    ctx.fillRect(0, 0, W, H);

    const z = this.cam.zoom;
    const ts = Math.round(NDS_TILE_SIZE * z);

    const minX = Math.max(0, Math.floor(this.cam.focusX - W / ts - 3));
    const maxX = Math.min(this.mapW - 1, Math.ceil(this.cam.focusX + W / ts + 3));
    const minY = Math.max(0, Math.floor(this.cam.focusY - H / ts - 4));
    const maxY = Math.min(this.mapH - 1, Math.ceil(this.cam.focusY + H / ts + 5));

    const aoeSet = new Set<string>();
    const targetSet = new Set<string>();
    if (this.worldPhase === 'tactical_battle') {
      if (this.mode === 'skill_target' && this.activeUnit && this.selectedMove) {
        for (const t of this.targetableTiles) targetSet.add(`${t.x},${t.y}`);
        if (targetSet.has(`${this.cursorX},${this.cursorY}`)) {
          const blast = computeAOETiles(
            this.activeUnit.x,
            this.activeUnit.y,
            this.cursorX,
            this.cursorY,
            this.selectedMove,
            this.tiles,
            this.arenaBounds
          );
          for (const b of blast) aoeSet.add(`${b.x},${b.y}`);
        }
      } else if (this.mode === 'item_target') {
        for (const t of this.targetableTiles) targetSet.add(`${t.x},${t.y}`);
      }
    }

    const ab = this.arenaBounds;

    // PASS 1: Unified-Pixel 1:1 Square NDS Ground, Autotile Borders, Cliff Walls, Puzzle Switches & Overlays
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const cell = this.tiles[y][x];
        const { sx, sy } = worldToScreenNDS(x, y, cell.height, W, H, this.cam, this.tiles);
        const key = `${x},${y}`;

        let hl: NDSTileHighlight | undefined;
        const obj = this.worldPhase === 'tactical_battle' ? this.activeEncounter?.objective : undefined;
        const inDefZone =
          obj?.defendZone &&
          x >= obj.defendZone.minX &&
          x <= obj.defendZone.maxX &&
          y >= obj.defendZone.minY &&
          y <= obj.defendZone.maxY;
        const inEscZone =
          obj?.escapeZone &&
          x >= obj.escapeZone.minX &&
          x <= obj.escapeZone.maxX &&
          y >= obj.escapeZone.minY &&
          y <= obj.escapeZone.maxY;
        const isSeizeTile = obj?.seizeTile && x === obj.seizeTile.x && y === obj.seizeTile.y;
        const assassinateUnit =
          obj?.kind === 'assassinate' && obj.targetBossKey
            ? this.units.find((u) => u.uid === obj.targetBossKey && u.hp > 0)
            : undefined;
        const isAssassinateTile =
          assassinateUnit && assassinateUnit.x === x && assassinateUnit.y === y;

        if (aoeSet.has(key)) hl = 'aoe';
        else if (
          this.worldPhase === 'tactical_battle' &&
          this.activeUnit &&
          Math.round(this.activeUnit.renderX ?? this.activeUnit.x) === x &&
          Math.round(this.activeUnit.renderY ?? this.activeUnit.y) === y &&
          (this.mode === 'ai_turn' || this.mode === 'action_anim' || this.mode === 'action_menu' || this.mode === 'skill_select')
        ) {
          hl = 'actor_spot';
        } else if (targetSet.has(key)) hl = 'target';
        else if (isSeizeTile) hl = 'seize_tile';
        else if (isAssassinateTile) hl = 'assassinate_target';
        else if (inEscZone) hl = 'escape_zone';
        else if (inDefZone) hl = 'defend_zone';
        else if (this.mode === 'move_select' && this.movableMap.has(key)) hl = 'move';
        else if (this.enemyThreatTiles.has(key)) hl = 'threat';
        else if (
          ab &&
          x >= ab.minX &&
          x <= ab.maxX &&
          y >= ab.minY &&
          y <= ab.maxY
        ) {
          hl = x === ab.minX || x === ab.maxX || y === ab.minY || y === ab.maxY ? 'arena_border' : 'arena_grid';
        }

        drawNDSTile(ctx, sx, sy, x, y, this.tiles, this.cam, this.tick, hl);

        // Subtle Tactical Frontline Perimeter Warning when Hero walks within 5 tiles of the active engagement line!
        if (
          this.worldPhase === 'free_roam' &&
          this.warEngagementFrontRim.has(key) &&
          Math.abs(this.heroUnit.x - x) + Math.abs(this.heroUnit.y - y) <= 5
        ) {
          const pulse = 0.55 + 0.35 * Math.sin(this.tick * 5.2);
          ctx.save();
          ctx.fillStyle = `rgba(224, 72, 48, ${0.18 * pulse})`;
          ctx.fillRect(sx + 3, sy + 3, ts - 6, ts - 6);
          ctx.strokeStyle = `rgba(255, 216, 88, ${0.75 * pulse})`;
          ctx.lineWidth = 2;
          ctx.setLineDash([6, 4]);
          ctx.strokeRect(sx + 4, sy + 4, ts - 8, ts - 8);
          ctx.restore();
        }

        if (
          x === this.cursorX &&
          y === this.cursorY &&
          (this.worldPhase === 'tactical_battle' || this.input.pointer.moved)
        ) {
          drawNDSCursor(ctx, sx, sy, this.cam, this.tick);
        }
      }
    }

    // PASS 2: Depth-Sorted War Fortifications, Camps, Trees, Boulders & Large 4-Directional Characters/Pokémon!
    // Collect active unit & cursor coordinates so ANY foreground tree/tent/gatehouse automatically fades (`X-Ray Cutaway`)
    // whenever a Pokémon or character stands behind it — ZERO occlusion anywhere on the battlefield!
    const rearFocusCoords: { x: number; y: number }[] = [];
    for (const u of this.units) {
      const isRetreatVisible = Boolean(
        u.retreatPending || (u.retreatFadeTimer && u.retreatFadeTimer > 0)
      );
      if ((u.hp <= 0 && !isRetreatVisible) || u.hiddenInCutscene) continue;
      if (u.retreatPending) {
        u.animState = 'hurt';
      }
      rearFocusCoords.push({
        x: Math.round(u.renderX ?? u.x),
        y: Math.round(u.renderY ?? u.y),
      });
    }
    if (this.worldPhase === 'tactical_battle') {
      rearFocusCoords.push({ x: this.cursorX, y: this.cursorY });
    }

    interface RenderSpriteItem {
      sortY: number;
      order: number;
      draw: () => void;
    }
    const renderQueue: RenderSpriteItem[] = [];

    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const cell = this.tiles[y][x];
        const barInfo = this.worldPhase === 'free_roam' ? this.warBarricadeTiles.get(`${x},${y}`) : undefined;
        if (barInfo && !cell.deco && !cell.buildingFootprint && !cell.pushBoulder) {
          const { sx, sy } = worldToScreenNDS(x, y, cell.height, W, H, this.cam, this.tiles);
          renderQueue.push({
            sortY: y,
            order: 0,
            draw: () => {
              drawNDSProp(
                ctx,
                'fence_h',
                Math.round(sx + ts * 0.5),
                Math.round(sy + ts * 0.92),
                this.cam
              );
              if (
                barInfo.kind === 'portal' ||
                Math.abs(this.heroUnit.x - x) + Math.abs(this.heroUnit.y - y) <= 4
              ) {
                ctx.save();
                ctx.font = '20px "GBAPixel12", monospace';
                ctx.textAlign = 'center';
                const tag = barInfo.kind === 'portal' ? '【封锁哨卡】' : '【战地拒马】';
                ctx.fillStyle = 'rgba(20, 16, 14, 0.82)';
                ctx.fillRect(Math.round(sx + ts * 0.5 - 56), Math.round(sy + 2), 112, 22);
                ctx.strokeStyle = '#d8a848';
                ctx.lineWidth = 1.5;
                ctx.strokeRect(Math.round(sx + ts * 0.5 - 56), Math.round(sy + 2), 112, 22);
                ctx.fillStyle = '#ffd878';
                ctx.fillText(tag, Math.round(sx + ts * 0.5), Math.round(sy + 19));
                ctx.restore();
              }
            },
          });
        }
        if (cell.pushBoulder) {
          const { sx, sy } = worldToScreenNDS(x, y, cell.height, W, H, this.cam, this.tiles);
          renderQueue.push({
            sortY: y,
            order: 0,
            draw: () =>
              drawNDSProp(
                ctx,
                'boulder',
                Math.round(sx + ts * 0.5),
                Math.round(sy + ts * 0.92),
                this.cam
              ),
          });
        } else if (cell.deco && !cell.buildingFootprint) {
          const { sx, sy } = worldToScreenNDS(x, y, cell.height, W, H, this.cam, this.tiles);
          const canOcclude =
            cell.deco !== 'item_ball' && cell.deco !== 'flowerbed' && cell.deco !== 'wood_bridge';
          const propAlpha =
            canOcclude &&
            rearFocusCoords.some(
              (pt) => pt.y >= y - 2 && pt.y < y && Math.abs(pt.x - x) <= 1
            )
              ? 0.36
              : 1.0;
          renderQueue.push({
            sortY: y,
            order: 0,
            draw: () =>
              drawNDSProp(
                ctx,
                cell.deco!,
                Math.round(sx + ts * 0.5),
                Math.round(sy + ts * 0.92),
                this.cam,
                propAlpha
              ),
          });
        }
      }
    }

    for (const mb of this.multiBuildings) {
      const frontRow = mb.by + mb.fh - 1;
      if (
        frontRow < minY - 4 ||
        mb.by > maxY + 3 ||
        mb.bx + mb.fw < minX - 3 ||
        mb.bx > maxX + 3
      ) {
        continue;
      }
      const baseH = this.tiles[frontRow]?.[mb.bx]?.height ?? 1;
      const leftTop = worldToScreenNDS(mb.bx, frontRow, baseH, W, H, this.cam, this.tiles);
      const centerX = Math.round(leftTop.sx + mb.fw * ts * 0.5);
      const bottomY = Math.round(leftTop.sy + ts * 0.95);
      const bldgAlpha = rearFocusCoords.some(
        (pt) =>
          pt.y >= mb.by - 2 &&
          pt.y <= frontRow &&
          pt.x >= mb.bx - 1 &&
          pt.x <= mb.bx + mb.fw
      )
        ? 0.38
        : 1.0;
      renderQueue.push({
        sortY: frontRow,
        order: 0,
        draw: () => drawNDSProp(ctx, mb.deco, centerX, bottomY, this.cam, bldgAlpha),
      });
    }

    // Build stationary grid lookup for Anti-Occlusion Diorama Stagger + X-Ray Cutaway!
    const stationaryAt = new Map<string, BattleUnit>();
    if (this.worldPhase === 'tactical_battle') {
      for (const u of this.units) {
        if (u.hp > 0 && !u.hiddenInCutscene && u.animState !== 'walk') {
          stationaryAt.set(`${u.x},${u.y}`, u);
        }
      }
    }
    const focusRearUnit =
      this.worldPhase === 'tactical_battle'
        ? this.unitAt(this.cursorX, this.cursorY) ?? this.activeUnit ?? this.turnOriginUnit
        : null;

    for (const u of this.units) {
      const isRetreatVisible = Boolean(
        u.retreatPending || (u.retreatFadeTimer && u.retreatFadeTimer > 0)
      );
      if ((u.hp <= 0 && !isRetreatVisible) || u.hiddenInCutscene) continue;
      if (u.retreatPending) {
        u.animState = 'hurt';
      }
      const isCutsceneWalking = this.cutsceneWalks.some((cw) => cw.unit.uid === u.uid);
      const isInterpolating =
        isCutsceneWalking ||
        (this.mode === 'unit_walking' && this.activeUnit?.uid === u.uid) ||
        (this.mode === 'roam_walking' && (u.uid === this.heroUnit.uid || u.uid === 'roam_follower'));
      const rx = isInterpolating ? (u.renderX ?? u.x) : u.x;
      const ry = isInterpolating ? (u.renderY ?? u.y) : u.y;
      if (rx < minX - 2 || rx > maxX + 2 || ry < minY - 2 || ry > maxY + 2) continue;

      const rh = isInterpolating
        ? (u.renderH ?? this.tiles[u.y]?.[u.x]?.height ?? 1)
        : (this.tiles[u.y]?.[u.x]?.height ?? 1);
      const { sx, sy } = worldToScreenNDS(rx, ry, rh, W, H, this.cam, this.tiles);
      const arc = u.jumpArc ?? 0;
      const onWater = this.tiles[Math.round(ry)]?.[Math.round(rx)]?.terrain === 'water';

      // Anti-occlusion lateral stagger when two units occupy (x, y) and (x, y±1) so both full bodies peek out side-by-side!
      let offsetPxX = 0;
      let occludeAlpha = 1;
      if (this.worldPhase === 'tactical_battle' && !isInterpolating) {
        const hasNorth = stationaryAt.has(`${u.x},${u.y - 1}`);
        const hasSouth = stationaryAt.has(`${u.x},${u.y + 1}`);
        if (hasNorth || hasSouth) {
          offsetPxX = (u.y % 2 === 0 ? -9 : 9) * z;
        }
        // X-Ray Cutaway: if this unit stands directly in front of the player's inspected/active/target unit, go translucent!
        if (
          focusRearUnit &&
          focusRearUnit.uid !== u.uid &&
          u.x === focusRearUnit.x &&
          u.y === focusRearUnit.y + 1
        ) {
          occludeAlpha = 0.48;
        }
      }
      if (u.retreatFadeTimer && u.retreatFadeTimer > 0) {
        const ratio = Math.max(0, Math.min(1, u.retreatFadeTimer / 0.44));
        const flicker = Math.floor(u.retreatFadeTimer * 30) % 2 === 0 ? 0.96 : 0.34;
        occludeAlpha *= ratio * flicker;
      } else if (u.retreatPending) {
        occludeAlpha *= 0.88;
      }
      const isCurrentTurn =
        this.worldPhase === 'tactical_battle' &&
        (this.turnOriginUnit?.uid === u.uid || this.activeUnit?.uid === u.uid);
      const isTimelineHovered =
        this.worldPhase === 'tactical_battle' && this.timelineHoverUid === u.uid;

      renderQueue.push({
        sortY: ry,
        order: 1,
        draw: () => {
          if (onWater && this.worldPhase === 'free_roam') {
            ctx.fillStyle = '#3898e0';
            ctx.fillRect(Math.round(sx + ts * 0.2), Math.round(sy + ts * 0.68), Math.round(ts * 0.6), Math.round(ts * 0.2));
            ctx.strokeStyle = '#c8f4ff';
            ctx.lineWidth = 2;
            ctx.strokeRect(Math.round(sx + ts * 0.18), Math.round(sy + ts * 0.66), Math.round(ts * 0.64), Math.round(ts * 0.24));
          }
          drawNDSUnit(ctx, u, sx, sy, arc, this.cam, this.tick, {
            isCurrentTurn,
            isTimelineHovered,
            isSpeaking: this.mode === 'dialogue' && this.activeSpeakerUid === u.uid,
            occludeAlpha,
            offsetPxX,
          });
        },
      });
    }

    renderQueue.sort((a, b) => a.sortY - b.sortY || a.order - b.order);
    for (const item of renderQueue) {
      item.draw();
    }

    // PASS 3: Crisp GBA Pixel-Art Elemental Skill & Summon VFX
    const px = Math.max(3, Math.round(ts / 24));
    for (const v of this.vfxs) {
      const h = this.tiles[v.gy]?.[v.gx]?.height ?? 1;
      const pt = worldToScreenNDS(v.gx, v.gy, h, W, H, this.cam, this.tiles);
      const sx = Math.round(pt.sx + ts * 0.5);
      const sy = Math.round(pt.sy + ts * 0.45);

      const fh = this.tiles[v.fromY]?.[v.fromX]?.height ?? 1;
      const fpt = worldToScreenNDS(v.fromX, v.fromY, fh, W, H, this.cam, this.tiles);
      const fx = Math.round(fpt.sx + ts * 0.5);
      const fy = Math.round(fpt.sy + ts * 0.42);

      const prog = Math.max(0, Math.min(1, 1 - v.timer / v.maxTimer));
      const travelP = Math.min(1, prog * 1.45);
      const curX = Math.round(fx + (sx - fx) * travelP);
      const curY = Math.round(fy + (sy - fy) * travelP);

      ctx.save();
      ctx.imageSmoothingEnabled = false;

      if (v.style === 'summon_beam') {
        const arcY = curY - Math.round(Math.sin(travelP * Math.PI) * 44);
        ctx.fillStyle = '#283038';
        ctx.fillRect(curX - px * 2, arcY - px * 2, px * 4, px * 4);
        ctx.fillStyle = '#ff5848';
        ctx.fillRect(curX - px, arcY - px, px * 2, px * 1);
        ctx.fillStyle = '#f8f8f8';
        ctx.fillRect(curX - px, arcY, px * 2, px * 1);
        if (travelP >= 0.85) {
          const burst = Math.round((prog - 0.5) * 32);
          ctx.fillStyle = '#fff8b8';
          ctx.fillRect(sx - burst, sy - burst, burst * 2, burst * 2);
        }
      } else if (v.style === 'fire') {
        // Pixel Fireball traveling + rising pixel embers on impact!
        const r = px * 3;
        ctx.fillStyle = '#d83820';
        ctx.fillRect(curX - r, curY - r, r * 2, r * 2);
        ctx.fillStyle = '#f89828';
        ctx.fillRect(curX - r + px, curY - r + px, (r - px) * 2, (r - px) * 2);
        ctx.fillStyle = '#fff080';
        ctx.fillRect(curX - px, curY - px, px * 2, px * 2);
        if (prog > 0.45) {
          for (let i = 0; i < 6; i++) {
            const ang = (i / 6) * Math.PI * 2 + prog * 4;
            const ex = Math.round(sx + Math.cos(ang) * prog * 28);
            const ey = Math.round(sy + Math.sin(ang) * prog * 18 - prog * 24);
            ctx.fillStyle = i % 2 === 0 ? '#ff6028' : '#ffe048';
            ctx.fillRect(ex - px, ey - px, px * 2, px * 2);
          }
        }
      } else if (v.style === 'water' || v.style === 'ice') {
        const isIce = v.style === 'ice';
        for (let i = 0; i < 5; i++) {
          const lag = Math.max(0, Math.min(1, travelP - i * 0.1));
          const bx = Math.round(fx + (sx - fx) * lag + Math.sin(prog * 14 + i) * 8);
          const by = Math.round(fy + (sy - fy) * lag + Math.cos(prog * 14 + i) * 6);
          ctx.fillStyle = isIce ? '#70d8f8' : '#3090f0';
          ctx.fillRect(bx - px * 2, by - px * 2, px * 4, px * 4);
          ctx.fillStyle = '#e8f8ff';
          ctx.fillRect(bx - px, by - px, px * 2, px * 2);
        }
      } else if (v.style === 'grass') {
        for (let i = 0; i < 5; i++) {
          const lag = Math.max(0, Math.min(1, travelP - i * 0.11));
          const lx = Math.round(fx + (sx - fx) * lag + Math.cos(prog * 16 + i * 1.4) * 14);
          const ly = Math.round(fy + (sy - fy) * lag + Math.sin(prog * 16 + i * 1.4) * 10);
          ctx.fillStyle = '#207830';
          ctx.fillRect(lx - px * 2, ly - px, px * 4, px * 2);
          ctx.fillStyle = '#68e060';
          ctx.fillRect(lx - px, ly - px * 2, px * 2, px * 3);
        }
      } else if (v.style === 'rock') {
        const rise = Math.sin(prog * Math.PI);
        for (let i = -1; i <= 1; i++) {
          const rx = sx + i * px * 5;
          const ry = Math.round(sy + 14 - rise * (26 - Math.abs(i) * 8));
          ctx.fillStyle = '#382818';
          ctx.fillRect(rx - px * 2 - 2, ry - px * 2 - 2, px * 4 + 4, px * 4 + 4);
          ctx.fillStyle = '#b08858';
          ctx.fillRect(rx - px * 2, ry - px * 2, px * 4, px * 4);
          ctx.fillStyle = '#e0c090';
          ctx.fillRect(rx - px * 2, ry - px * 2, px * 2, px * 2);
        }
      } else if (v.style === 'bolt') {
        // Stepped pixel lightning bolt from sky!
        const zig = [
          [sx - px * 3, sy - px * 36],
          [sx + px * 2, sy - px * 24],
          [sx - px * 2, sy - px * 16],
          [sx + px * 3, sy - px * 7],
          [sx, sy + px * 2],
        ];
        ctx.strokeStyle = '#283038';
        ctx.lineWidth = px * 3;
        ctx.beginPath();
        zig.forEach(([zx, zy], idx) => (idx === 0 ? ctx.moveTo(zx, zy) : ctx.lineTo(zx, zy)));
        ctx.stroke();
        ctx.strokeStyle = prog % 0.2 < 0.1 ? '#fff8a0' : '#f8d028';
        ctx.lineWidth = px * 1.6;
        ctx.stroke();
      } else if (v.style === 'beam') {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = px * 4 * (1 - prog * 0.4);
        ctx.beginPath();
        ctx.moveTo(fx, fy);
        ctx.lineTo(curX, curY);
        ctx.stroke();
        ctx.strokeStyle = v.color;
        ctx.lineWidth = px * 2;
        ctx.stroke();
      } else if (v.style === 'slash') {
        // Classic GBA 3-Claw Pixel Slash across target!
        const span = Math.round(28 * Math.min(1, prog * 1.8));
        for (let k = -1; k <= 1; k++) {
          const ox = k * px * 3;
          for (let s = -span; s <= span; s += px) {
            const pxX = Math.round(sx + s + ox);
            const pxY = Math.round(sy + s * 0.75 - ox * 0.5);
            ctx.fillStyle = '#202830';
            ctx.fillRect(pxX - 1, pxY - 1, px + 2, px + 2);
            ctx.fillStyle = k === 0 ? '#fff8c0' : v.color;
            ctx.fillRect(pxX, pxY, px, px);
          }
        }
      } else if (v.style === 'status_wave') {
        const rad = Math.round(10 + prog * 34);
        ctx.strokeStyle = v.color;
        ctx.lineWidth = px;
        ctx.strokeRect(sx - rad, sy - Math.round(rad * 0.7), rad * 2, Math.round(rad * 1.4));
      } else {
        const rad = Math.round(12 + prog * 30);
        ctx.strokeStyle = '#202830';
        ctx.lineWidth = px + 2;
        ctx.strokeRect(sx - rad, sy - rad, rad * 2, rad * 2);
        ctx.strokeStyle = v.color;
        ctx.lineWidth = px;
        ctx.strokeRect(sx - rad, sy - rad, rad * 2, rad * 2);
      }
      ctx.restore();
    }

    // PASS 3.5: Regional GBA/NDS Pixel Weather & Historical War-Chronicle Patina Overlay
    drawNDSWeatherOverlay(ctx, this.currentMap.weather, W, H, this.tick);
    drawWarChroniclePatina(ctx, W, H, this.currentMap.weather);

    // PASS 4: Crisp GBA Pixel Stat Arrows (`▲▲` / `▼▼`), Status Symbols & Pure Damage/Heal Numbers!
    for (const c of this.callouts) {
      const pt = worldToScreenNDS(c.gx, c.gy, c.gh, W, H, this.cam, this.tiles);
      const sx = Math.round(pt.sx + ts * 0.5);

      if (c.icon) {
        const isDown = c.icon.endsWith('_down');
        const sy = Math.round(pt.sy + ts * 0.24 + (isDown ? c.risePx * 0.7 : -c.risePx * 0.8));
        const u = Math.max(2, Math.round(2.5 * z));

        const drawPixelChevron = (cx: number, cy: number, up: boolean, fill: string) => {
          // 7x4 stepped pixel chevron with 1u black outline
          const rows = up ? [1, 3, 5, 7] : [7, 5, 3, 1];
          ctx.fillStyle = '#101820';
          rows.forEach((w, rIdx) => {
            const half = Math.floor(w / 2);
            ctx.fillRect(cx - (half + 1) * u, cy + (rIdx - 1) * u, (w + 2) * u, u * 3);
          });
          ctx.fillStyle = fill;
          rows.forEach((w, rIdx) => {
            const half = Math.floor(w / 2);
            ctx.fillRect(cx - half * u, cy + rIdx * u, w * u, u);
          });
        };

        if (c.icon === 'atk_up' || c.icon === 'def_up' || c.icon === 'spd_up') {
          const col = c.icon === 'atk_up' ? '#ff9828' : c.icon === 'def_up' ? '#48d0ff' : '#58f478';
          drawPixelChevron(sx - u * 4, sy, true, col);
          drawPixelChevron(sx + u * 5, sy - u * 3, true, col);
        } else if (c.icon === 'atk_down' || c.icon === 'def_down' || c.icon === 'spd_down') {
          const col = c.icon === 'spd_down' ? '#58c8ff' : '#8878ff';
          drawPixelChevron(sx - u * 4, sy, false, col);
          drawPixelChevron(sx + u * 5, sy + u * 3, false, col);
        } else if (c.icon === 'paralyze') {
          // Crisp pixel lightning bolt icon
          ctx.fillStyle = '#101820';
          ctx.fillRect(sx - u * 3, sy - u * 4, u * 7, u * 9);
          ctx.fillStyle = '#ffe030';
          ctx.fillRect(sx, sy - u * 3, u * 3, u * 2);
          ctx.fillRect(sx - u * 2, sy - u, u * 4, u * 2);
          ctx.fillRect(sx - u, sy + u, u * 3, u * 3);
        } else if (c.icon === 'burn') {
          ctx.fillStyle = '#101820';
          ctx.fillRect(sx - u * 3, sy - u * 3, u * 7, u * 8);
          ctx.fillStyle = '#ff5020';
          ctx.fillRect(sx - u * 2, sy - u, u * 5, u * 5);
          ctx.fillStyle = '#ffe048';
          ctx.fillRect(sx - u, sy, u * 3, u * 3);
        } else if (c.icon === 'poison') {
          ctx.fillStyle = '#101820';
          ctx.fillRect(sx - u * 4, sy - u * 3, u * 9, u * 7);
          ctx.fillStyle = '#c858f8';
          ctx.fillRect(sx - u * 3, sy - u * 2, u * 3, u * 3);
          ctx.fillRect(sx + u, sy, u * 3, u * 3);
        } else if (c.icon === 'sleep' || c.icon === 'wake') {
          const zTxt = c.icon === 'sleep' ? 'Zzz' : '!';
          ctx.font = '24px "GBAPixel12", monospace';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#101820';
          ctx.fillText(zTxt, sx + 2, sy + 2);
          ctx.fillStyle = c.icon === 'sleep' ? '#88d8ff' : '#ffe858';
          ctx.fillText(zTxt, sx, sy);
        }
        continue;
      }

      if (!c.text) continue;
      const sy = Math.round(pt.sy - 8 - c.risePx);
      ctx.font = '24px "GBAPixel12", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#101820';
      ctx.fillText(c.text, sx + 2, sy + 2);
      ctx.fillText(c.text, sx - 2, sy);
      ctx.fillText(c.text, sx + 2, sy);
      ctx.fillText(c.text, sx, sy + 2);
      ctx.fillText(c.text, sx, sy - 2);
      ctx.fillStyle = c.color;
      ctx.fillText(c.text, sx, sy);
    }

    // PASS 5: GBA/NDS Cinematic Battle-Entry Venetian War-Shutters, Chapter Plaque & Portal Ink-Curtain Wipe!
    this.renderCinematicTransitions(ctx, W, H);
  }

  private renderCinematicTransitions(ctx: CanvasRenderingContext2D, W: number, H: number) {
    if (this.encounterTransition) {
      const tr = this.encounterTransition;
      ctx.save();

      if (tr.phase === 'alert') {
        const p = 1 - Math.max(0, tr.timer / tr.maxTimer);
        // Classic GBA dual encounter flash on initial sentry spotting!
        if (p < 0.16 || (p > 0.24 && p < 0.36)) {
          ctx.fillStyle = 'rgba(255, 244, 210, 0.48)';
          ctx.fillRect(0, 0, W, H);
        }
        // Subtle crimson vignette tightening focus onto the confrontation
        const grd = ctx.createRadialGradient(W * 0.5, H * 0.5, H * 0.22, W * 0.5, H * 0.5, W * 0.72);
        grd.addColorStop(0, 'rgba(0,0,0,0)');
        grd.addColorStop(1, `rgba(28, 10, 12, ${0.55 * p})`);
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, W, H);
      } else {
        const rawP = 1 - Math.max(0, tr.timer / tr.maxTimer);
        // cover = 0 -> 1 during shutter_close (hold full at end), 1 -> 0 during deploy_open!
        const cover =
          tr.phase === 'shutter_close'
            ? Math.min(1, rawP * 1.35)
            : Math.max(0, 1 - Math.max(0, (rawP - 0.14) / 0.86));

        const numSlats = 8;
        const slatH = Math.ceil(H / numSlats);
        for (let i = 0; i < numSlats; i++) {
          const y0 = i * slatH;
          const slideW = Math.ceil(W * cover);
          const fromLeft = i % 2 === 0;
          const sx = fromLeft ? 0 : W - slideW;

          ctx.fillStyle = i % 2 === 0 ? '#141a28' : '#1b2234';
          ctx.fillRect(sx, y0, slideW, slatH + 1);

          // Weathered bronze-gold trim edge along each sliding iron war-shutter slat
          ctx.fillStyle = '#c8a24a';
          ctx.fillRect(sx, y0, slideW, 3);
          if (slideW > 6) {
            const leadX = fromLeft ? sx + slideW - 6 : sx;
            ctx.fillStyle = '#f0cf70';
            ctx.fillRect(leadX, y0, 6, slatH);
          }
        }

        // Emblazon Bronze & Crimson Chapter Battle Plaque while shutters cover center!
        const plaqueAlpha =
          tr.phase === 'shutter_close'
            ? Math.max(0, Math.min(1, (rawP - 0.25) / 0.35))
            : Math.max(0, Math.min(1, 1 - rawP * 1.85));
        if (plaqueAlpha > 0.02) {
          ctx.globalAlpha = plaqueAlpha;
          const pw = Math.min(680, W - 48);
          const ph = 158;
          const px = Math.round((W - pw) * 0.5);
          const py = Math.round((H - ph) * 0.5);

          ctx.fillStyle = 'rgba(12, 16, 28, 0.96)';
          ctx.fillRect(px, py, pw, ph);
          ctx.strokeStyle = '#d8b458';
          ctx.lineWidth = 4;
          ctx.strokeRect(px, py, pw, ph);
          ctx.strokeStyle = '#6c2420';
          ctx.lineWidth = 2;
          ctx.strokeRect(px + 7, py + 7, pw - 14, ph - 14);

          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.font = '24px "GBAPixel12", monospace';
          ctx.fillStyle = '#ffd868';
          ctx.fillText(`◆  ${tr.enc.chapterLabel}  ◆`, Math.round(W * 0.5), py + 34);

          ctx.font = '44px "GBAPixel14", "GBAPixel12", monospace';
          ctx.fillStyle = '#0c1018';
          ctx.fillText(`【 ${tr.enc.name} 】`, Math.round(W * 0.5) + 3, py + 84 + 3);
          ctx.fillStyle = '#fff6dc';
          ctx.fillText(`【 ${tr.enc.name} 】`, Math.round(W * 0.5), py + 84);

          ctx.font = '24px "GBAPixel12", monospace';
          ctx.fillStyle = '#98e8c0';
          const objTitle = tr.enc.objective?.title ?? '击破敌军主力';
          ctx.fillText(
            `作战目标：${objTitle}   ·   推荐等级 Lv.${tr.enc.recLevel}`,
            Math.round(W * 0.5),
            py + 128
          );
        }
      }

      ctx.restore();
    }

    if (this.screenFade) {
      const sf = this.screenFade;
      const p = 1 - Math.max(0, sf.timer / sf.maxTimer);
      const alpha = sf.phase === 'fade_out' ? Math.min(1, p) : Math.max(0, 1 - p);
      if (alpha > 0.01) {
        ctx.save();
        ctx.fillStyle = `rgba(12, 16, 26, ${alpha.toFixed(3)})`;
        ctx.fillRect(0, 0, W, H);
        if (sf.title && alpha > 0.45) {
          ctx.globalAlpha = Math.min(1, (alpha - 0.45) / 0.45);
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.font = '36px "GBAPixel12", monospace';
          ctx.fillStyle = '#ffd868';
          ctx.fillText(`◆  ${sf.title}  ◆`, Math.round(W * 0.5), Math.round(H * 0.5));
        }
        ctx.restore();
      }
    }
  }
}

/**
 * Fullscreen Live NDS 2.5D Title Screen Showcase (Twinleaf Town & Lake Verity Shrine!)
 */
let titleNDSTiles: TileCell[][] | null = null;
let titleNDSUnits: BattleUnit[] | null = null;

export function renderTitleOpenWorldShowcase(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  tick: number
) {
  if (!titleNDSTiles) {
    preloadNDSTileset();
    const mw = 24;
    const mh = 16;
    titleNDSTiles = Array.from({ length: mh }, (_, y) =>
      Array.from({ length: mw }, (_, x) => {
        if (y >= 11 && x <= 8) return { terrain: 'water', height: 0 };
        if (x >= 9 && x <= 10 && y >= 11 && y <= 12) return { terrain: 'bridge', height: 1 };
        if (y <= 5 && (x <= 5 || x >= 18)) return { terrain: 'rock', height: 3 };
        if (y <= 6 && (x <= 6 || x >= 17)) return { terrain: 'rock', height: 2 };
        if (y >= 7 && y <= 9 && x >= 5 && x <= 18) return { terrain: 'town_floor', height: 1 };
        if (y <= 5 && x >= 8 && x <= 16) return { terrain: 'ruin', height: 2 };
        if (y === 6 && x >= 11 && x <= 13) return { terrain: 'stairs', height: 2 };
        if ((x + y) % 4 === 0 && y >= 10) return { terrain: 'tall_grass', height: 1 };
        return { terrain: 'grass', height: 1 };
      })
    );

    titleNDSUnits = [
      spawnStageBattleUnit({ isTrainer: true, trainerId: 'lucas', speciesId: 'chimchar', level: 10, x: 10, y: 8, facing: 2, team: 'ally' }, 1),
      spawnStageBattleUnit({ isTrainer: true, trainerId: 'dawn', speciesId: 'piplup', level: 10, x: 13, y: 8, facing: 2, team: 'ally' }, 2),
      spawnStageBattleUnit({ isTrainer: true, trainerId: 'barry', speciesId: 'starly', level: 10, x: 15, y: 8, facing: 3, team: 'ally' }, 3),
      spawnStageBattleUnit({ speciesId: 'chimchar', level: 5, x: 9, y: 8, facing: 2, team: 'ally' }, 4),
      spawnStageBattleUnit({ speciesId: 'turtwig', level: 5, x: 11, y: 9, facing: 2, team: 'ally' }, 5),
      spawnStageBattleUnit({ speciesId: 'piplup', level: 5, x: 14, y: 8, facing: 2, team: 'ally' }, 6),
      spawnStageBattleUnit({ isTrainer: true, trainerId: 'cynthia', speciesId: 'garchomp', level: 42, x: 11, y: 4, facing: 2, team: 'ally' }, 7),
      spawnStageBattleUnit({ speciesId: 'garchomp', level: 42, x: 12, y: 4, facing: 2, team: 'ally', isBoss: true }, 8),
      spawnStageBattleUnit({ speciesId: 'giratina', level: 43, x: 14, y: 3, facing: 2, team: 'enemy', isBoss: true }, 9),
    ];
    for (const u of titleNDSUnits) u.hideOverheadBar = true;
  }

  ctx.fillStyle = '#18281c';
  ctx.fillRect(0, 0, W, H);

  const cam: NDSCamera = {
    focusX: 11.8 + Math.sin(tick * 0.25) * 0.55,
    focusY: 7.2,
    panOffsetX: 0,
    panOffsetY: 0,
    zoom: 1.08,
    shakeX: 0,
    shakeY: 0,
  };
  const ts = Math.round(NDS_TILE_SIZE * cam.zoom);

  for (let y = 0; y < titleNDSTiles.length; y++) {
    for (let x = 0; x < titleNDSTiles[0].length; x++) {
      const cell = titleNDSTiles[y][x];
      const { sx, sy } = worldToScreenNDS(x, y, cell.height, W, H, cam, titleNDSTiles);
      drawNDSTile(ctx, sx, sy, x, y, titleNDSTiles, cam, tick);
    }
  }

  const props: [number, number, PropType][] = [
    [6, 6, 'house_pink'],
    [17, 6, 'pokecenter'],
    [12, 2, 'ruin_temple'],
    [3, 3, 'rock_peak'],
    [20, 3, 'rock_peak'],
    [4, 5, 'boulder'],
    [19, 5, 'boulder'],
    [2, 9, 'tree_oak'],
    [3, 10, 'fence_h'],
    [21, 9, 'tree_oak'],
    [20, 12, 'tree_maple_gold'],
    [8, 7, 'street_lamp'],
    [15, 7, 'signpost'],
  ];

  const queue: { y: number; fn: () => void }[] = [];
  for (const [px, py, deco] of props) {
    const h = titleNDSTiles[py][px].height;
    const { sx, sy } = worldToScreenNDS(px, py, h, W, H, cam, titleNDSTiles);
    queue.push({
      y: py,
      fn: () => drawNDSProp(ctx, deco, Math.round(sx + ts * 0.5), Math.round(sy + ts * 0.95), cam),
    });
  }
  for (const u of titleNDSUnits ?? []) {
    const h = titleNDSTiles[u.y][u.x].height;
    const { sx, sy } = worldToScreenNDS(u.x, u.y, h, W, H, cam, titleNDSTiles);
    queue.push({
      y: u.y + 0.01,
      fn: () => drawNDSUnit(ctx, u, sx, sy, 0, cam, tick),
    });
  }
  queue.sort((a, b) => a.y - b.y);
  for (const q of queue) q.fn();
  drawWarChroniclePatina(ctx, W, H, 'clear');
}
