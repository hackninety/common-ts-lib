// 本库的书目配置。来源文件在 ../sources/，各文件的地址、取回日期与 sha256 见 sources/SOURCES.json。
export const CORPUS = {
  id: 'xpdj',
  system: 'astrology',
  title: '西洋星盘典籍',
  rights:
    '三书原作均属公有领域。《The Message of the Stars》电子文本取自 Rosicrucian Fellowship 网站，并与 archive.org 1918 年版扫描本比对后收录；《Tetrabiblos》（Ashmand 英译，1822）与 Sepharial《Astrology》电子文本取自 Project Gutenberg（#70850、#46963）。中文篇名、因子标注为本库整理；中文译文为 AI 译文，逐篇标明。',
  excluded: [
    { file: 'mos-1918-archive-djvu.txt', reason: '1918 年版扫描本的 OCR 全文，只作逐段比对的底本，文字不入库' },
    { file: 'mos-rf-moseng11.htm', reason: '书后所附《The Planet Pluto》一文是网站后加的，1918 年版没有，不收' },
    { file: 'mos-rf-moseng11.htm', reason: '书末 IMPORTANT NOTICE 是出版方启事，不属正文，不收' },
    { file: 'tetrabiblos-ashmand-pg70850.txt', reason: '书名页、献辞、目录、星座符号表、插图占位行与 Project Gutenberg 的许可证头尾、转录者说明不收' },
    { file: 'sepharial-astrology-pg46963.txt', reason: '书名页、目录、插图占位行与 Project Gutenberg 的许可证头尾、转录者说明不收' },
  ],
};

export const BOOKS = [
  {
    id: 'mos',
    title: '星辰的讯息（The Message of the Stars）',
    workTitle: 'The Message of the Stars',
    author: 'Max Heindel、Augusta Foss Heindel',
    dynasty: '1918',
    language: 'en',
    edition: 'Rosicrucian Fellowship 网站电子文本，逐段与 1918 年增订第三版（archive.org 扫描本 OCR）比对后收录',
    summary:
      '玫瑰十字会占星学的代表作。前半讲本命与推运：黄道与十二宫、上升星座、九颗行星各自落十二宫、落十二星座以及两两相位的断语，命主星、心智与婚姻、推运的算法与判读；后半为医疗占星，讲行星与星座的病理对应，并附三十六例星盘。行星落宫、落座与相位各条逐条成篇，带因子标签。',
    sourceUrl: 'https://www.rosicrucian.com/mos/moseng01.htm',
  },
  {
    id: 'tetrabiblos',
    title: '占星四书（Tetrabiblos，Ashmand 英译）',
    workTitle: 'Ptolemy’s Tetrabiblos, or Quadripartite: Being Four Books of the Influence of the Stars',
    author: 'Claudius Ptolemy（托勒密）著，J. M. Ashmand 英译',
    dynasty: '2 世纪；英译 1822',
    language: 'en',
    edition: 'J. M. Ashmand 据 Proclus 希腊文释义本英译（1822），Project Gutenberg #70850 据 W. Foulsham & Co. 新版录入',
    summary:
      '西方占星的奠基之作。卷一讲行星、恒星与星座的性质，以及庙、三方、擢升、界等尊贵；卷二讲地域、交食与天气的普遍占测；卷三、卷四讲本命：父母、兄弟、寿命、体质、疾病、心智，以及财富、地位、职业、婚姻、子女、朋友、旅行、死亡与年限。书前有译者告白与长序，书后附《至大论》节录、《百言集》与黄道平面星图说明。译者脚注照原位置保留。',
    sourceUrl: 'https://www.gutenberg.org/ebooks/70850',
    notes: [
      '按卷、章分篇，四卷共七十章；译者告白、译者序各一篇，附录四篇。',
      '译者脚注在 Project Gutenberg 文本里紧跟所注段落、以 [n] 起首，照原位置保留在正文里，没有移到篇末。',
      '表格（界、纬度、赤经上升等）按原文本的等宽排版放在代码围栏里；斜体保留为 _…_。',
      '卷末「END OF BOOK II」之类的收尾行与书末「THE END」「FINIS」不收。',
      '附录二纬度表后的两行（[292]、Footnote 293）是该电子文本原有的脚注残行，照录。',
    ],
  },
  {
    id: 'sepharial',
    title: '占星术：如何绘制并解读自己的星盘（Astrology: How to Make and Read Your Own Horoscope）',
    workTitle: 'Astrology: How to Make and Read Your Own Horoscope',
    author: 'Sepharial',
    dynasty: '1920（增订版）',
    language: 'en',
    edition: 'Advanced Thought Pub. Co.（芝加哥）1920 年增订版，Project Gutenberg #46963 录入',
    summary:
      '面向初学者的本命占星手册，分四部：行星、星座、宫位与相位的基本含义；据星历表与宫位表起盘；从星盘判读体质、健康、性格、财运、地位、职业、婚姻、子女、旅行、朋友与寿终；推运、行运与一个完整的解盘实例。',
    sourceUrl: 'https://www.gutenberg.org/ebooks/46963',
    notes: [
      '按部（Section）、章（Chapter）分篇，四部共二十八章；增订版序与导言各一篇。',
      '各章是连贯的论述，没有逐星逐宫的成组短断语，所以一章一篇；只有第一部讲行星、星座、宫位的三章带因子标签。',
      '宫位表、对数表等表格按原文本的等宽排版放在代码围栏里；斜体保留为 _…_，粗体保留为 =…=。',
    ],
  },
];
