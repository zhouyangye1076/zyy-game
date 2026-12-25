import { createMapCanvas, SinnohMapDef } from '../sinnohMapBuilder';

// ============================================================================
// 卷一 · 边霜微火篇（第 1–6 境 · 第 1–7 幕，Lv.5 – Lv.16）
// 剧作铁律：零口号、零直白喊主题——一切人物弧光皆由【过往经历 → 养成习惯 → 冲突下的外化细节】自然浮现。
// ============================================================================
export const BOOK1_MAPS: SinnohMapDef[] = [
  // ==========================================================================
  // MAP 1: 双叶边村 · 201号双桥河湾 (54×44, 飘雪)
  // ==========================================================================
  {
    id: 'map1_twinleaf_201',
    order: 1,
    bookTitle: '卷一 · 边霜微火篇',
    name: '双叶边村 · 201双桥河湾',
    subtitle: '第1幕：前边防哨长高森夜渡护村河征调春播麦种；老木匠收养的大牙狸正在西桥桩下糊湿泥防火。',
    weather: 'snow_flurry',
    width: 54,
    height: 44,
    defaultSpawn: { x: 26, y: 36, facing: 0 },
    bgm: 'overworld',
    entryDialogue: [
      {
        charId: 'elder',
        side: 'left',
        narration: true,
        chapterTitle: '卷一 · 霜裂三〇七年冬 · 双叶村',
        text: '天冠山地脉霜裂的第三个冬天，内环评议会以《冬储归并令》停发了外围十七村的配给炭。双叶村祠堂地窖里只剩四袋留作开春下种的冬麦，北溪对岸却在戌时亮起了银河征粮队的风灯。',
      },
      {
        charId: 'barry',
        side: 'right',
        text: '（低头把怀表盖子按开又合上，鞋尖全是雪水）戌时三刻了。从这儿翻东岭去真砂哨所搬救兵，来回最快也要一个半时辰。你先把地窖门钉死，别去桥头露面。',
      },
      {
        charId: 'mom',
        side: 'left',
        text: '阿驯，你鞋帮都湿透了，喝口姜汤再跑吧。村北果园老秦头去世后留下的那只大牙狸，傍晚一直在往西木桥的松脂旧桩上糊河泥，怕是瞧见对岸带了火系宝可梦……',
      },
      {
        charId: 'barry',
        side: 'right',
        text: '喝汤耽误两刻钟，桥板就烧穿了。我爹当年去北方边塞前说过，算不准脚程的人没资格领队——我天亮前一定带真砂警卫回来，你千万别在援军到之前把命搭上。',
      },
    ],
    portals: [
      {
        x: 2,
        y: 14,
        toMapId: 'map2_verity_lake',
        toX: 48,
        toY: 28,
        toFacing: 3,
        label: '西入松林 ► 心齐迷雾湖',
      },
      {
        x: 51,
        y: 12,
        toMapId: 'map3_sandgem_202',
        toX: 3,
        toY: 36,
        toFacing: 1,
        label: '东出河谷 ► 真砂军港 · 202山谷',
      },
    ],
    chests: [
      {
        id: 'c1_watch_ridge_supply',
        x: 25,
        y: 6,
        label: '北哨塔旧火药匣',
        items: [
          { itemId: 'potion', count: 4 },
          { itemId: 'apricorn', count: 4 },
        ],
      },
      {
        id: 'c1_twinleaf_orchard',
        x: 13,
        y: 38,
        label: '老秦头木匠铺遗匣',
        items: [
          { itemId: 'berry_oran', count: 4 },
          { itemId: 'pp_ether', count: 2 },
        ],
      },
    ],
    npcs: [
      {
        id: 'm1_mom_heal',
        charId: 'mom',
        nameTag: '妈妈 [炉火休整]',
        x: 28,
        y: 36,
        facing: 3,
        role: 'heal',
        dialogue: [
          {
            charId: 'mom',
            side: 'left',
            text: '刚才阿土那只小姆克儿飞过院墙，把两颗风干的树果丢在窗台上就走，像是不肯欠咱家半点人情似的……对岸领队的是高森叔，他女儿前年冻死在北哨塔，你见着他留神脚下。',
          },
        ],
      },
      {
        id: 'm1_orchard_elder',
        charId: 'elder',
        nameTag: '守园老农 [果园旧事]',
        x: 19,
        y: 35,
        facing: 1,
        role: 'talk',
        dialogue: [
          {
            charId: 'elder',
            side: 'left',
            text: '西桥那只大牙狸【阿憨】是老木匠秦头生前养大的，干啥都慢吞吞，唯独修水闸、楔木桩最扎实；旁边圆法师【阿鸣】以前是祝庆富户笼子里养的听响虫，触角裂了条缝走音，就被下人倒进垃圾车里。',
          },
          {
            charId: 'elder',
            side: 'left',
            text: '至于总蹲在最高那根树杈上的姆克儿【阿土】，以前跟过一个帷幕市来的挑战者。有一回挨了电击左翅尖焦了半寸，飞慢了一拍，那后生当着它的面把空精灵球踩扁在雪泥里走了。',
          },
        ],
      },
      {
        id: 'm1_sapper_vet',
        charId: 'blacksmith',
        nameTag: '退伍矿工老匠 [圆柑雷]',
        x: 22,
        y: 28,
        facing: 0,
        role: 'craft',
        dialogue: [
          {
            charId: 'blacksmith',
            side: 'left',
            text: '十年前俺在黑金三号井跟【玄铁队长】干爆破，开山炸石讲究个省药：桥面只有两格宽，把【爆裂圆柑雷】埋在南桥头第一块踏板上，重甲一踩护甲就裂，一步也迈不过来。',
          },
        ],
      },
    ],
    encounters: [
      {
        id: 'enc1_r201_barry',
        chapterLabel: '第一幕 · 河湾夜守',
        name: '春麦与腐木桩',
        subtitle: '【阻击战 · 坚守12回合】依托弯曲护村河、东西两座杉木桥与桥头圆柑暗雷，在四梯队渡河攻势下守住村北防线 12 回合！',
        recLevel: 5,
        bgm: 'battle',
        triggerX: 25,
        triggerY: 24,
        triggerRadius: 2,
        arena: { minX: 11, maxX: 39, minY: 7, maxY: 27 },
        heroBattlePos: { x: 25, y: 23, facing: 0 },
        enemyTactic: 'pincer',
        splitKind: 'terrain_divide',
        splitBrief: '护村河将防线隔为东西双杉木桥：西桥协阿憨与阿鸣阻敌，东桥策应阿土防两翼侧渡！',
        splitGroups: [
          {
            label: '西杉木桥守备组',
            x: 18,
            y: 22,
            facing: 0,
            allowSinglePartySplit: true,
            preferArchetypes: ['tank', 'striker'],
            shareRatio: 0.5,
          },
        ],
        objective: {
          kind: 'defend_turns',
          title: '坚守村口防线 12 回合',
          failHint: '任何敌军踏入南侧蓝色防线格，或主将倒下即告失守！',
          targetTurn: 12,
          defendZone: { minX: 15, maxX: 35, minY: 26, maxY: 27 },
        },
        prelaidMines: [
          { x: 17, y: 18, team: 'player' },
          { x: 32, y: 18, team: 'player' },
        ],
        joinRewards: [
          {
            speciesId: 'bidoof',
            nickname: '阿憨·大牙狸',
            companionId: 'grass_ahan',
            bondGroup: 'grassroots_trio',
            bonusMoves: ['sapper_mine'],
            bio: '双叶村已故老木匠秦头养大的河工大牙狸。一辈子没学会花哨招式，只认得木桩腐没腐、土坎实不实；宿营时总默默趴在风口替同伴挡寒气。',
            level: 5,
            reason: '修补完桥桩的大牙狸【阿憨】（坦克·工兵埋雷）拍净爪上河泥，背起工具袋跟上了你的队伍。',
          },
          {
            speciesId: 'kricketot',
            nickname: '阿鸣·圆法师',
            companionId: 'grass_aming',
            bondGroup: 'grassroots_trio',
            bio: '曾被祝庆富户罩在黑布笼里养作玩物的圆法师，触角带裂纹而被弃。极怕黑与突然的脚步声，却能隔着百步夜雾听出铁靴与弓弦的轻重。',
            level: 5,
            reason: '一直缩在阿憨身后的圆法师【阿鸣】（草根·听风哨）试着拨响了一声低音，小步跟了上来。',
          },
          {
            speciesId: 'starly',
            nickname: '阿土·姆克儿',
            companionId: 'grass_atu',
            bondGroup: 'grassroots_trio',
            bio: '左翼尖留有焦痕的姆克儿，原主人嫌其折返慢半拍而踩碎球壳弃于雪沟。从不吃人手心递来的食物，每次救下同伴都要找个顺风的借口。',
            level: 5,
            reason: '姆克儿【阿土】（飞行·斥候刺客）落回篱笆桩上偏过脑袋，算是默认替你们盯前路的夜哨。',
          },
        ],
        introDialogue: [
          {
            charId: 'grunt_m',
            speakerName: '前哨长·高森',
            side: 'right',
            focusActor: 'r201_raid_cap',
            text: '后排把火把压低些，别溅着河边的干苇子。前面穿棉袍的是双叶村的孩子吧……认得我腰上这块旧铜牌么？',
          },
          {
            charId: 'grunt_m',
            speakerName: '前哨长·高森',
            side: 'right',
            focusActor: 'r201_raid_cap',
            text: '军令状上写的是征四袋冬麦。你们把祠堂后窖的钥匙搁在桥头，我让队伍停在河北岸，一间民房也不进，临走给你家井台留半车石炭。',
          },
          {
            charId: 'blacksmith',
            speakerName: '阿土 (姆克儿)',
            pokemonDexPortrait: 396,
            side: 'left',
            focusActor: 'ally_atu',
            text: '（蹲在东桥栏杆上抖了抖焦黑的左翅尖）听见没，阿憨？人家只要麦子不烧果园。老头屋檐下那两颗干果我已经放窗台抵过宿费了，趁两翼还没包过来，钻南林子走人。',
          },
          {
            charId: 'blacksmith',
            speakerName: '阿憨 (大牙狸)',
            pokemonDexPortrait: 399,
            side: 'left',
            focusActor: 'ally_ahan',
            text: '（拿前爪拍了拍刚糊满湿泥的西桥木桩）走不得哩。秦老爹咽气前交代过，西桥第三根桩芯子朽了，对岸那两只小拳石一齐踩上来桥就塌，明年村里拉粪车过不去河。',
          },
          {
            charId: 'blacksmith',
            speakerName: '阿土 (姆克儿)',
            pokemonDexPortrait: 396,
            side: 'left',
            focusActor: 'ally_atu',
            emote: { actor: 'ally_atu', mark: '怒' },
            text: '老木匠早入土半年了，你跟根烂木头较什么劲！……啧，真蠢透了。喂，拿精灵球的人类，别拿红白球晃我眼睛——要守桥就自己报个章程，打输了我可不会替你收尸。',
          },
          {
            charId: 'hero',
            side: 'left',
            focusActor: 'hero_trainer',
            summonActors: { thrower: 'hero_trainer', targets: ['ALL_PLAYER_MONS'] },
            text: '高森叔，那四袋春麦一动，双叶村开春就得绝户。这桥我们让不开：',
            choices: [
              {
                label: '先把湿麻袋垫上东西桥南口，步步卡死桥面正面接敌【全军守备+1】',
                flagId: 'b1_c1_hold_planks',
                battleEffect: 'morale_def',
                followUp: [
                  {
                    charId: 'blacksmith',
                    speakerName: '阿憨 (大牙狸)',
                    pokemonDexPortrait: 399,
                    side: 'left',
                    focusActor: 'ally_ahan',
                    text: '成。湿泥糊好了不怕火星子，阿鸣你就缩在俺屁股后头两格，听见哪边草响就吱一声。',
                  },
                ],
              },
              {
                label: '把桥北照明草垛踢灭，等他们前锋摸黑踩响圆柑雷再打【游击雷火补给】',
                flagId: 'b1_c1_dark_mines',
                battleEffect: 'guerrilla_mine',
                followUp: [
                  {
                    charId: 'grunt_m',
                    speakerName: '前哨长·高森',
                    side: 'right',
                    focusActor: 'r201_raid_cap',
                    text: '……是矿山老匠教的土雷路数。前队放慢步子探路，莫让人小瞧了双叶村的后生。',
                  },
                ],
              },
            ],
          },
        ],
        midEvents: [
          {
            turn: 3,
            dialogue: [
              {
                charId: 'blacksmith',
                speakerName: '阿鸣 (圆法师)',
                pokemonDexPortrait: 401,
                side: 'left',
                focusActor: 'ally_aming',
                emote: { actor: 'ally_aming', mark: '!' },
                text: '阿、阿憨哥……北坡石头后面有铁链磕石头的脆响，不是风吹树枝，是两只戴鲁比绕去东桥浅水滩了……对不起俺是不是喊太响了？',
              },
              {
                charId: 'blacksmith',
                speakerName: '阿土 (姆克儿)',
                pokemonDexPortrait: 396,
                side: 'left',
                focusActor: 'ally_atu',
                text: '破触角还挺灵。河中心还有两只贴水飞的超音蝠——地雷炸不着翅膀，东头留个能打远程的盯紧水面！',
              },
            ],
            spawns: [
              { speciesId: 'zubat', level: 5, x: 24, y: 12, facing: 2, aiRole: 'vanguard', trainerTag: '贴水夜哨·超音蝠' },
              { speciesId: 'zubat', level: 5, x: 27, y: 12, facing: 2, aiRole: 'vanguard', trainerTag: '贴水夜哨·超音蝠' },
              { speciesId: 'houndour', level: 5, x: 33, y: 11, facing: 2, aiRole: 'vanguard', trainerTag: '巡夜火铳·戴鲁比' },
            ],
          },
          {
            turn: 5,
            dialogue: [
              {
                charId: 'grunt_m',
                speakerName: '前哨长·高森',
                side: 'right',
                focusActor: 'r201_raid_cap',
                text: '东岭道上怎么起马灯了……真砂哨所的人来得这么快？最后压上去试一次西桥，过不去便收兵，别真伤着村里孩子。',
              },
            ],
            spawns: [
              { speciesId: 'geodude', level: 5, x: 17, y: 11, facing: 2, aiRole: 'vanguard', trainerTag: '殿后重盾·小拳石' },
              { speciesId: 'stunky', level: 5, x: 31, y: 11, facing: 2, aiRole: 'vanguard', trainerTag: '殿后毒兵·臭鼬噗' },
            ],
          },
          {
            turn: 8,
            dialogue: [
              {
                charId: 'blacksmith',
                speakerName: '阿鸣 (圆法师)',
                pokemonDexPortrait: 401,
                side: 'left',
                focusActor: 'ally_aming',
                text: '河北岸芦苇丛又有铁锹磕冰声——第二拨巡河步卒分东西两桥摸上来了！',
              },
            ],
            spawns: [
              { speciesId: 'geodude', level: 5, x: 17, y: 11, facing: 2, aiRole: 'vanguard', trainerTag: '二梯重盾·小拳石' },
              { speciesId: 'houndour', level: 5, x: 33, y: 11, facing: 2, aiRole: 'vanguard', trainerTag: '二梯火铳·戴鲁比' },
              { speciesId: 'zubat', level: 5, x: 25, y: 12, facing: 2, aiRole: 'vanguard', trainerTag: '掠河夜蝠·超音蝠' },
            ],
          },
          {
            turn: 10,
            dialogue: [
              {
                charId: 'grunt_m',
                speakerName: '前哨长·高森',
                side: 'right',
                text: '东岭马灯已到三里坡了！预备队最后压上桥头试一次，破不开便吹号收兵！',
              },
            ],
            spawns: [
              { speciesId: 'stunky', level: 5, x: 19, y: 11, facing: 2, aiRole: 'vanguard', trainerTag: '督战毒兵·臭鼬噗' },
              { speciesId: 'geodude', level: 5, x: 31, y: 11, facing: 2, aiRole: 'vanguard', trainerTag: '督战岩兵·小拳石' },
            ],
          },
        ],
        victoryDialogue: [
          {
            charId: 'grunt_m',
            speakerName: '前哨长·高森',
            side: 'right',
            focusActor: 'hero_trainer',
            text: '……鸣哨收队。把牛车上那半筐碎炭卸在北坡路牌底下，算是赔刚才烧焦的几块桥板。往西去【心齐湖】的路你们少走，赤日大人半个时辰前刚进林子。',
          },
          {
            charId: 'barry',
            side: 'left',
            focusActor: 'hero_trainer',
            emote: { actor: 'hero_trainer', mark: '...' },
            text: '（带着两名真砂民兵冲到桥南，盯着桥面上十四道焦黑的抓痕喘了半晌，默默把怀表塞回兜里）……还是慢了一刻半。',
          },
          {
            charId: 'barry',
            side: 'left',
            focusActor: 'hero_trainer',
            text: '高森部队的车辙是往东偏北走的，我去真砂海岸截他们的粮车尾队。……你手腕上擦破皮了，先回屋上药，别跟这几只乡下野宠在风口耗着。',
          },
          {
            charId: 'blacksmith',
            speakerName: '阿憨 (大牙狸)',
            pokemonDexPortrait: 399,
            side: 'left',
            focusActor: 'hero_trainer',
            text: '第三根桥桩没裂，开春还能走牛车。……你这后生埋雷的手艺比俺还细，往西去心齐湖全是烂泥芦苇，俺替你背圆柑药包吧。',
          },
          {
            charId: 'blacksmith',
            speakerName: '阿土 (姆克儿)',
            pokemonDexPortrait: 396,
            side: 'left',
            focusActor: 'hero_trainer',
            text: '别看我，是果园屋檐漏雪没处落脚，我顺路跟这蠢狸猫飞两段——先说好，进不进精灵球我自己说了算。',
          },
        ],
        units: [
          {
            actorKey: 'ally_ahan',
            speciesId: 'bidoof',
            nickname: '阿憨·大牙狸',
            companionId: 'grass_ahan',
            bondGroup: 'grassroots_trio',
            level: 5,
            x: 17,
            y: 21,
            facing: 0,
            team: 'ally',
            trainerTag: '护桥木工',
          },
          {
            actorKey: 'ally_aming',
            speciesId: 'kricketot',
            nickname: '阿鸣·圆法师',
            companionId: 'grass_aming',
            bondGroup: 'grassroots_trio',
            level: 5,
            x: 16,
            y: 22,
            facing: 0,
            team: 'ally',
            trainerTag: '听风虫哨',
          },
          {
            actorKey: 'ally_atu',
            speciesId: 'starly',
            nickname: '阿土·姆克儿',
            companionId: 'grass_atu',
            bondGroup: 'grassroots_trio',
            level: 5,
            x: 32,
            y: 21,
            facing: 0,
            team: 'ally',
            trainerTag: '折翼夜哨',
          },
          // 9 initial enemies + 5 reinforcements = 14-unit multi-wave opening battle!
          { speciesId: 'stunky', level: 5, x: 17, y: 16, facing: 2, aiRole: 'vanguard', trainerTag: '西路先锋·臭鼬噗' },
          { speciesId: 'glameow', level: 5, x: 15, y: 15, facing: 2, aiRole: 'vanguard', trainerTag: '西路快刀·魅力喵' },
          { speciesId: 'geodude', level: 5, x: 19, y: 14, facing: 2, aiRole: 'vanguard', trainerTag: '西桥重盾·小拳石' },
          { speciesId: 'geodude', level: 5, x: 32, y: 16, facing: 2, aiRole: 'vanguard', trainerTag: '东桥重盾·小拳石' },
          { speciesId: 'stunky', level: 5, x: 34, y: 15, facing: 2, aiRole: 'vanguard', trainerTag: '东路毒兵·臭鼬噗' },
          { speciesId: 'zubat', level: 5, x: 25, y: 15, facing: 2, aiRole: 'vanguard', trainerTag: '渡河斥候·超音蝠' },
          { speciesId: 'budew', level: 5, x: 21, y: 12, facing: 2, aiRole: 'guard', trainerTag: '北岸射手·含羞苞' },
          { speciesId: 'houndour', level: 6, x: 31, y: 13, facing: 2, aiRole: 'guard', isBoss: true, trainerTag: '压阵火铳·戴鲁比' },
          {
            actorKey: 'r201_raid_cap',
            isTrainer: true,
            trainerId: 'grunt_m',
            nickname: '前哨长·高森',
            speciesId: 'houndour',
            level: 6,
            x: 25,
            y: 9,
            facing: 2,
            aiRole: 'boss',
            isBoss: true,
          },
        ],
        drops: [
          { itemId: 'potion', min: 3, max: 5 },
          { itemId: 'berry_oran', min: 3, max: 4 },
          { itemId: 'apricorn', min: 4, max: 5 },
        ],
      },
    ],
    buildGrid: (openedChests, solved) => {
      const m = createMapCanvas(54, 44, 'grass', 1, 'tree_oak', '双叶边村 · 201双桥河湾');
      m.forest(0, 0, 53, 43, 'tree_oak', 'tree_pine');

      // Twinleaf Village organic southern basin & orchard pond
      m.ellipse(26, 33, 16, 9, 'grass', 1);
      m.rect(13, 27, 39, 39, 'grass', 1);
      m.ellipse(24, 40, 6, 2, 'water', 0);
      m.rect(24, 22, 27, 37, 'road', 1);
      m.rect(16, 31, 36, 32, 'road', 1);
      m.rect(16, 35, 36, 36, 'road', 1);

      m.building(14, 27, 4, 3, 'house_teal');
      m.building(34, 27, 4, 3, 'house_green');
      m.building(14, 33, 4, 3, 'house_green');
      m.building(34, 33, 4, 3, 'house_pink');
      m.prop(21, 30, 'flowerbed');
      m.prop(22, 30, 'flowerbed');
      m.prop(30, 30, 'flowerbed');
      m.prop(31, 30, 'flowerbed');
      m.prop(29, 33, 'stone_well');
      m.prop(23, 29, 'lantern');
      m.prop(28, 29, 'lantern');

      // Route 201 Warfront & Curved River Moat + Northern Watch Escarpment
      m.rect(3, 9, 50, 26, 'grass', 1);
      m.ellipse(25, 7, 10, 3, 'rock', 2);
      m.rect(16, 5, 34, 9, 'rock', 2);
      m.rect(24, 9, 26, 9, 'stairs', 1);
      m.rect(18, 9, 19, 9, 'stairs', 1);
      m.rect(31, 9, 32, 9, 'stairs', 1);

      // Gently curved protective river (`y:19..20` with central bend) + Twin Cedar Bridges
      m.meanderH(4, 49, 19, 1, 26, 1, 'water', 0);
      m.rect(16, 18, 18, 21, 'bridge', 1); // West Cedar Bridge
      m.rect(31, 18, 33, 21, 'bridge', 1); // East Cedar Bridge

      // Country trails linking West Lake Verity & East Sandgem
      m.rect(3, 13, 18, 15, 'road', 1);
      m.rect(17, 11, 33, 13, 'road', 1);
      m.rect(32, 11, 50, 13, 'road', 1);
      m.rect(17, 22, 33, 24, 'road', 1);

      // Reed tall-grass pockets & palisades
      m.rect(11, 22, 15, 25, 'tall_grass', 1);
      m.rect(35, 22, 39, 25, 'tall_grass', 1);
      m.rect(21, 14, 29, 16, 'tall_grass', 1);
      m.prop(21, 22, 'fence_h');
      m.prop(22, 22, 'fence_h');
      m.prop(28, 22, 'fence_h');
      m.prop(29, 22, 'fence_h');
      m.prop(20, 23, 'signpost');
      m.prop(37, 10, 'cut_tree');

      return m.finalize(BOOK1_MAPS[0], openedChests, solved);
    },
  },

  // ==========================================================================
  // MAP 2: 心齐迷雾湖 · 古松断崖 (52×42, 湖雾)
  // ==========================================================================
  {
    id: 'map2_verity_lake',
    order: 2,
    bookTitle: '卷一 · 边霜微火篇',
    name: '心齐迷雾湖 · 古松断崖',
    subtitle: '第2幕：塞满湿苔藓的杉树根洞旁，赤日把一顶隔音铅帽递给头痛发抖的小拉鲁拉丝。',
    weather: 'lake_mist',
    width: 52,
    height: 42,
    defaultSpawn: { x: 48, y: 28, facing: 3 },
    bgm: 'overworld',
    entryDialogue: [
      {
        charId: 'elder',
        side: 'left',
        narration: true,
        chapterTitle: '第二幕序 · 杉树根里的湿苔藓',
        text: '心齐湖四周的老杉树根底常年塞着一团团湿水苔。当地猎户说，林子里住着一只孤零零的幼年拉鲁拉丝；寒灾三年来去湖边哭坟弃老的人太多，它堵不住头顶感知情绪的红角，只能钻进树洞拿湿苔捂住耳朵。',
      },
      {
        charId: 'blacksmith',
        speakerName: '阿鸣 (圆法师)',
        pokemonDexPortrait: 401,
        side: 'left',
        text: '（触角轻轻贴在松树皮上）雾里有十二双军靴……奇怪，最靠近水边那个人走路一点轻重变化都没有，像钟摆一样稳。',
      },
    ],
    portals: [
      {
        x: 50,
        y: 28,
        toMapId: 'map1_twinleaf_201',
        toX: 4,
        toY: 14,
        toFacing: 1,
        label: '东返 ► 201双桥河湾',
      },
    ],
    chests: [
      {
        id: 'c2_verity_cliff_charm',
        x: 10,
        y: 35,
        label: '南松崖猎人木匣',
        items: [
          { itemId: 'guard_charm', count: 1 },
          { itemId: 'super_potion', count: 2 },
        ],
      },
      {
        id: 'c2_mesprit_island',
        x: 24,
        y: 12,
        label: '心齐湖心神窟秘宝（需冲浪）',
        items: [
          { itemId: 'dawn_stone', count: 1 },
          { itemId: 'mystic_water', count: 1 },
        ],
      },
    ],
    npcs: [
      {
        id: 'm2_dawn_scout',
        charId: 'dawn',
        nameTag: '助手小光 [医疗包扎]',
        x: 43,
        y: 27,
        facing: 3,
        role: 'heal',
        dialogue: [
          {
            charId: 'dawn',
            side: 'left',
            text: '山梨博士派我来测心齐湖的水温，刚到林口就撞见银河团拉了警戒网。林子南崖上有只缺了左镰的飞天螳螂一直在暗处盯着他们，替我引开了两拨暗哨。',
          },
        ],
      },
      {
        id: 'm2_exiled_scholar',
        charId: 'elder',
        nameTag: '水脉老抄书匠 [赤日旧事]',
        x: 45,
        y: 25,
        facing: 2,
        role: 'talk',
        dialogue: [
          {
            charId: 'elder',
            side: 'left',
            text: '赤日二十岁那年在滨海市修供暖管网。那年第一场大霜灾，南北两个街区议会为了争三成蒸汽配额吵了整整一夜，把抢修阀门的六个学徒活活冻死在铁门外。',
          },
          {
            charId: 'elder',
            side: 'left',
            text: '第二天赤日没哭也没闹，自己拿扳手卸了议会大楼的总阀，在审讯笔录上只写了一行字：「人心是损耗率最高的劣质零件」。',
          },
        ],
      },
      {
        id: 'm2_camp_atu',
        charId: 'blacksmith',
        speciesId: 'starly',
        nameTag: '松枝夜哨·阿土 [夜话]',
        x: 44,
        y: 30,
        facing: 3,
        role: 'talk',
        dialogue: [
          {
            charId: 'blacksmith',
            speakerName: '阿土 (姆克儿)',
            pokemonDexPortrait: 396,
            side: 'left',
            text: '（把一颗吃剩一半的橙橙果核踢进草丛里）……看什么？树洞里那个红角小不点怕吵，阿憨非让我飞低点别扇响松针，累死鸟了。',
          },
        ],
      },
    ],
    encounters: [
      {
        id: 'enc3_verity_galactic',
        chapterLabel: '第二幕 · 迷雾护幼战',
        name: '树根下的苔藓',
        subtitle: '【护卫反击】在赤日静默离去后，与南崖独镰老兵「断风」两翼呼应，护住灵泉畔 Lv.5「小星」并击退伙星三波围猎！',
        recLevel: 7,
        bgm: 'boss',
        triggerX: 35,
        triggerY: 28,
        triggerRadius: 2,
        arena: { minX: 10, maxX: 39, minY: 20, maxY: 37 },
        heroBattlePos: { x: 36, y: 29, facing: 3 },
        enemyTactic: 'pincer',
        splitKind: 'terrain_divide',
        splitBrief: '深苇丛与岩礁分隔湖岸：主阵由东栈道正面迎敌，侧翼涉北湖湾浅滩迂回解围！',
        splitGroups: [
          {
            label: '北湖湾涉滩奇袭翼',
            x: 33,
            y: 22,
            facing: 3,
            companionIds: ['grass_atu', 'grass_ahan'],
            preferArchetypes: ['flier', 'striker'],
            shareRatio: 0.45,
          },
        ],
        objective: {
          kind: 'rescue',
          title: '护住灵泉旁的「小星」并击退伙星部众',
          failHint: '「小星·拉鲁拉丝」一旦力竭倒下则任务失败！',
          protectAllyName: '小星·拉鲁拉丝',
        },
        joinRewards: [
          {
            speciesId: 'ralts',
            nickname: '小星·拉鲁拉丝',
            companionId: 'star_ralts',
            bio: '在心齐湖老杉树洞里塞湿苔藓躲避人声的孤儿幼灵。总把别人的情绪说成冷热与酸苦；推开了赤日递来的隔音铅帽，选择握紧阿憨沾满苍耳的爪子同行。',
            level: 6,
            reason: '从杉树洞钻出来的【小星·拉鲁拉丝】（治愈·超能法师）攥紧你的衣摆，轻声跟入了队列。',
          },
        ],
        introDialogue: [
          {
            charId: 'cyrus',
            side: 'right',
            focusActor: 'vip_xiaoxing',
            text: '（半蹲在杉树根前，手里托着一顶内衬铅片的灰色小兜帽，语调平缓得像在念图纸）湿苔藓挡不住低频脑波，小家伙。湖岸这十几个人心里想的是升迁、恐惧和昨天克扣的军粮，你的头角已经在渗血丝了。',
          },
          {
            charId: 'dawn',
            speakerName: '小星 (拉鲁拉丝)',
            pokemonDexPortrait: 280,
            side: 'left',
            focusActor: 'vip_xiaoxing',
            emote: { actor: 'vip_xiaoxing', mark: '...' },
            text: '……戴上那个灰帽子，真的就听不见铁锈味的声音了吗……？……可是你胸口里一点声音都没有，像一口冻到底的枯井……',
          },
          {
            charId: 'cyrus',
            side: 'right',
            focusActor: 'vip_xiaoxing',
            text: '枯井不会泛滥，也不会淹死人。等我把三座湖底的「心」抽离干净，整片神奥都会像这顶铅帽里一样安静。你自己决定要不要伸手。',
          },
          {
            charId: 'blacksmith',
            speakerName: '阿憨 (大牙狸)',
            pokemonDexPortrait: 399,
            side: 'left',
            focusActor: 'hero_trainer',
            text: '（呼哧呼哧从芦苇丛钻出来，圆滚滚的背毛上挂满了苍耳刺，把一颗烤热的橙橙果搁在树根边）……可算赶上了。果子还热乎，捂在爪子里比石头暖和。',
          },
          {
            charId: 'dawn',
            speakerName: '小星 (拉鲁拉丝)',
            pokemonDexPortrait: 280,
            side: 'left',
            focusActor: 'vip_xiaoxing',
            text: '（伸向铅帽的指尖停在半空，缩回来轻轻碰了碰那颗带泥的温果子）……这只大狸猫跑得肺里火辣辣的，可是不苦。我不要戴你的灰帽子了。',
          },
          {
            charId: 'cyrus',
            side: 'right',
            focusActor: 'hero_trainer',
            text: '……选了一颗只能热半刻钟的果子么。随你吧。伙星，湖底波长记录仪收好，带不走的共情样本就地清理，别耽误去天冠山腰的行程。',
          },
          {
            charId: 'mars',
            side: 'right',
            focusActor: 'verity_mars_sub',
            emote: { actor: 'verity_mars_sub', mark: '怒' },
            text: '是，赤日大人！……啧，给脸不要脸的小东西！我在帷幕冻巷啃雪块那会儿，谁递给我半顶遮风的帽子？前队压进芦苇滩，把他们连那颗破果子一块踩扁！',
          },
          {
            charId: 'riley',
            speakerName: '断风 (独镰飞天螳螂)',
            pokemonDexPortrait: 123,
            side: 'left',
            focusActor: 'mentor_duanfeng_1',
            text: '（从南面二层石崖阴影里探出半截缺刃的左臂，拿右镰背敲了敲松树干）嗓门那么大，把湖心鸟都惊飞了。下面穿棉袍的小子，水边浅滩泥软走不快，老夫替你盯南崖高坡的弓手，你带人把水泉口扎紧：',
            choices: [
              {
                label: '前卫立刻卡死灵泉西侧芦苇窄口，让小星退到泉眼回血【全军守备+1】',
                flagId: 'b1_c2_spring_bastion',
                battleEffect: 'morale_def',
                followUp: [
                  {
                    charId: 'riley',
                    speakerName: '断风 (独镰飞天螳螂)',
                    pokemonDexPortrait: 123,
                    side: 'left',
                    focusActor: 'mentor_duanfeng_1',
                    text: '嗯，认得借灵泉地利，没乱阵脚。南坡两只远程小崽子交给我这把旧镰刀。',
                  },
                ],
              },
              {
                label: '主力顺南侧石阶抢攻二层断崖，先废掉敌军高台火器【全军攻势+1】',
                flagId: 'b1_c2_cliff_sweep',
                battleEffect: 'resolve_atk',
                followUp: [
                  {
                    charId: 'mars',
                    side: 'right',
                    focusActor: 'verity_mars_sub',
                    text: '想抢南崖？高台含羞苞与戴鲁比给我盯死石阶口！',
                  },
                ],
              },
            ],
          },
        ],
        midEvents: [
          {
            turn: 3,
            dialogue: [
              {
                charId: 'dawn',
                speakerName: '小星 (拉鲁拉丝)',
                pokemonDexPortrait: 280,
                side: 'left',
                focusActor: 'vip_xiaoxing',
                text: '湖面上有翅膀拍水的急促动静……那个红头发姐姐耳朵后面有冻疮疤，她一着急就会派飞兵抄近路！',
              },
            ],
            spawns: [
              { speciesId: 'zubat', level: 7, x: 22, y: 21, facing: 2, aiRole: 'vanguard', trainerTag: '掠湖奇袭·超音蝠' },
              { speciesId: 'zubat', level: 7, x: 28, y: 21, facing: 2, aiRole: 'vanguard', trainerTag: '掠湖奇袭·超音蝠' },
              { speciesId: 'croagunk', level: 7, x: 14, y: 28, facing: 1, aiRole: 'vanguard', trainerTag: '泥滩毒刃·不良蛙' },
            ],
          },
          {
            turn: 5,
            dialogue: [
              {
                charId: 'riley',
                speakerName: '断风 (独镰飞天螳螂)',
                pokemonDexPortrait: 123,
                side: 'left',
                focusActor: 'mentor_duanfeng_1',
                text: '伙星身边的魅力喵动了——它的抓击速度快，别让脆皮法师站在它五格冲刺线上，拿厚皮的前卫去顶！',
              },
            ],
            spawns: [
              { speciesId: 'houndour', level: 7, x: 12, y: 33, facing: 1, aiRole: 'vanguard', trainerTag: '南崖增援·戴鲁比' },
              { speciesId: 'stunky', level: 7, x: 12, y: 25, facing: 1, aiRole: 'vanguard', trainerTag: '西滩增援·臭鼬噗' },
            ],
          },
          {
            turn: 8,
            dialogue: [
              {
                charId: 'mars',
                side: 'right',
                text: '北岸林道封锁班怎么还没把人拿下？二线猎犬班顺西岸沙洲包上去！',
              },
            ],
            spawns: [
              { speciesId: 'houndour', level: 7, x: 12, y: 33, facing: 1, aiRole: 'vanguard', trainerTag: '西岸火猎·戴鲁比' },
              { speciesId: 'croagunk', level: 7, x: 14, y: 28, facing: 1, aiRole: 'vanguard', trainerTag: '西岸毒刺·不良蛙' },
              { speciesId: 'zubat', level: 7, x: 25, y: 21, facing: 2, aiRole: 'vanguard', trainerTag: '湖雾飞蝠·超音蝠' },
            ],
          },
        ],
        victoryDialogue: [
          {
            charId: 'mars',
            side: 'right',
            focusActor: 'hero_trainer',
            text: '（一脚踢飞地上那顶沾了泥的灰铅帽，捂着发麻的手腕后退）……半小时前我在真砂海崖刚料理了一个横冲直撞的黄毛小子，你们双叶村的人怎么一个比一个难缠！撤回祝庆市！',
          },
          {
            charId: 'dawn',
            speakerName: '小星 (拉鲁拉丝)',
            pokemonDexPortrait: 280,
            side: 'left',
            focusActor: 'hero_trainer',
            text: '（蹲下来一点点替阿憨拔掉背毛上的苍耳刺）……你刚才说的黄毛哥哥，是不是总是看怀表？那姐姐身上有他宝可梦留下的烧焦味……他往东边真砂镇去了。',
          },
          {
            charId: 'riley',
            speakerName: '断风 (独镰飞天螳螂)',
            pokemonDexPortrait: 123,
            side: 'right',
            focusActor: 'hero_trainer',
            text: '（习惯性地抬起空荡荡的左半截前臂想去按刀柄，顿了一下又放下）行了，小娃娃有人照看，老夫也该往北摸摸银河团运煤车的底。',
          },
          {
            charId: 'hero',
            side: 'left',
            focusActor: 'hero_trainer',
            text: '前辈一路替我们护了南崖，不留下同走一段么？',
          },
          {
            charId: 'riley',
            speakerName: '断风 (独镰飞天螳螂)',
            pokemonDexPortrait: 123,
            side: 'right',
            focusActor: 'hero_trainer',
            text: '老夫睡觉打呼噜，还爱喝凉水，跟你们年轻人凑一块嫌闹腾。记住把鞋带系紧些，过【202山谷】时多看两边崖顶——走喽。',
          },
        ],
        units: [
          {
            actorKey: 'vip_xiaoxing',
            speciesId: 'ralts',
            nickname: '小星·拉鲁拉丝',
            companionId: 'star_ralts',
            isVipRescue: true,
            level: 5,
            x: 30,
            y: 28,
            facing: 3,
            team: 'ally',
            hpMult: 1.25,
            trainerTag: '树洞幼灵',
          },
          {
            actorKey: 'mentor_duanfeng_1',
            speciesId: 'scyther',
            nickname: '断风',
            companionId: 'duanfeng',
            level: 13,
            x: 27,
            y: 34,
            facing: 3,
            team: 'ally',
            trainerTag: '独镰老兵',
          },
          // 10 initial enemies + 5 mid-battle spawns = 15-unit tactical lakefront battle!
          { speciesId: 'geodude', level: 6, x: 24, y: 27, facing: 1, aiRole: 'vanguard', trainerTag: '浅滩重甲·小拳石' },
          { speciesId: 'geodude', level: 6, x: 24, y: 30, facing: 1, aiRole: 'vanguard', trainerTag: '浅滩重甲·小拳石' },
          { speciesId: 'croagunk', level: 7, x: 25, y: 32, facing: 1, aiRole: 'vanguard', trainerTag: '芦苇毒刺·不良蛙' },
          { speciesId: 'stunky', level: 6, x: 21, y: 28, facing: 1, aiRole: 'vanguard', trainerTag: '中路毒雾·臭鼬噗' },
          { speciesId: 'zubat', level: 6, x: 26, y: 23, facing: 2, aiRole: 'vanguard', trainerTag: '湖面游哨·超音蝠' },
          { speciesId: 'houndour', level: 7, x: 19, y: 26, facing: 1, aiRole: 'guard', trainerTag: '岸防法师·戴鲁比' },
          { speciesId: 'budew', level: 7, x: 20, y: 34, facing: 1, aiRole: 'guard', trainerTag: '南崖射手·含羞苞' },
          { speciesId: 'abra', level: 7, x: 16, y: 34, facing: 1, aiRole: 'guard', trainerTag: '南崖念师·凯西' },
          { speciesId: 'glameow', level: 8, x: 15, y: 29, facing: 1, aiRole: 'boss', isBoss: true, trainerTag: '伙星亲卫·魅力喵' },
          {
            actorKey: 'verity_mars_sub',
            isTrainer: true,
            trainerId: 'mars',
            speciesId: 'glameow',
            level: 8,
            x: 12,
            y: 29,
            facing: 1,
            aiRole: 'boss',
            isBoss: true,
          },
        ],
        drops: [
          { itemId: 'potion', min: 3, max: 4 },
          { itemId: 'shard_blue', min: 2, max: 4 },
          { itemId: 'berry_leppa', min: 2, max: 3 },
        ],
      },
    ],
    buildGrid: (openedChests, solved) => {
      const m = createMapCanvas(52, 42, 'grass', 1, 'tree_pine', '心齐迷雾湖 · 古松断崖');
      m.forest(0, 0, 51, 41, 'tree_pine', 'tree_oak');

      // Sculpted Lake Verity natural oval basin & eastern pine trail
      m.ellipse(24, 21, 18, 16, 'grass', 1);
      m.rect(9, 23, 49, 36, 'grass', 1);
      m.forest(41, 4, 50, 23, 'tree_pine', 'tree_maple_gold');
      m.rect(28, 27, 49, 29, 'road', 1);

      // Curved Lake Verity waters + sandy coves + central Mesprit Shrine Island
      m.ellipse(24, 14, 15, 9, 'sand', 1);
      m.ellipse(24, 13, 13, 8, 'water', 0);
      m.ellipse(24, 12, 4, 3, 'grass', 1);
      m.rect(23, 14, 25, 14, 'sand', 1);
      m.building(23, 10, 3, 2, 'cave_entrance');

      // Southern Two-Tier Pine Escarpment (`height = 2`) with dual stone stairs
      m.rect(9, 33, 29, 37, 'rock', 2);
      m.rect(28, 32, 29, 32, 'stairs', 1);
      m.rect(17, 32, 18, 32, 'stairs', 1);

      // Healing Spring & Mossy Reed Beds
      m.grid[28][29].terrain = 'heal_spring';
      m.rect(21, 25, 27, 27, 'tall_grass', 1);
      m.rect(31, 31, 37, 34, 'tall_grass', 1);
      m.prop(31, 26, 'flowerbed');
      m.prop(32, 26, 'flowerbed');
      m.prop(42, 26, 'lantern');

      return m.finalize(BOOK1_MAPS[1], openedChests, solved);
    },
  },

  // ==========================================================================
  // MAP 3: 真砂军港 · 202号九曲山谷 (54×48, 晴海风)
  // ==========================================================================
  {
    id: 'map3_sandgem_202',
    order: 3,
    bookTitle: '卷一 · 边霜微火篇',
    name: '真砂军港 · 202九曲山谷',
    subtitle: '第3幕：阿驯把受伤的右手藏在袖筒里向博士索要进化石；北面九曲窄谷传来锁着铁箍的苦力岩蛇爬行声。',
    weather: 'clear',
    width: 54,
    height: 48,
    defaultSpawn: { x: 3, y: 36, facing: 1 },
    bgm: 'overworld',
    entryDialogue: [
      {
        charId: 'elder',
        side: 'left',
        narration: true,
        chapterTitle: '第三幕序 · 袖筒里的绷带',
        text: '真砂研究所靠海的后窗吹进咸涩的冷风。比你们早到半个时辰的阿驯站在标本架前，右手一直插在夹克兜里不肯拿出来，袖口隐约透出一圈刚缠上的药布。',
      },
      {
        charId: 'barry',
        side: 'right',
        text: '山梨博士，柜子第三格那两块火之石和觉醒石放在这儿也是落灰，先借我记在账上。伙星手里的魅力喵过几天就会进化成东施喵，按部就班慢慢练根本追不上他们的步子。',
      },
      {
        charId: 'rowan',
        side: 'left',
        text: '你右手虎口是被魅力喵的突袭震裂的吧，阿驯。连自己搭档换气的步点都没摸顺，硬塞进化石只会把它的骨头催垮。',
      },
      {
        charId: 'barry',
        side: 'right',
        text: '（看见你们进门，脸色僵了一瞬，从怀里摸出两瓶好伤药搁在桌角，眼睛却盯着窗外）……心齐湖你们守下来了？……桌上那两瓶药是我多领的，你们带着大牙狸和圆法师过202山谷走得慢，挨了炸别赖我没留药。',
      },
      {
        charId: 'barry',
        side: 'right',
        text: '我先走一步去祝庆市摸镇星的水路船坞。这次我会算准巡逻换班的钟点——不用你们在后头替我补窟窿。',
      },
      {
        charId: 'dawn',
        speakerName: '小星 (拉鲁拉丝)',
        pokemonDexPortrait: 280,
        side: 'left',
        text: '（看着阿驯快步出门的背影轻声说）他把怀表链子攥得勒进肉里了……他不是嫌阿憨大哥慢，他是怕自己又像双叶桥那天一样晚到半刻钟。',
      },
    ],
    portals: [
      {
        x: 1,
        y: 36,
        toMapId: 'map1_twinleaf_201',
        toX: 49,
        toY: 12,
        toFacing: 3,
        label: '西返 ► 201双桥河湾',
      },
      {
        x: 27,
        y: 2,
        toMapId: 'map4_jubilife_canal',
        toX: 13,
        toY: 40,
        toFacing: 0,
        label: '北上 ► 祝庆运河城 · 断魂桥',
      },
    ],
    chests: [
      {
        id: 'c3_sandgem_beach',
        x: 35,
        y: 43,
        label: '真砂海岸漂流铁箱',
        items: [
          { itemId: 'water_stone', count: 1 },
          { itemId: 'super_potion', count: 2 },
        ],
      },
      {
        id: 'c3_r202_east_ridge',
        x: 43,
        y: 10,
        label: '202东崖哨卡弹药箱',
        items: [
          { itemId: 'charcoal', count: 1 },
          { itemId: 'pp_ether', count: 2 },
        ],
      },
    ],
    npcs: [
      {
        id: 'm3_prof_rowan',
        charId: 'rowan',
        nameTag: '山梨博士 [连队编成]',
        x: 10,
        y: 35,
        facing: 2,
        role: 'party',
        dialogue: [
          {
            charId: 'rowan',
            side: 'left',
            text: '阿驯父亲桄榔常年驻守北方对战开拓区，村里大人从小总对阿驯说「将来双叶镇就指望你了」，把这孩子逼得一刻也不敢停脚。去202山谷前先整编好队列吧。',
          },
        ],
      },
      {
        id: 'm3_nurse_joy',
        charId: 'nurse',
        nameTag: '乔伊小姐 [战地医院]',
        x: 23,
        y: 35,
        facing: 2,
        role: 'heal',
        dialogue: [
          {
            charId: 'nurse',
            side: 'left',
            text: '阿驯走前死活不肯打麻药，包扎完自己搭档就冒风北上了。你们全队的体力与PP已经恢复妥当！',
          },
        ],
      },
      {
        id: 'm3_move_relearner',
        charId: 'relearner',
        nameTag: '招式回忆爷爷 [旧招找回]',
        x: 31,
        y: 36,
        facing: 2,
        role: 'relearn',
        dialogue: [
          {
            charId: 'relearner',
            speakerName: '招式回忆爷爷',
            side: 'left',
            text: '呵呵，老朽跟着山梨博士的旧书箱住在真砂港。孩子们升级时不管是跳过了新招式，还是想重拾小时候忘掉的看家本领，老朽随时免费替它们想起来！',
          },
        ],
      },
      {
        id: 'm3_mart_craft',
        charId: 'blacksmith',
        nameTag: '军需老铁匠 [黑金旧档]',
        x: 34,
        y: 35,
        facing: 2,
        role: 'craft',
        dialogue: [
          {
            charId: 'blacksmith',
            side: 'left',
            text: '心齐湖帮你们守南崖的独镰飞天螳螂？那是十年前黑金三号井救援队副队长【断风】！当年塌方死了三十七个矿工，事后矿务局公示的认罪书上按着断风的红手印，说他贪生擅离闸口。',
          },
          {
            charId: 'blacksmith',
            side: 'left',
            text: '可奇就奇在，那份认罪书递上去第二天，原本要被矿主赖掉的三十七户遗属抚恤煤，一斤不少全发下来了……这账你们自己细品吧。',
          },
        ],
      },
      {
        id: 'm3_camp_ahan',
        charId: 'blacksmith',
        speciesId: 'bidoof',
        nameTag: '木桩旁·阿憨 [夜话]',
        x: 15,
        y: 37,
        facing: 1,
        role: 'talk',
        dialogue: [
          {
            charId: 'blacksmith',
            speakerName: '阿憨 (大牙狸)',
            pokemonDexPortrait: 399,
            side: 'left',
            text: '（正拿门牙把阿驯留下的伤药木塞咬松一点）阿驯少爷手肿着拧得太死，小星力气小肯定拔不开。俺先给它咬松半扣，战场上用着顺手。',
          },
        ],
      },
      {
        id: 'm3_camp_xiaoxing',
        charId: 'dawn',
        speciesId: 'ralts',
        nameTag: '海堤旁·小星 [夜话]',
        x: 28,
        y: 37,
        facing: 2,
        role: 'talk',
        dialogue: [
          {
            charId: 'dawn',
            speakerName: '小星 (拉鲁拉丝)',
            pokemonDexPortrait: 280,
            side: 'left',
            text: '北面山谷风里有一股铁箍勒进石头缝的闷响……好像有大家伙脖子被夹住了喘不上气。',
          },
        ],
      },
    ],
    encounters: [
      {
        id: 'enc4_r202_bend',
        chapterLabel: '第三幕 · 山谷地雷伏击',
        name: '铁箍与三道弯',
        subtitle: '【地雷游击】九曲窄谷前排竟是锁着神经铁箍的黑金苦力岩蛇！借三道弯圆柑雷阵炸停重甲，抢登南北高崖破掉后排督矿火炮！',
        recLevel: 9,
        bgm: 'battle',
        triggerX: 16,
        triggerY: 19,
        triggerRadius: 2,
        arena: { minX: 8, maxX: 41, minY: 6, maxY: 25 },
        heroBattlePos: { x: 13, y: 20, facing: 1 },
        enemyTactic: 'phalanx',
        splitKind: 'terrain_divide',
        splitBrief: '九曲断崖将我军上下分割：主阵卡住南谷底，高崖组居西北二层岩脊俯冲侧击敌军密集盾墙！',
        splitGroups: [
          {
            label: '西北二层岩脊组',
            x: 17,
            y: 11,
            facing: 1,
            companionIds: ['grass_atu', 'star_ralts'],
            preferArchetypes: ['flier', 'artillery', 'striker'],
            shareRatio: 0.45,
          },
        ],
        objective: {
          kind: 'rout',
          title: '利用谷道地雷与南北双高崖，击溃银河督矿押运队',
          failHint: '正面硬撼重甲大岩蛇损耗极大，诱其踩雷减防后从高崖集火！',
        },
        prelaidMines: [
          { x: 19, y: 17, team: 'player' },
          { x: 22, y: 19, team: 'player' },
          { x: 25, y: 14, team: 'player' },
          { x: 28, y: 12, team: 'player' },
        ],
        introDialogue: [
          {
            charId: 'grunt_m',
            speakerName: '银河督矿官',
            side: 'right',
            focusActor: 'r202_convoy_boss',
            text: '把发报机电压再调高一格。前面三道弯树草太深，让黑金矿坑拉来的两条大岩蛇顶在头里趟路——冥王博士给它们颈椎扣了止痛环，挨两发土雷照样能爬。',
          },
          {
            charId: 'dawn',
            speakerName: '小星 (拉鲁拉丝)',
            pokemonDexPortrait: 280,
            side: 'left',
            focusActor: 'hero_trainer',
            emote: { actor: 'hero_trainer', mark: '!' },
            text: '（轻轻拽住阿憨正要拉雷弦的爪子）……最前头那条大岩蛇眼睛已经磨瞎了一只，它是替后面两只小拳石挡鞭子才自己爬到第一排来的。',
          },
          {
            charId: 'blacksmith',
            speakerName: '阿土 (姆克儿)',
            pokemonDexPortrait: 396,
            side: 'left',
            focusActor: 'hero_trainer',
            text: '瞎不瞎的一尾巴扫过来，阿鸣那半拉身子骨就碎成渣了。要当好人等打赢了拿钳子慢慢撬，现在谁撤掉谷口地雷我跟谁急！',
          },
          {
            charId: 'blacksmith',
            speakerName: '阿憨 (大牙狸)',
            pokemonDexPortrait: 399,
            side: 'left',
            focusActor: 'hero_trainer',
            text: '圆柑雷装的是碎果壳和硝粉，只崩松石甲缝、炸不断骨头。把它们震停在弯道里，咱们顺两边石梯摸后头那个摁电钮的督官便是：',
            choices: [
              {
                label: '阿憨谷口补雷拖住岩蛇，轻装分南北石阶直扑后排督矿火炮【游击雷火补给】',
                flagId: 'b1_c3_flank_commissar',
                battleEffect: 'guerrilla_mine',
                followUp: [
                  {
                    charId: 'blacksmith',
                    speakerName: '阿土 (姆克儿)',
                    pokemonDexPortrait: 396,
                    side: 'left',
                    focusActor: 'hero_trainer',
                    text: '这还差不多。北崖那几只盯哨的超音蝠归我清理，后排法师跟紧石阶！',
                  },
                ],
              },
              {
                label: '全军先扼守西谷窄口结阵，待重甲逐个踩雷破防后稳步推进【全军守备+1】',
                flagId: 'b1_c3_chokepoint_grind',
                battleEffect: 'morale_def',
                followUp: [
                  {
                    charId: 'dawn',
                    speakerName: '小星 (拉鲁拉丝)',
                    pokemonDexPortrait: 280,
                    side: 'left',
                    focusActor: 'hero_trainer',
                    text: '嗯……等它们停在弯道不动了，我站在二层坡上替前排阿憨大哥续航。',
                  },
                ],
              },
            ],
          },
        ],
        midEvents: [
          {
            turn: 3,
            dialogue: [
              {
                charId: 'grunt_m',
                speakerName: '银河督矿官',
                side: 'right',
                focusActor: 'r202_convoy_boss',
                emote: { actor: 'r202_convoy_boss', mark: '怒' },
                text: '岩蛇石甲缝卡进圆柑硝渣动不了了！东坡护卫队压下山道，别叫游击队摸到火炮车旁边！',
              },
            ],
            spawns: [
              { speciesId: 'croagunk', level: 9, x: 35, y: 11, facing: 3, aiRole: 'vanguard', trainerTag: '护车刀手·不良蛙' },
              { speciesId: 'houndour', level: 9, x: 36, y: 14, facing: 3, aiRole: 'vanguard', trainerTag: '随军火铳·戴鲁比' },
              { speciesId: 'zubat', level: 8, x: 30, y: 8, facing: 3, aiRole: 'vanguard', trainerTag: '东崖飞哨·超音蝠' },
            ],
          },
          {
            turn: 5,
            dialogue: [
              {
                charId: 'blacksmith',
                speakerName: '阿鸣 (圆法师)',
                pokemonDexPortrait: 401,
                side: 'left',
                focusActor: 'hero_trainer',
                text: '督矿官腰上挂着的铜盒子在滋滋响——只要打掉他身旁那只鸭嘴火兽，前头受控的矿兽就听不见电哨了！',
              },
            ],
            spawns: [
              { speciesId: 'stunky', level: 9, x: 38, y: 10, facing: 3, aiRole: 'vanguard', trainerTag: '后卫毒兵·臭鼬噗' },
            ],
          },
          {
            turn: 8,
            dialogue: [
              {
                charId: 'grunt_m',
                speakerName: '山谷设伏队长',
                side: 'right',
                text: '后坡预备班顶住北口，别让他们顺石阶抢上高台！',
              },
            ],
            spawns: [
              { speciesId: 'geodude', level: 9, x: 35, y: 11, facing: 3, aiRole: 'vanguard', trainerTag: '后坡岩卫·小拳石' },
              { speciesId: 'houndour', level: 9, x: 36, y: 14, facing: 3, aiRole: 'vanguard', trainerTag: '后坡火铳·戴鲁比' },
              { speciesId: 'zubat', level: 8, x: 30, y: 8, facing: 2, aiRole: 'vanguard', trainerTag: '高崖夜蝠·超音蝠' },
            ],
          },
        ],
        victoryDialogue: [
          {
            charId: 'blacksmith',
            speakerName: '阿憨 (大牙狸)',
            pokemonDexPortrait: 399,
            side: 'left',
            focusActor: 'hero_trainer',
            text: '（拿铁钳卡进大岩蛇颈后的生锈卡扣，使劲一别崩断了铁销）……行了老哥，扣子松了。这铁箍内圈磨得全是干血痂，回东边山洞养着去吧。',
          },
          {
            charId: 'blacksmith',
            speakerName: '阿土 (姆克儿)',
            pokemonDexPortrait: 396,
            side: 'left',
            focusActor: 'hero_trainer',
            emote: { actor: 'hero_trainer', mark: '!' },
            text: '喂，别光顾着放石头蛇——我在督矿官翻倒的电台本子上瞧见一行刚抄的收报记录：「戌正二刻，北船坞饵船已钩住双叶黄发闯入者，镇星部合闸」。',
          },
          {
            charId: 'dawn',
            speakerName: '小星 (拉鲁拉丝)',
            pokemonDexPortrait: 280,
            side: 'left',
            focusActor: 'hero_trainer',
            text: '是阿驯哥哥……他去烧船坞的换班钟点，原本就是镇星故意漏给他的假时刻表。我们快往北去祝庆运河！',
          },
        ],
        units: [
          // 10 initial enemies + 4 mid-battle spawns = 14-unit winding S-canyon guerrilla ambush!
          { speciesId: 'onix', level: 9, x: 22, y: 17, facing: 3, aiRole: 'vanguard', trainerTag: '戴箍重甲·大岩蛇' },
          { speciesId: 'onix', level: 9, x: 27, y: 13, facing: 3, aiRole: 'vanguard', trainerTag: '戴箍重甲·大岩蛇' },
          { speciesId: 'geodude', level: 8, x: 23, y: 19, facing: 3, aiRole: 'vanguard', trainerTag: '铁箍苦力·小拳石' },
          { speciesId: 'geodude', level: 8, x: 26, y: 15, facing: 3, aiRole: 'vanguard', trainerTag: '铁箍苦力·小拳石' },
          { speciesId: 'croagunk', level: 9, x: 25, y: 20, facing: 3, aiRole: 'vanguard', trainerTag: '押队鞭手·不良蛙' },
          { speciesId: 'stunky', level: 8, x: 29, y: 16, facing: 3, aiRole: 'vanguard', trainerTag: '侧卫毒兵·臭鼬噗' },
          { speciesId: 'zubat', level: 8, x: 24, y: 10, facing: 3, aiRole: 'vanguard', trainerTag: '北崖飞哨·超音蝠' },
          { speciesId: 'houndour', level: 9, x: 31, y: 15, facing: 3, aiRole: 'guard', trainerTag: '随车火炮·戴鲁比' },
          { speciesId: 'budew', level: 9, x: 33, y: 19, facing: 3, aiRole: 'guard', trainerTag: '南崖射手·含羞苞' },
          { speciesId: 'magmar', level: 10, x: 34, y: 12, facing: 3, aiRole: 'boss', isBoss: true, trainerTag: '督战重炮·鸭嘴火兽' },
          {
            actorKey: 'r202_convoy_boss',
            isTrainer: true,
            trainerId: 'grunt_m',
            nickname: '银河督矿官',
            speciesId: 'magmar',
            level: 10,
            x: 37,
            y: 12,
            facing: 3,
            aiRole: 'boss',
            isBoss: true,
          },
        ],
        drops: [
          { itemId: 'super_potion', min: 2, max: 4 },
          { itemId: 'shard_red', min: 3, max: 4 },
          { itemId: 'apricorn', min: 3, max: 5 },
        ],
      },
    ],
    buildGrid: (openedChests, solved) => {
      const m = createMapCanvas(54, 48, 'grass', 1, 'tree_oak', '真砂军港 · 202九曲山谷');
      m.forest(0, 0, 53, 47, 'tree_oak', 'tree_maple_gold');

      // Sandgem Coastal Outpost & Curved Southern Bay
      m.rect(3, 29, 43, 41, 'grass', 1);
      m.rect(5, 35, 39, 38, 'town_floor', 1);
      m.rect(2, 35, 5, 37, 'road', 1);

      m.building(8, 30, 6, 4, 'prof_lab');
      m.building(21, 30, 5, 4, 'pokecenter');
      m.building(32, 31, 5, 3, 'pokemart');
      m.building(5, 39, 4, 3, 'house_teal');
      m.prop(16, 35, 'street_lamp');
      m.prop(28, 35, 'street_lamp');

      m.rect(16, 38, 20, 42, 'road', 1);
      m.meanderH(10, 42, 43, 1, 20, 1, 'sand', 1);
      m.rect(8, 45, 44, 46, 'water', 0);

      // Route 202 Winding S-Curve Ambush Canyon + Twin Elevated Ambush Plateaus (`height=2`)
      m.rect(7, 5, 45, 26, 'grass', 1);
      m.rect(14, 22, 18, 34, 'road', 1);
      m.rect(25, 2, 29, 9, 'road', 1);

      // S-bend canyon road
      m.rect(11, 18, 24, 20, 'road', 1);
      m.rect(21, 13, 29, 18, 'road', 1);
      m.rect(26, 9, 39, 14, 'road', 1);

      // North-West & South-East High-Ground Escarpments (`height=2`)
      m.rect(9, 8, 19, 15, 'rock', 2);
      m.rect(14, 16, 15, 16, 'stairs', 1);
      m.rect(20, 11, 20, 12, 'stairs', 1);

      m.rect(31, 17, 43, 23, 'rock', 2);
      m.rect(30, 18, 30, 19, 'stairs', 1);
      m.rect(36, 16, 37, 16, 'stairs', 1);

      m.prop(21, 12, 'boulder', true);
      m.prop(26, 20, 'boulder', true);
      m.rect(16, 21, 23, 24, 'tall_grass', 1);
      m.rect(31, 6, 40, 8, 'tall_grass', 1);

      return m.finalize(BOOK1_MAPS[2], openedChests, solved);
    },
  },

  // ==========================================================================
  // MAP 4: 祝庆运河城 · 断魂长桥 (56×44, 寒雨)
  // ==========================================================================
  {
    id: 'map4_jubilife_canal',
    order: 4,
    bookTitle: '卷一 · 边霜微火篇',
    name: '祝庆运河城 · 断魂长桥',
    subtitle: '第4幕：镇星拿着三百逃难矿工的通行名册开出交换条件；断风把油布磨刀石塞进你怀里，一个人走向北引桥销钉。',
    weather: 'marsh_rain',
    width: 56,
    height: 44,
    defaultSpawn: { x: 13, y: 40, facing: 0 },
    bgm: 'overworld',
    entryDialogue: [
      {
        charId: 'elder',
        side: 'left',
        narration: true,
        chapterTitle: '第四幕序 · 祝庆西岸的冰雨',
        text: '祝庆市纵贯南北的石砌大运河在冬雨里涨起了黑水。东岸通往黑金矿山的铁索桥已被银河驻军拉起一半，三百余名背着铺盖卷的逃难矿工挤在西岸货栈屋檐下，冷雨顺着草帽檐往下淌。',
      },
      {
        charId: 'looker',
        side: 'right',
        text: '（压低湿透的风衣领子从邮筒后闪出来）小声点，我是国际刑警【帅哥】。你们那个看怀表的朋友半个时辰前摸进北船坞想烧粮船，正撞上【镇星】和【伙星】调换岗哨的埋伏圈。',
      },
      {
        charId: 'looker',
        side: 'right',
        text: '那只少了一把左镰的飞天螳螂刚才硬闯北巷替他打开了一道缺口，现在两边主力正往中央木桥压过来。先在南街棚子备好药，这一仗不能恋战，过桥到东岸才是活路！',
      },
    ],
    portals: [
      {
        x: 13,
        y: 42,
        toMapId: 'map3_sandgem_202',
        toX: 27,
        toY: 4,
        toFacing: 2,
        label: '南返 ► 202九曲山谷',
      },
      {
        x: 53,
        y: 21,
        toMapId: 'map5_r203_shrine',
        toX: 3,
        toY: 22,
        toFacing: 1,
        label: '东入荒谷 ► 203石林 · 玄铁古祠',
      },
    ],
    chests: [
      {
        id: 'c4_jubilife_west_dock',
        x: 5,
        y: 36,
        label: '西船坞走私木箱',
        items: [
          { itemId: 'razor_claw', count: 1 },
          { itemId: 'super_potion', count: 3 },
        ],
      },
      {
        id: 'c4_jubilife_east_watch',
        x: 46,
        y: 11,
        label: '运河东岸哨楼储物箱',
        items: [
          { itemId: 'pp_ether', count: 3 },
          { itemId: 'guard_charm', count: 1 },
        ],
      },
    ],
    npcs: [
      {
        id: 'm4_canal_medic',
        charId: 'nurse',
        nameTag: '义勇医护员 [雨棚包扎]',
        x: 18,
        y: 37,
        facing: 3,
        role: 'heal',
        dialogue: [
          {
            charId: 'nurse',
            side: 'left',
            text: '镇星以前是帷幕市政厅管粮仓调拨的文书，说话从来不急不恼，可算起人命账来比刀子还冷。桥面只有三格宽，千万别跟南北两支15级干部亲卫死磕，撕开桥口哨兵就往东撤！',
          },
        ],
      },
      {
        id: 'm4_refugee_miner',
        charId: 'elder',
        nameTag: '黑金逃难老矿工 [认出断风]',
        x: 9,
        y: 37,
        facing: 1,
        role: 'talk',
        dialogue: [
          {
            charId: 'elder',
            side: 'left',
            text: '刚才在北街口替那黄毛后生挡刀的独镰飞天螳螂，路过俺箩筐边时顺手替俺家的娃子紧了紧草鞋带……那手法跟十年前三号井的【断风】一模一样。',
          },
          {
            charId: 'elder',
            side: 'left',
            text: '当年俺们矿工听信矿务局告示，往他窝棚门上泼过煤水……今天他瞧见俺，连句重话都没讲，只催俺们抱紧娃子靠东桥站。',
          },
        ],
      },
    ],
    encounters: [
      {
        id: 'enc5_jubilife_looker',
        chapterLabel: '第四幕 · 运河战略大撤退',
        name: '磨刀石与北引桥',
        subtitle: '【战略撤退】南北两大干部重兵合围！小星悄悄解下护符想独自过桥换取难民通行；掩护至少3名同伴与主将抢渡东岸绿区！',
        recLevel: 11,
        bgm: 'boss',
        triggerX: 15,
        triggerY: 23,
        triggerRadius: 2,
        arena: { minX: 6, maxX: 36, minY: 8, maxY: 31 },
        heroBattlePos: { x: 15, y: 21, facing: 1 },
        enemyTactic: 'pincer',
        splitKind: 'story_split',
        splitBrief: '宵禁铁栅切断祝庆南北街坊：主阵困于南钟楼街，北坊组与帅哥隔在北巷，须会合破桥东撤！',
        splitGroups: [
          {
            label: '北坊石街接应组',
            x: 16,
            y: 14,
            facing: 0,
            companionIds: ['grass_atu', 'grass_ahan'],
            preferArchetypes: ['tank', 'flier', 'striker'],
            shareRatio: 0.45,
          },
        ],
        objective: {
          kind: 'escape',
          title: '掩护至少3名伙伴与主将踏入运河东岸【翠绿撤离区】',
          failHint: '南北双干部亲卫源源不断，不可贪战，击破桥面封锁线迅速东渡！',
          escapeZone: { minX: 32, maxX: 36, minY: 18, maxY: 24 },
          minEscapeCount: 3,
        },
        introDialogue: [
          {
            charId: 'saturn',
            side: 'right',
            focusActor: 'jub_saturn',
            text: '（撑着一把黑布伞站在南街石阶上，翻开手里的防水登记簿）西岸滞留矿工三百一十二人，外加你们这支双叶乡勇。南北河堤我已经封死了，强行冲桥，伤亡率至少在七成以上。',
          },
          {
            charId: 'saturn',
            side: 'right',
            focusActor: 'jub_saturn',
            text: '我在帷幕粮政署干过六年，最烦无意义的损耗。心齐湖那只拉鲁拉丝走过来跟我回总部校准锁链，我立刻签发三百一十二张东岸通行票，连北巷那个被困的黄毛小子也一并放行。',
          },
          {
            charId: 'dawn',
            speakerName: '小星 (拉鲁拉丝)',
            pokemonDexPortrait: 280,
            side: 'left',
            focusActor: 'hero_trainer',
            emote: { actor: 'hero_trainer', mark: '...' },
            text: '（没吭声，趁阿憨盯着南街时悄悄解下自己身上的守护护符塞进阿鸣背袋里，低着头往桥西铁栏外迈了两步）……',
          },
          {
            charId: 'riley',
            speakerName: '断风 (独镰飞天螳螂)',
            pokemonDexPortrait: 123,
            side: 'left',
            focusActor: 'ally_duanfeng_bridge',
            text: '（右镰刀鞘横过来轻轻挡在小星脑门前，把她拨回阿憨身后）鞋带散了就蹲下系，乱走什么。这位管账的大人，十年前黑金矿务局跟老夫谈抚恤煤的时候，也是拿这么一本厚册子哄人的。',
          },
          {
            charId: 'mars',
            side: 'right',
            focusActor: 'jub_mars',
            emote: { actor: 'jub_mars', mark: '怒' },
            text: '跟这帮不见棺材不落泪的土包子费什么口舌，镇星！东施喵、毒骷蛙南北压上去，看他们拿什么过三格宽的木桥！',
          },
          {
            charId: 'hero',
            side: 'left',
            focusActor: 'hero_trainer',
            summonActors: { thrower: 'hero_trainer', targets: ['ALL_PLAYER_MONS'] },
            text: '阿憨，牵紧小星的披风角，一个也不准少。东桥口只有轻装哨卡，全军听令向东突围：',
            choices: [
              {
                label: '精锐集中火力一鼓撞碎东桥哨兵，抢开过河通道【决死突围攻势+1】',
                flagId: 'b1_c4_spearhead_bridge',
                battleEffect: 'resolve_atk',
                followUp: [
                  {
                    charId: 'looker',
                    side: 'left',
                    focusActor: 'ally_looker',
                    text: '难民队伍已经顺桥栏往东挪了！我和断风前辈替你们在西广场拖住南北重装营！',
                  },
                ],
              },
              {
                label: '前卫在十字街口布雷阻滞南北追兵，梯次掩护后排先渡河【殿后铁壁+1】',
                flagId: 'b1_c4_echelon_retreat',
                battleEffect: 'morale_def',
                followUp: [
                  {
                    charId: 'blacksmith',
                    speakerName: '阿憨 (大牙狸)',
                    pokemonDexPortrait: 399,
                    side: 'left',
                    focusActor: 'hero_trainer',
                    text: '小星和阿鸣先走桥中间，俺在西桥头埋颗雷断后头毒蛙的路！',
                  },
                ],
              },
            ],
          },
        ],
        midEvents: [
          {
            turn: 3,
            removeActors: ['ally_duanfeng_bridge'],
            markMissingCompanionId: 'duanfeng',
            dialogue: [
              {
                charId: 'saturn',
                side: 'right',
                focusActor: 'jub_saturn',
                text: '难民过半桥了。北门黑鲁加骑队直接顺北栈桥冲进主桥腰部，把木桥连人一起截断。',
              },
              {
                charId: 'riley',
                speakerName: '断风 (独镰飞天螳螂)',
                pokemonDexPortrait: 123,
                side: 'left',
                text: '（伸手从怀里摸出一块包着油布的旧磨刀石，隔着桥栏抛进你怀里）小子，替老夫揣两天，运河水太腥，泡过的油石磨不出快刀。',
              },
              {
                charId: 'riley',
                speakerName: '断风 (独镰飞天螳螂)',
                pokemonDexPortrait: 123,
                side: 'left',
                text: '阿土那小雀子飞得高，替老夫瞧瞧东岸排水涵洞锈没锈死就行。……北引桥这根铁销子从北边才拔得动，你们走好，别回头看水花。',
              },
              {
                charId: 'blacksmith',
                speakerName: '阿土 (姆克儿)',
                pokemonDexPortrait: 396,
                side: 'left',
                focusActor: 'hero_trainer',
                emote: { actor: 'hero_trainer', mark: '!' },
                text: '喂！老螳螂你站在北侧拔销子你自己踩哪儿——！！……北栈桥塌进黑水里了！别停脚，先把人带进东岸绿区！！',
              },
            ],
            spawns: [
              { speciesId: 'houndoom', level: 13, x: 13, y: 10, facing: 2, aiRole: 'vanguard', trainerTag: '北门追骑·黑鲁加' },
              { speciesId: 'golbat', level: 13, x: 18, y: 10, facing: 2, aiRole: 'vanguard', trainerTag: '跨河追兵·大嘴蝠' },
              { speciesId: 'croagunk', level: 11, x: 13, y: 29, facing: 0, aiRole: 'vanguard', trainerTag: '南街追兵·不良蛙' },
            ],
          },
          {
            turn: 5,
            dialogue: [
              {
                charId: 'looker',
                side: 'left',
                focusActor: 'ally_looker',
                text: '东岸接应绳索已经拴好了！已有同伴抵达对岸就尽快让主将也踏入绿色撤离格，我从南水门撤离！',
              },
            ],
            spawns: [
              { speciesId: 'zubat', level: 11, x: 24, y: 13, facing: 2, aiRole: 'vanguard', trainerTag: '封河飞蝠·超音蝠' },
              { speciesId: 'stunky', level: 11, x: 11, y: 20, facing: 1, aiRole: 'vanguard', trainerTag: '西巷伏兵·臭鼬噗' },
            ],
          },
          {
            turn: 8,
            dialogue: [
              {
                charId: 'looker',
                side: 'left',
                text: '北街哨卡又调了一队巡夜骑兵追尾！前队抓紧掩护同伴踩进东巷绿区！',
              },
            ],
            spawns: [
              { speciesId: 'houndour', level: 11, x: 13, y: 10, facing: 2, aiRole: 'vanguard', trainerTag: '追击火骑·戴鲁比' },
              { speciesId: 'golbat', level: 11, x: 18, y: 10, facing: 2, aiRole: 'vanguard', trainerTag: '追击猎蝠·大嘴蝠' },
              { speciesId: 'croagunk', level: 11, x: 11, y: 20, facing: 1, aiRole: 'vanguard', trainerTag: '巷战毒兵·不良蛙' },
            ],
          },
        ],
        victoryDialogue: [
          {
            charId: 'elder',
            side: 'left',
            narration: true,
            chapterTitle: '运河东堤 · 油布里的磨刀石',
            text: '东岸铁闸落下时，河面只浮上来两块劈裂的杉木桥板。主将怀里的油布包还带着断风胸口的余温，打开来，磨刀石背面用刀尖刻着一行小字：「三号井抚恤清讫，玄铁勿念」。',
          },
          {
            charId: 'barry',
            side: 'right',
            focusActor: 'hero_trainer',
            emote: { actor: 'hero_trainer', mark: '...' },
            text: '（从东岸芦苇暗渠里爬上来，双手拧着湿透的围巾，指节发白）……船坞那张换班表是镇星昨天下午刚改的。我如果多等半刻钟跟你核对电台本子，前辈根本不用去拔那根桥销。',
          },
          {
            charId: 'hero',
            side: 'left',
            focusActor: 'hero_trainer',
            text: '阿驯，断风前辈留下的这块油石，你一起拿着吧，我们往东去203山谷休整。',
          },
          {
            charId: 'barry',
            side: 'right',
            focusActor: 'hero_trainer',
            text: '（往后退了半步，把手背到身后）……搁你包里吧。我现在手抖，拿不稳前辈的东西。黑金城北坡有一条运煤野道，我去摸镇星煤车的哨位——没把今天欠下的账算清之前，我先不回队里吃锅饭。',
          },
          {
            charId: 'blacksmith',
            speakerName: '阿土 (姆克儿)',
            pokemonDexPortrait: 396,
            side: 'left',
            focusActor: 'hero_trainer',
            text: '……走了也好，省得我看见他就想啄人。……我去下游涵洞口转了两圈，铁栅栏被什么硬家伙从里头劈开了一道缝，水太急瞧不见影。先往东进【203石林】避雨吧。',
          },
        ],
        units: [
          {
            actorKey: 'ally_duanfeng_bridge',
            speciesId: 'scyther',
            nickname: '断风',
            companionId: 'duanfeng',
            level: 14,
            x: 15,
            y: 15,
            facing: 0,
            team: 'ally',
            trainerTag: '北桥断后',
          },
          {
            actorKey: 'ally_looker',
            isTrainer: true,
            trainerId: 'looker',
            speciesId: 'croagunk',
            level: 12,
            x: 13,
            y: 23,
            facing: 2,
            team: 'ally',
          },
          // Bridge pickets (breakable!) + overwhelming North & South Commander columns (12 initial + 5 spawns = 17 units!)
          { speciesId: 'stunky', level: 10, x: 23, y: 20, facing: 3, aiRole: 'vanguard', trainerTag: '封桥轻哨·臭鼬噗' },
          { speciesId: 'geodude', level: 10, x: 25, y: 22, facing: 3, aiRole: 'vanguard', trainerTag: '桥头盾兵·小拳石' },
          { speciesId: 'zubat', level: 10, x: 26, y: 18, facing: 3, aiRole: 'vanguard', trainerTag: '运河飞哨·超音蝠' },
          { speciesId: 'houndour', level: 10, x: 30, y: 21, facing: 3, aiRole: 'guard', trainerTag: '东桥火铳·戴鲁比' },
          { speciesId: 'onix', level: 12, x: 14, y: 13, facing: 2, aiRole: 'vanguard', trainerTag: '北街铁壁·大岩蛇' },
          { speciesId: 'houndour', level: 12, x: 18, y: 13, facing: 2, aiRole: 'vanguard', trainerTag: '北街火炮·戴鲁比' },
          { speciesId: 'glameow', level: 12, x: 11, y: 12, facing: 2, aiRole: 'vanguard', trainerTag: '伙星快刀·魅力喵' },
          { speciesId: 'croagunk', level: 12, x: 15, y: 27, facing: 0, aiRole: 'vanguard', trainerTag: '南街毒刃·不良蛙' },
          { speciesId: 'graveler', level: 12, x: 18, y: 28, facing: 0, aiRole: 'vanguard', trainerTag: '南街重甲·隆隆石' },
          { speciesId: 'purugly', level: 15, x: 10, y: 10, facing: 2, aiRole: 'guard', isBoss: true, trainerTag: '伙星王牌·东施喵' },
          { speciesId: 'toxicroak', level: 15, x: 10, y: 29, facing: 0, aiRole: 'guard', isBoss: true, trainerTag: '镇星王牌·毒骷蛙' },
          {
            actorKey: 'jub_mars',
            isTrainer: true,
            trainerId: 'mars',
            speciesId: 'purugly',
            level: 15,
            x: 8,
            y: 10,
            facing: 1,
            aiRole: 'boss',
            isBoss: true,
          },
          {
            actorKey: 'jub_saturn',
            isTrainer: true,
            trainerId: 'saturn',
            speciesId: 'toxicroak',
            level: 15,
            x: 8,
            y: 29,
            facing: 1,
            aiRole: 'boss',
            isBoss: true,
          },
        ],
        drops: [
          { itemId: 'super_potion', min: 3, max: 4 },
          { itemId: 'berry_oran', min: 3, max: 5 },
        ],
      },
    ],
    buildGrid: (openedChests, solved) => {
      const m = createMapCanvas(56, 44, 'town_floor', 1, 'tree_oak', '祝庆运河城 · 断魂长桥');
      m.forest(0, 0, 55, 43, 'tree_oak', 'tree_pine');

      // West Jubilife Canal Plaza & Streets (`x:4..24`) + East Canal Bank & Outskirts (`x:28..52`)
      m.rect(4, 6, 24, 41, 'town_floor', 1);
      m.rect(28, 8, 52, 35, 'grass', 1);
      m.rect(28, 17, 42, 26, 'town_floor', 1);

      // Grand Jubilife Canal (`x:25..27`) + 3-Row Central Wooden Drawbridge (`y:19..22`)
      m.rect(25, 5, 27, 40, 'water', 0);
      m.rect(25, 19, 27, 22, 'bridge', 1);

      m.rect(12, 8, 16, 41, 'road', 1);
      m.rect(16, 19, 52, 22, 'road', 1);

      m.building(5, 6, 4, 3, 'galactic_tower');
      m.building(5, 16, 4, 3, 'house_teal');
      m.building(5, 31, 4, 3, 'dojo_small');
      m.building(17, 32, 5, 4, 'pokecenter');
      m.building(38, 12, 4, 3, 'house_green');

      m.prop(22, 18, 'street_lamp');
      m.prop(22, 23, 'street_lamp');
      m.prop(29, 18, 'street_lamp');
      m.prop(29, 23, 'street_lamp');
      m.rect(42, 24, 49, 29, 'tall_grass', 1);

      return m.finalize(BOOK1_MAPS[3], openedChests, solved);
    },
  },

  // ==========================================================================
  // MAP 5: 203荒谷石林 · 玄铁古祠 (54×42, 晴风)
  // ==========================================================================
  {
    id: 'map5_r203_shrine',
    order: 5,
    bookTitle: '卷一 · 边霜微火篇',
    name: '203荒谷石林 · 玄铁古祠',
    subtitle: '第5幕：青石碑背面刻着三十七个矿工名字，唯独「断风」二字被人用指骨生生凿上了一道深叉。',
    weather: 'clear',
    width: 54,
    height: 42,
    defaultSpawn: { x: 3, y: 22, facing: 1 },
    bgm: 'overworld',
    entryDialogue: [
      {
        charId: 'elder',
        side: 'left',
        narration: true,
        chapterTitle: '第五幕序 · 指骨凿出的碑文',
        text: '越过祝庆东郊乱石岗，203号山谷的北崖上立着一座荒废的山神旧祠。祠前青石碑正面无字，背面却密密麻麻刻着三十七个歪斜的名字——笔画边缘没有铁凿棱角，竟是有人十年来用缠布的指骨一点点抠出来的。',
      },
      {
        charId: 'looker',
        side: 'right',
        text: '我从水路追上来了！这是我刚从祝庆旧市政档案库翻出来的《三号井抚恤煤发放底册》——上面那个按手印替全队背下渎职罪名换遗属口粮的人，正是断风！去碑前找玄铁最小的徒弟【铁拳】吧！',
      },
    ],
    portals: [
      {
        x: 1,
        y: 22,
        toMapId: 'map4_jubilife_canal',
        toX: 51,
        toY: 21,
        toFacing: 3,
        label: '西返 ► 祝庆运河城',
      },
      {
        x: 52,
        y: 20,
        toMapId: 'map6_oreburgh_citadel',
        toX: 3,
        toY: 16,
        toFacing: 1,
        label: '东出矿关 ► 黑金炭都 · 三层城塞',
      },
    ],
    chests: [
      {
        id: 'c5_r203_pond_island',
        x: 20,
        y: 33,
        label: '荒谷南潭浅洲遗物',
        items: [
          { itemId: 'super_potion', count: 3 },
          { itemId: 'shard_yellow', count: 3 },
        ],
      },
      {
        id: 'c5_r203_shrine_top',
        x: 46,
        y: 7,
        label: '玄铁古祠香案木匣',
        items: [
          { itemId: 'pp_ether', count: 3 },
          { itemId: 'kings_metal', count: 1 },
        ],
      },
    ],
    npcs: [
      {
        id: 'm5_looker_camp',
        charId: 'looker',
        nameTag: '国际刑警帅哥 [荒谷营火]',
        x: 10,
        y: 24,
        facing: 1,
        role: 'heal',
        dialogue: [
          {
            charId: 'looker',
            side: 'left',
            text: '前方黑金城全是大岩蛇、隆隆石与头盖龙组成的岩石盾墙。不把祠堂上面那位苦练十年【劈瓦】的格斗武者请下山，我们很难正面撬开黑金城门。',
          },
        ],
      },
      {
        id: 'm5_camp_aming',
        charId: 'blacksmith',
        speciesId: 'kricketot',
        nameTag: '水潭边·阿鸣 [夜话]',
        x: 14,
        y: 26,
        facing: 2,
        role: 'talk',
        dialogue: [
          {
            charId: 'blacksmith',
            speakerName: '阿鸣 (圆法师)',
            pokemonDexPortrait: 401,
            side: 'left',
            text: '（轻轻摩挲着小星塞进他袋子里的守护护符）……在祝庆桥上我腿抖得迈不开步子，小星比我还小，却想着一个人去换大家……下一仗我一定站到她斜前头那一格去。',
          },
        ],
      },
    ],
    encounters: [
      {
        id: 'enc6_r203_barry',
        chapterLabel: '第五幕 · 荒谷残碑求贤',
        name: '无字碑背面的刻痕',
        subtitle: '【双阶攻坚】守碑十年的石匠孤徒「铁拳·腕力」认出了断风的磨刀石！分南北双梯攻上三层古祠，解开那纸抚恤认罪书的真相！',
        recLevel: 12,
        bgm: 'battle',
        triggerX: 25,
        triggerY: 18,
        triggerRadius: 2,
        arena: { minX: 19, maxX: 48, minY: 6, maxY: 25 },
        heroBattlePos: { x: 22, y: 19, facing: 1 },
        enemyTactic: 'phalanx',
        splitKind: 'pincer_breach',
        splitBrief: '荒谷草洼隔开南北双石阶：主阵攻南坡正阶，北翼由北麓断崖同步仰攻敌方密集台阵！',
        splitGroups: [
          {
            label: '北麓断崖仰攻翼',
            x: 25,
            y: 10,
            facing: 1,
            companionIds: ['grass_atu', 'star_ralts'],
            preferArchetypes: ['flier', 'artillery', 'striker'],
            shareRatio: 0.45,
          },
        ],
        objective: {
          kind: 'rout',
          title: '分南北两道石阶仰攻古祠高台，在实战中折服「铁拳·腕力」',
          failHint: '古祠二层与三层有念力凯西与山雀居高临下，善用深草掩护两翼合围！',
        },
        joinRewards: [
          {
            speciesId: 'machop',
            nickname: '铁拳·腕力',
            companionId: 'tiequan_machop',
            bio: '黑金救援队长玄铁收养的拣煤孤儿。买不起铁凿，用双拳在石碑背面抠出三十七名死难矿工姓名；得知盲眼养母吃了十年的抚恤煤竟是断风按手印换来的之后，默默抹平了碑上的恨痕。',
            level: 12,
            reason: '用破皮拇指擦净断风名字的【铁拳·腕力】（格斗破甲先锋）背起玄铁留下的保温铁筒（内封沉眠十年的波导遗蛋），沉默入列！',
          },
        ],
        introDialogue: [
          {
            charId: 'maylene',
            speakerName: '铁拳 (腕力)',
            pokemonDexPortrait: 66,
            side: 'right',
            focusActor: 'trial_tiequan',
            text: '（正蹲在青石碑后拿缠麻布的拳峰一锤一锤修补碑文，鼻子嗅了嗅空气里的油石味，猛地转过身）……黑金青石场的桐油磨刀石。这味道全神奥只有两个人用。',
          },
          {
            charId: 'maylene',
            speakerName: '铁拳 (腕力)',
            pokemonDexPortrait: 66,
            side: 'right',
            focusActor: 'trial_tiequan',
            emote: { actor: 'trial_tiequan', mark: '怒' },
            text: '一个是埋在这块碑底下的玄铁师父，另一个是十年前按了认罪手印、领了遣散费就再没回过矿山的【断风】。他自己不敢上这三十六级石阶见师父，倒差几个外人来替他探路？',
          },
          {
            charId: 'dawn',
            speakerName: '小星 (拉鲁拉丝)',
            pokemonDexPortrait: 280,
            side: 'left',
            focusActor: 'hero_trainer',
            text: '不是遣散费……这块石头上全是运河冷水的苦味，他把油石扔给我们的时候，北引桥已经塌了……',
          },
          {
            charId: 'maylene',
            speakerName: '铁拳 (腕力)',
            pokemonDexPortrait: 66,
            side: 'right',
            focusActor: 'trial_tiequan',
            text: '少拿死活哄俺！俺不识几个字，只认得拳头底下硬不硬。想把纸卷递上香案，先带你的队伍踏过俺这山祠两道石阶再说：',
            choices: [
              {
                label: '正面接下他的武者规矩，分南北双梯堂堂正正攻上祠堂【全军攻势+1】',
                flagId: 'b1_c5_honorable_climb',
                battleEffect: 'resolve_atk',
                followUp: [
                  {
                    charId: 'maylene',
                    speakerName: '铁拳 (腕力)',
                    pokemonDexPortrait: 66,
                    side: 'right',
                    focusActor: 'trial_tiequan',
                    text: '干脆！荒谷同修的弟兄们，守住南北梯口，瞧瞧这帮外乡人的下盘稳不稳！',
                  },
                ],
              },
              {
                label: '借荒谷深草掩护稳步推进，先清扫外围游骑再合围高阶【全军守备+1】',
                flagId: 'b1_c5_steady_brush',
                battleEffect: 'morale_def',
                followUp: [
                  {
                    charId: 'blacksmith',
                    speakerName: '阿憨 (大牙狸)',
                    pokemonDexPortrait: 399,
                    side: 'left',
                    focusActor: 'hero_trainer',
                    text: '石阶窄，俺和主将走南坡草丛吸火力，阿土盯紧上头偷袭的飞鸟！',
                  },
                ],
              },
            ],
          },
        ],
        midEvents: [
          {
            turn: 3,
            dialogue: [
              {
                charId: 'maylene',
                speakerName: '铁拳 (腕力)',
                pokemonDexPortrait: 66,
                side: 'right',
                focusActor: 'trial_tiequan',
                text: '队形倒没散！山涧东侧的小火马游骑出林，冲一冲他们的后排看看成色！',
              },
            ],
            spawns: [
              { speciesId: 'ponyta', level: 11, x: 45, y: 21, facing: 3, aiRole: 'vanguard', trainerTag: '荒谷游骑·小火马' },
              { speciesId: 'staravia', level: 12, x: 43, y: 10, facing: 3, aiRole: 'vanguard', trainerTag: '祠顶猛禽·姆克鸟' },
            ],
          },
          {
            turn: 6,
            dialogue: [
              {
                charId: 'barry',
                side: 'left',
                text: '东坡垭口还有一拨矿道守备队压下来了——稳住高地石阶，别急着孤军冒进！',
              },
            ],
            spawns: [
              { speciesId: 'geodude', level: 12, x: 45, y: 21, facing: 3, aiRole: 'vanguard', trainerTag: '垭口重盾·小拳石' },
              { speciesId: 'ponyta', level: 12, x: 43, y: 10, facing: 3, aiRole: 'vanguard', trainerTag: '垭口轻骑·小火马' },
            ],
          },
          {
            turn: 9,
            dialogue: [
              {
                charId: 'grunt_m',
                speakerName: '关口巡防长',
                side: 'right',
                text: '黑金外哨预备班全员出击，把道路口给我钉死！',
              },
            ],
            spawns: [
              { speciesId: 'staravia', level: 12, x: 43, y: 10, facing: 3, aiRole: 'vanguard', trainerTag: '巡空猎隼·姆克鸟' },
              { speciesId: 'houndour', level: 12, x: 45, y: 21, facing: 3, aiRole: 'vanguard', trainerTag: '关口火猎·戴鲁比' },
            ],
          },
        ],
        victoryDialogue: [
          {
            charId: 'looker',
            side: 'left',
            focusActor: 'hero_trainer',
            text: '（把那本泛黄的《三号井抚恤煤底册》摊在香案石阶上）自己看第三页最后一行吧，铁拳。你瞎眼的养母李婆婆这十年每月领的四十斤过冬炭，担保人栏里按的不是矿主的章，是断风签下「擅离闸口」自毁名声换来的契书。',
          },
          {
            charId: 'looker',
            side: 'left',
            focusActor: 'hero_trainer',
            text: '当年玄铁队长用开山锤砸断断风卡在绞盘里的左镰、放落防火闸门时，塞进他怀里的除了九岁的学徒瓢太，还有祠堂里那只封着精灵蛋的保温铁筒。他若不认下逃兵罪名，矿主第二天就会断了三十七家孤寡的炭。',
          },
          {
            charId: 'maylene',
            speakerName: '铁拳 (腕力)',
            pokemonDexPortrait: 66,
            side: 'right',
            focusActor: 'hero_trainer',
            emote: { actor: 'hero_trainer', mark: '...' },
            text: '（盯着底册上那枚缺了左半边纹路的红手印看了很久，一言不发转回青石碑背面，用渗血的大拇指一点点磨平了自己十年前在「断风」二字上凿出的那道深叉）……',
          },
          {
            charId: 'maylene',
            speakerName: '铁拳 (腕力)',
            pokemonDexPortrait: 66,
            side: 'left',
            focusActor: 'hero_trainer',
            text: '（走进祠堂抱出一只焊着玄铁旧徽记的厚铁筒系在主将背上，声音哑得像砂纸）……铁筒里的蛋十年没动静了，刚才你们上石阶时在里头敲了一下。……东面黑金城的石头门，俺替你们砸。全队的重行李也归俺背。',
          },
        ],
        units: [
          // 9 initial shrine guardians + 2 flank riders = 11-unit multi-tier shrine trial!
          { speciesId: 'geodude', level: 11, x: 30, y: 15, facing: 3, aiRole: 'vanguard', trainerTag: '北阶石卫·小拳石' },
          { speciesId: 'geodude', level: 11, x: 31, y: 20, facing: 3, aiRole: 'vanguard', trainerTag: '南阶石卫·小拳石' },
          { speciesId: 'ponyta', level: 11, x: 29, y: 22, facing: 3, aiRole: 'vanguard', trainerTag: '荒谷轻骑·小火马' },
          { speciesId: 'starly', level: 11, x: 32, y: 10, facing: 3, aiRole: 'vanguard', trainerTag: '松巅飞哨·姆克儿' },
          { speciesId: 'croagunk', level: 11, x: 35, y: 17, facing: 3, aiRole: 'vanguard', trainerTag: '护碑拳徒·不良蛙' },
          { speciesId: 'machop', level: 11, x: 37, y: 13, facing: 3, aiRole: 'vanguard', trainerTag: '守祠师弟·腕力' },
          { speciesId: 'abra', level: 12, x: 40, y: 11, facing: 3, aiRole: 'guard', trainerTag: '古祠念师·凯西' },
          { speciesId: 'budew', level: 12, x: 40, y: 18, facing: 3, aiRole: 'guard', trainerTag: '古祠草灵·含羞苞' },
          {
            actorKey: 'trial_tiequan',
            speciesId: 'machop',
            nickname: '铁拳·腕力',
            level: 13,
            x: 43,
            y: 13,
            facing: 3,
            aiRole: 'boss',
            isBoss: true,
            trainerTag: '守碑孤徒',
          },
        ],
        drops: [
          { itemId: 'super_potion', min: 3, max: 4 },
          { itemId: 'pp_ether', min: 2, max: 3 },
        ],
      },
    ],
    buildGrid: (openedChests, solved) => {
      const m = createMapCanvas(54, 42, 'grass', 1, 'tree_oak', '203荒谷石林 · 玄铁古祠');
      m.forest(0, 0, 53, 41, 'tree_oak', 'tree_maple_red');

      // Winding Route 203 Craggy Valley & Southern Spring Pond
      m.rect(3, 8, 50, 35, 'grass', 1);
      m.meanderH(3, 50, 21, 2, 24, 1, 'road', 1);
      m.ellipse(20, 31, 8, 4, 'water', 0);
      m.ellipse(20, 33, 2, 1, 'sand', 1);

      // Two-Tier Ancient Shrine Plateau (`height=2` & `height=3` sanctum)
      m.rect(34, 7, 48, 19, 'rock', 2);
      m.rect(33, 12, 33, 14, 'stairs', 1);
      m.rect(38, 20, 40, 20, 'stairs', 1);

      m.rect(42, 7, 48, 14, 'ruin', 3);
      m.rect(41, 11, 41, 13, 'stairs', 2);
      m.building(44, 8, 3, 2, 'ruin_shrine');
      m.grid[15][44].terrain = 'heal_spring';

      m.rect(24, 14, 29, 17, 'tall_grass', 1);
      m.rect(32, 22, 38, 25, 'tall_grass', 1);
      m.prop(43, 14, 'statue_dragon');
      m.prop(26, 20, 'signpost');

      return m.finalize(BOOK1_MAPS[4], openedChests, solved);
    },
  },

  // ==========================================================================
  // MAP 6: 黑金炭都 · 三号熔岩井与三层山城 (58×48, 煤灰火星)
  // ==========================================================================
  {
    id: 'map6_oreburgh_citadel',
    order: 6,
    bookTitle: '卷一 · 边霜微火篇',
    name: '黑金炭都 · 三号熔岩井与山城',
    subtitle: '第6-7幕：三号竖井铁闸前保温铁筒十年初裂；三层城塞北排水渠里爬出缠着湿麻布的独镰老兵，旗台上的阿驯暗中卡死了北烽火筒。',
    puzzleHint: '三号竖井闸门：将南北矿道口东西两块圆形重力矿石推上石板，即可降下竖井铁闸！',
    weather: 'ash_embers',
    width: 58,
    height: 48,
    defaultSpawn: { x: 3, y: 16, facing: 1 },
    bgm: 'overworld',
    entryDialogue: [
      {
        charId: 'elder',
        side: 'left',
        narration: true,
        chapterTitle: '第六幕序 · 停火的高炉与三号井',
        text: '黑金城四座炼焦大高炉已熄火半月，冷硬的煤渣铺满矿区铁轨。镇星将黑金道馆改筑为三层阶梯炮垒；而南侧地底的三号熔岩竖井里，头戴玄铁旧式红盔的年轻馆主瓢太仍钉在泄水闸前。',
      },
      {
        charId: 'maylene',
        speakerName: '铁拳 (腕力)',
        pokemonDexPortrait: 66,
        side: 'left',
        text: '（没吭声，一个人走到队头把挡在路中间的半截破矿车推到沟边）……南面井口有两块重力压石，俺和草根大哥去推。先把井底下的瓢太捞上来，再去东边砸镇星那座三层石头城。',
      },
    ],
    portals: [
      {
        x: 1,
        y: 16,
        toMapId: 'map5_r203_shrine',
        toX: 50,
        toY: 20,
        toFacing: 3,
        label: '西返 ► 203石林 · 玄铁古祠',
      },
      {
        x: 14,
        y: 2,
        toMapId: 'map7_floaroma_windworks',
        toX: 26,
        toY: 40,
        toFacing: 0,
        label: '北出煤谷 ► 花苑花海 · 风车发电所',
      },
    ],
    gateRules: [
      {
        gateId: 'oreburgh_mine_gate',
        requiredSwitches: ['ore_sw_west', 'ore_sw_east'],
        unlockToast: '轰隆——东西两块配重矿石落槽，三号竖井防火铁闸缓缓升起！',
      },
    ],
    chests: [
      {
        id: 'c6_fortress_armory',
        x: 25,
        y: 6,
        label: '黑金外郭火器箱',
        items: [
          { itemId: 'fire_stone', count: 1 },
          { itemId: 'full_restore', count: 2 },
        ],
      },
      {
        id: 'c6_coal_depths',
        x: 10,
        y: 43,
        label: '三号竖井旧工具柜',
        items: [
          { itemId: 'kings_metal', count: 2 },
          { itemId: 'pp_max_elixir', count: 1 },
        ],
      },
    ],
    npcs: [
      {
        id: 'm6_oreburgh_joy',
        charId: 'nurse',
        nameTag: '矿区医护乔伊 [休整]',
        x: 16,
        y: 14,
        facing: 2,
        role: 'heal',
        dialogue: [
          {
            charId: 'nurse',
            side: 'left',
            text: '昨夜三更天有个黄发少年摸进东城烧了两车运往天冠山的精煤，撤退时左腿挨了毒骷蛙一下，被镇星锁在三层旗台石柱上……你们先下南井救出瓢太馆主，千万保重！',
          },
        ],
      },
      {
        id: 'm6_oreburgh_mart',
        charId: 'blacksmith',
        nameTag: '矿山老钳工 [军械合成]',
        x: 23,
        y: 14,
        facing: 2,
        role: 'craft',
        dialogue: [
          {
            charId: 'blacksmith',
            side: 'left',
            text: '镇星把一层正门铺了三颗红壳感应雷，踩上去半条命就没了。攻城时走南北两头侧石阶摸二层炮位——还有，北城墙根那道老排水渠昨晚有铁器刮石头的动静，怪得很。',
          },
        ],
      },
      {
        id: 'm6_move_relearner',
        charId: 'relearner',
        nameTag: '招式回忆爷爷 [旧招找回]',
        x: 25,
        y: 14,
        facing: 2,
        role: 'relearn',
        dialogue: [
          {
            charId: 'relearner',
            speakerName: '招式回忆爷爷',
            side: 'left',
            text: '攻山城前想给伙伴换回破防的【瞪眼】或是先制突袭的旧招？尽管翻老朽这本招式录便是！',
          },
        ],
      },
      {
        id: 'm6_xuan_veteran',
        charId: 'elder',
        nameTag: '三号井老司闸员 [旧事]',
        x: 10,
        y: 19,
        facing: 1,
        role: 'talk',
        dialogue: [
          {
            charId: 'elder',
            side: 'left',
            text: '十年前塌方那晚，九岁的瓢太钻进井底给爹送饭被困在南闸口，是玄铁队长拿锤柄别住闸门齿条，让断风把瓢太捆在背上爬通风管出去的。如今瓢太守的，就是当年那道老齿条闸。',
          },
        ],
      },
      {
        id: 'm6_camp_tiequan',
        charId: 'maylene',
        speciesId: 'machop',
        nameTag: '铁轨旁·铁拳 [战前夜话]',
        x: 15,
        y: 19,
        facing: 2,
        role: 'talk',
        dialogue: [
          {
            charId: 'maylene',
            speakerName: '铁拳 (腕力)',
            pokemonDexPortrait: 66,
            side: 'left',
            text: '（蹲在地上替阿憨把背袋里的五颗圆柑雷码齐，又把最沉的水囊挪到自己肩上）……别瞅俺，俺力气多得没处使。',
          },
        ],
      },
    ],
    encounters: [
      {
        id: 'enc7_oreburgh_mine',
        chapterLabel: '第六幕 · 三号竖井分兵救援',
        name: '十年前的那道铁闸',
        subtitle: '【双路救援】赤红岩浆沟将三号竖井劈为西侧铁轨道与东侧二层栈桥！限时救出南闸口的「瓢太」——第3回合铁筒遗蛋破壳参战！',
        recLevel: 14,
        bgm: 'battle',
        triggerX: 23,
        triggerY: 32,
        triggerRadius: 2,
        arena: { minX: 12, maxX: 39, minY: 29, maxY: 45 },
        heroBattlePos: { x: 21, y: 30, facing: 2 },
        enemyTactic: 'phalanx',
        splitKind: 'terrain_divide',
        splitBrief: '中脊岩柱将三号井隔成东西两道：主阵走西底层矿轨，东翼登二层岩台绕后夹击重岩方阵！',
        splitGroups: [
          {
            label: '东二层岩台迂回翼',
            x: 35,
            y: 32,
            facing: 2,
            companionIds: ['tiequan_machop', 'grass_atu', 'star_ralts'],
            preferArchetypes: ['striker', 'flier', 'artillery'],
            shareRatio: 0.45,
          },
        ],
        objective: {
          kind: 'rescue',
          title: '东西双路协同推进，解救南端铁闸前的馆主「瓢太」',
          failHint: '瓢太一旦倒下则暗道失守！须同时凿穿西道重甲并拔除东崖火炮！',
          protectAllyName: '瓢太',
        },
        introDialogue: [
          {
            charId: 'roark',
            side: 'left',
            focusActor: 'vip_roark',
            text: '（摘下被煤烟熏黑的红头盔擦了把汗，拿铁钎死死别住通风暗道的齿条）老张叔带最后一班矿工过通风井了……大岩蛇，再替我顶三刻钟，别叫火炮震塌了头顶这根旧横梁。',
          },
          {
            charId: 'grunt_f',
            speakerName: '竖井督战官',
            side: 'right',
            focusActor: 'chasm_commander',
            text: '跟十年前那帮义勇队一个臭脾气。西铁轨道两尊隆隆石堵死上面来的杂牌军，东栈桥鸭嘴火炮往齿条闸口齐射，连人带铁闸一块熔了！',
          },
          {
            charId: 'maylene',
            speakerName: '铁拳 (腕力)',
            pokemonDexPortrait: 66,
            side: 'left',
            focusActor: 'hero_trainer',
            emote: { actor: 'hero_trainer', mark: '!' },
            text: '那根横梁底下还有师父当年留的锤印子，谁敢烧它试试！主将，你背上那个旧铁筒的焊缝裂开热气了——西边铁轨归俺砸，东边高栈桥得派快脚去拆炮：',
            choices: [
              {
                label: '铁拳与前卫猛攻西侧铁轨道，正面砸穿隆隆石盾墙直抵南闸【强攻斗志+1】',
                flagId: 'b1_c6_west_rail_push',
                battleEffect: 'resolve_atk',
                followUp: [
                  {
                    charId: 'maylene',
                    speakerName: '铁拳 (腕力)',
                    pokemonDexPortrait: 66,
                    side: 'left',
                    focusActor: 'hero_trainer',
                    text: '瞧好吧！十年抠石碑练出的指头，专拆隆隆石这身硬壳！',
                  },
                ],
              },
              {
                label: '西道埋雷稳住阵线，飞兵与远程抢上东崖栈桥先拔鸭嘴火炮【游击雷火补给】',
                flagId: 'b1_c6_east_catwalk_raid',
                battleEffect: 'guerrilla_mine',
                followUp: [
                  {
                    charId: 'blacksmith',
                    speakerName: '阿土 (姆克儿)',
                    pokemonDexPortrait: 396,
                    side: 'left',
                    focusActor: 'hero_trainer',
                    text: '岩浆热气烘得羽毛发干，正好借上升气流掠过东崖切他们后排！',
                  },
                ],
              },
            ],
          },
        ],
        midEvents: [
          {
            turn: 3,
            hatchCompanion: {
              speciesId: 'riolu',
              nickname: '苍牙·利欧路',
              companionId: 'cangya_riolu',
              bio: '封在玄铁队长保温铁筒里整整十年的波导幼崽。此前经手者皆怀惧意与算计而始终未醒；直至回到三号竖井旧梁下，听见阿憨与铁拳平稳滚烫的脉搏才顶开筒盖落地。',
              level: 14,
              x: 22,
              y: 31,
              facing: 2,
            },
            spawns: [
              { speciesId: 'golbat', level: 13, x: 14, y: 31, facing: 1, aiRole: 'vanguard', trainerTag: '矿顶夜袭·大嘴蝠' },
              { speciesId: 'houndour', level: 13, x: 34, y: 32, facing: 3, aiRole: 'guard', trainerTag: '东栈增援·戴鲁比' },
            ],
            dialogue: [
              {
                charId: 'dawn',
                speakerName: '小星 (拉鲁拉丝)',
                pokemonDexPortrait: 280,
                side: 'left',
                focusActor: 'hero_trainer',
                emote: { actor: 'hero_trainer', mark: '!' },
                text: '主将慢点跑——背上铁筒的铅封自己弹开了，里头伸出一只蓝黑色的小爪子！',
              },
              {
                charId: 'riley',
                speakerName: '苍牙 (初生利欧路)',
                pokemonDexPortrait: 447,
                side: 'left',
                focusActor: 'hero_trainer',
                text: '（揉了揉第一次见火光的眼睛，抬头望向南端那根焦黑的旧铁梁，又歪头听了听铁拳胸口的心跳）……铁筒外面总算不吵了。南头扶着铁钎的那个人，心跳跟十年前把我塞进筒里那双手一模一样。',
              },
              {
                charId: 'riley',
                speakerName: '苍牙 (初生利欧路)',
                pokemonDexPortrait: 447,
                side: 'left',
                focusActor: 'hero_trainer',
                text: '我叫【苍牙】。西边那块最厚的石头交给我跟缠布拳头的大哥一起敲。',
              },
            ],
          },
          {
            turn: 5,
            dialogue: [
              {
                charId: 'roark',
                side: 'left',
                focusActor: 'vip_roark',
                text: '通风井铁门落锁了，矿工全安全了！你们再往前推两步，我和大岩蛇就能反过来夹击井底督战官！',
              },
            ],
            spawns: [
              { speciesId: 'graveler', level: 13, x: 15, y: 39, facing: 1, aiRole: 'vanguard', trainerTag: '西侧巷道·隆隆石' },
            ],
          },
          {
            turn: 8,
            dialogue: [
              {
                charId: 'roark',
                side: 'left',
                focusActor: 'vip_roark',
                text: '东侧煤车轨又有重甲兵顺坡滑下来了，当心两翼夹击！',
              },
            ],
            spawns: [
              { speciesId: 'graveler', level: 14, x: 34, y: 32, facing: 3, aiRole: 'vanguard', trainerTag: '东轨重岩·隆隆石' },
              { speciesId: 'golbat', level: 13, x: 14, y: 31, facing: 2, aiRole: 'vanguard', trainerTag: '坑道夜蝠·大嘴蝠' },
            ],
          },
        ],
        victoryDialogue: [
          {
            charId: 'roark',
            side: 'left',
            focusActor: 'hero_trainer',
            text: '（看着地上滚落的保温旧铁筒，指尖摸过上面模糊的「玄铁」刻字，眼圈微红却忍住没掉泪）……当年断风前辈把我放在矿医院台阶上就走了，连这只铁筒被他藏在哪座山神祠里都没留话。',
          },
          {
            charId: 'roark',
            side: 'left',
            focusActor: 'hero_trainer',
            text: '地面东头那座三层城塞不能再拖了——镇星今天天亮前收到北面百代市的调令，准备把高炉零件和旗台上锁着的那个黄发少年一并押走。我带大岩蛇替你们撞西外门，回地面整补完立刻攻城！',
          },
        ],
        units: [
          {
            actorKey: 'vip_roark',
            isTrainer: true,
            trainerId: 'roark',
            isVipRescue: true,
            speciesId: 'onix',
            level: 14,
            x: 21,
            y: 42,
            facing: 0,
            team: 'ally',
            hpMult: 1.4,
          },
          { speciesId: 'onix', nickname: '瓢太的大岩蛇', level: 14, x: 19, y: 41, facing: 0, team: 'ally', trainerTag: '护闸巨岩' },
          // West Rail Heavy Phalanx + East Elevated Catwalk Artillery (11 initial + 3 spawns = 14 units!)
          { speciesId: 'geodude', level: 13, x: 17, y: 34, facing: 0, aiRole: 'vanguard', trainerTag: '西轨盾兵·小拳石' },
          { speciesId: 'graveler', level: 14, x: 20, y: 35, facing: 0, aiRole: 'vanguard', trainerTag: '西轨重甲·隆隆石' },
          { speciesId: 'graveler', level: 13, x: 16, y: 37, facing: 0, aiRole: 'vanguard', trainerTag: '西轨重甲·隆隆石' },
          { speciesId: 'croagunk', level: 13, x: 19, y: 39, facing: 2, aiRole: 'vanguard', trainerTag: '围闸刀手·不良蛙' },
          { speciesId: 'stunky', level: 13, x: 23, y: 41, facing: 3, aiRole: 'vanguard', trainerTag: '围闸毒兵·臭鼬噗' },
          { speciesId: 'zubat', level: 13, x: 27, y: 33, facing: 3, aiRole: 'vanguard', trainerTag: '跨沟飞蝠·超音蝠' },
          { speciesId: 'golbat', level: 13, x: 26, y: 37, facing: 3, aiRole: 'vanguard', trainerTag: '熔岩猎蝠·大嘴蝠' },
          { speciesId: 'houndour', level: 13, x: 30, y: 35, facing: 3, aiRole: 'guard', trainerTag: '东崖火铳·戴鲁比' },
          { speciesId: 'budew', level: 13, x: 31, y: 38, facing: 3, aiRole: 'guard', trainerTag: '东崖毒射·含羞苞' },
          { speciesId: 'magmar', level: 14, x: 32, y: 40, facing: 3, aiRole: 'guard', isBoss: true, trainerTag: '东崖重炮·鸭嘴火兽' },
          {
            actorKey: 'chasm_commander',
            isTrainer: true,
            trainerId: 'grunt_f',
            nickname: '竖井督战官',
            speciesId: 'magmar',
            level: 14,
            x: 34,
            y: 41,
            facing: 3,
            aiRole: 'boss',
            isBoss: true,
          },
        ],
        drops: [
          { itemId: 'super_potion', min: 3, max: 4 },
          { itemId: 'shard_red', min: 3, max: 5 },
        ],
      },
      {
        id: 'enc8_oreburgh_gym_roark',
        chapterLabel: '第七幕 · 黑金三层山城夺旗',
        name: '排水暗渠与三层石阶',
        subtitle: '【三层攻城夺旗】被囚旗台的阿驯暗中用皮带扣卡死了镇星的北路烽火筒！绕开正门红雷区仰攻三层城塞，迎断风暗渠归队，登顶 (51,13) 夺旗！',
        recLevel: 16,
        bgm: 'boss',
        triggerX: 30,
        triggerY: 13,
        triggerRadius: 2,
        arena: { minX: 27, maxX: 54, minY: 5, maxY: 22 },
        heroBattlePos: { x: 29, y: 13, facing: 1 },
        enemyTactic: 'phalanx',
        splitKind: 'pincer_breach',
        splitBrief: '山岳炮垒正面重甲盾墙极厚：主阵牵制南阶，北翼由北角楼石阶分路登城破阵！',
        splitGroups: [
          {
            label: '北角楼登城突击翼',
            x: 30,
            y: 7,
            facing: 1,
            companionIds: ['cangya_riolu', 'grass_atu', 'star_ralts'],
            preferArchetypes: ['striker', 'flier', 'artillery'],
            shareRatio: 0.45,
          },
        ],
        objective: {
          kind: 'seize',
          title: '突破三层山岳炮垒，踏上山巅金色旗台 (51,13) 夺旗！',
          failHint: '一层中路埋有3颗敌方红雷，分南北两道石阶清剿二层火炮再登三层！',
          seizeTile: { x: 51, y: 13 },
        },
        prelaidMines: [
          { x: 35, y: 12, team: 'enemy' },
          { x: 36, y: 13, team: 'enemy' },
          { x: 35, y: 14, team: 'enemy' },
        ],
        badgeReward: { id: 'coal', name: '石炭战章' },
        introDialogue: [
          {
            charId: 'saturn',
            side: 'right',
            focusActor: 'citadel_saturn',
            text: '（站在三层石坛边缘低头核对怀表）比预计晚了一刻钟。看来三号井的督战队没顶住。传令拉响北塔烟筒，叫外围巡逻骑队提前回援——嗯？引火簧怎么卡住了？',
          },
          {
            charId: 'barry',
            side: 'right',
            focusActor: 'citadel_saturn',
            text: '（手腕拴在旗杆石座上，靴底踩着半截崩断的铜皮带扣，抬头冲城下喊，声音沙哑却极稳）北塔烟筒被我拿鞋扣别死了，外头骑兵至少要晚四个回合才听得见动静！',
          },
          {
            charId: 'barry',
            side: 'right',
            focusActor: 'citadel_saturn',
            text: '正门三块灰砖底下埋着红壳感应雷，二层北台是毒蔷薇、南台是鸭嘴火兽，换弹空当在双数步！……按你们平时慢吞吞的步子走两侧石梯，别往中门抢！',
          },
          {
            charId: 'saturn',
            side: 'right',
            focusActor: 'citadel_saturn',
            emote: { actor: 'citadel_saturn', mark: '...' },
            text: '……挨了一夜冻，倒把我的布防图背熟了。无妨，三层石阶高差两丈，头盖龙与毒骷蛙守住内门，凭底下那几只河狸和野雀，走到天黑也摸不着旗杆。',
          },
          {
            charId: 'blacksmith',
            speakerName: '阿憨 (大牙狸)',
            pokemonDexPortrait: 399,
            side: 'left',
            focusActor: 'hero_trainer',
            text: '（从包里摸出阿驯在真砂留下的那瓶拧松了木塞的好伤药揣在胸口）那少爷这回报的钟点准得很。主将，中门红雷咱们不踩，顺南北石阶一步步往上凿：',
            choices: [
              {
                label: '南北双梯齐头并进，铁拳与苍牙分拆两翼重盾抢占二层炮台【全军铁壁+1】',
                flagId: 'b1_c7_twin_stair_siege',
                battleEffect: 'morale_def',
                followUp: [
                  {
                    charId: 'roark',
                    side: 'left',
                    focusActor: 'ally_roark_siege',
                    text: '南梯交给我掩护！二层银河地板视野开阔，贴近一格废掉他们的远程炮手！',
                  },
                ],
              },
              {
                label: '全军鼓足锐气强攻北翼突破口，速夺高地直指三层旗台【总攻斗志+1】',
                flagId: 'b1_c7_north_spear_rush',
                battleEffect: 'resolve_atk',
                followUp: [
                  {
                    charId: 'blacksmith',
                    speakerName: '阿土 (姆克儿)',
                    pokemonDexPortrait: 396,
                    side: 'left',
                    focusActor: 'hero_trainer',
                    text: '黄毛小子在上面替咱们省了四回合追兵，再磨蹭可就让人看笑话了——跟紧北阶！',
                  },
                ],
              },
            ],
          },
        ],
        midEvents: [
          {
            turn: 3,
            rejoinCompanion: {
              speciesId: 'scyther',
              nickname: '断风·飞天螳螂',
              companionId: 'duanfeng',
              bio: '祝庆北引桥落水后顺着十年前修过的煤矿地下暗渠爬回黑金城的老救援副队长。浑身缠着湿麻布，见着师弟铁拳第一句话仍是挑他出拳漏了左肩空当，此后常驻连队右翼。',
              level: 16,
              x: 41,
              y: 6,
              facing: 2,
            },
            storyShock: {
              allBosses: true,
              hpDropPercent: 18,
              defStageDrop: 2,
              banner: '【剧情奇袭 · 断风暗渠破阵】',
              detail: '断风自地下暗渠突入高台斩断射击架，敌军主将阵脚大乱（防御-2阶，开启破甲处决窗口）！',
            },
            dialogue: [
              {
                charId: 'saturn',
                side: 'right',
                focusActor: 'citadel_saturn',
                text: '二层北台毒蔷薇压住石阶拐角，别放那个格斗系腕力上来——',
              },
              {
                charId: 'riley',
                speakerName: '断风 (独镰飞天螳螂)',
                pokemonDexPortrait: 123,
                side: 'left',
                emote: { actor: 'hero_trainer', mark: '!' },
                text: '（北城墙根的铁篦子哐当一声从底下顶翻，缠着半身湿麻布的青色身影翻上二层垛口，右镰顺势削断了毒蔷薇身前的射击架）……咳，这老排水沟十年没清淤，差点把老夫憋死在里头。',
              },
              {
                charId: 'maylene',
                speakerName: '铁拳 (腕力)',
                pokemonDexPortrait: 66,
                side: 'left',
                focusActor: 'hero_trainer',
                text: '（站在石阶半腰浑身一僵，拳头攥得咔吧响，嘴唇哆嗦了半天只憋出一句）……师、师兄……李婆婆今年的四十斤冬炭，昨天刚送到屋里……',
              },
              {
                charId: 'riley',
                speakerName: '断风·飞天螳螂',
                pokemonDexPortrait: 123,
                side: 'left',
                text: '送到就成，省得老太太夜里咳嗽。……发什么呆，刚才挥劈瓦左肩还是漏了半寸空当，玄铁当年拿柳条抽你手背全白抽了！先把眼前这几块硬骨头啃下来，下来城墙把老夫那块油石还我！',
              },
            ],
          },
          {
            turn: 5,
            dialogue: [
              {
                charId: 'saturn',
                side: 'right',
                focusActor: 'citadel_saturn',
                text: '外围巡逻骑队总算看见火光回援了！堵住西外门，把他们夹死在二层平台！',
              },
            ],
            spawns: [
              { speciesId: 'houndoom', level: 15, x: 28, y: 8, facing: 1, aiRole: 'vanguard', trainerTag: '回援冥骑·黑鲁加' },
              { speciesId: 'golbat', level: 15, x: 28, y: 18, facing: 1, aiRole: 'vanguard', trainerTag: '回援飞蝠·大嘴蝠' },
            ],
          },
          {
            turn: 8,
            dialogue: [
              {
                charId: 'saturn',
                side: 'right',
                focusActor: 'citadel_saturn',
                text: '想夺黑金城门总旗，先踏过我的二线重甲卫队再说！',
              },
            ],
            spawns: [
              { speciesId: 'graveler', level: 15, x: 28, y: 8, facing: 1, aiRole: 'vanguard', trainerTag: '护城重岩·隆隆石' },
              { speciesId: 'croagunk', level: 15, x: 28, y: 18, facing: 1, aiRole: 'vanguard', trainerTag: '护城毒卫·不良蛙' },
            ],
          },
          {
            turn: 11,
            dialogue: [
              {
                charId: 'roark',
                side: 'left',
                text: '敌方外围预备队已尽数投入，击破镇星主将即可夺回城塞总旗！',
              },
            ],
            spawns: [
              { speciesId: 'golbat', level: 15, x: 28, y: 8, facing: 1, aiRole: 'vanguard', trainerTag: '死守飞蝠·大嘴蝠' },
            ],
          },
        ],
        victoryDialogue: [
          {
            charId: 'saturn',
            side: 'right',
            focusActor: 'hero_trainer',
            text: '（看着插上三层石座的连队旗帜，合上湿透的登记簿）……高炉精煤已经分三批运过花苑谷地了，这座空壳矿城留给你们也罢。全员按第二预案撤往【百代军政署】。',
          },
          {
            charId: 'barry',
            side: 'left',
            focusActor: 'hero_trainer',
            text: '（锁链斩开后揉着发紫的脚踝站起来，接过阿憨递回来的那瓶咬松了木塞的伤药，愣了一下，低头小声说了句）……谢了，木塞挺好拔的。',
          },
          {
            charId: 'barry',
            side: 'left',
            focusActor: 'hero_trainer',
            text: '昨晚我在城顶听见镇星跟北边通电报——银河团抓了不少百代一带的草系和发电宝可梦关在【花苑风车所】抽电力，由岁星和冥王接手。我脚踝得在乔伊那儿敷两天药，这回换你们走前头，我在后头押粮车追去帷幕市汇合。',
          },
          {
            charId: 'roark',
            side: 'right',
            focusActor: 'hero_trainer',
            text: '一号高炉已经重新鼓风点火了，头两车石炭今晚就发往双叶村和真砂镇。这枚【石炭战章】请收在旗囊里——从黑金北门出去，便是通往花苑与百代古林的煤谷北道！',
          },
        ],
        units: [
          {
            actorKey: 'ally_roark_siege',
            isTrainer: true,
            trainerId: 'roark',
            speciesId: 'onix',
            level: 15,
            x: 30,
            y: 16,
            facing: 1,
            team: 'ally',
          },
          // 12 initial defenders across 3 Fortress Tiers + 2 rear cavalry reinforcements = 14-unit grand siege!
          { speciesId: 'geodude', level: 14, x: 34, y: 8, facing: 3, aiRole: 'vanguard', trainerTag: '北阶重盾·小拳石' },
          { speciesId: 'geodude', level: 14, x: 34, y: 18, facing: 3, aiRole: 'vanguard', trainerTag: '南阶重盾·小拳石' },
          { speciesId: 'onix', level: 15, x: 37, y: 13, facing: 3, aiRole: 'vanguard', trainerTag: '中门铁壁·大岩蛇' },
          { speciesId: 'croagunk', level: 15, x: 36, y: 10, facing: 3, aiRole: 'vanguard', trainerTag: '外郭刀卫·不良蛙' },
          { speciesId: 'stunky', level: 15, x: 36, y: 16, facing: 3, aiRole: 'vanguard', trainerTag: '外郭毒卫·臭鼬噗' },
          // Tier 2 Ramparts (`x:39..45, height=2`)
          { speciesId: 'roselia', level: 15, x: 42, y: 8, facing: 3, aiRole: 'guard', trainerTag: '北台毒炮·毒蔷薇' },
          { speciesId: 'magmar', level: 15, x: 42, y: 18, facing: 3, aiRole: 'guard', trainerTag: '南台火炮·鸭嘴火兽' },
          { speciesId: 'golbat', level: 15, x: 43, y: 13, facing: 3, aiRole: 'vanguard', trainerTag: '内城猎蝠·大嘴蝠' },
          { speciesId: 'kadabra', level: 15, x: 45, y: 15, facing: 3, aiRole: 'guard', trainerTag: '二层念师·勇基拉' },
          // Tier 3 Summit Altar (`x:47..53, height=3`) guarding Golden Banner `(51,13)`
          { speciesId: 'cranidos', level: 16, x: 48, y: 13, facing: 3, aiRole: 'boss', isBoss: true, trainerTag: '破城古兽·头盖龙' },
          { speciesId: 'toxicroak', level: 16, x: 50, y: 11, facing: 3, aiRole: 'boss', isBoss: true, trainerTag: '镇星王牌·毒骷蛙' },
          {
            actorKey: 'citadel_saturn',
            isTrainer: true,
            trainerId: 'saturn',
            speciesId: 'toxicroak',
            level: 16,
            x: 51,
            y: 15,
            facing: 3,
            aiRole: 'boss',
            isBoss: true,
          },
        ],
        drops: [
          { itemId: 'kings_metal', min: 2, max: 3 },
          { itemId: 'full_restore', min: 2, max: 3 },
          { itemId: 'pp_max_elixir', min: 1, max: 2 },
        ],
      },
    ],
    buildGrid: (openedChests, solved) => {
      const m = createMapCanvas(58, 48, 'rock', 2, 'rock_peak', '黑金炭都 · 三号熔岩井与山城');

      // West Oreburgh Muster Camp (`x:2..27, y:3..23, height=1`) + Northern Pass to Floaroma
      m.rect(2, 4, 27, 23, 'town_floor', 1);
      m.rect(13, 2, 16, 15, 'road', 1);
      m.rect(2, 15, 29, 17, 'road', 1);
      m.rect(20, 17, 23, 25, 'road', 1);

      m.building(5, 6, 4, 3, 'house_teal');
      m.building(14, 8, 5, 4, 'pokecenter');
      m.building(21, 9, 5, 3, 'pokemart');
      m.prop(12, 14, 'lantern');
      m.prop(19, 14, 'lantern');

      // Three-Tier Oreburgh Mountain Citadel (`East x:28..54, y:5..22`)
      m.rect(28, 5, 38, 22, 'gym_floor', 1); // Tier 1 Outer Bailey (`height=1`)
      m.rect(39, 5, 46, 22, 'galactic_floor', 2); // Tier 2 Artillery Ramparts (`height=2`)
      m.rect(39, 7, 39, 9, 'stairs', 1);
      m.rect(39, 17, 39, 19, 'stairs', 1);
      m.rect(47, 8, 54, 18, 'ruin', 3); // Tier 3 Summit Altar (`height=3`)
      m.rect(47, 12, 47, 14, 'stairs', 2);
      m.prop(52, 9, 'statue_dragon');
      m.prop(52, 17, 'statue_dragon');

      // Subterranean Shaft #3 Split Magma Chasm (`South x:9..41, y:25..45`)
      for (let x = 2; x <= 55; x++) {
        if (x < 20 || x > 23) {
          m.rect(x, 24, x, 25, 'rock', 2);
          if (x % 2 === 0) m.prop(x, 24, 'rock_peak');
        }
      }
      m.rect(20, 24, 23, 25, 'stairs', 1);
      m.rect(9, 26, 41, 45, 'mine_floor', 0);
      m.rect(20, 26, 23, 27, 'stairs', 0);

      // Dual Strength Boulder Pressure Locks
      const swW = solved.includes('ore_sw_west');
      const swE = solved.includes('ore_sw_east');
      m.grid[27][14].terrain = swW ? 'switch_on' : 'switch_off';
      m.grid[27][14].switchId = 'ore_sw_west';
      if (!swW) m.grid[27][17].pushBoulder = true;

      m.grid[27][33].terrain = swE ? 'switch_on' : 'switch_off';
      m.grid[27][33].switchId = 'ore_sw_east';
      if (!swE) m.grid[27][30].pushBoulder = true;

      for (let x = 9; x <= 41; x++) {
        if (x >= 19 && x <= 25) {
          m.grid[28][x].terrain = 'iron_gate';
          m.grid[28][x].gateId = 'oreburgh_mine_gate';
        } else {
          m.prop(x, 28, 'rock_peak', true);
        }
      }

      // Molten Lava Rift (`x:24..26, y:33..40`) splitting West Rail Road (`height=0`) & East Catwalk (`height=2`)
      m.rect(24, 33, 26, 40, 'lava', 0);
      m.rect(28, 32, 37, 42, 'rock', 2);
      m.rect(29, 31, 31, 31, 'stairs', 1);
      m.rect(29, 43, 31, 43, 'stairs', 1);

      return m.finalize(BOOK1_MAPS[5], openedChests, solved);
    },
  },
];
