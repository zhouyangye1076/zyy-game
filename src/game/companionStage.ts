import { BattleUnit, UnitEmote } from '../tactics/types';
import { SPECIES } from './data/species';
import type { StoryDialogueLine } from './data/sinnohMapBuilder';
import type { CampaignSaveData, RosterPokemon } from './state';

export type CutsceneGesture =
  | 'talk_hop'
  | 'double_hop'
  | 'challenge_strike'
  | 'step_forward'
  | 'recoil_back'
  | 'shiver'
  | 'cheer_hop';

export interface CompanionStageProfile {
  companionId: string;
  callSign: string;
  baseSpeciesId: string;
  lineageNames: string[];
}

export const COMPANION_STAGE_PROFILES: CompanionStageProfile[] = [
  {
    companionId: 'grass_ahan',
    callSign: '阿憨',
    baseSpeciesId: 'bidoof',
    lineageNames: ['大牙狸', '大尾狸'],
  },
  {
    companionId: 'grass_aming',
    callSign: '阿鸣',
    baseSpeciesId: 'kricketot',
    lineageNames: ['圆法师', '音箱蟀'],
  },
  {
    companionId: 'grass_atu',
    callSign: '阿土',
    baseSpeciesId: 'starly',
    lineageNames: ['姆克儿', '姆克鸟', '姆克鹰'],
  },
  {
    companionId: 'star_ralts',
    callSign: '小星',
    baseSpeciesId: 'ralts',
    lineageNames: ['拉鲁拉丝', '奇鲁莉安', '沙奈朵', '艾路雷朵'],
  },
  {
    companionId: 'duanfeng',
    callSign: '断风',
    baseSpeciesId: 'scyther',
    lineageNames: ['飞天螳螂', '巨钳螳螂'],
  },
  {
    companionId: 'tiequan_machop',
    callSign: '铁拳',
    baseSpeciesId: 'machop',
    lineageNames: ['腕力', '豪力'],
  },
  {
    companionId: 'cangya_riolu',
    callSign: '苍牙',
    baseSpeciesId: 'riolu',
    lineageNames: ['利欧路', '路卡利欧'],
  },
  {
    companionId: 'fufeng_buizel',
    callSign: '浮风',
    baseSpeciesId: 'buizel',
    lineageNames: ['泳圈鼬', '浮潜鼬'],
  },
  {
    companionId: 'yedeng_gastly',
    callSign: '夜灯',
    baseSpeciesId: 'gastly',
    lineageNames: ['鬼斯', '鬼斯通', '耿鬼'],
  },
  {
    companionId: 'leiya_luxio',
    callSign: '雷牙',
    baseSpeciesId: 'luxio',
    lineageNames: ['小猫怪', '勒克猫', '伦琴猫'],
  },
  {
    companionId: 'shafeng_gible',
    callSign: '沙锋',
    baseSpeciesId: 'gible',
    lineageNames: ['圆陆鲨', '尖牙陆鲨', '烈咬陆鲨'],
  },
  {
    companionId: 'tiexin_metang',
    callSign: '铁心',
    baseSpeciesId: 'metang',
    lineageNames: ['铁哑铃', '金属怪', '巨金怪'],
  },
  {
    companionId: 'shuangren_sneasel',
    callSign: '霜刃',
    baseSpeciesId: 'sneasel',
    lineageNames: ['狃拉', '玛狃拉'],
  },
  {
    companionId: 'starter_partner',
    callSign: '青盾',
    baseSpeciesId: 'turtwig',
    lineageNames: ['草苗龟', '树林龟', '土台龟'],
  },
  {
    companionId: 'starter_partner',
    callSign: '赤炎',
    baseSpeciesId: 'chimchar',
    lineageNames: ['小火焰猴', '猛火猴', '烈焰猴'],
  },
  {
    companionId: 'starter_partner',
    callSign: '沧澜',
    baseSpeciesId: 'piplup',
    lineageNames: ['波加曼', '波皇子', '帝王拿波'],
  },
];

const BY_CALLSIGN = new Map<string, CompanionStageProfile>(
  COMPANION_STAGE_PROFILES.map((p) => [p.callSign, p])
);

/**
 * Extracts a named Pokémon companion profile from any speakerName or camp NPC nameTag,
 * e.g. '小星 (沙奈朵)', '断风·飞天螳螂', '断风', '敲桩验木·阿憨 [支队夜话]'.
 */
export function findCompanionProfileFromLabel(rawLabel?: string): CompanionStageProfile | null {
  if (!rawLabel) return null;
  const trimmed = rawLabel.trim();

  // 1. Direct prefix match: '阿憨 (大牙狸)' / '断风·飞天螳螂' / '断风'
  const prefixMatch = trimmed.match(/^([^ (（·[\]]+)/);
  if (prefixMatch && BY_CALLSIGN.has(prefixMatch[1])) {
    return BY_CALLSIGN.get(prefixMatch[1])!;
  }

  // 2. Camp NPC tag match: '敲桩验木·阿憨 [支队夜话]'
  const midDotMatch = trimmed.match(/·([^ [·(（]+)/);
  if (midDotMatch && BY_CALLSIGN.has(midDotMatch[1])) {
    return BY_CALLSIGN.get(midDotMatch[1])!;
  }

  for (const p of COMPANION_STAGE_PROFILES) {
    if (trimmed.startsWith(p.callSign)) return p;
  }
  return null;
}

export interface ResolvedCompanionIdentity {
  profile: CompanionStageProfile;
  speciesId: string;
  speciesName: string;
  dexNo: number;
  displayName: string;
  liveUnit?: BattleUnit;
  rosterMon?: RosterPokemon;
}

/**
 * Authoritative resolver ensuring a Pokémon companion's bottom dialogue portrait,
 * nameplate, and overworld camp sprite ALWAYS match its real current evolution state
 * (never showing a final evolution if the Pokémon has not evolved!).
 */
export function resolveLiveCompanionIdentity(
  rawLabel: string | undefined,
  units: BattleUnit[] = [],
  save?: CampaignSaveData | null
): ResolvedCompanionIdentity | null {
  const profile = findCompanionProfileFromLabel(rawLabel);
  if (!profile) return null;

  const matchesUnit = (u: BattleUnit) =>
    !u.isTrainer &&
    (u.companionId === profile.companionId ||
      u.name === profile.callSign ||
      u.name.startsWith(`${profile.callSign}·`) ||
      u.name.startsWith(`${profile.callSign} (`));

  // Priority 1: Live unit currently standing on the battlefield / map (including 0-HP unit delivering retreat quote!)
  const liveUnit =
    units.find((u) => (u.hp > 0 || u.retreatPending) && !u.npcId && matchesUnit(u)) ??
    units.find((u) => (u.hp > 0 || u.retreatPending) && matchesUnit(u));

  // Priority 2: Player's current campaign roster member
  const rosterMon = save?.roster.find(
    (r) =>
      r.companionId === profile.companionId ||
      r.nickname === profile.callSign ||
      r.nickname?.startsWith(`${profile.callSign}·`)
  );

  // Priority 3: Base un-evolved species (NEVER an un-earned evolved form!)
  let speciesId =
    liveUnit?.speciesId ??
    rosterMon?.speciesId ??
    (profile.companionId === 'starter_partner' && save?.starterId
      ? save.starterId
      : profile.baseSpeciesId);

  if (!SPECIES[speciesId]) {
    speciesId = profile.baseSpeciesId;
  }
  const sp = SPECIES[speciesId] ?? SPECIES.bidoof;

  return {
    profile,
    speciesId,
    speciesName: sp.name,
    dexNo: sp.dexNo,
    displayName: `${profile.callSign} (${sp.name})`,
    liveUnit,
    rosterMon,
  };
}

/**
 * Infers a crisp GBA / PMD sprite gesture and optional pixel emote bubble
 * whenever a character speaks, so on-screen sprites visibly act in sync with dialogue!
 */
export function inferDialogueStageAction(line: StoryDialogueLine): {
  gesture: CutsceneGesture;
  emote?: UnitEmote;
} {
  if (line.gesture) {
    return { gesture: line.gesture, emote: line.emote?.mark };
  }
  const t = line.text.trim();
  const explicitEmote = line.emote?.mark;

  if (line.summonActors || (line.choices && line.choices.length > 0)) {
    return { gesture: 'challenge_strike', emote: explicitEmote ?? '!' };
  }
  if (/小心|不好|埋伏|警报|塌了|塌落|快退|当心|？！|\?!/.test(t)) {
    return { gesture: 'double_hop', emote: explicitEmote ?? '!' };
  }
  if (/混账|休想|放肆|蠢透|闭嘴|滚开|找死/.test(t)) {
    return { gesture: 'challenge_strike', emote: explicitEmote ?? '怒' };
  }
  if (/全军|冲上去|迎战|破阵|开火|劈开|斩断|上吧|动手|顶住|死守|击破/.test(t)) {
    return { gesture: 'challenge_strike', emote: explicitEmote ?? (/[!！]/.test(t) ? '!' : undefined) };
  }
  if (/撤退|撤回|挡不住|可恶|失算|怎么可能/.test(t)) {
    return { gesture: 'recoil_back', emote: explicitEmote ?? '汗' };
  }
  if (/琴声|虫鸣|拉响|谢了|多谢|暖和|热乎|回家|春麦粥/.test(t)) {
    return {
      gesture: 'cheer_hop',
      emote: explicitEmote ?? (/琴|鸣|音/.test(t) ? '♪' : '♥'),
    };
  }
  if (/[？?]$/.test(t) && !/[!！]/.test(t)) {
    return { gesture: 'talk_hop', emote: explicitEmote ?? '?' };
  }
  if (/^……/.test(t)) {
    return { gesture: 'step_forward', emote: explicitEmote ?? '...' };
  }
  return { gesture: 'talk_hop', emote: explicitEmote };
}
