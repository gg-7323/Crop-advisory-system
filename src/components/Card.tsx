import React from 'react';
import { cn } from '../lib/utils';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export const Card = ({ children, className, ...props }: CardProps) => (
  <div 
    className={cn(
      "bg-white rounded-[32px] p-8 shadow-sm border border-stone-100 transition-all duration-300",
      props.onClick && "cursor-pointer hover:border-orange-200 hover:shadow-md",
      className
    )} 
    {...props}
  >
    {children}
  </div>
);
