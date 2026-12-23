import { STAR_NAMES } from './stars.js';

/**
 * 星盘因子键的写法、规范化与中文说法。
 *
 *   planet/<p>  sign/<s>  house/<n>  rising/<s>
 *   planet-in-sign/<p>/<s>  planet-in-house/<p>/<n>
 *   aspect/<p1>/<p2>/<kind>   两星按 PLANETS 的固定次序；kind 为 conjunction（合相、平行）、harmonious（六合、三合）、hard（刑、冲）
 *   star/<slug>   恒星；slug 为现行星名的小写，空格换成连字符，如 star/deneb-algedi
 */
export const PLANETS = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'] as const;
export const SIGNS = ['aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces'] as const;
export const ASPECT_KINDS = ['conjunction', 'harmonious', 'hard'] as const;

export type Planet = (typeof PLANETS)[number];
export type Sign = (typeof SIGNS)[number];
export type AspectKind = (typeof ASPECT_KINDS)[number];

const PLANET_ZH: Record<string, string> = {
  sun: '太阳', moon: '月亮', mercury: '水星', venus: '金星', mars: '火星', jupiter: '木星', saturn: '土星', uranus: '天王星', neptune: '海王星', pluto: '冥王星',
};
const SIGN_ZH: Record<string, string> = {
  aries: '白羊座', taurus: '金牛座', gemini: '双子座', cancer: '巨蟹座', leo: '狮子座', virgo: '处女座',
  libra: '天秤座', scorpio: '天蝎座', sagittarius: '射手座', capricorn: '摩羯座', aquarius: '水瓶座', pisces: '双鱼座',
};
const HOUSE_ZH = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'];
const KIND_ZH: Record<string, string> = { conjunction: '合相、平行', harmonious: '六合、三合', hard: '刑、冲' };

const isPlanet = (x: string | undefined): x is Planet => (PLANETS as readonly string[]).includes(x ?? '');
const isSign = (x: string | undefined): x is Sign => (SIGNS as readonly string[]).includes(x ?? '');
const isKind = (x: string | undefined): x is AspectKind => (ASPECT_KINDS as readonly string[]).includes(x ?? '');
const isHouse = (x: string | undefined): x is string => /^(?:[1-9]|1[0-2])$/.test(x ?? '');
const isStar = (x: string | undefined): x is string => /^[a-z]+(?:-[a-z]+)*$/.test(x ?? '');

/**
 * 把因子键整理成规范写法：去首尾空白、转小写，相位的两颗星按固定次序排好，恒星名里的空格换成连字符。
 * 写法不合约定的返回 undefined。
 */
export function normalizeFactorKey(key: string): string | undefined {
  const part = key.trim().toLowerCase().split('/');
  const [type, a, b, c] = part;
  switch (type) {
    case 'planet': return part.length === 2 && isPlanet(a) ? `planet/${a}` : undefined;
    case 'sign': case 'rising': return part.length === 2 && isSign(a) ? `${type}/${a}` : undefined;
    case 'house': return part.length === 2 && isHouse(a) ? `house/${a}` : undefined;
    case 'planet-in-sign': return part.length === 3 && isPlanet(a) && isSign(b) ? `planet-in-sign/${a}/${b}` : undefined;
    case 'planet-in-house': return part.length === 3 && isPlanet(a) && isHouse(b) ? `planet-in-house/${a}/${b}` : undefined;
    case 'aspect': {
      if (part.length !== 4 || !isPlanet(a) || !isPlanet(b) || a === b || !isKind(c)) return undefined;
      const [p1, p2] = PLANETS.indexOf(a) < PLANETS.indexOf(b) ? [a, b] : [b, a];
      return `aspect/${p1}/${p2}/${c}`;
    }
    case 'star': {
      const slug = a?.trim().replace(/[\s_]+/g, '-');
      return part.length === 2 && isStar(slug) ? `star/${slug}` : undefined;
    }
    default: return undefined;
  }
}

/** 因子键的中文说法，如 `planet-in-house/saturn/7` →「土星在第七宫」，`star/regulus` →「恒星轩辕十四（Regulus）」；写法不合约定的返回 undefined */
export function factorLabel(key: string): string | undefined {
  const normalized = normalizeFactorKey(key);
  if (!normalized) return undefined;
  const [type, a, b, c] = normalized.split('/') as [string, string, string, string];
  const house = (n: string) => `第${HOUSE_ZH[Number(n) - 1]}宫`;
  switch (type) {
    case 'planet': return PLANET_ZH[a];
    case 'sign': return SIGN_ZH[a];
    case 'house': return house(a);
    case 'rising': return `上升${SIGN_ZH[a]}`;
    case 'planet-in-sign': return `${PLANET_ZH[a]}在${SIGN_ZH[b]}`;
    case 'planet-in-house': return `${PLANET_ZH[a]}在${house(b)}`;
    case 'star': {
      const star = STAR_NAMES[a];
      return star ? `恒星${star[0]}（${star[1]}）` : `恒星 ${a.split('-').map((w) => w[0]!.toUpperCase() + w.slice(1)).join(' ')}`;
    }
    default: return `${PLANET_ZH[a]}与${PLANET_ZH[b]}：${KIND_ZH[c]}`;
  }
}
