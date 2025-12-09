import { InputHTMLAttributes, forwardRef } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, className = '', ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="block text-sm font-medium text-[#1C1917] mb-1.5">
            {label}
            {props.required && <span className="text-[#C97564] ml-1">*</span>}
          </label>
        )}
        <input
          ref={ref}
          className={`w-full rounded-xl border px-4 py-3 text-[#1C1917] transition-colors
            ${error ? 'border-[#C97564]' : 'border-[#E6E2DE]'}
            focus:border-[#C4745A] focus:outline-none
            disabled:bg-[#FAF9F7] disabled:cursor-not-allowed
            ${className}`}
          {...props}
        />
        {helperText && !error && (
          <p className="mt-1.5 text-xs text-[#A8A29E]">{helperText}</p>
        )}
        {error && (
          <p className="mt-1.5 text-xs text-[#C97564]">{error}</p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
