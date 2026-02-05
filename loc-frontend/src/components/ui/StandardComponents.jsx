import React from 'react';
import { getStatusColor, getStatusDisplayName } from '../utils/locStateMachine';

/**
 * StatusBadge - Standardized status display component
 * Uses state machine for consistent colors and labels
 */
export function StatusBadge({ status, size = 'md' }) {
    const color = getStatusColor(status);
    const displayName = getStatusDisplayName(status);

    const sizeClasses = {
        sm: 'px-2 py-0.5 text-[8px]',
        md: 'px-2.5 py-1 text-[9px]',
        lg: 'px-3 py-1.5 text-[10px]'
    };

    const colorClasses = {
        yellow: 'bg-yellow-100 text-yellow-800 border-yellow-200',
        blue: 'bg-blue-100 text-blue-800 border-blue-200',
        purple: 'bg-purple-100 text-purple-800 border-purple-200',
        indigo: 'bg-indigo-600 text-white font-bold border-indigo-700',
        orange: 'bg-orange-100 text-orange-800 border-orange-200',
        sky: 'bg-sky-500 text-white font-bold border-sky-600',
        emerald: 'bg-emerald-100 text-emerald-800 border-emerald-200 font-black',
        green: 'bg-green-600 text-white font-black border-green-700',
        slate: 'bg-slate-900 text-white font-black tracking-widest border-slate-950',
        red: 'bg-red-600 text-white font-black ring-2 ring-red-200 border-red-700',
        gray: 'bg-gray-100 text-gray-800 border-gray-200'
    };

    return (
        <span
            className={`
                inline-flex items-center font-black rounded-sm uppercase tracking-tighter border shadow-sm
                ${sizeClasses[size]}
                ${colorClasses[color] || colorClasses.gray}
            `}
            title={`Status: ${displayName}`}
        >
            {displayName}
        </span>
    );
}

/**
 * ActionButton - Standardized action button with loading state
 * Replaces custom Button component for critical actions
 */
export function ActionButton({
    onClick,
    children,
    variant = 'primary',
    size = 'md',
    isLoading = false,
    disabled = false,
    icon: Icon,
    className = '',
    ...props
}) {
    const variantClasses = {
        primary: 'bg-indigo-600 hover:bg-indigo-700 text-white focus:ring-indigo-500',
        secondary: 'bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 focus:ring-indigo-500',
        success: 'bg-emerald-600 hover:bg-emerald-700 text-white focus:ring-emerald-500',
        danger: 'bg-red-600 hover:bg-red-700 text-white focus:ring-red-500',
        warning: 'bg-amber-500 hover:bg-amber-600 text-white focus:ring-amber-500',
        ghost: 'bg-transparent hover:bg-gray-100 text-gray-600 hover:text-gray-900'
    };

    const sizeClasses = {
        sm: 'px-3 py-1.5 text-xs',
        md: 'px-4 py-2 text-sm',
        lg: 'px-6 py-3 text-base'
    };

    return (
        <button
            onClick={onClick}
            disabled={disabled || isLoading}
            className={`
                inline-flex items-center justify-center font-bold rounded-md 
                focus:outline-none focus:ring-2 focus:ring-offset-2 
                transition-colors duration-200 
                disabled:opacity-50 disabled:cursor-not-allowed
                ${variantClasses[variant]}
                ${sizeClasses[size]}
                ${className}
            `}
            {...props}
        >
            {isLoading ? (
                <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Processing...
                </>
            ) : (
                <>
                    {Icon && <Icon className="h-4 w-4 mr-2" />}
                    {children}
                </>
            )}
        </button>
    );
}

/**
 * LoadingSpinner - Standardized loading indicator
 */
export function LoadingSpinner({ size = 'md', text = 'Loading...' }) {
    const sizeClasses = {
        sm: 'h-4 w-4',
        md: 'h-8 w-8',
        lg: 'h-12 w-12'
    };

    return (
        <div className="flex flex-col items-center justify-center py-12">
            <svg
                className={`animate-spin text-indigo-600 ${sizeClasses[size]}`}
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
            >
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            {text && <p className="mt-3 text-sm text-gray-500 font-medium">{text}</p>}
        </div>
    );
}

/**
 * EmptyState - Standardized empty state component
 */
export function EmptyState({ icon: Icon, title, description, action }) {
    return (
        <div className="text-center py-12">
            {Icon && <Icon className="h-12 w-12 text-gray-300 mx-auto mb-4" />}
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest">{title}</h3>
            {description && <p className="mt-2 text-xs text-gray-500">{description}</p>}
            {action && <div className="mt-6">{action}</div>}
        </div>
    );
}

/**
 * ErrorState - Standardized error display
 */
export function ErrorState({ title = 'Error', message, onRetry }) {
    return (
        <div className="text-center py-12">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-red-100 mb-4">
                <svg className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
            </div>
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest">{title}</h3>
            <p className="mt-2 text-sm text-red-600 max-w-md mx-auto">{message}</p>
            {onRetry && (
                <button
                    onClick={onRetry}
                    className="mt-6 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-md"
                >
                    Try Again
                </button>
            )}
        </div>
    );
}

/**
 * ConfirmDialog - Standardized confirmation dialog
 */
export function ConfirmDialog({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    confirmText = 'Confirm',
    cancelText = 'Cancel',
    variant = 'primary'
}) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
                <div className="p-6">
                    <h3 className="text-lg font-bold text-gray-900 mb-2">{title}</h3>
                    <p className="text-sm text-gray-600">{message}</p>
                </div>
                <div className="bg-gray-50 px-6 py-4 flex gap-3 justify-end rounded-b-lg">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-md border border-gray-300"
                    >
                        {cancelText}
                    </button>
                    <ActionButton
                        onClick={() => {
                            onConfirm();
                            onClose();
                        }}
                        variant={variant}
                        size="md"
                    >
                        {confirmText}
                    </ActionButton>
                </div>
            </div>
        </div>
    );
}

/**
 * InfoAlert - Standardized alert/notification component
 */
export function InfoAlert({ variant = 'info', title, message, onClose }) {
    const variantClasses = {
        info: 'bg-blue-50 border-blue-200 text-blue-800',
        success: 'bg-green-50 border-green-200 text-green-800',
        warning: 'bg-yellow-50 border-yellow-200 text-yellow-800',
        error: 'bg-red-50 border-red-200 text-red-800'
    };

    const iconPaths = {
        info: 'M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
        success: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
        warning: 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z',
        error: 'M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z'
    };

    return (
        <div className={`rounded-lg border p-4 ${variantClasses[variant]}`}>
            <div className="flex items-start">
                <svg className="h-5 w-5 mr-3 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={iconPaths[variant]} />
                </svg>
                <div className="flex-1">
                    {title && <h4 className="text-sm font-bold mb-1">{title}</h4>}
                    <p className="text-sm">{message}</p>
                </div>
                {onClose && (
                    <button onClick={onClose} className="ml-3 flex-shrink-0">
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                )}
            </div>
        </div>
    );
}
