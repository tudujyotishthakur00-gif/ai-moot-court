import type { InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export function Input({ label, error, helperText, className = '', ...props }: InputProps) {
  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-sm font-medium text-white/90">
          {label}
        </label>
      )}
      <input
        className={`w-full rounded-2xl border bg-black/30 px-4 py-3 text-white placeholder:text-white/50 focus:border-court-gold/70 focus:outline-none focus:ring-2 focus:ring-court-gold/20 ${
          error ? 'border-red-400' : 'border-white/10'
        } ${className}`}
        {...props}
      />
      {error && <p className="text-sm text-red-400">{error}</p>}
      {helperText && !error && <p className="text-sm text-white/60">{helperText}</p>}
    </div>
  );
}

interface TextareaProps extends InputHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export function Textarea({ label, error, helperText, className = '', ...props }: TextareaProps) {
  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-sm font-medium text-white/90">
          {label}
        </label>
      )}
      <textarea
        className={`w-full resize-none rounded-2xl border bg-black/30 px-4 py-3 text-white placeholder:text-white/50 focus:border-court-gold/70 focus:outline-none focus:ring-2 focus:ring-court-gold/20 ${
          error ? 'border-red-400' : 'border-white/10'
        } ${className}`}
        {...props}
      />
      {error && <p className="text-sm text-red-400">{error}</p>}
      {helperText && !error && <p className="text-sm text-white/60">{helperText}</p>}
    </div>
  );
}

interface SelectProps extends InputHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  helperText?: string;
  options: { value: string; label: string }[];
}

export function Select({ label, error, helperText, options, className = '', ...props }: SelectProps) {
  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-sm font-medium text-white/90">
          {label}
        </label>
      )}
      <select
        className={`w-full rounded-2xl border bg-black/30 px-4 py-3 text-white focus:border-court-gold/70 focus:outline-none focus:ring-2 focus:ring-court-gold/20 ${
          error ? 'border-red-400' : 'border-white/10'
        } ${className}`}
        {...props}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value} className="bg-court-bg text-white">
            {option.label}
          </option>
        ))}
      </select>
      {error && <p className="text-sm text-red-400">{error}</p>}
      {helperText && !error && <p className="text-sm text-white/60">{helperText}</p>}
    </div>
  );
}