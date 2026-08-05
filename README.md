# Conference Calendar · 学术会议日历

一个纯本地、面向参会与招聘规划的 2026 计算机学术会议日历。会议目录来自用户提供的 `CCF_2026_国际学术会议精选_含权重Tag.xlsx`，UI 默认只显示 A级，并支持 A / B / C 多选，避免把 94 个目录条目一次性堆进日历。

页面只展示会议举办日期、地点、Main Conference、Workshop、Tutorial、Expo 等参会信息，不包含投稿截止日期、录用通知或 Camera-ready 日期。

## 关注级别

- A级（表格权重甲）：7 个目录会议；2026 年实际展示 6 个，ICCV 当年不举办。
- B级（表格权重乙）：23 个目录会议；2026 年实际展示 21 个，NAACL、COLING 当年不举办。
- C级（表格权重丙）：64 个目录会议；2026 年实际展示 63 个，ILP 未找到可确认的 2026 独立届次。

A / B / C 级是对用户表格权重甲 / 乙 / 丙的 UI 映射，不等同于 CCF A/B/C。每条记录同时保留 `priority` 与 `ccfRank`，详情抽屉会分别展示。

## 本地运行

需要 macOS、Node.js 20.9 或更高版本，以及 npm。

```bash
npm install
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000)。

可用命令：

```bash
npm run dev            # 启动网页
npm run sync           # 检查已配置的官方会议网站
npm run dev:sync       # 先同步，再启动网页
npm run validate:data  # 校验目录与年度记录的一致性
npm run test:sync-parser # 同步解析器回归检查
npm run lint
npm run typecheck
npm run build
```

也可以指定同步年份：

```bash
npm run sync -- --year=2027
```

## 数据链路

```text
官方会议网站 → 本地同步程序 → data/conferences.json → Next.js 页面 → 年度日历
用户会议表格 → data/conference-catalog.json → 会议白名单、优先级和 CCF 元数据
```

普通页面刷新只读取本地 JSON。只有运行同步命令或点击网页右上角“同步官方信息”时，才会检查官方来源。

## 项目结构

```text
app/                         Next.js 页面、布局和本地同步 API
components/                  搜索、优先级筛选、日历、会议详情与地图
config/conference-sources.ts 官方来源白名单和 parser 路由
data/conference-catalog.json 表格导入的 94 个会议目录
data/conferences.json        2026 年实际展示记录
data/sync-status.json        最近同步结果与友好错误日志
lib/conference-types.ts      会议、目录、来源、事件与同步类型
lib/calendar-utils.ts        月历、跨周与跨月分段、重叠与会议状态
lib/location-utils.ts        地区标签与地图坐标
lib/sync/                    抓取、解析、校验、合并和同步编排
scripts/parsers/             专门 parser 与 generic fallback
scripts/apply-2026-official-audit.ts  2026 官方信息审计迁移记录
scripts/validate-conference-data.ts 目录和年度数据校验
```

## 新增一个会议

1. 在 `data/conference-catalog.json` 增加目录条目，填写唯一 `id`、简称、全称、表格学科、CCF 等级、甲乙丙优先级、出版社和目录参考链接。
2. 如果该会议在 2026 年实际举办，在 `data/conferences.json` 增加同 `seriesId` 的年度记录。未核实日期时使用 `status: "tba"`、日期 `null`、空地点/活动/来源数组，并写入 `notes: "Requires official verification"`。
3. 如果某年明确不举办，把年份加入目录条目的 `inactiveYears`，不要生成该年的 TBA 卡片。
4. 如果需要自动同步，再在 `config/conference-sources.ts` 配置官方年度 URL、官方域名和 parser。
5. 运行 `npm run validate:data`。

## 修改官方来源

在 `config/conference-sources.ts` 找到对应 `id`，修改 `currentYearUrl`、`futureMeetingsUrl` 或 `officialDomains`。官网换域名时必须同步更新 `officialDomains`，否则同步器会按非官方重定向拒绝结果。

详情抽屉中的链接来自年度记录的 `sources`。CCF / DBLP 目录链接单独显示为“Catalog reference”，不会被误标为官方日期来源。

## 增加专门 parser

1. 在 `scripts/parsers/` 新建 parser，返回 `ParsedConferenceCandidate`。
2. 在 `lib/conference-types.ts` 的 `ParserName` 中加入 parser 名称。
3. 在 `lib/sync/run-sync.ts` 的 registry 注册函数。
4. 将来源配置的 `parser` 指向它。
5. 复用通用日期提取，只增加官网稳定结构的识别规则；不要把某届具体日期硬编码进 parser。

当前专门 parser：ICML、NeurIPS、ICLR、ACL 系列、CVPR 系列、SIGKDD、AAAI、IEEE 通用、ACM 通用。

90 个活跃的 2026 会议都已配置官方来源。结构较稳定的系列使用上述专门 parser；其余会议使用 generic fallback，后续可以逐个替换，不影响前端或数据结构。

## 数据安全原则

- 只接受来源配置中 `officialDomains` 允许的官方域名。
- 优先解析 JSON-LD，其次 metadata，最后分析页面正文。
- submission、abstract deadline、paper deadline、notification、camera-ready、author response、rebuttal 附近的日期会降权或排除。
- tentative / TBA 只在所选会议日期的上下文中生效，不会再被“Tentative Program Overview”或“TBA speaker”等无关文案误导。
- 页面必须包含正确会议身份和年份，日期范围合理且可信度达到阈值。
- 单个网站失败不影响其他会议；错误保存到 `data/sync-status.json`。
- TBA、tentative、403/500、离线、解析失败或官网结构变化都不会清空旧数据。
- 写入采用临时文件和原子替换；异常 JSON 不会被同步程序覆盖。

## 2026 初始数据状态

- 甲：6 个实际举办记录全部已有日期；ICCV 作为非 2026 会议不展示。
- B级：21 个实际展示记录均已有官方日期；NAACL、COLING 不展示。
- C级：63 个实际展示记录均已有官方日期；ILP 不展示。
- 全部 90 个活跃记录中，76 个为 confirmed、13 个为 partial、1 个为 postponed，当前没有虚构的 TBA 卡片。

## 已知限制

- 表格是会议目录，不是 2026 日程表；多年一届会议仍需在每个新年份逐项核验，不能自动沿用 2026 日期。
- 官网结构差异很大，generic parser 会保守跳过表达不明确的真实信息。
- 部分会议只公布整体日期，无法可靠拆分 Main / Workshop / Tutorial 时显示为 partial。
- 同步依赖本机网络；官网返回 403 时会继续展示上一次可靠数据。
- 第一版保留 `year` 和 URL 年份模板，但 UI 只展示系统当前年份。
