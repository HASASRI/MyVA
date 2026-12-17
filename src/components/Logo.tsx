import React from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'full' | 'compact' | 'mark';
  showSubtitle?: boolean;
  className?: string;
  onClick?: () => void;
}

export const Logo: React.FC<LogoProps> = ({
  size = 'md',
  variant = 'full',
  showSubtitle = true,
  className = '',
  onClick,
}) => {
  // Dimensions mapping
  const sizeMap = {
    sm: {
      mark: 'w-7 h-7',
      text: 'text-base',
      badge: 'text-[9px] px-1 py-0.2',
      sub: 'text-[10px]',
      rounded: 'rounded-lg',
    },
    md: {
      mark: 'w-10 h-10',
      text: 'text-xl',
      badge: 'text-[10px] px-1.5 py-0.5',
      sub: 'text-[11px]',
      rounded: 'rounded-xl',
    },
    lg: {
      mark: 'w-14 h-14',
      text: 'text-2xl',
      badge: 'text-xs px-2 py-0.5',
      sub: 'text-xs',
      rounded: 'rounded-2xl',
    },
    xl: {
      mark: 'w-20 h-20',
      text: 'text-3xl',
      badge: 'text-xs px-2.5 py-1',
      sub: 'text-sm',
      rounded: 'rounded-2xl',
    },
  }[size];

  const heightMap = {
    sm: 'h-7 px-2 py-1 rounded-lg',
    md: 'h-10 px-2.5 py-1 rounded-xl',
    lg: 'h-14 px-3.5 py-1.5 rounded-2xl',
    xl: 'h-20 px-4 py-2 rounded-2xl',
  }[size];

  const logoMark = (
    <div className={`relative ${heightMap} bg-white border border-slate-200/90 shadow-sm flex-shrink-0 group-hover:scale-[1.03] group-hover:shadow-md transition-all duration-300 flex items-center justify-center`}>
      <img
        src="/assets/aistudio/image_652b7fa3.png"
        alt="MyVA Logo"
        className="h-full w-auto object-contain"
      />
    </div>
  );

  if (variant === 'mark') {
    return (
      <div 
        onClick={onClick} 
        className={`inline-flex items-center justify-center group ${onClick ? 'cursor-pointer' : ''} ${className}`}
      >
        {logoMark}
      </div>
    );
  }

  return (
    <div
      onClick={onClick}
      className={`inline-flex items-center gap-3 text-left group ${onClick ? 'cursor-pointer focus:outline-none' : ''} ${className}`}
    >
      {logoMark}

      <div>
        <div className="flex items-center gap-1.5 leading-none">
          <span className={`font-display font-black tracking-tight text-on-surface ${sizeMap.text} bg-gradient-to-r from-[#1e1b4b] via-[#3525cd] to-[#4338ca] bg-clip-text text-transparent`}>
            MyVA
          </span>
          <span className={`font-bold rounded-full bg-gradient-to-r from-primary/15 to-indigo-500/15 text-primary border border-primary/20 uppercase tracking-wider ${sizeMap.badge}`}>
            CSE/IT
          </span>
        </div>
        {variant === 'full' && showSubtitle && (
          <p className={`text-outline font-medium tracking-tight mt-0.5 hidden sm:block ${sizeMap.sub}`}>
            Your Career Companion
          </p>
        )}
      </div>
    </div>
  );
};
