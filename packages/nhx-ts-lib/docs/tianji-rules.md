# 天纪课堂断法清单（nhx-ts-lib/tianji-rules）

倪海厦《天纪》紫微斗数课 17 集里讲到的通则与处世方法，共 842 条。每条有笔记的转述、课堂原话短引文、集号、时间码和回放地址。

## 来源

- 仓库：[Renhuai123/ziwei-doushu](https://github.com/Renhuai123/ziwei-doushu)，固定提交 `2b746f283a437d10b30c2e40f10257d13fdbadc2`。
- 目录：[`research/nishi-video-reading-final/数据`](https://github.com/Renhuai123/ziwei-doushu/tree/2b746f283a437d10b30c2e40f10257d13fdbadc2/research/nishi-video-reading-final)，各集 JSON 的「全集总结 · 倪师的断法」。
- 视频：哔哩哔哩 BV1KJsLekEfA，集号即分P号。
- 性质：这是三个 AI 模型（GPT-6.2 Astra、Kimi K3.1 Pro、DeepSeek V4.1 Flash）各自听课所记笔记的合并稿。上游各步由模型与程序完成，没有人工逐条核对；原话引文由程序逐字对过字幕。条目的 `notedBy` 记所采用的是哪一家的写法。

导入脚本读的是该提交上的 Git 对象原字节，各集文件如下。重新导入：`node scripts/import-tianji-rules.mjs <上游克隆路径>`，产物提交入库，`npm run build` 不会重新生成。

| 集 | 字节 | SHA-256 | 上游条数 | 通用规则 | 处世方法 | 未收的命例断语 |
| --- | ---: | --- | ---: | ---: | ---: | ---: |
| P01 | 1319954 | `3baef4d85b2f2548731115a31501521aa8491c3662174c0e993f56447b8c270b` | 45 | 25 | 19 | 1 |
| P03 | 1854278 | `b5d022de9c69ca058de0e403ced070fcbe370d4e7c71d2b3b0f4a9f5e778340c` | 78 | 52 | 11 | 15 |
| P05 | 1551055 | `8f5e215269c29d2eea0a579c80bb22528a8b50a6a3c216a558b60d9ee4bb2555` | 80 | 58 | 11 | 11 |
| P07 | 1460623 | `54d610a4c3f0d97c0af756324a83e8f501dacf04bb04385ab0f85e903959e33b` | 82 | 59 | 11 | 12 |
| P09 | 2028580 | `b2d035bf0b263e791ed62ca55cc87c6643f2442b242a5bc9f6e76792bb3a755f` | 82 | 44 | 4 | 34 |
| P11 | 2450010 | `3226bb4aa1778ffd51c342fa99006e21451ec81047ec126437c0b71cf2117882` | 78 | 33 | 9 | 36 |
| P13 | 2548891 | `a66d1c8791db96712770bc28e1660d8d855646ec7510a832898ff54c8c9a590d` | 95 | 70 | 12 | 13 |
| P15 | 2128573 | `94c5557c2d8fa1ea368d7da51d16d5c58a8f9884ae6830f1013c5beb1fd973f0` | 80 | 31 | 12 | 37 |
| P17 | 2387571 | `14f8e2b500b30a70a0862580d582639940bea04ba81aa6bd8e836b5b97e32f46` | 95 | 24 | 14 | 57 |
| P19 | 2453654 | `950e7b3ea125220594d176a53cbe2e60e3a8f36c4e9a1452d718355e58d03ff1` | 81 | 30 | 5 | 46 |
| P21 | 2583344 | `a196875d93d902746dfd8f8d7b1dba9ac1e24cb396f48424ebf3054f34075ab5` | 81 | 30 | 7 | 44 |
| P23 | 2185733 | `fbcf1404fa65f66242448cb92ededd4fd4226ca43fed7a2754d0d372eab9884c` | 78 | 17 | 4 | 57 |
| P25 | 2306494 | `ee34a3c7731bbfb3e8e0543f6d1bac9bb3ad60206bfb7dfa7d43fd873858391c` | 84 | 19 | 12 | 53 |
| P27 | 2037484 | `73400a4e6c4ba55a60cd13dee87ae5f2b41496e4c8509928e118256d52888db1` | 86 | 22 | 11 | 53 |
| P29 | 2299892 | `3eb85746bfaa0140289bced3c9b3f7b727a232860723cdc60340a3e24f22e5d9` | 101 | 49 | 11 | 41 |
| P37 | 1691566 | `d30cc90043414eae075311b919d8f66a13eafaa30648c19371077930509462be` | 83 | 58 | 6 | 19 |
| P48 | 1683649 | `712cd205b167355ca32bd7661d9328fe4145796dce42a1e84f520dbe560a771e` | 65 | 47 | 15 | 3 |
| 合计 | | | 1374 | 668 | 174 | 532 |

## 整理规则

- 上游把每条断法归为三类。「通用规则」记为 `rule`，「处世方法」记为 `conduct`，原类别名保留在 `categoryLabel`。
- 「只针对某个命例」的 532 条不收。它们是课堂命例的答案，其中落在命盘时段内的已在 `mingli-cases-ts-lib` 的 `ouranic-tianji-ziwei/classroom-charts` 集合答案层。
- 编号是 `集号-序号`，序号按上游整份清单（含不收的条目）的位置编，能直接对回原文件。
- `text`、`quote`、`timecode` 照录上游的「文字」「原话」「时间码」，只去首尾空白。上游的「采用理由」「补看备注」是笔记合并过程的记录，没有收。
- `stars`、`palaces`、`transformations` 是本库按字面出现加的检索标签：合称（昌曲、魁钺、羊陀、火铃、空劫、日月、杀破狼、机月同梁、府相、辅弼、禄马）拆成各自的星；「紫微斗数」不算紫微星；命、兄弟、夫妻、子女、父母要带「宫」字才算宫名。标签只说明这条提到了什么，不表示规则的条件。
- 课程不只讲紫微，清单里也有面相、六壬、易卦、地理等内容，这些条目一般没有星宫标签。

## 权利

- 笔记文字与数据结构：CC BY 4.0，署名 Ouranic（https://ouranic.cn）。许可说明见[上游最终版 README 的「版权与许可」](https://github.com/Renhuai123/ziwei-doushu/blob/2b746f283a437d10b30c2e40f10257d13fdbadc2/research/nishi-video-reading-final/README.md)。
- 条目里的原话是倪海厦课堂讲话的短引文，不在上述授权内；成批使用按上游说明适用 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)，不可商用。本包整体以 CC BY-NC 4.0 非商用汇编发布。
