// 倪海厦《天纪》课堂断法清单：从 Renhuai123/ziwei-doushu 固定提交的最终版课堂笔记整理。
// 用法：node scripts/import-tianji-rules.mjs <上游克隆路径>（或设 OURANIC_ZIWEI_REPO）
// 产物（纳入版本库，构建不重新生成）：
//   src/data/tianji-rules-source.json  来源、许可、各集文件校验与条数（随入口同步加载）
//   src/data/tianji-rules.json         断法条目（懒加载）
//   src/chunks/tianji-rules.ts         懒加载分包模块
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const repo = process.argv[2] ?? process.env.OURANIC_ZIWEI_REPO;
assert(repo, '请给出上游仓库克隆路径');

const REVISION = '2b746f283a437d10b30c2e40f10257d13fdbadc2';
const REPOSITORY = 'https://github.com/Renhuai123/ziwei-doushu';
const BVID = 'BV1KJsLekEfA';
const NOTES = 'research/nishi-video-reading-final';
const EPISODES = ['P01', 'P03', 'P05', 'P07', 'P09', 'P11', 'P13', 'P15', 'P17', 'P19', 'P21', 'P23', 'P25', 'P27', 'P29', 'P37', 'P48'];
// 上游把每条断法归为三类。命例专属的断语不收：它们是课堂命例的答案，留在 mingli-cases-ts-lib 的答案层。
const CATEGORIES = { 通用规则: 'rule', 处世方法: 'conduct' };
const CASE_SPECIFIC = '只针对某个命例';

// 工作区文件可能经过换行转换，一律读 Git 对象的原字节。
const git = (...args) => execFileSync('git', ['-C', repo, ...args], { maxBuffer: 128 * 1024 * 1024, windowsHide: true });
assert.equal(git('rev-parse', `${REVISION}^{commit}`).toString().trim(), REVISION, '上游克隆里没有固定提交');
const blob = (file) => git('cat-file', 'blob', `${REVISION}:${file}`);
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
const seconds = (clock) => { const [minutes, rest] = clock.split(':').map(Number); return minutes * 60 + rest; };

// ── 关键词标注 ──────────────────────────────────────────────────────────
// 只标规则文字和原话里字面出现的星名、宫名与四化；这是本库加的检索标签，不是上游的分类。
const STARS = [
  '紫微', '天机', '太阳', '武曲', '天同', '廉贞', '天府', '太阴', '贪狼', '巨门', '天相', '天梁', '七杀', '破军',
  '文昌', '文曲', '左辅', '右弼', '天魁', '天钺', '禄存', '天马', '擎羊', '陀罗', '火星', '铃星', '地空', '地劫',
  '红鸾', '天喜', '天刑', '天姚',
];
// 合称拆成各自的星。「紫微斗数」是术名，先去掉再找「紫微」。
const STAR_GROUPS = {
  昌曲: ['文昌', '文曲'], 曲昌: ['文昌', '文曲'], 魁钺: ['天魁', '天钺'], 辅弼: ['左辅', '右弼'], 羊陀: ['擎羊', '陀罗'],
  火铃: ['火星', '铃星'], 空劫: ['地空', '地劫'], 日月: ['太阳', '太阴'], 杀破狼: ['七杀', '破军', '贪狼'],
  机月同梁: ['天机', '太阴', '天同', '天梁'], 府相: ['天府', '天相'], 禄马: ['禄存', '天马'],
};
// 「官禄」这类词只作宫名用；「父母」「夫妻」等日常词要带「宫」字才算。
const PALACES = [
  ['命宫', /命宫/], ['兄弟', /兄弟宫/], ['夫妻', /夫妻宫/], ['子女', /子女宫/], ['财帛', /财帛/], ['疾厄', /疾厄/],
  ['迁移', /迁移/], ['仆役', /仆役|奴仆|交友宫/], ['官禄', /官禄|事业宫/], ['田宅', /田宅/], ['福德', /福德/], ['父母', /父母宫/],
  ['身宫', /身宫/],
];
const TRANSFORMATIONS = ['化禄', '化权', '化科', '化忌'];
function tag(text) {
  const plain = text.replaceAll('紫微斗数', '').replaceAll('紫微斗數', '');
  const stars = new Set(STARS.filter((name) => plain.includes(name)));
  for (const [group, members] of Object.entries(STAR_GROUPS)) if (plain.includes(group)) for (const name of members) stars.add(name);
  return {
    stars: STARS.filter((name) => stars.has(name)),
    palaces: PALACES.filter(([, pattern]) => pattern.test(plain)).map(([name]) => name),
    transformations: TRANSFORMATIONS.filter((name) => plain.includes(name)),
  };
}

// ── 逐集读取 ────────────────────────────────────────────────────────────
const episodes = [];
const rules = [];
for (const episode of EPISODES) {
  const file = `${NOTES}/数据/${episode}.json`;
  const raw = blob(file);
  const data = JSON.parse(raw.toString('utf8'));
  assert.equal(data['集'], episode, `${episode} 的集号对不上`);
  const part = Number(episode.slice(1));
  const list = data['全集总结']['倪师的断法'];
  assert(Array.isArray(list) && list.length > 0, `${episode} 没有断法清单`);
  const counts = { rule: 0, conduct: 0, caseSpecific: 0 };
  list.forEach((item, index) => {
    assert(/^\d{2,3}:\d{2}–\d{2,3}:\d{2}$/.test(item['时间码']), `${episode} 时间码格式变了：${item['时间码']}`);
    assert(typeof item['文字'] === 'string' && item['文字'].trim(), `${episode} 第 ${index + 1} 条没有文字`);
    assert(typeof item['原话'] === 'string', `${episode} 第 ${index + 1} 条原话不是字符串`);
    if (item['类别'] === CASE_SPECIFIC) { counts.caseSpecific += 1; return; }
    const category = CATEGORIES[item['类别']];
    assert(category, `${episode} 出现未知类别：${item['类别']}`);
    counts[category] += 1;
    const [from, to] = item['时间码'].split('–');
    const start = seconds(from), end = seconds(to);
    assert(end >= start, `${episode} 时间码倒置：${item['时间码']}`);
    rules.push({
      // 序号按上游整份清单（含不收的命例断语）的位置编，方便对回原文件。
      id: `${episode}-${String(index + 1).padStart(3, '0')}`,
      episode, part, seq: index + 1, category, categoryLabel: item['类别'],
      text: item['文字'].trim(), quote: item['原话'].trim(), timecode: item['时间码'], start, end,
      notedBy: item['采用'],
      ...tag(`${item['文字']}\n${item['原话']}`),
    });
  });
  episodes.push({ episode, part, file, bytes: raw.length, sha256: sha256(raw), listed: list.length, ...counts });
}
assert.equal(new Set(rules.map((rule) => rule.id)).size, rules.length, '条目编号重复');

// 许可写在最终版 README 的「版权与许可」一节：整理文字 CC BY 4.0，所引原话另按 CC BY-NC-SA 4.0。
const readme = blob(`${NOTES}/README.md`).toString('utf8');
assert(readme.includes('文档采用 [CC BY 4.0]') && readme.includes('[CC BY-NC-SA 4.0]'), '上游笔记的许可说明变了');
const total = (key) => episodes.reduce((sum, item) => sum + item[key], 0);
const source = {
  id: 'ouranic-tianji-ziwei',
  title: '倪海厦《天纪》紫微斗数课堂断法清单',
  attribution: 'Ouranic（https://ouranic.cn）· Renhuai123/ziwei-doushu《倪海厦·天纪紫微斗数 三家笔记合并最终版》',
  repository: REPOSITORY,
  revision: REVISION,
  path: `${NOTES}/数据`,
  documentUrl: `${REPOSITORY}/tree/${REVISION}/${NOTES}`,
  section: '各集 JSON 的「全集总结 · 倪师的断法」',
  video: { platform: 'bilibili', bvid: BVID, note: '集号即该视频的分P号；回放地址由 bvid、分P与起始秒拼出。' },
  license: {
    statement: `${REPOSITORY}/blob/${REVISION}/${NOTES}/README.md`,
    notes: 'CC BY 4.0',
    notesUrl: 'https://creativecommons.org/licenses/by/4.0/',
    quotes: '条目里的「原话」是倪海厦课堂讲话的短引文，不在上游 CC BY 4.0 授权内；成批使用按上游说明适用 CC BY-NC-SA 4.0，不可商用。',
    quotesUrl: 'https://creativecommons.org/licenses/by-nc-sa/4.0/',
  },
  fidelity: 'third-party',
  provenanceNote: '文字是三个 AI 模型听课笔记的合并稿，上游各步由模型与程序完成，没有人工逐条核对；「notedBy」记所采用的是哪一家的写法。它转述课堂所讲，不等于原话，也不是经典条文。',
  selection: '收上游归为「通用规则」「处世方法」的条目；「只针对某个命例」的断语不收。星名、宫名、四化标签是本库按字面出现加的检索标签。',
  counts: { episodes: episodes.length, listed: total('listed'), rules: total('rule'), conduct: total('conduct'), caseSpecificSkipped: total('caseSpecific') },
  episodes,
};
assert.equal(rules.length, source.counts.rules + source.counts.conduct);

const data = path.join(root, 'src/data');
writeFileSync(path.join(data, 'tianji-rules-source.json'), `${JSON.stringify(source, null, 1)}\n`);
writeFileSync(path.join(data, 'tianji-rules.json'), `${JSON.stringify({ revision: REVISION, rules }, null, 1)}\n`);
writeFileSync(path.join(root, 'src/chunks/tianji-rules.ts'), `/**
 * 天纪课堂断法清单载荷
 * 生成文件（scripts/import-tianji-rules.mjs），勿手改；仅供子入口动态 import 分包使用。
 */
import data from '../data/tianji-rules.json';

export const payload: unknown = data;
`);
const tagged = rules.filter((rule) => rule.stars.length || rule.palaces.length || rule.transformations.length).length;
console.log(`已写入 ${rules.length} 条（通用规则 ${source.counts.rules}，处世方法 ${source.counts.conduct}；未收命例断语 ${source.counts.caseSpecificSkipped}）；带星宫标签 ${tagged} 条。`);
