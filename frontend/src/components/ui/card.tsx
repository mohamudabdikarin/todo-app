import { cn } from '../../lib/utils';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const paddings = {
  none: '',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
};

export function Card({ children, className, padding = 'md' }: CardProps) {
  return (
    <div className={cn('bg-[var(--bg-card)] rounded-xl', { 'border border-[var(--border-main)]': padding !== 'none', 'overflow-hidden': padding === 'none' }, paddings[padding], className)}>
      {children}
    </div>
  );
}
