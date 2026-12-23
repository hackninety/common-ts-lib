import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import {
  PLANETS, SIGNS, factorLabel, findByFactor, foldText, getBook, getBooks, getCatalog, getDocMarkdown, getDocsManifest,
  getEntries, getEntry, getEntryMeta, listFactors, normalizeFactorKey, searchEntries,
} from '../dist/index.js';
import { STAR_NAMES } from '../dist/stars.js';
import { isFactorKey } from '../scripts/astro.mjs';
import { parseEdition, verifyEdition } from '../scripts/editions.mjs';
import { ROBSON_STARS } from '../scripts/robson-titles.mjs';
import { fingerprint, loadTranslations } from '../scripts/translations.mjs';

const NINE = PLANETS.slice(0, 9);

test('总表、书目与篇数', () => {
  const catalog = getCatalog();
  assert.equal(catalog.corpus, 'xpdj');
  assert.equal(catalog.system, 'astrology');
  assert.equal(catalog.sources.length, 19);
  for (const s of catalog.sources) {
    assert.match(s.url, /^https:\/\/(www\.rosicrucian\.com|archive\.org|web\.archive\.org|www\.gutenberg\.org)\//);
    assert.match(s.retrievedAt, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(s.sha256, /^[a-f0-9]{64}$/);
  }
  assert.doesNotMatch(catalog.rights, /须核对|须确认/);
  const books = getBooks();
  assert.deepEqual(books.map((b) => b.id), ['mos', 'tetrabiblos', 'sepharial', 'robson', 'leo']);
  assert.equal(books.length, catalog.totals.books);
  assert.equal(books.reduce((sum, b) => sum + b.entryCount, 0), catalog.totals.entries);
  assert.equal(getBook('mos')?.entryCount, 548);
  assert.equal(catalog.totals.translated, 933);
  for (const book of books) {
    assert.equal(book.translation.entries, book.entryCount);
    assert.equal(book.translation.language, 'zh-Hans');
    for (const meta of getEntries(book.id)) {
      assert.ok(meta.translated && meta.translationBy && book.translation.by.includes(meta.translationBy), book.id + '/' + meta.id);
    }
  }
  for (const id of ['tetrabiblos', 'sepharial']) {
    assert.equal(getBook(id)?.translation?.entries, getEntries(id).filter(e => e.translated).length);
    assert.match(getBook(id).translation.by, /OpenAI/);
  }
  assert.equal(getBook('tetrabiblos')?.entryCount, 76);
  assert.equal(getBook('sepharial')?.entryCount, 30);
  assert.equal(getBook('robson')?.entryCount, 119);
  assert.match(getBook('robson').translation.by, /Anthropic.*OpenAI|OpenAI.*Anthropic/);
  assert.equal(getBook('leo')?.entryCount, 160);
  assert.deepEqual(getBook('leo')?.translation, { language: 'zh-Hans', by: 'Claude（Anthropic，claude-opus-5-6）', entries: 160 });
  for (const b of books) {
    assert.equal(b.language, 'en');
    assert.ok(b.notes.length > 0 && b.summary && b.edition);
    assert.ok(b.notes.every((note) => !note.includes('@@')), b.id);
    assert.ok(!('file' in b) && !('entries' in b) && !('translationFile' in b));
  }
  const collation = getBook('mos').collation;
  assert.equal(collation.threshold, 0.85);
  assert.equal(collation.kept + collation.dropped, collation.paragraphs);
  assert.ok(collation.kept / collation.paragraphs > 0.95);
  assert.equal(getBook('nope'), undefined);
});

test('篇目与正文一一对应，正文没有网页残留', async () => {
  const manifest = getDocsManifest();
  assert.equal(manifest.length, getCatalog().totals.entries);
  assert.equal(new Set(manifest.map((d) => d.path)).size, manifest.length);
  for (const book of getBooks()) {
    for (const meta of getEntries(book.id)) {
      const where = `${book.id}/${meta.id}`;
      const entry = await getEntry(book.id, meta.id);
      assert.ok(entry && entry.content.length > 0, where);
      assert.equal(Array.from(entry.content).length, meta.chars, where);
      assert.ok(meta.title && meta.titleOriginal, where);
      assert.match(meta.sourceUrl, /^https:\/\/(www\.rosicrucian\.com\/mos\/moseng\d\d\.htm|www\.gutenberg\.org\/ebooks\/\d+|archive\.org\/details\/messageofstarses00heiniala\/page\/\d+|archive\.org\/details\/(?:in\.ernet\.dli\.2015\.128091|howtojudgenativi00leoa)\/page\/n\d+\/mode\/1up$)/, where);
      assert.doesNotMatch(entry.content, /<\/?[a-z][^>]*>|&nbsp;|&amp;|&quot;/i, where);
      assert.doesNotMatch(entry.content, /Project Gutenberg|Click here to|Continued on next page/i, where);
      assert.doesNotMatch(entry.content, /\[\[p\d+\]\]|^## /m, where); // 校录本的换页标记与标题行不入库
      assert.equal(entry.content, entry.content.trim(), where);
      for (const key of meta.factors) assert.ok(isFactorKey(key), `${where} ${key}`);
      assert.equal(meta.translated, entry.translation !== undefined, where);
    }
  }
  assert.equal(await getEntry('mos', '9999'), undefined);
  assert.equal(await getEntry('nope', '01'), undefined);
  assert.equal(getEntryMeta('mos', '001').titleOriginal, 'EVOLUTION AS SHOWN IN THE ZODIAC');
});

test('因子索引：落座、落宫、相位都落到《The Message of the Stars》的对应条目', async () => {
  const cases = [
    ['planet-in-sign/venus/aries', '金星在白羊座', /^Venus in Aries\b/],
    ['planet-in-house/saturn/7', '土星在第七宫', /^Saturn in the Seventh House\b/],
  ];
  for (const [key, title, lead] of cases) {
    const hits = findByFactor(key).filter((h) => h.bookId === 'mos');
    assert.equal(hits.length, 1, key);
    assert.equal(hits[0].title, title);
    assert.equal(hits[0].path, `mos/${hits[0].entryId}`);
    assert.match((await getEntry('mos', hits[0].entryId)).content, lead);
  }
  const hard = findByFactor('aspect/sun/moon/hard').filter((h) => h.bookId === 'mos');
  assert.ok(hard.length >= 1);
  for (const h of hard) {
    const entry = await getEntry('mos', h.entryId);
    assert.match(entry.content, /\b(square|opposition)\b/i);
    assert.match(entry.content, /\bSun\b/);
    assert.match(entry.content, /\bMoon\b/);
    assert.match(entry.titleOriginal, /square|opposition/i);
  }
  // 键不分大小写，两星写反了也认；写法不对或库里没有的给空数组
  assert.deepEqual(findByFactor(' Aspect/Moon/Sun/HARD '), findByFactor('aspect/sun/moon/hard'));
  assert.equal(normalizeFactorKey('aspect/moon/sun/hard'), 'aspect/sun/moon/hard');
  assert.deepEqual(findByFactor('planet-in-sign/venus/ophiuchus'), []);
  assert.deepEqual(findByFactor('planet-in-house/saturn/13'), []);
  assert.deepEqual(findByFactor('planet-in-sign/pluto/aries'), []);
  assert.equal(factorLabel('planet-in-house/saturn/7'), '土星在第七宫');
  assert.equal(factorLabel('aspect/sun/moon/hard'), '太阳与月亮：刑、冲');
  assert.equal(factorLabel('rising/leo'), '上升狮子座');
});

test('《The Message of the Stars》九星的宫、座、相位覆盖', () => {
  const missing = [];
  for (const p of NINE) {
    for (let n = 1; n <= 12; n++) if (findByFactor(`planet-in-house/${p}/${n}`).filter((h) => h.bookId === 'mos').length !== 1) missing.push(`planet-in-house/${p}/${n}`);
    for (const s of SIGNS) if (findByFactor(`planet-in-sign/${p}/${s}`).filter((h) => h.bookId === 'mos').length !== 1) missing.push(`planet-in-sign/${p}/${s}`);
  }
  assert.deepEqual(missing, []);
  // 太阳在天蝎座：网站本与 1918 年版文字不同，录的是 1918 年版原文
  assert.match(getEntryMeta('mos', findByFactor('planet-in-sign/sun/scorpio')[0].entryId).sourceUrl, /^https:\/\/archive\.org\/details\/messageofstarses00heiniala\/page\/154/);
  // 三十六对行星都有相位条目；原书没有的只有这五条
  const absent = [];
  for (let i = 0; i < NINE.length; i++) {
    for (let j = i + 1; j < NINE.length; j++) {
      for (const kind of ['conjunction', 'harmonious', 'hard']) if (!findByFactor(`aspect/${NINE[i]}/${NINE[j]}/${kind}`).length) absent.push(`${NINE[i]}/${NINE[j]}/${kind}`);
    }
  }
  assert.deepEqual(absent, ['sun/mercury/harmonious', 'sun/mercury/hard', 'sun/venus/harmonious', 'sun/venus/hard', 'mercury/venus/hard']);
  assert.equal(listFactors('planet-in-house/').length, 108);
  assert.equal(listFactors('planet-in-sign/').length, 108);
  assert.equal(listFactors('planet-in-sign/venus/').length, 12);
  assert.equal(listFactors('rising/').length, 12);
  const all = listFactors();
  assert.equal(all.length, getCatalog().totals.factors);
  for (const f of all) assert.ok(f.count >= 1 && f.label && isFactorKey(f.key), f.key);
  // 相位键的两颗星次序固定
  for (const f of listFactors('aspect/')) {
    const [, p1, p2] = f.key.split('/');
    assert.ok(PLANETS.indexOf(p1) < PLANETS.indexOf(p2), f.key);
  }
  // 行星章每条恰好一个落宫或落座键，篇名与键一致
  for (const e of getEntries('mos')) {
    if (/ · 十二宫$/.test(e.group)) assert.match(e.factors.join(), /^planet-in-house\/[a-z]+\/\d+$/, e.title);
    if (/ · 十二星座$/.test(e.group)) assert.match(e.factors.join(), /^planet-in-sign\/[a-z]+\/[a-z]+$/, e.title);
    if (e.factors.length === 1 && /^planet-in-/.test(e.factors[0])) assert.equal(e.title, factorLabel(e.factors[0]), e.id);
  }
});

test('Tetrabiblos 与 Sepharial 的分篇', async () => {
  const tetra = getEntries('tetrabiblos');
  assert.deepEqual([...new Set(tetra.map((e) => e.group))], ['Preface', 'Book I', 'Book II', 'Book III', 'Book IV', 'Appendix']);
  assert.deepEqual(['Book I', 'Book II', 'Book III', 'Book IV'].map((g) => tetra.filter((e) => e.group === g).length), [27, 14, 19, 10]);
  const orbs = tetra.find((e) => e.titleOriginal === 'Book I, Chapter IV: THE INFLUENCES OF THE PLANETARY ORBS');
  assert.equal(orbs.title, '卷一 第四章 行星天体的影响');
  assert.ok(findByFactor('planet/saturn').some((h) => h.bookId === 'tetrabiblos' && h.entryId === orbs.id));
  const orbsText = (await getEntry('tetrabiblos', orbs.id)).content;
  assert.match(orbsText, /^The Sun\[29\] is found to produce heat and moderate dryness/);
  assert.match(orbsText, /^\[29\] /m); // 译者脚注照原位置保留
  const last = await getEntry('tetrabiblos', tetra.at(-1).id);
  assert.doesNotMatch(last.content, /FINIS|THE END/);
  const seph = getEntries('sepharial');
  assert.equal(seph.filter((e) => e.group !== '卷首').length, 28);
  const houses = seph.find((e) => e.titleOriginal.endsWith('THE CELESTIAL HOUSES'));
  assert.equal(houses.factors.length, 12);
  assert.match((await getEntry('sepharial', houses.id)).content, /The Seventh House has dominion over marriage/);
});

test('恒星因子：Robson 的星名条目', async () => {
  const stars = listFactors('star/');
  assert.equal(stars.length, 88);
  // 因子键、中文名表与 robson-titles.mjs 的星名表三处一致
  const slugs = [...new Set(ROBSON_STARS.flatMap((row) => row[6].split(' ').filter(Boolean)))].sort();
  assert.deepEqual(stars.map((f) => f.key), slugs.map((slug) => `star/${slug}`));
  assert.deepEqual(Object.keys(STAR_NAMES).sort(), slugs);
  for (const [slug, [zh, name]] of Object.entries(STAR_NAMES)) {
    assert.equal(name.toLowerCase().replaceAll(' ', '-'), slug);
    assert.equal(factorLabel(`star/${slug}`), `恒星${zh}（${name}）`);
    const hits = findByFactor(`star/${slug}`);
    assert.ok(hits.length >= 1 && hits.every((h) => h.bookId === 'robson'), slug);
    assert.ok(hits.some((h) => h.title.includes(zh)), `${slug} ${zh}`);
  }
  // 原书用旧名，因子键用今名
  const lead = { regulus: 'Regulus. α Leonis.', 'rigil-kentaurus': 'Bungula. α Centauri.', hadar: 'Agena. β Centauri.', zubenelgenubi: 'Scale, South. α Libræ.', deneb: 'Deneb Adige. α Cygni.', okab: 'Deneb. ζ Aquilæ.' };
  for (const [slug, title] of Object.entries(lead)) {
    const hits = findByFactor(`star/${slug}`);
    assert.equal(hits.length, 1, slug);
    assert.ok(hits[0].titleOriginal.startsWith(title), slug);
  }
  assert.match((await getEntry('robson', findByFactor('star/regulus')[0].entryId)).content, /one of the four Royal Stars of the Persians/);
  // 一条管两颗星的挂两个键
  assert.deepEqual(findByFactor('star/asellus-borealis'), findByFactor('star/asellus-australis'));
  assert.equal(findByFactor('star/alnilam').length, 2);
  // 写法：不分大小写，空格、下划线当连字符；没有的给空数组
  assert.equal(normalizeFactorKey('Star/Deneb Algedi'), 'star/deneb-algedi');
  assert.deepEqual(findByFactor('star/deneb_algedi'), findByFactor('star/deneb-algedi'));
  assert.equal(normalizeFactorKey('star/deneb/algedi'), undefined);
  assert.equal(normalizeFactorKey('star/'), undefined);
  assert.deepEqual(findByFactor('star/kaus-media'), []);
  assert.equal(factorLabel('star/kaus-media'), '恒星 Kaus Media');
  // 111 个星名条目都有译文，其中 23 条（星团、星云与没有正式星名的恒星）不打标签
  const chapter = getEntries('robson').filter((e) => e.group === '第五章 · 恒星、星云与星团');
  assert.equal(chapter.length, 111);
  assert.ok(chapter.every((e) => e.translated));
  assert.equal(chapter.filter((e) => !e.factors.length).length, 23);
  // 扫描缺页在篇内注明，不补写
  for (const slug of ['aldebaran', 'altair']) assert.match((await getEntry('robson', findByFactor(`star/${slug}`)[0].entryId)).content, /^\[[^\]]*\bp(?:age|\.) ?1(?:20|35)\b[^\]]*\]$/m, slug);
});

test('Alan Leo 的行星落宫与上升星座', async () => {
  const leo = getEntries('leo');
  for (const p of NINE) {
    for (let n = 1; n <= 12; n++) {
      const hits = findByFactor(`planet-in-house/${p}/${n}`);
      assert.deepEqual(hits.map((h) => h.bookId), ['mos', 'leo'], `${p} ${n}`);
    }
  }
  assert.equal(leo.filter((e) => e.factors.some((k) => k.startsWith('planet-in-house/'))).length, 108);
  for (let n = 1; n <= 12; n++) assert.ok(findByFactor(`house/${n}`).some((h) => h.bookId === 'leo'), `house/${n}`);
  for (const s of SIGNS) assert.equal(findByFactor(`rising/${s}`).filter((h) => h.bookId === 'leo').length, 2, s);
  assert.ok(leo.every((e) => e.translated));
  const saturn = await getEntry('leo', findByFactor('planet-in-house/saturn/7')[1].entryId);
  assert.equal(saturn.title, '土星在第七宫');
  assert.match(saturn.content, /^Saturn in the seventh house shows a faithful partner/);
  assert.match(saturn.translation, /^土星在第七宫，显示伴侣忠实/);
  assert.match(saturn.sourceUrl, /\/howtojudgenativi00leoa\/page\/n\d+\//);
});

test('全库中译与原文逐段对应，译文不混入提示或空白', async () => {
  for (const id of ['mos', 'robson', 'leo', 'tetrabiblos', 'sepharial']) {
    for (const meta of getEntries(id)) {
      assert.equal(meta.translated, true, id + '/' + meta.id);
      const entry = await getEntry(id, meta.id);
      assert.doesNotMatch(entry.translation, /<\/?think>|用户要求|以下是译文|作为AI|[\uFFFD]/u, id + '/' + meta.id);
      const count = (text) => text.split(/\n{2,}/).length;
      assert.equal(count(entry.translation), count(entry.content), `${id}/${meta.id}`);
      assert.match(entry.translation, /[\u4e00-\u9fff]/, `${id}/${meta.id}`);
    }
  }
});

test('校录本：读取与逐段核对', () => {
  const ocr = 'Notes. A triple star, flushed white and ultramarine, situated on the body of the Lion.\nIt was one of the four Royal Stars of the Persians when it marked the summer solstice.';
  const good = '说明行\n\n## a | 12 | Regulus\n\nNotes. A triple star, flushed white and [[p013]]ultramarine, situated on the body of the Lion.\n\n[Editor: page missing.]\n';
  const sections = parseEdition(good);
  assert.deepEqual([...sections.keys()], ['a']);
  assert.equal(sections.get('a').page, 12);
  assert.equal(sections.get('a').content, 'Notes. A triple star, flushed white and ultramarine, situated on the body of the Lion.\n\n[Editor: page missing.]');
  assert.deepEqual(sections.get('a').paragraphs.map((p) => p.note), [false, true]);
  assert.throws(() => parseEdition(`${good}\n${good}`), /键 a 重复/);
  assert.throws(() => parseEdition('## a | Regulus\n\ntext'), /标题行写法不对/);
  assert.throws(() => parseEdition('## a | 1 | Regulus\n\n## b | 2 | Vega\n\ntext'), /a 没有正文/);
  const check = verifyEdition(sections.values(), [ocr], { threshold: 0.88 });
  assert.deepEqual({ paragraphs: check.paragraphs, min: check.minCoverage, fromImage: check.fromImage }, { paragraphs: 1, min: 1, fromImage: 0 });
  // 编进原文没有的话：不在名单里就报错；名单里的段已经对得上，也报错
  const forged = parseEdition('## a | 12 | Regulus\n\nNotes. This sentence was never printed anywhere inside the scanned volume and must be rejected.\n');
  assert.throws(() => verifyEdition(forged.values(), [ocr], { threshold: 0.88, name: 'demo' }), /demo：校录本有 1 段与 OCR 对不上/);
  assert.equal(verifyEdition(forged.values(), [ocr], { threshold: 0.88, expected: [['a', 'Notes. This sentence']] }).fromImage, 1);
  assert.throws(() => verifyEdition(sections.values(), [ocr], { threshold: 0.88, expected: [['a', 'Notes. A triple']], name: 'demo' }), /FROM_IMAGE 里这些段已经对得上了/);
});

test('检索：英文关键词、中文篇名、简繁等价、AND', async () => {
  assert.equal(foldText('金星在白羊座 VENUS'), '金星在白羊座 venus');
  const english = await searchEntries('PROROGATOR hyleg');
  assert.ok(english.total >= 1);
  assert.equal(english.items[0].bookId, 'tetrabiblos');
  assert.match(english.items[0].excerpt, /prorogat/i);
  const title = await searchEntries('金星在白羊座');
  assert.equal(title.items[0].matchedIn, 'title'); // 篇名命中排在译文命中前面
  assert.equal((await searchEntries('金星在白羊座', { scope: 'title' })).total, 1);
  assert.equal(title.items[0].titleOriginal, 'Venus in Aries');
  assert.deepEqual(title.items[0].factors, ['planet-in-sign/venus/aries']);
  // 繁体查询对简体篇名；英文原题与大类也在篇名范围内
  assert.equal((await searchEntries('太陽在獅子座')).items[0]?.title, '太阳在狮子座');
  assert.equal((await searchEntries('軒轅十四')).items[0]?.title, '轩辕十四（Regulus，狮子座α）');
  assert.ok((await searchEntries('bungula', { scope: 'title' })).items.some((h) => h.factors.includes('star/rigil-kentaurus')));
  assert.equal((await searchEntries('venus in aries', { scope: 'title' })).total, 1);
  assert.equal((await searchEntries('土星 十二宫', { scope: 'title', book: 'mos', limit: 50 })).total, 12);
  const text = await searchEntries('centiloquy', { scope: 'text', book: ['tetrabiblos'] });
  assert.ok(text.total >= 1 && text.items.every((h) => h.matchedIn === 'text'));
  const paged = await searchEntries('saturn', { limit: 5 });
  assert.equal(paged.items.length, 5);
  assert.equal(paged.nextOffset, 5);
  assert.equal((await searchEntries('   ')).total, 0);
  await assert.rejects(() => searchEntries('venus', { book: 'nope' }), /未知书目/);
});

test('getDocMarkdown：出处行、原文与语言选项', async () => {
  const [hit] = findByFactor('planet-in-sign/venus/aries');
  const markdown = await getDocMarkdown(hit.path);
  assert.match(markdown, /^# 金星在白羊座\n\n> 《The Message of the Stars》 · Venus in Aries · 金星 · 十二星座 · Max Heindel、Augusta Foss Heindel · 1918 · /);
  assert.match(markdown, /来源：https:\/\/www\.rosicrucian\.com\/mos\/moseng\d\d\.htm#par\d+\n\n## 原文\n\nVenus in Aries /);
  const entry = await getEntry('mos', hit.entryId);
  // 带因子标签的篇有 AI 中文译文：both 为原文加译文，en 只有原文，zh 只有译文
  assert.equal(entry.translated, true);
  const by = entry.translationBy;
  assert.match(by, /claude-fable/);
  assert.ok(markdown.endsWith(`${entry.content}\n\n## 中文译文（AI 译，${by}）\n\n${entry.translation}\n`));
  assert.match(entry.translation, /^金星在白羊座/);
  const en = await getDocMarkdown(hit.path, { lang: 'en' });
  assert.ok(en.endsWith(`## 原文\n\n${entry.content}\n`));
  assert.doesNotMatch(en, /## 中文译文/);
  const zh = await getDocMarkdown(hit.path, { lang: 'zh' });
  assert.ok(zh.endsWith(`## 中文译文（AI 译，${by}）\n\n${entry.translation}\n`));
  assert.doesNotMatch(zh, /## 原文/);
  for (const [book, id, credit] of [
    ['tetrabiblos', '02', /OpenAI/], ['robson', '001', /OpenAI/], ['robson', '007', /claude-opus/],
    ['mos', '001', /OpenAI/], ['mos', '548', /Qwen3/], ['sepharial', '29', /Qwen3/],
  ]) {
    const current = await getEntry(book, id);
    const path = book + '/' + id;
    assert.match(current.translationBy, credit, path);
    assert.equal(getDocsManifest().find(item => item.path === path).translationBy, current.translationBy);
    const doc = await getDocMarkdown(path, { lang: 'zh' });
    assert.ok(doc.endsWith('## 中文译文（AI 译，' + current.translationBy + '）\n\n' + current.translation + '\n'));
    assert.doesNotMatch(doc, /## 原文/);
    assert.ok((await getDocMarkdown(path, { lang: 'en' })).endsWith(current.content + '\n'));
  }
  assert.equal(await getDocMarkdown('__unknown__/01'), undefined);
  assert.equal(await getDocMarkdown('mos'), undefined);
});

test('译文分片的校验：篇号、源文指纹、重复', () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'xpdj-translations-'));
  try {
    const content = { '01': 'Venus in Aries makes the affections ardent.', '02': 'Saturn in the Seventh House.' };
    const write = (name, value) => writeFileSync(path.join(dir, 'demo', name), JSON.stringify(value));
    assert.equal(loadTranslations(dir, 'demo', content), undefined); // 没有目录
    mkdirSync(path.join(dir, 'demo', '_todo'), { recursive: true });
    write('_meta.json', { by: '测试译者', language: 'zh-Hans' });
    write('_todo/part-001.json', [{ id: '99' }]); // 待译目录不参与
    assert.equal(loadTranslations(dir, 'demo', content), undefined); // 没有分片
    assert.match(fingerprint(content['01']), /^[a-f0-9]{12}$/);
    write('a.json', { '01': { source: fingerprint(content['01']), text: '金星在白羊座使感情热烈。\r\n' } });
    assert.deepEqual(loadTranslations(dir, 'demo', content), { by: '测试译者', language: 'zh-Hans', credits: { '01': '测试译者' }, texts: { '01': '金星在白羊座使感情热烈。' } });
    write('b.json', { '02': { source: fingerprint(content['02']), by: '', text: '土星在第七宫。' } });
    assert.throws(() => loadTranslations(dir, 'demo', content), /署名/);
    write('b.json', { '03': { source: fingerprint('x'), text: '多出来的一篇' } });
    assert.throws(() => loadTranslations(dir, 'demo', content), /b\.json 的 03：demo 没有这一篇/);
    write('b.json', { '02': { source: '000000000000', text: '土星在第七宫。' } });
    assert.throws(() => loadTranslations(dir, 'demo', content), /b\.json 的 02：source 为 000000000000，当前正文的指纹是 [a-f0-9]{12}/);
    write('b.json', { '01': { source: fingerprint(content['01']), text: '重复的一篇' } });
    assert.throws(() => loadTranslations(dir, 'demo', content), /b\.json 的 01：这一篇已在 translations\/demo\/a\.json 里有译文/);
    write('b.json', { '02': '只有译文、没有指纹' });
    assert.throws(() => loadTranslations(dir, 'demo', content), /b\.json 的 02：应为/);
    write('b.json', { '02': { source: fingerprint(content['02']), text: '土星在第七宫。' } });
    assert.equal(Object.keys(loadTranslations(dir, 'demo', content).texts).length, 2);
    rmSync(path.join(dir, 'demo', '_meta.json'));
    assert.throws(() => loadTranslations(dir, 'demo', content), /缺 _meta\.json/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
