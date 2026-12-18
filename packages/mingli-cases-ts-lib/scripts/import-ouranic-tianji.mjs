// 由上游 Renhuai123/ziwei-doushu 的固定提交生成「倪海厦《天纪》紫微课堂命例」集合。
// 用法：node scripts/import-ouranic-tianji.mjs <上游仓库本地克隆路径>（或设 OURANIC_ZIWEI_REPO）
// 一律从 git 对象读原字节（工作区文件可能被换行符转换改过），不访问网络。
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const repo = process.argv[2] ?? process.env.OURANIC_ZIWEI_REPO;
assert(repo, '需要上游仓库的本地克隆路径（参数或 OURANIC_ZIWEI_REPO）');

const SOURCE_ID = 'ouranic-tianji-ziwei';
const COLLECTION_ID = 'classroom-charts';
const SOURCE_URL = 'https://github.com/Renhuai123/ziwei-doushu';
const REVISION = '2b746f283a437d10b30c2e40f10257d13fdbadc2';
const BVID = 'BV1KJsLekEfA';
const NOTES_DIR = 'research/nishi-video-reading';
const FINAL_DIR = 'research/nishi-video-reading-final';
const ERRATA_PATH = 'docs/tianji-ziwei/勘误.md';
const RAW_PATH = `${NOTES_DIR}/README.md`;

/** 断语所据的最终版笔记不随快照入库（单集约 2 MB），在此固定字节数与 SHA-256。 */
const FINAL_NOTES = {
  P09: [2028580, 'b2d035bf0b263e791ed62ca55cc87c6643f2442b242a5bc9f6e76792bb3a755f'],
  P11: [2450010, '3226bb4aa1778ffd51c342fa99006e21451ec81047ec126437c0b71cf2117882'],
  P13: [2548891, 'a66d1c8791db96712770bc28e1660d8d855646ec7510a832898ff54c8c9a590d'],
  P15: [2128573, '94c5557c2d8fa1ea368d7da51d16d5c58a8f9884ae6830f1013c5beb1fd973f0'],
  P17: [2387571, '14f8e2b500b30a70a0862580d582639940bea04ba81aa6bd8e836b5b97e32f46'],
  P19: [2453654, '950e7b3ea125220594d176a53cbe2e60e3a8f36c4e9a1452d718355e58d03ff1'],
  P21: [2583344, 'a196875d93d902746dfd8f8d7b1dba9ac1e24cb396f48424ebf3054f34075ab5'],
  P23: [2185733, 'fbcf1404fa65f66242448cb92ededd4fd4226ca43fed7a2754d0d372eab9884c'],
  P25: [2306494, 'ee34a3c7731bbfb3e8e0543f6d1bac9bb3ad60206bfb7dfa7d43fd873858391c'],
  P27: [2037484, '73400a4e6c4ba55a60cd13dee87ae5f2b41496e4c8509928e118256d52888db1'],
  P29: [2299892, '3eb85746bfaa0140289bced3c9b3f7b727a232860723cdc60340a3e24f22e5d9'],
  P37: [1691566, 'd30cc90043414eae075311b919d8f66a13eafaa30648c19371077930509462be'],
};

const git = (...args) => execFileSync('git', ['-C', repo, ...args], { maxBuffer: 128 * 1024 * 1024, windowsHide: true });
const blob = (path) => git('cat-file', 'blob', `${REVISION}:${path}`);
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
const BRANCHES = '子丑寅卯辰巳午未申酉戌亥';

// ── 原件快照：26 张逐格命盘 + 所据的说明与许可文本 ──
const chartPaths = git('ls-tree', '-r', '--name-only', '-z', REVISION, '--', `${NOTES_DIR}/康奈尔笔记/`)
  .toString('utf8').split('\0').filter((path) => /\/图\/命盘-[^/]+\.json$/.test(path)).sort();
assert.equal(chartPaths.length, 26, '上游命盘文件数变了');
const originals = [...chartPaths, RAW_PATH, `${NOTES_DIR}/LICENSE`, `${FINAL_DIR}/README.md`, 'docs/tianji-ziwei/LICENSE.md', ERRATA_PATH];
const upstreamRoot = join(root, 'docs/upstream', SOURCE_ID);
rmSync(upstreamRoot, { recursive: true, force: true });
const files = [];
for (const path of originals) {
  const bytes = blob(path), target = join(upstreamRoot, path);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, bytes);
  files.push({ path, bytes: bytes.length, sha256: sha256(bytes) });
}
writeFileSync(join(upstreamRoot, 'snapshot.json'), JSON.stringify({ schemaVersion: 1, sourceId: SOURCE_ID, sourceUrl: SOURCE_URL, revision: REVISION, files }, null, 2) + '\n');

// ── 断语：最终版笔记「全集总结·倪师的断法」 ──
const seconds = (clock) => { const [m, s] = clock.split(':').map(Number); return m * 60 + s; };
const rulings = {};
for (const [episode, [bytes, digest]] of Object.entries(FINAL_NOTES)) {
  const raw = blob(`${FINAL_DIR}/数据/${episode}.json`);
  assert.equal(raw.length, bytes, `${episode} 最终版笔记字节数变了`);
  assert.equal(sha256(raw), digest, `${episode} 最终版笔记内容变了`);
  rulings[episode] = JSON.parse(raw.toString('utf8'))['全集总结']['倪师的断法'].map((item) => {
    assert(/^\d{2}:\d{2}–\d{2}:\d{2}$/.test(item['时间码']), `${episode} 时间码格式变了：${item['时间码']}`);
    assert(item['采用'], `${episode} 出现未采用的断法条目`);
    return { ...item, start: seconds(item['时间码'].split('–')[0]) };
  });
}

// 主题只据上游给各视频段起的标题人工归类，不读断语正文。
const TOPIC_RULES = [
  ['relationship', /婚|夫妻|偏房|红鸾|天喜|克妻|丧夫|丧妻|孤鸾|同居|刑夫|二妻|死别/],
  ['family', /父|母|兄弟|子女|六亲|领养|无子|丧子|婆媳/],
  ['career', /官禄|事业|公职|经商|合伙|武职/],
  ['wealth', /财|豪门|祖业/],
  ['health', /疾厄|癌|寿限/],
  ['education', /读书/],
  ['timing', /定时辰/],
];
const star = (item) => {
  const marks = [item['亮度'], item['四化'] ? `化${item['四化']}` : null].filter(Boolean);
  return `${item['星']}${marks.length ? `(${marks.join('·')})` : ''}`;
};
const group = (label, items) => (items.length ? `｜${label}：${items.map(star).join('、')}` : '');

// 按集、再按在该集里出场的先后排（文件名里的「例一、例三、例二」不是码位顺序）。
const charts = chartPaths.map((path) => ({ path, chart: JSON.parse(blob(path).toString('utf8')) }))
  .sort((a, b) => a.chart['集'].localeCompare(b.chart['集']) || a.chart['视频段'][0]['起秒'] - b.chart['视频段'][0]['起秒']);
// 相邻两段的起止秒带小数，同一秒可能同时落在前段末尾与后段开头：归给起点最晚的那一段。
const owner = (episode, start) => charts.filter(({ chart }) => chart['集'] === episode)
  .flatMap(({ chart }) => chart['视频段'].map((segment) => ({ id: chart['编号'], from: Math.floor(segment['起秒']), to: segment['止秒'] })))
  .filter((segment) => start >= segment.from && start < segment.to)
  .sort((a, b) => b.from - a.from)[0]?.id;

const cases = [];
for (const { path, chart } of charts) {
  const episode = chart['集'], part = Number(episode.slice(1));
  assert(FINAL_NOTES[episode] && Number.isInteger(part), `未登记的集：${episode}`);
  const segments = chart['视频段'];
  const labels = segments.map((segment) => segment['命例']).join('\n');
  const male = /男命/.test(labels), female = /女命/.test(labels);
  let gender = male === female ? 'unknown' : male ? 'male' : 'female';
  const birthNotes = ['上游没有公开本例的生辰；本库只收视频里贴出的盘面，不由盘面反推补入。'];
  if (gender !== 'unknown') birthNotes.push('性别据上游给本例视频段起的标题（「男命」「女命」）。');
  if (chart['编号'] === 'P09-命宫甲午') {
    gender = 'female';
    birthNotes.push('性别据上游命盘数据所记的盘头「辛丑年三月阴女金四局」。');
  }
  const topics = TOPIC_RULES.filter(([, pattern]) => pattern.test(labels)).map(([id]) => id);

  const cells = Object.entries(chart['格']).sort(([a], [b]) => BRANCHES.indexOf(a) - BRANCHES.indexOf(b));
  const context = [
    `资料性质：倪海厦《天纪》紫微斗数课 ${episode} 的课堂命例。盘面出自视频后期贴出的电子命盘（视频上传者所加，不是倪师原话），由上游逐帧转写后逐格重排；亮度照视频所标，视频没标的留空。下列文字由本库据上游逐格数据排出，逐格原件见参考盘。`,
    `视频：哔哩哔哩 ${BVID} 第 ${part} 分P，本盘出现在 ${segments.map((segment) => segment['时间']).join('、')}。`,
    `命宫 ${chart['命宫']}；身宫${chart['身宫'] ? `在${chart['身宫']}` : '视频里未见'}。`,
    ...cells.map(([branch, cell]) => `${branch}宫 ${cell['宫干支'] || '干支未见'}｜${cell['宫名'] || '宫名未见'}${cell['宫序推'] ? '（宫名按宫序推出）' : ''}${cell['身宫'] ? '·身宫' : ''}`
      + group('主星', cell['主星']) + group('辅星', cell['辅星']) + group('杂曜', cell['杂曜'])
      + (cell['认不出'].length ? `｜未认出：${cell['认不出'].join('、')}` : '')),
  ];
  if (chart['视频里没出现的格'].length) context.push(`视频里没有贴出的宫：${chart['视频里没出现的格'].join('、')}。`);

  const line = (item) => `${episode} ${item['时间码']}｜${item['文字']}｜原话：${item['原话']}`
    + (item['补看备注']?.length ? `｜上游补看备注：${item['补看备注'].map((note) => (typeof note === 'string' ? note : JSON.stringify(note))).join('；')}` : '')
    + `｜回放 https://www.bilibili.com/video/${BVID}?p=${part}&t=${item.start}`;
  const mine = rulings[episode].filter((item) => owner(episode, item.start) === chart['编号']);
  const knownEvents = {};
  const specific = mine.filter((item) => item['类别'] === '只针对某个命例').map(line);
  const general = mine.filter((item) => item['类别'] === '通用规则').map(line);
  if (specific.length) knownEvents['课堂断语'] = specific;
  if (general.length) knownEvents['讲本例时提到的通则'] = general;
  const notes = [
    `断语出处：上游最终版课堂笔记 ${FINAL_DIR}/数据/${episode}.json 的「全集总结·倪师的断法」，按起始时间落在本盘视频段内归入。「课堂断语」是上游归为「只针对某个命例」的条目，「讲本例时提到的通则」是同一时段里上游归为「通用规则」的条目；时段内偶有讲到别的命例或假设例的话，照上游分类保留。`,
    '断语是上游对课堂讲述的转述，原话为倪海厦课堂口述的短引文；均未经本库独立核实，也不是对任何其他命主的预测。',
    ...segments.map((segment) => `上游视频段标题：${segment['时间']}（${segment['类型']}）${segment['命例']}`),
  ];
  if (chart['编号'] === 'P09-命宫甲午') {
    notes.push(`上游勘误（${ERRATA_PATH} 第 1 条）：倪师讲本例时把文昌化忌说在酉宫田宅，并据此断 34–43 大限整限化忌；上游按视频里的完整盘面与安星规则验算，文昌应在子宫（迁移），酉宫与该大限都不化忌，出事的是 1994 甲戌年太阳化忌落在大限宫的那一年。本盘逐格数据已按完整盘面把文昌放在子宫。`);
  }

  // 参考盘保留上游逐格对象；段标题与「出现在」会在揭晓前透露断语，移到答案备注里。
  const reference = structuredClone(chart);
  for (const segment of reference['视频段']) { delete segment['命例']; delete segment['并入依据']; }
  for (const cell of Object.values(reference['格'])) delete cell['出现在'];

  cases.push({
    personId: chart['编号'],
    title: `天纪紫微课堂命例 ${chart['编号']}${chart['编号'].includes(chart['命宫']) ? '' : `（命宫${chart['命宫']}）`}`,
    gender,
    method: 'ziwei',
    methodRaw: '紫微斗数（倪海厦《天纪》课堂命例）',
    birth: {
      year: null, month: null, day: null, hour: null, minute: null, place: null, approximate: null,
      timeRaw: null, raw: null, timePrecision: 'unknown', timezone: null, utcOffset: null, dst: null, birthNotes,
    },
    topics: topics.length ? topics : ['unknown'],
    topicOrigin: 'manual',
    context,
    documentUrl: `${SOURCE_URL}/blob/${REVISION}/${encodeURI(path)}`,
    questions: [],
    answerData: { answers: [], knownEvents, notes },
    referenceCharts: {
      engine: { bazi: '未提供', ziwei: '视频后期电子命盘的逐帧转写（上游「叠图定稿-v2」逐格重排），不是排盘引擎的输出' },
      defaultTimeConvention: '不适用：上游没有给出出生时刻，盘面照视频所贴',
      bazi: null,
      ziwei: reference,
      conventions: {
        dayRollover: '不适用',
        note: '上游逐格对象照录，只删去会在揭晓前透露断语的三处文字（视频段的「命例」标题与「并入依据」、各格的「出现在」）；完整原件见快照。没列出的地支是视频里没贴过的格，星曜只收视频里出现的，不代表整盘齐全。不是宿主重新排盘的结果。',
      },
    },
  });
}

const document = {
  schemaVersion: 1,
  source: {
    id: SOURCE_ID,
    title: 'Ouranic 倪海厦《天纪·紫微斗数》逐帧精读（课堂笔记与命盘重排）',
    url: SOURCE_URL,
    revision: REVISION,
    license: {
      code: 'MIT',
      content: '课堂笔记与命盘重排数据：CC BY 4.0（Ouranic）。其中引用的倪海厦原话不在该授权内，著作权归原权利人；成批使用按上游 docs/tianji-ziwei 的 CC BY-NC-SA 4.0，不可商用。',
      notice: '命盘是视频上传者后期所贴电子命盘的转写，不是倪师原话。命例为真人，上游不公开由盘面反推的生辰，本库也不补。断语是课堂讲述的转述，未经独立核实。',
    },
    attribution: 'Ouranic（https://ouranic.cn）· Renhuai123/ziwei-doushu；课程：倪海厦《天纪》紫微斗数',
    snapshotPath: `docs/upstream/${SOURCE_ID}/snapshot.json`,
  },
  collection: {
    id: COLLECTION_ID,
    title: '倪海厦《天纪》紫微斗数课堂命例（视频电子命盘逐格重排）',
    kind: 'curated',
    year: null,
    answerSource: 'secondary',
    rawPath: RAW_PATH,
    questionSources: [],
    answerSources: [`${SOURCE_URL}/tree/${REVISION}/${FINAL_DIR}`],
    scoring: null,
  },
  cases,
};
writeFileSync(join(root, 'data/collections', `${SOURCE_ID}--${COLLECTION_ID}.json`), JSON.stringify(document, null, 1) + '\n');
const count = (key) => cases.reduce((sum, item) => sum + (item.answerData.knownEvents[key]?.length ?? 0), 0);
console.log(`已写入 ${cases.length} 例；课堂断语 ${count('课堂断语')} 条，通则 ${count('讲本例时提到的通则')} 条；原件 ${files.length} 个。`);
