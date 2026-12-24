# xpdj-ts-lib

西洋星盘典籍原文库：五部公有领域的占星著作，英文原文照录，共 933 篇。每篇有中文篇名，行星落座、落宫、相位、恒星等条目带「星盘因子」标签，可以按因子直接取到原文；全部附中文译文（AI 译，与原文分开标注）。按书懒加载，仅适用于 Node（读包内 `data/` 文件）。

| 书目 ID | 书 | 收录 | 因子 |
| --- | --- | --- | --- |
| `mos` | Max Heindel、Augusta Foss Heindel《The Message of the Stars》（1918 增订版） | 548 篇：九颗行星各一篇总论，落十二宫 108 篇、落十二星座 108 篇、两两相位 172 篇，逐条成篇；黄道与十二宫、上升星座、命主星、推运等章按小节成篇；后半医疗占星按章节成篇，附三十六例星盘 | 442 篇带标签 |
| `tetrabiblos` | 托勒密《Tetrabiblos》，J. M. Ashmand 英译（1822） | 76 篇：四卷七十章一章一篇，另有译者告白、译者序与四篇附录（《至大论》节录、《百言集》、黄道平面星图）；译者脚注保留 | 卷一第四章 |
| `sepharial` | Sepharial《Astrology: How to Make and Read Your Own Horoscope》（1920 增订版） | 30 篇：四部二十八章一章一篇，另有增订版序与导言 | 第一部讲行星、星座、宫位的三章 |
| `robson` | Vivian E. Robson《The Fixed Stars and Constellations in Astrology》（1923） | 119 篇：第五章的恒星、星云与星团 111 条逐条成篇；序、第一章、第四章（分三篇）、第五章篇首、第六章、第八章共 8 篇 | 88 篇带标签，管 88 颗恒星 |
| `leo` | Alan Leo《How to Judge a Nativity》（1928 第四版） | 160 篇：讲十二宫的第六章与第九至十九章。九颗行星落十二宫 108 条逐条成篇；十二上升星座与「行星上升时的容貌」各 12 篇；各宫总论与判断规则等 28 篇 | 158 篇带标签 |

## 用法

```ts
import {
  findByFactor, listFactors, factorLabel, findByTopic, listTopics, getBooks, getEntries, getEntry,
  getDocsManifest, getDocMarkdown, searchEntries,
} from 'xpdj-ts-lib';

findByFactor('planet-in-sign/venus/aries');   // 金星在白羊座 → [{ bookId, entryId, path, title, titleOriginal, bookTitle }]
findByFactor('planet-in-house/saturn/7');     // 土星在第七宫
findByFactor('aspect/sun/moon/hard');         // 太阳与月亮的刑、冲
findByFactor('star/regulus');                  // 恒星轩辕十四（Regulus）
listFactors('planet-in-sign/venus/');         // 库里有的因子键、中文说法与篇数
factorLabel('aspect/sun/moon/hard');          // 「太阳与月亮：刑、冲」
listTopics();                                 // 主题键、中文名与篇数
findByTopic('topic/house-rulers');            // 宫主星的取法，附适用条件、原文段号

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
| `star/<slug>` | 恒星，`slug` 为国际天文学联合会现行星名的小写，空格换成连字符，如 `star/deneb-algedi` |

行星 `sun moon mercury venus mars jupiter saturn uranus neptune pluto`，星座 `aries` … `pisces`。相位键里两颗星按上面这个次序排（`findByFactor` 遇到写反的会自动调过来）；`kind` 分三类：`conjunction`（合相、平行）、`harmonious`（六合、三合）、`hard`（刑、冲）。原书一条同时讲几类相位的（如「合相、平行、刑或冲」），同一篇挂在几个键下。

《The Message of the Stars》的覆盖：九颗行星（不含冥王星）落十二宫 108 条齐全；落十二星座 108 条齐全（「太阳在天蝎座」网站本与 1918 年版文字不同，录的是 1918 年版原文）；三十六对行星都有相位条目，书中本来没有的是太阳与水星、太阳与金星的六合三合与刑冲，以及水星与金星的刑冲。

《How to Judge a Nativity》同样有九颗行星（不含冥王星）落十二宫 108 条，所以 `planet-in-house/<p>/<n>` 一般返回两篇：先《The Message of the Stars》，后 Alan Leo。

恒星键共 88 个，都出自 Robson 第五章，全部列表用 `listFactors('star/')` 取。原书多用旧名，因子键一律用今名：书中的 Bungula 是 `star/rigil-kentaurus`，Agena 是 `star/hadar`，Scale, South 是 `star/zubenelgenubi`；书中的 Deneb 指天鹰座ζ，是 `star/okab`，天津四在书中作 Deneb Adige，是 `star/deneb`。原书旧名留在篇名与英文原题里，可以检索。星团、星云（昴星团、鬼星团等）与没有正式星名的恒星共 23 篇，不打标签，用星名检索。书中给的黄经是 1920 年的位置。

## 主题与取用条件

0.3.0 为《占星四书》76 篇和 Sepharial《占星术》30 篇增设 67 个主题，共 144 条指向原文段落的引用。包括卷首、附录的导读。五书的 452 个盘面因子键仍对应 692 篇，按篇合并两套索引后共覆盖 794 篇。主题不会自动补到具体行星的断语里。比如“第七宫主”可查用法，“土星第七宫”仍只命中 `mos/231` 和 `leo/096`。

| 查什么 | 传给 `findByTopic` 的键（可加 `topic/`） |
| --- | --- |
| 宫与守护 | `houses`、`house-placement`、`house-rulers`、`chart-ruler`、`dispositors`、`mutual-reception` |
| 相位与尊贵 | `aspects`、`orbs`、`application-separation`、`dignities`、`domicile`、`triplicity`、`exaltation`、`bounds`、`faces`、`sect` |
| 判断方法 | `judgment`、`significators`、`birth-time`、`fortune`（福点）、`wealth`（财富）、`synastry` |
| 推运与天象 | `directions`、`primary-directions`、`secondary-progressions`、`transits`、`ingresses`、`eclipses`、`returns`、`solar-return`、`lunar-return`、`synodic-return` |

完整清单用 `listTopics()` 读取。主题键忽略首尾空格和字母大小写，未知键返回空数组。`getDocsManifest()`、`getEntries()`、`getEntryMeta()` 和 `getEntry()` 的 `topics` 列出该篇全部主题键。各主题的 `condition` 是编者整理的取用说明，与原文和译文分开。例见 Sepharial 对第七宫主的一个特定用法。

```ts
for (const hit of findByTopic('house-rulers')) {
  if (hit.scope !== 'natal') continue;
  const doc = await getEntry(hit.bookId, hit.entryId);
  if (!doc) continue;
  const index = hit.paragraph - 1;
  console.log(hit.path, hit.condition);
  console.log(doc.sourceUrl, doc.content.split(/\n{2,}/)[index]);
  if (doc.translation) {
    console.log('AI 译文', getBooks().find(b => b.id === hit.bookId)?.translation?.by,
      doc.translation.split(/\n{2,}/)[index]);
  }
}
```

`paragraph` 从 1 起，按两个以上连续换行切段。`anchor` 是该篇仅一段包含的英文短语，供核对原文。原注、表格和小标题也按空行计段。译文与英文同序，但锚点只用于英文。重建时若锚点消失或跨段重复，生成器会指明书、篇及主题并停止。

`scope` 区分 `general` 通论、`natal` 本命、`mundane` 世俗、`synastry` 双盘比较、`direction` 推运、`transit` 行运、`return` 返照。例见 `sepharial/30` 第 3、8、12 段，分别讨论太阳回原位、月亮回原位和日月距角复原。另如 `tetrabiblos/28` 的“面”按与日月的形位取，和每十度一面的分法有别。`sepharial/04` 的 fall 指守护星座的对座，`tetrabiblos/24` 则论擢升的对座。

## 中文译文层

0.3.1 用 Codex 对照英文逐段复校了上一版补译的 164 篇（1,847 段）。修订包括补译缺句和希腊文脚注、校正比较条件、区分中天与天顶、行运与推运等。原译者署名仍标识初译来源。英文、篇号、原文指纹和段序不变。

正文中的「〔校注〕」用于说明底本异读、缺文或收录范围。Heindel 一书以本库所收英文为底本，遇到与 1918 年版有出入且影响理解的字句，注明所据版本。英文算例中互有出入的数值照录，译文不替作者改算。

译文是 AI 译文，放在 `translations/<bookId>/`（不随包发布），`npm run gen` 时合并进 `data/books/<bookId>.zh.json`。每条译文带源文指纹，原文变动或篇号错位时 gen 直接报错。格式与导出待译分片的脚本见 [translations/README.md](translations/README.md)。本版已收录的 933 篇均有逐段译文，保留原文与出处。

| 书目 ID | 收录与已译篇数 | 本轮补译篇数 |
| --- | ---: | ---: |
| `mos` | 548 | 106 |
| `robson` | 119 | 8 |
| `leo` | 160 | 0 |
| `tetrabiblos` | 76 | 38 |
| `sepharial` | 30 | 12 |
| 合计 | 933 | 164 |

补译的 164 篇共 1,847 段。查单篇署名请用 `getEntryMeta(bookId, entryId).translationBy`，全书译者汇总见 `getBook(id).translation.by`。全覆盖仅指已收录的篇目。下列缺页与未收章节的范围未变。涉及疾病的文字保留原作者的历史观点，仅供文献研究。

托勒密由 Ashmand 英译本转译，卷四第五章脚注 [234]、[245]、[246] 的希腊语引文照底本保留。两张界表保留原有的双行异文与空缺。Sepharial 的宫位表与历史历表按原数保留，第二部个别例题的恒星时和日、时单位前后不一。原书的历史判断及数据未按现代星历改写。

## 数据来源与整理

原始文件放在 `sources/`，不随包发布，也不进 Git（书影、扫描图片也不收）；每个文件的地址、取回日期、字节数与 sha256 记在 `sources/SOURCES.json`，`getCatalog().sources` 给出同一份清单。重新生成前先跑 `node scripts/fetch-sources.mjs` 取回原始文件（逐个核对字节数与 sha256，来源改版时会报不符）。Robson 缺页引文所在的两张 web.archive.org 页面，实测对 Node 自带的 fetch 返回 429，可按清单里的地址用 curl 取回放进 `sources/`，再跑一次脚本核对。`npm run gen` 先核对 sha256，再解析成 `data/`；结果与本机时间无关，可重复。

- **《The Message of the Stars》**：正文取 Rosicrucian Fellowship 网站的电子文本。网站本是后出的修订本，所以逐段与 archive.org 上 1918 年增订第三版扫描本的 OCR 比对：两边都转小写、去标点、并空白、接回行尾断词，按词序对齐，一段的词在 1918 年版同一处依次出现的比例不低于 0.85 才收录。比对 1527 段，收录 1479 段，未收 48 段。收录的文字是网站本的字句，与 1918 年版有个别字词出入。未收段落所在的篇目与段数、整篇未收的两篇、改录 1918 年版原文的一篇，见 `getBook('mos').notes`。网站在书后附的《The Planet Pluto》一文 1918 年版没有，不收。
- **《Tetrabiblos》**、**Sepharial《Astrology》**：Project Gutenberg 纯文本（#70850、#46963），去掉许可证头尾与转录者说明，按卷章分篇；表格按原文本的等宽排版放在代码围栏里。
- **Robson《The Fixed Stars and Constellations in Astrology》**、**Alan Leo《How to Judge a Nativity》**：没有干净的电子文本，只有 archive.org 的扫描本。先据扫描本的 OCR 文本校成一份校录本放在 `editions/`（进 Git，不随包发布）：存疑处看扫描页面图定字，接回行尾断词，去掉页眉页码，补回 OCR 认不出的行星、星座、相位符号与希腊字母；原书的排印错字照录。gen 从校录本取文字，同时逐段回头与 OCR 原文比对，覆盖率不到 0.88 而又不在「据页面图定字」名单里的段直接报错。Robson 972 段，平均覆盖率 0.9889，据页面图定字 9 段；Alan Leo 649 段，平均覆盖率 0.9915，据页面图定字 2 段。
  - Robson 的扫描本缺第 120、135 页（Aldebaran、Altair 两条），用 constellationsofwords.com 上注明页码的引文补了一部分，篇内以方括号注明起讫与仍缺的部分。第二、三、七章与恒星位置表不收。
  - Alan Leo 第一至五章、第七、八章与第二十至二十二章的 OCR 文本尚未逐页校过，不收。

网页里的图（星盘图、图表）不收；斜体等版式在《The Message of the Stars》里不保留。中文篇名与因子标注是本库整理的，不是原书文字。

## 权利

代码 MIT。五书原作均属公有领域。《The Message of the Stars》电子文本取自 Rosicrucian Fellowship 网站，并与 archive.org 1918 年版扫描本比对后收录；《Tetrabiblos》（Ashmand 英译，1822）与 Sepharial《Astrology》电子文本取自 Project Gutenberg（#70850、#46963）；Robson《The Fixed Stars and Constellations in Astrology》（1923）与 Alan Leo《How to Judge a Nativity》（1928 年第四版）据 archive.org 扫描本的 OCR 文本校录，存疑处看扫描页面图定字。中文篇名、因子标注为本库整理；中文译文为 AI 译文，逐篇标明。
