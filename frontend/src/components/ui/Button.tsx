import React from 'react';

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: 'primary' | 'ghost' | 'outline';
};

const Button: React.FC<Props> = ({ variant = 'primary', className = '', children, ...rest }) => {
    const base = 'inline-flex items-center justify-center rounded-lg px-4 py-2 font-semibold focus:outline-none transition-all';
    const variants: Record<string, string> = {
        primary: `bg-[rgb(var(--primary))] text-white shadow-md hover:opacity-95`,
        ghost: `bg-transparent text-[rgb(var(--primary))] hover:bg-[rgba(var(--primary),0.08)]`,
        outline: `bg-transparent border border-[rgba(var(--primary),0.18)] text-[rgb(var(--primary))] hover:bg-[rgba(var(--primary),0.08)]`
    };

    return (
        <button className={`${base} ${variants[variant]} ${className}`} {...rest}>
            {children}
        </button>
    );
};

export default Button;
