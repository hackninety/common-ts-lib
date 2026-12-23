#!/usr/bin/env node
// 取回 sources/SOURCES.json 登记的原始文件。原始文件不进 Git（网站页面里有本库不收的后加内容），
// 需要重新生成 data/ 时先跑这个脚本；每个文件取回后核对字节数与 sha256，对不上的不落盘并报错。
// 用法：node scripts/fetch-sources.mjs [--force]   已有且校验相符的文件默认跳过
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const sourcesDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'sources');
const force = process.argv.includes('--force');
const { files } = JSON.parse(readFileSync(path.join(sourcesDir, 'SOURCES.json'), 'utf8'));
const matches = (bytes, record) => bytes.length === record.bytes && createHash('sha256').update(bytes).digest('hex') === record.sha256;

let failed = 0;
for (const record of files) {
  const target = path.join(sourcesDir, record.file);
  if (!force && existsSync(target) && matches(readFileSync(target), record)) { console.log(`已有 ${record.file}`); continue; }
  try {
    const response = await fetch(record.url, { redirect: 'follow' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const bytes = Buffer.from(await response.arrayBuffer());
    if (!matches(bytes, record)) throw new Error(`取回 ${bytes.length} 字节，与登记的字节数或 sha256 不符（来源可能已改版，登记的是 ${record.retrievedAt} 的版本）`);
    writeFileSync(target, bytes);
    console.log(`取回 ${record.file}`);
  } catch (error) {
    failed++;
    console.error(`${record.file}：${error.message}（${record.url}）`);
  }
}
process.exit(failed ? 1 : 0);
