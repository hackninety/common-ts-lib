import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  buildCasePrompt, getCaseIndex, getCollections, getSources,
  loadCase, loadCaseAnswers, loadReferenceCharts,
} from '../index.js';

const SOURCE = 'ouranic-tianji-ziwei', COLLECTION = 'classroom-charts';
const upstream = fileURLToPath(new URL(`../../docs/upstream/${SOURCE}/`, import.meta.url));
const snapshot = JSON.parse(readFileSync(`${upstream}snapshot.json`, 'utf8')) as {
  revision: string; files: { path: string; bytes: number; sha256: string }[];
};
const chartFiles = snapshot.files.filter((file) => /\/图\/命盘-[^/]+\.json$/.test(file.path));
const original = (path: string) => JSON.parse(readFileSync(`${upstream}${path}`, 'utf8'));

describe('倪海厦《天纪》紫微课堂命例', () => {
  it('原件逐字节对得上快照，并带着许可与勘误原文', () => {
    expect(snapshot.revision).toBe('2b746f283a437d10b30c2e40f10257d13fdbadc2');
    expect(chartFiles).toHaveLength(26);
    for (const file of snapshot.files) {
      const bytes = readFileSync(`${upstream}${file.path}`);
      expect(bytes.length, file.path).toBe(file.bytes);
      expect(createHash('sha256').update(bytes).digest('hex'), file.path).toBe(file.sha256);
    }
    const paths = snapshot.files.map((file) => file.path);
    expect(paths).toEqual(expect.arrayContaining([
      'research/nishi-video-reading/LICENSE', 'research/nishi-video-reading-final/README.md',
      'docs/tianji-ziwei/LICENSE.md', 'docs/tianji-ziwei/勘误.md',
    ]));
    const source = getSources().find((item) => item.id === SOURCE)!;
    expect(source.revision).toBe(snapshot.revision);
    expect(source.license.content).toContain('CC BY 4.0');
    expect(source.license.content).toContain('CC BY-NC-SA 4.0');
  });

  it('26 例都是无题的紫微叙述案例，不带生辰', async () => {
    const collection = getCollections().find((item) => item.sourceId === SOURCE && item.id === COLLECTION)!;
    expect(collection).toMatchObject({ kind: 'curated', caseCount: 26, questionCount: 0, answerSource: 'secondary' });
    const index = getCaseIndex({ sourceId: SOURCE });
    expect(index).toHaveLength(26);
    expect(getCaseIndex({ method: 'ziwei', sourceId: SOURCE })).toHaveLength(26);
    expect(new Set(index.map((item) => item.id)).size).toBe(26);
    for (const item of index) {
      expect(item).toMatchObject({ method: 'ziwei', questionCount: 0, timePrecision: 'unknown', timezoneKnown: false, hasReferenceCharts: true });
      const study = (await loadCase(item.id))!;
      const birth = study.profile.birth;
      expect([birth.year, birth.month, birth.day, birth.hour, birth.minute, birth.raw, birth.timezone]).toEqual([null, null, null, null, null, null, null]);
      expect(birth.birthNotes?.[0]).toContain('不由盘面反推');
      expect(study.provenance.documentUrl).toContain(`/blob/${snapshot.revision}/`);
      expect(study.questions).toEqual([]);
    }
    expect(index.filter((item) => item.gender === 'unknown')).toHaveLength(10);
    // 题前盘面可检索；只出现在段标题或断语里的话搜不到。
    expect(getCaseIndex({ sourceId: SOURCE, query: '命宫 贪狼(旺)' }).map((item) => item.personId)).toContain('P09-命宫甲午');
    expect(getCaseIndex({ sourceId: SOURCE, query: '文昌(得·化忌)' }).map((item) => item.personId)).toEqual(['P09-命宫甲午']);
    for (const hidden of ['太阳化忌', '日月反背', '偏房', '只有七杀跟擎羊']) expect(getCaseIndex({ sourceId: SOURCE, query: hidden })).toEqual([]);
  });

  it('练习模式只给盘面，段标题、断语与勘误要显式揭晓才出现', async () => {
    const id = `${SOURCE}/${COLLECTION}/P09-命宫甲午`;
    const study = (await loadCase(id))!;
    const practice = buildCasePrompt(study);
    expect(practice).toContain('午宫 甲午｜命宫｜主星：贪狼(旺)');
    expect(practice).toContain('子宫 庚子｜迁移｜主星：紫微(平)｜辅星：文昌(得·化忌)');
    expect(practice).toContain('不是倪师原话');
    // 叙述命例没有选择题：不留空的题目栏。
    expect(practice.startsWith('【命例研读】')).toBe(true);
    expect(practice).toContain('案例资料（揭晓前可见）：');
    expect(practice).not.toMatch(/^题目：$/m);
    for (const hidden of ['太阳化忌', '日月反背', '勘误', '原话：']) expect(practice).not.toContain(hidden);
    expect(JSON.stringify(study)).not.toMatch(/大限流年：|只有七杀跟擎羊/);

    const answers = (await loadCaseAnswers(id))!;
    expect(answers.answerSource).toBe('secondary');
    expect(answers.knownEvents['课堂断语']).toHaveLength(29);
    expect(answers.knownEvents['课堂断语'][0]).toMatch(/^P09 \d{2}:\d{2}–\d{2}:\d{2}｜.+｜原话：「.+」｜回放 https:\/\/www\.bilibili\.com\/video\/BV1KJsLekEfA\?p=9&t=\d+$/);
    expect(answers.notes.join('\n')).toContain('文昌应在子宫');
    expect(answers.notes.join('\n')).toContain('大限流年：34–43 太阳化忌');
    expect(buildCasePrompt(study, { mode: 'practice', answers })).not.toContain('课堂断语');
    expect(buildCasePrompt(study, { mode: 'reference', answers, maxChars: 60000 })).toContain('只有七杀跟擎羊');
    expect(buildCasePrompt(study, { mode: 'reference', answers, maxChars: 60000 })).toContain('上游记载的「课堂断语」（未独立核实）：');
  });

  it('参考盘照录上游逐格数据，只删去会透露断语的三处文字', async () => {
    let cells = 0;
    for (const file of chartFiles) {
      const upstreamChart = original(file.path);
      const id = `${SOURCE}/${COLLECTION}/${upstreamChart['编号']}`;
      const reference = (await loadReferenceCharts(id))!;
      expect(reference.status).toBe('upstream-reference');
      expect(reference.bazi).toBeNull();
      expect(reference.engine.ziwei).toContain('不是排盘引擎的输出');
      const expected = structuredClone(upstreamChart);
      for (const segment of expected['视频段']) { delete segment['命例']; delete segment['并入依据']; }
      for (const cell of Object.values<Record<string, unknown>>(expected['格'])) { delete cell['出现在']; cells++; }
      expect(reference.ziwei).toEqual(expected);
      expect(JSON.stringify(reference.ziwei)).not.toContain('"出现在"');
      // 每条断语都落在本盘的视频时段内。
      const answers = (await loadCaseAnswers(id))!;
      const within = (line: string) => {
        const [, minutes, seconds] = /^P\d{2} (\d{2}):(\d{2})–/.exec(line)!;
        const start = Number(minutes) * 60 + Number(seconds);
        return upstreamChart['视频段'].some((segment: Record<string, number>) => start >= Math.floor(segment['起秒']) && start < segment['止秒']);
      };
      for (const lines of Object.values(answers.knownEvents)) for (const line of lines) expect(within(line), `${id}: ${line.slice(0, 40)}`).toBe(true);
    }
    expect(cells).toBe(283);
  });
});
