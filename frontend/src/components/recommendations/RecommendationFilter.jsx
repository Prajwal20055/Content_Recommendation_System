// ============================================
// RecommendationFilter Component
// ============================================
import { FiSearch, FiFilter } from 'react-icons/fi';
import { CONTENT_TYPES, DIFFICULTY_LEVELS, SUBJECTS } from '../../utils/constants';
import { capitalize } from '../../utils/helperFunctions';

const TABS = [
  { value: CONTENT_TYPES.ALL,   label: '✨ All' },
  { value: CONTENT_TYPES.VIDEO, label: '🎬 Videos' },
  { value: CONTENT_TYPES.NOTES, label: '📝 Notes' },
  { value: CONTENT_TYPES.QUIZ,  label: '🧪 Quizzes' },
];

const RecommendationFilter = ({ filters, onChange }) => {
  const handleSearch = (e) => onChange({ search: e.target.value });
  const handleType   = (type) => onChange({ type });
  const handleDiff   = (e) => onChange({ difficulty: e.target.value });
  const handleSubj   = (e) => onChange({ subject: e.target.value });

  return (
    <div className="rec-filter-bar" role="search" aria-label="Filter recommendations">
      {/* Search */}
      <label className="rec-filter-bar__search" htmlFor="rec-search">
        <FiSearch size={16} />
        <input
          id="rec-search"
          type="search"
          placeholder="Search resources…"
          value={filters.search || ''}
          onChange={handleSearch}
          aria-label="Search resources"
        />
      </label>

      {/* Type tabs */}
      <div className="rec-filter-tabs" role="tablist" aria-label="Content type">
        {TABS.map(({ value, label }) => (
          <button
            key={value}
            id={`filter-tab-${value}`}
            role="tab"
            aria-selected={filters.type === value}
            className={`rec-filter-tab ${filters.type === value ? 'rec-filter-tab--active' : ''}`}
            onClick={() => handleType(value)}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Difficulty */}
      <select
        id="filter-difficulty"
        className="rec-filter-select"
        value={filters.difficulty || ''}
        onChange={handleDiff}
        aria-label="Filter by difficulty"
      >
        <option value="">All Levels</option>
        {Object.values(DIFFICULTY_LEVELS).map((d) => (
          <option key={d} value={d}>{capitalize(d)}</option>
        ))}
      </select>

      {/* Subject */}
      <select
        id="filter-subject"
        className="rec-filter-select"
        value={filters.subject || ''}
        onChange={handleSubj}
        aria-label="Filter by subject"
      >
        <option value="">All Subjects</option>
        {SUBJECTS.map((s) => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>

      {/* Status */}
      <select
        id="filter-status"
        className="rec-filter-select"
        value={filters.status || ''}
        onChange={(e) => onChange({ status: e.target.value })}
        aria-label="Filter by status"
      >
        <option value="">All Statuses</option>
        <option value="ongoing">Ongoing 📖</option>
        <option value="completed">Completed ✅</option>
        <option value="unstarted">Unstarted 🚀</option>
      </select>
    </div>
  );
};

export default RecommendationFilter;
