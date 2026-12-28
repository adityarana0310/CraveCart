const STEPS = [
  { key: 'PLACED', label: 'Placed' },
  { key: 'PREPARING', label: 'Preparing' },
  { key: 'OUT_FOR_DELIVERY', label: 'Out for delivery' },
  { key: 'DELIVERED', label: 'Delivered' },
];

export default function StatusStepper({ status }) {
  if (status === 'CANCELLED') {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-center">
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-red-100 text-lg font-bold text-red-700">
          ✕
        </span>
        <p className="mt-2 text-base font-extrabold text-red-700">
          Order Cancelled
        </p>
        <p className="mt-1 text-xs text-red-600">
          This order was cancelled and will not be delivered.
        </p>
      </div>
    );
  }

  const currentIdx = Math.max(
    0,
    STEPS.findIndex((s) => s.key === status)
  );

  return (
    <div className="rounded-2xl bg-background p-5">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {STEPS.map((step, idx) => {
          const isCompleted = idx < currentIdx;
          const isCurrent = idx === currentIdx;
          return (
            <div key={step.key} className="flex flex-col items-center text-center">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold transition-colors ${
                  isCompleted
                    ? 'bg-primary text-white'
                    : isCurrent
                    ? 'bg-accent text-text ring-4 ring-accent/30'
                    : 'bg-surface text-neutral-400 border border-black/10'
                }`}
              >
                {isCompleted ? '✓' : idx + 1}
              </div>
              <span
                className={`mt-2 text-xs font-semibold ${
                  isCompleted || isCurrent ? 'text-primary' : 'text-neutral-400'
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

