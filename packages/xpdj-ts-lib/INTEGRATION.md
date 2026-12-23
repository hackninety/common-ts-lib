# 接入 react-mcp

react-mcp 的文库检索（`src/corpus/adapters.ts`）以适配器调用各 `*-ts-lib` 的公共入口。本包接作 `xpdj` 适配器；星盘分析工具算出盘面因子后，用 `findByFactor` 取对应的原文条目。

## 依赖

本地联调先在 common-ts-lib 构建（`pnpm --filter xpdj-ts-lib build`），再：

```sh
npm install file:../common-ts-lib/packages/xpdj-ts-lib
```

本包数据约 1.8 MB（明文 JSON），从 `node_modules/xpdj-ts-lib/data/` 读文件。react-mcp 的 esbuild 用 `packages: 'external'`，不打进产物。

发布到 common-ts-lib Releases 后改用 `.tgz` 地址（`releases/download/xpdj-ts-lib-v0.1.0/xpdj-ts-lib-0.1.0.tgz`），与其他库一致；提交前恢复发布地址并刷新锁文件。

## 适配器示例

```ts
{
  id: 'xpdj', title: '西洋星盘典籍', version: '0.1.0', kinds: ['doc'],
  rights: '三书原作均属公有领域；电子文本取自 Rosicrucian Fellowship 网站（与 1918 年版扫描本比对后收录）与 Project Gutenberg；中文篇名、因子标注为整理所加，中文译文为 AI 译文。',
  async list() {
    return (await import('xpdj-ts-lib')).getDocsManifest().map(d =>
      entry(d.path, d.title, d.bookId, {
        book: d.book, group: d.group, author: d.author, dynasty: d.dynasty, chars: d.chars,
        titleOriginal: d.titleOriginal, language: d.language, factors: d.factors, translated: d.translated,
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

`collection` 即书目 ID（`mos`、`tetrabiblos`、`sepharial`）。`searchEntries` 的 `scope: 'text'` 同时比英文正文与中文译文，命中项的 `matchedIn` 为 `text` 或 `translation`。来源地址逐篇给出，取 `getEntryMeta(bookId, entryId).sourceUrl`；原始文件清单取 `getCatalog().sources`。

## 按星盘因子取原文

```ts
import { findByFactor, getDocMarkdown, listFactors } from 'xpdj-ts-lib';

// 盘面算出：金星在白羊座、土星在第七宫、太阳冲月亮
const keys = ['planet-in-sign/venus/aries', 'planet-in-house/saturn/7', 'aspect/sun/moon/hard'];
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
| 行星、星座、宫位总论 | `planet/<planet>`、`sign/<sign>`、`house/<1-12>` |

- 相位按三类归并：合相与平行 → `conjunction`，六合与三合 → `harmonious`，刑与冲 → `hard`。半刑、八分之三相等原书没有单列条目。
- 相位键里两颗星的次序是 `sun moon mercury venus mars jupiter saturn uranus neptune pluto`；传反了 `findByFactor` 会自动调过来。
- 写法不合约定或库里没有的键返回空数组，不抛错。库里有哪些键用 `listFactors(prefix?)` 查，每项带中文说法与篇数。
- 目前带「行星落座、落宫、相位」标签的都是《The Message of the Stars》的条目；该书不含冥王星；逐段比对与个别篇改录 1918 年版原文的情况见 `getBook('mos').notes`。
- 同一对行星的相位，书里在两颗星各自的章里都有一条，所以一个相位键通常返回两篇。

## 译文层

`getEntry()` 在该篇有译文时带 `translation`，`getDocMarkdown()` 默认把译文接在原文后面，小节标题为「## 中文译文（AI 译，<署名>）」；`{ lang: 'en' }` 只要原文，`{ lang: 'zh' }` 只要译文（没有译文时给原文）。引用时原文与译文分开标注：原文是公有领域的原书文字，译文是 AI 译文。每篇是否有译文看 `translated`，全书的译者署名与已译篇数看 `getBook(bookId).translation`。
