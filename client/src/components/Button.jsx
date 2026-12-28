const VARIANTS = {
  primary: 'bg-primary text-white hover:bg-primary-dark focus-visible:ring-primary',
  accent: 'bg-accent text-text hover:bg-accent-hover focus-visible:ring-accent',
  outline: 'border border-primary/20 bg-surface text-primary hover:bg-primary/5 focus-visible:ring-primary',
  ghost: 'text-text hover:bg-black/5 focus-visible:ring-primary',
};

const SIZES = {
  sm: 'px-4 py-2 text-sm',
  md: 'px-6 py-3 text-sm',
  lg: 'px-7 py-3.5 text-base',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

