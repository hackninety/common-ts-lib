import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as lib from '../dist/index.js';
import { buildTopics } from '../scripts/topics.mjs';

test('主题键双向可查，每项的适用条件能回到相应原文段', async () => {
  const docs = lib.getDocsManifest();
  assert.ok(docs.find(d => d.path === 'tetrabiblos/18').topics?.includes('topic/aspects'));
  const topics = lib.listTopics();
  const keys = topics.map(t => t.key);
  assert.equal(new Set(keys).size, keys.length);
  for (const { key, label, count } of topics) {
    assert.match(key, /^topic\/[a-z]+(?:-[a-z]+)*$/);
    assert.ok(label && count > 0, key);
    const hits = lib.findByTopic(key);
    assert.equal(hits.length, count);
    assert.deepEqual(hits.map(h => h.path), docs.filter(d => d.topics.includes(key)).map(d => d.path), key);
    for (const hit of hits) {
      const { bookId, entryId, path, paragraph, scope, condition } = hit;
      const e = await lib.getEntry(bookId, entryId);
      assert.ok(e.topics.includes(key), path);
      assert.ok(['general', 'natal', 'mundane', 'synastry', 'direction', 'transit', 'return'].includes(scope), path);
      assert.match(condition, /[\u4e00-\u9fff]/, path);
      const original = e.content.split(/\n{2,}/)[paragraph - 1];
      assert.ok(original && original.includes(hit.anchor), path);
      assert.ok(e.translation.split(/\n{2,}/)[paragraph - 1]?.trim(), path);
    }
  }
  for (const d of docs) {
    for (const key of d.topics) assert.ok(keys.includes(key), d.path);
    if (/^(Book (I|II|III|IV)$|第.部 )/.test(d.group) && ['tetrabiblos', 'sepharial'].includes(d.bookId)) {
      assert.ok(d.topics.length, d.path);
    }
  }
});

test('宫主不混同入庙，泛论不填补空缺的星盘因子', () => {
  assert.ok(lib.getEntryMeta('sepharial', '19').topics?.includes('topic/house-rulers'));
  const houses = lib.findByTopic(' TOPIC/HOUSE-RULERS ');
  assert.deepEqual(houses, lib.findByTopic('house-rulers'));
  const seventh = houses.find(h => h.path === 'sepharial/19');
  assert.equal(seventh.paragraph, 14);
  assert.match(seventh.condition, /第七宫/);
  assert.equal(houses.some(h => h.path === 'tetrabiblos/22'), false);
  assert.ok(lib.findByTopic('domicile').some(h => h.path === 'tetrabiblos/22'));
  for (const key of ['topic/', 'topic/no-such-topic', 'topic/returns/extra', 'house/7', 'constructor', '__proto__', '']) {
    assert.deepEqual(lib.findByTopic(key), [], key);
  }
  assert.deepEqual(lib.findByFactor('topic/aspects'), []);
  assert.deepEqual(lib.findByFactor('aspect/sun/pluto/hard'), []);
  assert.deepEqual(lib.findByFactor('planet-in-house/saturn/7').map(h => h.path), ['mos/231', 'leo/096']);
});

test('定位书中真正的用法，区分本命、二人比较、世俗、推运、行运和返照', () => {
  assert.ok(lib.getEntryMeta('sepharial', '30').topics?.includes('topic/returns'));
  for (const [key, path, scope, paragraph] of [
    ['aspects', 'tetrabiblos/18', 'general', 2],
    ['aspects', 'sepharial/06', 'general', 1],
    ['judgment', 'tetrabiblos/47', 'natal', 7],
    ['judgment', 'sepharial/26', 'natal', 2],
    ['faces', 'tetrabiblos/28', 'general', 2],
    ['triplicity', 'tetrabiblos/23', 'general', 3],
    ['fortune', 'tetrabiblos/56', 'natal', 2],
    ['synastry', 'tetrabiblos/69', 'synastry', 2],
    ['eclipses', 'tetrabiblos/36', 'mundane', 2],
    ['directions', 'sepharial/24', 'direction', 1],
    ['transits', 'sepharial/25', 'transit', 2],
    ['returns', 'sepharial/30', 'return', 3],
    ['lunar-return', 'sepharial/30', 'return', 8],
    ['synodic-return', 'sepharial/30', 'return', 12],
  ]) {
    const hit = lib.findByTopic(key).find(h => h.path === path);
    assert.equal(hit?.paragraph, paragraph, key);
    assert.equal(hit?.scope, scope, key);
  }
  assert.match(lib.findByTopic('faces')[0].condition, /十度/);
});

test('补译篇目的恒星、行星、交点单位与数表逐项核对', async () => {
  for (const [path, terms] of [
    ['mos/498', /天王星在出生时受克/], ['mos/516', /天王星在摩羯座/],
    ['mos/524', /50分钟的时间相当于约\s*3\s*角分/], ['mos/534', /月亮与心宿二合相/],
    ['robson/005', /7° 30′.*5° 30′.*3° 40′.*1° 30′/],
    ['robson/119', /心宿二（Antares）/], ['sepharial/13', /基本星座.*白羊座、巨蟹座、天秤座和摩羯座/],
  ]) assert.match((await lib.getEntry(...path.split('/'))).translation, terms, path);
  const e = await lib.getEntry('sepharial', '29');
  const table = text => text.split(/\n{2,}/)[15].match(/\d+/g);
  assert.deepEqual(table(e.translation), table(e.content));
  const weather = await lib.getEntry('robson', '119');
  const lines = text => text.split(/\n{2,}/).map(p => p.split('\n').length);
  assert.deepEqual(lines(weather.translation), lines(weather.content));
});

test('关键章节带有独立署名的逐段中文译文，原注和数据表保留', async () => {
  for (const [book, ids] of [
    ['tetrabiblos', ['09', '18', '22', '23', '24', '25', '26', '28', '29', '47']],
    ['sepharial', ['04', '05', '06', '12', '19', '20', '25', '26']],
  ]) {
    for (const id of ids) {
      const e = await lib.getEntry(book, id);
      assert.ok(e.translated && e.translation, book + '/' + id);
      assert.deepEqual(e.translation.match(/\[\d+\]/g), e.content.match(/\[\d+\]/g), id);
      assert.match(await lib.getDocMarkdown(book + '/' + id, { lang: 'zh' }), /## 中文译文（AI 译，.*OpenAI/);
      assert.doesNotMatch(await lib.getDocMarkdown(book + '/' + id, { lang: 'en' }), /中文译文/);
    }
  }
  const result = await lib.searchEntries('定位星', { book: 'sepharial', scope: 'text' });
  assert.ok(result.items.some(e => e.path === 'sepharial/19' && e.matchedIn === 'translation'));
  assert.match((await lib.getEntry('tetrabiblos', '23')).translation, /白羊座、狮子座和射手座/);
});

test('两张界表按英译本保留各行列、异文和度数，尊贵取法须按作者区分', async () => {
  const cells = text => text.split('\n').filter(row => row.includes('|')).map(row =>
    row.split('|').map(cell => cell.trim()).map(value => /[a-z\u4e00-\u9fff]/i.test(value) ? '*' : value));
  for (const id of ['25', '26']) {
    const e = await lib.getEntry('tetrabiblos', id);
    assert.ok(cells(e.content).length > 10);
    assert.deepEqual(cells(e.translation), cells(e.content), id);
  }
  const seph = lib.findByTopic('dignities').find(h => h.path === 'sepharial/04');
  assert.equal(seph?.paragraph, 30);
  assert.match(seph.condition, /fall/);
  assert.equal(lib.findByTopic('eclipses').find(h => h.path === 'sepharial/25')?.paragraph, 5);
});

test('译文覆盖校时、福点、行运和返照原章，段落与脚注不串篇', async () => {
  for (const [path, term] of [
    ['tetrabiblos/46', /出生/], ['tetrabiblos/56', /福点/], ['tetrabiblos/64', /福点/],
    ['tetrabiblos/36', /交食|日月食|食分/], ['sepharial/03', /太阳/],
    ['sepharial/10', /行星/], ['sepharial/30', /太阳返照/],
  ]) {
    const e = await lib.getEntry(...path.split('/'));
    assert.match(e.translation ?? '', term, path);
  }
  for (const id of ['tetrabiblos', 'sepharial']) {
    for (const meta of lib.getEntries(id).filter(e => e.translated)) {
      const e = await lib.getEntry(id, meta.id);
      const paragraphs = e.content.split(/\n{2,}/);
      for (const [i, text] of e.translation.split(/\n{2,}/).entries()) {
        // 英文第 74 篇的注 293 用 Footnote 293: 起行，译文按全书惯例标作 [293]。
        const original = paragraphs[i].replace(/^Footnote (\d+):/, '[$1]');
        assert.deepEqual(text.match(/\[\d+\]/g), original.match(/\[\d+\]/g), id + '/' + e.id);
        assert.ok(text.trim(), id + '/' + e.id);
      }
    }
  }
});

test('重建主题索引时拒绝已无法唯一定位的英文锚点', async () => {
  const e = await lib.getEntry('tetrabiblos', '01');
  for (const bad of ['another text', e.content + '\n\n' + e.content]) {
    const sources = new Map([['tetrabiblos/01', { content: bad, topics: [] }]]);
    assert.throws(() => buildTopics(sources), /tetrabiblos\/01.*应定位一段原文/);
  }
});

test('两书基础章与双盘比较的中文层可用，历表保留原始度数和星座符号', async () => {
  for (const [bookId, first, last] of [['sepharial', 3, 12], ['tetrabiblos', 6, 29]]) {
    for (let n = first; n <= last; n++) {
      const e = await lib.getEntry(bookId, String(n).padStart(2, '0'));
      assert.ok(e.translation, bookId + '/' + e.id);
    }
  }
  for (const id of ['09', '10']) {
    const e = await lib.getEntry('sepharial', id);
    const tokens = t => t.split(/\n{2,}/)[2].match(/\d+|[♈-♓☉☽☿♀♂♃♄♅♆]/gu);
    assert.deepEqual(tokens(e.translation), tokens(e.content), id);
  }
  for (const hit of lib.findByTopic('synastry')) {
    const e = await lib.getEntry(hit.bookId, hit.entryId);
    assert.match(e.translation?.split(/\n{2,}/)[hit.paragraph - 1] ?? '', /星盘|本命盘/, hit.path);
  }
});

test('四卷导读、次限与所有宫主案例都能取到对应中文段落', async () => {
  for (const id of ['03', '30', '44', '63']) {
    const e = await lib.getEntry('tetrabiblos', id);
    assert.match(e.translation ?? '', /预测|本命|际遇/, id);
  }
  for (const hit of lib.findByTopic('house-rulers')) {
    const e = await lib.getEntry(hit.bookId, hit.entryId);
    assert.match(e.translation?.split(/\n{2,}/)[hit.paragraph - 1] ?? '', /宫主|主星|掌管|守护/, hit.path);
  }
  const hit = lib.findByTopic('secondary-progressions').find(h => h.path === 'sepharial/24');
  assert.equal(hit?.scope, 'direction');
  assert.equal(hit?.paragraph, 15);
  const e = await lib.getEntry(hit.bookId, hit.entryId);
  assert.match(e.translation.split(/\n{2,}/)[14], /次限/);
});
