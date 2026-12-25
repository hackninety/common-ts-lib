# tarot-ts-lib

莱德–韦特–史密斯牌组的 78 张中文词条。每张牌包含稳定 ID、中英文牌名、别名、牌面意象、中文概述、正逆位与原典链接。

- `listTarotCards()` 按牌组和牌阶返回全部词条。
- `getTarotCard(name)` 接受牌名、常用简繁别名、英文名或 ID。
- `tarotCardMarkdown(card)` 输出可用于阅读和全文索引的中文词条，包含数据来源与许可。
- `tarotArtwork(card)` 返回与牌 ID 对应的 MCP 牌图与原图出处。包中不内置图片文件。
- `TAROT_SPREADS` 给出 11 种牌阵和每个牌位的含义。单张 `single`、现状／阻碍／建议 `three`、时间线 `timeline`、五张情境 `five`、十张综合 `ten`、凯尔特十字 `celtic-cross`、关系互动 `relationship`、二选一 `choice`、事业发展 `career`、一周七日 `week`、马蹄铁 `horseshoe`。
- `createTarotReading(spreadId, options?)` 按牌位顺序返回牌面和解读。默认随机抽牌，设定 `allowReversals: false` 可关闭随机逆位。
- 手动牌面通过 `options.cards` 传入，按牌位顺序逐张提供 `{ card, orientation }`，正位为 `upright`，逆位为 `reversed`。无法识别的牌名、重复牌及牌数不符会得到输入错误。

牌库可在浏览器及 Node 中使用。抽牌使用运行环境的 Web Crypto。

数据采用 CC BY 4.0，见 [数据来源与修改记录](DATA-LICENSE.md)。代码采用 [MIT](LICENSE)。
