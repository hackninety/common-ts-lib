# xpdj-ts-lib

西洋星盘典籍原文库：三部公有领域的占星著作，英文原文照录，共 654 篇。每篇有中文篇名，行星落座、落宫、相位等条目带「星盘因子」标签，可以按因子直接取到原文；另有可选的中文译文层（AI 译，与原文分开标注）。按书懒加载，仅适用于 Node（读包内 `data/` 文件）。

| 书目 ID | 书 | 收录 | 因子 |
| --- | --- | --- | --- |
| `mos` | Max Heindel、Augusta Foss Heindel《The Message of the Stars》（1918 增订版） | 548 篇：九颗行星各一篇总论，落十二宫 108 篇、落十二星座 108 篇、两两相位 172 篇，逐条成篇；黄道与十二宫、上升星座、命主星、推运等章按小节成篇；后半医疗占星按章节成篇，附三十六例星盘 | 442 篇带标签 |
| `tetrabiblos` | 托勒密《Tetrabiblos》，J. M. Ashmand 英译（1822） | 76 篇：四卷七十章一章一篇，另有译者告白、译者序与四篇附录（《至大论》节录、《百言集》、黄道平面星图）；译者脚注保留 | 卷一第四章 |
| `sepharial` | Sepharial《Astrology: How to Make and Read Your Own Horoscope》（1920 增订版） | 30 篇：四部二十八章一章一篇，另有增订版序与导言 | 第一部讲行星、星座、宫位的三章 |

## 用法

```ts
import {
  findByFactor, listFactors, factorLabel, getBooks, getEntries, getEntry,
  getDocsManifest, getDocMarkdown, searchEntries,
} from 'xpdj-ts-lib';

findByFactor('planet-in-sign/venus/aries');   // 金星在白羊座 → [{ bookId, entryId, path, title, titleOriginal, bookTitle }]
findByFactor('planet-in-house/saturn/7');     // 土星在第七宫
findByFactor('aspect/sun/moon/hard');         // 太阳与月亮的刑、冲
listFactors('planet-in-sign/venus/');         // 库里有的因子键、中文说法与篇数
factorLabel('aspect/sun/moon/hard');          // 「太阳与月亮：刑、冲」

getBooks();                                   // 书目（中文题名、原书名、作者、年代、版本、提要、整理说明）
getEntries('mos');                            // 某书篇目（序号、中文篇名、英文原题、大类、因子、是否有译文）
await getEntry('mos', '107');                 // 一篇全文：content 为英文原文，有译文时另有 translation
getDocsManifest();                            // 全库篇目目录，path = `<书目ID>/<篇序号>`
await getDocMarkdown('mos/107');              // 标题 + 出处行 + 「## 原文」，有译文时再接「## 中文译文（AI 译，…）」
await getDocMarkdown('mos/107', { lang: 'en' }); // 只要原文；lang: 'zh' 只要译文，没有译文时给原文
await searchEntries('prorogator');            // 英文关键词，不分大小写
await searchEntries('土星 十二宫', { scope: 'title' }); // 中文篇名与大类，简繁等价
```

检索不是语义排序：空格分隔的关键词须全部出现；比对中文篇名、英文原题、大类、英文正文与中文译文，篇名一类命中的排在正文命中前面。

## 因子键

全部小写，斜杠分段：

| 键 | 含义 |
| --- | --- |
| `planet/<p>` | 某颗行星的总论 |
| `sign/<s>`、`house/<n>` | 某个星座、某一宫的总论 |
| `rising/<s>` | 上升星座 |
| `planet-in-sign/<p>/<s>` | 行星落座 |
| `planet-in-house/<p>/<n>` | 行星落宫，`n` 为 1–12 |
| `aspect/<p1>/<p2>/<kind>` | 两星相位 |

行星 `sun moon mercury venus mars jupiter saturn uranus neptune pluto`，星座 `aries` … `pisces`。相位键里两颗星按上面这个次序排（`findByFactor` 遇到写反的会自动调过来）；`kind` 分三类：`conjunction`（合相、平行）、`harmonious`（六合、三合）、`hard`（刑、冲）。原书一条同时讲几类相位的（如「合相、平行、刑或冲」），同一篇挂在几个键下。

《The Message of the Stars》的覆盖：九颗行星（不含冥王星）落十二宫 108 条齐全；落十二星座 108 条齐全（「太阳在天蝎座」网站本与 1918 年版文字不同，录的是 1918 年版原文）；三十六对行星都有相位条目，书中本来没有的是太阳与水星、太阳与金星的六合三合与刑冲，以及水星与金星的刑冲。

## 中文译文层

译文是 AI 译文，放在 `translations/<bookId>/`（不随包发布），`npm run gen` 时合并进 `data/books/<bookId>.zh.json`。每条译文带源文指纹，原文变动或篇号错位时 gen 直接报错。格式与导出待译分片的脚本见 [translations/README.md](translations/README.md)。当前版本《The Message of the Stars》带因子标签的 442 篇有中文译文（译者署名见 `getBook('mos').translation.by`），该书其余篇目与另外两部书只有英文原文。译文按原文逐段对译；原文明显的排印错字按本意译出，原文照录不改。

## 数据来源与整理

原始文件放在 `sources/`，不随包发布，也不进 Git；每个文件的地址、取回日期、字节数与 sha256 记在 `sources/SOURCES.json`，`getCatalog().sources` 给出同一份清单。重新生成前先跑 `node scripts/fetch-sources.mjs` 取回原始文件（逐个核对字节数与 sha256，来源改版时会报不符）。`npm run gen` 先核对 sha256，再解析成 `data/`；结果与本机时间无关，可重复。

- **《The Message of the Stars》**：正文取 Rosicrucian Fellowship 网站的电子文本。网站本是后出的修订本，所以逐段与 archive.org 上 1918 年增订第三版扫描本的 OCR 比对：两边都转小写、去标点、并空白、接回行尾断词，按词序对齐，一段的词在 1918 年版同一处依次出现的比例不低于 0.85 才收录。比对 1527 段，收录 1479 段，未收 48 段。收录的文字是网站本的字句，与 1918 年版有个别字词出入。未收段落所在的篇目与段数、整篇未收的三篇，见 `getBook('mos').notes`。网站在书后附的《The Planet Pluto》一文 1918 年版没有，不收。
- **《Tetrabiblos》**、**Sepharial《Astrology》**：Project Gutenberg 纯文本（#70850、#46963），去掉许可证头尾与转录者说明，按卷章分篇；表格按原文本的等宽排版放在代码围栏里。

网页里的图（星盘图、图表）不收；斜体等版式在《The Message of the Stars》里不保留。中文篇名与因子标注是本库整理的，不是原书文字。

## 权利

代码 MIT。三书原作均属公有领域。《The Message of the Stars》电子文本取自 Rosicrucian Fellowship 网站，并与 archive.org 1918 年版扫描本比对后收录；《Tetrabiblos》（Ashmand 英译，1822）与 Sepharial《Astrology》电子文本取自 Project Gutenberg（#70850、#46963）。中文篇名、因子标注为本库整理；中文译文为 AI 译文，逐篇标明。
