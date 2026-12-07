# 贡献指南

## 可以提交的内容

- 修正与七本小说正文不符的剧情摘要、日期、人物知识边界或设定说明。
- 新增具有明确章节出处的检索词、别名和时间线节点。
- 改进检索脚本、校验逻辑和原创人物补位流程。
- 增加对其他来源层级的清晰标注。

## 提交要求

1. 原著事实必须引用章节 ID，例如 `HP5-28`，并在提交说明中给出书名与章节。
2. 不要提交小说正文长段落、盗版文本或扫描页。
3. 非原著资料必须设置 `source_kind`，并提供可读的 `citation`。
4. 不把电影、游戏、舞台剧、作者补充或同人设定默认当作七本小说的内容。
5. 涉及角色知识时，明确该信息最早在何时可用。
6. 修改后运行：

   ```powershell
   node scripts/validate_canon.js
   node --check scripts/query_canon.js
   node --check scripts/validate_canon.js
   ```

## 数据修改

- 章节文件：`data/chapters-1.json` 至 `data/chapters-7.json`
- 实体资料：`data/entities.json`
- 时间线：`data/timeline.json`
- 来源层级：`data/sources.json`
- 字段说明：`references/data-schema.md`

## 提交信息

建议使用简短的祈使句：

```text
Fix Chamber of Secrets chapter attribution
Add knowledge-boundary note for Snape
Improve Chinese entity aliases
```

## 原创人物设计

原创人物建议应区分原著锚点和新增设定。完整设计流程见 `references/oc-insertion.md`。新增人物、关系和改写时间线不得标为原著事实。
