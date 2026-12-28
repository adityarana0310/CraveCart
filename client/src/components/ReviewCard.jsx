export default function ReviewCard({ review }) {
  return (
    <article className="flex h-full flex-col rounded-2xl bg-surface p-6 shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
      <div className="flex items-center gap-1 text-accent" aria-label={`${review.rating} out of 5 stars`}>
        {Array.from({ length: 5 }).map((_, i) => (
          <span key={i} className={i < review.rating ? 'text-accent' : 'text-neutral-200'}>
            ★
          </span>
        ))}
      </div>

      <p className="mt-4 flex-1 text-sm leading-relaxed text-neutral-700">
        “{review.comment}”
      </p>

      <div className="mt-6 flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
          {review.avatar}
        </span>
        <div>
          <p className="text-sm font-bold text-text">{review.name}</p>
          <p className="text-xs text-neutral-500">{review.role}</p>
        </div>
      </div>
    </article>
  );
}

