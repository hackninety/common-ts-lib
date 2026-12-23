// Project Gutenberg 纯文本 → 篇。两部书共用的版面规则：
// - 只取「*** START OF …」与「*** END OF …」两行之间的部分，许可证头尾与转录者说明不收。
// - 空行分段；段内硬换行并成一个空格。
// - 行首带缩进的段是排版块：有竖线、横线或多栏对齐的当表格，去掉公共缩进后原样放进 ``` 围栏；
//   其余（诗行、清单）逐行保留。Tetrabiblos 的清单把折行缩得更深，接回上一行；Sepharial 的不合并。
// - 「[Illustration…]」插图占位行不收。斜体标记 _…_ 原样保留。
import { PLANETS, SIGNS, factorKey } from './astro.mjs';

const ROMAN = { I: 1, V: 5, X: 10, L: 50 };
const roman = (s) => [...s].reduce((sum, ch, i, all) => sum + (ROMAN[ch] < (ROMAN[all[i + 1]] ?? 0) ? -ROMAN[ch] : ROMAN[ch]), 0);
const ZH_NUM = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
const zhNum = (n) => (n <= 10 ? ZH_NUM[n] : n < 20 ? `十${ZH_NUM[n - 10]}` : `${ZH_NUM[Math.floor(n / 10)]}十${n % 10 ? ZH_NUM[n % 10] : ''}`);

/** 许可证头尾之间的正文行 */
export function gutenbergLines(text) {
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  const start = lines.findIndex((l) => /^\*\*\* START OF THE PROJECT GUTENBERG EBOOK /.test(l));
  const end = lines.findIndex((l) => /^\*\*\* END OF THE PROJECT GUTENBERG EBOOK /.test(l));
  if (start < 0 || end < start) throw new Error('找不到 Project Gutenberg 的起止标记');
  return lines.slice(start + 1, end);
}

const GAP = /\S {2,}\S/g;
const gaps = (line) => line.trim().match(GAP)?.length ?? 0;
const hasRule = (line) => /\|/.test(line) || /[-=]{3,}\+|\+[-=]{3,}/.test(line) || /^\s*-{5,}\s*$/.test(line);

/** 缩进块是不是表格：有竖线或横线；或某行有两处以上的栏间空白；或至少两行各有栏间空白；或只有一行而栏间空白不少于三格 */
function isTable(block) {
  if (block.some(hasRule) || block.some((l) => gaps(l) >= 2)) return true;
  const gapped = block.filter((l) => gaps(l) >= 1);
  return gapped.length >= 2 || (block.length === 1 && /\S {3,}\S/.test(block[0].trim()));
}

/**
 * 若干行 → Markdown 正文。
 * continuation：缩进块里比首行多缩这么多格的行算上一行的续行（0 表示不合并，逐行保留）。
 */
export function renderLines(lines, { continuation = 0 } = {}) {
  const blocks = [];
  let block = [];
  for (const raw of [...lines, '']) {
    const line = raw.replace(/\s+$/, '');
    if (line) { block.push(line); continue; }
    if (block.length) blocks.push(block);
    block = [];
  }
  const out = [];
  let lastWasTable = false;
  for (const b of blocks) {
    if (b.every((l) => /^\[Illustration[^\]]*\]$/.test(l.trim()))) continue;
    if (!b.some((l) => /^\s/.test(l))) {
      // 顶格的段：折行并成一行；除末行外每行都明显短于版心的（逐行排的清单）保留换行
      const listed = b.length >= 2 && b.slice(0, -1).every((l) => l.length < 58);
      out.push(listed ? b.join('\n') : b.join(' ').replace(/ {2,}/g, ' '));
      lastWasTable = false;
      continue;
    }
    const indent = Math.min(...b.map((l) => l.length - l.trimStart().length));
    const body = b.map((l) => l.slice(indent));
    if (isTable(b)) {
      // 相邻的表格块（表头与表身之间隔了空行）并进同一个围栏
      if (lastWasTable) out[out.length - 1] = `${out[out.length - 1].slice(0, -4)}\n\n${body.join('\n')}\n\`\`\``;
      else out.push(['```', ...body, '```'].join('\n'));
      lastWasTable = true;
      continue;
    }
    lastWasTable = false;
    const first = body[0].length - body[0].trimStart().length;
    const merged = [];
    for (const l of body) {
      const depth = l.length - l.trimStart().length;
      const text = l.trim().replace(/ {2,}/g, ' ');
      if (continuation && merged.length && depth - first >= continuation) merged[merged.length - 1] += ` ${text}`;
      else merged.push(text);
    }
    out.push(merged.join('\n'));
  }
  return out.join('\n\n');
}

function expectTitle(book, where, actual, table, index) {
  const row = table[index];
  if (!row || row[0] !== actual) throw new Error(`${book}：${where} 的标题应为「${row?.[0]}」，文本为「${actual}」`);
  return row;
}

// ───────────────────────── Tetrabiblos（Ashmand 英译） ─────────────────────────

const TETRABIBLOS_URL = 'https://www.gutenberg.org/ebooks/70850';
const seven = ['sun', 'moon', 'saturn', 'mars', 'jupiter', 'venus', 'mercury']; // 卷一第四章逐一讲到的七曜
const TETRABIBLOS = {
  1: [
    ['PROEM', '序言'],
    ['KNOWLEDGE MAY BE ACQUIRED BY ASTRONOMY TO A CERTAIN EXTENT', '借天文可在一定程度上获得知识'],
    ['THAT PRESCIENCE IS USEFUL', '论预知之有益'],
    ['THE INFLUENCES OF THE PLANETARY ORBS', '行星天体的影响', PLANETS.filter((p) => seven.includes(p)).map(factorKey.planet)],
    ['BENEFICS AND MALEFICS', '吉星与凶星'],
    ['MASCULINE AND FEMININE', '阳性与阴性'],
    ['DIURNAL AND NOCTURNAL', '昼性与夜性'],
    ['THE INFLUENCE OF POSITION WITH REGARD TO THE SUN', '相对太阳位置的影响'],
    ['THE INFLUENCE OF THE FIXED STARS', '恒星的影响'],
    ['CONSTELLATIONS NORTH OF THE ZODIAC', '黄道以北的星座'],
    ['CONSTELLATIONS SOUTH OF THE ZODIAC', '黄道以南的星座'],
    ['THE ANNUAL SEASONS', '一年四季'],
    ['THE INFLUENCE OF THE FOUR ANGLES', '四角的影响'],
    ['TROPICAL, EQUINOCTIAL, FIXED, AND BICORPOREAL SIGNS', '至点、分点、固定与双体星座'],
    ['MASCULINE AND FEMININE SIGNS', '阳性与阴性星座'],
    ['MUTUAL CONFIGURATIONS OF THE SIGNS', '星座间的相互形位'],
    ['SIGNS COMMANDING AND OBEYING', '命令星座与服从星座'],
    ['SIGNS BEHOLDING EACH OTHER, AND OF EQUAL POWER', '相视而等力的星座'],
    ['SIGNS INCONJUNCT', '互不相合的星座'],
    ['HOUSES OF THE PLANETS', '行星的庙宫'],
    ['THE TRIPLICITIES', '三方星座'],
    ['EXALTATIONS', '擢升'],
    ['THE DISPOSITION OF THE TERMS', '界的排列'],
    ['THE TERMS ACCORDING TO PTOLEMY', '托勒密所定的界'],
    ['THE PLACES AND DEGREES OF EVERY PLANET', '各行星的位置与度数'],
    ['FACES, CHARIOTS, AND OTHER SIMILAR ATTRIBUTES OF THE PLANETS', '行星的面、车座及其他类似属性'],
    ['APPLICATION, SEPARATION, AND OTHER FACULTIES', '入相位、出相位及其他作用'],
  ],
  2: [
    ['GENERAL DIVISION OF THE SUBJECT', '论题的总体划分'],
    ['PECULIARITIES OBSERVABLE THROUGHOUT EVERY ENTIRE CLIMATE', '各气候带的特性'],
    ['THE FAMILIARITY OF THE REGIONS OF THE EARTH WITH THE TRIPLICITIES AND THE PLANETS', '大地各区域与三方星座及行星的亲缘'],
    ['THE FAMILIARITY OF THE REGIONS OF THE EARTH WITH THE FIXED STARS', '大地各区域与恒星的亲缘'],
    ['MODE OF PARTICULAR PREDICTION IN ECLIPSES', '交食的具体预测方法'],
    ['THE REGIONS OR COUNTRIES TO BE CONSIDERED AS LIABLE TO BE COMPREHENDED IN THE EVENT', '事件所及的地区与国家'],
    ['THE TIME AND PERIOD OF THE EVENT', '事件的时间与期限'],
    ['THE GENUS, CLASS, OR KIND, LIABLE TO BE AFFECTED', '受影响的类别'],
    ['THE QUALITY AND NATURE OF THE EFFECT', '效应的性质'],
    ['COLOURS IN ECLIPSES; COMETS, AND SIMILAR PHENOMENA', '交食的颜色、彗星及类似现象'],
    ['THE NEW MOON OF THE YEAR', '一年之新月'],
    ['THE PARTICULAR NATURES OF THE SIGNS BY WHICH THE DIFFERENT CONSTITUTIONS OF THE ATMOSPHERE ARE PRODUCED', '造成不同天气的各星座特性'],
    ['MODE OF CONSIDERATION FOR PARTICULAR CONSTITUTIONS OF THE ATMOSPHERE', '具体天气状况的考察方法'],
    ['THE SIGNIFICATION OF METEORS', '大气现象的征兆'],
  ],
  3: [
    ['PROEM', '序言'],
    ['THE CONCEPTION AND THE PARTURITION, OR BIRTH; BY WHICH LATTER EVENT THE ANIMAL QUITS THE WOMB, AND ASSUMES ANOTHER STATE OF EXISTENCE', '受孕与分娩（出生）'],
    ['THE DEGREE ASCENDING', '上升度数'],
    ['DISTRIBUTION OF THE DOCTRINE OF NATIVITIES', '本命学说的划分'],
    ['THE PARENTS', '父母'],
    ['BROTHERS AND SISTERS', '兄弟姐妹'],
    ['MALE OR FEMALE', '男或女'],
    ['TWINS', '双胞胎'],
    ['MONSTROUS OR DEFECTIVE BIRTHS', '畸形或有缺陷的出生'],
    ['CHILDREN NOT REARED', '养不大的孩子'],
    ['THE DURATION OF LIFE', '寿命'],
    ['THE PROROGATORY PLACES', '生命主所在的位置'],
    ['THE NUMBER OF PROROGATORS, AND ALSO THE PART OF FORTUNE', '生命主的数目与福点'],
    ['NUMBER OF THE MODES OF PROROGATION', '推进方式的数目'],
    ['EXEMPLIFICATION', '举例'],
    ['THE FORM AND TEMPERAMENT OF THE BODY', '体形与体质'],
    ['THE HURTS, INJURIES, AND DISEASES OF THE BODY', '身体的伤害与疾病'],
    ['THE QUALITY OF THE MIND', '心智的品质'],
    ['THE DISEASES OF THE MIND', '心智的疾病'],
  ],
  4: [
    ['PROEM', '序言'],
    ['THE FORTUNE OF WEALTH', '财富之运'],
    ['THE FORTUNE OF RANK', '地位之运'],
    ['THE QUALITY OF EMPLOYMENT', '职业的性质'],
    ['MARRIAGE', '婚姻'],
    ['CHILDREN', '子女'],
    ['FRIENDS AND ENEMIES', '朋友与敌人'],
    ['TRAVELLING', '旅行'],
    ['THE KIND OF DEATH', '死亡的方式'],
    ['THE PERIODICAL DIVISIONS OF TIME', '时间的周期划分'],
  ],
};
// 卷末、书末的收尾行，不属正文
const CLOSING = /^(?:END OF BOOK [IV]+|END OF THE (?:FIRST|SECOND|THIRD|FOURTH) BOOK|THE END|END OF THE CENTILOQUY|FINIS)$/;
const BOOK_NO = { FIRST: 1, SECOND: 2, THIRD: 3, FOURTH: 4 };
const BOOK_ROMAN = ['', 'I', 'II', 'III', 'IV'];
const APPENDIX = [
  ['ALMAGEST; BOOK VIII, CHAP. IV', '附录一 《至大论》卷八第四章'],
  ['ALMAGEST; BOOK II. EXTRACT FROM CHAP. IX', '附录二 《至大论》卷二第九章节录（附纬度表、赤经上升表）'],
  ['THE CENTILOQUY, OR HUNDRED APHORISMS OF CLAUDIUS PTOLEMY; OTHERWISE CALLED, THE FRUIT OF HIS FOUR BOOKS', '附录三 托勒密《百言集》（又名《四书之果》）'],
  ['THE ZODIACAL PLANISPHERE', '附录四 黄道平面星图'],
];

/**
 * 版面：书名页、献辞、ADVERTISEMENT、TABLE OF CONTENTS、PREFACE、星座符号表、半标题，然后「BOOK THE FIRST」…「CHAPTER I」、空行、全大写章名、正文；
 * 四卷之后是 APPENDIX，下分「NO. I」…「NO. IV」。译者脚注在文本里紧跟所注段落、以 [n] 起首，照原位置保留
 *（有的脚注跨几段，纯文本里无从判断止于何处，不挪动）。章名里的脚注号去掉。
 */
export function parseTetrabiblos(text) {
  const lines = gutenbergLines(text);
  const at = (re, from = 0) => {
    const i = lines.findIndex((l, n) => n >= from && re.test(l));
    if (i < 0) throw new Error(`tetrabiblos：找不到 ${re}`);
    return i;
  };
  const entries = [];
  const push = (title, titleOriginal, group, body, factors = []) => {
    const content = renderLines(body.filter((l) => !CLOSING.test(l)), { continuation: 4 });
    if (!content) throw new Error(`tetrabiblos：${titleOriginal} 没有正文`);
    entries.push({ title, titleOriginal, group, factors, content, sourceUrl: TETRABIBLOS_URL });
  };
  const advertisement = at(/^ADVERTISEMENT$/);
  const contents = at(/^TABLE OF CONTENTS$/, advertisement);
  const preface = at(/^PREFACE$/, contents);
  const firstBook = at(/^BOOK THE FIRST$/, preface);
  const appendix = at(/^APPENDIX$/, firstBook);
  push('译者告白', 'ADVERTISEMENT', 'Preface', lines.slice(advertisement + 1, contents));
  // 序言之后、卷一之前是一页星座符号表和一页半标题，不收
  const symbols = at(/^_Signs of the Zodiac\._$/, preface);
  if (symbols > firstBook) throw new Error('tetrabiblos：星座符号表不在序言与卷一之间');
  push('译者序', 'PREFACE', 'Preface', lines.slice(preface + 1, symbols));

  let book = 0;
  let count = 0;
  let i = firstBook;
  while (i < appendix) {
    const b = /^BOOK THE (FIRST|SECOND|THIRD|FOURTH)$/.exec(lines[i]);
    if (b) {
      if (book && count !== TETRABIBLOS[book].length) throw new Error(`tetrabiblos：卷 ${book} 得 ${count} 章，应为 ${TETRABIBLOS[book].length}`);
      book = BOOK_NO[b[1]];
      count = 0;
      i++;
      continue;
    }
    const c = /^CHAPTER ([IVXL]+)$/.exec(lines[i]);
    if (!c) { if (lines[i].trim()) throw new Error(`tetrabiblos：卷 ${book} 章外的文字：${lines[i]}`); i++; continue; }
    const number = roman(c[1]);
    if (number !== count + 1) throw new Error(`tetrabiblos：卷 ${book} 章号不连续：${c[1]}`);
    let j = i + 1;
    while (!lines[j].trim()) j++;
    const titleLines = [];
    while (lines[j].trim()) titleLines.push(lines[j++].trim());
    const english = titleLines.join(' ').replace(/\[\d+\]/g, '');
    const [, zh, factors] = expectTitle('tetrabiblos', `卷 ${book} 第 ${number} 章`, english, TETRABIBLOS[book], count);
    let end = j;
    while (end < appendix && !/^(?:CHAPTER [IVXL]+|BOOK THE (?:FIRST|SECOND|THIRD|FOURTH))$/.test(lines[end])) end++;
    push(`卷${zhNum(book)} 第${zhNum(number)}章 ${zh}`, `Book ${BOOK_ROMAN[book]}, Chapter ${c[1]}: ${english}`, `Book ${BOOK_ROMAN[book]}`, lines.slice(j, end), factors);
    count++;
    i = end;
  }
  if (count !== TETRABIBLOS[4].length) throw new Error(`tetrabiblos：卷四得 ${count} 章`);

  const marks = [];
  for (let n = appendix + 1; n < lines.length; n++) if (/^NO\. [IV]+\.?$/.test(lines[n])) marks.push(n);
  if (marks.length !== APPENDIX.length) throw new Error(`tetrabiblos：附录得 ${marks.length} 篇，应为 ${APPENDIX.length}`);
  marks.forEach((mark, k) => {
    let j = mark + 1;
    while (!lines[j].trim()) j++;
    const titleLines = [];
    while (lines[j].trim()) titleLines.push(lines[j++].trim());
    const english = titleLines.join(' ').replace(/\[\d+\]/g, '');
    const [, zh] = expectTitle('tetrabiblos', `附录 ${k + 1}`, english, APPENDIX, k);
    push(zh, `Appendix No. ${BOOK_ROMAN[k + 1]}: ${english}`, 'Appendix', lines.slice(j, marks[k + 1] ?? lines.length));
  });
  return entries;
}

// ───────────────────────── Sepharial《Astrology》 ─────────────────────────

const SEPHARIAL_URL = 'https://www.gutenberg.org/ebooks/46963';
const nine = PLANETS.slice(0, 9);
const SEPHARIAL = [
  { english: 'THE ALPHABET OF THE HEAVENS', zh: '天界的字母', chapters: [
    ['THE PLANETS, THEIR NATURES AND TYPES', '行星的性质与类型', nine.map(factorKey.planet)],
    ['THE SIGNS OF THE ZODIAC', '黄道十二星座', SIGNS.map(factorKey.sign)],
    ['THE CELESTIAL HOUSES', '天宫十二宫', Array.from({ length: 12 }, (_, n) => factorKey.house(n + 1))],
    ['THE ASTRONOMICAL ASPECTS', '相位'],
  ] },
  { english: 'THE CONSTRUCTION OF A HOROSCOPE', zh: '星盘的绘制', chapters: [
    ['THE EPHEMERIS AND ITS USES', '星历表及其用法'],
    ['TO ERECT A FIGURE OF THE HEAVENS', '起天象图'],
    ['THE TABLES OF HOUSES', '宫位表'],
    ['PLANETARY TRANSITS', '行星行运'],
    ['TABLE OF ECLIPSES', '交食表'],
  ] },
  { english: 'HOW TO READ THE HOROSCOPE', zh: '如何解读星盘', chapters: [
    ['THE PLANETS IN THE HOUSES', '行星落宫'],
    ['THE CONSTITUTION', '体质'],
    ['HEALTH AND SICKNESS', '健康与疾病'],
    ['HOW TO READ CHARACTER AND DISPOSITION', '如何判读性格与气质'],
    ['FINANCIAL PROSPECTS', '财运'],
    ['THE POSITION IN LIFE', '社会地位'],
    ['THE CHOICE OF OCCUPATION', '职业选择'],
    ['MARRIAGE CIRCUMSTANCES', '婚姻状况'],
    ['INDICATIONS OF PROGENY', '子女的征象'],
    ['VOYAGES AND JOURNEYS', '航行与旅行'],
    ['OF FRIENDS AND ENEMIES', '朋友与敌人'],
    ['THE END OF LIFE', '生命的终结'],
  ] },
  { english: 'THE STARS IN THEIR COURSES', zh: '运行中的星辰', chapters: [
    ['THE TIME-MEASURE', '时间的度量'],
    ['THE EFFECTS OF TRANSITS', '行运的效应'],
    ['HOW TO SUMMARISE A HOROSCOPE', '如何总结一张星盘'],
    ['HOW TO BECOME A SUCCESSFUL ASTROLOGER', '如何成为成功的占星师'],
    ['A POPULAR ILLUSTRATION', '一个通俗的实例'],
    ['PLANETARY PERIODS, ETC.', '行星周期等'],
    ['REVOLUTIONS, ECLIPSES, INGRESSES, ETC.', '回归、交食、入宫等'],
  ] },
];

/**
 * 版面：增订版序、「Astrology」半标题、Introduction、Contents，然后「SECTION I」＋部名，其下「CHAPTER I」、空行、全大写章名、正文。
 * 各章是连贯的论述，没有逐星逐宫的成组短断语，所以一章一篇；序与导言各一篇。
 */
export function parseSepharial(text) {
  const lines = gutenbergLines(text);
  const at = (re, from = 0) => {
    const i = lines.findIndex((l, n) => n >= from && re.test(l));
    if (i < 0) throw new Error(`sepharial：找不到 ${re}`);
    return i;
  };
  const entries = [];
  const push = (title, titleOriginal, group, body, factors = []) => {
    const content = renderLines(body);
    if (!content) throw new Error(`sepharial：${titleOriginal} 没有正文`);
    entries.push({ title, titleOriginal, group, factors, content, sourceUrl: SEPHARIAL_URL });
  };
  const preface = at(/^Preface to the Revised and Enlarged Edition$/);
  const halfTitle = at(/^Astrology$/, preface);
  const introduction = at(/^Introduction$/, halfTitle);
  const contents = at(/^Contents$/, introduction);
  const firstChapter = at(/^CHAPTER I$/, contents);
  push('增订版序', 'Preface to the Revised and Enlarged Edition', '卷首', lines.slice(preface + 1, halfTitle));
  push('导言', 'Introduction', '卷首', lines.slice(introduction + 1, contents));

  let start = firstChapter;
  while (!/^SECTION I$/.test(lines[start])) start--;
  let section = -1;
  let count = 0;
  let i = start;
  while (i < lines.length) {
    const s = /^SECTION ([IV]+)$/.exec(lines[i]);
    const c = /^CHAPTER ([IVXL]+)$/.exec(lines[i]);
    if (!s && !c) { if (lines[i].trim()) throw new Error(`sepharial：章外的文字：${lines[i]}`); i++; continue; }
    let j = i + 1;
    while (!lines[j].trim()) j++;
    const titleLines = [];
    while (lines[j].trim()) titleLines.push(lines[j++].trim());
    const english = titleLines.join(' ');
    if (s) {
      if (section >= 0 && count !== SEPHARIAL[section].chapters.length) throw new Error(`sepharial：第 ${section + 1} 部得 ${count} 章`);
      section = roman(s[1]) - 1;
      if (SEPHARIAL[section]?.english !== english) throw new Error(`sepharial：第 ${section + 1} 部的标题应为「${SEPHARIAL[section]?.english}」，文本为「${english}」`);
      count = 0;
      i = j;
      continue;
    }
    const number = roman(c[1]);
    if (number !== count + 1) throw new Error(`sepharial：第 ${section + 1} 部章号不连续：${c[1]}`);
    const [, zh, factors] = expectTitle('sepharial', `第 ${section + 1} 部第 ${number} 章`, english, SEPHARIAL[section].chapters, count);
    let end = j;
    while (end < lines.length && !/^(?:SECTION [IV]+|CHAPTER [IVXL]+)$/.test(lines[end])) end++;
    push(`第${zhNum(section + 1)}部 第${zhNum(number)}章 ${zh}`, `Section ${BOOK_ROMAN[section + 1]}, Chapter ${c[1]}: ${english}`, `第${zhNum(section + 1)}部 ${SEPHARIAL[section].zh}`, lines.slice(j, end), factors);
    count++;
    i = end;
  }
  if (section !== 3 || count !== SEPHARIAL[3].chapters.length) throw new Error(`sepharial：末部章数不符（第 ${section + 1} 部 ${count} 章）`);
  return entries;
}
