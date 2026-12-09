import { DECK_DATA } from './deck-data.js';
import type {
  TarotCard, TarotOrientation, TarotReading, TarotReadingCard, TarotReadingOptions,
  TarotSource, TarotSpread, TarotSpreadId,
} from './types.js';

export type * from './types.js';

export const TAROT_DECK = 'Rider–Waite–Smith';
const CC_BY = 'https://creativecommons.org/licenses/by/4.0/';
export const TAROT_SOURCES: readonly TarotSource[] = [
  { title: 'Tarovia（SECOND WIND LIMITED）', url: 'https://tarovia.secondwindltd.xyz/', license: 'CC BY 4.0', licenseUrl: CC_BY },
  { title: 'Taro’s Tarot（Known by One, LLC）', url: 'https://tarostarot.com/tarot-card-data', license: 'CC BY 4.0', licenseUrl: CC_BY },
  { title: 'A. E. Waite《The Pictorial Key to the Tarot》', url: 'https://en.wikisource.org/wiki/The_Pictorial_Key_to_the_Tarot', license: '公有领域原作' },
];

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

function summarize(reading: readonly TarotReadingCard[]): string {
  const [current, obstacle, advice] = reading;
  const label = (entry: TarotReadingCard) => '「' + entry.card.name + '」' + (entry.orientation === 'upright' ? '正位' : '逆位');
  if (!obstacle || !advice) return '从' + label(current) + '指出的焦点入手，挑一项能够尝试的行动。' + current.meaning;
  return '以' + label(current) + '观察现状，再核对' + label(obstacle) + '指出的阻力在这件事上如何出现。' +
    '下一步参考' + label(advice) + '。' + advice.meaning;
}

/** 按牌位顺序录入实体牌，或从同一牌组不放回抽取。逆位开关只影响随机抽牌。 */
export function createTarotReading(spreadId: TarotSpreadId, options: TarotReadingOptions = {}): TarotReading {
  if (!Object.hasOwn(TAROT_SPREADS, spreadId)) throw new Error('请选择单张或三张牌阵。');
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
  return { mode: manual ? 'manual' : 'drawn', spread, cards: entries, summary: summarize(entries) };
}
