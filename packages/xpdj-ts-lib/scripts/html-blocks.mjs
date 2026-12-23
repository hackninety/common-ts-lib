// RF 网站页面（FrontPage 生成的 HTML，windows-1252）→ 线性块序列。
// 只做文本解析：不执行脚本、不跟随链接、不取图片。
const ENT = { nbsp: ' ', quot: '"', amp: '&', gt: '>', lt: '<', apos: "'" };
export const decodeEntities = (s) =>
  s.replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, name) => {
    if (name[0] === '#') return String.fromCodePoint(name[1].toLowerCase() === 'x' ? parseInt(name.slice(2), 16) : parseInt(name.slice(1), 10));
    return ENT[name.toLowerCase()] ?? m;
  });

const CELL = '\u0001';
const clean = (s) => decodeEntities(s.replace(/<[^>]*>/g, '')).replace(/\s+/g, ' ').trim();
// 一行里的表格单元以「 | 」相连，空单元丢弃
const cleanLine = (s) => s.split(CELL).map(clean).filter(Boolean).join(' | ');

/**
 * 把一页切成块：{ type: 'h1'..'h6'|'p'|'li'|'row'|'img'|'hr', text, lead, par }
 * - 块边界：<p> <h1-6> <center> <hr> <ul> <li> <table> <tr> <blockquote> <div> 及其闭合标签；
 *   <br> 是块内换行（text 里为 \n）；<td> 是行内单元分隔。
 * - lead：段首的 <i><b>…</b></i>（或 <b><i>…</i></b>）粗斜体起句，原书用它标出「某星在某宫／某座／某相位」。
 * - par：段内第一个 <a name="parN"> 的 N（网站自编段号，同页内唯一，用作来源地址的锚点）。
 * 行内标签（<i> <b> <a> <font> <u>）只取文字，实体还原，连续空白并成一个空格。
 */
export function htmlBlocks(html) {
  const blocks = [];
  const re = /<(\/?)(p|h[1-6]|center|hr|ul|ol|li|table|tr|td|th|blockquote|div|img)\b([^>]*)>/gi;
  let type = 'p';
  let buf = '';
  let last = 0;
  const flush = () => {
    const raw = buf;
    buf = '';
    const par = /<a\s+name="par(\d+)"/i.exec(raw)?.[1];
    const m = /^(?:\s|&nbsp;|<a\s+name="[^"]*">|<\/a>|<font[^>]*>|<\/font>)*<(i|b)>\s*<(b|i)>([\s\S]*?)<\/\2>\s*<\/\1>/i.exec(raw);
    const lead = m && m[1].toLowerCase() !== m[2].toLowerCase() ? clean(m[3]) : '';
    const text = raw.split(/<br\s*\/?>/i).map(cleanLine).filter(Boolean).join('\n');
    if (text || par) blocks.push({ type, text, lead, par: par ? Number(par) : undefined });
  };
  let m;
  while ((m = re.exec(html))) {
    buf += html.slice(last, m.index);
    last = re.lastIndex;
    const closing = m[1] === '/';
    const tag = m[2].toLowerCase();
    if (tag === 'td' || tag === 'th') { buf += CELL; continue; }
    flush();
    if (tag === 'img') { blocks.push({ type: 'img', text: /src="([^"]*)"/i.exec(m[3])?.[1] ?? '', lead: '' }); continue; }
    if (tag === 'hr') { blocks.push({ type: 'hr', text: '', lead: '' }); continue; }
    if (closing) type = 'p';
    else if (/^h\d$/.test(tag)) type = tag;
    else if (tag === 'li') type = 'li';
    else if (tag === 'tr') type = 'row';
    else type = 'p';
  }
  buf += html.slice(last);
  flush();
  return blocks;
}
