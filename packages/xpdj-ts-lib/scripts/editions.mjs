// 校录本（editions/<id>.txt）的读取与核对。
//
// 只有扫描 OCR、没有干净电子文本的书，先把入库部分校成一份校录本放在 editions/，gen 从校录本取文字，
// 同时逐段回头与 sources/ 里的原始 OCR 比对，校录时多字、漏字、串行都会使覆盖率掉下来，低于门槛就报错。
// 格式：「## 键 | 起始页 | 英文原题」起一篇；段落之间空一行；行内 [[pNNN]] 是原书换页处，入库时去掉。
// 整段都在方括号里的是校录说明，不参加比对。
import { createCollator, normWords } from './collate.mjs';

const PAGE = /\[\[p(\d+)\]\]/g;
const HEAD = /^## (\S+) \| (\d+) \| (.+)$/;

/** @returns {Map<string, { key: string, page: number, titleOriginal: string, paragraphs: { text: string, note: boolean }[], content: string }>} */
export function parseEdition(text) {
  const sections = new Map();
  let current;
  let lines = [];
  const flush = () => {
    if (!current) return;
    const paragraphs = lines.join('\n').split(/\n{2,}/).map((p) => p.replace(PAGE, '').replace(/ {2,}/g, ' ').replace(/ +$/gm, '').trim()).filter(Boolean)
      .map((p) => ({ text: p, note: /^\[[^\[\]]+\]$/.test(p) }));
    if (!paragraphs.length) throw new Error(`校录本：${current.key} 没有正文`);
    sections.set(current.key, { ...current, paragraphs, content: paragraphs.map((p) => p.text).join('\n\n') });
  };
  for (const line of text.replace(/\r\n/g, '\n').split('\n')) {
    const head = HEAD.exec(line);
    if (head) {
      flush();
      if (sections.has(head[1])) throw new Error(`校录本：键 ${head[1]} 重复`);
      current = { key: head[1], page: Number(head[2]), titleOriginal: head[3].trim() };
      lines = [];
    } else if (line.startsWith('## ')) throw new Error(`校录本：标题行写法不对：${line}`);
    else lines.push(line);
  }
  flush();
  return sections;
}

/**
 * 逐段比对。一段在任一份来源文本里的最高覆盖率即该段覆盖率（算法见 collate.mjs）。
 * 至少 minWords 个词的段须不低于 threshold；更短的段太容易受一两个认错的字影响，只计入平均值，不设门槛。
 * @param {Iterable<{ key: string, paragraphs: { text: string, note: boolean }[] }>} sections
 * @param {string[]} sourceTexts
 * @param {{ threshold: number, minWords?: number, plain?: (text: string) => string, expected?: [string, string][], name?: string }} options
 *   plain：比对前对校录文字的处理，如去掉 OCR 本来就认不出的符号；
 *   expected：据页面图定字、低于门槛属预期的段（键 + 段首若干字）。名单以外有段低于门槛，或名单里有段已经过关，都报错
 */
export function verifyEdition(sections, sourceTexts, { threshold, minWords = 12, plain = (t) => t, expected = [], name = '' }) {
  const collators = sourceTexts.map((text) => createCollator(text));
  const low = [];
  let paragraphs = 0;
  let words = 0;
  let sum = 0;
  let min = 1;
  for (const section of sections) {
    for (const p of section.paragraphs) {
      if (p.note) continue;
      const text = plain(p.text);
      const n = normWords(text).length;
      if (!n) continue;
      const coverage = Math.max(...collators.map((c) => c.match(text).coverage));
      paragraphs++;
      words += n;
      sum += coverage * n;
      if (n < minWords) continue;
      min = Math.min(min, coverage);
      if (coverage < threshold) low.push({ key: section.key, coverage, text: p.text });
    }
  }
  const listed = (l) => expected.some(([key, lead]) => l.key === key && l.text.startsWith(lead));
  const surprise = low.filter((l) => !listed(l));
  if (surprise.length) throw new Error(`${name}：校录本有 ${surprise.length} 段与 OCR 对不上：\n${surprise.map((l) => `  ${l.key} ${l.coverage.toFixed(3)} ${l.text.slice(0, 80)}`).join('\n')}`);
  const stale = expected.filter(([key, lead]) => !low.some((l) => l.key === key && l.text.startsWith(lead)));
  if (stale.length) throw new Error(`${name}：FROM_IMAGE 里这些段已经对得上了，请删掉：${stale.map((x) => x.join(' ')).join('；')}`);
  const round = (x) => Math.round(x * 10000) / 10000;
  return { paragraphs, words, meanCoverage: round(sum / words), minCoverage: round(min), fromImage: low.length };
}
