# mingli-cases-react

React 18 / 19 共用的命例浏览面板。组件包不包含数据、不静态导入数据包，也不自动替换宿主的出生资料或排盘。

```tsx
const loadLibrary = () => import('mingli-cases-ts-lib');
const Panel = React.lazy(() => import('mingli-cases-react').then(module => ({ default: module.MingliCaseLibrary })));

// 普通命理工具：用户展开后挂载。
// 六壬 / 奇门 / 铁板：还必须先显式开启算命模式。
{fortuneMode && expanded && <Suspense fallback="正在打开命例库…">
  <Panel loadLibrary={loadLibrary} preferredChart="bazi" onReferenceChange={setReference} />
</Suspense>}
```

支持来源、资料集、年份、原题术数、题材和题干检索。默认只读取无答案的命例；只有“揭晓答案”读取答案、生平和备注；默认 AI 参考不会读取或带入答案，加入答案需要揭晓后另行明确选择。没有选择题或答案的叙述命例也可选为参考。练习提示词始终隐藏答案。上游预排盘单独按需读取。

`CaseReference` 包含稳定命例 ID、标题、独立参考文本、来源 URL、固定上游提交和资料集 ID。宿主只能把参考作为单独资料区块附在 AI 提示词后，不能合并进当前命主事实。关闭算命模式、换盘时必须清空参考并拒绝旧异步回调；组件卸载和换例同样使内部未完成请求失效。

核心 props：`loadLibrary: () => Promise<unknown>`（传稳定函数）、`onReferenceChange?: (reference: CaseReference | null) => void`、`preferredChart?: 'bazi' | 'ziwei'`、`title?: string`。

数据包的许可、来源与题目权利说明独立适用；本包只提供 MIT 许可的浏览组件。

## 0.1.1 答案与出生精度

“用于 AI 参考（不含答案）”是默认操作，不读取答案块；揭晓后也保持不含答案。要带入答案，先点击“揭晓答案”，再点击“用于 AI 参考（含已揭晓答案）”。隐藏答案会撤回含答案的引用。CaseReference.includesAnswers 标识这次明确选择；复制练习提示词始终不含答案。

出生注记在揭晓前展示，只包含经审核的出生/时间出处；区间中点、未核实钟点和明确占位分别标注，保留原始值与来源。

## 0.1.2 叙述命例

没有选择题的命例，资料区标题改为“案例资料”，揭晓后的来源记录标为“来源记录的断语与事验”；连出生日期都没有的命例不再显示“占位钟点”提示（那句话只适用于上游按占位钟点排出的盘）。

### 0.1.3

列表每页显示 20 题。筛选会回到第一页，保留当前题和显式选择的参考。点击「显示这一题」清空筛选并定位。手机选题后可从详情返回原列表位置。组件属性和参考数据结构保持兼容。
