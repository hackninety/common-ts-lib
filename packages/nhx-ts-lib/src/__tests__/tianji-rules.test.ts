import { describe, expect, it } from 'vitest';
import { foldChinese } from '../index';
import {
  citeTianjiRule, findTianjiRules, getTianjiRule, getTianjiRules, getTianjiRuleSource, tianjiRuleUrl,
} from '../tianji-rules';

describe('天纪课堂断法清单', () => {
  it('数量上限只接受正整数，筛选后按原顺序截取', async () => {
    for (const limit of [0, -1, 0.5, 1.5, NaN, Infinity]) {
      expect(await findTianjiRules({ query: '官禄', limit })).toEqual([]);
    }
    const all = await findTianjiRules({ query: '官祿' });
    expect(all.length).toBeGreaterThan(2);
    expect(await findTianjiRules({ query: '官禄', limit: 2 })).toEqual(all.slice(0, 2));
  });

  it('保留摘录位置的繁简转换不删除空格、标点和表情', () => {
    expect(foldChinese('📖 A-1「官祿」 天馬。')).toBe('📖 A-1「官禄」 天马。');
  });

  it('来源固定在一个上游提交，逐集记文件校验，条数对得上', async () => {
    const source = getTianjiRuleSource();
    expect(source.revision).toBe('2b746f283a437d10b30c2e40f10257d13fdbadc2');
    expect(source.license.notes).toBe('CC BY 4.0');
    expect(source.license.quotes).toContain('CC BY-NC-SA 4.0');
    expect(source.provenanceNote).toContain('没有人工逐条核对');
    expect(source.episodes).toHaveLength(17);
    for (const episode of source.episodes) {
      expect(episode.sha256).toMatch(/^[0-9a-f]{64}$/);
      expect(episode.listed).toBe(episode.rule + episode.conduct + episode.caseSpecific);
    }
    expect(source.counts).toEqual({ episodes: 17, listed: 1374, rules: 668, conduct: 174, caseSpecificSkipped: 532 });
    const rules = await getTianjiRules();
    expect(rules).toHaveLength(842);
    expect(new Set(rules.map((rule) => rule.id)).size).toBe(842);
    for (const episode of source.episodes) {
      const own = rules.filter((rule) => rule.episode === episode.episode);
      expect(own.filter((rule) => rule.category === 'rule')).toHaveLength(episode.rule);
      expect(own.filter((rule) => rule.category === 'conduct')).toHaveLength(episode.conduct);
    }
  });

  it('每条有转述、原话、时间码；命例专属断语不在其中', async () => {
    const rules = await getTianjiRules();
    for (const rule of rules) {
      expect(rule.id).toBe(`${rule.episode}-${String(rule.seq).padStart(3, '0')}`);
      expect(rule.text.length).toBeGreaterThan(0);
      expect(rule.quote.length).toBeGreaterThan(0);
      expect(rule.end).toBeGreaterThanOrEqual(rule.start);
      expect(['通用规则', '处世方法']).toContain(rule.categoryLabel);
    }
    // P09 课堂命例的断语（官禄七杀擎羊、无化权）是命例答案，只在 mingli-cases-ts-lib 的答案层。
    expect(rules.some((rule) => rule.quote.includes('只有七杀跟擎羊'))).toBe(false);
  });

  it('按编号、关键词和星宫标签取条目，回放地址跳到起始秒', async () => {
    const rule = (await getTianjiRule('P05-023'))!;
    expect(rule.text).toContain('孤帝');
    expect(rule.stars).toEqual(['紫微', '左辅', '右弼']);
    expect(rule.category).toBe('rule');
    expect(tianjiRuleUrl(rule)).toBe(`https://www.bilibili.com/video/BV1KJsLekEfA?p=5&t=${rule.start}`);
    expect(citeTianjiRule(rule)).toContain(`P05 ${rule.timecode}`);
    expect(await getTianjiRule('P09-999')).toBeUndefined();

    const zuoxiang = await findTianjiRules({ query: '坐向 田宅' });
    expect(zuoxiang.some((item) => item.id.startsWith('P03-'))).toBe(true);
    expect(zuoxiang.every((item) => item.palaces.includes('田宅'))).toBe(true);
    // 繁体输入折叠后同样命中。
    expect((await findTianjiRules({ query: '孤帝 紫微' })).map((item) => item.id)).toContain('P05-023');
    expect(await findTianjiRules({ query: '房屋的坐向', limit: 1 })).toHaveLength(1);

    const guanlu = await findTianjiRules({ palaces: ['官禄'], stars: ['紫微'] });
    expect(guanlu.length).toBeGreaterThan(0);
    expect(guanlu.every((item) => item.palaces.includes('官禄') && item.stars.includes('紫微'))).toBe(true);
    expect((await findTianjiRules({ category: 'conduct' })).length).toBe(174);
    expect((await findTianjiRules({ episode: 'P48', category: 'rule' })).length).toBe(47);
  });

  it('「紫微斗数」这个术名不当作紫微星；合称拆成各自的星', async () => {
    const rules = await getTianjiRules();
    for (const rule of rules.filter((item) => item.stars.includes('紫微'))) {
      expect(`${rule.text}${rule.quote}`.split('紫微斗数').join('')).toContain('紫微');
    }
    const grouped = rules.find((item) => /昌曲|曲昌/.test(item.text + item.quote) && !/文昌|文曲/.test(item.text + item.quote));
    if (grouped) expect(grouped.stars).toEqual(expect.arrayContaining(['文昌', '文曲']));
  });
});
