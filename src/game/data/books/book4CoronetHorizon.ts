import { createMapCanvas, SinnohMapDef } from '../sinnohMapBuilder';

// ============================================================================
// 卷四 · 极北风雪与天冠破界终篇（第 19–22 境 · 第 21–28 幕，Lv.38 – Lv.46）
// 涵盖立志湖弹坑、217冰面滑行突围（霜刃入列）、睿智湖救阿驯（第7章）、银河总部传送破锁、滨海灯塔（第8章）、天冠绝壁、枪之柱与毁坏世界大结局！
// ============================================================================
export const BOOK4_MAPS: SinnohMapDef[] = [
  // ==========================================================================
  // MAP 19: 立志湖干涸坑 · 217号暴风雪冰道 (58×48, 暴风雪)
  // ==========================================================================
  {
    id: 'map19_lakes_blizzard',
    order: 19,
    bookTitle: '卷四 · 极北风雪与天冠破界终篇',
    name: '立志湖干涸坑 · 217暴风雪冰道',
    subtitle: '第21-22幕：镇星站在干裂湖底被泥浆污了账册；北上217冰道的每棵松树干上，都有一只失主狃拉刻下的避坑爪痕。',
    weather: 'blizzard',
    width: 58,
    height: 48,
    defaultSpawn: { x: 3, y: 36, facing: 1 },
    bgm: 'overworld',
    entryDialogue: [
      {
        charId: 'elder',
        side: 'left',
        narration: true,
        chapterTitle: '卷四 · 第二十一幕序 · 炸干的圣湖与北境白毛风',
        text: '赶抵立志湖岸时，整座碧湖已被银河炸弹震裂地脉漏入暗河。龟裂的泥盆里到处是拍打烂泥喘息的鲤鱼王；而湖盆以北，通往切锋市的217号雪原正刮着刮骨般的白毛暴风雪。',
      },
      {
        charId: 'wake',
        speakerName: '浮风 (浮潜鼬)',
        pokemonDexPortrait: 419,
        side: 'left',
        text: '（跳下干裂的湖岸，拿水枪往几条快干死的鲤鱼王鳃上喷水，声音发沉）……连鱼苗窝都炸干了。那个撑黑伞管账的家伙还在湖心窟口没走！',
      },
    ],
    portals: [
      {
        x: 1,
        y: 36,
        toMapId: 'map16_pastoria_marsh',
        toX: 51,
        toY: 24,
        toFacing: 3,
        label: '西返 ► 湿原大泽',
      },
      {
        x: 28,
        y: 2,
        toMapId: 'map20_acuity_snowpoint',
        toX: 28,
        toY: 42,
        toFacing: 0,
        label: '北闯雪关 ► 切锋冰神殿 · 睿智湖',
      },
    ],
    chests: [
      {
        id: 'c19_valor_mud_shell',
        x: 48,
        y: 39,
        label: '干涸湖底古贝匣',
        items: [
          { itemId: 'full_restore', count: 3 },
          { itemId: 'pp_max_elixir', count: 2 },
        ],
      },
      {
        id: 'c19_r217_cabin_icicle',
        x: 8,
        y: 11,
        label: '217雪林猎户旧木屋',
        items: [
          { itemId: 'razor_claw', count: 1 },
          { itemId: 'dawn_stone', count: 1 },
        ],
      },
    ],
    npcs: [
      {
        id: 'm19_lakefront_medic',
        charId: 'nurse',
        nameTag: '湖岸救援乔伊 [热毯休整]',
        x: 9,
        y: 38,
        facing: 1,
        role: 'heal',
        dialogue: [
          {
            charId: 'nurse',
            side: 'left',
            text: '南面湖盆是镇星留守殿后的重装主力；打通湖盆往北走217雪道时，地面铺有大面积【光滑冰面】，陆地单位踏上冰面会顺朝向额外滑进2格，善用滑行能瞬间冲破封锁线！',
          },
        ],
      },
      {
        id: 'm19_camp_tiexin',
        charId: 'elder',
        speciesId: 'metang',
        nameTag: '湖岸测算·铁心 [支队夜话]',
        x: 12,
        y: 38,
        facing: 1,
        role: 'talk',
        dialogue: [
          {
            charId: 'elder',
            speakerName: '铁心 (金属怪)',
            pokemonDexPortrait: 375,
            side: 'left',
            text: '兵力调度简报：断风已率铁拳、苍牙、阿土、雷牙与夜灯组成北线风雪支队先行闯入217冰道驰援阿驯；本机与浮风、阿憨、小星、沙锋编入南线立志湖追击支队。……另注：阿憨请求本机战后协助挖掘蓄水泥沟救护搁浅鱼群，能耗虽高，已排入日程。',
          },
        ],
      },
    ],
    encounters: [
      {
        id: 'enc21_lake_valor_saturn',
        chapterLabel: '第二十一幕 · 干涸湖盆决战镇星',
        name: '泥泞里的鲤鱼王',
        subtitle: '【南北双线·湖盆攻坚】北线支队先行入雪林救阿驯，南线立志湖支队直捣干涸湖底，击溃执拗死守的「镇星」夺取总部首张磁卡！',
        recLevel: 38,
        bgm: 'boss',
        triggerX: 18,
        triggerY: 36,
        triggerRadius: 2,
        arena: { minX: 16, maxX: 48, minY: 27, maxY: 44 },
        heroBattlePos: { x: 18, y: 36, facing: 1 },
        enemyTactic: 'phalanx',
        detachment: {
          squadName: '南线立志湖追击支队',
          missionType: '进攻攻坚',
          parallelFrontNote: '他线：断风率铁拳、苍牙、阿土、雷牙、夜灯正北闯217风雪道驰援阿驯',
          assignedCompanionIds: [
            'starter_partner',
            'fufeng_buizel',
            'grass_ahan',
            'grass_aming',
            'star_ralts',
            'tiexin_metang',
            'shafeng_gible',
          ],
        },
        objective: {
          kind: 'rout',
          title: '攻入干涸的立志湖泥盆，击溃镇星督战军团夺取总部磁卡',
          failHint: '湖心高台架有胡地与鸭嘴炎兽交叉火力，借两侧残存水洼推进！',
        },
        introDialogue: [
          {
            charId: 'saturn',
            side: 'right',
            focusActor: 'valor_saturn',
            text: '（靴子陷在半干的湖泥里，一条搁浅的鲤鱼王扑腾着把泥点溅在他摊开的账册上；他伸拇指去擦，反而把整页损耗数字抹成了一团黑印）……药量明明按冥王给的临界值减了两成，暗河裂口怎么会大到这种地步。',
          },
          {
            charId: 'dawn',
            speakerName: '小星 (沙奈朵)',
            pokemonDexPortrait: 282,
            side: 'left',
            focusActor: 'hero_trainer',
            text: '……他手里的笔停了很久。他在算账册上没写进去的那些鱼和水鸟，算不平了。',
          },
          {
            charId: 'saturn',
            side: 'right',
            focusActor: 'valor_saturn',
            emote: { actor: 'valor_saturn', mark: '怒' },
            text: '（啪地合上脏污的册子）闭嘴！意志之神亚克诺姆已经送进帷幕总部的提取槽了！账签下一半要是停笔，前面炸掉的水坝和矿坑就全成了彻头彻尾的废账——后排重炮开火，谁也别想从这儿追去帷幕市！',
          },
          {
            charId: 'hero',
            side: 'left',
            focusActor: 'hero_trainer',
            summonActors: { thrower: 'hero_trainer', targets: ['ALL_PLAYER_MONS'] },
            text: '打醒他这套自欺欺人的烂账，抢在湖底彻底冻硬前引水回灌：',
            choices: [
              {
                label: '地面与水系主力直扑湖心神窟石台，正面击碎镇星的毒钢防线【总攻斗志+1】',
                flagId: 'b4_c21_crater_center_charge',
                battleEffect: 'resolve_atk',
                followUp: [
                  {
                    charId: 'wake',
                    speakerName: '浮风 (浮潜鼬)',
                    pokemonDexPortrait: 419,
                    side: 'left',
                    focusActor: 'hero_trainer',
                    text: '泥坑里剩的那几汪水够我借力了——先把他那台抽水泵砸烂！',
                  },
                ],
              },
              {
                label: '分南北泥堤包抄两侧远程念师与炎炮，稳步压缩包围圈【全军铁壁+1】',
                flagId: 'b4_c21_rim_envelopment',
                battleEffect: 'morale_def',
                followUp: [
                  {
                    charId: 'elder',
                    speakerName: '铁心 (金属怪)',
                    pokemonDexPortrait: 375,
                    side: 'left',
                    focusActor: 'hero_trainer',
                    text: '敌方胡地特攻弹道已锁定，本机负责北堤前排吸收伤害。',
                  },
                ],
              },
            ],
          },
        ],
        midEvents: [
          {
            turn: 4,
            dialogue: [
              {
                charId: 'saturn',
                side: 'right',
                focusActor: 'valor_saturn',
                text: '赤日大人说过新世界完工后一切损耗都会重置……外围警卫营全部压进湖盆！',
              },
            ],
            spawns: [
              { speciesId: 'houndoom', level: 37, x: 45, y: 29, facing: 3, aiRole: 'vanguard', trainerTag: '湖岸冥骑·黑鲁加' },
              { speciesId: 'crobat', level: 37, x: 45, y: 42, facing: 3, aiRole: 'vanguard', trainerTag: '湖岸猎蝠·叉字蝠' },
            ],
          },
          {
            turn: 8,
            dialogue: [
              {
                charId: 'saturn',
                side: 'right',
                text: '湖心泥盆的抽水警卫班全压上去，绝不许他们靠近立志洞窟半步！',
              },
            ],
            spawns: [
              { speciesId: 'metang', level: 37, x: 45, y: 29, facing: 3, aiRole: 'vanguard', trainerTag: '护窟重钢·金属怪' },
              { speciesId: 'houndoom', level: 37, x: 45, y: 42, facing: 3, aiRole: 'vanguard', trainerTag: '护窟冥犬·黑鲁加' },
            ],
          },
          {
            turn: 11,
            dialogue: [
              {
                charId: 'saturn',
                side: 'right',
                text: '东岸警戒哨骑全部压入泥盆合围，别放他们抢进洞口！',
              },
            ],
            spawns: [
              { speciesId: 'toxicroak', level: 38, x: 45, y: 29, facing: 3, aiRole: 'vanguard', trainerTag: '死战毒刃·毒骷蛙' },
              { speciesId: 'crobat', level: 38, x: 45, y: 42, facing: 3, aiRole: 'vanguard', trainerTag: '死战毒翼·叉字蝠' },
            ],
          },
        ],
        victoryDialogue: [
          {
            charId: 'elder',
            speakerName: '铁心 (金属怪)',
            pokemonDexPortrait: 375,
            side: 'left',
            focusActor: 'hero_trainer',
            text: '（没理会跌坐在地的镇星，默默降下钢爪在龟裂湖泥里犁出一条三尺深的水渠，将南北残存水洼连通；阿憨和浮风顺着渠沟把搁浅的鲤鱼王一条条拨进活水里）……本机铁爪宽度为大牙狸之3.2倍，代为开沟可节省四成工时。',
          },
          {
            charId: 'saturn',
            side: 'right',
            focusActor: 'hero_trainer',
            text: '（看着脚边顺着泥沟重新游动的鲤鱼王，良久没有去捡掉在泥里的指挥棒）……我们在总部听到的演说里，赤日大人说新世界是留给全团兄弟的。',
          },
          {
            charId: 'saturn',
            side: 'right',
            focusActor: 'hero_trainer',
            text: '可昨天我核对枪之柱的物资清单……上面根本没有三千名基层队员的撤离口粮配额，只有他一个人的单程维生舱。……兜里这张【帷幕总部双频磁卡】你们自己拿去吧。北边【睿智湖】岁星还在围猎你们那个黄发同伴，去晚了就只剩雪堆了。',
          },
        ],
        units: [
          // 11 initial crater defenders + 2 spawns = 13-unit Lake Valor battle!
          { speciesId: 'graveler', level: 37, x: 25, y: 34, facing: 3, aiRole: 'vanguard', trainerTag: '泥盆重甲·隆隆石' },
          { speciesId: 'metang', level: 37, x: 25, y: 38, facing: 3, aiRole: 'vanguard', trainerTag: '封湖钢卫·金属怪' },
          { speciesId: 'skuntank', level: 37, x: 29, y: 32, facing: 3, aiRole: 'vanguard', trainerTag: '泥泽毒盾·臭鼬坦克' },
          { speciesId: 'purugly', level: 37, x: 29, y: 40, facing: 3, aiRole: 'vanguard', trainerTag: '巡湖快刀·东施喵' },
          { speciesId: 'golbat', level: 37, x: 32, y: 29, facing: 3, aiRole: 'vanguard', trainerTag: '湖空飞蝠·大嘴蝠' },
          { speciesId: 'houndoom', level: 37, x: 33, y: 41, facing: 3, aiRole: 'vanguard', trainerTag: '护泵冥犬·黑鲁加' },
          { speciesId: 'alakazam', level: 38, x: 37, y: 32, facing: 3, aiRole: 'guard', trainerTag: '湖心念师·胡地' },
          { speciesId: 'magmortar', level: 38, x: 37, y: 40, facing: 3, aiRole: 'guard', trainerTag: '烘干炎炮·鸭嘴炎兽' },
          { speciesId: 'electivire', level: 38, x: 39, y: 36, facing: 3, aiRole: 'guard', trainerTag: '抽水雷炮·电击魔兽' },
          { speciesId: 'toxicroak', level: 39, x: 41, y: 35, facing: 3, aiRole: 'boss', isBoss: true, trainerTag: '镇星王牌·毒骷蛙' },
          {
            actorKey: 'valor_saturn',
            isTrainer: true,
            trainerId: 'saturn',
            speciesId: 'toxicroak',
            level: 39,
            x: 43,
            y: 36,
            facing: 3,
            aiRole: 'boss',
            isBoss: true,
          },
        ],
        drops: [
          { itemId: 'full_restore', min: 3, max: 5 },
          { itemId: 'pp_max_elixir', min: 1, max: 2 },
        ],
      },
      {
        id: 'enc22_r217_blizzard_slide',
        chapterLabel: '第二十二幕 · 暴风雪冰道滑行突围',
        name: '冰面滑行与松树爪痕',
        subtitle: '【冰面战术滑行突围】踏上光滑冰面可顺向疾滑+2格！循着失主雪妖「霜刃·狃拉」在松树上刻下的引路爪痕，向北山口绿区突围！',
        recLevel: 40,
        bgm: 'battle',
        triggerX: 28,
        triggerY: 22,
        triggerRadius: 2,
        arena: { minX: 15, maxX: 43, minY: 5, maxY: 24 },
        heroBattlePos: { x: 28, y: 22, facing: 0 },
        enemyTactic: 'pincer',
        splitKind: 'terrain_divide',
        splitBrief: '暴风雪冰沟将支队分隔在西、中、东三条滑道，敌军雪原游猎骑分两翼包抄截击！',
        detachment: {
          squadName: '北线暴雪穿插支队',
          missionType: '撤退掩护',
          parallelFrontNote: '他线：浮风、铁心、小星与沙锋留守立志湖护鱼引水，随后携磁卡赶赴帷幕',
          assignedCompanionIds: [
            'duanfeng',
            'grass_atu',
            'tiequan_machop',
            'cangya_riolu',
            'leiya_luxio',
            'yedeng_gastly',
            'grass_ahan',
          ],
          wingSpawns: [
            {
              label: '西冰道滑行先锋',
              x: 22,
              y: 22,
              facing: 0,
              companionIds: ['duanfeng', 'grass_atu', 'yedeng_gastly'],
            },
            {
              label: '东冰道滑行先锋',
              x: 34,
              y: 22,
              facing: 0,
              companionIds: ['tiequan_machop', 'cangya_riolu', 'leiya_luxio'],
            },
          ],
        },
        objective: {
          kind: 'escape',
          title: '利用冰面滑行道突破暴风雪封锁，护送4名同伴与主将踏入北关绿区',
          failHint: '陆地单位踏上冰面会顺朝向多滑进2格，可借滑行瞬间越过敌方火力网！',
          escapeZone: { minX: 25, maxX: 31, minY: 5, maxY: 7 },
          minEscapeCount: 4,
        },
        joinRewards: [
          {
            speciesId: 'sneasel',
            nickname: '霜刃·狃拉',
            companionId: 'shuangren_sneasel',
            bio: '217雪原老猎户遗下的引路狃拉。猎户病逝、雪橇犬被银河团强征后，仍每逢白毛风便在安全冰道旁的松树干上刻三道爪痕替过路煤车指路；宿营从不进帐，只往门口丢干柴。',
            level: 40,
            reason: '把雪林最后一段暗沟标完三道爪痕的【霜刃·狃拉】（极速冰恶刺客）收爪跃上雪坡，无声编入连队前锋！',
          },
        ],
        introDialogue: [
          {
            charId: 'candice',
            speakerName: '霜刃 (狃拉)',
            pokemonDexPortrait: 215,
            side: 'left',
            focusActor: 'ally_shuangren',
            text: '（暴风雪狂飙将踏上冰坡的支队顺着冻沟滑散成【西冰道先锋】、【中路主阵】与【东冰道先锋】三股！落叶松下的狃拉抬起利爪指了指左右两条镜面冰溜道，又朝中间埋伏兵的雪窝打了个叉）……',
          },
          {
            charId: 'riley',
            speakerName: '断风·飞天螳螂',
            pokemonDexPortrait: 123,
            side: 'left',
            focusActor: 'hero_trainer',
            text: '是切锋老猎户驯出来的引路雪妖！瞧见松树干上那三道爪印没有？踩着东西两条【光滑冰面】走，一步能顺风往前多滑两格，刚好滑过银河重炮的射程死角！',
          },
          {
            charId: 'hero',
            side: 'left',
            focusActor: 'hero_trainer',
            summonActors: { thrower: 'hero_trainer', targets: ['ALL_PLAYER_MONS'] },
            text: '阿驯还在北边睿智湖顶着岁星主力，一刻也不能耽搁！借冰滑通道高速北突：',
            choices: [
              {
                label: '前锋踏上东西两侧冰滑道疾速北掠，三步并作一步直插北山口【总攻斗志+1】',
                flagId: 'b4_c22_ice_skate_blitz',
                battleEffect: 'resolve_atk',
                followUp: [
                  {
                    charId: 'candice',
                    speakerName: '霜刃 (狃拉)',
                    pokemonDexPortrait: 215,
                    side: 'left',
                    focusActor: 'ally_shuangren',
                    text: '（轻啸一声率先滑上西冰道，一爪挑翻拦路的超音蝠哨兵！）',
                  },
                ],
              },
              {
                label: '火系与格斗开路融开中线暴雪王防线，掩护全队结阵北撤【全军铁壁+1】',
                flagId: 'b4_c22_fire_snowplow',
                battleEffect: 'morale_def',
                followUp: [
                  {
                    charId: 'maylene',
                    speakerName: '铁拳 (豪力)',
                    pokemonDexPortrait: 67,
                    side: 'left',
                    focusActor: 'hero_trainer',
                    text: '冰树妖和冰鬼护交给俺跟火系弟兄，保证砸出一条热乎道来！',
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
                speakerName: '阿土 (姆克儿)',
                pokemonDexPortrait: 396,
                side: 'left',
                focusActor: 'hero_trainer',
                text: '风雪里钻出两头暴雪王封北门了——火系和飞行招式克它们四倍，一鼓作气撞开！',
              },
            ],
            spawns: [
              { speciesId: 'abomasnow', level: 39, x: 24, y: 8, facing: 2, aiRole: 'vanguard', trainerTag: '封关雪巨兽·暴雪王' },
              { speciesId: 'froslass', level: 39, x: 32, y: 8, facing: 2, aiRole: 'vanguard', trainerTag: '风雪女妖·雪妖女' },
            ],
          },
          {
            turn: 7,
            dialogue: [
              {
                charId: 'candice',
                side: 'left',
                text: '暴风雪里第二拨追兵顺冰槽滑下来了！殿后组卡住冰道出口，掩护四名同伴与主将进北关！',
              },
            ],
            spawns: [
              { speciesId: 'sneasel', level: 39, x: 24, y: 8, facing: 2, aiRole: 'vanguard', trainerTag: '冰原追刃·狃拉' },
              { speciesId: 'froslass', level: 39, x: 32, y: 8, facing: 2, aiRole: 'vanguard', trainerTag: '风雪妖影·雪妖女' },
            ],
          },
          {
            turn: 10,
            dialogue: [
              {
                charId: 'candice',
                side: 'left',
                text: '切锋南哨烽火已点亮，收拢殿后伙伴一鼓作气踏入北关绿区！',
              },
            ],
            spawns: [
              { speciesId: 'abomasnow', level: 39, x: 28, y: 8, facing: 2, aiRole: 'vanguard', trainerTag: '封路雪王·暴雪王' },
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
            text: '（把一块包在怀里没冻硬的干麦饼搁在松树根上）……谢了啊，刻树皮的兄弟。没你那三道印子，俺这短腿准得栽进雪坑里。',
          },
          {
            charId: 'candice',
            speakerName: '霜刃 (狃拉)',
            pokemonDexPortrait: 215,
            side: 'left',
            focusActor: 'hero_trainer',
            text: '（低头叼起半块麦饼，把剩下半块推回阿憨爪边，转身一跃跳上通往【切锋与睿智湖】的北坡石桩，回头等你们跟上）……',
          },
        ],
        units: [
          {
            actorKey: 'ally_shuangren',
            speciesId: 'sneasel',
            nickname: '霜刃·狃拉',
            companionId: 'shuangren_sneasel',
            level: 40,
            x: 23,
            y: 20,
            facing: 0,
            team: 'ally',
            trainerTag: '刻树雪妖',
          },
          // Blizzard Blockade Corps (10 initial + 2 spawns = 12-unit whiteout ice-slide stage!)
          { speciesId: 'sneasel', level: 39, x: 21, y: 16, facing: 2, aiRole: 'vanguard', trainerTag: '雪道猎手·狃拉' },
          { speciesId: 'sneasel', level: 39, x: 35, y: 16, facing: 2, aiRole: 'vanguard', trainerTag: '雪道猎手·狃拉' },
          { speciesId: 'abomasnow', level: 39, x: 28, y: 16, facing: 2, aiRole: 'vanguard', trainerTag: '冰原重盾·暴雪王' },
          { speciesId: 'metang', level: 39, x: 26, y: 14, facing: 2, aiRole: 'vanguard', trainerTag: '封山钢卫·金属怪' },
          { speciesId: 'froslass', level: 39, x: 31, y: 14, facing: 2, aiRole: 'vanguard', trainerTag: '冰雾幻灵·雪妖女' },
          { speciesId: 'crobat', level: 39, x: 19, y: 12, facing: 1, aiRole: 'vanguard', trainerTag: '寒空飞蝠·叉字蝠' },
          { speciesId: 'glaceon', level: 39, x: 37, y: 12, facing: 3, aiRole: 'guard', trainerTag: '冰晶射手·冰伊布' },
          { speciesId: 'houndoom', level: 39, x: 25, y: 10, facing: 2, aiRole: 'guard', trainerTag: '巡雪火骑·黑鲁加' },
          { speciesId: 'weavile', level: 40, x: 29, y: 9, facing: 2, aiRole: 'boss', isBoss: true, trainerTag: '封锁统领·玛狃拉' },
          {
            actorKey: 'blizzard_warden',
            isTrainer: true,
            trainerId: 'grunt_f',
            nickname: '雪原封锁官',
            speciesId: 'weavile',
            level: 40,
            x: 27,
            y: 9,
            facing: 2,
            aiRole: 'boss',
            isBoss: true,
          },
        ],
        drops: [
          { itemId: 'full_restore', min: 3, max: 4 },
          { itemId: 'ice_stone', min: 1, max: 1 },
        ],
      },
    ],
    buildGrid: (openedChests, solved) => {
      const m = createMapCanvas(58, 48, 'snow', 1, 'tree_pine', '立志湖干涸坑 · 217暴风雪冰道');
      m.forest(0, 0, 57, 47, 'tree_pine');

      // South Half: Drained Lake Valor Mud Crater (`x:14..51, y:27..44`) + Central Cavern Mound (`height=2`)
      m.rect(3, 27, 52, 44, 'sand', 1);
      m.ellipse(33, 36, 15, 7, 'cave_floor', 0);
      m.rect(18, 35, 20, 37, 'stairs', 0);
      m.ellipse(41, 36, 5, 3, 'rock', 2);
      m.rect(35, 35, 36, 37, 'stairs', 1);
      m.building(42, 34, 3, 2, 'cave_entrance');
      m.ellipse(27, 31, 3, 1, 'water', 0);
      m.ellipse(28, 41, 3, 1, 'water', 0);

      // North Half: Route 217 Blizzard Field (`x:6..46, y:3..25`) with Twin Fast Ice-Slide Express Lanes!
      m.rect(6, 4, 46, 26, 'snow', 1);
      m.rect(26, 2, 30, 27, 'road', 1);
      m.building(7, 7, 4, 3, 'house_teal');

      // West (`x:21..22`) & East (`x:34..35`) Tactical Ice-Slide Skating Corridors!
      m.rect(21, 7, 22, 20, 'ice_slide', 1);
      m.rect(34, 7, 35, 20, 'ice_slide', 1);
      m.prop(20, 21, 'tree_pine', true);
      m.prop(36, 21, 'tree_pine', true);

      return m.finalize(BOOK4_MAPS[0], openedChests, solved);
    },
  },

  // ==========================================================================
  // MAP 20: 切锋冰神殿 · 睿智湖雪岸 (56×46, 飞雪)
  // ==========================================================================
  {
    id: 'map20_acuity_snowpoint',
    order: 20,
    bookTitle: '卷四 · 极北风雪与天冠破界终篇',
    name: '切锋冰神殿 · 睿智湖雪岸',
    subtitle: '第23幕：阿驯与切锋馆主小菘在雪坡背靠背挡了岁星半日，怀里还揣着半瓶没冻住的好伤药留给后到的阿土。',
    weather: 'snow_flurry',
    width: 56,
    height: 46,
    defaultSpawn: { x: 28, y: 42, facing: 0 },
    bgm: 'overworld',
    entryDialogue: [
      {
        charId: 'elder',
        side: 'left',
        narration: true,
        chapterTitle: '第二十三幕序 · 极北雪湖的烟迹',
        text: '穿出217号风雪林，北端便是冰封千年的切锋神殿与司掌「知识」的睿智湖。湖岸雪坡上没有散乱冲锋的脚印，只有一道依托两块冻岩修筑的半圆雪垒。',
      },
      {
        charId: 'candice',
        side: 'right',
        text: '（拄着磨卷刃的冰镐在南坡迎上你们）你们总算到了！阿驯昨天赶在岁星封湖前救出了守湖巫女，今天上午没贪一步功，硬是在湖口两块大石头中间跟我轮流换班顶了四个时辰！快上去接他下来！',
      },
    ],
    portals: [
      {
        x: 28,
        y: 44,
        toMapId: 'map19_lakes_blizzard',
        toX: 28,
        toY: 4,
        toFacing: 2,
        label: '南返 ► 217暴风雪冰道',
      },
      {
        x: 53,
        y: 22,
        toMapId: 'map21_hq_sunyshore',
        toX: 3,
        toY: 22,
        toFacing: 1,
        label: '南下决战 ► 帷幕银河总部 · 滨海雷塔',
      },
    ],
    chests: [
      {
        id: 'c20_snowpoint_temple_altar',
        x: 47,
        y: 8,
        label: '切锋神殿巨神供匣',
        items: [
          { itemId: 'kings_metal', count: 3 },
          { itemId: 'full_restore', count: 4 },
        ],
      },
    ],
    npcs: [
      {
        id: 'm20_snowpoint_joy',
        charId: 'nurse',
        nameTag: '切锋炉火医护所 [休整]',
        x: 22,
        y: 38,
        facing: 1,
        role: 'heal',
        dialogue: [
          {
            charId: 'nurse',
            side: 'left',
            text: '岁星已经把由克希押上飞艇送往帷幕总部，正率领精锐亲卫围攻雪垒里的阿驯。救下阿驯拿到第二块磁钥，就能直接攻入【帷幕银河大本营】了！',
          },
        ],
      },
      {
        id: 'm20_camp_shuangren',
        charId: 'candice',
        speciesId: 'sneasel',
        nameTag: '帐外劈柴·霜刃 [支队夜话]',
        x: 25,
        y: 38,
        facing: 0,
        role: 'talk',
        dialogue: [
          {
            charId: 'candice',
            speakerName: '霜刃 (狃拉)',
            pokemonDexPortrait: 215,
            side: 'left',
            text: '（不肯进暖帐篷，只蹲在雪地里拿冰爪把湿松枝削去冻皮，码在医护所火塘门口；雷牙蹲在两步外替她守风口，两只老行伍谁也没说话，却默契地留出了东、西两条冰岸冲锋道）……',
          },
        ],
      },
    ],
    encounters: [
      {
        id: 'enc23_lake_acuity_jupiter',
        chapterLabel: '第二十三幕 · 睿智湖雪垒驰援',
        name: '雪地里的半瓶药',
        subtitle: '【极北支队·双冰道救阿驯】新入列的「霜刃」领衔东西双冰道侧翼突击，解救死守雪垒的「阿驯」，夺回冰河战章与第二张磁钥！',
        recLevel: 41,
        bgm: 'boss',
        triggerX: 28,
        triggerY: 28,
        triggerRadius: 2,
        arena: { minX: 12, maxX: 44, minY: 11, maxY: 33 },
        heroBattlePos: { x: 28, y: 31, facing: 0 },
        enemyTactic: 'pincer',
        splitKind: 'pincer_breach',
        splitBrief: '睿智湖冰封雪岸三路分进，反制岁星两翼合围之势，火速突入湖心救出阿驯！',
        detachment: {
          squadName: '极北雪垒救援支队',
          missionType: '救援突击',
          parallelFrontNote: '他线：浮风、小星、夜灯、沙锋与阿憨、阿鸣已潜抵帷幕总部与东海岸侦察布防',
          assignedCompanionIds: [
            'shuangren_sneasel',
            'grass_atu',
            'tiexin_metang',
            'cangya_riolu',
            'tiequan_machop',
            'leiya_luxio',
            'duanfeng',
          ],
          wingSpawns: [
            {
              label: '西冰岸侧翼滑击组',
              x: 18,
              y: 30,
              facing: 0,
              companionIds: ['shuangren_sneasel', 'grass_atu', 'leiya_luxio'],
            },
            {
              label: '东冰岸侧翼滑击组',
              x: 38,
              y: 30,
              facing: 0,
              companionIds: ['duanfeng', 'cangya_riolu'],
            },
          ],
        },
        objective: {
          kind: 'rescue',
          title: '突破岁星的雪原包围网，解救北坡雪垒中的阿驯与小菘',
          failHint: '阿驯在北侧雪垒苦撑多时，迅速派火/格斗/钢系精锐撕开中路冰墙增援！',
          protectAllyName: '阿驯',
        },
        badgeReward: { id: 'icicle', name: '冰河战章' },
        introDialogue: [
          {
            charId: 'candice',
            side: 'left',
            focusActor: 'hero_trainer',
            text: '（在雪岭垭口一挥手）岁星想拿两翼包死湖心！霜刃领【西冰岸滑击组】、苍牙与雷牙领【东冰岸滑击组】从左右冰滩同步杀出，主阵正面突入救阿驯！',
          },
          {
            charId: 'jupiter',
            side: 'right',
            focusActor: 'acuity_jupiter',
            text: '由克希的运输艇已经飞过天冠北脊了。双叶镇的小子，巫女早跑没影了，你蹲在这两块烂石头后头挨冻给谁看？',
          },
          {
            charId: 'barry',
            side: 'left',
            focusActor: 'vip_barry_snow',
            text: '（把冻僵的左手揣进外套内衬捂着一只药瓶，右手拍了拍身旁姆克鹰覆霜的翅膀）……拖住你这支亲卫营半天，他们从南坡上来就少挨半天毒雾。这笔买卖不亏。',
          },
          {
            charId: 'blacksmith',
            speakerName: '阿土 (姆克儿)',
            pokemonDexPortrait: 396,
            side: 'left',
            focusActor: 'hero_trainer',
            emote: { actor: 'hero_trainer', mark: '!' },
            text: '……那蠢货连大衣扣子都冻掉了两颗还在嘴硬！主将，别磨蹭了，我先飞过去盯紧他头顶！',
          },
          {
            charId: 'hero',
            side: 'left',
            focusActor: 'hero_trainer',
            summonActors: { thrower: 'hero_trainer', targets: ['ALL_PLAYER_MONS'] },
            text: '全军北上接应阿驯与小菘馆主！火系、格斗与重钢先锋撕开冰原封锁：',
            choices: [
              {
                label: '铁心、苍牙与铁拳组成重装破冰楔形阵，中路直插雪垒接应阿驯【强攻斗志+1】',
                flagId: 'b4_c23_wedge_relief',
                battleEffect: 'resolve_atk',
                followUp: [
                  {
                    charId: 'candice',
                    side: 'left',
                    focusActor: 'ally_candice',
                    text: '中路一开我们就能前后夹击！我的雪妖女替你们冻住东侧飞蝠！',
                  },
                ],
              },
              {
                label: '借东西冰岸滑行道双翼迂回，先剪除岁星后排火炮与念师【全军铁壁+1】',
                flagId: 'b4_c23_lake_ice_flank',
                battleEffect: 'morale_def',
                followUp: [
                  {
                    charId: 'barry',
                    side: 'left',
                    focusActor: 'vip_barry_snow',
                    text: '你们放心包抄她后腰，这处雪坎我还能稳稳再钉五个回合！',
                  },
                ],
              },
            ],
          },
        ],
        midEvents: [
          {
            turn: 4,
            dialogue: [
              {
                charId: 'jupiter',
                side: 'right',
                focusActor: 'acuity_jupiter',
                text: '真是阴魂不散的乡下连队！湖岸两侧伏兵全出，把他们连雪垒一起埋了！',
              },
            ],
            spawns: [
              { speciesId: 'weavile', level: 40, x: 14, y: 18, facing: 1, aiRole: 'vanguard', trainerTag: '雪雾暗杀·玛狃拉' },
              { speciesId: 'crobat', level: 40, x: 42, y: 18, facing: 3, aiRole: 'vanguard', trainerTag: '雪空毒翼·叉字蝠' },
            ],
          },
          {
            turn: 8,
            dialogue: [
              {
                charId: 'jupiter',
                side: 'right',
                text: '飞艇护航班从东西雪岸包抄过去，把阿驯和切锋援军一块冻在湖岸！',
              },
            ],
            spawns: [
              { speciesId: 'weavile', level: 40, x: 14, y: 18, facing: 1, aiRole: 'vanguard', trainerTag: '护航冰刃·玛狃拉' },
              { speciesId: 'abomasnow', level: 40, x: 42, y: 18, facing: 3, aiRole: 'vanguard', trainerTag: '护航雪王·暴雪王' },
            ],
          },
        ],
        victoryDialogue: [
          {
            charId: 'jupiter',
            side: 'right',
            focusActor: 'hero_trainer',
            text: '……切，运输艇已经进帷幕领空了，犯不着在这冰窟窿里陪你们拼命。赤日大人拿齐三湖结晶，今晚就会登天冠山巅——看你们两条腿跑不跑得赢时间！',
          },
          {
            charId: 'barry',
            side: 'left',
            focusActor: 'hero_trainer',
            text: '（一屁股坐在雪坎上长舒一口白气，从贴胸口的内衬里摸出半瓶还温乎的厉害伤药抛给落在旁边的阿土）……接着，搁外兜怕冻成冰坨子，揣怀里给你留了半瓶。岁星那只臭鼬坦克左后腿被我削伤了，下次在山顶撞见，往她左路切。',
          },
          {
            charId: 'blacksmith',
            speakerName: '阿土 (姆克儿)',
            pokemonDexPortrait: 396,
            side: 'left',
            focusActor: 'hero_trainer',
            text: '（拿爪子按住温热的药瓶，偏过头哼了一声，却没像往常那样踢回去）……谁稀罕你体温捂过的药水。赶紧滚去烤火，别冻死在半道还得阿憨挖坑。',
          },
          {
            charId: 'candice',
            side: 'right',
            focusActor: 'hero_trainer',
            text: '阿驯刚才硬抢下了岁星副官手里的【第二张银河总部副钥】！加上你们在立志湖拿到的磁卡，帷幕银河大本营的双重锁就能打开了！收下这枚【冰河战章】，我先帮阿驯暖伤，随后他在天冠山追上你们！',
          },
        ],
        units: [
          {
            actorKey: 'vip_barry_snow',
            isTrainer: true,
            trainerId: 'barry',
            isVipRescue: true,
            speciesId: 'staraptor',
            level: 41,
            x: 28,
            y: 20,
            facing: 0,
            team: 'ally',
            hpMult: 1.45,
          },
          {
            actorKey: 'ally_candice',
            isTrainer: true,
            trainerId: 'candice',
            speciesId: 'froslass',
            level: 41,
            x: 31,
            y: 21,
            facing: 0,
            team: 'ally',
          },
          { speciesId: 'staraptor', nickname: '阿驯的姆克鹰', level: 41, x: 26, y: 21, facing: 0, team: 'ally', trainerTag: '风雪苍鹰' },
          // Jupiter's Elite Snowfront Encirclement (11 initial + 2 spawns = 13 units!)
          { speciesId: 'abomasnow', level: 40, x: 24, y: 25, facing: 2, aiRole: 'vanguard', trainerTag: '拦援雪怪·暴雪王' },
          { speciesId: 'abomasnow', level: 40, x: 32, y: 25, facing: 2, aiRole: 'vanguard', trainerTag: '拦援雪怪·暴雪王' },
          { speciesId: 'toxicroak', level: 40, x: 26, y: 17, facing: 2, aiRole: 'vanguard', trainerTag: '攻垒毒武·毒骷蛙' },
          { speciesId: 'weavile', level: 40, x: 30, y: 17, facing: 2, aiRole: 'vanguard', trainerTag: '攻垒冰刃·玛狃拉' },
          { speciesId: 'metang', level: 40, x: 21, y: 22, facing: 1, aiRole: 'vanguard', trainerTag: '西翼重钢·金属怪' },
          { speciesId: 'houndoom', level: 40, x: 35, y: 22, facing: 3, aiRole: 'vanguard', trainerTag: '东翼冥火·黑鲁加' },
          { speciesId: 'froslass', level: 40, x: 20, y: 15, facing: 2, aiRole: 'guard', trainerTag: '冰岸幻炮·雪妖女' },
          { speciesId: 'alakazam', level: 41, x: 36, y: 15, facing: 2, aiRole: 'guard', trainerTag: '雪台念师·胡地' },
          { speciesId: 'magmortar', level: 41, x: 32, y: 14, facing: 2, aiRole: 'guard', trainerTag: '融雪重炮·鸭嘴炎兽' },
          { speciesId: 'skuntank', level: 42, x: 28, y: 14, facing: 2, aiRole: 'boss', isBoss: true, trainerTag: '岁星王牌·臭鼬坦克' },
          {
            actorKey: 'acuity_jupiter',
            isTrainer: true,
            trainerId: 'jupiter',
            speciesId: 'skuntank',
            level: 42,
            x: 28,
            y: 12,
            facing: 2,
            aiRole: 'boss',
            isBoss: true,
          },
        ],
        drops: [
          { itemId: 'full_restore', min: 3, max: 5 },
          { itemId: 'pp_max_elixir', min: 2, max: 3 },
        ],
      },
    ],
    buildGrid: (openedChests, solved) => {
      const m = createMapCanvas(56, 46, 'snow', 1, 'snow_peak', '切锋冰神殿 · 睿智湖雪岸');
      m.forest(0, 0, 55, 45, 'tree_pine');

      // Snowpoint Temple Terrace (`North-East x:39..52, y:5..16, height=2`) + Lake Acuity Frozen Shore (`x:10..45`)
      m.rect(6, 5, 52, 42, 'snow', 1);
      m.rect(39, 5, 51, 15, 'ruin', 2);
      m.rect(44, 16, 46, 16, 'stairs', 1);
      m.building(44, 6, 4, 3, 'ruin_temple');

      // Frozen Lake Acuity Waters (`North-West x:12..36, y:5..12`) + Ice-Slide Flanking Channels
      m.ellipse(26, 8, 11, 4, 'water', 0);
      m.rect(17, 17, 18, 28, 'ice_slide', 1);
      m.rect(38, 17, 39, 28, 'ice_slide', 1);

      m.rect(26, 20, 31, 43, 'road', 1);
      m.rect(31, 21, 52, 23, 'road', 1);
      m.building(18, 34, 5, 4, 'pokecenter');
      m.prop(25, 19, 'boulder', true);
      m.prop(32, 19, 'boulder', true);

      return m.finalize(BOOK4_MAPS[1], openedChests, solved);
    },
  },

  // ==========================================================================
  // MAP 21: 帷幕银河总部内部 · 滨海雷霆灯塔 (60×48, 晴空)
  // ==========================================================================
  {
    id: 'map21_hq_sunyshore',
    order: 21,
    bookTitle: '卷四 · 极北风雪与天冠破界终篇',
    name: '帷幕银河总部 · 滨海雷霆灯塔',
    subtitle: '第24-25幕：空无一人的演说讲台后锁着三圣菇提取槽；东海岬角上，赤日儿时的同窗电次正守着最后一座不灭的航标灯塔。',
    weather: 'clear',
    width: 60,
    height: 48,
    defaultSpawn: { x: 3, y: 22, facing: 1 },
    bgm: 'overworld',
    entryDialogue: [
      {
        charId: 'elder',
        side: 'left',
        narration: true,
        chapterTitle: '第二十四幕序 · 空讲台上的麦克风',
        text: '刷开双重磁卡闯入帷幕银河大本营时，一楼大礼堂里还回荡着扩音器的电流声。赤日半刻钟前刚向三千名队员做完「人人平等新世界」的誓师演说，自己却已带着完工的红色锁链只身登往天冠山巅。',
      },
      {
        charId: 'looker',
        side: 'right',
        text: '三只湖之传说的拘束槽就在西区实验室顶层！用大厅里的苍蓝与金黄双色传送踏板切入中枢砸开开关；救出三圣菇后，东面【滨海雷霆灯塔】正遭银河弃卒军团报复围攻，电次馆主在等我们支援！',
      },
    ],
    portals: [
      {
        x: 1,
        y: 22,
        toMapId: 'map20_acuity_snowpoint',
        toX: 51,
        toY: 22,
        toFacing: 3,
        label: '北返 ► 切锋冰神殿',
      },
      {
        x: 30,
        y: 2,
        toMapId: 'map22_spear_distortion',
        toX: 10,
        toY: 46,
        toFacing: 0,
        label: '决战登峰 ► 天冠雪巅 · 枪之柱 · 毁坏世界',
      },
    ],
    chests: [
      {
        id: 'c21_hq_master_armory',
        x: 8,
        y: 7,
        label: '银河总部机密研发箱',
        items: [
          { itemId: 'pp_max_elixir', count: 3 },
          { itemId: 'full_restore', count: 4 },
        ],
      },
      {
        id: 'c21_sunyshore_beacon_chest',
        x: 54,
        y: 41,
        label: '滨海灯塔蓄电宝匣',
        items: [
          { itemId: 'thunder_stone', count: 2 },
          { itemId: 'kings_metal', count: 3 },
        ],
      },
    ],
    npcs: [
      {
        id: 'm21_hq_medic',
        charId: 'nurse',
        nameTag: '义勇随军乔伊 [全队整备]',
        x: 30,
        y: 25,
        facing: 2,
        role: 'heal',
        dialogue: [
          {
            charId: 'nurse',
            side: 'left',
            text: '西区是银河总部双色传送迷阵（斩首冥王锁控台即可解放三湖神），东区海岬是滨海市第八道馆主电次的雷霆灯塔保卫战！两战之间随时来我这儿回满状态！',
          },
        ],
      },
      {
        id: 'm21_hq_party_marshal',
        charId: 'rowan',
        nameTag: '山梨博士 [双线分兵与会师]',
        x: 34,
        y: 25,
        facing: 2,
        role: 'party',
        dialogue: [
          {
            charId: 'rowan',
            side: 'left',
            text: '眼下西区总部救三圣菇与东海滨海灯塔保卫战同时告急——你们14位同伴已精准分为【6骑暗影潜入支队】与【8骑灯塔死守支队】零重叠双线出击！待两线告捷登上北面天冠山巅，全部14位伙伴将全员同时列阵参战！',
          },
        ],
      },
      {
        id: 'm21_camp_leiya_beacon',
        charId: 'volkner',
        speciesId: 'luxray',
        nameTag: '蓄电待命·雷牙 [支队夜话]',
        x: 33,
        y: 28,
        facing: 1,
        role: 'talk',
        dialogue: [
          {
            charId: 'volkner',
            speakerName: '雷牙 (伦琴猫)',
            pokemonDexPortrait: 405,
            side: 'left',
            text: '（颈鬃蓄满幽蓝电光，目光望向东边海雾里的灯塔光束）小星、铁心、霜刃他们六个脚程轻，去西楼踩传送板救湖神最合适；东边海岬灯塔跟206栈桥一样是给夜路人指命的灯，由我和阿憨、铁拳、浮风八个死守！',
          },
        ],
      },
      {
        id: 'm21_hq_relearner',
        charId: 'relearner',
        nameTag: '随军回忆爷爷 [决战配招]',
        x: 30,
        y: 28,
        facing: 2,
        role: 'relearn',
        dialogue: [
          {
            charId: 'relearner',
            speakerName: '招式回忆爷爷',
            side: 'left',
            text: '双线大战前先给两支分遣队核对一遍招式吧！单体终结技适合打四倍特克与破甲斩首，范围技和控速技适合压制阵线！',
          },
        ],
      },
    ],
    encounters: [
      {
        id: 'enc24_galactic_hq_teleporters',
        chapterLabel: '第二十四幕 · 银河总部双色传送奇袭',
        name: '双色传送门与空讲台',
        subtitle: '【双线作战A · 6骑潜入斩首】精锐潜入支队分踏苍蓝与金黄双色传送踏板飞越隔墙，斩首三层拘束室「冥王锁控中枢」解放三圣菇！',
        recLevel: 42,
        bgm: 'boss',
        triggerX: 14,
        triggerY: 22,
        triggerRadius: 2,
        arena: { minX: 5, maxX: 28, minY: 7, maxY: 36 },
        heroBattlePos: { x: 15, y: 33, facing: 0 },
        enemyTactic: 'ambush_surge',
        splitKind: 'story_split',
        splitBrief: '总部跃迁舱将潜入队分送至西、中、东三处隔断实验区，各室伏兵齐涌，须借传送阵会师斩首！',
        detachment: {
          squadName: '总部暗影潜入支队',
          missionType: '潜入斩首',
          parallelFrontNote: '同步双线：阿憨、断风、铁拳、浮风、雷牙、沙锋等八骑正死守东海滨海灯塔',
          assignedCompanionIds: [
            'star_ralts',
            'yedeng_gastly',
            'shuangren_sneasel',
            'tiexin_metang',
            'cangya_riolu',
            'grass_atu',
          ],
          wingSpawns: [
            {
              label: '西侧苍蓝跃迁组',
              x: 9,
              y: 33,
              facing: 0,
              companionIds: ['yedeng_gastly', 'cangya_riolu', 'grass_atu'],
            },
            {
              label: '东侧金黄斩首组',
              x: 23,
              y: 33,
              facing: 0,
              companionIds: ['shuangren_sneasel', 'tiexin_metang'],
            },
          ],
        },
        objective: {
          kind: 'assassinate',
          title: '借双色传送踏板跃入顶层实验室，击破「冥王」解放三湖神明',
          failHint: '中层走廊隔墙封锁，踩苍蓝或金黄传送板可直接切入二层与三层侧翼！',
          targetBossKey: 'hq_charon_core',
        },
        introDialogue: [
          {
            charId: 'dawn',
            speakerName: '小星 (沙奈朵)',
            pokemonDexPortrait: 282,
            side: 'left',
            focusActor: 'hero_trainer',
            text: '（潜入总部的入口分流跃迁阵列闪烁微光，将潜入队分送到了【西苍蓝传送区】、【中央主控廊】与【东金黄传送区】！）别慌，踩上对应颜色的跃迁板就能直通楼上冥王的锁控台！',
          },
          {
            charId: 'charon',
            side: 'right',
            focusActor: 'hq_charon_core',
            text: '（往手提箱里塞着专利图纸，头也不回地催促警卫）赤日那疯子真以为我会陪他去山顶喂时空裂缝？把三只湖神的残余结晶抽干我就坐潜艇去合众养老——把传送门电网全开，拦住外头那群土包子！',
          },
          {
            charId: 'dawn',
            speakerName: '小星 (沙奈朵)',
            pokemonDexPortrait: 282,
            side: 'left',
            focusActor: 'hero_trainer',
            emote: { actor: 'hero_trainer', mark: '!' },
            text: '玻璃槽里的艾姆利多和由克希还在微弱跳动……只要打碎北头那个老博士身旁的锁控台，三道水槽就能同时弹开！',
          },
          {
            charId: 'elder',
            speakerName: '铁心 (巨金怪)',
            pokemonDexPortrait: 376,
            side: 'left',
            focusActor: 'hero_trainer',
            text: '总部内部相位坐标已解析：西侧苍蓝踏板直通中层西翼，东侧金黄踏板直跃顶层拘束台侧门。请求下达突击序列：',
            choices: [
              {
                label: '突击组直接踏东侧金黄传送板跃入顶层后腰，两回合内闪击斩首冥王【全军攻势+1】',
                flagId: 'b4_c24_gold_warp_blitz',
                battleEffect: 'resolve_atk',
                followUp: [
                  {
                    charId: 'candice',
                    speakerName: '霜刃 (玛狃拉)',
                    pokemonDexPortrait: 461,
                    side: 'left',
                    focusActor: 'hero_trainer',
                    text: '（冰爪轻点金黄踏板方位，蓄势待发准备一击封喉！）',
                  },
                ],
              },
              {
                label: '分兵控制苍蓝与金黄双踏板出口，稳步清扫中层巨金怪防线再破锁【全军铁壁+1】',
                flagId: 'b4_c24_dual_pad_control',
                battleEffect: 'morale_def',
                followUp: [
                  {
                    charId: 'fantina',
                    speakerName: '夜灯 (耿鬼)',
                    pokemonDexPortrait: 94,
                    side: 'left',
                    focusActor: 'hero_trainer',
                    text: '我在百代老洋馆钻了三十年夹墙，先踩蓝踏板飘过去替你们探清出口电网！',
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
                charId: 'charon',
                side: 'right',
                focusActor: 'hq_charon_core',
                text: '他们摸清传送板路线了？！快把总部留守的机械电灵与巨金怪全投进顶层！',
              },
            ],
            spawns: [
              { speciesId: 'rotom', level: 41, x: 11, y: 12, facing: 1, aiRole: 'vanguard', trainerTag: '主机电灵·洛托姆' },
              { speciesId: 'metagross', level: 42, x: 21, y: 12, facing: 3, aiRole: 'vanguard', trainerTag: '中枢钢卫·巨金怪' },
            ],
          },
          {
            turn: 7,
            dialogue: [
              {
                charId: 'charon',
                side: 'right',
                text: '二层传送阵警备机兵启动！守住中枢控制台，别让他们清掉亲卫护阵！',
              },
            ],
            spawns: [
              { speciesId: 'metagross', level: 42, x: 21, y: 12, facing: 2, aiRole: 'guard', trainerTag: '中枢铁卫·巨金怪' },
              { speciesId: 'rotom', level: 41, x: 11, y: 12, facing: 2, aiRole: 'vanguard', trainerTag: '脉冲电灵·洛托姆' },
            ],
          },
        ],
        victoryDialogue: [
          {
            charId: 'elder',
            side: 'left',
            narration: true,
            chapterTitle: '三道微光归天冠',
            text: '拘束玻璃槽应声开启，艾姆利多、由克希与亚克诺姆化作三道微弱却澄澈的光弧，穿透天窗飞向天冠山巅——去替凡人拦住即将失控的时空漩涡。冥王趁乱丢下图纸从排风管仓皇逃窜，被门口蹲守的国际刑警帅哥当场铐住。',
          },
          {
            charId: 'looker',
            side: 'right',
            focusActor: 'hero_trainer',
            text: '干得漂亮，冥王总算落网了！但刚刚收到东海岸急电：大批发现被赤日抛弃的银河狂热武装队正猛攻东面【滨海雷霆灯塔】，企图切断沿海供暖与航标电网——电次馆主就在东区海岬，快去助阵！',
          },
        ],
        units: [
          // 11 HQ interior guards across 3 partitioned rooms + 2 spawns = 13-unit teleporter raid!
          { speciesId: 'metang', level: 41, x: 13, y: 27, facing: 2, aiRole: 'vanguard', trainerTag: '大堂钢卫·金属怪' },
          { speciesId: 'metang', level: 41, x: 18, y: 27, facing: 2, aiRole: 'vanguard', trainerTag: '大堂钢卫·金属怪' },
          { speciesId: 'skuntank', level: 41, x: 15, y: 25, facing: 2, aiRole: 'vanguard', trainerTag: '内卫重毒·臭鼬坦克' },
          { speciesId: 'toxicroak', level: 41, x: 10, y: 19, facing: 2, aiRole: 'vanguard', trainerTag: '中层毒武·毒骷蛙' },
          { speciesId: 'houndoom', level: 41, x: 21, y: 19, facing: 2, aiRole: 'vanguard', trainerTag: '中层冥犬·黑鲁加' },
          { speciesId: 'crobat', level: 41, x: 16, y: 18, facing: 2, aiRole: 'vanguard', trainerTag: '通风猎蝠·叉字蝠' },
          { speciesId: 'alakazam', level: 42, x: 11, y: 14, facing: 2, aiRole: 'guard', trainerTag: '算力大念师·胡地' },
          { speciesId: 'electivire', level: 42, x: 20, y: 14, facing: 2, aiRole: 'guard', trainerTag: '电网重炮·电击魔兽' },
          { speciesId: 'magmortar', level: 42, x: 14, y: 10, facing: 2, aiRole: 'guard', trainerTag: '拘束室炎炮·鸭嘴炎兽' },
          { speciesId: 'metagross', level: 43, x: 18, y: 10, facing: 2, aiRole: 'boss', isBoss: true, trainerTag: '总控铁卫·巨金怪' },
          {
            actorKey: 'hq_charon_core',
            isTrainer: true,
            trainerId: 'charon',
            speciesId: 'metagross',
            level: 43,
            x: 16,
            y: 9,
            facing: 2,
            aiRole: 'boss',
            isBoss: true,
          },
        ],
        drops: [
          { itemId: 'full_restore', min: 3, max: 5 },
          { itemId: 'pp_max_elixir', min: 2, max: 3 },
        ],
      },
      {
        id: 'enc25_sunyshore_volkner',
        chapterLabel: '第二十五幕 · 滨海雷霆灯塔保卫战',
        name: '灯塔断电夜',
        subtitle: '【双线作战B · 8骑灯塔死守】其余八位主力同伴分扼东西双导电栈桥，与第八馆主「电次」死守海岬 6 回合，集齐第八枚【灯塔战章】！',
        recLevel: 43,
        bgm: 'boss',
        triggerX: 43,
        triggerY: 24,
        triggerRadius: 2,
        arena: { minX: 35, maxX: 57, minY: 13, maxY: 38 },
        heroBattlePos: { x: 46, y: 31, facing: 0 },
        enemyTactic: 'phalanx',
        splitKind: 'terrain_divide',
        splitBrief: '海水将防线隔为西、中、东三座导电栈桥，敌军重火力结成密集方阵压桥强推，三桥须互为犄角！',
        detachment: {
          squadName: '滨海灯塔死守支队',
          missionType: '防御死守',
          parallelFrontNote: '同步双线：小星、铁心、霜刃、苍牙、夜灯、阿土刚在西总部解放三圣菇，正赶来会师',
          assignedCompanionIds: [
            'starter_partner',
            'grass_ahan',
            'grass_aming',
            'duanfeng',
            'tiequan_machop',
            'fufeng_buizel',
            'leiya_luxio',
            'shafeng_gible',
          ],
          wingSpawns: [
            {
              label: '西导电栈桥阻击翼',
              x: 44,
              y: 27,
              facing: 0,
              companionIds: ['tiequan_machop', 'shafeng_gible', 'fufeng_buizel'],
            },
            {
              label: '东海岬防空火力翼',
              x: 53,
              y: 31,
              facing: 0,
              companionIds: ['leiya_luxio', 'duanfeng', 'grass_ahan', 'grass_aming'],
            },
          ],
        },
        objective: {
          kind: 'defend_turns',
          title: '与电次并肩死守南端海岬烽火灯楼 15 回合',
          failHint: '绝不让银河溃兵踏入南端蓝色灯楼基座防线！',
          targetTurn: 15,
          defendZone: { minX: 44, maxX: 50, minY: 35, maxY: 37 },
        },
        prelaidMines: [
          { x: 45, y: 26, team: 'player' },
          { x: 49, y: 26, team: 'player' },
        ],
        badgeReward: { id: 'beacon', name: '灯塔战章' },
        introDialogue: [
          {
            charId: 'volkner',
            side: 'left',
            focusActor: 'ally_volkner',
            text: '（蹲在灯塔配电箱前拧紧最后一颗铜螺母，站起身指向两侧海面）我已经让铁拳、沙锋和浮风前压守住【西导电栈桥】，雷牙、断风和阿憨布防【东海岬防空台】，咱们守紧中枢基座！',
          },
          {
            charId: 'volkner',
            side: 'left',
            focusActor: 'ally_volkner',
            text: '……二十年前在滨海工学院，赤日就坐我斜前排。那时候他画的供暖阀门图纸全校第一，就是从来不画检修人进出的逃生口。',
          },
          {
            charId: 'volkner',
            side: 'left',
            focusActor: 'ally_volkner',
            text: '外头这帮发现自己被抛弃的银河武装队疯了一样想炸掉灯塔总闸陪葬。这座塔连着东海岸六座渔港的冬夜航标和医院暖气——陪我顶住六个回合，把他们全拦在导电栈桥北头：',
            choices: [
              {
                label: '在海岬两道导电栈桥补埋暗雷，重装前卫并排锁死桥口【游击雷火补给】',
                flagId: 'b4_c25_causeway_mines',
                battleEffect: 'guerrilla_mine',
                followUp: [
                  {
                    charId: 'volkner',
                    side: 'left',
                    focusActor: 'ally_volkner',
                    text: '栈桥只有两道口子，我的电击魔兽在后排替你们提供雷霆火力掩护！',
                  },
                ],
              },
              {
                label: '水军与飞兵从两侧海面反包抄敌军火炮阵，以攻代守稳住海岬【全军铁壁+1】',
                flagId: 'b4_c25_sea_wing_screen',
                battleEffect: 'morale_def',
                followUp: [
                  {
                    charId: 'wake',
                    speakerName: '浮风 (浮潜鼬)',
                    pokemonDexPortrait: 419,
                    side: 'left',
                    focusActor: 'hero_trainer',
                    text: '海水涨潮了，两侧栈桥外头的火炮手交给我跟飞兵去收拾！',
                  },
                ],
              },
            ],
          },
        ],
        midEvents: [
          {
            turn: 4,
            dialogue: [
              {
                charId: 'volkner',
                side: 'left',
                focusActor: 'ally_volkner',
                text: '海面上有高速叉字蝠与暴鲤龙企图越过栈桥偷袭南面灯塔基座——防空电系火力回撤一步截击！',
              },
              {
                charId: 'volkner',
                speakerName: '雷牙 (伦琴猫)',
                pokemonDexPortrait: 405,
                side: 'left',
                focusActor: 'hero_trainer',
                text: '（见炮火震松了副配电箱闸刀，一口咬住铜接线柱将自身雷电稳稳导入航标灯回路；阿憨立刻拿榆木楔子顶死配电室铁门）……灯丝稳住了。东海面飞过来的杂碎，交给我和断风！',
              },
            ],
            spawns: [
              { speciesId: 'gyarados', level: 42, x: 38, y: 28, facing: 1, aiRole: 'vanguard', trainerTag: '渡海狂龙·暴鲤龙' },
              { speciesId: 'crobat', level: 42, x: 55, y: 28, facing: 3, aiRole: 'vanguard', trainerTag: '掠海毒翼·叉字蝠' },
              { speciesId: 'rampardos', level: 43, x: 47, y: 15, facing: 2, aiRole: 'vanguard', trainerTag: '撞门巨兽·战槌龙' },
            ],
          },
          {
            turn: 8,
            dialogue: [
              {
                charId: 'volkner',
                side: 'left',
                text: '海雾里第二梯队强攻艇靠岸了！导电板蓄满雷光，死守灯塔南阶！',
              },
            ],
            spawns: [
              { speciesId: 'gyarados', level: 42, x: 38, y: 28, facing: 1, aiRole: 'vanguard', trainerTag: '怒涛海龙·暴鲤龙' },
              { speciesId: 'metagross', level: 42, x: 47, y: 15, facing: 2, aiRole: 'vanguard', trainerTag: '重甲铁卫·巨金怪' },
              { speciesId: 'crobat', level: 42, x: 55, y: 28, facing: 3, aiRole: 'vanguard', trainerTag: '掠海毒翼·叉字蝠' },
            ],
          },
          {
            turn: 12,
            dialogue: [
              {
                charId: 'volkner',
                side: 'left',
                text: '西楼潜入支队得手的信号弹升空了！再顶住这最后一轮反扑！',
              },
            ],
            spawns: [
              { speciesId: 'rampardos', level: 43, x: 47, y: 15, facing: 2, aiRole: 'vanguard', trainerTag: '决死破城·战槌龙' },
              { speciesId: 'weavile', level: 42, x: 51, y: 20, facing: 3, aiRole: 'vanguard', trainerTag: '夜袭暗刃·玛狃拉' },
            ],
          },
        ],
        victoryDialogue: [
          {
            charId: 'volkner',
            side: 'left',
            focusActor: 'hero_trainer',
            text: '（抬头看了一眼穿透夜云稳稳旋转的金色灯塔光柱，从工装兜里摸出最后一枚八角徽章抛给你）航标灯没灭过一秒。这枚【灯塔战章】归你——神奥八座战区的徽章，你们连队靠双脚拿齐了。',
          },
          {
            charId: 'volkner',
            side: 'left',
            focusActor: 'hero_trainer',
            text: '替我上【天冠山枪之柱】带句话给赤日吧——就说当年六个学徒冻死在门外那晚，全城铁匠后来给所有供暖阀都加焊了外开逃生把。活人总比图纸学得慢一点，但没他想的那么无可救药。',
          },
        ],
        units: [
          {
            actorKey: 'ally_volkner',
            isTrainer: true,
            trainerId: 'volkner',
            speciesId: 'electivire',
            level: 43,
            x: 47,
            y: 33,
            facing: 0,
            team: 'ally',
          },
          { speciesId: 'electivire', nickname: '电次的电击魔兽', level: 43, x: 49, y: 32, facing: 0, team: 'ally', trainerTag: '滨海雷星' },
          // Remnant Galactic Fanatic Siege Force (10 initial + 3 spawns = 13-unit Lighthouse defense!)
          { speciesId: 'rampardos', level: 42, x: 45, y: 23, facing: 2, aiRole: 'vanguard', trainerTag: '破闸巨兽·战槌龙' },
          { speciesId: 'metagross', level: 42, x: 49, y: 23, facing: 2, aiRole: 'vanguard', trainerTag: '重钢前锋·巨金怪' },
          { speciesId: 'toxicroak', level: 42, x: 43, y: 20, facing: 2, aiRole: 'vanguard', trainerTag: '突击毒武·毒骷蛙' },
          { speciesId: 'weavile', level: 42, x: 51, y: 20, facing: 2, aiRole: 'vanguard', trainerTag: '寒刃刺客·玛狃拉' },
          { speciesId: 'gyarados', level: 42, x: 39, y: 22, facing: 1, aiRole: 'vanguard', trainerTag: '西海强袭·暴鲤龙' },
          { speciesId: 'crobat', level: 42, x: 54, y: 22, facing: 3, aiRole: 'vanguard', trainerTag: '东海飞袭·叉字蝠' },
          { speciesId: 'roserade', level: 42, x: 44, y: 17, facing: 2, aiRole: 'guard', trainerTag: '断电草炮·罗丝雷朵' },
          { speciesId: 'alakazam', level: 43, x: 50, y: 17, facing: 2, aiRole: 'guard', trainerTag: '督军念师·胡地' },
          { speciesId: 'magmortar', level: 43, x: 47, y: 16, facing: 2, aiRole: 'boss', isBoss: true, trainerTag: '攻塔重炮·鸭嘴炎兽' },
          {
            actorKey: 'sunyshore_siege_boss',
            isTrainer: true,
            trainerId: 'grunt_m',
            nickname: '狂热督战统领',
            speciesId: 'magmortar',
            level: 44,
            x: 47,
            y: 14,
            facing: 2,
            aiRole: 'boss',
            isBoss: true,
          },
        ],
        drops: [
          { itemId: 'full_restore', min: 4, max: 5 },
          { itemId: 'pp_max_elixir', min: 2, max: 3 },
        ],
      },
    ],
    buildGrid: (openedChests, solved) => {
      const m = createMapCanvas(60, 48, 'galactic_floor', 1, 'rock_peak', '帷幕银河总部 · 滨海雷霆灯塔');

      // West Sector (`x:4..29`): 3-Tier Partitioned Galactic HQ Interior with Dual-Color Teleporters!
      m.rect(4, 6, 29, 38, 'galactic_floor', 1);
      m.rect(5, 16, 28, 22, 'galactic_floor', 2);
      m.rect(15, 23, 17, 23, 'stairs', 1);
      m.rect(5, 7, 28, 14, 'galactic_floor', 3);
      m.rect(15, 15, 17, 15, 'stairs', 2);
      m.warpPair(8, 32, 8, 19, 'warp_cyan', 1, 2);
      m.warpPair(24, 32, 24, 10, 'warp_gold', 1, 3);

      // Central Muster Plaza (`x:29..35`) leading North to Mt. Coronet Summit Portal `(30,2)`
      m.rect(29, 2, 35, 42, 'town_floor', 1);
      m.rect(2, 21, 44, 23, 'road', 1);
      m.building(29, 20, 5, 4, 'pokecenter');

      // East Sector (`x:36..57`): Sunyshore Ocean Bay (`water`) + Solar Voltage Causeways + South Beacon Promontory!
      m.rect(36, 12, 57, 43, 'water', 0);
      m.rect(42, 13, 52, 21, 'town_floor', 1); // North Sunyshore Pier
      m.rect(44, 22, 46, 29, 'electric_tile', 1); // West Solar Causeway
      m.rect(48, 22, 50, 29, 'electric_tile', 1); // East Solar Causeway
      m.rect(42, 30, 55, 42, 'electric_tile', 1); // Beacon Lighthouse Promontory
      m.building(46, 37, 4, 3, 'lighthouse');

      return m.finalize(BOOK4_MAPS[2], openedChests, solved);
    },
  },

  // ==========================================================================
  // MAP 22: 天冠雪巅 · 枪之柱神殿 · 毁坏的世界 (62×52, 虚空星尘)
  // ==========================================================================
  {
    id: 'map22_spear_distortion',
    order: 22,
    bookTitle: '卷四 · 极北风雪与天冠破界终篇',
    name: '天冠雪巅 · 枪之柱 · 毁坏世界',
    subtitle: '第26-28幕：踏过四层风雪绝壁直抵枪之柱；阿土在决战前悄悄把藏了一路的逃命干果塞进阿鸣袋子，随你跃入无心虚空迎战赤日！',
    weather: 'distortion_void',
    width: 62,
    height: 52,
    defaultSpawn: { x: 10, y: 46, facing: 0 },
    bgm: 'overworld',
    entryDialogue: [
      {
        charId: 'elder',
        side: 'left',
        narration: true,
        chapterTitle: '终章序 · 天冠绝顶与撕裂的紫黑色天穹',
        text: '天冠山海拔最高处的积雪已被枪之柱溢出的时空重力扯成悬浮的冰晶。整片神奥的天空裂开一道深不见底的紫黑圆环——西路是四层风雪石阶，中殿是架着红色锁链的枪之柱，东侧裂隙尽头便是没有时间与心灵的毁坏世界。',
      },
      {
        charId: 'cynthia',
        side: 'right',
        text: '我和阿驯已经清开了山脚碎石！西坡雪壁是赤日最后的死士营，山顶枪之柱由伙星与岁星双干部死守锁链发生器——在营火边做最后的补给吧，打赢前面这三仗，神奥的春天就回来了！',
      },
    ],
    portals: [
      {
        x: 10,
        y: 49,
        toMapId: 'map21_hq_sunyshore',
        toX: 30,
        toY: 4,
        toFacing: 2,
        label: '下山返营 ► 帷幕总部 · 滨海雷塔',
      },
    ],
    chests: [
      {
        id: 'c22_coronet_crest_cache',
        x: 6,
        y: 8,
        label: '天冠绝壁古神遗匣',
        items: [
          { itemId: 'full_restore', count: 5 },
          { itemId: 'pp_max_elixir', count: 3 },
        ],
      },
      {
        id: 'c22_distortion_edge_orb',
        x: 56,
        y: 8,
        label: '反转世界白金结晶箱',
        items: [
          { itemId: 'kings_metal', count: 4 },
          { itemId: 'pp_max_elixir', count: 3 },
        ],
      },
    ],
    npcs: [
      {
        id: 'm22_summit_cynthia_heal',
        charId: 'cynthia',
        nameTag: '冠军竹兰 [终战休整]',
        x: 14,
        y: 45,
        facing: 3,
        role: 'heal',
        dialogue: [
          {
            charId: 'cynthia',
            side: 'left',
            text: '每推进一战都可以退回我这里全员满状态休整！枪之柱的锁链一旦斩断，骑拉帝纳会将赤日拖入东侧的【毁坏世界浮岩】，我会打开金色跃迁阵送你们过去做最终了断！',
          },
        ],
      },
      {
        id: 'm22_summit_craft',
        charId: 'blacksmith',
        nameTag: '黑金随军老匠 [终战锻造]',
        x: 17,
        y: 45,
        facing: 3,
        role: 'craft',
        dialogue: [
          {
            charId: 'blacksmith',
            side: 'left',
            text: '把攒下的碎片全炼成满药和灵药吧！老夫跟了你们二十多仗，就等着看咱双叶村的木匠狸猫把旗子插到神奥最高处呢！',
          },
        ],
      },
      {
        id: 'm22_summit_relearner',
        charId: 'relearner',
        nameTag: '招式回忆爷爷 [全员配招]',
        x: 19,
        y: 45,
        facing: 3,
        role: 'relearn',
        dialogue: [
          {
            charId: 'relearner',
            speakerName: '招式回忆爷爷',
            side: 'left',
            text: '老朽也拄着拐杖爬上天冠雪营喽！最后三仗14位伙伴全员同场出征，谁想换回先制技、治疗技或是单点破甲绝招，尽管在老朽这儿调配妥当！',
          },
        ],
      },
      {
        id: 'm22_camp_ahan_reunion',
        charId: 'blacksmith',
        speciesId: 'bibarel',
        nameTag: '清点木牌·阿憨 [全军会师]',
        x: 21,
        y: 45,
        facing: 3,
        role: 'talk',
        dialogue: [
          {
            charId: 'blacksmith',
            speakerName: '阿憨 (大尾狸)',
            pokemonDexPortrait: 400,
            side: 'left',
            text: '（蹲在雪地篝火边，把十四块刻着牙印和爪痕的木牌一块块摆齐）打双叶西木桥出来时才咱们四个，后来在各条道上分头打阻击、救沙窟、守灯塔……今天总算十四位弟兄一个不少全聚齐在这堆火边上了！',
          },
        ],
      },
      {
        id: 'm22_camp_duanfeng_wings',
        charId: 'riley',
        speciesId: 'scyther',
        nameTag: '三翼布阵·断风 [全军会师]',
        x: 24,
        y: 45,
        facing: 3,
        role: 'talk',
        dialogue: [
          {
            charId: 'riley',
            speakerName: '断风·飞天螳螂',
            pokemonDexPortrait: 123,
            side: 'left',
            text: '山顶最后三场硬仗谁也不留后备帐篷了——全部14名同伴加主将共15骑全员压上！我带阿土、霜刃、夜灯、浮风走左翼奇袭；铁拳、苍牙、沙锋、铁心、雷牙走右翼破甲；草根三兄弟与小星护住主将中军！',
          },
        ],
      },
    ],
    encounters: [
      {
        id: 'enc26_coronet_summit_climb',
        chapterLabel: '第二十六幕 · 天冠四阶雪壁夺门',
        name: '天冠山脊的四道雪阶',
        subtitle: '【全军15骑会师 · 四层仰攻】全部14位同伴分左、中、右三翼全员出阵！自海拔1层连续仰攻至海拔4层雪顶石门 (11,11)！',
        recLevel: 44,
        bgm: 'battle',
        triggerX: 10,
        triggerY: 37,
        triggerRadius: 2,
        arena: { minX: 4, maxX: 19, minY: 9, maxY: 40 },
        heroBattlePos: { x: 10, y: 38, facing: 0 },
        enemyTactic: 'phalanx',
        splitKind: 'terrain_divide',
        splitBrief: '天冠雪巅十五骑全军分左雪崖、中石阶、右冰脊三路仰攻银河铁壁密集方阵！',
        detachment: {
          squadName: '神奥义勇全军 · 登峰三翼',
          missionType: '全军会师决战',
          parallelFrontNote: '各线支队已于天冠山麓全部会师——全员14名同伴携主将共15骑同场参战！',
          deployAllRoster: true,
          wingSpawns: [
            {
              label: '左翼雪崖飞袭群',
              x: 6,
              y: 38,
              facing: 0,
              companionIds: [
                'duanfeng',
                'grass_atu',
                'yedeng_gastly',
                'shuangren_sneasel',
                'fufeng_buizel',
              ],
            },
            {
              label: '右翼重装破阶群',
              x: 15,
              y: 38,
              facing: 0,
              companionIds: [
                'tiequan_machop',
                'cangya_riolu',
                'shafeng_gible',
                'tiexin_metang',
                'leiya_luxio',
              ],
            },
          ],
        },
        objective: {
          kind: 'seize',
          title: '攀登四层天冠绝壁，踏上山巅神殿石门旗格 (11,11)！',
          failHint: '高台敌方炮手享有高差优势，用飞兵先行抢占上层台阶压制远程！',
          seizeTile: { x: 11, y: 11 },
        },
        introDialogue: [
          {
            charId: 'riley',
            speakerName: '断风·飞天螳螂',
            pokemonDexPortrait: 123,
            side: 'left',
            focusActor: 'hero_trainer',
            text: '（仰头望了眼四层陡得挂不住雪的青石崖阶，用右镰尖磕掉靴底冰碴）过了上面那道石门就是枪之柱。风从北往南灌，走台阶的兄弟低着头贴岩壁上，会飞的跟老夫先去上头拔他们弓弩手：',
            choices: [
              {
                label: '断风、阿土与夜灯直飞三四层高崖切敌远程，主力稳步拾级而上【全军攻势+1】',
                flagId: 'b4_c26_airborne_crest',
                battleEffect: 'resolve_atk',
                followUp: [
                  {
                    charId: 'blacksmith',
                    speakerName: '阿土 (姆克儿)',
                    pokemonDexPortrait: 396,
                    side: 'left',
                    focusActor: 'hero_trainer',
                    text: '天冠山顶的风也不过如此——上头那两个扔火球的交给我盯！',
                  },
                ],
              },
              {
                label: '重装坦克顶在每段石阶最前格吸引高台火力，全队抱团逐层推进【全军铁壁+1】',
                flagId: 'b4_c26_step_phalanx',
                battleEffect: 'morale_def',
                followUp: [
                  {
                    charId: 'elder',
                    speakerName: '铁心 (巨金怪)',
                    pokemonDexPortrait: 376,
                    side: 'left',
                    focusActor: 'hero_trainer',
                    text: '海拔落差已计算完毕，本机担任第一梯阶护盾。',
                  },
                ],
              },
            ],
          },
        ],
        midEvents: [
          {
            turn: 4,
            dialogue: [
              {
                charId: 'riley',
                speakerName: '苍牙 (路卡利欧)',
                pokemonDexPortrait: 448,
                side: 'left',
                focusActor: 'hero_trainer',
                text: '山顶枪之柱方向传来了帝牙卢卡与帕路奇亚痛苦的嘶鸣——快抢占 (11,11) 石门冲进大殿！',
              },
            ],
            spawns: [
              { speciesId: 'weavile', level: 43, x: 6, y: 15, facing: 2, aiRole: 'vanguard', trainerTag: '绝壁暗刃·玛狃拉' },
              { speciesId: 'crobat', level: 43, x: 16, y: 15, facing: 2, aiRole: 'vanguard', trainerTag: '绝壁毒翼·叉字蝠' },
            ],
          },
          {
            turn: 8,
            dialogue: [
              {
                charId: 'cynthia',
                side: 'left',
                text: '殿门亲卫重甲团压下北阶了！先合力击破守门主将，再踏上山巅石门总旗！',
              },
            ],
            spawns: [
              { speciesId: 'metagross', level: 43, x: 6, y: 15, facing: 2, aiRole: 'vanguard', trainerTag: '守门铁卫·巨金怪' },
              { speciesId: 'abomasnow', level: 43, x: 16, y: 15, facing: 2, aiRole: 'vanguard', trainerTag: '绝壁雪王·暴雪王' },
            ],
          },
        ],
        victoryDialogue: [
          {
            charId: 'riley',
            speakerName: '断风·飞天螳螂',
            pokemonDexPortrait: 123,
            side: 'left',
            focusActor: 'hero_trainer',
            text: '石门开喽！东边连廊过去就是枪之柱大祭坛——阿驯那小子已经从侧坡翻进柱廊就位了！',
          },
        ],
        units: [
          // 14 defenders tiered across Heights 1 -> 2 -> 3 -> 4 + 2 spawns = 16-unit All-Hands mountain siege!
          { speciesId: 'graveler', level: 43, x: 5, y: 33, facing: 2, aiRole: 'vanguard', trainerTag: '西坡重岩·隆隆石' },
          { speciesId: 'abomasnow', level: 43, x: 9, y: 33, facing: 2, aiRole: 'vanguard', trainerTag: '一阶雪卫·暴雪王' },
          { speciesId: 'metagross', level: 43, x: 13, y: 33, facing: 2, aiRole: 'vanguard', trainerTag: '一阶钢卫·巨金怪' },
          { speciesId: 'houndoom', level: 43, x: 17, y: 33, facing: 2, aiRole: 'vanguard', trainerTag: '东坡冥骑·黑鲁加' },
          { speciesId: 'weavile', level: 43, x: 7, y: 27, facing: 2, aiRole: 'vanguard', trainerTag: '二阶冰刃·玛狃拉' },
          { speciesId: 'toxicroak', level: 43, x: 15, y: 27, facing: 2, aiRole: 'vanguard', trainerTag: '二阶毒武·毒骷蛙' },
          { speciesId: 'froslass', level: 43, x: 11, y: 25, facing: 2, aiRole: 'guard', trainerTag: '二阶冰巫·雪妖女' },
          { speciesId: 'electivire', level: 44, x: 8, y: 20, facing: 2, aiRole: 'guard', trainerTag: '三阶雷炮·电击魔兽' },
          { speciesId: 'magmortar', level: 44, x: 14, y: 20, facing: 2, aiRole: 'guard', trainerTag: '三阶炎炮·鸭嘴炎兽' },
          { speciesId: 'crobat', level: 43, x: 6, y: 18, facing: 2, aiRole: 'vanguard', trainerTag: '峰顶猎蝠·叉字蝠' },
          { speciesId: 'alakazam', level: 44, x: 16, y: 18, facing: 2, aiRole: 'guard', trainerTag: '峰顶念师·胡地' },
          { speciesId: 'metagross', level: 44, x: 9, y: 14, facing: 2, aiRole: 'guard', trainerTag: '石门铁卫·巨金怪' },
          { speciesId: 'rampardos', level: 45, x: 11, y: 13, facing: 2, aiRole: 'boss', isBoss: true, trainerTag: '守门古兽·战槌龙' },
          {
            actorKey: 'crest_guard_captain',
            isTrainer: true,
            trainerId: 'grunt_m',
            nickname: '绝壁死士统领',
            speciesId: 'rampardos',
            level: 45,
            x: 11,
            y: 12,
            facing: 2,
            aiRole: 'boss',
            isBoss: true,
          },
        ],
        drops: [
          { itemId: 'full_restore', min: 3, max: 5 },
          { itemId: 'pp_max_elixir', min: 2, max: 3 },
        ],
      },
      {
        id: 'enc27_spear_pillar_commanders',
        chapterLabel: '第二十七幕 · 枪之柱双干部决战',
        name: '红色锁链与不再藏果子的鸟',
        subtitle: '【全军15骑会师 · 枪之柱破链】全员三翼合围太古金阶，与挚友「阿驯」顶住受缚时空双神威压，斩首祭坛北端「伙星锁链主控」！',
        recLevel: 45,
        bgm: 'boss',
        triggerX: 30,
        triggerY: 36,
        triggerRadius: 2,
        arena: { minX: 22, maxX: 39, minY: 10, maxY: 38 },
        heroBattlePos: { x: 29, y: 36, facing: 0 },
        enemyTactic: 'pincer',
        splitKind: 'pincer_breach',
        splitBrief: '枪之柱断廊三翼齐进，迎战三大干部多向钳形合围，直扑赤链锁台！',
        detachment: {
          squadName: '神奥义勇全军 · 破链三翼',
          missionType: '全军会师决战',
          parallelFrontNote: '全员15骑三翼并进，协同双叶挚友阿驯攻入枪之柱核心祭坛！',
          deployAllRoster: true,
          wingSpawns: [
            {
              label: '左翼协阿驯突击群',
              x: 24,
              y: 36,
              facing: 0,
              companionIds: [
                'duanfeng',
                'grass_atu',
                'shuangren_sneasel',
                'fufeng_buizel',
                'yedeng_gastly',
              ],
            },
            {
              label: '右翼柱廊破甲群',
              x: 35,
              y: 36,
              facing: 0,
              companionIds: [
                'tiequan_machop',
                'cangya_riolu',
                'shafeng_gible',
                'tiexin_metang',
                'leiya_luxio',
              ],
            },
          ],
        },
        objective: {
          kind: 'assassinate',
          title: '协同阿驯冲上枪之柱金阶，击破锁链主控官「伙星」斩断红锁链',
          failHint: '祭坛上方受红锁链拘束的帝牙卢卡与帕路奇亚火力极猛，速取主控官解开束缚！',
          targetBossKey: 'spear_mars_lock',
        },
        introDialogue: [
          {
            charId: 'cynthia',
            side: 'left',
            focusActor: 'hero_trainer',
            text: '（十五骑全军在枪之柱神殿入口展开：左翼突击群协阿驯攻西廊，右翼重装群破东柱，主阵直指中央锁台！）三大干部想分三面夹死我们，按三翼阵位迎战！',
          },
          {
            charId: 'blacksmith',
            speakerName: '阿憨 (大牙狸)',
            pokemonDexPortrait: 399,
            side: 'left',
            focusActor: 'hero_trainer',
            text: '（上台阶前替阿鸣紧背带，摸出半颗用干树叶包了十几层的风干橙橙果，愣了愣抬头看向阿土）……三弟，这不你打双叶村出来一直藏在尾羽底下说「哪天散伙自己飞走吃」的那颗退路果么，咋塞老二袋里了？',
          },
          {
            charId: 'blacksmith',
            speakerName: '阿土 (姆克儿)',
            pokemonDexPortrait: 396,
            side: 'left',
            focusActor: 'hero_trainer',
            text: '（把脑袋拧向柱廊外翻滚的黑云，爪子使劲抓了抓石砖）……山顶风大，揣羽毛里嫌沉、压翅膀。谁爱吃谁吃，啰嗦什么！',
          },
          {
            charId: 'mars',
            side: 'right',
            focusActor: 'spear_mars_lock',
            emote: { actor: 'spear_mars_lock', mark: '怒' },
            text: '站住！！赤日大人已经在祭坛尽头把红锁链套上【帝牙卢卡】和【帕路奇亚】了！镇星在立志湖说的什么单人维生舱全是胡说八道——赤日大人答应过要带我们一起去没有冻巷的新世界的！岁星，拦死他们！！',
          },
          {
            charId: 'jupiter',
            side: 'right',
            focusActor: 'spear_jupiter_sub',
            text: '（看了一眼祭坛北头连看都没回头看她们一眼的赤日背影，指尖顿了一下，还是握紧了精灵球）……走到这一步，回不了头了。全军列阵！',
          },
          {
            charId: 'barry',
            side: 'left',
            focusActor: 'ally_barry_spear',
            text: '（站在金阶左侧朝你点了点头，再无半分急躁）岁星左路归我钉住。中路锁链台上的伙星交给你——只要打断她的锁链主控器，上面被强控的双神就能挣脱！',
            choices: [
              {
                label: '中路主力借石柱掩护全速突进，绕开双神正面直斩伙星锁链台【决死攻势+1】',
                flagId: 'b4_c27_pillar_lance_strike',
                battleEffect: 'resolve_atk',
                followUp: [
                  {
                    charId: 'barry',
                    side: 'left',
                    focusActor: 'ally_barry_spear',
                    text: '好！双叶镇出来的两支队伍，今天在神奥最高处合阵！',
                  },
                ],
              },
              {
                label: '阿憨在中阶暗埋雷线防敌骑反扑，两翼清扫干部亲卫稳步登坛【全军铁壁+1】',
                flagId: 'b4_c27_altar_steady_push',
                battleEffect: 'morale_def',
                followUp: [
                  {
                    charId: 'blacksmith',
                    speakerName: '阿憨 (大牙狸)',
                    pokemonDexPortrait: 399,
                    side: 'left',
                    focusActor: 'hero_trainer',
                    text: '哥仨靠紧两格【草根同心】，天王老子的龙威也休想把咱震退半步！',
                  },
                ],
              },
            ],
          },
        ],
        midEvents: [
          {
            turn: 6,
            storyShock: {
              allBosses: true,
              hpDropPercent: 22,
              defStageDrop: 2,
              banner: '【剧情高光 · 三湖圣光崩解红锁链】',
              detail: '艾姆利多、由克希与亚克诺姆齐聚枪之柱上空，伙星与岁星的红锁链力场崩裂（防御-2阶，可一击破锁）！',
            },
            dialogue: [
              {
                charId: 'dawn',
                speakerName: '小星 (沙奈朵)',
                pokemonDexPortrait: 282,
                side: 'left',
                focusActor: 'hero_trainer',
                text: '三湖的艾姆利多它们飞到祭坛上空帮我们压住双神的时空震荡了！趁现在冲上北坛打碎伙星手里的红链控制器！',
              },
            ],
            spawns: [
              { speciesId: 'crobat', level: 44, x: 24, y: 18, facing: 2, aiRole: 'vanguard', trainerTag: '护坛死士·叉字蝠' },
              { speciesId: 'houndoom', level: 44, x: 37, y: 18, facing: 2, aiRole: 'vanguard', trainerTag: '护坛死士·黑鲁加' },
            ],
          },
          {
            turn: 8,
            dialogue: [
              {
                charId: 'mars',
                side: 'right',
                text: '祭坛外廊死士全员补位护住红链中枢，绝不能让他们撕开护卫圈！',
              },
            ],
            spawns: [
              { speciesId: 'metagross', level: 44, x: 24, y: 18, facing: 2, aiRole: 'guard', trainerTag: '护链铁卫·巨金怪' },
              { speciesId: 'weavile', level: 44, x: 37, y: 18, facing: 2, aiRole: 'vanguard', trainerTag: '护链冰刃·玛狃拉' },
            ],
          },
        ],
        victoryDialogue: [
          {
            charId: 'elder',
            side: 'left',
            narration: true,
            chapterTitle: '黑影破界 · 反转深渊张开巨口',
            text: '红色锁链崩断的刹那，祭坛中央骤然塌陷出漆黑如墨的重力旋涡！愤怒的反转世界之主「骑拉帝纳」自黑影中探出六翼，一口将站在崖边的赤日连同失衡的锁链残片拽入深渊！',
          },
          {
            charId: 'mars',
            side: 'right',
            focusActor: 'hero_trainer',
            text: '（扑到塌陷的黑洞边缘伸出手，却只抓到赤日飘落的一片残破黑披风角，呆呆跪在碎石上）……赤日大人……明明说好要带我们一起去的……',
          },
          {
            charId: 'cynthia',
            side: 'left',
            focusActor: 'hero_trainer',
            text: '（赶上枪之柱，指着东侧开启的金色空间跃迁踏板）如果任由骑拉帝纳在【毁坏的世界】里暴走，神奥现实山河的支撑柱也会跟着崩塌！我和阿驯在枪之柱稳住时空裂口并看管双干部——穿过东侧跃迁通道，去给这场霜裂之战画上句号吧！',
          },
        ],
        units: [
          {
            actorKey: 'ally_barry_spear',
            isTrainer: true,
            trainerId: 'barry',
            speciesId: 'staraptor',
            level: 45,
            x: 26,
            y: 34,
            facing: 0,
            team: 'ally',
          },
          { speciesId: 'staraptor', nickname: '阿驯的姆克鹰', level: 45, x: 25, y: 32, facing: 0, team: 'ally', trainerTag: '双叶挚友' },
          // Spear Pillar Dual-Commander + Chained Temporal/Spatial Dragons! (15 initial + 2 spawns = 17 units!)
          { speciesId: 'houndoom', level: 44, x: 23, y: 27, facing: 2, aiRole: 'vanguard', trainerTag: '西廊冥犬·黑鲁加' },
          { speciesId: 'purugly', level: 44, x: 28, y: 27, facing: 2, aiRole: 'vanguard', trainerTag: '伙星王牌·东施喵' },
          { speciesId: 'skuntank', level: 44, x: 33, y: 27, facing: 2, aiRole: 'vanguard', trainerTag: '岁星王牌·臭鼬坦克' },
          { speciesId: 'crobat', level: 44, x: 38, y: 27, facing: 2, aiRole: 'vanguard', trainerTag: '东廊毒翼·叉字蝠' },
          { speciesId: 'toxicroak', level: 44, x: 26, y: 24, facing: 2, aiRole: 'vanguard', trainerTag: '护链毒武·毒骷蛙' },
          { speciesId: 'weavile', level: 44, x: 35, y: 24, facing: 2, aiRole: 'vanguard', trainerTag: '护链冰刃·玛狃拉' },
          { speciesId: 'metagross', level: 44, x: 30, y: 22, facing: 2, aiRole: 'vanguard', trainerTag: '镇坛重钢·巨金怪' },
          { speciesId: 'electivire', level: 44, x: 25, y: 19, facing: 2, aiRole: 'guard', trainerTag: '石柱雷炮·电击魔兽' },
          { speciesId: 'magmortar', level: 44, x: 36, y: 19, facing: 2, aiRole: 'guard', trainerTag: '石柱炎炮·鸭嘴炎兽' },
          { speciesId: 'alakazam', level: 45, x: 31, y: 17, facing: 2, aiRole: 'guard', trainerTag: '锁链大念师·胡地' },
          { speciesId: 'dialga', level: 45, x: 27, y: 15, facing: 2, aiRole: 'guard', isBoss: true, trainerTag: '受缚时间神·帝牙卢卡' },
          { speciesId: 'palkia', level: 45, x: 34, y: 15, facing: 2, aiRole: 'guard', isBoss: true, trainerTag: '受缚空间神·帕路奇亚' },
          {
            actorKey: 'spear_jupiter_sub',
            isTrainer: true,
            trainerId: 'jupiter',
            speciesId: 'skuntank',
            level: 45,
            x: 33,
            y: 13,
            facing: 2,
            aiRole: 'boss',
            isBoss: true,
          },
          {
            actorKey: 'spear_mars_lock',
            isTrainer: true,
            trainerId: 'mars',
            speciesId: 'purugly',
            level: 45,
            x: 29,
            y: 12,
            facing: 2,
            aiRole: 'boss',
            isBoss: true,
          },
        ],
        drops: [
          { itemId: 'full_restore', min: 4, max: 5 },
          { itemId: 'pp_max_elixir', min: 2, max: 3 },
        ],
      },
      {
        id: 'enc28_distortion_cyrus_finale',
        chapterLabel: '终幕 · 毁坏的世界最终决战',
        name: '没有心的世界，与还要修桥的木匠',
        subtitle: '【全军15骑终局大决战】从双叶河湾到极北风雪结识的全部14位伙伴全员同场参战！在反转浮岩之上平息「骑拉帝纳」并击败「赤日」！',
        recLevel: 46,
        bgm: 'boss',
        triggerX: 50,
        triggerY: 38,
        triggerRadius: 2,
        arena: { minX: 43, maxX: 59, minY: 10, maxY: 41 },
        heroBattlePos: { x: 51, y: 39, facing: 0 },
        enemyTactic: 'phalanx',
        splitKind: 'terrain_divide',
        splitBrief: '反转虚空裂隙将十五骑全军分为三道浮岛星桥，协力轰开赤日破界亲卫密集终阵！',
        detachment: {
          squadName: '神奥义勇全军 · 补天决战阵',
          missionType: '全军会师决战',
          parallelFrontNote: '十四位有名同伴与主将全员15骑共踏反转浮岩——无一人缺席终章！',
          deployAllRoster: true,
          wingSpawns: [
            {
              label: '左翼跃迁奇袭群',
              x: 46,
              y: 39,
              facing: 0,
              companionIds: [
                'shuangren_sneasel',
                'duanfeng',
                'grass_atu',
                'yedeng_gastly',
                'fufeng_buizel',
              ],
            },
            {
              label: '右翼重装攻坚群',
              x: 56,
              y: 39,
              facing: 0,
              companionIds: [
                'tiexin_metang',
                'shafeng_gible',
                'tiequan_machop',
                'cangya_riolu',
                'leiya_luxio',
              ],
            },
          ],
        },
        objective: {
          kind: 'rout',
          title: '全军15骑三翼协同跨越反转浮岩，击败赤日并平息骑拉帝纳之怒',
          failHint: '终局全员大会战！左翼可借苍蓝跃迁阵直袭顶层侧后，中军与右翼正面破阵！',
        },
        introDialogue: [
          {
            charId: 'cynthia',
            side: 'left',
            focusActor: 'hero_trainer',
            text: '（穿过时空裂隙的失重牵引将十五骑全军分别抛落在【西、中、东三座浮空星桥】上！）脚下星桥在北面赤日的主岩台相连，三路稳步推进会师！',
          },
          {
            charId: 'cyrus',
            side: 'right',
            focusActor: 'finale_cyrus',
            text: '（站在最高处一块静止悬浮的紫黑岩台上，低头看了看自己不再走动的秒表，神情竟有几分罕见的舒展）……没有时间滴答，没有季节寒暑，也没有任何人心的怨怼与噪音。这里就是我一直在算的零损耗终点。',
          },
          {
            charId: 'cyrus',
            side: 'right',
            focusActor: 'finale_cyrus',
            text: '只要我借这头暗影巨龙撕大裂口，把外头那个三天两头闹饥荒、打官司、背叛盟约的残次品世界一并吞进来，神奥就再也不会有人在铁门外冻死了。你们为什么要追进死地拦我？',
          },
          {
            charId: 'dawn',
            speakerName: '小星 (沙奈朵)',
            pokemonDexPortrait: 282,
            side: 'left',
            focusActor: 'hero_trainer',
            text: '……这儿确实一点也不痛了。可是站在这块石头上，连阿憨大哥烤果子的焦香味、还有阿鸣晚上的琴声也全都闻不见听不着了。',
          },
          {
            charId: 'hero',
            side: 'left',
            focusActor: 'hero_trainer',
            summonActors: { thrower: 'hero_trainer', targets: ['ALL_PLAYER_MONS'] },
            text: '电次馆主托我带话给你：滨海市所有的供暖阀后来都焊上了外开把手。我们不是来求你认错的，是来把神奥的天空缝回去的——全连队，最后一战：',
            choices: [
              {
                label: '全员开启最高战意，踏两侧跃迁晶板直登三层浮岛正面决战赤日与冥王龙【决死攻势+1】',
                flagId: 'b4_c28_final_horizon_charge',
                battleEffect: 'resolve_atk',
                followUp: [
                  {
                    charId: 'riley',
                    speakerName: '断风·飞天螳螂',
                    pokemonDexPortrait: 123,
                    side: 'left',
                    focusActor: 'hero_trainer',
                    text: '老夫这把右镰磨了一路，就等今天这一刀了——小崽子们，跟紧！',
                  },
                ],
              },
              {
                label: '结成最稳固的同心铁阵步步登阶，一个不少地打赢这一仗带大家回家【全军铁壁+1】',
                flagId: 'b4_c28_nobody_left_behind',
                battleEffect: 'morale_def',
                followUp: [
                  {
                    charId: 'blacksmith',
                    speakerName: '阿憨 (大牙狸)',
                    pokemonDexPortrait: 399,
                    side: 'left',
                    focusActor: 'hero_trainer',
                    text: '成！怎么从双叶桥一块出来的，今天就怎么整整齐齐一块回去！',
                  },
                ],
              },
            ],
          },
        ],
        midEvents: [
          {
            turn: 2,
            dialogue: [
              {
                charId: 'elder',
                speakerName: '铁心 (巨金怪)',
                pokemonDexPortrait: 376,
                side: 'left',
                focusActor: 'hero_trainer',
                text: '（右翼磁爪扣死漂浮岩板稳住落脚点；沙锋叼紧行囊里的旧铜罗盘顶在铁拳与苍牙侧翼，雷牙电弧封死高空；左翼霜刃与夜灯已借跃迁晶光摸向三层后腰）右翼重力锚定完成——全连队十四骑，阵线完整率百分之百！',
              },
              {
                charId: 'blacksmith',
                speakerName: '阿鸣 (圆法师)',
                pokemonDexPortrait: 401,
                side: 'left',
                focusActor: 'hero_trainer',
                text: '（在中军石阶上使劲拉响胸前发音器，清脆的虫鸣声硬生生压过了死寂虚空的耳鸣）小星说这儿听不见琴声——那我就站在大哥和三弟中间拉大声点，叫大家伙儿听着声往前冲！',
              },
            ],
          },
          {
            turn: 6,
            storyShock: {
              allBosses: true,
              hpDropPercent: 18,
              defStageDrop: 2,
              banner: '【终章共鸣 · 十五骑同心破除虚空壁障】',
              detail: '全连队三翼死战稳住反转浮岩，骑拉帝纳与赤日的无心重力壁障出现裂隙（防御-2阶）！',
            },
            dialogue: [
              {
                charId: 'cyrus',
                side: 'right',
                focusActor: 'finale_cyrus',
                text: '……连我的王牌都被这群拼凑出来的残缺生灵压制住了么。骑拉帝纳，释放反转虚空的全部重力！',
              },
            ],
            spawns: [
              { speciesId: 'spiritomb', level: 45, x: 45, y: 18, facing: 2, aiRole: 'vanguard', trainerTag: '虚空缚灵·花岩怪' },
              { speciesId: 'gengar', level: 45, x: 57, y: 18, facing: 2, aiRole: 'vanguard', trainerTag: '虚空魔影·耿鬼' },
            ],
          },
          {
            turn: 8,
            dialogue: [
              {
                charId: 'cyrus',
                side: 'right',
                focusActor: 'finale_cyrus',
                text: '虚空裂隙深处的暗影仍在涌出……看你们这群凡俗羁绊能撑到第几刻！',
              },
            ],
            spawns: [
              { speciesId: 'metagross', level: 45, x: 45, y: 18, facing: 2, aiRole: 'vanguard', trainerTag: '断界钢卫·巨金怪' },
              { speciesId: 'weavile', level: 45, x: 57, y: 18, facing: 2, aiRole: 'vanguard', trainerTag: '断界冰刃·玛狃拉' },
            ],
          },
          {
            turn: 12,
            dialogue: [
              {
                charId: 'cynthia',
                side: 'left',
                text: '反转浮岩的重力潮汐开始衰退了——全军三翼合围，一鼓作气终结这场寒灾！',
              },
            ],
            spawns: [
              { speciesId: 'spiritomb', level: 45, x: 45, y: 18, facing: 2, aiRole: 'vanguard', trainerTag: '终焉缚灵·花岩怪' },
              { speciesId: 'gengar', level: 45, x: 57, y: 18, facing: 2, aiRole: 'vanguard', trainerTag: '终焉魔影·耿鬼' },
              { speciesId: 'metagross', level: 46, x: 48, y: 32, facing: 0, aiRole: 'vanguard', trainerTag: '断界铁卫·巨金怪' },
              { speciesId: 'houndoom', level: 45, x: 54, y: 32, facing: 0, aiRole: 'vanguard', trainerTag: '断界冥犬·黑鲁加' },
            ],
          },
        ],
        victoryDialogue: [
          {
            charId: 'elder',
            side: 'left',
            narration: true,
            chapterTitle: '裂隙弥合 · 暴风雪停歇的清晨',
            text: '骑拉帝纳胸口的狂躁怒火在波导与三湖微光的抚慰下渐渐平息，收拢六翼退回深渊底层，天冠山顶撕裂的紫黑天穹随之缓缓闭合。',
          },
          {
            charId: 'cyrus',
            side: 'right',
            focusActor: 'hero_trainer',
            text: '（站在即将合拢的光门内侧没有迈步，目光平静地扫过你身旁那只没进化的大牙狸、裂触角的圆法师、焦翅尖的姆克儿和缺左镰的飞天螳螂）……你们赢了这一仗。可回去之后，明年开春双叶村和祝庆市还是会为分水闸吵架，木桥过三年照样会烂。',
          },
          {
            charId: 'blacksmith',
            speakerName: '阿憨 (大牙狸)',
            pokemonDexPortrait: 399,
            side: 'left',
            focusActor: 'hero_trainer',
            text: '（拍了拍背上装木楔子的破帆布袋，语气跟第一天在双叶西桥糊泥时一模一样）烂了开春再削两根新榆木桩子换上就是了呗。家里灶上还煨着春麦粥呢，主将，门要关了，咱们顺石阶回吧。',
          },
          {
            charId: 'cyrus',
            side: 'right',
            focusActor: 'hero_trainer',
            text: '（怔了一瞬，独自转身走向无声无息的浮岩深处）……去吧。我留在这片不用换木桩的虚空里，继续算我的下一张图纸。',
          },
          {
            charId: 'elder',
            side: 'left',
            narration: true,
            chapterTitle: '全剧终 · 神奥历三〇八年春 · 屋檐滴水声',
            text: '那年立春，困扰神奥三载的天冠寒霜终于消融。黑金三号井旁立起了断风与铁拳重修的茶棚，铁心留在水脉港替商船校准航向，霜刃与雷牙巡守着北境融雪的驿道，小星、苍牙、浮风、夜灯与沙锋跟着主将回到双叶河湾——西木桥第三根新换的榆木桩下，阿憨正糊着新泥，阿鸣拨着走音的琴弦，而阿土蹲在果园最高那根发芽的枝头上，再也没有藏过一颗逃跑用的干果。',
          },
        ],
        units: [
          // Cyrus's Canon Platinum Endgame Team + Rampaging Distortion Guardians! (15 initial + 2 spawns = 17-unit All-Hands Grand Finale!)
          { speciesId: 'toxicroak', level: 45, x: 45, y: 32, facing: 2, aiRole: 'vanguard', trainerTag: '裂隙毒卫·毒骷蛙' },
          { speciesId: 'houndoom', level: 45, x: 48, y: 32, facing: 2, aiRole: 'vanguard', trainerTag: '赤日冥火·黑鲁加' },
          { speciesId: 'weavile', level: 45, x: 54, y: 32, facing: 2, aiRole: 'vanguard', trainerTag: '赤日寒刃·玛狃拉' },
          { speciesId: 'skuntank', level: 45, x: 57, y: 32, facing: 2, aiRole: 'vanguard', trainerTag: '裂隙重毒·臭鼬坦克' },
          { speciesId: 'gyarados', level: 45, x: 47, y: 27, facing: 2, aiRole: 'vanguard', trainerTag: '赤日怒涛·暴鲤龙' },
          { speciesId: 'crobat', level: 45, x: 55, y: 27, facing: 2, aiRole: 'vanguard', trainerTag: '赤日疾翼·叉字蝠' },
          { speciesId: 'froslass', level: 45, x: 45, y: 25, facing: 2, aiRole: 'guard', trainerTag: '冰渊幻灵·雪妖女' },
          { speciesId: 'metagross', level: 45, x: 51, y: 25, facing: 2, aiRole: 'vanguard', trainerTag: '虚空重钢·巨金怪' },
          { speciesId: 'rampardos', level: 45, x: 57, y: 25, facing: 2, aiRole: 'vanguard', trainerTag: '碎岩古兽·战槌龙' },
          { speciesId: 'mismagius', level: 45, x: 46, y: 21, facing: 2, aiRole: 'guard', trainerTag: '反转幽巫·梦妖魔' },
          { speciesId: 'alakazam', level: 45, x: 56, y: 21, facing: 2, aiRole: 'guard', trainerTag: '反转念师·胡地' },
          { speciesId: 'electivire', level: 45, x: 48, y: 17, facing: 2, aiRole: 'guard', trainerTag: '虚空雷炮·电击魔兽' },
          { speciesId: 'magmortar', level: 45, x: 54, y: 17, facing: 2, aiRole: 'guard', trainerTag: '虚空炎炮·鸭嘴炎兽' },
          { speciesId: 'giratina', level: 47, x: 51, y: 14, facing: 2, aiRole: 'boss', isBoss: true, trainerTag: '反转世界之主·骑拉帝纳' },
          {
            actorKey: 'finale_cyrus',
            isTrainer: true,
            trainerId: 'cyrus',
            speciesId: 'weavile',
            level: 47,
            x: 51,
            y: 12,
            facing: 2,
            aiRole: 'boss',
            isBoss: true,
          },
        ],
        drops: [
          { itemId: 'kings_metal', min: 5, max: 6 },
          { itemId: 'pp_max_elixir', min: 3, max: 4 },
        ],
      },
    ],
    buildGrid: (openedChests, solved) => {
      const m = createMapCanvas(62, 52, 'distortion', 0, 'snow_peak', '天冠雪巅 · 枪之柱 · 毁坏世界');

      // Base Muster Camp (`South-West x:4..38, y:41..49, snow height=1`)
      m.rect(4, 41, 38, 49, 'snow', 1);
      m.rect(9, 39, 13, 49, 'road', 1);

      // Sector 1 (West `x:4..19, y:7..40`): 4-Tier Mt. Coronet Frost Escarpment (`height 1 -> 2 -> 3 -> 4`)!
      m.rect(4, 31, 19, 40, 'snow', 1);
      m.rect(4, 23, 19, 30, 'snow', 2);
      m.rect(10, 31, 12, 31, 'stairs', 1);
      m.rect(4, 16, 19, 22, 'rock', 3);
      m.rect(10, 23, 12, 23, 'stairs', 2);
      m.rect(4, 8, 19, 15, 'ruin', 4);
      m.rect(10, 16, 12, 16, 'stairs', 3);

      // Bridge connecting Crest `(19,42)` -> Spear Pillar South Entrance `(30,38)`
      m.rect(18, 42, 34, 44, 'road', 1);

      // Sector 2 (Center `x:22..39, y:9..40`): Spear Pillar Ancient Golden Colonade (`ruin`, height 2 -> 3)!
      m.rect(22, 22, 39, 40, 'ruin', 2);
      m.rect(29, 40, 32, 41, 'stairs', 1);
      m.rect(22, 9, 39, 21, 'ruin', 3);
      m.rect(29, 21, 32, 22, 'stairs', 2);
      for (const py of [15, 20, 26, 32]) {
        m.prop(24, py, 'statue_dragon', true);
        m.prop(37, py, 'statue_dragon', true);
      }

      // Golden Portal Pad linking Spear Pillar Plaza `(37,43)` <-> Distortion World Entry `(51,42)`!
      m.warpPair(37, 43, 51, 42, 'warp_gold', 1, 1);

      // Sector 3 (East `x:43..59, y:7..43`): Distortion World Floating Platforms (`distortion`, height 1 -> 2 -> 3)!
      m.rect(43, 30, 59, 43, 'distortion', 1);
      m.rect(43, 19, 59, 29, 'distortion', 2);
      m.rect(50, 29, 52, 30, 'stairs', 1);
      m.rect(43, 8, 59, 18, 'distortion', 3);
      m.rect(50, 18, 52, 19, 'stairs', 2);
      // Side Floating Rift Teleporters inside Distortion World!
      m.warpPair(45, 36, 45, 15, 'warp_cyan', 1, 3);

      return m.finalize(BOOK4_MAPS[3], openedChests, solved);
    },
  },
];
