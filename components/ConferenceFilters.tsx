import type { ConferencePriority } from "@/lib/conference-types";

export type PriorityFilter = ConferencePriority;
export type CategoryFilter = "all" | "ai" | "data" | "graphics" | "systems" | "network" | "security" | "software" | "theory" | "human" | "cross";

interface Props {
  query: string;
  priority: PriorityFilter;
  category: CategoryFilter;
  resultCount: number;
  onQueryChange: (value: string) => void;
  onPriorityChange: (value: PriorityFilter) => void;
  onCategoryChange: (value: CategoryFilter) => void;
}

const priorities: Array<[PriorityFilter, string, string]> = [
  ["甲", "重点", "AI 顶会"],
  ["乙", "关注", "重点相关"],
  ["丙", "扩展", "完整目录"],
];
const categories: Array<[CategoryFilter, string]> = [
  ["all", "全部学科"], ["ai", "人工智能"], ["data", "数据 / 检索"], ["graphics", "图形 / 多媒体"],
  ["systems", "架构 / 系统"], ["network", "计算机网络"], ["security", "网络安全"], ["software", "软件工程"],
  ["theory", "计算机理论"], ["human", "人机交互"], ["cross", "交叉 / 新兴"],
];

export function ConferenceFilters(props: Props) {
  return (
    <section className="filters-card" aria-label="会议搜索与筛选">
      <label className="search-box">
        <span className="sr-only">搜索会议、城市、国家或研究方向</span>
        <input
          value={props.query}
          onChange={(event) => props.onQueryChange(event.target.value)}
          placeholder="搜索会议、城市、国家或研究方向"
        />
        <span className="search-action" aria-hidden="true">⌕</span>
      </label>
      <div className="filter-row">
        <div className="segmented priority-switch" aria-label="会议关注级别">
          {priorities.map(([value, label, hint]) => (
            <button key={value} data-priority={value} className={props.priority === value ? "active" : ""} onClick={() => props.onPriorityChange(value)} type="button">
              <b>{value}</b><span>{label}<small>{hint}</small></span>
            </button>
          ))}
        </div>
        <div className="filter-count">显示 {props.resultCount} 场</div>
      </div>
      <div className="category-row" aria-label="研究方向">
        {categories.map(([value, label]) => (
          <button key={value} className={props.category === value ? "active" : ""} onClick={() => props.onCategoryChange(value)} type="button">
            {value !== "all" ? <i data-filter={value} /> : null}{label}
          </button>
        ))}
      </div>
    </section>
  );
}
