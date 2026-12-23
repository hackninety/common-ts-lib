// 《How to Judge a Nativity》各篇的大类、中文篇名与因子标签。
// 校录本（editions/leo.txt）里的键：
//   <行星缩写>-<宫>   行星落某宫；第一宫为「某星上升于十二星座」，第二宫取自「Planets and Money」一节
//   asc-<星座>        第六章讲该星座上升的一节
//   rise-<星座>       第六章讲各行星上升于该星座时容貌的一节
//   其余              各章的总论、宫头星座与判断规则
import { PLANET_ZH, SIGN_ZH, factorKey, houseZh } from './astro.mjs';

export const LEO_PLANETS = { nep: 'neptune', ura: 'uranus', sat: 'saturn', jup: 'jupiter', mar: 'mars', sun: 'sun', ven: 'venus', mer: 'mercury', moo: 'moon' };

/** 宫 → 原书章次 */
const CHAPTER = { 1: '第六章', 2: '第九章', 3: '第十章', 4: '第十一章', 5: '第十二章', 6: '第十三章', 7: '第十四章', 8: '第十五章', 9: '第十六章', 10: '第十七章', 11: '第十八章', 12: '第十九章' };
const groupOf = (house) => `${CHAPTER[house]} · ${houseZh(house)}`;

/** 键 → [所属的宫, 中文篇名] */
const GENERAL = {
  'h1-a': [1, '上升点即上升星座：第一宫总论'],
  'h1-b': [1, '行星临近上升点'],
  'h2-a': [2, '第二宫总论：财富、钱财与世袭地位'],
  'h2-b': [2, '福点与第二宫小结'],
  'h3-a': [3, '第三宫总论：兄弟亲属、短途旅行与心智'],
  'h3-b': [3, '第三宫宫头的十二星座'],
  'h4-a': [4, '第四宫总论：环境、家庭、父母与生命的终结'],
  'h4-b': [4, '第四宫与父母'],
  'h5-a': [5, '第五宫总论：子女、进取、投机、收益与恋爱'],
  'h5-c': [5, '第五宫宫头的十二星座'],
  'h5-b': [5, '第五宫与子女'],
  'h6-a': [6, '第六宫总论：疾病、仆役与工作'],
  'h6-b': [6, '第六宫：饮食与疾病的判断'],
  'h7-a': [7, '第七宫总论：婚姻、合伙与敌人'],
  'h7-b': [7, '判断婚姻的规则'],
  'h7-c': [7, '第七宫：合伙与诉讼'],
  'h7-d': [7, '判断婚姻的规则（续）'],
  'h8-a': [8, '第八宫总论：死亡与梦中意识'],
  'h8-b': [8, '死亡性质与时间的判断'],
  'h9-a': [9, '第九宫总论：哲学与旅行'],
  'h9-b': [9, '第九宫与高层心智'],
  'h10-a': [10, '中天即第十宫总论'],
  'h10-b': [10, '职业与行业'],
  'h11-a': [11, '第十一宫总论：朋友、希望与愿望'],
  'h11-b': [11, '两张星盘之间的友谊'],
  'h12-a': [12, '第十二宫总论：“自我毁灭之宫”'],
};

/** 校录本的键 → { group, title, factors }；不认得的键返回 undefined */
export function leoEntry(key) {
  if (GENERAL[key]) {
    const [house, title] = GENERAL[key];
    return { group: groupOf(house), title, factors: [factorKey.house(house)] };
  }
  if (key === 'ch6-app') return { group: groupOf(1), title: '依上升星座与行星描述容貌：说明', factors: [] };
  if (key === 'gen') return { group: '第六章至第十九章 · 总说', title: '宫、星座与主星的相对分量', factors: [] };
  const [head, tail] = key.split('-');
  if (head === 'asc' && SIGN_ZH[tail]) return { group: '第六章 · 上升星座', title: `上升${SIGN_ZH[tail]}`, factors: [factorKey.rising(tail)] };
  if (head === 'rise' && SIGN_ZH[tail]) return { group: '第六章 · 行星上升与容貌', title: `行星上升于${SIGN_ZH[tail]}时的容貌`, factors: [factorKey.rising(tail)] };
  const planet = LEO_PLANETS[head];
  const house = Number(tail);
  if (!planet || !CHAPTER[house]) return undefined;
  const suffix = { 1: '：上升于十二星座', 2: '：钱财' }[house] ?? '';
  return { group: groupOf(house), title: `${PLANET_ZH[planet]}在${houseZh(house)}${suffix}`, factors: [factorKey.planetInHouse(planet, house)] };
}
