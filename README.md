# 宝可梦战棋：神奥战记（GBA / NDS 像素史诗战棋）

👉 **在线畅玩地址（点击即玩）：[https://zhouyangye1076.github.io/zyy-game/](https://zhouyangye1076.github.io/zyy-game/)**  
📜 **历次版本更新记录：[CHANGELOG.md](./CHANGELOG.md)**（当前版本：`v1.2.0`）

融合《鬼武者战略版》《火焰纹章（GBA 三部曲）》《皇家骑士团》的战术战棋骨架与《宝可梦 白金／心金魂银》神奥世界观的纯前端网页战棋（SRPG）游戏。无需后端服务器，存档自动保存在浏览器本地（`localStorage`），直接点击上方网页链接即可游玩。

## 核心特色

- **四卷本 · 22 张立体山河战区 · 28 幕多形态战役**：涵盖阻击死守、突围撤退、人质救援、破城夺旗、潜入斩首与天冠山／反转世界 **15 骑全军会师终战**。
- **地形分割与多线分兵战术**：全 28 幕实装护村双桥、高崖谷底、矿井岩柱、古堡失散、多支队双线并行等分兵态势；敌军 AI 具备 **密集方阵（步坦齐推）**、**分兵包抄（两翼合围）** 与 **伏击齐涌** 三大战术阵法。
- **战棋化宝可梦战斗系统**：速度行动顺时间轴（WT）、高低差与地形掩体、范围招式（含友军伤害与飞行／蓄水／引火特性联动）、圆柑地雷、秘传地形交互（居合斩／怪力／冲浪／飞行）、升级手动选招与招式回忆爷爷。
- **100% 纯键盘／鼠标双模操控**：所有地图、战斗、攻击锁敌、左栏菜单与营地整备均可全程纯键盘流畅操作。

## 键盘操作速查

| 按键 | 功能 |
| :--- | :--- |
| `方向键` / `W A S D` | 地图连续行走 / 战场光标移动 / 攻击目标在有效敌友间快速切换 |
| `Z` / `Enter` | 确认 / 调查对话 / 翻页 / 施放招式 |
| `X` / `Esc` | 取消 / 撤回移动 / 返回上一级菜单 |
| `C` / `空格` | 切入或退出左侧边栏键盘操控模式 |
| `Tab` | 切换左侧单位「能力数值 `1/2` ↔ 招式·装备 `2/2`」 |
| `Q` / `E` | 快速切换查看敌军 / 己方未行动单位（探索时切换同行伙伴） |
| `F2` | 打开开发者快速选关与战术调试台 |

## 本地运行

```bash
npm install
npm run dev
```

打开浏览器访问 `http://localhost:5173/` 即可游玩。

## 一键发布到 GitHub Pages（网页直接点开即玩）

项目已内置相对路径资源配置（`vite.config.ts`）与 **GitHub Actions 自动构建发布流水线**（`.github/workflows/deploy-pages.yml`）：

1. 在 GitHub 新建一个公开仓库（例如 `pokemon-sinnoh-tactics`）。
2. 在项目根目录将代码推送至 GitHub：
   ```bash
   git remote add origin https://github.com/<你的GitHub用户名>/<仓库名>.git
   git add .
   git commit -m "Initial release: Pokemon Sinnoh Tactics SRPG"
   git push -u origin main
   ```
3. 进入 GitHub 仓库页面：**`Settings` → `Pages` → `Build and deployment` → `Source`**，在下拉框中选择 **`GitHub Actions`**。
4. 等待 `Actions` 标签页中的 **Deploy Game to GitHub Pages** 自动构建完成（约 30–60 秒），所有人即可直接点击 `https://<你的GitHub用户名>.github.io/<仓库名>/` 在浏览器中畅玩！
