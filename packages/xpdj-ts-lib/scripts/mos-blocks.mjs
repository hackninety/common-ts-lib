// 《The Message of the Stars》RF 网页 11 页 → 按原书顺序的「标题／段落」流。
// 这里只管把网页切干净（去站头站尾、翻页提示、图片），分篇与因子标注在 mos.mjs。
import { htmlBlocks } from './html-blocks.mjs';

export const MOS_PAGES = Array.from({ length: 11 }, (_, i) => String(i + 1).padStart(2, '0'));
export const mosPageFile = (page) => `mos-rf-moseng${page}.htm`;
export const mosPageUrl = (page) => `https://www.rosicrucian.com/mos/moseng${page}.htm`;

const NAV = /^(?:Click here to (?:go back|return) to (?:the )?previous HTML page\.?|Continued on next page - click here\.?)$/i;
// 段落形式的全大写行是原书的小标题（网页有的用 <h3>，有的只是居中的 <p>）
const capsLine = (line) => /[A-Z]{3}/.test(line) && !/[a-z]/.test(line);
// 全大写但不是分节标题的行：第二十三章里定理与法则的名目，留在正文里
const INLINE_CAPS = /^(?:THEOREM [IVX]+|RULE)$/;
// 星盘图的图题（图未收）
const CHART_CAPTION = /^Chart No\. ?\d+(?: & \d+)?$/;

/**
 * 返回 { items, tail }。
 * items: [{ kind: 'heading', level: 2|3, lines: string[], page, par } | { kind: 'para', text, lead, page, par, table }]
 * tail: 原书「End of "Message of the Stars"」之后网站附加的部分（冥王星一文等），同样切成 items，只供统计，不入库。
 */
export function mosItems(readPage) {
  const items = [];
  const tail = [];
  let started = false; // 第 1 页 CHAPTER I 之前是网站的封面信息
  let ended = false;
  let images = 0;
  for (const page of MOS_PAGES) {
    const html = new TextDecoder('windows-1252').decode(readPage(mosPageFile(page)));
    const blocks = htmlBlocks(html.slice(html.search(/<body/i)));
    let seenAuthor = false;
    let lastPar; // 只有锚点、没有文字的 <p><a name="parN"></a> 常出现在标题前，段号归给紧随的块
    for (const b of blocks) {
      if (b.type === 'h1' || b.type === 'h4' || b.type === 'li' || b.type === 'hr') continue;
      if (b.type === 'h3' && b.text === 'by') continue;
      if (b.type === 'h2' && /^Max Heindel/.test(b.text)) { seenAuthor = true; continue; }
      if (!seenAuthor) continue;
      if (b.type === 'h2' && /^TABLE OF CONTENTS$/i.test(b.text)) break; // 第 11 页末尾的网站目录
      if (b.type === 'h3' && /^End of\s+"Message of the Stars"$/.test(b.text)) { ended = true; continue; }
      if (!started) {
        if (b.type === 'h2' && b.text === 'CHAPTER I') started = true;
        else continue;
      }
      const out = ended ? tail : items;
      if (b.type === 'img') { if (!ended) images++; continue; }
      const text = b.text.split('\n').filter((line) => !NAV.test(line)).join('\n');
      if (!text) { if (b.par) lastPar = b.par; continue; }
      const par = b.par ?? lastPar;
      lastPar = undefined;
      if (CHART_CAPTION.test(text)) continue;
      if (b.type === 'row') {
        const prev = out.at(-1);
        if (prev?.kind === 'para' && prev.table && prev.page === page) prev.text += `\n${text}`;
        else out.push({ kind: 'para', text, lead: '', page, par, table: true });
        continue;
      }
      const lines = text.split('\n');
      // 第二部扉页的题记网页排成 <h3>，其实是一句正文
      const epigraph = b.type === 'h3' && /^After An Extensive Practice/.test(lines[0]);
      const heading = !epigraph && (b.type === 'h2' || b.type === 'h3' || (b.type === 'p' && !b.lead && capsLine(lines[0]) && !INLINE_CAPS.test(lines[0])));
      if (heading) out.push({ kind: 'heading', level: b.type === 'h2' ? 2 : 3, lines, page, par });
      else out.push({ kind: 'para', text, lead: b.lead, page, par, table: false });
    }
  }
  return { items, tail, images };
}
