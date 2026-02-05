import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, DollarSign, FileText, CheckCircle, Clock, XCircle } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { api } from '../services/api';

export function AddFundsModal({ user, onClose, onSuccess }) {
    const [amount, setAmount] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        const amountNum = parseInt(amount);
        if (!amountNum || amountNum <= 0) {
            setError('Please enter a valid amount');
            return;
        }

        setLoading(true);
        try {
            const requestId = `FR-${Date.now()}`;
            await api.post('/requestAddFunds', {
                requestId,
                buyerId: user.userID,
                amount: amountNum,
                issuerBank: user.issuerBank
            });

            alert('Fund request submitted successfully!');
            onSuccess();
            onClose();
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to submit fund request');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <Card className="w-full max-w-md mx-4">
                <CardHeader className="border-b">
                    <CardTitle className="text-lg font-black uppercase tracking-widest flex items-center">
                        <DollarSign className="h-5 w-5 mr-2 text-emerald-600" />
                        Request Add Funds
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">
                                Amount (USD)
                            </label>
                            <input
                                type="number"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                placeholder="Enter amount"
                                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 font-mono text-lg"
                                min="1"
                                required
                            />
                        </div>

                        <div className="bg-indigo-50 p-3 rounded-lg border border-indigo-100">
                            <p className="text-xs text-indigo-700 font-bold">
                                <span className="uppercase tracking-wider">Assigned Bank:</span> {user.issuerBank}
                            </p>
                            <p className="text-[10px] text-indigo-600 mt-1 italic">
                                Your request will be routed to this bank for approval
                            </p>
                        </div>

                        {error && (
                            <div className="bg-red-50 border border-red-200 rounded p-3">
                                <p className="text-sm text-red-700">{error}</p>
                            </div>
                        )}

                        <div className="flex gap-3 pt-2">
                            <button
                                type="button"
                                onClick={onClose}
                                className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                className="flex-1 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-sm font-bold disabled:opacity-50"
                            >
                                {loading ? 'Submitting...' : 'Submit Request'}
                            </button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}

export function BuyerFundRequestSection({ user, fundRequests, onRefresh }) {
    const [showModal, setShowModal] = useState(false);

    const myRequests = fundRequests.filter(r => r.buyerId === user.userID);
    const pending = myRequests.filter(r => r.status === 'Pending');
    const approved = myRequests.filter(r => r.status === 'Approved');
    const rejected = myRequests.filter(r => r.status === 'Rejected');

    const StatusBadge = ({ status }) => {
        const styles = {
            Pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
            Approved: 'bg-green-600 text-white font-black',
            Rejected: 'bg-red-600 text-white font-black'
        };
        return (
            <span className={`px-2.5 py-1 text-[9px] font-black rounded-sm uppercase tracking-tighter border shadow-sm ${styles[status] || 'bg-gray-100 text-gray-800'}`}>
                {status}
            </span>
        );
    };

    return (
        <>
            <Card className="border-emerald-100 ring-4 ring-emerald-50/50 shadow-lg">
                <CardHeader className="bg-gradient-to-r from-emerald-50 to-white border-b py-4">
                    <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center text-emerald-900">
                        <Wallet className="h-5 w-5 mr-3 text-emerald-600" />
                        <span>Capital Deployment History</span>
                        <span className="ml-auto bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-[10px] font-bold">
                            {myRequests.length} Request{myRequests.length !== 1 ? 's' : ''}
                        </span>
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                    <div className="flex justify-between items-center mb-4">
                        <div className="flex gap-4 text-xs">
                            <div className="flex items-center gap-2">
                                <Clock className="h-4 w-4 text-yellow-600" />
                                <span className="font-bold">{pending.length} Pending</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <CheckCircle className="h-4 w-4 text-green-600" />
                                <span className="font-bold">{approved.length} Approved</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <XCircle className="h-4 w-4 text-red-600" />
                                <span className="font-bold">{rejected.length} Rejected</span>
                            </div>
                        </div>
                        <button
                            onClick={() => setShowModal(true)}
                            className="inline-flex items-center px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded shadow-md transition-colors"
                        >
                            <Plus className="h-4 w-4 mr-1.5" />
                            REQUEST FUNDS
                        </button>
                    </div>

                    {myRequests.length === 0 ? (
                        <div className="text-center py-8 text-gray-400">
                            <DollarSign className="h-12 w-12 mx-auto mb-3 opacity-20" />
                            <p className="text-sm font-bold">No fund requests yet</p>
                            <p className="text-xs mt-1">Click "Request Funds" to get started</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200 text-sm">
                                <thead className="bg-gray-50">
                                    <tr className="text-[10px] uppercase text-gray-500 font-extrabold tracking-widest">
                                        <th className="px-4 py-3 text-left">Request ID</th>
                                        <th className="px-4 py-3 text-right">Amount</th>
                                        <th className="px-4 py-3 text-left">Issuer Bank</th>
                                        <th className="px-4 py-3 text-left">Status</th>
                                        <th className="px-4 py-3 text-left">Created</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-100">
                                    {myRequests.map(req => (
                                        <tr key={req.requestId} className="hover:bg-gray-50">
                                            <td className="px-4 py-3 font-mono text-xs text-gray-900">{req.requestId}</td>
                                            <td className="px-4 py-3 font-black text-right text-emerald-600">${req.amount.toLocaleString()}</td>
                                            <td className="px-4 py-3 text-xs font-semibold text-gray-700">{req.issuerBank}</td>
                                            <td className="px-4 py-3"><StatusBadge status={req.status} /></td>
                                            <td className="px-4 py-3 text-xs text-gray-500">
                                                {new Date(req.createdAt).toLocaleDateString()}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </CardContent>
            </Card>

            {showModal && (
                <AddFundsModal
                    user={user}
                    onClose={() => setShowModal(false)}
                    onSuccess={onRefresh}
                />
            )}
        </>
    );
}

export function BuyerLOCTracking({ user, locs }) {
    const myLocs = locs.filter(l => l.buyerId === user.userID);

    const requested = myLocs.filter(l => l.status === 'Requested');
    const active = myLocs.filter(l => !['Requested', 'Completed', 'Paid'].includes(l.status));
    const completed = myLocs.filter(l => l.status === 'Completed' || l.status === 'Paid');

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="border-yellow-100 bg-yellow-50/30">
                <CardContent className="pt-6 pb-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-[9px] uppercase text-yellow-600 font-black tracking-widest">Requested LOCs</p>
                            <h3 className="text-3xl font-black mt-1 text-yellow-700">{requested.length}</h3>
                        </div>
                        <Clock className="h-10 w-10 text-yellow-400" />
                    </div>
                    <p className="mt-3 text-[9px] text-yellow-600 font-bold">Awaiting bank issuance</p>
                </CardContent>
            </Card>

            <Card className="border-indigo-100 bg-indigo-50/30">
                <CardContent className="pt-6 pb-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-[9px] uppercase text-indigo-600 font-black tracking-widest">Active LOCs</p>
                            <h3 className="text-3xl font-black mt-1 text-indigo-700">{active.length}</h3>
                        </div>
                        <FileText className="h-10 w-10 text-indigo-400" />
                    </div>
                    <p className="mt-3 text-[9px] text-indigo-600 font-bold">In progress</p>
                </CardContent>
            </Card>

            <Card className="border-green-100 bg-green-50/30">
                <CardContent className="pt-6 pb-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-[9px] uppercase text-green-600 font-black tracking-widest">Completed LOCs</p>
                            <h3 className="text-3xl font-black mt-1 text-green-700">{completed.length}</h3>
                        </div>
                        <CheckCircle className="h-10 w-10 text-green-400" />
                    </div>
                    <p className="mt-3 text-[9px] text-green-600 font-bold">Successfully closed</p>
                </CardContent>
            </Card>
        </div>
    );
}
