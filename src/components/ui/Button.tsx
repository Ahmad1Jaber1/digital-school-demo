import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';

type Variant = 'gold' | 'navy' | 'outline' | 'outlineDark' | 'ghost' | 'teal' | 'danger' | 'white' | 'soft';
type Size = 'sm' | 'md' | 'lg' | 'xl';

const VARIANTS: Record<Variant, string> = {
  gold: 'bg-gold-500 text-navy-900 hover:bg-gold-600 shadow-gold',
  navy: 'bg-navy-800 text-white hover:bg-navy-700',
  outline: 'border-2 border-line bg-white text-navy-800 hover:border-gold-500 hover:text-gold-700',
  outlineDark: 'border-2 border-white/25 bg-transparent text-white hover:border-gold-500 hover:text-gold-300',
  ghost: 'text-ink-soft hover:bg-navy-800/5 hover:text-navy-800',
  teal: 'bg-teal-600 text-white hover:bg-teal-700',
  danger: 'bg-danger text-white hover:brightness-95',
  white: 'bg-white text-navy-900 hover:bg-gold-50',
  soft: 'bg-gold-100 text-gold-700 hover:bg-gold-50',
};
const SIZES: Record<Size, string> = {
  sm: 'h-8 px-3.5 text-xs',
  md: 'h-10 px-5 text-sm',
  lg: 'h-12 px-7 text-base',
  xl: 'h-14 px-9 text-lg',
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
  upper?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'gold', size = 'md', icon, upper = false, className = '', children, type = 'button', ...rest },
  ref,
) {
  return (
    <button ref={ref} type={type} className={`btn ${VARIANTS[variant]} ${SIZES[size]} ${upper ? 'btn-upper' : ''} ${className}`} {...rest}>
      {icon}
      {children}
    </button>
  );
});

export function IconButton({ label, className = '', children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button type="button" aria-label={label} title={label} className={`inline-flex h-10 w-10 items-center justify-center rounded-full transition hover:bg-white/10 active:scale-95 ${className}`} {...rest}>
      {children}
    </button>
  );
}
