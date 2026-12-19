# 英语创世大陆 V11 · 星龙觉醒

[English](README_EN.md) · [试玩说明](docs/play.md) · [参与开发](CONTRIBUTING.md) · [路线图](ROADMAP.md)

面向小学生的浏览器英语冒险游戏。六个年级各有一座岛，每岛 12 站。探索浮台、收集水晶、回答英语题，也可以回到经典三地图体验战斗与装备系统。

## 开始游戏

下载并解压整个项目，用 Edge 或 Chrome 打开 `index.html`。无需安装依赖。新角色保存造型后选择岛屿，已有角色按 M 打开航海图。A/D 移动，空格跳跃，E 互动。手机建议横屏。

进度保存在当前浏览器。换网址、文件路径或设备可能无法读取旧存档，请保留原版。朗读依赖设备的英语语音支持。

六年级有 12 张独立猎场地图，每轮击败 2～3 只普通怪触发一次答题。按 M 进入主城商街、查看每日委托，按 N 查怪物图鉴，按 G 学习天赋、进阶职业或培养星龙。收集 3 颗浮台星星解锁星门秘境。按 B 打开背包和星铸工坊。用 `pwsh -File tests/run.ps1` 运行 Edge 回归测试，加 `-Migration` 验证旧档和刷新恢复，加 `-Mobile` 验证手机视口与摇杆触控。

## 从哪里开始修改

| 文件 | 内容 |
| --- | --- |
| `src/lessons.js` | 192 道岛屿题，其中六年级 132 道 |
| `src/islands.js` | 航海图、地点、浮台与答题奖励 |
| `src/sky-combat.js` | 六年级实时战斗、英语魔法、怪物与掉落 |
| `src/sky-hunt.js` | 多层猎场、随机精英、拾取和连答奖励 |
| `src/relics.js` | 装备套装、职业武器、属性计算、分解与制作 |
| `src/expedition.js` | 独立猎场、主城商街、图鉴、委托与星门秘境 |
| `src/growth.js` | 天赋技能树、职业进阶、宠物培养与猎场技能特效 |
| `src/game.js` | 角色、战斗、装备、绘制与存档 |
| `src/game.css`、`index.html` | 样式与页面结构 |
| `src/start.js` | 启动与恢复进度 |
| `balance.txt` | 网站部署时读取的战斗参数，本地文件模式使用存档或默认值 |

## 发布试玩页

推送到 GitHub 后，在 Settings → Pages 选择 **GitHub Actions**，再到 Actions → Pages → Run workflow 手动部署。工作流先运行 Edge 测试，再发布游戏所需的静态文件。后续更新也需手动部署。

## 授权

项目代码与文档采用 [MIT](LICENSE)。21 张 PNG 来自 [Kenney New Platformer Pack 1.1](https://kenney.nl/assets/new-platformer-pack)，使用 [CC0](assets/Kenney-License.txt)。
