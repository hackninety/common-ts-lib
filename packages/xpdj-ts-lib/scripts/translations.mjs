// 译文层的读取与校验，gen-data.mjs 与 export-for-translation.mjs 共用。格式见 translations/README.md。
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

/** 源文指纹：该篇英文正文（UTF-8）sha256 的前 12 位十六进制。原文重新解析后有变动，指纹就对不上 */
export const fingerprint = (content) => createHash('sha256').update(content, 'utf8').digest('hex').slice(0, 12);

const readJson = (file) => {
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch (error) {
    throw new Error(`译文文件不是合法的 JSON：${file}（${error.message}）`);
  }
};

/**
 * 读一部书的译文分片：translations/<bookId>/ 顶层的 *.json；下划线开头的文件和目录（_meta.json、_todo/）不算分片。
 * 逐条校验：篇号须存在、source 须等于当前正文的指纹、text 非空、同一篇不得出现在两个分片里。
 * @param {string} translationsDir translations/ 目录
 * @param {string} bookId
 * @param {Record<string, string>} contentById 该书 entryId → 英文正文
 * @returns {{ by: string, language: 'zh-Hans', texts: Record<string, string>, credits: Record<string, string> } | undefined} 没有任何译文时为 undefined
 */
export function loadTranslations(translationsDir, bookId, contentById) {
  const dir = path.join(translationsDir, bookId);
  if (!existsSync(dir)) return undefined;
  const shards = readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isFile() && d.name.endsWith('.json') && !d.name.startsWith('_'))
    .map((d) => d.name)
    .sort();
  const texts = {};
  const seenIn = {};
  const credits = {};
  for (const name of shards) {
    const where = `translations/${bookId}/${name}`;
    const shard = readJson(path.join(dir, name));
    if (!shard || typeof shard !== 'object' || Array.isArray(shard)) throw new Error(`${where}：应为 { "<entryId>": { "source", "text" } } 形式的对象`);
    for (const [entryId, item] of Object.entries(shard)) {
      const at = `${where} 的 ${entryId}`;
      const content = contentById[entryId];
      if (content === undefined) throw new Error(`${at}：${bookId} 没有这一篇`);
      if (seenIn[entryId]) throw new Error(`${at}：这一篇已在 translations/${bookId}/${seenIn[entryId]} 里有译文`);
      if (!item || typeof item !== 'object' || typeof item.source !== 'string' || typeof item.text !== 'string') throw new Error(`${at}：应为 { "source": "<指纹>", "text": "<译文>" }`);
      const expected = fingerprint(content);
      if (item.source !== expected) throw new Error(`${at}：source 为 ${item.source}，当前正文的指纹是 ${expected}（原文已变动或篇号错位，须核对后重译或改指纹）`);
      if (!item.text.trim()) throw new Error(`${at}：译文为空`);
      if (item.by !== undefined) {
        if (typeof item.by !== 'string' || !item.by.trim() || /[\r\n]/.test(item.by)) throw new Error(`${at}：译者署名须为非空单行文本`);
        credits[entryId] = item.by.trim();
      }
      seenIn[entryId] = name;
      texts[entryId] = item.text.replace(/\r\n/g, '\n').trim();
    }
  }
  if (!Object.keys(texts).length) return undefined;
  const metaFile = path.join(dir, '_meta.json');
  if (!existsSync(metaFile)) throw new Error(`translations/${bookId}/ 有译文但缺 _meta.json（{ "by": "<译者署名>", "language": "zh-Hans" }）`);
  const meta = readJson(metaFile);
  if (typeof meta?.by !== 'string' || !meta.by.trim()) throw new Error(`translations/${bookId}/_meta.json：缺 by（译者署名）`);
  if ((meta.language ?? 'zh-Hans') !== 'zh-Hans') throw new Error(`translations/${bookId}/_meta.json：language 只支持 zh-Hans`);
  for (const id of Object.keys(texts)) credits[id] ??= meta.by.trim();
  const by = [...new Set(Object.values(credits))].join('、');
  return { by, language: 'zh-Hans', texts, credits };
}
