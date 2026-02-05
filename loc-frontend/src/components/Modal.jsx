import React, { useState, createContext, useContext, useCallback } from 'react';
import { X } from 'lucide-react';

const ModalContext = createContext(null);

export function useModal() {
    const context = useContext(ModalContext);
    if (!context) {
        throw new Error('useModal must be used within ModalProvider');
    }
    return context;
}

export function ModalProvider({ children }) {
    const [modals, setModals] = useState([]);

    const openModal = useCallback((config) => {
        const id = Date.now();
        return new Promise((resolve) => {
            setModals(prev => [...prev, { id, ...config, resolve }]);
        });
    }, []);

    const closeModal = useCallback((id, value) => {
        setModals(prev => {
            const modal = prev.find(m => m.id === id);
            if (modal?.resolve) {
                modal.resolve(value);
            }
            return prev.filter(m => m.id !== id);
        });
    }, []);

    const prompt = useCallback((title, message, defaultValue = '') => {
        return openModal({ type: 'prompt', title, message, defaultValue });
    }, [openModal]);

    const confirm = useCallback((title, message) => {
        return openModal({ type: 'confirm', title, message });
    }, [openModal]);

    return (
        <ModalContext.Provider value={{ prompt, confirm, openModal, closeModal }}>
            {children}
            {modals.map(modal => (
                <Modal key={modal.id} modal={modal} onClose={closeModal} />
            ))}
        </ModalContext.Provider>
    );
}

function Modal({ modal, onClose }) {
    const [inputValue, setInputValue] = useState(modal.defaultValue || '');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (modal.type === 'prompt') {
            onClose(modal.id, inputValue);
        } else {
            onClose(modal.id, true);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                onClick={() => onClose(modal.id, null)}
            />

            {/* Modal */}
            <div className="relative bg-white rounded-xl shadow-2xl max-w-md w-full animate-scale-in">
                {/* Header */}
                <div className="px-6 py-4 border-b border-gray-200">
                    <div className="flex items-center justify-between">
                        <h3 className="text-lg font-semibold text-gray-900">
                            {modal.title}
                        </h3>
                        <button
                            onClick={() => onClose(modal.id, null)}
                            className="text-gray-400 hover:text-gray-600 transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Content */}
                <form onSubmit={handleSubmit}>
                    <div className="px-6 py-4">
                        <div className="text-sm text-gray-600 mb-4 whitespace-pre-line">
                            {modal.message}
                        </div>

                        {modal.type === 'prompt' && (
                            <input
                                type="text"
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                placeholder="Enter value..."
                                autoFocus
                            />
                        )}
                    </div>

                    {/* Footer */}
                    <div className="px-6 py-4 bg-gray-50 rounded-b-xl flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={() => onClose(modal.id, null)}
                            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors"
                        >
                            {modal.type === 'confirm' ? 'Confirm' : 'Submit'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
