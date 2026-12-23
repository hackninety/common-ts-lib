// 行星、星座、宫位的固定次序与中文通行译名，以及因子键的拼法。
export const PLANETS = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];
export const SIGNS = ['aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces'];
export const ORDINALS = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];

export const PLANET_ZH = { sun: '太阳', moon: '月亮', mercury: '水星', venus: '金星', mars: '火星', jupiter: '木星', saturn: '土星', uranus: '天王星', neptune: '海王星', pluto: '冥王星' };
export const SIGN_ZH = { aries: '白羊座', taurus: '金牛座', gemini: '双子座', cancer: '巨蟹座', leo: '狮子座', virgo: '处女座', libra: '天秤座', scorpio: '天蝎座', sagittarius: '射手座', capricorn: '摩羯座', aquarius: '水瓶座', pisces: '双鱼座' };
const HOUSE_NUM_ZH = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'];
export const houseZh = (n) => `第${HOUSE_NUM_ZH[n - 1]}宫`;
export const ASPECT_ZH = { conjunction: '合相', parallel: '平行', sextile: '六合', square: '刑', trine: '三合', opposition: '冲' };
/** 原书的相位词 → 因子键的 kind：合相与平行归 conjunction，六合、三合归 harmonious，刑、冲归 hard */
export const ASPECT_KIND = { conjunction: 'conjunction', parallel: 'conjunction', sextile: 'harmonious', trine: 'harmonious', square: 'hard', opposition: 'hard' };
export const KINDS = ['conjunction', 'harmonious', 'hard'];

export const factorKey = {
  planet: (p) => `planet/${p}`,
  sign: (s) => `sign/${s}`,
  house: (n) => `house/${n}`,
  rising: (s) => `rising/${s}`,
  planetInSign: (p, s) => `planet-in-sign/${p}/${s}`,
  planetInHouse: (p, n) => `planet-in-house/${p}/${n}`,
  star: (slug) => `star/${slug}`,
  /** 两星按 PLANETS 的固定次序排列 */
  aspect: (a, b, kind) => {
    const [p1, p2] = [a, b].sort((x, y) => PLANETS.indexOf(x) - PLANETS.indexOf(y));
    return `aspect/${p1}/${p2}/${kind}`;
  },
};

/** 恒星因子里的 slug：现行星名小写、空格换连字符 */
export const isStarSlug = (x) => /^[a-z]+(?:-[a-z]+)*$/.test(x);

/** 因子键是否合乎约定的写法（gen 与测试共用） */
export function isFactorKey(key) {
  const part = key.split('/');
  const p = (x) => PLANETS.includes(x);
  const s = (x) => SIGNS.includes(x);
  const h = (x) => /^(?:[1-9]|1[0-2])$/.test(x);
  switch (part[0]) {
    case 'planet': return part.length === 2 && p(part[1]);
    case 'sign': case 'rising': return part.length === 2 && s(part[1]);
    case 'house': return part.length === 2 && h(part[1]);
    case 'planet-in-sign': return part.length === 3 && p(part[1]) && s(part[2]);
    case 'planet-in-house': return part.length === 3 && p(part[1]) && h(part[2]);
    case 'aspect': return part.length === 4 && p(part[1]) && p(part[2]) && PLANETS.indexOf(part[1]) < PLANETS.indexOf(part[2]) && KINDS.includes(part[3]);
    case 'star': return part.length === 2 && isStarSlug(part[1]);
    default: return false;
  }
}
