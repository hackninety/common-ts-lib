// 从 sources/（原始文件）、editions/（校录本）与 translations/（译文分片）整理出 data/：
//   catalog.json            书目与篇目（含每篇的因子标签、是否已有译文）
//   books/<id>.json         entryId → 英文正文
//   books/<id>.zh.json      entryId → 中文译文（该书有译文时才有）
//   factors.json            因子键 → [{ bookId, entryId }]，按书、篇序
//   topics.json             编者标注的主题键 → 中文名和含取用条件、定位原文段落的引文目录
//   fold.json               简繁折叠表（只用于检索）
//
// 生成结果只取决于 sources/、editions/、translations/ 与本目录的脚本，与本机时间无关，可重复；取回日期取自 sources/SOURCES.json。
// 原始文件只当文本解析。各书的解析规则见：
//   mos.mjs（分篇）、mos-blocks.mjs（网页块流）、mos-titles.mjs（章节与中文篇名）、collate.mjs（与 1918 年版比对）
//   gutenberg.mjs（Tetrabiblos 与 Sepharial 两部 Project Gutenberg 文本）
//   editions.mjs（校录本的读取与逐段核对）、robson.mjs、leo.mjs（据 editions/ 的校录本分篇）
// 用法：node scripts/gen-data.mjs
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as OpenCC from 'opencc-js';
import { KINDS, PLANETS, PLANET_ZH, SIGNS, SIGN_ZH, factorKey, houseZh, isFactorKey } from './astro.mjs';
import { BOOKS, CORPUS } from './books.mjs';
import { parseSepharial, parseTetrabiblos } from './gutenberg.mjs';
import { parseLeo } from './leo.mjs';
import { THRESHOLD, parseMos } from './mos.mjs';
import { parseRobson } from './robson.mjs';
import { loadTranslations } from './translations.mjs';
import { buildTopics } from './topics.mjs';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const sourcesDir = path.join(root, 'sources');
const translationsDir = path.join(root, 'translations');
const out = path.join(root, 'data');

const chars = (text) => Array.from(text).length;
// 先全部整理、核对完，最后一并写盘：中途报错时不动现有的 data/
const outputs = [];
const writeJson = (file, value) => outputs.push([file, `${JSON.stringify(value)}\n`]);

// 来源文件：逐个核对字节数与 sha256，和 SOURCES.json 记的不一致就不生成
const SOURCES = JSON.parse(readFileSync(path.join(sourcesDir, 'SOURCES.json'), 'utf8')).files;
const usedSources = new Set();
function readSource(file) {
  const record = SOURCES.find((s) => s.file === file);
  if (!record) throw new Error(`sources/SOURCES.json 没有登记 ${file}`);
  const bytes = readFileSync(path.join(sourcesDir, file));
  const sha256 = createHash('sha256').update(bytes).digest('hex');
  if (bytes.length !== record.bytes || sha256 !== record.sha256) throw new Error(`sources/${file} 与 SOURCES.json 登记的字节数或 sha256 不符`);
  usedSources.add(file);
  return bytes;
}

// ───────────────────────── 《The Message of the Stars》 ─────────────────────────

const NINE = PLANETS.slice(0, 9);
// 确实缺的落座条目：逐条写明原因；多一条或少一条都报错，不凑数
const MOS_MISSING = {};
// 原书本来就没有的相位条目（书中太阳与水星、太阳与金星只列合相与平行，水星与金星只列合相、平行与六合）
const MOS_NO_ASPECT = new Set([
  'aspect/sun/mercury/harmonious', 'aspect/sun/mercury/hard',
  'aspect/sun/venus/harmonious', 'aspect/sun/venus/hard',
  'aspect/mercury/venus/hard',
]);
// 各行星章「相位」小节收录的篇数（一篇可以同时管合相与刑冲等几类）
const MOS_ASPECT_ENTRIES = { sun: 15, venus: 16, mercury: 17, moon: 21, saturn: 22, jupiter: 20, mars: 18, uranus: 22, neptune: 21 };

function buildMos() {
  const result = parseMos(readSource, readSource('mos-1918-archive-djvu.txt').toString('utf8'));
  const { entries, stats } = result;
  const has = new Set(entries.flatMap((e) => e.factors));

  // 硬检查一：九颗行星 × 十二宫 × 十二星座
  const missing = [];
  for (const p of NINE) {
    for (let n = 1; n <= 12; n++) if (!has.has(factorKey.planetInHouse(p, n))) missing.push(factorKey.planetInHouse(p, n));
    for (const s of SIGNS) if (!has.has(factorKey.planetInSign(p, s))) missing.push(factorKey.planetInSign(p, s));
  }
  const unexpected = missing.filter((k) => !MOS_MISSING[k]);
  const stale = Object.keys(MOS_MISSING).filter((k) => !missing.includes(k));
  if (unexpected.length) throw new Error(`mos：行星落宫、落座缺 ${unexpected.join('、')}，不在已知缺项里`);
  if (stale.length) throw new Error(`mos：${stale.join('、')} 已经有了，请从 MOS_MISSING 里删掉`);
  // 硬检查二：三十六对行星 × 三类相位，除原书没有的五条外都得有
  for (let i = 0; i < NINE.length; i++) {
    for (let j = i + 1; j < NINE.length; j++) {
      for (const kind of KINDS) {
        const key = factorKey.aspect(NINE[i], NINE[j], kind);
        if (has.has(key) === MOS_NO_ASPECT.has(key)) throw new Error(`mos：相位 ${key} ${has.has(key) ? '原以为书中没有，却解析出来了' : '缺失'}`);
      }
    }
  }
  // 硬检查三：各行星章宫、座、相位的篇数（宫、座的键齐全且篇数相符，即每条恰好一篇）
  const coverage = [];
  for (const p of NINE) {
    const zh = PLANET_ZH[p];
    const count = (suffix) => entries.filter((e) => e.group === `${zh} · ${suffix}`).length;
    const row = { planet: p, houses: count('十二宫'), signs: count('十二星座'), aspects: count('相位') };
    const expectSigns = 12 - Object.keys(MOS_MISSING).filter((k) => k.startsWith(`planet-in-sign/${p}/`)).length;
    if (row.houses !== 12 || row.signs !== expectSigns || row.aspects !== MOS_ASPECT_ENTRIES[p]) {
      throw new Error(`mos：${zh}章得 宫 ${row.houses}、座 ${row.signs}、相位 ${row.aspects} 篇，应为 12、${expectSigns}、${MOS_ASPECT_ENTRIES[p]}`);
    }
    coverage.push(row);
  }
  if (stats.kept / stats.paragraphs < 0.95) throw new Error(`mos：比对只收了 ${stats.kept}/${stats.paragraphs} 段，低得反常，先查比对规则`);

  const tally = new Map();
  for (const d of result.dropped) tally.set(d.title, (tally.get(d.title) ?? 0) + 1);
  const mean = Math.round((stats.coverageSum / stats.paragraphs) * 10000) / 10000;
  const notes = [
    `正文取 Rosicrucian Fellowship 网站的电子文本（后出的修订本），逐段与 1918 年增订第三版扫描本的 OCR 比对：两边都转小写、去标点、并空白、接回行尾断词，按词序对齐，一段的词在 1918 年版同一处依次出现的比例不低于 ${THRESHOLD} 才收录。`,
    `比对 ${stats.paragraphs} 段，收录 ${stats.kept} 段，未收 ${stats.dropped} 段；各段覆盖率平均 ${mean}。收录的文字是网站本的字句，与 1918 年版有个别字词出入。`,
    `未收段落所在的篇（括号内为段数）：${[...tally].map(([title, n]) => `${title}（${n}）`).join('、')}。`,
    `整篇未收（篇内没有一段过关）：${result.droppedEntries.map((e) => `${e.title}（${e.titleOriginal}）`).join('、')}。`,
    ...(result.from1918.length ? [`网站本整篇与 1918 年版文字不同、改录 1918 年版原文的篇（据扫描本 OCR 校录，来源地址指向扫描本页）：${result.from1918.map((e) => `${e.title}（${e.titleOriginal}，第 ${e.page} 页）`).join('、')}。`] : []),
    ...(Object.keys(MOS_MISSING).length ? [`因此缺的因子条目：${Object.keys(MOS_MISSING).join('、')}。`] : []),
    `行星章里只有「参见某页」一句的条目不成篇，共 ${result.crossRefs.length} 条；其中金星章的「火星刑或冲金星」见火星章，火星章与海王星的两条相位见海王星章。`,
    `网站在书后附的《${result.tailStats.title}》一文（${result.tailStats.paragraphs} 段）1918 年版没有，不收；书末出版方启事（IMPORTANT NOTICE）不收。`,
    `网页里的 ${result.images} 幅图（星盘图、图表）不收；表格一行一段，单元格以「 | 」分隔；斜体等版式不保留，段内换行保留。`,
    '行星章的宫位、星座、相位各条逐条成篇并打因子标签；其余各章按小节成篇，后半医疗占星按章节成篇、不打因子标签。相位因子的两星按 太阳、月亮、水星、金星、火星、木星、土星、天王星、海王星 的固定次序，kind 取 conjunction（合相、平行）、harmonious（六合、三合）、hard（刑、冲）。',
    '第十九章有一节网站标题作 MENTAL EFFECT OF THE RISING SUN，1918 年版作 RISING SIGN；titleOriginal 照网站，中文篇名作「上升星座对心智的影响」。',
  ];
  const collation = {
    against: 'mos-1918-archive-djvu.txt', threshold: THRESHOLD,
    paragraphs: stats.paragraphs, kept: stats.kept, dropped: stats.dropped, meanCoverage: mean,
  };
  return { entries, notes, collation, report: { result, coverage, tally } };
}

// ───────────────────────── 据校录本分篇的书 ─────────────────────────

/** 书目配置 notes 里的 @@NAME@@ 换成生成时算出的话 */
const fillNotes = (id, values) => BOOKS.find((b) => b.id === id).notes.map((note) => {
  const slot = /^@@([A-Z]+)@@$/.exec(note)?.[1];
  if (!slot) return note;
  if (!values[slot]) throw new Error(`${id}：notes 里的 ${note} 没有对应的内容`);
  return values[slot];
});
function buildEdition(id, parse, extraNotes = () => ({})) {
  const { entries, check } = parse(readFileSync(path.join(root, 'editions', `${id}.txt`), 'utf8'), (file) => readSource(file).toString('utf8'));
  const CHECK = `校录本 ${check.paragraphs} 段、${check.words} 词，逐段与 OCR 原文比对，按词序对齐，平均覆盖率 ${check.meanCoverage}；其中 ${check.fromImage} 段 OCR 认坏较多，据扫描页面图定字，覆盖率低于门槛。`;
  return { entries, notes: fillNotes(id, { CHECK, ...extraNotes(entries) }), check: { id, ...check } };
}
const buildRobson = () => buildEdition('robson', parseRobson, (entries) => {
  const untagged = entries.filter((e) => e.group.startsWith('第五章 ·') && !e.factors.length);
  return { UNTAGGED: `星团、星云与现行星表里没有正式星名的恒星照样成篇，但不打因子标签，共 ${untagged.length} 篇：${untagged.map((e) => e.title).join('、')}。` };
});

// ───────────────────────── 汇总 ─────────────────────────

const PARSERS = {
  mos: buildMos,
  tetrabiblos: () => ({ entries: parseTetrabiblos(readSource('tetrabiblos-ashmand-pg70850.txt').toString('utf8')) }),
  sepharial: () => ({ entries: parseSepharial(readSource('sepharial-astrology-pg46963.txt').toString('utf8')) }),
  robson: buildRobson,
  leo: () => buildEdition('leo', parseLeo),
};

const corpusChars = new Set();
const factorIndex = new Map();
const topicSources = new Map();
const books = [];
let mosReport;
const checks = [];
for (const cfg of BOOKS) {
  const parsed = PARSERS[cfg.id]();
  if (parsed.report) mosReport = parsed.report;
  if (parsed.check) checks.push(parsed.check);
  const { entries } = parsed;
  if (!entries.length) throw new Error(`${cfg.id}：没有整理出任何篇`);
  const width = Math.max(2, String(entries.length).length);
  const content = {};
  const index = entries.map((e, n) => {
    const id = String(n + 1).padStart(width, '0');
    if (!e.title || !e.titleOriginal || !e.content) throw new Error(`${cfg.id}/${id}：缺篇名或正文`);
    if (/<\/?[a-z][^>]*>|&(?:nbsp|amp|quot|lt|gt|#\d+);/i.test(e.content)) throw new Error(`${cfg.id}/${id}（${e.titleOriginal}）：正文里有 HTML 残留`);
    for (const key of e.factors) if (!isFactorKey(key)) throw new Error(`${cfg.id}/${id}：因子键写法不对：${key}`);
    if (new Set(e.factors).size !== e.factors.length) throw new Error(`${cfg.id}/${id}：因子键重复`);
    content[id] = e.content;
    for (const key of e.factors) {
      if (!factorIndex.has(key)) factorIndex.set(key, []);
      factorIndex.get(key).push({ bookId: cfg.id, entryId: id });
    }
    for (const ch of `${e.title}${e.group}${e.content}`) corpusChars.add(ch);
    const topics = [];
    topicSources.set(`${cfg.id}/${id}`, { content: e.content, topics });
    return { id, title: e.title, titleOriginal: e.titleOriginal, group: e.group, chars: chars(e.content), sourceUrl: e.sourceUrl, factors: e.factors, topics, translated: false };
  });
  writeJson(path.join(out, 'books', `${cfg.id}.json`), content);

  // 译文层：没有译文也能生成；有就逐条核对篇号与源文指纹
  const translations = loadTranslations(translationsDir, cfg.id, content);
  let translation;
  if (translations) {
    const zh = {};
    for (const e of index) {
      const text = translations.texts[e.id];
      if (text === undefined) continue;
      zh[e.id] = text;
      e.translated = true;
      e.translationBy = translations.credits[e.id];
      for (const ch of text) corpusChars.add(ch);
    }
    writeJson(path.join(out, 'books', `${cfg.id}.zh.json`), zh);
    translation = { language: translations.language, by: translations.by, entries: Object.keys(zh).length };
  }
  books.push({
    id: cfg.id, title: cfg.title, workTitle: cfg.workTitle, author: cfg.author, dynasty: cfg.dynasty,
    language: cfg.language, edition: cfg.edition, summary: cfg.summary, sourceUrl: cfg.sourceUrl,
    notes: parsed.notes ?? cfg.notes ?? [],
    ...(parsed.collation ? { collation: parsed.collation } : {}),
    ...(translation ? { translation, translationFile: `books/${cfg.id}.zh.json` } : {}),
    file: `books/${cfg.id}.json`, entryCount: index.length, chars: index.reduce((sum, e) => sum + e.chars, 0), entries: index,
  });
}
const unused = SOURCES.filter((s) => !usedSources.has(s.file)).map((s) => s.file);
if (unused.length) throw new Error(`SOURCES.json 登记了却没有用到的文件：${unused.join('、')}`);

// 因子索引：键按 类别、行星、星座、宫位 的固定次序排，条目按书、篇序
const TYPE_ORDER = ['planet', 'sign', 'house', 'rising', 'planet-in-sign', 'planet-in-house', 'aspect', 'star'];
const rank = (part) => {
  for (const list of [PLANETS, SIGNS, KINDS]) if (list.includes(part)) return list.indexOf(part);
  return Number(part);
};
const sortKey = (key) => {
  const [type, ...rest] = key.split('/');
  return [TYPE_ORDER.indexOf(type), ...rest.map(rank)];
};
const compareKeys = (a, b) => {
  const x = sortKey(a);
  const y = sortKey(b);
  if (a.startsWith('star/') && b.startsWith('star/')) return a < b ? -1 : 1; // 恒星按 slug 字母序
  for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] ?? -1) !== (y[i] ?? -1)) return (x[i] ?? -1) - (y[i] ?? -1);
  return 0;
};
const factors = Object.fromEntries([...factorIndex.keys()].sort(compareKeys).map((key) => [key, factorIndex.get(key)]));
writeJson(path.join(out, 'factors.json'), factors);
const topics = buildTopics(topicSources);
writeJson(path.join(out, 'topics.json'), topics);

// 简繁折叠表：只存逐字转换后有变化的字。覆盖语料用字和 CJK 基本区、扩展 A，
// 查询用繁体、篇名与译文用简体（或反之）都能对上。正文保持原样，表只用于检索。
const converters = ['t', 'tw', 'hk'].map((from) => OpenCC.Converter({ from, to: 'cn' }));
const candidates = new Set(corpusChars);
for (let cp = 0x3400; cp <= 0x4dbf; cp++) candidates.add(String.fromCodePoint(cp));
for (let cp = 0x4e00; cp <= 0x9fff; cp++) candidates.add(String.fromCodePoint(cp));
const fold = {};
for (const ch of [...candidates].sort()) {
  if (!/\p{Script=Han}/u.test(ch)) continue;
  for (const convert of converters) {
    const simplified = convert(ch);
    if (simplified !== ch && simplified.length === ch.length) {
      fold[ch] = simplified;
      break;
    }
  }
}
writeJson(path.join(out, 'fold.json'), fold);

const totals = {
  books: books.length,
  entries: books.reduce((s, b) => s + b.entryCount, 0),
  chars: books.reduce((s, b) => s + b.chars, 0),
  factors: Object.keys(factors).length,
  topics: Object.keys(topics).length,
  translated: books.reduce((s, b) => s + (b.translation?.entries ?? 0), 0),
};
writeJson(path.join(out, 'catalog.json'), {
  schemaVersion: 1,
  corpus: CORPUS.id,
  system: CORPUS.system,
  title: CORPUS.title,
  sources: SOURCES.map(({ file, url, retrievedAt, sha256 }) => ({ file, url, retrievedAt, sha256 })),
  rights: CORPUS.rights,
  excluded: CORPUS.excluded,
  totals,
  books,
});

rmSync(out, { recursive: true, force: true });
mkdirSync(path.join(out, 'books'), { recursive: true });
for (const [file, text] of outputs) writeFileSync(file, text);

console.log(`data/: ${totals.books} 部书，${totals.entries} 篇，${totals.chars} 字符；因子键 ${totals.factors} 个；已有译文 ${totals.translated} 篇；简繁折叠表 ${Object.keys(fold).length} 字`);
for (const b of books) console.log(`  ${b.id}: ${b.entryCount} 篇，${b.chars} 字符${b.translation ? `，译文 ${b.translation.entries} 篇（${b.translation.by}）` : ''}`);
for (const c of checks) console.log(`  ${c.id} 校录本：${c.paragraphs} 段、${c.words} 词，与 OCR 比对平均覆盖率 ${c.meanCoverage}，最低 ${c.minCoverage}，据页面图定字 ${c.fromImage} 段`);
if (mosReport) {
  const { result, coverage, tally } = mosReport;
  const s = result.stats;
  console.log(`  mos 比对：${s.paragraphs} 段，收 ${s.kept}，未收 ${s.dropped}（涉及 ${tally.size} 篇，整篇未收 ${result.droppedEntries.length} 篇）；平均覆盖率 ${(s.coverageSum / s.paragraphs).toFixed(4)}；词数 ${s.keptWords}/${s.words}；参见句 ${result.crossRefs.length} 条；书后附文 ${result.tailStats.paragraphs} 段不收`);
  console.log(`  mos 因子：${coverage.map((r) => `${PLANET_ZH[r.planet]} 宫${r.houses}/座${r.signs}/相位${r.aspects}`).join('，')}`);
  console.log(`  mos 缺项：${Object.keys(MOS_MISSING).map((k) => { const [, p, x] = k.split('/'); return `${k}（${PLANET_ZH[p]}在${SIGN_ZH[x] ?? houseZh(Number(x))}）`; }).join('、') || '无'}`);
}
