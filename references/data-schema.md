# 资料库字段

## 章节记录

`data/chapters-<book>.json` 是章节对象数组。每个对象包含：

- `id`：`HP<book>-<两位章节号>`。
- `book`、`chapter`：书的序号与章节号。
- `title_zh`、`title_en`：常用中文标题与英文原题。中文标题用于识别，不替代具体中文译本版权页。
- `time`：故事内时间；精确度不明时写范围或“推算”。
- `places`：本章主要地点。
- `people`：本章出现或直接相关的人物。
- `events`：按发生顺序列出的事件摘要，不是原文。
- `reveals`：本章揭示、确认或推翻的信息。
- `terms`：咒语、物品、制度、生物、概念等检索词。

## 实体记录

`data/entities.json` 保存人物、地点、物品和概念。公共字段：

- `name`、`aliases`、`type`、`books`、`summary`。
- `facts`：对象数组，每项有 `claim` 和 `sources`。非小说事实还须加 `source_kind`（`补充`、`电影`、`衍生` 或 `同人`）与可读的 `citation`。
- `writing_notes`：可选的创作注意点，不当作原著事实。

人物还可用 `identity`、`relationships`、`knowledge_boundaries`。地点可用 `ownership`。物品可用 `rules`。

## 时间线记录

`data/timeline.json` 每项包含：

- `date`：`YYYY-MM-DD`、`YYYY-MM` 或 `YYYY`。
- `event`。
- `sources`：章节 id。
- `precision`：`day`、`month`、`year`、`range`。

## 修改规则

1. 新增事实必须能回指章节 id。
2. 补充资料不能写入章节目录，应加入 `sources.json`，或在实体事实中用 `source_kind` 和 `citation` 显式标记。只有 `source_kind` 为 `原著` 或省略时，`sources` 才能使用章节 id。
3. 中文译名有多个版本时放入 `aliases`，不要复制多份正文。
4. 修改后运行 `node scripts/validate_canon.js`；有解析错误时不得交付。
