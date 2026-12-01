# wiki-ts-lib

古籍参考文库。数据整理自 `D:/Ai/Novel/novel-wiki/references/`（Novel Web“参考材料”与 novel-wiki MCP 共用的现实参考材料库），共 142 部书、26,662 篇、约 3,111 万字，分三层：

| `layer` | 内容 | 篇数 |
| --- | --- | --- |
| `source` | 古籍原文、底本自带的古注与校注 | 26,256 |
| `editorial` | 入库时写的版本与整理说明（非古籍原文） | 110 |
| `ai` | react-scripture 藏经楼的 GPT／Gemini／Claude 逐段现代译文、点评与全文总结（《中论》《十二门论》《观空篇》，共 267 篇）；《邵子全书》里《皇极经世》各篇的 Claude 注（逐段注 24 篇、通论与总论 5 篇） | 296 |

**不收**：`novel-wiki/wiki/` 里的小说 Canon、人物设定、世界观；novel-wiki 本机的原始快照路径、react-scripture 的本机仓库路径、Novel Web 的修订时间戳。

正文与 novel-wiki 逐字相同。繁体、异体字保持底本字形，`〈…〉` 是原站小字注，`[^source-N]` 脚注是底本校注；检索时简繁等价，正文不转换。《邵子全书》里《皇极经世》各篇的汇注条目（`<篇号>-original`，邵雍原文与黄畿注、王植解写在一起，`source.segmentIds` 逐块给号；AI 的逐段注是 `<篇号>-<模型>-thought`，每条以 `### 〔N〕` 起头，`ai.segmentIds` 逐条给出它排在哪一块之后）把校勘存疑写成 Markdown 链接 `[可疑的字](#doubt "各本读法与判断")`（底本少字处用 `[▴](#doubt "…")` 占位），前端可把 `#doubt` 链接渲染成点击展开的标注，不处理时是带提示文字的普通链接。AI 层正文为简体，每篇对应一品（章），`### 对应原文 <segment id>` 小节与原文段落对齐，`ai.segmentIds` 列出对齐的段；Claude 译注按块级对齐，小节标题是块标题。

## 书目

| 类别 | 书目 |
| --- | --- |
| 志怪笔记、小说 | 太平广记（7,021 篇）、夷坚志（2,735）、阅微草堂笔记、酉阳杂俎、子不语（附续子不语）、聊斋志异、搜神记、博物志、幽明录、拾遗记、夜雨秋灯录、神仙传、列仙传、玄怪录、续玄怪录、剪灯新话、续齐谐记；西游记、封神演义 |
| 其他典籍 | 山海经、黄帝内经、墨子、鬼谷子（陶弘景注）、五行大义、天地阴阳交欢大乐赋（节选本；另一部只有文献说明，无正文） |
| 儒 | 论语、孟子、易传、大戴礼记、礼记、春秋左传、春秋左传正义、四书章句集注、太玄经、论衡、颜氏家训、复性书、正蒙、二程遗书、近思录、朱子语类、香祖笔记；皇极经世书（黄畿注）、皇极经世书绪言、皇极经世书解（王植）、邵子全书（含《皇极经世》各篇汇注） |
| 道 | 老子河上公章句、道德经纯阳真人释义、南华真经注疏、列子、文子、关尹子、文始真经言外旨、淮南鸿烈解、太一生水、周易参同契、参同契分章注、悟真篇、悟真篇（殆知阁传本）、太乙金华宗旨、性命圭旨、大丹直指、黄帝阴符经集注、黄帝阴符经注（张果）、观空篇、正易心法注；抱朴子内篇、真诰、云笈七签、度人经、黄庭内景经、业报因缘经、太极祭炼内法、钟吕传道集、灵宝毕法、青华秘文、中和集、天仙正理直论增注、仙佛合宗语录、慧命经、唱道真言、乐育堂语录 |
| 释 | 金刚经（鸠摩罗什译）、心经（玄奘译）、中论、十二门论、俱舍论（玄奘译）、俱舍论记；阿含（长、中、杂）、法句经、那先比丘经（二卷本、三卷本）、杂宝藏经；华严（四十华严）、大般涅槃经（北本）、大宝积经、维摩诘所说经、胜鬘经、无量寿经、药师经、地藏经、圆觉经、楞严经、楞伽经三译、解深密经、不增不减经、梵网经、灌顶经、观普贤菩萨行法经、业报差别经、根本说一切有部毗奈耶；大智度论、瑜伽师地论、成唯识论、八识规矩补注、大乘起信论二译及元晓、法藏、慧远诸疏、释摩诃衍论、原人论、宗镜录；法华玄义、维摩经玄疏、圆觉经大疏释义钞、楞严经宝镜疏、圆通疏；高僧传、景德传灯录、弘明集、法苑珠林、冥报记、道宣律师感通录、律相感通传、随缘集 |

带 AI 译注（`aiProviders`）：中论、十二门论、观空篇（GPT／Gemini／Claude），邵子全书（《皇极经世》各篇，Claude）。

完整书目、作者、时代、版本、来源与剔除记录见 `getBooks()` 或 `data/catalog.json`。

## 用法

需要 Node.js 22.13+，只在 Node 下运行（读包内 `data/` 文件）。

```ts
import { getBooks, getEntries, getEntry, searchEntries, getDocsManifest, getDocMarkdown } from 'wiki-ts-lib';

getBooks({ tradition: '道' });                   // 书目
getEntries('liaozhai-zhiyi');                     // 某书篇目（不含正文）
await getEntry('liaozhai-zhiyi', 'v006-028');     // 一篇全文 + 来源记录
await getEntryByUri('reference://shanhai-jing/p002-s001');  // novel-wiki 引用地址

// 空格分隔多词 AND，简繁等价；篇名命中排前；默认只搜 source 层
await searchEntries('雷公', { book: ['taiping-guangji', 'liaozhai-zhiyi'], limit: 20 });
await searchEntries('东王公', { scope: 'text', offset: 20 });
await searchEntries('自性', { book: 'zhonglun', layer: 'ai', aiProvider: 'Claude' });   // 只搜 Claude 译注

// 与 qmdj-ts-lib/docs、lrdq-ts-lib/docs 同形：path = '<bookId>/<entryId>'
getDocsManifest();
await getDocMarkdown('liaozhai-zhiyi/v006-028');
```

| 接口 | 说明 |
| --- | --- |
| `getCatalog()` | 来源修订、生成时间、许可说明、总数、剔除记录 |
| `getBooks(opts?)` / `getBook(id)` / `searchBooks(q)` | 书目；可按 `tradition`（儒释道其他）、`category` 过滤 |
| `getEntries(bookId)` / `getEntryMeta(bookId, id)` | 篇目元数据，按卷次、顺序排好 |
| `getEntry(bookId, id)` / `getEntryByUri(uri)` | 全文、`contentSha256`、`source`（提供方、页面、修订号、许可、贡献者页等）、`note`（入库说明） |
| `searchEntries(q, opts)` | `book`、`scope`（title/text/all）、`kinds`、`layer`（默认 source；`ai`／`editorial`／`all`）、`aiProvider`、`limit`（≤200）、`offset` |
| `getDocsManifest()` / `getDocMarkdown(path)` | docs 同形接口 |
| `foldText(s)` | 检索用的繁→简、小写折叠 |

篇目字段 `kind`：`original` 原文、`commentary` 古注／点评、`translation` 译文、`excerpt` 节录；`layer` 见上表；`ai`：`{ provider, role }`，`role` 为 `translation`（逐段译文）、`commentary`（逐段点评）、`summary`（全文总结）。`getDocMarkdown` 的出处行会写明「… AI 现代译文（非古籍原文）」，引用时不要当作古籍或古注。

全库首次全文检索约 1 秒（读入全部分片），之后约 60 毫秒；常驻内存约 250 MB。限定 `book` 只读该书分片。

## 数据结构

```
data/
  catalog.json                    书目总表（含各文件解压后的 SHA-256）
  fold.json                       简繁折叠表（逐字，OpenCC）
  books/<bookId>/index.json.gz    篇目元数据
  books/<bookId>/text-NNN.json.gz 正文分片，每片约 40 万字，{ entryId: { content, contentSha256, source, note?, ai? } }
```

索引与分片 gzip 存放（约 16 MB，明文约 53 MB），运行时用 `node:zlib` 解压；总表与折叠表明文。

书目 ID、篇目 ID 与 novel-wiki 相同，`uri` 即 novel-wiki 的 `reference://<bookId>/<entryId>`。

## 更新数据

本包在 common-ts-lib 工作区里，发布到该仓库 GitHub Releases（见仓库 README）。novel-wiki 新入库或修订古籍后，在本目录：

```sh
pnpm gen               # 重新整理 data/（默认读 D:/Ai/Novel/novel-wiki，可传目录或设 NOVEL_WIKI_ROOT）
pnpm typecheck && pnpm build && pnpm verify:data && pnpm test
```

`verify:data` 核对总表哈希、分片完整、字数、层标记，并在找得到 novel-wiki 时逐篇比对正文。

react-scripture 的三本书及译注是 novel-wiki `import-20260927-2` 批次从 `D:/WWW/react-scripture/.resource` 导入的（仓库修订 e3a6f2cd，与当前 HEAD 相同），本包不直接读 react-scripture。以后新译一本书，走 novel-wiki 的 classics 导入入库，再在这里 `npm run gen`。

## 许可

代码 MIT。古代原作属公有领域；维基文库的录入、标点、校注按 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 署名并以相同方式共享；ctext、CBETA 等来源见各篇 `source.rights`、`source.rightsNote`、`source.licenseUrl`。AI 层译注由 GPT／Gemini／Claude 生成，CBETA 底本原文按其版权声明使用。代码许可不覆盖材料自身许可。仅作现实参考材料，不是任何小说的设定。
