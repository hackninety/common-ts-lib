// 《The Fixed Stars and Constellations in Astrology》：校录本 editions/robson.txt → 入库的篇。
//
// 序、第一、四、五、六、八章按章成篇（第四章依内容分三篇），第五章的 111 个星名各成一篇，次序照原书。
// 每段与两份扫描件的 OCR 比对；第 120、135 页扫描缺页，所补引文与 constellationsofwords.com 的两张网页比对。
import { factorKey } from './astro.mjs';
import { parseEdition, verifyEdition } from './editions.mjs';
import { ROBSON_CHAPTERS, ROBSON_STARS, starTitle, starTitleOriginal } from './robson-titles.mjs';

const THRESHOLD = 0.88;
const SCANS = ['robson-1923-dli-djvu.txt', 'robson-1923-tess-djvu.txt'];
const QUOTED = ['robson-p120-cow-aldebaran.html', 'robson-p135-cow-altair.html'];
// OCR 认坏、据页面图定字的段（键 + 段首若干字），覆盖率低于门槛属预期；多一条少一条都报错
const FROM_IMAGE = [
  ['ch1', 'Clusters. When a very great number'],
  ['ch1', 'Nebulæ. Many clusters were known'],
  ['ch1', 'α Alpha, β Beta'],
  ['star-021', 'Notes. A brilliant white star'],
  ['star-021', 'Influence. According to Ptolemy'],
  ['star-024', 'With Jupiter.'],
  ['star-067', 'Notes. A bright yellow star'],
  ['star-086', 'With a malefic and the Moon'],
  ['ch8', 'Præsæpe.'],
];
const ARCHIVE = 'https://archive.org/details/in.ernet.dli.2015.128091';
// 星座、行星符号、希腊字母与度分在 OCR 里都认不准，比对时去掉
const plain = (text) => text.replace(/[α-ω♈-♓☉-♇]|\d+° ?\d*′?|[·½¼″′]/g, ' ');
const htmlText = (html) => html.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&#821[67];|&[lr]squo;/g, "'").replace(/&nbsp;/g, ' ');

/** 原书页 → 扫描件的页图序号。扫描缺第 55、69、120、135 页，第 130 至 134 页前后有一张重复页、两张颠倒 */
function leafOf(page) {
  const irregular = { 130: 124, 131: 123, 132: 126, 133: 127, 134: 128, 135: 129 }[page];
  if (irregular) return irregular;
  for (const [from, shift] of [[136, 7], [121, 8], [70, 7], [56, 6], [0, 5]]) if (page >= from) return page - shift;
  return undefined;
}
const pageUrl = (page) => `${ARCHIVE}/page/n${leafOf(page)}/mode/1up`;

/**
 * @param {string} editionText editions/robson.txt
 * @param {(file: string) => string} readText 读 sources/ 里的文本
 */
export function parseRobson(editionText, readText) {
  const sections = parseEdition(editionText);
  const check = verifyEdition(sections.values(), [...SCANS.map(readText), ...QUOTED.map((f) => htmlText(readText(f)))], { threshold: THRESHOLD, plain, expected: FROM_IMAGE, name: 'robson' });

  const starByKey = new Map(ROBSON_STARS.map((row) => [`star-${String(row[0]).padStart(3, '0')}`, row]));
  const entries = [...sections.values()].map((section) => {
    const row = starByKey.get(section.key);
    if (!row && !ROBSON_CHAPTERS[section.key]) throw new Error(`robson：校录本的键 ${section.key} 没有篇名`);
    if (row && section.titleOriginal !== starTitleOriginal(row)) throw new Error(`robson：${section.key} 的原题 ${section.titleOriginal} 与篇名表不符`);
    const [group, title] = row ? ['第五章 · 恒星、星云与星团', starTitle(row)] : ROBSON_CHAPTERS[section.key];
    return {
      title, titleOriginal: section.titleOriginal, group,
      factors: row ? row[6].split(' ').filter(Boolean).map(factorKey.star) : [],
      content: section.content, sourceUrl: pageUrl(section.page),
    };
  });
  const stars = entries.filter((e) => e.group.startsWith('第五章 ·'));
  if (stars.length !== ROBSON_STARS.length) throw new Error(`robson：星名条目 ${stars.length} 篇，应为 ${ROBSON_STARS.length}`);
  return { entries, check };
}
