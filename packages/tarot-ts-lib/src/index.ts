import { DECK_DATA } from './deck-data.js';
import type {
  TarotCard, TarotOrientation, TarotReading, TarotReadingCard, TarotReadingOptions,
  TarotPosition, TarotSource, TarotSpread, TarotSpreadId,
} from './types.js';

export type * from './types.js';
export { TAROT_ARTWORK_PATH, tarotArtwork } from './artwork.js';

export const TAROT_DECK = 'Rider–Waite–Smith';
const CC_BY = 'https://creativecommons.org/licenses/by/4.0/';
export const TAROT_SOURCES: readonly TarotSource[] = [
  { title: 'Tarovia（SECOND WIND LIMITED）', url: 'https://tarovia.secondwindltd.xyz/', license: 'CC BY 4.0', licenseUrl: CC_BY },
  { title: 'Taro’s Tarot（Known by One, LLC）', url: 'https://tarostarot.com/tarot-card-data', license: 'CC BY 4.0', licenseUrl: CC_BY },
  { title: 'A. E. Waite《The Pictorial Key to the Tarot》', url: 'https://en.wikisource.org/wiki/The_Pictorial_Key_to_the_Tarot', license: '公有领域原作' },
];

function spread<Id extends TarotSpreadId>(id: Id, name: string, positions: readonly [string, string, string][]) {
  return { id, name, positions: positions.map(([id, label, description]): TarotPosition => ({ id, label, description })) };
}

export const TAROT_SPREADS: Readonly<Record<TarotSpreadId, TarotSpread>> = {
  single: {
    id: 'single', name: '单张指引',
    positions: [{ id: 'focus', label: '当前焦点', description: '找出眼下最值得关注的事，以及能尝试的一步。' }],
  },
  three: {
    id: 'three', name: '现状／阻碍／建议',
    positions: [
      { id: 'present', label: '现状', description: '观察你正在面对的处境和已经具备的条件。' },
      { id: 'obstacle', label: '阻碍', description: '辨认让这件事难以推进的矛盾或限制。' },
      { id: 'advice', label: '建议', description: '把牌义转成一项具体、可以尝试的行动。' },
    ],
  },
  timeline: spread('timeline', '过去／现在／未来', [
    ['past', '过去', '与眼下处境有关的经历和影响。'],
    ['present', '现在', '当前的处境和可以看清的问题。'],
    ['future', '未来', '沿现有方向可能出现的变化。'],
  ]),
  five: spread('five', '五张情境', [
    ['past', '过去影响', '形成现状的早期经历或条件。'],
    ['present', '现状', '眼下最值得关注的处境。'],
    ['obstacle', '阻碍', '使事情难以前进的限制。'],
    ['advice', '建议', '可以尝试的一步。'],
    ['outcome', '可能走向', '现有条件继续时可能出现的变化。'],
  ]),
  ten: spread('ten', '十张综合', [
    ['focus', '焦点', '这件事的核心问题。'],
    ['context', '背景', '理解这件事需要考虑的条件。'],
    ['obstacle', '阻碍', '当前的限制或矛盾。'],
    ['strength', '优势', '现有的能力和资源。'],
    ['influence', '外部影响', '周围环境如何影响局面。'],
    ['past', '以往影响', '哪些过去的因素延续至今。'],
    ['approach', '自身做法', '当前采取的态度或行动。'],
    ['support', '支持', '可能促成变化的支持或机会。'],
    ['advice', '建议', '可以尝试的一步。'],
    ['outcome', '可能走向', '现有条件继续时可能出现的变化。'],
  ]),
  'celtic-cross': spread('celtic-cross', '凯尔特十字', [
    ['present', '现状', '事情眼下的主题。'],
    ['challenge', '交叉影响', '作用于现状的阻力或助力。'],
    ['goal', '目标', '目前可见的目标或可能性。'],
    ['root', '根基', '事情的来由或基础。'],
    ['past', '近期过去', '正在离开的影响。'],
    ['future', '近期未来', '正在形成的影响。'],
    ['self', '自身态度', '当事人看待或处理事情的方式。'],
    ['environment', '环境', '周围的人或条件如何作用于事情。'],
    ['hopes-fears', '希望与担忧', '当事人的期待与顾虑。'],
    ['outcome', '可能结果', '结合前九个位置可探索的走向。'],
  ]),
  relationship: spread('relationship', '关系互动', [
    ['self', '我的感受', '我在这段关系中的感受和期待。'],
    ['other', '对方的表现', '从可观察的互动中理解对方的处境，不推断对方心里一定怎么想。'],
    ['connection', '相处模式', '双方反复出现的互动方式。'],
    ['difference', '分歧', '哪些需要尚未说清或得到回应。'],
    ['action', '沟通建议', '可以由自己发起的一次沟通或行动。'],
  ]),
  choice: spread('choice', '二选一', [
    ['priority', '选择标准', '我最希望从这次选择中得到什么。'],
    ['a-gain', '方案 A 的机会', '第一个选项可能带来的收获。'],
    ['a-cost', '方案 A 的代价', '第一个选项需要承担的成本。'],
    ['b-gain', '方案 B 的机会', '第二个选项可能带来的收获。'],
    ['b-cost', '方案 B 的代价', '第二个选项需要承担的成本。'],
  ]),
  career: spread('career', '事业发展', [
    ['current', '工作现状', '当前阶段最重要的任务。'],
    ['skill', '自身优势', '可以发挥的能力和经验。'],
    ['barrier', '发展瓶颈', '需要补足的条件或外部限制。'],
    ['opportunity', '机会', '值得了解或争取的机会。'],
    ['action', '下一步', '近期可以试行并检验效果的行动。'],
  ]),
  week: spread('week', '一周七日', Array.from({ length: 7 }, (_, i) =>
    ['day-' + (i + 1), '第' + '一二三四五六七'[i] + '天', '从起始日依次展开，每天关注一项提醒。'])),
  horseshoe: spread('horseshoe', '马蹄铁', [
    ['past', '过去影响', '影响当下的经历。'],
    ['present', '现状', '事情目前的状态。'],
    ['hidden', '盲点', '哪些假设还有待核实。'],
    ['challenge', '关键阻碍', '阻止局面改变的因素。'],
    ['environment', '外部环境', '周围的人和资源带来的影响。'],
    ['action', '建议行动', '可以由自己决定的做法。'],
    ['outlook', '可能走向', '当前条件下可观察的趋势。'],
  ]),
};

// 这里只折叠牌名用到的常用繁体字，避免在小牌库中加载通用转换表。
const traditional: Readonly<Record<string, string>> = {
  權:'权', 聖:'圣', 寶:'宝', 劍:'剑', 幣:'币', 錢:'钱', 國:'国', 後:'后', 從:'从', 騎:'骑',
  術:'术', 師:'师', 戰:'战', 車:'车', 惡:'恶', 審:'审', 義:'义', 隱:'隐', 節:'节', 調:'调',
  戀:'恋', 侶:'侣', 陽:'阳', 輪:'轮', 運:'运', 懸:'悬', 長:'长', 隨:'随', 盃:'杯',
};
function normalizeCardName(text: string) {
  return text.normalize('NFKC').toLowerCase()
    .replace(/\p{Script=Han}/gu, char => traditional[char] ?? char)
    .replace(/[\s\p{P}]+/gu, '');
}

const byName = new Map<string, TarotCard>();
for (const card of DECK_DATA) {
  Object.freeze(card.aliases);
  Object.freeze(card);
  for (const name of [card.id, card.name, card.nameEn, ...card.aliases]) {
    const key = normalizeCardName(name);
    const existing = byName.get(key);
    if (existing && existing !== card) throw new Error('重复塔罗牌名：' + name);
    byName.set(key, card);
  }
}
const cards = Object.freeze(DECK_DATA);

export function listTarotCards(): readonly TarotCard[] {
  return cards;
}

export function getTarotCard(query: string): TarotCard | undefined {
  const key = normalizeCardName(query);
  return byName.get(key) ?? byName.get(key.replace(/牌$/u, ''));
}

export function tarotCardMarkdown(card: TarotCard): string {
  const lines = [
    '# ' + card.name, '', card.nameEn + ' · ' + TAROT_DECK, '',
    ...(card.aliases.length ? ['其他牌名：' + card.aliases.join('、'), ''] : []),
    card.overview, '',
    '## 牌面意象', '', card.imagery, '',
    '## 正位', '', card.upright, '',
    '## 逆位', '', card.reversed, '',
    '## 来源', '',
    '- [Waite 逐牌原典](' + card.sourceUrl + ')',
    ...TAROT_SOURCES.map(source => '- [' + source.title + '](' + source.url + ') · ' +
      (source.licenseUrl ? '[' + source.license + '](' + source.licenseUrl + ')' : source.license)),
    '', '中文概述引自 Tarovia。牌组资料引自 Taro’s Tarot，中文牌名、意象与正逆位牌义经整理。', '',
  ];
  return lines.join('\n');
}

function randomIndex(size: number): number {
  const word = new Uint32Array(1);
  const limit = 2 ** 32 - (2 ** 32 % size);
  do {
    globalThis.crypto.getRandomValues(word);
  } while (word[0] >= limit);
  return word[0] % size;
}

function summarize(id: TarotSpreadId, reading: readonly TarotReadingCard[]): string {
  const [current, obstacle, advice] = reading;
  const label = (entry: TarotReadingCard) => '「' + entry.card.name + '」' + (entry.orientation === 'upright' ? '正位' : '逆位');
  if (id !== 'three' && id !== 'single') {
    return reading.map(entry => entry.position.label + '是' + label(entry)).join('。') + '。';
  }
  if (!obstacle || !advice) return '从' + label(current) + '指出的焦点入手，挑一项能够尝试的行动。' + current.meaning;
  return '以' + label(current) + '观察现状，再核对' + label(obstacle) + '指出的阻力在这件事上如何出现。' +
    '下一步参考' + label(advice) + '。' + advice.meaning;
}

/** 按牌位顺序录入实体牌，或从同一牌组不放回抽取。逆位开关只影响随机抽牌。 */
export function createTarotReading(spreadId: TarotSpreadId, options: TarotReadingOptions = {}): TarotReading {
  if (!Object.hasOwn(TAROT_SPREADS, spreadId)) throw new Error('请选择支持的塔罗牌阵。');
  const spread = TAROT_SPREADS[spreadId];
  const manual = options.cards !== undefined;
  if (manual && options.cards?.length !== spread.positions.length) {
    throw new Error(spread.name + '需要录入 ' + spread.positions.length + ' 张牌。');
  }

  const pool = manual ? [] : [...cards];
  const used = new Set<string>();
  const entries = spread.positions.map((position, index): TarotReadingCard => {
    const selection = options.cards?.[index];
    let card: TarotCard;
    let orientation: TarotOrientation;
    if (manual) {
      if (!selection || typeof selection.card !== 'string') throw new Error('请为「' + position.label + '」填写牌名。');
      const found = getTarotCard(selection.card);
      if (!found) throw new Error('「' + position.label + '」的牌名无法识别。');
      if (used.has(found.id)) throw new Error('同一牌阵不能重复录入「' + found.name + '」。');
      if (selection.orientation !== 'upright' && selection.orientation !== 'reversed') {
        throw new Error('请为「' + position.label + '」选择正位或逆位。');
      }
      used.add(found.id);
      card = found;
      orientation = selection.orientation;
    } else {
      const next = randomIndex(pool.length);
      [card] = pool.splice(next, 1);
      orientation = options.allowReversals !== false && randomIndex(2) === 1 ? 'reversed' : 'upright';
    }
    return { position, card, orientation, meaning: card[orientation] };
  });
  return { mode: manual ? 'manual' : 'drawn', spread, cards: entries, summary: summarize(spreadId, entries) };
}
