// 把还没有译文的篇按原书顺序切成分片，供翻译用：
//   node scripts/export-for-translation.mjs <bookId> [--only-factors] [--chunk 25]
// 写到 translations/<bookId>/_todo/part-NNN.json，每片是数组
//   [{ id, source, title, titleOriginal, group, factors, content }]
// source 是该篇英文正文的指纹（见 translations.mjs），译文分片里要原样带回。
// --only-factors 只导出带因子标签的篇；--chunk 每片篇数，默认 25。
// 读的是 data/（先跑 npm run gen）与 translations/<bookId>/ 里已有的译文；_todo/ 每次重写，不参与 gen。
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fingerprint, loadTranslations } from './translations.mjs';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const args = process.argv.slice(2);
const usage = '用法：node scripts/export-for-translation.mjs <bookId> [--only-factors] [--chunk 25]';

let bookId;
let onlyFactors = false;
let chunk = 25;
for (let i = 0; i < args.length; i++) {
  const arg = args[i];
  if (arg === '--only-factors') onlyFactors = true;
  else if (arg === '--chunk') chunk = Number(args[++i]);
  else if (arg.startsWith('--chunk=')) chunk = Number(arg.slice(8));
  else if (!arg.startsWith('-') && bookId === undefined) bookId = arg;
  else throw new Error(`认不出的参数：${arg}\n${usage}`);
}
if (!bookId) throw new Error(usage);
if (!Number.isInteger(chunk) || chunk < 1) throw new Error(`--chunk 须为正整数\n${usage}`);

const catalogFile = path.join(root, 'data/catalog.json');
if (!existsSync(catalogFile)) throw new Error('缺 data/catalog.json，先运行 npm run gen');
const book = JSON.parse(readFileSync(catalogFile, 'utf8')).books.find((b) => b.id === bookId);
if (!book) throw new Error(`未知书目：${bookId}`);
const content = JSON.parse(readFileSync(path.join(root, 'data', book.file), 'utf8'));
const done = loadTranslations(path.join(root, 'translations'), bookId, content)?.texts ?? {};

const pending = book.entries
  .filter((e) => done[e.id] === undefined && (!onlyFactors || e.factors.length > 0))
  .map((e) => ({ id: e.id, source: fingerprint(content[e.id]), title: e.title, titleOriginal: e.titleOriginal, group: e.group, factors: e.factors, content: content[e.id] }));

const todoDir = path.join(root, 'translations', bookId, '_todo');
mkdirSync(todoDir, { recursive: true });
for (const name of readdirSync(todoDir)) if (/^part-\d+\.json$/.test(name)) rmSync(path.join(todoDir, name));
const parts = Math.ceil(pending.length / chunk);
const width = Math.max(3, String(parts).length);
for (let n = 0; n < parts; n++) {
  const name = `part-${String(n + 1).padStart(width, '0')}.json`;
  writeFileSync(path.join(todoDir, name), `${JSON.stringify(pending.slice(n * chunk, (n + 1) * chunk), null, 2)}\n`);
}
const scope = onlyFactors ? '带因子标签的' : '全部';
console.log(`${bookId}：${scope}待译 ${pending.length} 篇（已有译文 ${Object.keys(done).length} 篇），每片 ${chunk} 篇，共 ${parts} 片 → translations/${bookId}/_todo/part-${'N'.repeat(width)}.json`);
