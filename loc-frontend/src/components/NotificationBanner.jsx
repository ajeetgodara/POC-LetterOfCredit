import React from 'react';
import { X, AlertCircle, DollarSign } from 'lucide-react';
import { deleteNotification } from '../utils/notifications';

export function NotificationBanner({ notifications, currentAccount, onDismiss, onAddFunds }) {
    if (!notifications || notifications.length === 0) return null;

    return (
        <div className="space-y-4 mb-8">
            {notifications.map(notification => (
                <div
                    key={notification.id}
                    className="relative overflow-hidden rounded-xl border border-orange-100 bg-white shadow-2xl animate-slide-in-right group"
                >
                    <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-orange-500 to-red-600"></div>
                    <div className="absolute inset-0 bg-gradient-to-r from-orange-50/50 to-transparent opacity-50 pointer-events-none"></div>

                    <div className="relative p-5 flex items-start gap-4">
                        <div className="flex-shrink-0 p-2 bg-orange-100/50 rounded-full backdrop-blur-sm">
                            <AlertCircle className="w-6 h-6 text-orange-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between">
                                <div>
                                    <h3 className="text-sm font-black text-gray-900 uppercase tracking-wide flex items-center gap-2">
                                        <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse"></span>
                                        Action Required: Insufficient Liquidity
                                    </h3>
                                    <p className="text-sm text-gray-600 mt-1 font-medium leading-relaxed">
                                        {notification.message}
                                    </p>

                                    {notification.details && (() => {
                                        const locAmount = notification.details.locAmount || 0;
                                        const currentBalance = currentAccount ? currentAccount.availableFunds : notification.details.currentBalance;
                                        const deficit = locAmount - currentBalance;
                                        const isSufficient = deficit <= 0;

                                        return (
                                            <div className="mt-4 bg-gray-50/80 rounded-lg p-4 border border-gray-100 backdrop-blur-md">
                                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                                                    <div>
                                                        <span className="block text-gray-400 font-bold uppercase tracking-wider mb-1">Target LOC ID</span>
                                                        <span className="block font-mono font-bold text-gray-900">{notification.locId || notification.details.locId}</span>
                                                    </div>
                                                    <div>
                                                        <span className="block text-gray-400 font-bold uppercase tracking-wider mb-1">Required Capital</span>
                                                        <span className="block font-mono font-bold text-orange-600">
                                                            ${locAmount.toLocaleString()}
                                                        </span>
                                                    </div>
                                                    <div>
                                                        <span className="block text-gray-400 font-bold uppercase tracking-wider mb-1">Current Balance</span>
                                                        <span className={`block font-mono font-bold ${currentAccount ? 'text-indigo-600 decoration-dotted underline' : 'text-gray-900'}`}>
                                                            ${currentBalance.toLocaleString()}
                                                        </span>
                                                    </div>
                                                </div>

                                                <div className="mt-3 pt-3 border-t border-gray-200 flex items-center justify-between">
                                                    <span className={`text-[10px] font-black uppercase tracking-widest ${isSufficient ? 'text-emerald-600' : 'text-red-500'}`}>
                                                        {isSufficient ? 'Capital Requirement Met' : 'Net Deficit (Funding Needed)'}
                                                    </span>
                                                    <span className={`font-mono font-black text-sm ${isSufficient ? 'text-emerald-600' : 'text-red-600'}`}>
                                                        {isSufficient ? '+' : ''}${Math.abs(deficit).toLocaleString()}
                                                    </span>
                                                </div>

                                                {isSufficient && (
                                                    <div className="mt-2 text-center">
                                                        <span className="inline-flex items-center px-2 py-1 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 uppercase tracking-wide">
                                                            Ready to Dismiss
                                                        </span>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })()}

                                    <div className="mt-4">
                                        <button
                                            onClick={() => onAddFunds && onAddFunds()}
                                            className="group relative inline-flex items-center justify-center px-6 py-2 text-xs font-bold text-white transition-all duration-200 bg-gradient-to-r from-orange-600 to-red-600 rounded-lg hover:from-orange-500 hover:to-red-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-600 shadow-lg shadow-orange-200"
                                        >
                                            <DollarSign className="w-3 h-3 mr-2" />
                                            INITIATE DEPOSIT
                                            <div className="absolute inset-0 rounded-lg ring-1 ring-inset ring-white/20 group-hover:ring-white/30"></div>
                                        </button>
                                    </div>
                                </div>
                                <button
                                    onClick={() => {
                                        deleteNotification(notification.id);
                                        onDismiss && onDismiss();
                                    }}
                                    className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-full hover:bg-gray-100"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}
