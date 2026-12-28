export default function CategoryCard({ category, isActive = false, onClick }) {
  return (
    <button
      type="button"
      onClick={() => onClick?.(category.name)}
      className={`group flex flex-col items-center justify-center rounded-2xl p-5 text-center transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
        isActive
          ? 'bg-primary text-white shadow-md'
          : 'bg-surface text-text shadow-[0_2px_12px_rgba(0,0,0,0.04)] hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(0,0,0,0.07)]'
      }`}
    >
      <span
        className={`flex h-14 w-14 items-center justify-center rounded-full text-2xl transition-transform group-hover:scale-105 ${
          isActive ? 'bg-white/15' : 'bg-background'
        }`}
        aria-hidden="true"
      >
        {category.icon}
      </span>
      <span className="mt-3 text-sm font-bold">{category.name}</span>
      <span
        className={`mt-0.5 text-xs ${
          isActive ? 'text-white/80' : 'text-neutral-500'
        }`}
      >
        {category.count} dishes
      </span>
    </button>
  );
}

