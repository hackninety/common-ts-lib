#!/usr/bin/env node
// 核对一个译文分片是否与待译分片对得上：篇号一一对应、源文指纹一致、译文非空、段数与原文相同。
// 用法：node scripts/check-translation-part.mjs <bookId> <NNN>…
//   读 translations/<bookId>/_todo/part-NNN.json（待译）与 translations/<bookId>/part-NNN.json（译文）。
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [bookId, ...parts] = process.argv.slice(2);
if (!bookId || !parts.length) { console.error('用法：node scripts/check-translation-part.mjs <bookId> <NNN>…'); process.exit(2); }
const paragraphs = (text) => text.replace(/\r\n/g, '\n').trim().split(/\n{2,}/).length;
let failed = 0;
for (const part of parts) {
  const name = `part-${part}.json`;
  const todo = JSON.parse(readFileSync(path.join(root, 'translations', bookId, '_todo', name), 'utf8'));
  const done = JSON.parse(readFileSync(path.join(root, 'translations', bookId, name), 'utf8'));
  const problems = [];
  const ids = todo.map((e) => e.id);
  for (const id of Object.keys(done)) if (!ids.includes(id)) problems.push(`${id}：待译分片里没有这一篇`);
  for (const e of todo) {
    const item = done[e.id];
    if (!item) { problems.push(`${e.id}：缺译文`); continue; }
    if (item.source !== e.source) problems.push(`${e.id}：source 应为 ${e.source}`);
    if (typeof item.text !== 'string' || !item.text.trim()) { problems.push(`${e.id}：译文为空`); continue; }
    const [want, got] = [paragraphs(e.content), paragraphs(item.text)];
    if (want !== got) problems.push(`${e.id}：原文 ${want} 段，译文 ${got} 段`);
    if (/[A-Za-z]{4,}(?:\s+[A-Za-z]{2,}){5,}/.test(item.text)) problems.push(`${e.id}：译文里有成句的英文未译`);
    const ratio = Array.from(item.text).length / Array.from(e.content).length;
    if (ratio < 0.22 || ratio > 0.75) problems.push(`${e.id}：译文与原文的字符数比为 ${ratio.toFixed(2)}，疑有漏译或增补`);
  }
  if (problems.length) { failed++; console.error(`${name}：\n  ${problems.join('\n  ')}`); }
  else console.log(`${name}：${ids.length} 篇都对得上`);
}
process.exit(failed ? 1 : 0);
