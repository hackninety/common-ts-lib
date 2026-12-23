# 接入 react-mcp

react-mcp 的文库检索（`src/corpus/adapters.ts`）以适配器调用各 `*-ts-lib` 的公共入口。本包接作 `xpdj` 适配器；星盘分析工具算出盘面因子后，用 `findByFactor` 取对应的原文条目。

## 依赖

本地联调先在 common-ts-lib 构建（`pnpm --filter xpdj-ts-lib build`），再：

```sh
npm install file:../common-ts-lib/packages/xpdj-ts-lib
```

本包数据约 3.4 MB（明文 JSON），从 `node_modules/xpdj-ts-lib/data/` 读文件。react-mcp 的 esbuild 用 `packages: 'external'`，不打进产物。

发布到 common-ts-lib Releases 后改用 `.tgz` 地址（`releases/download/xpdj-ts-lib-v0.3.0/xpdj-ts-lib-0.3.0.tgz`），与其他库一致。提交前恢复发布地址并刷新锁文件。

## 适配器示例

```ts
{
  id: 'xpdj', title: '西洋星盘典籍', version: '0.3.0', kinds: ['doc'],
  rights: '五书原作均属公有领域；电子文本取自 Rosicrucian Fellowship 网站（与 1918 年版扫描本比对后收录）、Project Gutenberg，以及据 archive.org 扫描本的 OCR 文本校录；中文篇名、因子标注为整理所加，中文译文为 AI 译文。',
  async list() {
    return (await import('xpdj-ts-lib')).getDocsManifest().map(d =>
      entry(d.path, d.title, d.bookId, {
        book: d.book, group: d.group, author: d.author, dynasty: d.dynasty, chars: d.chars,
        titleOriginal: d.titleOriginal, language: d.language, factors: d.factors, topics: d.topics, translated: d.translated,
      }));
  },
  async read(_kind, key) { return markdown(await (await import('xpdj-ts-lib')).getDocMarkdown(key)); },
  async fold() { return (await import('xpdj-ts-lib')).foldText; },
  async searchText(query, collection, offset, limit) {
    const page = await (await import('xpdj-ts-lib')).searchEntries(query, { book: collection, scope: 'text', offset, limit });
    return { hits: page.items.map(h => ({ key: h.path, excerpt: h.excerpt })), total: page.total };
  },
}
```

`collection` 即书目 ID（`mos`、`tetrabiblos`、`sepharial`、`robson`、`leo`）。`searchEntries` 的 `scope: 'text'` 同时比英文正文与中文译文，命中项的 `matchedIn` 为 `text` 或 `translation`。来源地址逐篇给出，取 `getEntryMeta(bookId, entryId).sourceUrl`；原始文件清单取 `getCatalog().sources`。

## 按星盘因子取原文

```ts
import { findByFactor, getDocMarkdown, listFactors } from 'xpdj-ts-lib';

// 盘面算出：金星在白羊座、土星在第七宫、太阳冲月亮、轩辕十四合上升点
const keys = ['planet-in-sign/venus/aries', 'planet-in-house/saturn/7', 'aspect/sun/moon/hard', 'star/regulus'];
for (const key of keys) {
  for (const hit of findByFactor(key)) {
    const markdown = await getDocMarkdown(hit.path);          // 原文，有译文时连同译文
    // hit.title（中文篇名）、hit.titleOriginal（英文原题）、hit.bookTitle
  }
}
```

因子键的写法：

| 盘面项 | 键 |
| --- | --- |
| 行星落座 | `planet-in-sign/<planet>/<sign>` |
| 行星落宫 | `planet-in-house/<planet>/<1-12>` |
| 两星相位 | `aspect/<p1>/<p2>/<conjunction\|harmonious\|hard>` |
| 上升星座 | `rising/<sign>` |
| 恒星 | `star/<slug>` |
| 行星、星座、宫位总论 | `planet/<planet>`、`sign/<sign>`、`house/<1-12>` |

- 相位按三类归并：合相与平行 → `conjunction`，六合与三合 → `harmonious`，刑与冲 → `hard`。半刑、八分之三相等原书没有单列条目。
- 相位键里两颗星的次序是 `sun moon mercury venus mars jupiter saturn uranus neptune pluto`；传反了 `findByFactor` 会自动调过来。
- 写法不合约定或库里没有的键返回空数组，不抛错。库里有哪些键用 `listFactors(prefix?)` 查，每项带中文说法与篇数。
- 行星落座与相位的条目都出自《The Message of the Stars》（`mos`）；行星落宫有两套，`planet-in-house/<p>/<n>` 返回两篇，先 `mos` 后 Alan Leo（`leo`），只要一套时按 `hit.bookId` 过滤。两书都不含冥王星。`mos` 逐段比对与个别篇改录 1918 年版原文的情况见 `getBook('mos').notes`。
- `rising/<sign>` 除 `mos` 的条目外，另有 Alan Leo 的两篇：上升星座及其十度分区、九颗行星上升于该星座时的容貌。
- 恒星的 `slug` 是国际天文学联合会现行星名的小写，空格换成连字符（`rigil-kentaurus`、`hadar`、`zubenelgenubi`、`asellus-borealis`），共 88 个，都出自 Robson（`robson`），全表用 `listFactors('star/')` 取。传 `star/Deneb Algedi` 这样的写法也认。原书的旧名（Bungula、Agena、Scale, South 等）在 `titleOriginal` 与 `title` 里。
- 参宿二（`star/alnilam`）返回两篇：本星一篇，猎户腰带一篇；鬼宿三、鬼宿四共用一篇。同一条里分别讲了该星上升、中天与各行星会合时的断语，按盘面取用。Robson 标题里的黄经是 1920 年的位置，断合相用自己算的恒星黄经，不要用书中数字。
- 同一对行星的相位，书里在两颗星各自的章里都有一条，所以一个相位键通常返回两篇。

## 主题定位与引用

主题用 `listTopics()` 枚举，`findByTopic('house-rulers')` 和 `findByTopic('topic/house-rulers')` 等价。两书的主题目录与盘面因子分开，不能用主题命中代替缺失的具体因子。保留盘面实际相位，另列适用的书中相位类别。

```ts
import { findByTopic, getBook, getEntry } from 'xpdj-ts-lib';

for (const hit of findByTopic('house-rulers')) {
  if (hit.scope !== 'natal') continue;
  const { path, bookId, entryId, scope, condition, paragraph } = hit;
  const entry = await getEntry(bookId, entryId);
  if (!entry) continue;
  const original = entry.content.split(/\n{2,}/)[paragraph - 1];
  const translation = entry.translation?.split(/\n{2,}/)[paragraph - 1];
  console.log({
    id: 'xpdj-ts-lib/doc/' + encodeURIComponent(path), scope, condition, paragraph,
    original, sourceUrl: entry.sourceUrl,
    ...(translation && { translation, translationBy: getBook(bookId)?.translation?.by }),
  });
}
```

例如 `sepharial/19` 的第 14 段把第七宫主与定位星用于特定婚姻问题。引文从命中段起读，须保留前后文里的条件。读全文时调用 `getDocMarkdown(hit.path)`，编者写的 `condition` 和 `scope` 另列。未知主题返回空数组，未译篇只取英文。各主题范围与取法见 [README](README.md)。

## 译文层

`getEntry()` 在该篇有译文时带 `translation`，`getDocMarkdown()` 默认把译文接在原文后面，小节标题为「## 中文译文（AI 译，<署名>）」；`{ lang: 'en' }` 只要原文，`{ lang: 'zh' }` 只要译文（没有译文时给原文）。引用时原文与译文分开标注：原文是公有领域的原书文字，译文是 AI 译文。当前收录的 933 篇都有译文。每篇是否有译文看 `translated`，单篇引用署名用 `translationBy`，全书的译者汇总与已译篇数看 `getBook(bookId).translation`。
