import { AlertCircle, CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import { cn } from '../../lib/utils';

const variants = {
  success: { bg: 'bg-success-500/10 border-success-500/25', icon: CheckCircle2, color: 'text-success-400' },
  warning: { bg: 'bg-warning-500/10 border-warning-500/25', icon: AlertTriangle, color: 'text-warning-400' },
  error: { bg: 'bg-error-500/10 border-error-500/25', icon: AlertCircle, color: 'text-error-400' },
  info: { bg: 'bg-[var(--bg-hover)] border-[var(--border-main)]', icon: Info, color: 'text-primary-400' },
} as const;

interface AlertProps {
  variant?: keyof typeof variants;
  title?: string;
  children: React.ReactNode;
  className?: string;
  onClose?: () => void;
}

export function Alert({ variant = 'info', title, children, className, onClose }: AlertProps) {
  const config = variants[variant];
  const Icon = config.icon;

  return (
    <div className={cn('flex gap-3 rounded-lg border p-4', config.bg, className)} role="alert">
      <Icon className={cn('h-5 w-5 shrink-0 mt-0.5', config.color)} />
      <div className="flex-1">
        {title && <p className="text-sm font-medium text-[var(--color-neutral-100)]">{title}</p>}
        <div className="text-sm text-[var(--color-neutral-300)]">{children}</div>
      </div>
      {onClose && (
        <button onClick={onClose} className="p-1 text-neutral-400 hover:text-neutral-600 cursor-pointer">
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
