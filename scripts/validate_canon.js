#!/usr/bin/env node
"use strict";

const fs = require("node:fs");
const path = require("node:path");

const DATA = path.resolve(__dirname, "..", "data");
const errors = [];

function readJson(name) {
  const file = path.join(DATA, name);
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (error) {
    errors.push(`${name}: ${error.message}`);
    return [];
  }
}

const chapterFiles = fs
  .readdirSync(DATA)
  .filter((name) => /^chapters-\d+\.json$/.test(name))
  .sort();
const chapters = chapterFiles.flatMap(readJson);
const entities = readJson("entities.json");
const timeline = readJson("timeline.json");
const sources = readJson("sources.json");
const ids = new Set();

if (chapterFiles.length !== 7) errors.push(`应有 7 个章节文件，实际 ${chapterFiles.length} 个`);

for (const chapter of chapters) {
  const expected = `HP${chapter.book}-${String(chapter.chapter).padStart(2, "0")}`;
  if (chapter.id !== expected) errors.push(`${chapter.id || "(缺 id)"}: id 应为 ${expected}`);
  if (ids.has(chapter.id)) errors.push(`${chapter.id}: 重复 id`);
  ids.add(chapter.id);
  for (const field of ["title_zh", "title_en", "events", "places", "people", "terms"]) {
    if (chapter[field] == null || chapter[field] === "") errors.push(`${chapter.id}: 缺少 ${field}`);
  }
}

const expectedCounts = { 1: 17, 2: 18, 3: 22, 4: 37, 5: 38, 6: 30, 7: 37 };
for (const [book, count] of Object.entries(expectedCounts)) {
  const actual = chapters.filter((item) => item.book === Number(book)).length;
  if (actual !== count) errors.push(`第 ${book} 本应有 ${count} 章，实际 ${actual} 章`);
}

for (const item of entities) {
  if (!item.name || !item.type) errors.push(`实体缺少 name/type: ${JSON.stringify(item).slice(0, 100)}`);
  for (const fact of item.facts || []) {
    const kind = fact.source_kind || "原著";
    if (kind !== "原著" && !fact.citation) {
      errors.push(`${item.name}: 非原著事实缺少 citation`);
    }
    for (const source of fact.sources || []) {
      if (kind === "原著" && !ids.has(source)) errors.push(`${item.name}: 引用了不存在来源 ${source}`);
    }
  }
}

for (const item of timeline) {
  if (!/^\d{4}(-\d{2}(-\d{2})?)?$/.test(item.date || "")) {
    errors.push(`时间线日期格式错误: ${item.date}`);
  }
  for (const source of item.sources || []) {
    if (!ids.has(source)) errors.push(`时间线 ${item.date}: 引用了不存在来源 ${source}`);
  }
}

if (!Array.isArray(sources) || sources.length < 4) errors.push("sources.json 至少应有 4 个来源层级");

if (errors.length) {
  console.error(`验证失败，共 ${errors.length} 个问题：`);
  errors.forEach((error) => console.error(`- ${error}`));
  process.exitCode = 1;
} else {
  console.log(`验证通过：${chapters.length} 章、${entities.length} 个实体、${timeline.length} 个时间线节点、${sources.length} 个来源层级。`);
}
