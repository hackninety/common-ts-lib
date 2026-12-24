import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getEntries, getEntry, searchEntries } from '../dist/index.js';

const split = text => text.split(/\n{2,}/);
const markers = text => (text.replace(/Footnote (\d+):/g, '[$1]').match(/\[\d+\]|[Α-ω♈-♓☉☽☾☿♀♂♃♄♅♆]|```/gu) ?? []).sort();

test('占星四书的脚注号、希腊原字、算式分隔和星体符号保留在对应段', async () => {
  for (const { id } of getEntries('tetrabiblos')) {
    const { content, translation } = await getEntry('tetrabiblos', id);
    const zh = split(translation);
    split(content).forEach((paragraph, i) => {
      assert.deepEqual(markers(zh[i]), markers(paragraph), 'tetrabiblos/' + id + ' 段 ' + (i + 1));
    });
  }
});

// 首先确认英文所在段，避免同篇其他段落恰好包含被测词而掩盖漏译。
for (const [path, paragraph, original, expected] of [
  ['mos/015', 23, /Teachings tell us/, /据1918年版补译.*形体随后再进化.*后生创造/],
  ['mos/493', 3, /horoscope will/, /推运.*命运之钟.*本命盘.*倾向.*何时应验/],
  ['mos/508', 11, /femur, ileum/, /回肠.*ileum.*ilium.*髂骨/],
  ['mos/512', 3, /with the Pleiades and afflicted by/, /与昴星团同度，又受土星、火星、天王星或海王星所克/],
  ['mos/539', 2, /Virgo 16-20/, /处女座16度20分/],
  ['mos/539', 6, /hill and star climbing/, /爬坡和上楼梯.*1918年版/],
  ['mos/546', 3, /legs and neck commenced to grow stiff/, /腿部和颈部的关节.*开始发僵/],
  ['robson/118', 7, /mid-heaven of Liverpool/, /利物浦中天/],
  ['robson/118', 8, /zenith point/, /天顶点/],
  ['sepharial/16', 14, /sources of gain/, /获利来源/],
  ['sepharial/29', 13, /minor planets Venus and Mercury/, /内行星金星和水星/],
  ['tetrabiblos/37', 2, /more than two/, /超过两颗/],
  ['tetrabiblos/61', 22, /\[206\]/, /与女子和男子交合/],
  ['tetrabiblos/61', 27, /\[207\]/, /对男子却动情而善妒/],
  ['tetrabiblos/61', 28, /\[208\]/, /败坏少年的人/],
  ['tetrabiblos/65', 5, /whole orb of light/, /光照范围（相位容许度以内）/],
]) {
  test(path + ' 第 ' + paragraph + ' 段 ' + original.source, async () => {
    const [book, id] = path.split('/');
    const { content, translation } = await getEntry(book, id);
    assert.match(split(content)[paragraph - 1], original);
    assert.match(split(translation)[paragraph - 1], expected);
  });
}

test('可按修订后的术语检索译文', async () => {
  const query = '内行星金星和水星';
  const { items } = await searchEntries(query, { book: 'sepharial', scope: 'text' });
  assert.ok(items.some(item => item.path === 'sepharial/29' && item.matchedIn === 'translation' && item.excerpt.includes(query)));
});
