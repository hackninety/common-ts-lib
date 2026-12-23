/**
 * 西洋星盘典籍原文库 —— `import { findByFactor, getEntry, searchEntries } from 'xpdj-ts-lib'`
 *
 * 书目总表与因子索引随首次调用同步读入；正文与译文按书异步读入并缓存。仅适用于 Node（读包内 data/ 文件）。
 * 接口与 zwdj-ts-lib 同名同形，另加因子索引（findByFactor / listFactors）与译文层（Entry.translation）。
 */
import { readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { factorLabel, normalizeFactorKey } from './factors.js';
import type {
  BookMeta, CatalogInfo, DocMarkdownOptions, DocMeta, Entry, EntryMeta, FactorHit, FactorInfo, SearchHit, SearchOptions, SearchResult,
  TopicHit, TopicInfo,
} from './types.js';

export type * from './types.js';
export { ASPECT_KINDS, PLANETS, SIGNS, factorLabel, normalizeFactorKey } from './factors.js';
export type { AspectKind, Planet, Sign } from './factors.js';

const DATA = new URL('../data/', import.meta.url);
type StoredBook = BookMeta & { file: string; translationFile?: string; entries: EntryMeta[] };
type Catalog = CatalogInfo & { books: StoredBook[] };
type FactorIndex = Record<string, { bookId: string; entryId: string }[]>;
type TopicIndex = Record<string, { label: string; refs: Omit<TopicHit, 'path' | 'bookTitle' | 'title' | 'titleOriginal'>[] }>;
type Texts = Record<string, string>;

let catalog: Catalog | undefined;
let foldMap: Record<string, string> | undefined;
let factorIndex: FactorIndex | undefined;
let topicIndex: TopicIndex | undefined;
let bookById: Map<string, StoredBook> | undefined;
const contentCache = new Map<string, Promise<Texts>>();
const translationCache = new Map<string, Promise<Texts>>();
const foldedCache = new Map<string, string>();
const NO_TEXTS: Promise<Texts> = Promise.resolve({});

function load(): Catalog {
  catalog ??= JSON.parse(readFileSync(new URL('catalog.json', DATA), 'utf8')) as Catalog;
  return catalog;
}

function bookMap(): Map<string, StoredBook> {
  bookById ??= new Map(load().books.map((b) => [b.id, b]));
  return bookById;
}

function factors(): FactorIndex {
  factorIndex ??= JSON.parse(readFileSync(new URL('factors.json', DATA), 'utf8')) as FactorIndex;
  return factorIndex;
}

function topics(): TopicIndex {
  topicIndex ??= JSON.parse(readFileSync(new URL('topics.json', DATA), 'utf8')) as TopicIndex;
  return topicIndex;
}

function readTexts(cache: Map<string, Promise<Texts>>, bookId: string, file: string): Promise<Texts> {
  let result = cache.get(bookId);
  if (!result) {
    result = readFile(new URL(file, DATA), 'utf8').then((text) => JSON.parse(text) as Texts);
    result.catch(() => cache.delete(bookId));
    cache.set(bookId, result);
  }
  return result;
}

function contents(bookId: string): Promise<Texts> {
  const book = bookMap().get(bookId);
  if (!book) return Promise.reject(new Error(`未知书目：${bookId}`));
  return readTexts(contentCache, bookId, book.file);
}

/** 某书的译文；该书还没有译文时是空表 */
function translations(bookId: string): Promise<Texts> {
  const book = bookMap().get(bookId);
  if (!book) return Promise.reject(new Error(`未知书目：${bookId}`));
  return book.translationFile ? readTexts(translationCache, bookId, book.translationFile) : NO_TEXTS;
}

const publicBook = ({ file: _file, translationFile: _translationFile, entries: _entries, ...book }: StoredBook): BookMeta => book;

/**
 * 检索用折叠：繁→简（逐字，OpenCC 表）、ASCII 小写。只改字、不改长度，
 * 折叠后的下标与原文一一对应，用来截取命中片段。正文本身不做转换。
 */
export function foldText(text: string): string {
  foldMap ??= JSON.parse(readFileSync(new URL('fold.json', DATA), 'utf8')) as Record<string, string>;
  let result = '';
  for (const ch of text) result += foldMap[ch] ?? (ch >= 'A' && ch <= 'Z' ? ch.toLowerCase() : ch);
  return result;
}

/** 文库总表：所属体系、原始文件（地址、取回日期、sha256）、权利说明、总数与有意不收的部分 */
export function getCatalog(): CatalogInfo {
  const { books: _books, ...rest } = load();
  return rest;
}

/** 全部书目（按收录顺序） */
export function getBooks(): BookMeta[] {
  return load().books.map(publicBook);
}

export function getBook(bookId: string): BookMeta | undefined {
  const book = bookMap().get(bookId);
  return book ? publicBook(book) : undefined;
}

/** 某书全部篇目元数据（按原书顺序），不含正文 */
export function getEntries(bookId: string): EntryMeta[] {
  return bookMap().get(bookId)?.entries ?? [];
}

export function getEntryMeta(bookId: string, entryId: string): EntryMeta | undefined {
  return getEntries(bookId).find((e) => e.id === entryId);
}

/** 读一篇全文：英文原文，有译文时连同中文译文 */
export async function getEntry(bookId: string, entryId: string): Promise<Entry | undefined> {
  const book = bookMap().get(bookId);
  const meta = book?.entries.find((e) => e.id === entryId);
  if (!book || !meta) return undefined;
  const content = (await contents(bookId))[entryId];
  if (content === undefined) return undefined;
  const translation = meta.translated ? (await translations(bookId))[entryId] : undefined;
  return { ...meta, bookId, bookTitle: book.title, content, ...(translation === undefined ? {} : { translation }) };
}

/** 全库篇目目录；path = `<bookId>/<entryId>`，首段即书目 ID */
export function getDocsManifest(): DocMeta[] {
  const result: DocMeta[] = [];
  for (const book of load().books) {
    for (const e of book.entries) {
      result.push({
        path: `${book.id}/${e.id}`, title: e.title, titleOriginal: e.titleOriginal, book: book.title, bookId: book.id, group: e.group,
        author: book.author, dynasty: book.dynasty, language: book.language, chars: e.chars, factors: e.factors, topics: e.topics, translated: e.translated,
        ...(e.translationBy ? { translationBy: e.translationBy } : {}),
      });
    }
  }
  return result;
}

/**
 * 一篇的 Markdown：中文篇名、出处行（> 开头：原书名、原题、大类、作者、年代、版本、来源地址）、
 * `## 原文` 与英文正文；有译文时再接 `## 中文译文（AI 译，<署名>）`。
 * lang=en 只要原文；lang=zh 只要译文，该篇没有译文时给原文；默认 both。
 */
export async function getDocMarkdown(path: string, options: DocMarkdownOptions = {}): Promise<string | undefined> {
  const slash = path.indexOf('/');
  if (slash < 1) return undefined;
  const entry = await getEntry(path.slice(0, slash), path.slice(slash + 1));
  if (!entry) return undefined;
  const book = bookMap().get(entry.bookId)!;
  const where = [`《${book.workTitle}》`, entry.titleOriginal, entry.group, book.author, book.dynasty, book.edition, entry.sourceUrl ? `来源：${entry.sourceUrl}` : '']
    .filter(Boolean)
    .join(' · ');
  const lang = options.lang ?? 'both';
  const translated = entry.translation !== undefined && lang !== 'en';
  const original = lang !== 'zh' || !translated;
  let markdown = `# ${entry.title}\n\n> ${where}\n`;
  if (original) markdown += `\n## 原文\n\n${entry.content}\n`;
  if (translated) markdown += `\n## 中文译文（AI 译，${entry.translationBy ?? book.translation?.by ?? '未署名'}）\n\n${entry.translation}\n`;
  return markdown;
}

/**
 * 按星盘因子取篇：如 `planet-in-sign/venus/aries`、`planet-in-house/saturn/7`、`aspect/sun/moon/hard`。
 * 键不分大小写，相位的两颗星写反了也认；写法不合约定或库里没有的返回空数组。按书、篇序。
 */
export function findByFactor(key: string): FactorHit[] {
  const normalized = normalizeFactorKey(key);
  const refs = normalized ? factors()[normalized] : undefined;
  if (!refs) return [];
  return refs.map(({ bookId, entryId }) => citation(bookId, entryId));
}

function citation(bookId: string, entryId: string): FactorHit {
  const book = bookMap().get(bookId)!;
  const meta = book.entries.find((e) => e.id === entryId)!;
  return { bookId, entryId, path: `${bookId}/${entryId}`, title: meta.title, titleOriginal: meta.titleOriginal, bookTitle: book.title };
}

/** 主题索引单独查询。如 house-rulers 或 topic/house-rulers。不以其他主题或盘面因子回填空缺。 */
export function findByTopic(key: string): TopicHit[] {
  const slug = key.trim().toLowerCase().replace(/^topic\//, '');
  if (!/^[a-z]+(?:-[a-z]+)*$/.test(slug)) return [];
  const refs = topics()[`topic/${slug}`]?.refs ?? [];
  return refs.map(({ bookId, entryId, ...details }) => ({ ...citation(bookId, entryId), ...details }));
}

/** 全部论题及其篇数，包含适用范围不同的篇目 */
export function listTopics(): TopicInfo[] {
  return Object.entries(topics()).map(([key, { label, refs }]) => ({ key, label, count: refs.length }));
}

/** 库里有的因子键（固定次序），可用前缀筛选，如 `planet-in-sign/venus/`、`aspect/sun/` */
export function listFactors(prefix = ''): FactorInfo[] {
  const wanted = prefix.trim().toLowerCase();
  return Object.entries(factors())
    .filter(([key]) => key.startsWith(wanted))
    .map(([key, refs]) => ({ key, label: factorLabel(key) ?? key, count: refs.length }));
}

function excerpt(text: string, folded: string, terms: string[], length = 160): string {
  const positions = terms.map((t) => folded.indexOf(t)).filter((n) => n >= 0);
  let start = Math.max(0, (positions.length ? Math.min(...positions) : 0) - 50);
  if (start > 0 && /[\uDC00-\uDFFF]/.test(text[start]!)) start--;
  let end = Math.min(text.length, start + length);
  if (end < text.length && /[\uD800-\uDBFF]/.test(text[end - 1]!)) end++;
  return `${start ? '…' : ''}${text.slice(start, end).replace(/\s+/g, ' ')}${end < text.length ? '…' : ''}`;
}

function folded(key: string, text: string): string {
  let result = foldedCache.get(key);
  if (result === undefined) {
    result = foldText(text);
    foldedCache.set(key, result);
  }
  return result;
}

/**
 * 篇目检索：空格分隔多关键词，全部命中才算（AND）；英文不分大小写，中文简繁等价。
 * 比对中文篇名、英文原题、大类、英文正文与中文译文。篇名、原题、大类命中的排在前面，
 * 其次是英文正文命中、中文译文命中；不是语义相关度排序。
 */
export async function searchEntries(query: string, options: SearchOptions = {}): Promise<SearchResult> {
  const terms = foldText(query).trim().split(/\s+/).filter(Boolean);
  const limit = Math.max(1, Math.min(options.limit ?? 20, 200));
  const offset = Math.max(0, options.offset ?? 0);
  if (!terms.length) return { items: [], total: 0, offset, nextOffset: null, match: 'keyword-and-folded' };
  const scope = options.scope ?? 'all';
  const wanted = options.book === undefined ? undefined : new Set(Array.isArray(options.book) ? options.book : [options.book]);
  if (wanted) for (const id of wanted) if (!bookMap().has(id)) throw new Error(`未知书目：${id}`);

  const titleHits: SearchHit[] = [];
  const textHits: SearchHit[] = [];
  const translationHits: SearchHit[] = [];
  for (const book of load().books) {
    if (wanted && !wanted.has(book.id)) continue;
    const body = scope === 'title' ? undefined : await contents(book.id);
    const zh = scope === 'title' ? undefined : await translations(book.id);
    for (const e of book.entries) {
      const hit = (matchedIn: SearchHit['matchedIn'], excerptText: string): SearchHit => ({
        bookId: book.id, bookTitle: book.title, entryId: e.id, path: `${book.id}/${e.id}`,
        title: e.title, titleOriginal: e.titleOriginal, group: e.group, factors: e.factors, matchedIn, excerpt: excerptText,
      });
      const label = [e.title, e.titleOriginal, e.group].filter(Boolean).join(' ');
      const foldedLabel = foldText(label);
      const titleMatch = scope !== 'text' && terms.every((t) => foldedLabel.includes(t));
      if (!body) {
        if (titleMatch) titleHits.push(hit('title', label));
        continue;
      }
      const key = `${book.id}/${e.id}`;
      const content = body[e.id] ?? '';
      const foldedContent = folded(key, content);
      // 篇名命中时片段取正文里第一次出现处，正文没有就取开头。
      if (titleMatch) {
        titleHits.push(hit('title', excerpt(content, foldedContent, terms)));
        continue;
      }
      if (terms.every((t) => foldedContent.includes(t))) {
        textHits.push(hit('text', excerpt(content, foldedContent, terms)));
        continue;
      }
      const translation = zh?.[e.id];
      if (translation === undefined) continue;
      const foldedTranslation = folded(`${key}#zh`, translation);
      if (terms.every((t) => foldedTranslation.includes(t))) translationHits.push(hit('translation', excerpt(translation, foldedTranslation, terms)));
    }
  }
  const all = [...titleHits, ...textHits, ...translationHits];
  const items = all.slice(offset, offset + limit);
  return { items, total: all.length, offset, nextOffset: offset + items.length < all.length ? offset + items.length : null, match: 'keyword-and-folded' };
}
