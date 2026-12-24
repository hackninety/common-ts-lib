# 译文层

[0.3.1 逐篇校对记录](review-0.3.1.md)列出 164 篇的核对重点、修订段数、术语取法与异文处理方式。

英文原文之外，每篇可以另带一份中文译文。译文是 AI 译文，和原文分开存放、分开标注：`getEntry()` 的 `translation` 字段、`getDocMarkdown()` 的「## 中文译文（AI 译，<署名>）」一节。

本目录不随包发布。`npm run gen` 把这里的译文合并成 `data/books/<bookId>.zh.json`，并在篇目上标 `translated`、在书目上标 `translation`。没有任何译文时 gen 照常运行。

## 目录

```
translations/
  <bookId>/
    _meta.json        译者署名
    001-025.json      译文分片，文件名随意，可以有多个
    _todo/            待译分片（导出脚本生成，gen 不读）
```

gen 只读 `translations/<bookId>/` 顶层的 `*.json`；下划线开头的文件和目录都不算译文分片。

## `_meta.json`

```json
{ "by": "<实际使用的模型名>", "language": "zh-Hans" }
```

`by` 是本书默认译者署名，写实际使用的模型名；`language` 目前只支持 `zh-Hans`。目录里有译文而缺 `_meta.json` 或 `by` 时 gen 报错。

## 译文分片

```json
{
  "142": { "source": "3f9a1c0b7d2e", "text": "中文译文，Markdown" },
  "143": { "source": "a0b1c2d3e4f5", "text": "……" }
}
```

- 键是书内篇号（`getEntries(bookId)` 的 `id`）。
- `source` 是源文指纹：该篇英文正文（UTF-8）sha256 的前 12 位十六进制。原文重新解析后有变动、或篇号漂移，指纹就对不上。
- 分片条目可另写 `by`（非空单行），覆盖本书默认值。输出的 `translationBy` 为该篇署名，`translation.by` 只作全书汇总。
- `text` 是译文，Markdown；段落之间空一行，与原文段落对应。

gen 逐条校验，下列情况直接报错并指出文件和篇号：

- 篇号在该书里不存在；
- `source` 与当前正文的指纹不符；
- 同一篇出现在两个分片里；
- `text` 为空，或条目不是 `{ source, text }` 的形式。

## 导出待译分片

```
npm run gen
node scripts/export-for-translation.mjs <bookId> [--only-factors] [--chunk 25]
```

把还没有译文的篇按原书顺序切片，写到 `translations/<bookId>/_todo/part-NNN.json`。每片是数组：

```json
[{ "id": "142", "source": "3f9a1c0b7d2e", "title": "金星在白羊座", "titleOriginal": "Venus in Aries", "group": "金星 · 十二星座", "factors": ["planet-in-sign/venus/aries"], "content": "英文正文" }]
```

`--only-factors` 只导出带因子标签的篇（行星落宫、落座、相位等）；`--chunk` 是每片篇数，默认 25。每次运行都会重写 `_todo/` 里的 `part-*.json`。译完把结果按上面「译文分片」的格式存到 `translations/<bookId>/` 顶层，`source` 原样带回，再跑 `npm run gen`。

## 核对译文分片

```
node scripts/check-translation-part.mjs <bookId> <NNN>…
```

拿 `translations/<bookId>/part-NNN.json` 对 `_todo/part-NNN.json`：篇号一一对应、`source` 一致、译文非空、段数与原文相同、没有成句的英文漏译、译文与原文的字符数比不反常。只在译文与待译分片同号时可用；待译分片重出之后以 `npm run gen` 的校验为准。
