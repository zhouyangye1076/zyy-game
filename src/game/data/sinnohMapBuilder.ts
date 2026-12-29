import { EnemyTacticMode } from '../../tactics/ai';
import { ArenaBounds, Facing, PropType, TerrainType, TileCell, UnitArchetype, UnitEmote } from '../../tactics/types';
import type { CutsceneGesture } from '../companionStage';
import { UnitSpawnSpec } from '../state';

export type WeatherType =
  | 'clear'
  | 'snow_flurry'
  | 'lake_mist'
  | 'petal_wind'
  | 'forest_dapple'
  | 'ash_embers'
  | 'marsh_rain'
  | 'blizzard'
  | 'distortion_void';

export interface DialogueChoiceDef {
  label: string;
  flagId: string;
  battleEffect?: 'morale_def' | 'guerrilla_mine' | 'resolve_atk';
  followUp: StoryDialogueLine[];
}

export interface StoryDialogueLine {
  charId: string;
  speakerName?: string;
  pokemonDexPortrait?: number;
  narration?: boolean;
  chapterTitle?: string;
  choices?: DialogueChoiceDef[];
  side: 'left' | 'right';
  text: string;
  focusActor?: string;
  moveActor?: { actor: string; x: number; y: number; facing?: Facing };
  emote?: { actor: string; mark: UnitEmote };
  gesture?: CutsceneGesture;
  summonActors?: { thrower: string; targets: string[] };
}

export interface CompanionEventRecruit {
  speciesId: string;
  nickname: string;
  companionId: string;
  bondGroup?: 'grassroots_trio';
  bio: string;
  bonusMoves?: string[];
  level: number;
  x: number;
  y: number;
  facing?: Facing;
}

export interface StoryBattleShock {
  /** Specific enemy `actorKey`s whose shields shatter; if `allBosses` is true, hits all living enemy bosses! */
  targetActorKeys?: string[];
  allBosses?: boolean;
  hpDropPercent?: number;
  defStageDrop?: number;
  banner: string;
  detail: string;
}

export interface MidBattleEvent {
  turn: number;
  dialogue: StoryDialogueLine[];
  spawns?: UnitSpawnSpec[];
  removeActors?: string[];
  markMissingCompanionId?: string;
  hatchCompanion?: CompanionEventRecruit;
  rejoinCompanion?: CompanionEventRecruit;
  /** Dramatic plot-driven Boss armor-break / backlash that opens a tactical execution window! */
  storyShock?: StoryBattleShock;
}

export interface StoryJoinReward {
  speciesId: string;
  nickname?: string;
  companionId?: string;
  bondGroup?: 'grassroots_trio';
  bio?: string;
  bonusMoves?: string[];
  level: number;
  reason: string;
}

export interface MissionObjective {
  kind: 'rout' | 'defend_turns' | 'escape' | 'rescue' | 'seize' | 'assassinate';
  title: string;
  failHint?: string;
  targetTurn?: number;
  defendZone?: ArenaBounds;
  escapeZone?: ArenaBounds;
  minEscapeCount?: number;
  protectAllyName?: string;
  seizeTile?: { x: number; y: number };
  /** For 'assassinate' (`斩首破阵`) missions: defeating this enemy commander immediately secures victory! */
  targetBossKey?: string;
}

export interface MapPortalDef {
  x: number;
  y: number;
  toMapId: string;
  toX: number;
  toY: number;
  toFacing: Facing;
  label: string;
}

export interface WorldChestDef {
  id: string;
  x: number;
  y: number;
  items: { itemId: string; count: number }[];
  label: string;
}

export interface WorldNPCDef {
  id: string;
  charId: string;
  speciesId?: string;
  nameTag?: string;
  x: number;
  y: number;
  facing: Facing;
  role: 'heal' | 'craft' | 'party' | 'relearn' | 'talk';
  dialogue: StoryDialogueLine[];
}

export interface PuzzleGateRule {
  gateId: string;
  requiredSwitches: string[];
  unlockToast: string;
}

export type DetachmentMissionType =
  | '进攻攻坚'
  | '防御死守'
  | '撤退掩护'
  | '潜入斩首'
  | '救援突击'
  | '全军会师决战';

export interface DetachmentWingSpawn {
  /** Wing tactical designation, e.g. '北翼渡水奇袭组' or '左翼疾风侧击群' */
  label: string;
  x: number;
  y: number;
  facing: Facing;
  companionIds: string[];
}

export interface DetachmentPlan {
  /** Sub-squad designation executing this front, e.g. '南线栈桥机动支队' */
  squadName: string;
  /** Distinct tactical mission category for this sub-squad */
  missionType: DetachmentMissionType;
  /** Parallel war-theater note describing where sister detachments are fighting simultaneously */
  parallelFrontNote: string;
  /**
   * Named story companions (`companionId`) assigned to this detachment.
   * Automatically deployed for this battle (even if `inParty` was false) with automatic level/evolution catch-up!
   */
  assignedCompanionIds?: string[];
  /**
   * Grand Finale mode: reunites ALL detachments and deploys 100% of all 14 recruited companions + Hero (15 units)!
   */
  deployAllRoster?: boolean;
  /** Optional multi-wing flank anchors so sub-groups deploy from separate tactical approaches */
  wingSpawns?: DetachmentWingSpawn[];
}

export type TacticalSplitKind = 'terrain_divide' | 'story_split' | 'pincer_breach';

export interface PlayerSplitGroupSpec {
  /** Tactical/story wing designation, e.g. '西北二层岩脊组' or '东杉木桥阻击组' */
  label: string;
  x: number;
  y: number;
  facing: Facing;
  /** Specific story companions prioritized into this wing when present in deployed party */
  companionIds?: string[];
  /** Preferred combat archetypes routed to this wing when filling slots */
  preferArchetypes?: UnitArchetype[];
  /** Target fraction of deployed Pokémon routed to this wing (default ~0.45 for 2-way, ~0.32 for 3-way) */
  shareRatio?: number;
  /** Allows routing the sole starter Pokémon to an allied NPC wing in 1-mon opening tutorial chapters */
  allowSinglePartySplit?: boolean;
}

export interface WorldEncounterDef {
  id: string;
  chapterLabel: string;
  name: string;
  subtitle: string;
  recLevel: number;
  /** Marks guided opening tutorial chapters (Ch.1 & Ch.2) with gentler enemy scaling, live HUD coaching & deterministic terrain */
  isTutorial?: boolean;
  repeatable?: boolean;
  bgm: 'battle' | 'boss';
  triggerX: number;
  triggerY: number;
  triggerRadius: number;
  arena: ArenaBounds;
  heroBattlePos: { x: number; y: number; facing: Facing };
  objective?: MissionObjective;
  /** Enemy commander's tactical formation AI ('phalanx' dense shield-wall | 'pincer' multi-wing flank | 'ambush_surge' ambush pack) */
  enemyTactic?: EnemyTacticMode;
  /** How our squad is divided across the map ('terrain_divide' river/cliff/wall | 'story_split' ambush/cut-off | 'pincer_breach' multi-gate assault) */
  splitKind?: TacticalSplitKind;
  /** Concise battlefield briefing explaining why our squad is split and how the terrain divides the fronts */
  splitBrief?: string;
  /** Secondary deployment anchors separated from `heroBattlePos` by terrain or story events */
  splitGroups?: PlayerSplitGroupSpec[];
  /** Multi-front sub-squad assignment or 15-unit All-Hands Grand Finale deployment plan */
  detachment?: DetachmentPlan;
  prelaidMines?: { x: number; y: number; team: 'player' | 'enemy' }[];
  badgeReward?: { id: string; name: string };
  joinRewards?: StoryJoinReward[];
  introDialogue: StoryDialogueLine[];
  midEvents?: MidBattleEvent[];
  victoryDialogue: StoryDialogueLine[];
  units: UnitSpawnSpec[];
  drops: { itemId: string; min: number; max: number }[];
}

export interface SinnohMapDef {
  id: string;
  order: number;
  bookTitle?: string;
  name: string;
  subtitle: string;
  puzzleHint?: string;
  weather?: WeatherType;
  width: number;
  height: number;
  defaultSpawn: { x: number; y: number; facing: Facing };
  bgm: 'overworld' | 'camp';
  entryDialogue?: StoryDialogueLine[];
  portals: MapPortalDef[];
  chests: WorldChestDef[];
  npcs: WorldNPCDef[];
  encounters: WorldEncounterDef[];
  gateRules?: PuzzleGateRule[];
  buildGrid: (openedChests: string[], solvedMechanisms: string[]) => TileCell[][];
}

// ============================================================================
// Organic GBA/NDS War-Theater Map Sculpting Engine (`有机山河立体地貌构造器`)
// Replaces boxy rectangular layouts with meandering rivers, curved lakeshores,
// staggered multi-species forests, terraced escarpments, & architectural detail.
// ============================================================================
export function createMapCanvas(
  w: number,
  h: number,
  baseTerrain: TerrainType,
  baseHeight: number,
  borderProp: PropType | null,
  regionName: string
) {
  const grid: TileCell[][] = Array.from({ length: h }, () =>
    Array.from({ length: w }, () => ({
      terrain: baseTerrain,
      height: baseHeight,
      regionId: regionName,
    }))
  );

  const inB = (x: number, y: number) => x >= 0 && x < w && y >= 0 && y < h;

  const setTile = (x: number, y: number, terrain: TerrainType, height = baseHeight) => {
    if (!inB(x, y)) return;
    grid[y][x].terrain = terrain;
    grid[y][x].height = height;
    grid[y][x].deco = undefined;
    grid[y][x].ledge = undefined;
    grid[y][x].blocked = false;
    grid[y][x].buildingFootprint = undefined;
  };

  const rect = (
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    terrain: TerrainType,
    height = baseHeight
  ) => {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        setTile(x, y, terrain, height);
      }
    }
  };

  /** Sculpt an organic oval lake, basin, plaza, sandbank, or mountain plateau! */
  const ellipse = (
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    terrain: TerrainType,
    height = baseHeight
  ) => {
    const x0 = Math.floor(cx - rx - 1);
    const x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1);
    const y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / Math.max(0.5, rx);
        const ny = (y - cy) / Math.max(0.5, ry);
        // Deterministic subtle shoreline wobble for natural NDS pixel contours
        const wobble = (((x * 17 + y * 31) % 7) - 3) * 0.035;
        if (nx * nx + ny * ny <= 1 + wobble) {
          setTile(x, y, terrain, height);
        }
      }
    }
  };

  /** Carve a natural meandering S-curve river, canyon trail, or mountain road! */
  const meanderH = (
    x0: number,
    x1: number,
    baseY: number,
    amp: number,
    period: number,
    halfWidth: number,
    terrain: TerrainType,
    height = baseHeight
  ) => {
    for (let x = x0; x <= x1; x++) {
      const cy = Math.round(baseY + Math.sin((x / Math.max(2, period)) * Math.PI * 2) * amp);
      for (let dy = -halfWidth; dy <= halfWidth; dy++) {
        setTile(x, cy + dy, terrain, height);
      }
    }
  };

  const meanderV = (
    y0: number,
    y1: number,
    baseX: number,
    amp: number,
    period: number,
    halfWidth: number,
    terrain: TerrainType,
    height = baseHeight
  ) => {
    for (let y = y0; y <= y1; y++) {
      const cx = Math.round(baseX + Math.sin((y / Math.max(2, period)) * Math.PI * 2) * amp);
      for (let dx = -halfWidth; dx <= halfWidth; dx++) {
        setTile(cx + dx, y, terrain, height);
      }
    }
  };

  /** Staggered mixed-canopy woodland (eliminates artificial checkerboard tree walls!) */
  const forest = (
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    treeKind: PropType = 'tree_oak',
    altTreeKind?: PropType
  ) => {
    for (let y = y0; y <= y1; y++) {
      const rowShift = y % 2 === 0 ? 0 : 1;
      for (let x = x0; x <= x1; x++) {
        if (!inB(x, y)) continue;
        grid[y][x].terrain = baseTerrain === 'snow' ? 'snow' : 'grass';
        grid[y][x].height = baseHeight;
        grid[y][x].blocked = true;
        grid[y][x].ledge = undefined;
        grid[y][x].buildingFootprint = undefined;
        const placeTree = (x + rowShift) % 2 === 0 && y % 2 === 1;
        if (placeTree) {
          const useAlt = altTreeKind && (x * 13 + y * 7) % 5 === 0;
          grid[y][x].deco = useAlt ? altTreeKind : treeKind;
        } else {
          grid[y][x].deco = undefined;
        }
      }
    }
  };

  const ledgeS = (x0: number, y: number, x1: number) => {
    for (let x = x0; x <= x1; x++) {
      if (!inB(x, y)) continue;
      grid[y][x].terrain = baseTerrain === 'snow' ? 'snow' : 'grass';
      grid[y][x].deco = undefined;
      grid[y][x].blocked = false;
      grid[y][x].ledge = 'S';
    }
  };

  const prop = (x: number, y: number, deco: PropType, blocked = false) => {
    if (!inB(x, y)) return;
    grid[y][x].deco = deco;
    grid[y][x].ledge = undefined;
    if (blocked) grid[y][x].blocked = true;
  };

  const building = (x: number, y: number, fw: number, fh: number, deco: PropType) => {
    for (let dy = 0; dy < fh; dy++) {
      for (let dx = 0; dx < fw; dx++) {
        if (inB(x + dx, y + dy)) {
          grid[y + dy][x + dx].blocked = true;
          grid[y + dy][x + dx].deco = undefined;
          grid[y + dy][x + dx].ledge = undefined;
        }
      }
    }
    if (inB(x, y)) {
      grid[y][x].deco = deco;
      grid[y][x].buildingFootprint = [fw, fh];
    }
  };

  /** Connects two warp pads bidirectionally (`warp_cyan` or `warp_gold`) for Galactic HQ / Chateau / Temple stages! */
  const warpPair = (
    ax: number,
    ay: number,
    bx: number,
    by: number,
    padColor: 'warp_cyan' | 'warp_gold' = 'warp_cyan',
    heightA = baseHeight,
    heightB = baseHeight
  ) => {
    if (inB(ax, ay) && inB(bx, by)) {
      setTile(ax, ay, padColor, heightA);
      setTile(bx, by, padColor, heightB);
      grid[ay][ax].warpTo = { x: bx, y: by };
      grid[by][bx].warpTo = { x: ax, y: ay };
    }
  };

  if (borderProp) {
    for (let x = 0; x < w; x++) {
      grid[0][x].blocked = true;
      grid[1][x].blocked = true;
      grid[h - 1][x].blocked = true;
      grid[h - 2][x].blocked = true;
      if (x % 2 === 0) {
        grid[1][x].deco = borderProp;
        grid[h - 1][x].deco = borderProp;
      }
    }
    for (let y = 2; y < h - 2; y++) {
      grid[y][0].blocked = true;
      grid[y][1].blocked = true;
      grid[y][w - 1].blocked = true;
      grid[y][w - 2].blocked = true;
      if (y % 2 === 1) {
        grid[y][1].deco = borderProp;
        grid[y][w - 2].deco = borderProp;
      }
    }
  }

  const finalize = (
    mapDef: Pick<SinnohMapDef, 'id' | 'portals' | 'chests' | 'gateRules'>,
    openedChests: string[],
    solved: string[]
  ) => {
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (
          grid[y][x].deco === 'cut_tree' &&
          solved.includes(`${mapDef.id}_cut_${x}_${y}`)
        ) {
          grid[y][x].deco = undefined;
          grid[y][x].blocked = false;
        }
      }
    }

    for (const p of mapDef.portals) {
      // Align portal landing pad elevation with nearest interior walkable road/floor so border portals never sit on a sheer cliff!
      let ph = inB(p.x, p.y) ? grid[p.y][p.x].height : baseHeight;
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
        [2, 0],
        [-2, 0],
        [0, 2],
        [0, -2],
      ]) {
        const ix = p.x + dx;
        const iy = p.y + dy;
        if (
          inB(ix, iy) &&
          ix >= 2 &&
          ix <= w - 3 &&
          iy >= 2 &&
          iy <= h - 3 &&
          !grid[iy][ix].blocked &&
          grid[iy][ix].terrain !== 'water' &&
          grid[iy][ix].terrain !== 'lava'
        ) {
          ph = grid[iy][ix].height;
          break;
        }
      }
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const px = p.x + dx;
          const py = p.y + dy;
          if (inB(px, py) && px > 0 && px < w - 1 && py > 0 && py < h - 1) {
            if (!grid[py][px].buildingFootprint) {
              grid[py][px].blocked = false;
              grid[py][px].deco = undefined;
              grid[py][px].ledge = undefined;
              grid[py][px].height = ph;
              if (grid[py][px].terrain === 'water' || grid[py][px].terrain === 'lava') {
                grid[py][px].terrain = 'road';
              }
            }
          }
        }
      }
      if (inB(p.x, p.y)) {
        grid[p.y][p.x].blocked = false;
        grid[p.y][p.x].deco = undefined;
        grid[p.y][p.x].ledge = undefined;
        grid[p.y][p.x].height = ph;
        grid[p.y][p.x].terrain = 'portal_mat';
      }
    }

    for (const ch of mapDef.chests) {
      if (inB(ch.x, ch.y)) {
        grid[ch.y][ch.x].ledge = undefined;
        if (!openedChests.includes(ch.id)) {
          grid[ch.y][ch.x].blocked = false;
          grid[ch.y][ch.x].deco = 'item_ball';
        } else {
          grid[ch.y][ch.x].deco = undefined;
        }
      }
    }

    for (const rule of mapDef.gateRules ?? []) {
      const isOpen = rule.requiredSwitches.every((sw) => solved.includes(sw));
      if (isOpen) {
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            if (grid[y][x].gateId === rule.gateId) {
              grid[y][x].terrain = 'road';
              grid[y][x].blocked = false;
              grid[y][x].deco = undefined;
            }
          }
        }
      }
    }

    return grid;
  };

  return {
    grid,
    setTile,
    rect,
    ellipse,
    meanderH,
    meanderV,
    forest,
    ledgeS,
    prop,
    building,
    warpPair,
    finalize,
  };
}
