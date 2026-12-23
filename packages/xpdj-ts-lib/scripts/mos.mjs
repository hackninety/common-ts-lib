// 《The Message of the Stars》：网页块流 → 分篇 → 与 1918 年版 OCR 逐段比对 → 入库的篇。
//
// 分篇规则
// 1. <h2> CHAPTER N 定章；章内每个小节标题（<h3> 或全大写的居中段）起一篇，篇名与因子见 mos-titles.mjs。
// 2. 行星章（VIII–XIV、XVI、XVII）：总论一篇；其后三类小节
//    「X IN THE TWELVE HOUSES」「X IN THE TWELVE SIGNS」「X IN ASPECT WITH OTHER PLANETS」（各章措辞略异）
//    之下，每个粗斜体起句（Venus in the First House / Venus in Aries / Saturn square or opposition to Venus）起一篇，
//    直到下一个起句或标题为止的普通段落都归这一篇。太阳章的宫位与星座网页用 <h3> 标题而不是起句，同样处理。
// 3. 其余各章（含后半医疗占星）按小节成篇，节内的粗斜体起句只是正文。第三十章末尾 NO. 24–36 的例盘各成一篇。
// 4. 只有「参见某页」一句的起句段（网站注明 In the printed version）不成篇；太阳章相位末尾的总按语单列一篇。
// 比对规则见 collate.mjs：每段覆盖率 ≥ THRESHOLD 才收；因子篇的起句段不过关则整篇不收。
import { ASPECT_KIND, ASPECT_ZH, KINDS, ORDINALS, PLANETS, PLANET_ZH, SIGNS, SIGN_ZH, factorKey, houseZh } from './astro.mjs';
import { createCollator } from './collate.mjs';
import { mosItems, mosPageUrl } from './mos-blocks.mjs';
import { CHAPTERS } from './mos-titles.mjs';

export const THRESHOLD = 0.85;
// 网站本整篇不过关、而 1918 年版扫描本文字清楚的篇：改录 1918 年版原文（据 OCR 人工校出，接回行尾断词）。
// 生成时每段仍与 OCR 比对，覆盖率须 ≥ 0.98，校录有误就报错。
const FROM_1918 = {
  'THE SUN IN SCORPIO': {
    page: 154,
    paras: [
      'This gives the person a very blunt and brusque manner with a tendency to ride rough shod over anybody or anything that stands in the way of his desires; an overweening egoism and a feeling that he knows better than anybody else; extremely cruel and indifferent to the sufferings of other people or creatures. It is the sign of the vivisectionist, the surgeon, the soldier and the butcher, also sea-captains.',
      'This configuration is good for gain by marriage but gives a tendency to extravagant expenditure.',
    ],
  },
};
const ARCHIVE_1918 = 'https://archive.org/details/messageofstarses00heiniala';
const NINE = PLANETS.slice(0, 9);
const P = NINE.join('|');
const HOUSE_RE = new RegExp(`^(?:the\\s+)?(${P})\\s+in\\s+(?:the\\s+)?(?:ascendant,?\\s+or\\s+)?(${ORDINALS.join('|')})(?:\\s+house)?\\b`, 'i');
const SIGN_RE = new RegExp(`^(?:the\\s+)?(${P})\\s+(?:in|on)\\s+(${SIGNS.join('|')})\\b`, 'i');
const ASPECT_RE = new RegExp(`^(?:the\\s+)?(${P})\\b(.*?)\\b(?:the\\s+)?(${P})[.,]?$`, 'i');
const ASPECT_WORD = /\b(parallel|conjunction|sextile|trine|square|opposition)\b/gi;
const CROSS_REF = /\bsee pages? \d+/i;
const trimTitle = (s) => s.replace(/[\s.,:;-]+$/, '');
const zhList = (items) => (items.length > 1 ? `${items.slice(0, -1).join('、')}或${items.at(-1)}` : items[0]);

function parseAspect(lead) {
  const m = ASPECT_RE.exec(lead);
  if (!m) return undefined;
  const words = [...m[2].matchAll(ASPECT_WORD)].map((w) => w[1].toLowerCase());
  const rest = m[2].replace(ASPECT_WORD, '').replace(/\b(?:or|to|in|with|the)\b/gi, '').replace(/[\s,]/g, '');
  if (!words.length || rest) return undefined;
  const a = m[1].toLowerCase();
  const b = m[3].toLowerCase();
  if (a === b) return undefined;
  const [p1, p2] = [a, b].sort((x, y) => PLANETS.indexOf(x) - PLANETS.indexOf(y));
  const kinds = KINDS.filter((k) => words.some((w) => ASPECT_KIND[w] === k));
  return { p1, p2, kinds, words };
}

/**
 * @param {(file: string) => Buffer} readSource 读 sources/ 里的文件
 * @param {string} ocrText 1918 年版 OCR 全文
 */
export function parseMos(readSource, ocrText) {
  const { items, tail, images } = mosItems(readSource);
  const entries = []; // 候选篇：{ title, titleOriginal, group, factors, lead, paras: [{ text, page, par }], page, par }
  const crossRefs = [];
  const skipped = [];
  let chapter;
  let cfg;
  let sectionIndex = 0;
  let mode = ''; // 行星章内：'' | houses | signs | aspects
  let current;

  const start = (entry, item) => {
    current = { factors: [], lead: false, paras: [], page: item.page, par: item.par, ...entry };
    entries.push(current);
  };
  const planetEntry = (kind, planet, text, item, lead) => {
    const zh = PLANET_ZH[planet];
    if (kind === 'houses') {
      const m = HOUSE_RE.exec(text);
      if (!m || m[1].toLowerCase() !== planet) return false;
      const n = ORDINALS.indexOf(m[2].toLowerCase()) + 1;
      start({ title: `${zh}在${houseZh(n)}`, titleOriginal: lead ? trimTitle(m[0]) : text, group: `${zh} · 十二宫`, factors: [factorKey.planetInHouse(planet, n)], lead }, item);
      return true;
    }
    if (kind === 'signs') {
      const m = SIGN_RE.exec(text);
      if (!m || m[1].toLowerCase() !== planet) return false;
      const s = m[2].toLowerCase();
      start({ title: `${zh}在${SIGN_ZH[s]}`, titleOriginal: lead ? trimTitle(m[0]) : text, group: `${zh} · 十二星座`, factors: [factorKey.planetInSign(planet, s)], lead }, item);
      return true;
    }
    const aspect = parseAspect(text);
    if (!aspect || (aspect.p1 !== planet && aspect.p2 !== planet)) return false;
    start({
      title: `${PLANET_ZH[aspect.p1]}与${PLANET_ZH[aspect.p2]}：${zhList(aspect.words.map((w) => ASPECT_ZH[w]))}`,
      titleOriginal: trimTitle(text), group: `${zh} · 相位`, lead,
      factors: aspect.kinds.map((k) => factorKey.aspect(aspect.p1, aspect.p2, k)),
    }, item);
    return true;
  };

  for (const item of items) {
    const where = `第 ${item.page} 页${item.par ? ` par${item.par}` : ''}`;
    if (item.kind === 'heading') {
      let lines = [...item.lines];
      if (item.level === 2) {
        const m = /^CHAPTER ([IVXL]+)$/.exec(lines.join(' '));
        const key = m ? m[1] : lines[0] === 'PART II' ? 'PART II' : undefined;
        if (!key || !CHAPTERS[key]) throw new Error(`mos：未知的章标题「${lines.join(' / ')}」（${where}）`);
        if (cfg?.sections && sectionIndex !== cfg.sections.length) throw new Error(`mos：第 ${chapter} 章小节数与清单不符（清单 ${cfg.sections.length}，实得 ${sectionIndex}）`);
        chapter = key;
        cfg = CHAPTERS[key];
        sectionIndex = 0;
        mode = '';
        current = undefined;
        if (key !== 'PART II') continue; // 「PART II / MEDICAL ASTROLOGY」本身兼作题记那一篇的标题
      }
      if (!cfg) throw new Error(`mos：章标题之前出现小节「${lines.join(' / ')}」`);
      // 网页把「某类小节的总标题」和第一小节的标题排在同一个 <h3> 里，去掉前面的总标题
      let parent = '';
      while (lines.length > 1 && (/TWELVE (?:SIGNS|HOUSES)$/.test(lines[0]) || lines[0] === 'WHEN RISING')) parent = lines.shift();
      const key = lines.join(' — ');
      current = undefined;
      if (cfg.planet) {
        const planet = cfg.planet;
        if (/TWELVE HOUSES$/.test(parent)) mode = 'houses';
        if (/TWELVE SIGNS$/.test(parent)) mode = 'signs';
        if (key === cfg.intro[0]) {
          mode = '';
          start({ title: cfg.intro[1], titleOriginal: key, group: `${PLANET_ZH[planet]} · 总论`, factors: [factorKey.planet(planet)] }, item);
        } else if (/ IN THE TWELVE HOUSES$/.test(key)) mode = 'houses';
        else if (/ IN THE TWELVE SIGNS$/.test(key)) mode = 'signs';
        else if (/ IN ASPECT WITH (?:THE )?OTHER PLANETS$|^ASPECTS OF .+ TO (?:THE )?OTHER PLANETS$|^THE ASPECTS OF /.test(key)) mode = 'aspects';
        else if ((mode === 'houses' || mode === 'signs') && planetEntry(mode, planet, key, item, false)) { /* 太阳章：标题即篇 */ } else throw new Error(`mos：第 ${chapter} 章认不出的小节「${key}」（${where}）`);
        continue;
      }
      const expected = cfg.sections[sectionIndex];
      if (!expected || expected[0] !== key) throw new Error(`mos：第 ${chapter} 章第 ${sectionIndex + 1} 小节应为「${expected?.[0]}」，网页为「${key}」（${where}）`);
      sectionIndex++;
      const [, title, options = {}] = expected;
      if (options.skip) { current = { skip: true, paras: [], title, titleOriginal: key }; skipped.push({ title: key, reason: options.skip, entry: current }); continue; }
      start({ title, titleOriginal: key, group: cfg.zh, factors: options.factors ?? [] }, item);
      continue;
    }

    // 段落
    if (!cfg) throw new Error(`mos：章标题之前出现正文（${where}）`);
    if (CROSS_REF.test(item.text) && /printed version/i.test(item.text) && item.text.split(/\s+/).length < 30) {
      crossRefs.push({ chapter, text: item.text });
      continue;
    }
    if (cfg.planet && mode) {
      if (item.lead) {
        if (!planetEntry(mode, cfg.planet, item.lead, item, true)) throw new Error(`mos：第 ${chapter} 章 ${mode} 小节里认不出的起句「${item.lead}」（${where}）`);
      } else if (mode === 'aspects' && /^It cannot be too strongly impressed/.test(item.text)) {
        start({ title: `${PLANET_ZH[cfg.planet]}相位结语：判断须综观全盘`, titleOriginal: 'It cannot be too strongly impressed…', group: `${PLANET_ZH[cfg.planet]} · 相位` }, item);
      }
    }
    if (!current) throw new Error(`mos：无处可归的段落（${where}）：${item.text.slice(0, 60)}`);
    current.paras.push({ text: item.text, page: item.page, par: item.par });
  }
  if (cfg?.sections && sectionIndex !== cfg.sections.length) throw new Error(`mos：第 ${chapter} 章小节数与清单不符`);

  // 与 1918 年版逐段比对（须按原书顺序）
  const collator = createCollator(ocrText);
  const stats = { paragraphs: 0, kept: 0, dropped: 0, words: 0, keptWords: 0, coverageSum: 0, gram5Sum: 0, gram5Count: 0, gram5Pass: 0, histogram: new Array(11).fill(0) };
  const dropped = []; // { title, group, text, coverage, reason }
  for (const entry of [...entries, ...skipped.map((s) => s.entry)]) {
    for (const para of entry.paras) {
      const r = collator.match(para.text);
      para.coverage = r.coverage;
      para.words = r.words;
      if (entry.skip) continue;
      stats.paragraphs++;
      stats.words += r.words;
      stats.coverageSum += r.coverage;
      stats.histogram[Math.min(10, Math.floor(r.coverage * 10))]++;
      if (r.gram5 !== null) { stats.gram5Count++; stats.gram5Sum += r.gram5; if (r.gram5 >= THRESHOLD) stats.gram5Pass++; }
      para.keep = r.coverage >= THRESHOLD;
      if (para.keep) { stats.kept++; stats.keptWords += r.words; }
    }
  }
  const final = [];
  const from1918 = []; // 网站本整篇不过关、改录 1918 年版原文的
  const droppedEntries = []; // 有段落而无一过关、整篇未收的
  const emptyHeadings = []; // 网页上标题之下直接是下一级标题、本身没有段落的
  for (const entry of entries) {
    if (!entry.paras.length) { emptyHeadings.push({ title: entry.title, titleOriginal: entry.titleOriginal }); continue; }
    const headless = entry.lead && !entry.paras[0]?.keep;
    for (const [i, para] of entry.paras.entries()) {
      if (para.keep && !headless) continue;
      if (para.keep) { stats.kept--; stats.keptWords -= para.words; }
      dropped.push({ title: entry.title, titleOriginal: entry.titleOriginal, group: entry.group, text: para.text, coverage: para.coverage, reason: para.keep ? 'lead-dropped' : 'below-threshold', first: i === 0 });
    }
    const paras = headless ? [] : entry.paras.filter((p) => p.keep);
    const old = !paras.length && FROM_1918[entry.titleOriginal];
    if (old) {
      const check = createCollator(ocrText);
      for (const text of old.paras) {
        const { coverage } = check.match(text);
        if (coverage < 0.98) throw new Error(`mos：${entry.titleOriginal} 据 1918 年版校录的段落与 OCR 只对上 ${coverage.toFixed(3)}：${text.slice(0, 40)}`);
      }
      final.push({ title: entry.title, titleOriginal: entry.titleOriginal, group: entry.group, factors: entry.factors, content: old.paras.join('\n\n'), sourceUrl: `${ARCHIVE_1918}/page/${old.page}/mode/1up` });
      from1918.push({ title: entry.title, titleOriginal: entry.titleOriginal, page: old.page });
      continue;
    }
    if (!paras.length) { droppedEntries.push({ title: entry.title, titleOriginal: entry.titleOriginal, group: entry.group, factors: entry.factors, paragraphs: entry.paras.length }); continue; }
    const par = paras[0].par ?? (paras[0] === entry.paras[0] ? entry.par : undefined);
    const page = paras[0].page;
    final.push({
      title: entry.title, titleOriginal: entry.titleOriginal, group: entry.group, factors: entry.factors,
      content: paras.map((p) => p.text).join('\n\n'),
      sourceUrl: `${mosPageUrl(page)}${par ? `#par${par}` : ''}`,
    });
  }
  stats.dropped = stats.paragraphs - stats.kept;

  // 网站在书后附加的部分（冥王星一文）：照样比对一遍，只为给出数字
  const tailStats = { paragraphs: 0, passed: 0, title: tail.find((t) => t.kind === 'heading')?.lines.join(' ') ?? '' };
  for (const item of tail) {
    if (item.kind !== 'para') continue;
    tailStats.paragraphs++;
    if (collator.match(item.text).coverage >= THRESHOLD) tailStats.passed++;
  }

  return { entries: final, stats, dropped, droppedEntries, from1918, emptyHeadings, crossRefs, skipped: skipped.map(({ title, reason, entry }) => ({ title, reason, paragraphs: entry.paras.length })), tailStats, images, ocrWords: collator.totalWords };
}
