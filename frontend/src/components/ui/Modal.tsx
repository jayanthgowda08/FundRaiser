import React from 'react';

const Modal: React.FC<{
    open: boolean;
    onClose: () => void;
    children?: React.ReactNode;
}> = ({ open, onClose, children }) => {
    if (!open) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 modal-backdrop" onClick={onClose}></div>
            <div className="relative bg-surface text-on rounded-xl shadow-card p-6 w-11/12 max-w-md">
                {children}
            </div>
        </div>
    );
};

export default Modal;
