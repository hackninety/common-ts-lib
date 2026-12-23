// 网页文本与 1918 年版扫描 OCR 的逐段比对。
//
// 两边先规范化成词序列：小写；破折号当空格；连字符连同其后的空白（含 OCR 的行末断词）去掉，把两半接起来；
// 撇号去掉；其余非字母数字一律当分隔。OCR 另外先剔掉页眉（「4  THE MESSAGE OF THE STARS」「章名 + 页码」）和孤立页码行。
//
// 一段的覆盖率 = 该段的词按原顺序能在 OCR 对应位置对上的比例（最长公共子序列 ÷ 段长）。
// 对应位置靠 4 词片段投票定位：段内每个 4 词片段在 OCR 里的出现位置减去它在段内的位置，票数最集中的几个偏移
// 各算一次，取覆盖率最高的。不足 12 词或投不出票的短段，在上一段落点前后滑窗找最佳位置。
// 段首标签的例外：1918 年版把行星、相位排成符号（☉ ✶ △ 等），OCR 认不出，网页则拼写成词（如关键词表的
// 「Sun sextile or trine:」）。段首连续对不上的词若全是行星、星座、相位名及其连接词，且其后还有至少 5 个词可比，
// 这一小段标签不计入分母。段中的差异不享受这一例外。
// 同时给出 5 词片段覆盖率（段内 5 词片段在 OCR 全文中出现的比例）作参照，不用于取舍。
export function normWords(text) {
  return text
    .toLowerCase()
    .replace(/[\u2013\u2014]|--+/g, ' ')
    .replace(/([a-z0-9])-\s*(?=[a-z0-9])/g, '$1')
    .replace(/['\u2018\u2019]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean);
}

export function ocrWords(text) {
  const kept = text
    .replace(/\r\n/g, '\n')
    .split('\n')
    .filter((line) => {
      const t = line.trim();
      if (/^\d+$/.test(t)) return false;
      if (/^\d+\s+THE\s+MESSAGE\s+OF\s+THE\s+STARS$/.test(t)) return false;
      if (/^[A-Z][A-Z ,'.\-]{8,}\s+\d+$/.test(t) && !/[a-z]/.test(t)) return false;
      return true;
    });
  return normWords(kept.join('\n'));
}

const GLYPH = new Set([
  'sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune',
  'aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces',
  'conjunction', 'parallel', 'sextile', 'square', 'trine', 'opposition',
]);
const CONNECTIVE = new Set(['or', 'and', 'to', 'the', 'in', 'with', 'of']);

/** 最长公共子序列；返回 a 中各词是否对上 */
function align(a, b) {
  const n = a.length;
  const m = b.length;
  const width = m + 1;
  const dp = new Uint16Array((n + 1) * width);
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i * width + j] = a[i] === b[j] ? dp[(i + 1) * width + j + 1] + 1 : Math.max(dp[(i + 1) * width + j], dp[i * width + j + 1]);
    }
  }
  const matched = new Uint8Array(n);
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) { matched[i] = 1; i++; j++; }
    else if (dp[(i + 1) * width + j] >= dp[i * width + j + 1]) i++;
    else j++;
  }
  return { length: dp[0], matched };
}

function score(w, window) {
  const { length, matched } = align(w, window);
  let label = 0; // 段首对不上的符号标签长度
  let glyphs = 0;
  while (label < w.length && !matched[label] && (GLYPH.has(w[label]) || CONNECTIVE.has(w[label]))) {
    if (GLYPH.has(w[label])) glyphs++;
    label++;
  }
  if (!glyphs || w.length - label < 5) label = 0;
  return length / (w.length - label);
}

export function createCollator(ocrText) {
  const words = ocrWords(ocrText);
  const gram4 = new Map();
  const gram5 = new Set();
  for (let i = 0; i + 4 <= words.length; i++) {
    const key = `${words[i]} ${words[i + 1]} ${words[i + 2]} ${words[i + 3]}`;
    const list = gram4.get(key);
    if (list) list.push(i);
    else gram4.set(key, [i]);
    if (i + 5 <= words.length) gram5.add(`${key} ${words[i + 4]}`);
  }
  let cursor = 0; // 上一段在 OCR 里的落点（两书段落次序相同）

  /** @returns {{ words: number, coverage: number, gram5: number|null, at: number }} */
  function match(text) {
    const w = normWords(text);
    const n = w.length;
    if (!n) return { words: 0, coverage: 1, gram5: null, at: cursor };
    let g5 = null;
    if (n >= 5) {
      let hit = 0;
      for (let i = 0; i + 5 <= n; i++) if (gram5.has(w.slice(i, i + 5).join(' '))) hit++;
      g5 = hit / (n - 4);
    }
    let coverage = -1;
    let at = cursor;
    if (n >= 12) {
      const votes = new Map();
      for (let i = 0; i + 4 <= n; i++) {
        const list = gram4.get(`${w[i]} ${w[i + 1]} ${w[i + 2]} ${w[i + 3]}`);
        if (!list || list.length > 40) continue;
        for (const pos of list) {
          const bucket = Math.floor((pos - i) / 32);
          votes.set(bucket, (votes.get(bucket) ?? 0) + 1);
        }
      }
      const ranked = [...votes.keys()]
        .map((bucket) => ({ bucket, total: votes.get(bucket) + (votes.get(bucket + 1) ?? 0) }))
        .filter((c) => c.total >= 2)
        // 票数相同取离上一段落点近的，保证结果确定
        .sort((x, y) => y.total - x.total || Math.abs(x.bucket * 32 - cursor) - Math.abs(y.bucket * 32 - cursor) || x.bucket - y.bucket)
        .slice(0, 4);
      for (const c of ranked) {
        const from = Math.max(0, c.bucket * 32 - 24);
        const to = Math.min(words.length, c.bucket * 32 + 64 + n + Math.ceil(n * 0.25) + 24);
        const value = score(w, words.slice(from, to));
        if (value > coverage) { coverage = value; at = Math.max(0, c.bucket * 32); }
      }
    }
    if (coverage < 0.85) {
      // 短段或投票落空：在上一段落点前后滑窗，窗口略宽于段长
      const from = Math.max(0, cursor - 400);
      const to = Math.min(words.length, cursor + 2500);
      const size = n + Math.max(2, Math.ceil(n * 0.3));
      const vocabulary = new Set(w);
      for (let s = from; s < to; s++) {
        if (!vocabulary.has(words[s])) continue;
        const value = score(w, words.slice(s, s + size));
        if (value > coverage) { coverage = value; at = s; if (value >= 1) break; }
      }
    }
    if (coverage < 0) coverage = 0;
    if (coverage >= 0.85) cursor = at + n;
    return { words: n, coverage, gram5: g5, at };
  }
  return { match, totalWords: words.length };
}
