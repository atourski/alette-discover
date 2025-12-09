import { ButtonHTMLAttributes, forwardRef } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ghost' | 'danger';
  fullWidth?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', fullWidth = false, className = '', children, ...props }, ref) => {
    const baseStyles = 'rounded-xl px-4 py-3 font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed';

    const variantStyles = {
      primary: 'bg-[#C4745A] text-white hover:bg-[#B36750] active:bg-[#A35E48]',
      ghost: 'border border-[#E6E2DE] text-[#1C1917] hover:bg-[#FAF9F7] active:bg-[#E6E2DE]',
      danger: 'bg-[#C97564] text-white hover:bg-[#B86856] active:bg-[#A75E4E]'
    };

    const widthStyles = fullWidth ? 'w-full' : '';

    return (
      <button
        ref={ref}
        className={`${baseStyles} ${variantStyles[variant]} ${widthStyles} ${className}`}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
