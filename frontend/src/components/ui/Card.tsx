import React from 'react';

const Card: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ children, className = '', ...rest }) => {
    return (
        <div className={`bg-surface text-on rounded-xl p-6 shadow-card ${className}`} {...rest}>
            {children}
        </div>
    );
};

export default Card;
