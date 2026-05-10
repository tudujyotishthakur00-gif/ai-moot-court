import type { ButtonHTMLAttributes } from 'react';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
}

const variantClasses: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary:
    'bg-[#d8b96d] text-black hover:bg-[#e6c86a] shadow-2xl',

  secondary:
    'bg-[rgba(255,255,255,0.05)] text-white hover:bg-[rgba(255,255,255,0.10)]',

  ghost:
    'bg-transparent text-white hover:bg-[rgba(255,255,255,0.10)]',
};

const sizeClasses: Record<NonNullable<ButtonProps['size']>, string> = {
  sm: 'px-4 py-2 text-xs',
  md: 'px-5 py-3 text-sm',
  lg: 'px-6 py-4 text-base',
};

export function Button({ variant = 'primary', size = 'md', className = '', ...props }: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center rounded-full border border-transparent transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[rgba(216,185,109,0.4)] disabled:cursor-not-allowed disabled:opacity-60 ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    />
  );
}
