# 固定来源与扩充规则

初始来源：[ChenJiangxi/BaziQA](https://github.com/ChenJiangxi/BaziQA/tree/3bad3deaa5aa3a191c9c68b4d8b17f46decff45e)，提交 `3bad3deaa5aa3a191c9c68b4d8b17f46decff45e`。源码内 `docs/upstream/baziqa/snapshot.json` 记录 156 个原始文件的字节数与 SHA-256；数据、参考排盘、README、LICENSE、来源网页转写及题图、逐题转写稿均从该提交的 Git blob 原字节保存。该目录禁止 Git 行尾转换。快照 SHA-256 在每次生成前重新检查。

原始数据共 18 个集合：`hkjfma_2010` 至 `hkjfma_2020`，`contest8_2021` 至 `contest8_2026`，`celebrity50_zh`。保留原 `person_id` 与 `question_id`，加来源及集合前缀后作为稳定 ID；2017、2018、2020、2021 等集合的出生资料条数可能因同一官方命例拆分而多于计分命例数。原始 `case_no`、`scoring`、`corrections` 仍可查快照；本库不擅自合并出生资料或改写题目。

整理层唯一做法是确定性的字段重排、稳定 ID 命名、显式术数映射，以及基于题干关键词的主题索引。公开题干、选项 `raw`、原始出生行、上下文、答案和接受的多答案均原样保留。上游已经进行过简体转换和校订，本库不再改字；上游原文与校订依据同时保存在快照中。

来源和授权边界：上游 MIT 仅涵盖代码、转写和元数据；比赛题目原文仍归协会及出题老师，研究用途与商业授权说明保存在 LICENSE/NOTICE。名人资料的 `source_file` 只是上游文件名，不能转换成不存在的出处 URL；所有名人题目的答案来源为 `unspecified`，原术数为 `unknown`。比赛中未明确的原术数也保留 `unknown`。

出生口径：保存原时间文本、是否近似、时区、当时 UTC 偏移与夏令时状态。缺失小时/时区保持 null。参考图谱保留上游原对象，独立注明 lunar-python 1.4.8 / iztro 2.5.8、默认 `stated`、23:00 换日及上游备选口径。没有运行上游 `eval/run_baseline.py`，没有发起模型请求或重新计算排盘。

新增来源时应先冻结来源版本并保存权利说明、出处和原始文件哈希，再填写下述已实现的 canonical 入口；仅遇到不同的批量上游格式时才需要另写导入器。新来源使用新 `sourceId`，集合 ID 与原人物 ID 都进入稳定 ID；不能按生日或人物姓名自动合并。自整理事件的原术数、时间、时区、来源未知时均应明示未知，主题若人工标注使用 `topicOrigin: manual`，不能冒充上游标注。每次导入必须验证 ID 唯一性、完整数量、原文一致性和答案边界。

当前 `scripts/import-baziqa.mjs` 是 BaziQA 专用固定版本导入器；从被忽略的根 `.cache/baziqa` 读取不可变 Git blob，后续正常构建只读已提交快照。`scripts/gen-data.mjs` 编译所有集合为三个互不混合的载荷类别：`cases-*`、`answers-*`、`charts-*`。

持续扩充采用已实现的规范化入口 `data/collections/*.json` 与 `scripts/canonical.mjs`：每个文件包含来源、集合及命例，自动合并注册，无须改 UI。模板和步骤在 `docs/templates/canonical-collection.json`、`data/collections/README.md`。支持无题叙述、只有四柱原文、未知公历日期和明确标为 `manual` 的人工主题；不把示例自动混入正式库。BaziQA 的 167/1043 只锚定其自身快照，不限制新来源条数。验证用 `MINGLI_CASES_INPUT_DIR` / `MINGLI_CASES_OUTPUT_DIR` 可把候选输入和生成物放在临时目录，正常构建不设置这两项。

`scripts/snapshot.mjs` 校验新来源已保存的原件：清单的来源、固定版本、全部原件路径、字节数和 SHA-256 必须对应；有原件但缺清单、清单漏文件或内容漂移都会中止构建。纯自写 canonical 数据没有外部原件时允许不建快照目录，但仍必须提供真实整理来源、版本、署名和权利说明。清单存在与否不会被当作授权是否成立的证明。

## 倪海厦《天纪》紫微课堂命例（ouranic-tianji-ziwei）

来源：[Renhuai123/ziwei-doushu](https://github.com/Renhuai123/ziwei-doushu/tree/2b746f283a437d10b30c2e40f10257d13fdbadc2)，提交 `2b746f283a437d10b30c2e40f10257d13fdbadc2`。`docs/upstream/ouranic-tianji-ziwei/snapshot.json` 记录 31 个原件的字节数与 SHA-256：`research/nishi-video-reading/康奈尔笔记/*/图/命盘-*.json` 26 张逐格命盘，以及该目录的 README 与 LICENSE、`research/nishi-video-reading-final/README.md`、`docs/tianji-ziwei/LICENSE.md` 和 `docs/tianji-ziwei/勘误.md`。原件由 `scripts/import-ouranic-tianji.mjs` 从该提交的 Git blob 原字节写出，不经工作区文件。

断语取自 `research/nishi-video-reading-final/数据/Pxx.json` 的「全集总结·倪师的断法」。这 12 个文件单个约 2 MB，不随快照入库，导入器按下表核对后才读取：

| 集 | 字节数 | SHA-256 |
| --- | ---: | --- |
| P09 | 2028580 | `b2d035bf0b263e791ed62ca55cc87c6643f2442b242a5bc9f6e76792bb3a755f` |
| P11 | 2450010 | `3226bb4aa1778ffd51c342fa99006e21451ec81047ec126437c0b71cf2117882` |
| P13 | 2548891 | `a66d1c8791db96712770bc28e1660d8d855646ec7510a832898ff54c8c9a590d` |
| P15 | 2128573 | `94c5557c2d8fa1ea368d7da51d16d5c58a8f9884ae6830f1013c5beb1fd973f0` |
| P17 | 2387571 | `14f8e2b500b30a70a0862580d582639940bea04ba81aa6bd8e836b5b97e32f46` |
| P19 | 2453654 | `950e7b3ea125220594d176a53cbe2e60e3a8f36c4e9a1452d718355e58d03ff1` |
| P21 | 2583344 | `a196875d93d902746dfd8f8d7b1dba9ac1e24cb396f48424ebf3054f34075ab5` |
| P23 | 2185733 | `fbcf1404fa65f66242448cb92ededd4fd4226ca43fed7a2754d0d372eab9884c` |
| P25 | 2306494 | `ee34a3c7731bbfb3e8e0543f6d1bac9bb3ad60206bfb7dfa7d43fd873858391c` |
| P27 | 2037484 | `73400a4e6c4ba55a60cd13dee87ae5f2b41496e4c8509928e118256d52888db1` |
| P29 | 2299892 | `3eb85746bfaa0140289bced3c9b3f7b727a232860723cdc60340a3e24f22e5d9` |
| P37 | 1691566 | `d30cc90043414eae075311b919d8f66a13eafaa30648c19371077930509462be` |

整理层的做法都是确定性的：

- 命例 ID 用上游编号（如 `P19-例一`），按集、再按出场先后排列。
- 题前资料（`context`）是据逐格数据排出的盘面文字，加视频分P与时段。上游给各视频段起的标题概括了断语，不进题前资料。
- 断语按起始时间归到盘：落在某张盘视频段内的条目归该盘，相邻两段共用同一秒时归起点较晚的一段。上游归为「只针对某个命例」的记作「课堂断语」，同一时段里归为「通用规则」的记作「讲本例时提到的通则」，「处世方法」不收。26 例合计 397 条与 240 条。
- 参考盘照录上游逐格对象，只删去视频段的「命例」标题与「并入依据」、各格的「出现在」三处会透露断语的文字，这些内容保留在快照原件和答案备注里。
- 性别只在上游段标题写明「男命」「女命」，或命盘数据记有盘头时填写，其余 10 例为 `unknown`。主题据上游段标题的用词人工归类，标 `manual`。
- 出生字段全部为空。上游声明命例是真人、不公开由盘面反推的生辰，本库不反推。

权利边界：上游代码 MIT；课堂笔记与命盘重排数据为 CC BY 4.0，署名 Ouranic（https://ouranic.cn）· Renhuai123/ziwei-doushu；笔记里引用的倪海厦原话不在该授权内，著作权归原权利人，成批使用按上游 `docs/tianji-ziwei` 的 CC BY-NC-SA 4.0，不可商用。命盘是视频上传者后期贴出的电子命盘，不是倪师的话。

