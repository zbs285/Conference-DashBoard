export type TierFilter = "all" | "core" | "additional";
export type CategoryFilter = "all" | "general" | "nlp" | "vision" | "speech" | "search" | "robotics" | "other";

interface Props {
  query: string;
  tier: TierFilter;
  category: CategoryFilter;
  resultCount: number;
  onQueryChange: (value: string) => void;
  onTierChange: (value: TierFilter) => void;
  onCategoryChange: (value: CategoryFilter) => void;
}

const tiers: Array<[TierFilter, string]> = [["all", "全部会议"], ["core", "核心会议"], ["additional", "更多会议"]];
const categories: Array<[CategoryFilter, string]> = [
  ["all", "全部方向"], ["general", "General AI / ML"], ["nlp", "NLP / LLM"], ["vision", "Vision"],
  ["speech", "Speech / Audio"], ["search", "Search / Recommendation"], ["robotics", "Robotics"], ["other", "Other"],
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
        <div className="segmented" aria-label="会议层级">
          {tiers.map(([value, label]) => (
            <button key={value} className={props.tier === value ? "active" : ""} onClick={() => props.onTierChange(value)} type="button">{label}</button>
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
