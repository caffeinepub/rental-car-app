import { CarCategory } from '../backend';

interface FilterBarProps {
  selectedCategory: CarCategory | 'all';
  onCategoryChange: (category: CarCategory | 'all') => void;
  sortOrder: 'asc' | 'desc';
  onSortChange: (order: 'asc' | 'desc') => void;
  totalCount: number;
}

const CATEGORIES: { value: CarCategory | 'all'; label: string }[] = [
  { value: 'all', label: 'All Cars' },
  { value: CarCategory.economy, label: 'Economy' },
  { value: CarCategory.compact, label: 'Compact' },
  { value: CarCategory.suv, label: 'SUV' },
  { value: CarCategory.luxury, label: 'Luxury' },
  { value: CarCategory.van, label: 'Van' },
];

export default function FilterBar({
  selectedCategory,
  onCategoryChange,
  sortOrder,
  onSortChange,
  totalCount,
}: FilterBarProps) {
  return (
    <div className="bg-surface-2 border border-border rounded-xl p-4 mb-8">
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        {/* Category filters */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              onClick={() => onCategoryChange(cat.value)}
              className={`px-3.5 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${
                selectedCategory === cat.value
                  ? 'bg-amber text-surface-1 shadow-amber-glow'
                  : 'bg-surface-3 text-muted-foreground hover:text-foreground hover:bg-surface-4 border border-border'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Sort + count */}
        <div className="flex items-center gap-3 shrink-0">
          <span className="text-xs text-muted-foreground whitespace-nowrap">
            {totalCount} {totalCount === 1 ? 'car' : 'cars'}
          </span>
          <select
            value={sortOrder}
            onChange={(e) => onSortChange(e.target.value as 'asc' | 'desc')}
            className="bg-surface-3 border border-border text-foreground text-sm rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-amber/50 cursor-pointer"
          >
            <option value="asc">Price: Low to High</option>
            <option value="desc">Price: High to Low</option>
          </select>
        </div>
      </div>
    </div>
  );
}
