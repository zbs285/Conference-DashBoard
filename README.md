# AI Conference Calendar · AI 顶会日历

一个纯本地、面向“参会招聘”规划的 2026 AI 学术会议日历。页面只展示实际举办日期、地点、Main Conference、Workshop、Tutorial、Expo 等参会信息，不包含投稿截止日期、录用通知或 Camera-ready 日期。

数据链路保持严格分离：

```text
官方会议网站 → 本地同步程序 → data/conferences.json → Next.js 页面 → 年度日历
```

普通页面刷新只读取本地 JSON，不会访问会议官网。只有运行同步命令或点击网页右上角“同步官方信息”时，才会检查官方来源。

## 本地运行

需要 macOS、Node.js 20.9 或更高版本，以及 npm。

```bash
npm install
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000)。

支持的命令：

```bash
# 只启动网页
npm run dev

# 检查官方会议网站并安全更新本地 JSON
npm run sync

# 先同步，再启动网页
npm run dev:sync

# 代码质量与生产构建
npm run lint
npm run typecheck
npm run build
```

也可以指定同步年份（页面第一版仍只展示系统当前年份）：

```bash
npm run sync -- --year=2027
```

## 数据安全原则

- 只接受 `config/conference-sources.ts` 中 `officialDomains` 允许的官方域名。
- 优先解析 JSON-LD，其次 metadata，最后才分析页面正文。
- 日期附近出现 submission、abstract deadline、paper deadline、notification、camera-ready、author response、rebuttal 等词时会显著降低可信度或排除。
- 日期附近出现 conference、meeting、venue、program、schedule、workshop、tutorial、expo、held in 等词时才会提高可信度。
- 页面必须包含正确会议身份和年份，日期范围必须合理，可信度必须达到阈值。
- 单个网站失败不会中断整个同步；失败、跳过和解析问题写入 `data/sync-status.json`。
- 新结果不可信、页面为 TBA/tentative、官网 403/500、离线或结构变化时，绝不清空旧数据。
- 写入使用临时文件加原子替换，异常的 `conferences.json` 不会被同步程序覆盖。

## 项目结构

```text
app/                         Next.js 页面、布局和本地同步 API
components/                  搜索、筛选、日历、会议条、抽屉、同步状态
config/conference-sources.ts 官方来源白名单和 parser 路由
data/conferences.json        当前年度本地会议数据
data/sync-status.json        最近同步结果和友好错误日志
lib/conference-types.ts      会议、来源、事件与同步类型
lib/calendar-utils.ts        月历、跨周分段、重叠与会议状态
lib/sync/                    抓取、日期规范化、解析、校验、合并和同步编排
scripts/sync-conferences.ts  npm run sync 命令入口
scripts/parsers/             专门 parser 与 generic fallback
```

## 新增一个会议

主要改两个地方：

1. 在 `config/conference-sources.ts` 增加会议系列配置，填写简称、全称、分类、层级、年度 URL 模板、官方域名与 parser。
2. 在 `data/conferences.json` 增加该年份的初始记录。尚未核实的字段必须使用 `null`、空数组和 `status: "tba"`，并写入 `notes: "Requires official verification"`。

配置示例：

```ts
{
  id: "example",
  name: "EXAMPLE",
  fullName: "Example AI Conference",
  category: "General AI / Machine Learning",
  tier: "additional",
  currentYearUrl: "https://example.org/{year}/",
  futureMeetingsUrl: "https://example.org/future-meetings/",
  officialDomains: ["example.org"],
  parser: "generic",
}
```

`{year}` 会替换为四位年份，`{yearShort}` 会替换为两位年份。

## 修改官方来源

在 `config/conference-sources.ts` 找到对应 `id`，修改 `currentYearUrl`、`futureMeetingsUrl` 或 `officialDomains`。如果官网换域名，必须同时更新 `officialDomains`，否则同步校验会按非官方重定向拒绝结果。UI 组件中没有任何来源配置。

会议详情里的链接来自 `data/conferences.json` 的 `sources`。同步程序确认新结果后会保留记录中的官方来源；如需增加 Program、Venue 或 Workshop Schedule 链接，可直接在该记录的 `sources` 数组中添加官方页面。

## 增加专门 parser

1. 在 `scripts/parsers/` 新建 `example-parser.ts`，返回 `ParsedConferenceCandidate`。
2. 在 `lib/conference-types.ts` 的 `ParserName` 联合类型中加入 `"example"`。
3. 在 `lib/sync/run-sync.ts` 的 `parsers` registry 注册函数。
4. 将 `config/conference-sources.ts` 对应会议的 `parser` 改为 `"example"`。
5. 复用 `parseOfficialPage` 与 `extractDateRanges`，只增加该官网稳定、明确的结构提示；不要把某届具体日期硬编码进 parser。

当前专门 parser：ICML、NeurIPS、ICLR、ACL 系列（ACL / EMNLP / EACL / COLING）、CVPR 系列（CVPR / ECCV / WACV）、KDD、AAAI、IEEE 通用、ACM 通用。

当前使用 generic fallback：IJCAI、AISTATS、MLSys、COLM、Interspeech、RSS、CoRL、COLT、UAI、BMVC、ACML、AutoML、ALT。

## 初始数据说明

2026 初始数据中的 confirmed / partial / postponed 项均带有官方来源。当前 TBA 项包括：CIKM、COLING、WACV、BMVC、3DV、ICDM、ACML、AutoML、ALT。它们不会为了填满日历而使用往年日期推算。

ICCV、NAACL、AACL 没有作为 2026 TBA 卡片写入，因为当前配置没有将它们标记为 2026 实际举办会议；ECCV 和 EACL 有 2026 官方页面，因此正常展示。

## 已知限制

- 官网结构高度分散；generic parser 以保守为优先，可能跳过真实但表达不标准的信息。
- 一些已确认会议只公布整体日期，尚未能可靠拆分 Main / Workshop / Tutorial，因此显示为 partial。
- 多会场会议（例如 NeurIPS 2026）在年度月历使用整个最早至最晚范围，详情抽屉会展示各会场。
- 同步抓取依赖本机网络环境；某些官网可能主动返回 403。此时旧数据和最后一次可靠验证时间会保留。
- 第一版保留 `year` 字段与 URL 年份模板，但界面只展示系统当前年份。
