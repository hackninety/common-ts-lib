// 《How to Judge a Nativity》：校录本 editions/leo.txt → 入库的篇。
//
// 收第六章与第九至十九章（上升点与十二宫各章）。九颗行星落十二宫各成一篇，共 108 篇，齐全与否在这里硬检查；
// 各宫的总论、宫头星座与判断规则另成篇。每段与扫描件的 OCR 比对。
import { factorKey } from './astro.mjs';
import { parseEdition, verifyEdition } from './editions.mjs';
import { LEO_PLANETS, leoEntry } from './leo-titles.mjs';

export const LEO_SCAN = 'leo-judge-1928-ia-djvu.txt';
const THRESHOLD = 0.88;
// 据页面图定字、覆盖率低于门槛属预期的段（键 + 段首若干字）；多一条少一条都报错
const FROM_IMAGE = [
  ['moo-6', 'The Moon in the sixth house denotes'], // OCR 把几处词连在一起
  ['gen', 'Cross: I.'], // 原书是一张小表，改写成逐行文字
];
// 行星、星座、相位符号与度分在 OCR 里认不准，比对时去掉
const plain = (text) => text.replace(/[♈-♓☉-♇☌☍□△▽⚹⚼⊕○]|\d+[°′]?|[·½¼″′]/g, ' ');
/** 扫描件的页图序号比原书页码大 23 */
const pageUrl = (page) => `https://archive.org/details/howtojudgenativi00leoa/page/n${page + 23}/mode/1up`;

/**
 * @param {string} editionText editions/leo.txt
 * @param {(file: string) => string} readText 读 sources/ 里的文本
 */
export function parseLeo(editionText, readText) {
  const sections = parseEdition(editionText);
  const check = verifyEdition(sections.values(), [readText(LEO_SCAN)], { threshold: THRESHOLD, plain, expected: FROM_IMAGE, name: 'leo' });
  const entries = [...sections.values()].map((section) => {
    const meta = leoEntry(section.key);
    if (!meta) throw new Error(`leo：校录本的键 ${section.key} 没有篇名`);
    return { ...meta, titleOriginal: section.titleOriginal, content: section.content, sourceUrl: pageUrl(section.page) };
  });
  const keys = entries.flatMap((e) => e.factors);
  const wrong = [];
  for (const p of Object.values(LEO_PLANETS)) for (let n = 1; n <= 12; n++) {
    const key = factorKey.planetInHouse(p, n);
    if (keys.filter((k) => k === key).length !== 1) wrong.push(key);
  }
  if (wrong.length) throw new Error(`leo：行星落宫应各有一篇，缺或重：${wrong.join('、')}`);
  return { entries, check };
}
