#!/usr/bin/env node
"use strict";

const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const DATA = path.join(ROOT, "data");

const BOOKS = {
  1: "哈利·波特与魔法石",
  2: "哈利·波特与密室",
  3: "哈利·波特与阿兹卡班的囚徒",
  4: "哈利·波特与火焰杯",
  5: "哈利·波特与凤凰社",
  6: "哈利·波特与混血王子",
  7: "哈利·波特与死亡圣器",
};

function readJson(file) {
  return JSON.parse(fs.readFileSync(path.join(DATA, file), "utf8"));
}

function loadData() {
  const chapters = fs
    .readdirSync(DATA)
    .filter((name) => /^chapters-\d+\.json$/.test(name))
    .sort((a, b) => Number(a.match(/\d+/)[0]) - Number(b.match(/\d+/)[0]))
    .flatMap(readJson);
  return {
    chapters,
    entities: readJson("entities.json"),
    timeline: readJson("timeline.json"),
    sources: readJson("sources.json"),
  };
}

function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i += 1) {
    const value = argv[i];
    if (value.startsWith("--")) {
      const key = value.slice(2);
      const next = argv[i + 1];
      if (next && !next.startsWith("--")) {
        args[key] = next;
        i += 1;
      } else {
        args[key] = true;
      }
    } else {
      args._.push(value);
    }
  }
  return args;
}

function flatten(value) {
  if (value == null) return "";
  if (Array.isArray(value)) return value.map(flatten).join(" ");
  if (typeof value === "object") return Object.values(value).map(flatten).join(" ");
  return String(value);
}

function normalize(value) {
  return String(value)
    .normalize("NFKC")
    .toLocaleLowerCase("zh-CN")
    .replace(/[，。、“”‘’：；！？,.:;!?'"()[\]{}·•\-_/\\]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function score(text, query) {
  const haystack = normalize(text);
  const terms = normalize(query).split(" ").filter(Boolean);
  if (!terms.length || !terms.every((term) => haystack.includes(term))) return 0;
  let result = terms.length * 5;
  if (haystack.includes(normalize(query))) result += 15;
  return result;
}

function splitCsv(value) {
  if (!value || value === true) return null;
  return String(value)
    .split(/[,\s，]+/)
    .filter(Boolean)
    .map(Number);
}

function chapterText(chapter) {
  return {
    ...chapter,
    text: flatten(chapter),
  };
}

function printChapter(chapter, index) {
  console.log(`${index ? `${index}. ` : ""}[原著]${BOOKS[chapter.book]} 第 ${chapter.chapter} 章《${chapter.title_zh}》`);
  console.log(`   英文题名: ${chapter.title_en}`);
  if (chapter.time) console.log(`   时间: ${chapter.time}`);
  if (chapter.places?.length) console.log(`   地点: ${chapter.places.join("、")}`);
  if (chapter.people?.length) console.log(`   人物: ${chapter.people.join("、")}`);
  for (const event of chapter.events || []) console.log(`   事件: ${event}`);
  for (const reveal of chapter.reveals || []) console.log(`   揭示: ${reveal}`);
  if (chapter.terms?.length) console.log(`   关键词: ${chapter.terms.join("、")}`);
}

function search(data, query, options) {
  const books = splitCsv(options.book);
  const limit = Math.max(1, Math.min(50, Number(options.limit) || 8));
  const pool = data.chapters
    .filter((chapter) => !books || books.includes(chapter.book))
    .map((chapter) => ({ item: chapter, score: score(chapterText(chapter).text, query) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.item.book - b.item.book || a.item.chapter - b.item.chapter)
    .slice(0, limit);
  if (!pool.length) {
    console.log(`没有找到与“${query}”直接匹配的章节。尝试人物别名、地点、物品名或拆成更短的关键词。`);
    return;
  }
  pool.forEach((entry, i) => {
    printChapter(entry.item, i + 1);
    console.log("");
  });
}

function entity(data, query, limitArg) {
  const normalized = normalize(query);
  const ranked = data.entities
    .map((item) => {
      const names = [item.name, ...(item.aliases || [])].map(normalize);
      const direct = names.includes(normalized);
      const partial = names.some((name) => name.includes(normalized) || normalized.includes(name));
      const scored = score(flatten(item), query);
      return { item, rank: direct ? 1000 : partial ? 500 : scored };
    })
    .filter((entry) => entry.rank > 0);
  const nameMatches = ranked.filter((entry) => entry.rank >= 500);
  const matches = (nameMatches.length ? nameMatches : ranked)
    .sort((a, b) => b.rank - a.rank)
    .slice(0, Math.max(1, Math.min(20, Number(limitArg) || 5)));
  if (!matches.length) return search(data, query, { limit: 8 });
  for (const { item } of matches) {
    console.log(`[${item.canon || "原著"}] ${item.type}: ${item.name}`);
    if (item.aliases?.length) console.log(`   别名: ${item.aliases.join("、")}`);
    if (item.summary) console.log(`   概要: ${item.summary}`);
    if (item.identity) console.log(`   身份: ${item.identity}`);
    if (item.relationships) console.log(`   关系: ${item.relationships}`);
    if (item.ownership) console.log(`   所有权变化: ${item.ownership}`);
    if (item.knowledge_boundaries) console.log(`   知识边界: ${item.knowledge_boundaries}`);
    for (const fact of item.facts || []) {
      const refs = (fact.sources || []).map(formatRef).join("；");
      const kind = fact.source_kind && fact.source_kind !== "原著" ? `[${fact.source_kind}] ` : "";
      const citation = fact.citation || refs;
      console.log(`   事实: ${kind}${fact.claim}${citation ? ` [${citation}]` : ""}`);
    }
    if (item.rules?.length) {
      for (const rule of item.rules) console.log(`   规则: ${flatten(rule)}`);
    }
    if (item.writing_notes) console.log(`   创作提示: ${flatten(item.writing_notes)}`);
    console.log("");
  }
}

function formatRef(id) {
  const match = String(id).match(/^HP(\d)-(\d{2})$/);
  if (!match) return id;
  return `${BOOKS[Number(match[1])]}第${Number(match[2])}章`;
}

function chapter(data, bookArg, numberArg) {
  const book = Number(bookArg);
  const number = Number(numberArg);
  const result = data.chapters.find((item) => item.book === book && item.chapter === number);
  if (!result) {
    console.error("未找到该章节。用法: node scripts/query_canon.js chapter 5 28");
    process.exitCode = 1;
    return;
  }
  printChapter(result);
}

function timeline(data, from, to) {
  const start = from && from !== true ? String(from) : "";
  const end = to && to !== true ? String(to) : "\uffff";
  const results = data.timeline.filter((item) => item.date >= start && item.date <= end);
  if (!results.length) {
    console.log(`没有直接记录 ${start || "起点"} 至 ${end} 的时间线。可先用 search 查场景。`);
    return;
  }
  for (const item of results) {
    const refs = (item.sources || []).map(formatRef).join("；");
    console.log(`${item.date} [${item.precision}] ${item.event}${refs ? ` [${refs}]` : ""}`);
  }
}

function sources(data, query) {
  const results = query
    ? data.sources.filter((item) => score(flatten(item), query) > 0)
    : data.sources;
  for (const item of results) {
    console.log(`[${item.status}] ${item.name}`);
    if (item.scope) console.log(`   范围: ${item.scope}`);
    if (item.rule) console.log(`   使用规则: ${item.rule}`);
  }
}

function help() {
  console.log(`哈利·波特原著资料查询

用法:
  node scripts/query_canon.js search "关键词" [--book 3,5] [--limit 8]
  node scripts/query_canon.js entity "斯内普"
  node scripts/query_canon.js chapter 5 28
  node scripts/query_canon.js timeline 1995-06 [--to 1996-06]
  node scripts/query_canon.js sources ["神奇动物"]

七本小说章节数据是默认查询范围。其他来源仅用于显式标注和冲突说明。`);
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const [command, ...query] = args._;
  if (!command || command === "help") return help();
  const data = loadData();
  if (command === "search") {
    if (!query.length) throw new Error("search 需要一个关键词");
    return search(data, query.join(" "), args);
  }
  if (command === "entity") {
    if (!query.length) throw new Error("entity 需要一个名称");
    return entity(data, query.join(" "), args.limit);
  }
  if (command === "chapter") return chapter(data, query[0], query[1]);
  if (command === "timeline") return timeline(data, query[0], args.to);
  if (command === "sources") return sources(data, query.join(" "));
  throw new Error(`未知命令: ${command}`);
}

try {
  main();
} catch (error) {
  console.error(error.message);
  console.error("运行 node scripts/query_canon.js help 查看用法。");
  process.exitCode = 1;
}
