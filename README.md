# 英语创世大陆 · 英语学习冒险 RPG

**[直接试玩（免登录）](https://zhaokui1985.github.io/EnglishAdventure/)** · [V40 家庭版（含训练营和学习商城）](https://zhaokui1985.github.io/EnglishAdventure/mobile/)

V40 家庭版：进入冒险 → 更多 → 学习积分商店，按分类查看全部 220 件商品。同一学生从训练营或冒险购买，共用余额、定价、消费限额和限购次数。每周一重置周限购。经典物品在「学习收藏」管理，新品在「星光衣橱」或「布置庭院」管理。星光衣橱 → 造型与动作，预览不同发型、眼型和职业动作。

训练首页新增智能组题和到期复习。家长 → 账户与备份，可查看每位学生最近五份本机快照。每日首次登录、恢复前和从 V40 安装更新前会尝试保存快照。清除网站数据会删除快照；升级至 V40 前及跨设备迁移前，请手动导出学生备份。

构建家庭版：在相邻目录放置 EnglishAcademy，依次运行 `python v35/build.py`、`python build-v37.py`、`python v39/build.py`、`python v391/build.py`。使用 Edge 和 Playwright 运行 `python v391/test.py` 和 `python v391/test40.py`。

V39.6：普通猎场轮流抽取原题与同年级训练选择题。家庭版可在「训练营同步题 → 选择题专练」练习五年级 74 题、六年级 326 题。冒险内打开「学习积分商店」可直接购买资源与补给，沿用家长定价和每日积分限额。

V39.5：家庭版登录家长账号，选择学生，进入「时间与权限 → 冒险答题提示」。五、六年级分别设置提示时机，红线、中文提示、查词可独立开关。免登录试玩版采用默认值：五年级答错一次后提示，六年级始终提示。iPad 用户请保留原主屏幕图标，登录家长账户后进入「本地资源 → 检查更新」，避免删除本机存档。

试玩版已同步 V39.2 职业天罚：弓箭手「流星箭雨」分三波落箭，魔法师「滚焰爆星」滚动、爆炸并留下火焰。进入冰雪岛或天空岛，答题蓄满能量，靠近怪物按 **U** 或轻点职业大招。试玩版与家庭版分别保存进度。

五、六年级共 15 种巡逻怪、24 种站点稀有怪，另有 7 类天空守卫。每次进站有 18% 概率在第 25 个巡逻位置遇到稀有怪。打开菜单「图鉴 N」，点击怪物可前往对应猎场。14 种造型由 `src/pixels.js` 用矢量路径绘制为 300×300 透明图，稀有怪使用主题配色。

面向小学生的浏览器英语冒险游戏：六个年级各有一座岛，每岛 12 站。回答英语题、收集装备、培养职业与宠物，再用学习积分兑换奖励。V35 起五、六年级 24 站升级为多层探索地图：31+ 平台、10 条攀爬路线、升降平台、地下暗道、机关天气、双向传送门，每站 10 项探索目标与英语委托任务，进度随角色保存。

家庭版（V30 起）在同一入口整合训练营与冒险：学生、家长、开发者三级账户；家长任务与学习换冒险时间；学习报告、家庭积分与奖励审批；开发者题库与参数管理；学习等级与专属装备。训练营客户端与题库位于 [EnglishAcademy](https://github.com/zhaokui1985/EnglishAcademy) 仓库。

[English](README_EN.md) · [试玩说明](docs/play.md) · [参与开发](CONTRIBUTING.md) · [路线图](ROADMAP.md)

## 开始游戏

下载并解压整个项目，用 Edge 或 Chrome 打开 `index.html` 进入开放版；家庭版由 `v30/build.py` 或 `v35/build.py` 生成独立 HTML。无需安装依赖。A/D 移动、空格跳跃、E 互动，触屏用摇杆。进度保存在当前浏览器，换路径或设备前请先导出存档。

## 构建家庭版

```powershell
py -X utf8 v35/build.py      # 生成 Adventure-V36.html 与家庭 / 手机 / 源码包
py -X utf8 v30/build.py      # 生成 V30 版（不含 V35 探索地图）
```

构建输入为训练营客户端与商品目录，自动按以下顺序查找：`../英语训练营`、仓库内 `EnglishAcademy`、相邻目录 `../EnglishAcademy`；题库目录为 `academy/catalog.json`，同样支持相邻仓库。请先克隆 [EnglishAcademy](https://github.com/zhaokui1985/EnglishAcademy) 到相邻目录。

自动化测试需要 Python Playwright 与 Windows Edge：

```powershell
py -X utf8 v35/test.py            # 账户、商城、奖励、迁移、24 图探索路线
py -X utf8 v30/test_mobile.py     # 手机包离线启动
```

## 目录

| 路径 | 内容 |
| --- | --- |
| `src/` | 游戏源码：地图、战斗、装备、职业、题库与存档 |
| `v30/` | 家庭版构建系统、账户中心与测试 |
| `v35/` | 五、六年级探索地图与委托任务（`world.js`） |
| `phone/` | 家庭版音效与图标 |
| `assets/` | 图片素材与 Kenney 许可 |
| `tests/` | 开放版 Edge 回归测试 |
| `docs/`、`CHANGELOG.md`、`ROADMAP.md` | 说明、变更与路线图 |

## 发布

推送到 GitHub 后，在 Settings → Pages 选择 GitHub Actions，再到 Actions → Pages → Run workflow 手动部署开放版页面。工作流先运行 Edge 测试再发布。家庭版独立 HTML 与压缩包请在 Releases 手动上传，或本地构建后分发。

## 许可

游戏代码按仓库内 LICENSE 开源；部分美术素材来自 Kenney，见 `assets/Kenney-License.txt`；词库摘录自 [ECDICT](https://github.com/skywind3000/ECDICT)。学习题库版权归原作者所有，请仅用于家庭学习。
