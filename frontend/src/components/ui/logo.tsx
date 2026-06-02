import { cn } from '../../lib/utils';
import logoSrc from '../../assets/logo.png';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

const sizeMap = {
  sm: 'h-7',
  md: 'h-9',
  lg: 'h-12',
};

export function Logo({ className, size = 'md' }: LogoProps) {
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <img src={logoSrc} alt="JTech" className={cn(sizeMap[size], 'w-auto object-contain')} />
    </div>
  );
}
