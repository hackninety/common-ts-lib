import assert from 'node:assert/strict';
import test from 'node:test';
import {
  TAROT_SOURCES, TAROT_SPREADS, tarotArtwork,
  createTarotReading,
  getTarotCard,
  listTarotCards,
  tarotCardMarkdown,
} from '../dist/index.js';

test('七十八张牌、五个分组和两种牌义完整', () => {
  const cards = listTarotCards();
  assert.equal(cards.length, 78);
  assert.equal(new Set(cards.map(card => card.id)).size, 78);
  const counts = new Map();
  for (const card of cards) {
    const group = card.suit ?? card.arcana;
    counts.set(group, (counts.get(group) ?? 0) + 1);
    for (const field of ['name', 'nameEn', 'imagery', 'overview', 'upright', 'reversed']) {
      assert.ok(card[field].trim(), card.id + ': ' + field);
    }
    assert.notEqual(card.upright, card.reversed, card.id);
    assert.equal(getTarotCard(card.name), card);
    assert.equal(getTarotCard(card.nameEn), card);
    assert.equal(getTarotCard(card.id), card);
    for (const alias of card.aliases) assert.equal(getTarotCard(alias), card, alias);
    assert.ok(card.sourceUrl.startsWith('https://'));
  }
  assert.deepEqual(Object.fromEntries(counts), { major: 22, wands: 14, cups: 14, swords: 14, pentacles: 14 });
  assert.equal(getTarotCard('力量').number, 8);
  assert.equal(getTarotCard('正义').number, 11);
});

test('稳定牌号、英文名和常用简繁别名指向同一张牌', () => {
  const group = ['星币国王', '金幣國王', '錢幣國王', 'King of Pentacles', ' KING-OF-PENTACLES '];
  for (const alias of group) assert.equal(getTarotCard(alias)?.id, 'king-of-pentacles');
  assert.equal(getTarotCard('愚者')?.id, 'the-fool');
  assert.equal(getTarotCard('權杖A')?.id, 'ace-of-wands');
  assert.equal(getTarotCard('权杖王牌')?.id, 'ace-of-wands');
  assert.equal(getTarotCard('权杖王')?.id, 'king-of-wands');
  assert.equal(getTarotCard('愚者牌')?.id, 'the-fool');
  assert.equal(getTarotCard('祭司長')?.id, 'the-hierophant');
  assert.equal(getTarotCard('權杖隨從')?.id, 'page-of-wands');
  assert.equal(getTarotCard('聖盃國王')?.id, 'king-of-cups');
  assert.equal(getTarotCard('「寶劍３」')?.id, 'three-of-swords');
  assert.equal(getTarotCard('火星国王'), undefined);
});

test('三张手动录入保留顺序和方向，返回逐位与综合牌义', () => {
  const cards = [
    { card: '愚人', orientation: 'upright' },
    { card: '正義', orientation: 'reversed' },
    { card: '金幣國王', orientation: 'upright' },
  ];
  const reading = createTarotReading('three', { cards, allowReversals: false });
  assert.equal(reading.mode, 'manual');
  assert.deepEqual(reading.cards.map(entry => entry.position.label), ['现状', '阻碍', '建议']);
  assert.deepEqual(reading.cards.map(entry => entry.card.id), ['the-fool','justice','king-of-pentacles']);
  assert.deepEqual(reading.cards.map(entry => entry.orientation), cards.map(entry => entry.orientation));
  assert.equal(reading.cards[1].meaning, reading.cards[1].card.reversed);
  assert.match(reading.summary, /正义/);
});

test('随机三张不放回，可关闭随机逆位', () => {
  for (let i = 0; i < 25; i++) {
    const reading = createTarotReading('three', { allowReversals: false });
    assert.equal(reading.mode, 'drawn');
    assert.equal(reading.cards.length, 3);
    assert.equal(new Set(reading.cards.map(entry => entry.card.id)).size, 3);
    assert.ok(reading.cards.every(entry => entry.orientation === 'upright'));
  }
});

test('错误牌阵、牌数、牌名、正逆位和同牌不同别名均被拒绝', () => {
  const fool = { card: '愚人', orientation: 'upright' };
  assert.throws(() => createTarotReading('other'), /牌阵/);
  assert.throws(() => createTarotReading('single', { cards: [] }), /张/);
  assert.throws(() => createTarotReading('single', { cards: [{card: '火星国王', orientation: 'upright'}] }), /牌名/);
  assert.throws(() => createTarotReading('single', { cards: [{...fool, orientation: '???'}] }), /正位.*逆位/);
  assert.throws(() => createTarotReading('three', { cards: [fool, {...fool, card: '愚者'}, {...fool, card: '力量'}] }), /重复/);
});

test('词条同时供阅读和索引，含首选名、别名、来源及两种牌义', () => {
  const card = getTarotCard('King of Pentacles');
  const markdown = tarotCardMarkdown(card);
  for (const text of [card.name, card.nameEn, '金币国王', '钱币国王', card.upright, card.reversed, card.sourceUrl]) {
    assert.ok(markdown.includes(text), text);
  }
  for (const source of TAROT_SOURCES) assert.ok(markdown.includes(source.url), source.title);
});

test('共享牌阵按定义抽牌与手录，每个位置都按实际牌位解读', () => {
  const sizes = { single:1, three:3, timeline:3, five:5, ten:10, 'celtic-cross':10, relationship:5, choice:5, career:5, week:7, horseshoe:7 };
  assert.deepEqual(Object.keys(TAROT_SPREADS), Object.keys(sizes));
  for (const [id, count] of Object.entries(sizes)) {
    const result = createTarotReading(id, { allowReversals:false });
    assert.equal(result.spread.id, id);
    assert.equal(result.cards.length, count);
    assert.equal(new Set(result.cards.map(c => c.position.id)).size, count);
    assert.equal(new Set(result.cards.map(c => c.card.id)).size, count);
    assert(result.cards.every(c => c.orientation === 'upright'));
    const cards = result.cards.map(c => ({card:c.card.id, orientation:'reversed'}));
    const copy = createTarotReading(id, {cards, allowReversals:false});
    assert.deepEqual(copy.cards.map(c => c.card.id), cards.map(c => c.card));
    assert(copy.cards.every(c => c.meaning === c.card.reversed));
    if (!['single','three'].includes(id)) {
      for (const c of copy.cards) assert(copy.summary.includes(c.position.label));
    }
    assert.throws(() => createTarotReading(id, {cards:cards.slice(1)}), /张/);
    if (count > 1) assert.throws(() => createTarotReading(id, {cards:cards.fill(cards[0])}), /重复/);
  }
});

test('78 张牌图与来源逐张对应', () => {
  const art = listTarotCards().map(tarotArtwork);
  assert.equal(new Set(art.map(item => item.imageSourceUrl)).size, 78);
  for (const card of listTarotCards()) {
    const source = tarotArtwork(card);
    assert.equal(source.imageUrl, 'https://mcp.0x7c.cc/assets/tarot/rws-pam-a-v1/' + card.id + '.jpg');
    assert.match(source.imageSourceUrl, /\.jpg$/);
  }
});
