export type JsonRecord = Record<string, unknown>;

/** 篇目元数据（不含正文） */
export interface EntryMeta {
  /** 书内序号，两位起补零；一百篇以上的书为三位，如 `142` */
  id: string;
  /** 中文篇名（本库整理），如「金星在白羊座」 */
  title: string;
  /** 英文原题，如 `Venus in Aries` */
  titleOriginal: string;
  /** 所在的章或大类，如「金星 · 十二星座」「Book I」 */
  group: string;
  /** 英文正文字符数（Unicode 码点） */
  chars: number;
  /** 该篇的来源页地址 */
  sourceUrl: string;
  /** 星盘因子键，如 `planet-in-sign/venus/aries`；没有对应因子的篇为空数组 */
  factors: string[];
  /** 编者标注的论题，不能据此断定某个具体盘面因子已命中 */
  topics: string[];
  /** 是否已有中文译文 */
  translated: boolean;
  /** 本篇实际译者署名，同一部书的不同篇目可由不同译者完成 */
  translationBy?: string;
}

export interface BookMeta {
  id: string;
  /** 中文题名，括注原书名 */
  title: string;
  /** 原书名 */
  workTitle: string;
  author: string;
  /** 成书或所据版本的年代 */
  dynasty: string;
  /** 正文语言 */
  language: 'en';
  /** 所据版本与电子文本来源 */
  edition: string;
  /** 中文提要 */
  summary: string;
  sourceUrl: string;
  /** 整理说明：分篇方式、比对结果、未收的部分等 */
  notes: string[];
  /** 与另一版本逐段比对取舍的统计（只有《The Message of the Stars》有）；校录本与扫描 OCR 的比对结果写在 `notes` 里 */
  collation?: {
    /** 比对所用的来源文件 */
    against: string;
    /** 收录所需的最低覆盖率 */
    threshold: number;
    paragraphs: number;
    kept: number;
    dropped: number;
    meanCoverage: number;
  };
  /** 译文层概况；该书还没有译文时不出现 */
  translation?: {
    language: 'zh-Hans';
    /** 译者署名（AI 模型名） */
    by: string;
    /** 已有译文的篇数 */
    entries: number;
  };
  entryCount: number;
  chars: number;
}

export interface Entry extends EntryMeta {
  bookId: string;
  bookTitle: string;
  /** 英文原文 */
  content: string;
  /** 中文译文（AI 译）；该篇没有译文时不出现 */
  translation?: string;
}

/** 与 zwdj-ts-lib、wiki-ts-lib 同形的篇目目录项，另加原题、语言、因子与译文标记 */
export interface DocMeta {
  /** `<bookId>/<entryId>`，首段即书目 ID */
  path: string;
  title: string;
  titleOriginal: string;
  book: string;
  bookId: string;
  group: string;
  author: string;
  dynasty: string;
  language: 'en';
  chars: number;
  factors: string[];
  topics: string[];
  translated: boolean;
  /** 本篇实际译者署名，同一部书的不同篇目可由不同译者完成 */
  translationBy?: string;
}

export interface SourceFile {
  /** sources/ 里的文件名 */
  file: string;
  url: string;
  /** 取回日期，`YYYY-MM-DD` */
  retrievedAt: string;
  sha256: string;
}

export interface CatalogInfo {
  schemaVersion: 1;
  /** 库 ID：`xpdj` */
  corpus: string;
  /** 所属体系：`astrology` */
  system: string;
  title: string;
  /** 整理所据的原始文件 */
  sources: SourceFile[];
  rights: string;
  /** 来源文件里有意不收的部分及原因 */
  excluded: { file: string; reason: string }[];
  totals: { books: number; entries: number; chars: number; factors: number; topics: number; translated: number };
}

/** 按因子查到的一篇 */
export interface FactorHit {
  bookId: string;
  entryId: string;
  path: string;
  title: string;
  titleOriginal: string;
  bookTitle: string;
}

export interface FactorInfo {
  /** 因子键，如 `aspect/sun/moon/hard` */
  key: string;
  /** 中文说法，如「太阳与月亮：刑、冲」 */
  label: string;
  /** 带这个因子的篇数 */
  count: number;
}

export type TopicScope = 'general' | 'natal' | 'mundane' | 'synastry' | 'direction' | 'transit' | 'return';

export interface TopicHit extends FactorHit {
  /** 原书此处讨论的范围 */
  scope: TopicScope;
  /** 本库整理的取用条件，单列于原作及 AI 译文之外 */
  condition: string;
  /** 按连续两个以上换行切段，从 1 起计。可对齐本篇中文译文 */
  paragraph: number;
  /** 用于复核段落位置的英文原文片段 */
  anchor: string;
}

export interface TopicInfo {
  /** 完整主题键，如 topic/house-rulers */
  key: string;
  label: string;
  count: number;
}

export interface DocMarkdownOptions {
  /** en=只要原文，zh=只要译文（该篇没有译文时给原文），both=原文加译文（默认） */
  lang?: 'en' | 'zh' | 'both';
}

export interface SearchOptions {
  /** 限定一部或几部书 */
  book?: string | string[];
  /** title=只比中文篇名、英文原题与大类，text=只比英文正文与中文译文，all=都比（默认） */
  scope?: 'all' | 'title' | 'text';
  offset?: number;
  /** 默认 20，上限 200 */
  limit?: number;
}

export interface SearchHit {
  bookId: string;
  bookTitle: string;
  entryId: string;
  path: string;
  title: string;
  titleOriginal: string;
  group: string;
  factors: string[];
  /** title=篇名、原题或大类命中，text=英文正文命中，translation=中文译文命中 */
  matchedIn: 'title' | 'text' | 'translation';
  excerpt: string;
}

export interface SearchResult {
  items: SearchHit[];
  total: number;
  offset: number;
  nextOffset: number | null;
  match: 'keyword-and-folded';
}
