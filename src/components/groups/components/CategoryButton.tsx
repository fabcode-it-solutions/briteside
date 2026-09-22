/* eslint-disable @typescript-eslint/no-unused-vars */
import { memo } from 'react';

// ==================================================
// ✅ 3. CATEGORY FILTER COMPONENT
// ==================================================
export const CategoryFilter = memo(function CategoryFilter({
  categories,
  activeCategory,
  setActiveCategory,
}: {
  categories: {
    id: string;
    name: string;
    iconUrl: string;
  }[];
  activeCategory: string;
  setActiveCategory: (id: string) => void;
}) {
  return (
    <div className="flex flex-wrap justify-center gap-3 mb-10">
      <CategoryButton
        label="All"
        iconUrl=""
        active={activeCategory === 'all'}
        onClick={() => setActiveCategory('all')}
      />
      {categories.map(cat => (
        <CategoryButton
          key={cat.id}
          iconUrl={cat.iconUrl}
          label={cat.name}
          active={activeCategory === cat.id}
          onClick={() => setActiveCategory(cat.id)}
        />
      ))}
    </div>
  );
});

const CategoryButton = memo(function CategoryButton({
  label,
  active,
  iconUrl,
  onClick,
}: {
  label: string;
  active: boolean;
  iconUrl: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 rounded-full text-sm font-medium transition-all hover:scale-105 ${
        active
          ? 'bg-emerald-500 text-primary'
          : 'bg-white/5 border border-gray-700 text-muted-foreground'
      }`}
    >
      {label}
    </button>
  );
});
export default CategoryButton;
