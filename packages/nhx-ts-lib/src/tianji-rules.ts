/**
 * 天纪课堂断法清单子入口 —— `import { findTianjiRules } from 'nhx-ts-lib/tianji-rules'`
 *
 * 倪海厦《天纪》紫微斗数课 17 集里讲到的通则与处世方法，共 842 条，每条带集号、时间码、
 * 课堂原话短引文和回放地址。底本是 Ouranic（Renhuai123/ziwei-doushu）三家 AI 笔记合并最终版
 * 各集「全集总结 · 倪师的断法」，固定在一个上游提交上；来源信息随入口同步可取，条目整包懒加载（约 0.5MB）。
 *
 * 文字是课堂所讲的转述，上游没有人工逐条核对；它不是原话，也不是经典条文。
 * 命例专属的断语不在这里，见 mingli-cases-ts-lib 的课堂命例答案层。
 */
import { fold } from './normalize';
import sourceData from './data/tianji-rules-source.json';

/** rule = 上游的「通用规则」；conduct = 上游的「处世方法」 */
export type TianjiRuleCategory = 'rule' | 'conduct';

export interface TianjiRule {
  /** 稳定编号：集号 + 该条在上游整份清单里的序号，如 `P09-017` */
  id: string;
  /** 集号，同时是回放视频的分P，如 `P09` */
  episode: string;
  part: number;
  seq: number;
  category: TianjiRuleCategory;
  /** 上游的类别原文 */
  categoryLabel: string;
  /** 笔记对课堂所讲的转述 */
  text: string;
  /** 课堂原话短引文（字幕文字，上游逐字核过字幕） */
  quote: string;
  /** 本集内的起止时间，分:秒–分:秒 */
  timecode: string;
  /** 起止秒 */
  start: number;
  end: number;
  /** 采用了哪一家模型的写法（Astra / Kimi / DeepSeek） */
  notedBy: string;
  /** 文字与原话里字面出现的星名（合称已拆开）；本库加的检索标签 */
  stars: string[];
  /** 字面出现的宫名；「仆役」含奴仆、交友宫，「官禄」含事业宫 */
  palaces: string[];
  /** 字面出现的四化 */
  transformations: string[];
}

export interface TianjiRuleEpisode {
  episode: string;
  part: number;
  /** 上游文件路径、字节数与 SHA-256（固定提交上的 Git 对象） */
  file: string;
  bytes: number;
  sha256: string;
  /** 上游该集清单总条数 */
  listed: number;
  rule: number;
  conduct: number;
  /** 未收的命例专属断语条数 */
  caseSpecific: number;
}

export interface TianjiRuleSource {
  id: string;
  title: string;
  attribution: string;
  repository: string;
  revision: string;
  path: string;
  documentUrl: string;
  section: string;
  video: { platform: string; bvid: string; note: string };
  license: { statement: string; notes: string; notesUrl: string; quotes: string; quotesUrl: string };
  fidelity: 'third-party';
  provenanceNote: string;
  selection: string;
  counts: { episodes: number; listed: number; rules: number; conduct: number; caseSpecificSkipped: number };
  episodes: TianjiRuleEpisode[];
}

export interface TianjiRuleFilter {
  /** 空格分隔的关键词，全部命中才算；繁简与标点折叠后比对文字和原话 */
  query?: string;
  category?: TianjiRuleCategory;
  episode?: string;
  /** 须带有的星名标签（全部） */
  stars?: string[];
  /** 须带有的宫名标签（全部） */
  palaces?: string[];
  /** 省略时不限，传入非正数或非安全整数时返回空数组 */
  limit?: number;
}

const source = sourceData as unknown as TianjiRuleSource;
let cache: TianjiRule[] | undefined;
let folded: string[] | undefined;

/** 来源、许可、各集文件校验与条数（同步，轻量） */
export function getTianjiRuleSource(): TianjiRuleSource {
  return source;
}

/** 全部条目，按集、再按课堂先后（异步懒加载） */
export async function getTianjiRules(): Promise<TianjiRule[]> {
  if (!cache) {
    const mod = await import('./chunks/tianji-rules');
    const loaded = mod.payload as { revision: string; rules: TianjiRule[] };
    if (loaded.revision !== source.revision) throw new Error('天纪断法清单与来源信息不是同一个上游版本');
    cache = loaded.rules;
  }
  return cache;
}

/** 按编号取一条 */
export async function getTianjiRule(id: string): Promise<TianjiRule | undefined> {
  return (await getTianjiRules()).find((rule) => rule.id === id);
}

/** 按关键词、类别、集号和星宫标签筛选；不排序，保持课堂先后 */
export async function findTianjiRules(filter: TianjiRuleFilter = {}): Promise<TianjiRule[]> {
  if (filter.limit !== undefined && (!Number.isSafeInteger(filter.limit) || filter.limit <= 0)) return [];
  const rules = await getTianjiRules();
  const terms = (filter.query ?? '').split(/\s+/).map(fold).filter(Boolean);
  if (terms.length && !folded) folded = rules.map((rule) => fold(`${rule.text}\n${rule.quote}`));
  const limit = filter.limit ?? rules.length;
  const out: TianjiRule[] = [];
  for (const [index, rule] of rules.entries()) {
    if (filter.category && rule.category !== filter.category) continue;
    if (filter.episode && rule.episode !== filter.episode) continue;
    if (filter.stars?.some((name) => !rule.stars.includes(name))) continue;
    if (filter.palaces?.some((name) => !rule.palaces.includes(name))) continue;
    if (terms.some((term) => !folded![index]!.includes(term))) continue;
    out.push(rule);
    if (out.length >= limit) break;
  }
  return out;
}

/** 回放地址：跳到该条在本集视频里的起始秒 */
export function tianjiRuleUrl(rule: Pick<TianjiRule, 'part' | 'start'>): string {
  return `https://www.bilibili.com/video/${source.video.bvid}?p=${rule.part}&t=${rule.start}`;
}

/** 引用时应带上的出处行 */
export function citeTianjiRule(rule: TianjiRule): string {
  return `倪海厦《天纪》紫微斗数课 ${rule.episode} ${rule.timecode}（Ouranic 课堂笔记转述，${rule.id}）`;
}
