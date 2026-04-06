import React from 'react';
import { cn } from '../lib/utils';

interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'success' | 'warning' | 'error' | 'neutral' | 'info';
  children: React.ReactNode;
}

export const Badge = ({ children, variant = 'default', className, ...props }: BadgeProps) => {
  const variants = {
    default: "bg-stone-100 text-stone-600",
    success: "bg-emerald-50 text-emerald-600 border border-emerald-100",
    warning: "bg-amber-50 text-amber-600 border border-amber-100",
    error: "bg-red-50 text-red-600 border border-red-100",
    neutral: "bg-stone-100 text-stone-600",
    info: "bg-blue-50 text-blue-600 border border-blue-100"
  };

  return (
    <div 
      className={cn(
        "inline-flex items-center px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest font-sans",
        variants[variant],
        className
      )} 
      {...props}
    >
      {children}
    </div>
  );
};
