import { BattleUnit } from '../tactics/types';
import { resolveLiveCompanionIdentity } from './companionStage';
import type { StoryDialogueLine } from './data/sinnohMapBuilder';
import { SPECIES } from './data/species';
import type { CampaignSaveData } from './state';

/**
 * Determines whether a defeated unit (transitioning to 0 HP) should deliver
 * a Fire Emblem / Tactics Ogre style Retreat / Defeat Quote before vanishing:
 * - ALL friendly units (`team === 'player' || team === 'ally'`: Hero, companions, guest allies)
 * - ALL enemy generals & bosses (`team === 'enemy' && (unit.isBoss || unit.isTrainer)`)
 */
export function shouldPlayDefeatRetreatQuote(unit: BattleUnit): boolean {
  if (unit.team === 'player' || unit.team === 'ally') {
    return true;
  }
  if (unit.team === 'enemy' && (unit.isBoss || unit.isTrainer)) {
    return true;
  }
  return false;
}

const COMPANION_RETREAT_QUOTES: Record<string, string> = {
  grass_ahan:
    '呼哧……脑壳被震得嗡嗡响，工具袋差点散了……二弟、三弟，桥口先替大哥顶一阵，俺退后头包扎下就回！',
  grass_aming:
    '呜……发音弦被震麻了，听不清前头的脚步声……主将对不住，我先退回后帐调好弦再来助阵……',
  grass_atu:
    '啧……翅膀尖被擦着了，飞不稳高空……别拿那种眼神看我，爷只是退去树梢歇两口，可没打算丢下你们飞走！',
  star_ralts:
    '唔……周围震过来的声音太烫太吵，头角有点发晕……阿憨哥哥小心，我先退回后排缓一缓……',
  duanfeng:
    '咳……老骨头挨这一下还真够呛，右镰刀口都震钝了。小崽子们稳住阵脚，老夫退后两步裹紧麻布！',
  tiequan_machop:
    '呃……拳峰麻布全渗透了，膝盖有点发软……主将，重行李俺没弄丢，容俺退到后头换条缠手带！',
  cangya_riolu:
    '呜……胸口的波导乱成一团了……铁拳师叔、主将，我先退回后阵平复呼吸，绝不拖大家后腿！',
  fufeng_buizel:
    '噗哈……呛了一口浑水，尾鳍使不上劲了……岸上的道儿先交给大家，我顺水溜退回浅滩歇会儿！',
  yedeng_gastly:
    '呵……烟雾叫打散了一半，差点连烛火都护不住……失陪喽，我先飘回阴影里攒点冷气再出来。',
  leiya_luxio:
    '唔……左前肢麻痹，无法维持标准警戒队列……请求暂时撤往二线哨位休整，防空哨务请接替！',
  shafeng_gible:
    '嘎呜……背鳍擦伤了，幸好行囊里的旧铜罗盘没摔着……我先退回石堆后头歇一口气……',
  tiexin_metang:
    '警报：外壳装甲损毁率逾临界值，磁浮平衡失稳……本机现转入后方待机抢修，前排掩护移交友军。',
  shuangren_sneasel:
    '……啧，冰爪崩了一道口子，步法慢了半拍。我先退进风雪暗处止血，你们盯紧两侧暗沟。',
};

const STARTER_CALLSIGN_QUOTES: Record<string, string> = {
  青盾: '嘎唔……甲壳裂开顶不住了……主将当心迎风口，我先退下去歇口气……',
  赤炎: '呜嘎……尾火快叫冷风扑灭了……可恶，让我退到后排喘匀这口气再来！',
  沧澜: '啵加……脚底下滑站不稳了……侧翼先拜托大家，我退后一步整顿羽衣！',
};

const ALLY_TRAINER_RETREAT_QUOTES: Record<string, string> = {
  lucas: '唔……体力见底了……全队先护住伤员往营地后撤，整备好阵脚再战！',
  dawn: '呼……指挥线被冲散了……大家别硬撑，先随我退回后方营地重整旗鼓！',
  barry: '可恶……左肩旧伤被震开了！主将，我先退后半步喘口气，正面防线千万别叫他们撕开！',
  looker: '咳咳……风衣都叫燎穿了！抱歉各位，本调查官先退往巷口包扎，正面战场拜托你们了！',
  roark: '唔……矿道烟尘呛得睁不开眼……我先退往通风口缓一缓，矿井横梁拜托你们守住了！',
  gardenia: '呀……连护林披肩都被划破了！我先退回古树后包扎，千万别让银河兵踩坏林子里的幼苗！',
  fantina: '哎呀……舞步被震乱了呢。我先退回烛台后调息片刻，塔里的安魂陶瓮就托付给诸位了！',
  maylene: '唔……脚下桩功被震散了！抱歉，我先退回武馆廊下调匀气息，正面铁甲阵拜托你们了！',
  wake: '呜哇……激流假面都快被打歪了！本大爷先退上木栈桥喘口气，水泽战线交给你们接手！',
  cynthia: '……好强的冲击力。我先退往石阶后方稳住护脉阵线，正面攻势就交由你们连队推进了！',
  riley: '唔……波导气息一时紊乱。我先退往矿道后侧调息，前方的重钢防线拜托你了！',
  candice: '呼……寒气反震得手指发僵了！我先退回雪垒后暖一暖手，冰湖防线拜托大家顶住！',
  volkner: '啧……备用回路过载麻手了。我先退回配电室检修线路，灯塔外围交给你们清扫！',
};

const ENEMY_COMMANDER_QUOTES_BY_TRAINER: Record<string, string> = {
  cyrus:
    '……连这具躯壳的体力计算也出现偏差了么。无妨……只要时空裂隙仍在，我的零损耗公式就还未终结……',
  mars:
    '什么？！连我的精锐亲卫都被你们撕开了……给我记住这份羞辱，银河军团绝不会善罢甘休！全队撤！',
  jupiter:
    '啧……一群乡野拼凑出来的杂牌军，骨头倒硬得扎手。观测数据已经到手，犯不着在这儿陪葬，撤退！',
  saturn:
    '……战损比已经超过警戒红线了么。继续填人进去只是做亏本烂账——传令收拢残部，按预案后撤！',
  charon:
    '呜哇！别砸我的精密仪器！这群不懂科学的野蛮土包子……老夫先撤了，留得青山在咱们走着瞧！',
};

const ENEMY_BOSS_QUOTES_BY_NAME_OR_UID: Record<string, string> = {
  trial_tiequan: '呼……好沉、好正的路数……你们不是来抢祠堂的恶人，这一架，俺服了！',
  r201_raid_cap: '该死……双叶村这帮护桥泥腿子怎么这么难啃！粮草先别管了，撤回真砂方向！',
  '前哨长·高森': '该死……双叶村这帮护桥泥腿子怎么这么难啃！粮草先别管了，撤回真砂方向！',
  r202_convoy_boss: '可恶，押运铁链被砸断了！快趁他们没合围，退往祝庆外哨报信！',
  银河督矿官: '可恶，押运铁链被砸断了！快趁他们没合围，退往祝庆外哨报信！',
  chasm_commander: '三号井防线崩了？！快顺东侧矿轨撤上地面，向城楼镇星大人示警！',
  竖井督战官: '三号井防线崩了？！快顺东侧矿轨撤上地面，向城楼镇星大人示警！',
  岁星夜袭长: '猎蝠营折损过半……林子里有高人策应，快退回百代军政署！',
  '古馆主魂·梦妖魔': '呜噜……三十载执念烟消云散……这栋旧宅的寒夜，总算可以安歇了……',
  栈桥封锁官: '南桥卡哨拦不住他们了！全队退下高架引桥，守住下层路口！',
  掘矿头目: '塌方洞道里施展不开火炮……丢下废钻头，快从侧洞撤出去！',
  山地亲卫统领: '天冠山口竟被他们死守下来了……收拢山地营，回撤大本营复命！',
  银河采波官: '声波增幅器被打碎了！此地不宜久留，全队退往210浓雾山道！',
  爆破押运官: '不好，浓缩药剂车保不住了！快弃车退往帷幕石城总库！',
  帷幕卫戍统领: '西街防线被凿穿了！全军退回北城总部铁闸内死守！',
  控闸水雷官: '连水雷阵都拦不住这群水鬼……弃守水闸台，撤往北岸！',
  银河爆破队长: '引信全被截断了……有冠军亲自坐镇讨不到便宜，快撤！',
  雪原封锁官: '白毛风里竟然被他们摸清了冰道……撤回切锋北岭报信！',
  狂热督战统领: '怎么可能……连攻塔重炮都轰不开这座灯塔！残部快撤上接应船！',
  绝壁死士统领: '崖顶石门失守了……快退上枪之柱向三位统领告警！',
};

const LEGENDARY_BOSS_POKEMON_QUOTES: Record<string, string> = {
  giratina: '吼噢噢——！！……狂暴的暗影之力渐渐散去，六翼缓缓敛入虚空深雾之中……',
  dialga: '吼呜——！！……颈间赤红锁链的束缚松动，沸腾的时间乱流终于平复下来！',
  palkia: '嘶吼——！！……强行扭曲的空间波纹消散，受困的神躯化作微光退离祭坛！',
};

/**
 * Builds an authentic GBA Fire Emblem / Pokémon SRPG Retreat Quote dialogue beat
 * synced 100% to the unit's live species/mugshot and on-field recoil choreography!
 */
export function buildUnitDefeatRetreatLine(
  unit: BattleUnit,
  allUnits: BattleUnit[],
  save?: CampaignSaveData | null
): StoryDialogueLine {
  // 1. Friendly Side (`player` or `ally`)
  if (unit.team === 'player' || unit.team === 'ally') {
    if (unit.isTrainer) {
      const tid = unit.isHeroLeader ? (save?.heroId ?? unit.trainerId ?? 'lucas') : (unit.trainerId ?? 'barry');
      const text =
        ALLY_TRAINER_RETREAT_QUOTES[tid] ??
        '唔……伤势过重无法继续维持阵位，我先退往后方营地休整！';
      return {
        charId: unit.isHeroLeader ? 'hero' : tid,
        speakerName: unit.name,
        side: 'left',
        focusActor: unit.uid,
        gesture: 'recoil_back',
        emote: { actor: unit.uid, mark: '汗' },
        text,
      };
    }

    // Named Pokémon Companion / Starter (uses live evolution species & portrait!)
    const comp = resolveLiveCompanionIdentity(unit.name, allUnits, save);
    if (comp) {
      let quote = COMPANION_RETREAT_QUOTES[comp.profile.companionId];
      if (!quote && comp.profile.companionId === 'starter_partner') {
        quote =
          STARTER_CALLSIGN_QUOTES[comp.profile.callSign] ??
          '呜……体力耗尽站不稳了……主将当心，我先退回精灵球里缓一口气！';
      }
      return {
        charId: save?.heroId ?? 'lucas',
        speakerName: comp.displayName,
        pokemonDexPortrait: comp.dexNo,
        side: 'left',
        focusActor: unit.uid,
        gesture: 'recoil_back',
        emote: { actor: unit.uid, mark: '汗' },
        text:
          quote ??
          '唔……体力透支撑不住前排了，我先退回后阵休整片刻！',
      };
    }

    // Guest Ally Partner Pokémon (e.g. 瓢太的大岩蛇 / 竹兰的烈咬陆鲨 / 阿驯的姆克鹰)
    const sp = SPECIES[unit.speciesId];
    const dexNo = unit.dexNo || sp?.dexNo || 25;
    return {
      charId: save?.heroId ?? 'lucas',
      speakerName: unit.name,
      pokemonDexPortrait: dexNo,
      side: 'left',
      focusActor: unit.uid,
      gesture: 'recoil_back',
      emote: { actor: unit.uid, mark: '汗' },
      text: `嘎呜……！${unit.name}已竭尽全力挡下攻势，负伤退回后方调息！`,
    };
  }

  // 2. Enemy Side (`isBoss` or `isTrainer`)
  if (unit.isTrainer) {
    const tid = unit.trainerId ?? 'grunt_m';
    const bySpecific =
      ENEMY_BOSS_QUOTES_BY_NAME_OR_UID[unit.uid] ??
      ENEMY_BOSS_QUOTES_BY_NAME_OR_UID[unit.name] ??
      ENEMY_COMMANDER_QUOTES_BY_TRAINER[tid];
    return {
      charId: tid,
      speakerName: unit.name,
      side: 'right',
      focusActor: unit.uid,
      gesture: 'recoil_back',
      emote: { actor: unit.uid, mark: '!' },
      text:
        bySpecific ??
        '可恶……正面阵线竟被他们击穿了！全军交替掩护，暂时撤出战场！',
    };
  }

  // Enemy Boss / Legendary Pokémon (`isBoss: true && !isTrainer`)
  const sp = SPECIES[unit.speciesId];
  const dexNo = unit.dexNo || sp?.dexNo || 25;
  const specificPokeBoss =
    ENEMY_BOSS_QUOTES_BY_NAME_OR_UID[unit.uid] ??
    ENEMY_BOSS_QUOTES_BY_NAME_OR_UID[unit.name] ??
    (unit.trainerTag ? ENEMY_BOSS_QUOTES_BY_NAME_OR_UID[unit.trainerTag] : undefined) ??
    LEGENDARY_BOSS_POKEMON_QUOTES[unit.speciesId];

  const bossLabel =
    unit.trainerTag && unit.trainerTag.includes('·')
      ? unit.trainerTag
      : unit.name;

  return {
    charId: 'cyrus',
    speakerName: bossLabel,
    pokemonDexPortrait: dexNo,
    side: 'right',
    focusActor: unit.uid,
    gesture: 'recoil_back',
    emote: { actor: unit.uid, mark: '!' },
    text:
      specificPokeBoss ??
      `嘎吼——！！敌阵王牌【${bossLabel}】护甲崩裂，发出一声不甘的低吼后力竭败退！`,
  };
}
