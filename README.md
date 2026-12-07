# Harry Potter Canon Skill

一个面向《哈利·波特》同人创作与原著考据的 Codex Skill。它提供七本小说的逐章剧情索引、人物与世界观资料、时间线查询、设定连续性审查，以及原创人物补位流程。

仓库地址：<https://github.com/Yonne819/harry-potter-canon-skill>

> 本项目是粉丝制作的非官方参考工具，与 J.K. Rowling、Warner Bros. Discovery、Bloomsbury、Scholastic 或任何《哈利·波特》权利方无隶属关系。

## 功能

- 覆盖《魔法石》至《死亡圣器》共 199 章，可按人物、地点、物品、事件和关键词检索。
- 提供人物、地点、组织、物品与魔法概念的结构化资料。
- 提供关键时间线查询，并标明日期精确度。
- 区分 `[原著]`、`[补充]`、`[电影]`、`[衍生]`、`[推断]` 和 `[同人]`。
- 检查同人作品中的时间、人物认知、能力、死亡状态和魔法规则冲突。
- 在原著空白处辅助设计原创人物，包括剧情功能、关系网、知识边界、能力成本与蝴蝶效应分析。
- 使用事实摘要和章节定位，不收录小说长篇原文。

## 数据范围

| 项目 | 当前规模 |
| --- | ---: |
| 小说章节 | 199 |
| 资料实体 | 81 |
| 时间线节点 | 36 |
| 来源层级 | 6 |

核心正典为七本《哈利·波特》小说。其他资料仅在明确标注来源时使用，且不会覆盖小说正文。

## 安装

### 前置要求

- Codex
- Node.js 18 或更高版本
- Git

### 克隆到 Codex 技能目录

PowerShell：

```powershell
git clone https://github.com/Yonne819/harry-potter-canon-skill.git "$env:USERPROFILE\.codex\skills\harry-potter-canon"
```

macOS / Linux：

```bash
git clone https://github.com/Yonne819/harry-potter-canon-skill.git ~/.codex/skills/harry-potter-canon
```

克隆后，目标文件夹的名称必须是 `harry-potter-canon`。如果仓库为私有状态，需要先完成 GitHub 身份验证。

## 使用

在 Codex 中显式调用：

```text
$harry-potter-canon 查《凤凰社》第33章发生了什么
```

```text
$harry-potter-canon 1996年3月时斯内普知道哪些秘密？
```

```text
$harry-potter-canon 在《混血王子》第22章后加入一名原创斯莱特林学生，要求不改变原著主线
```

```text
$harry-potter-canon 检查这段同人是否存在时间线、人物认知或魔法设定冲突
```

技能也允许自动触发。提出明确的 HP 原著考据、时间线、设定审查或原创人物补位需求时，Codex 可以直接加载它。

## 本地检索

在技能目录中运行：

```powershell
node scripts/query_canon.js search "斯内普 记忆" --book 5 --limit 8
node scripts/query_canon.js entity "斯内普"
node scripts/query_canon.js chapter 5 28
node scripts/query_canon.js timeline 1995-06 --to 1996-06
node scripts/query_canon.js sources "神奇动物"
```

## 验证

```powershell
node scripts/validate_canon.js
node --check scripts/query_canon.js
node --check scripts/validate_canon.js
```

仓库的 GitHub Actions 工作流会在每次推送时运行这些检查。

## 仓库结构

```text
.
├── SKILL.md
├── agents/
│   └── openai.yaml
├── data/
│   ├── chapters-1.json ... chapters-7.json
│   ├── entities.json
│   ├── sources.json
│   └── timeline.json
├── references/
│   ├── data-schema.md
│   ├── oc-insertion.md
│   └── source-policy.md
└── scripts/
    ├── query_canon.js
    └── validate_canon.js
```

## 来源原则

1. 七本小说正文是默认且优先级最高的正典来源。
2. 作者补充、电影、衍生作品、游戏与用户同人设定使用独立标签。
3. 小说与其他来源冲突时，以小说为准。
4. 非原著事实必须附带来源名称、作品或其他可核验定位。
5. 角色只能使用其在对应时间点已知的信息。
6. 日期不精确时标记为范围或推算，不伪造具体日期。

## 参与贡献

提交修正前请阅读 [CONTRIBUTING.md](CONTRIBUTING.md)。新增事实应能回指具体书名与章节，并通过自动校验。

## 版权与免责声明

本项目不隶属于任何《哈利·波特》权利方，也不分发小说原文。角色、名称、世界观及相关商标归各自权利方所有。项目自有的脚本、说明和结构化摘要适用 [LICENSE.md](LICENSE.md) 中的许可范围。使用本项目不构成对第三方知识产权的授权。
