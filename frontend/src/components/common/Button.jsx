import { cn } from '../../utils/cn';

const VARIANTS = {
  primary:
    'bg-brand-gradient text-white shadow-glow hover:shadow-glow-lg hover:brightness-105 active:scale-[0.98]',
  secondary:
    'bg-slate-900/5 dark:bg-white/10 text-slate-900 dark:text-white border border-border-subtle hover:border-cyan-400/50 hover:bg-slate-900/10 dark:hover:bg-white/15',
  outline:
    'bg-transparent border border-border-strong text-text-primary hover:border-cyan-400 hover:text-cyan-500 dark:hover:text-cyan-400',
  ghost:
    'bg-transparent text-text-secondary hover:text-text-primary hover:bg-slate-900/5 dark:hover:bg-white/5',
};

const SIZES = {
  sm: 'px-4 py-2 text-sm min-h-[38px]',
  md: 'px-6 py-2.5 text-sm font-semibold min-h-[44px]',
  lg: 'px-7 py-3.5 text-base font-semibold min-h-[48px]',
};

export function Button({
  as: Component = 'button',
  variant = 'primary',
  size = 'md',
  className,
  type = 'button',
  children,
  ...props
}) {
  const componentProps = Component === 'button' ? { type, ...props } : props;

  return (
    <Component
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all duration-200 disabled:opacity-60 disabled:pointer-events-none',
        VARIANTS[variant] || VARIANTS.primary,
        SIZES[size] || SIZES.md,
        className
      )}
      {...componentProps}
    >
      {children}
    </Component>
  );
}
