import React from 'react';
import { X } from 'lucide-react';
import { Button } from './Button';

export function Modal({ isOpen, onClose, title, children, showCloseButton = true }) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto overflow-x-hidden outline-none focus:outline-none px-4">
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity animate-in fade-in duration-200"
                onClick={onClose}
            ></div>

            {/* Modal Content */}
            <div className="relative w-full max-w-lg mx-auto bg-white rounded-2xl shadow-2xl ring-1 ring-slate-900/5 outline-none focus:outline-none z-50 animate-in zoom-in-95 duration-200">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
                    <h3 className="text-lg font-bold text-slate-800 tracking-tight leading-none">
                        {title}
                    </h3>
                    {showCloseButton && (
                        <button
                            className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 p-2 rounded-full transition-all duration-200 focus:outline-none"
                            onClick={onClose}
                        >
                            <X className="h-5 w-5" />
                        </button>
                    )}
                </div>

                {/* Body */}
                <div className="relative p-6 px-8 text-slate-600 leading-relaxed text-sm">
                    {children}
                </div>
            </div>
        </div>
    );
}
