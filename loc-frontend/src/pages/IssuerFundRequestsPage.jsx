import React, { useState, useEffect } from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { api } from '../services/api';
import { useToast } from '../components/Toast';
import { Wallet, CheckCircle, ArrowLeft, RefreshCw, Activity, ShieldCheck, TrendingUp, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function IssuerFundRequestsPage() {
    const user = JSON.parse(localStorage.getItem('user'));
    const toast = useToast();
    const navigate = useNavigate();
    const [fundRequests, setFundRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(null);

    useEffect(() => {
        if (!user || user.role !== 'IssuerBank') {
            navigate('/login');
            return;
        }
        loadData();
    }, []);

    const loadData = async (background = false) => {
        if (!background) setLoading(true);
        try {
            const fundsRes = await api.get('/getAllFundRequests');
            const allFundRequests = Array.isArray(fundsRes.data) ? fundsRes.data : [];
            const myRequests = allFundRequests.filter(req => req.issuerBank === user.userID && req.status === 'Pending');
            setFundRequests(myRequests);
        } catch (err) {
            console.error('❌ Failed to load data:', err);
            toast.error('Failed to load fund requests');
        } finally {
            if (!background) setLoading(false);
        }
    };

    const handleApproveFunds = async (requestID) => {
        setActionLoading(requestID);
        try {
            await api.post('/approveAddFunds', {
                callerID: user.userID,
                requestID
            });
            await loadData(true);
            toast.success('Funds approved successfully');
        } catch (err) {
            toast.error(err.response?.data?.error || 'Failed to approve');
        } finally {
            setActionLoading(null);
        }
    };

    if (loading) return <div className="flex h-screen items-center justify-center"><RefreshCw className="h-8 w-8 animate-spin text-indigo-600" /></div>;

    return (
        <div className="h-screen flex bg-gray-50/50 overflow-hidden">
            {/* Left Panel - Branding & Visuals (Using exact classes from RequestLOCPage) */}
            <div className="hidden lg:flex lg:w-1/3 relative bg-indigo-900 h-full ml-64 shadow-2xl overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-900 via-blue-900 to-indigo-800 opacity-95"></div>
                <div className="absolute inset-0 opacity-10" style={{
                    backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
                    backgroundSize: '32px 32px'
                }}></div>

                {/* Abstract Shapes */}
                <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-blue-500 blur-3xl opacity-20 animate-pulse"></div>
                <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-60 h-60 rounded-full bg-indigo-400 blur-3xl opacity-20"></div>

                <div className="relative z-10 flex flex-col h-full p-12 text-white">
                    {/* Centered Content -> Top Aligned */}
                    <div className="flex-1 flex flex-col justify-start pt-12">
                        <div className="mb-8">
                            <div className="h-14 w-14 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center mb-6 shadow-2xl border border-white/20">
                                <Wallet className="h-7 w-7 text-white" />
                            </div>
                            <h1 className="text-3xl font-bold tracking-tight mb-4">Fund Requests</h1>
                            <p className="text-blue-100 text-sm leading-relaxed">
                                Manage capital injection requests from your verified buyers.
                            </p>
                        </div>

                        <div className="space-y-6">
                            <div className="flex items-start">
                                <div className="p-2 bg-white/10 rounded-lg mr-4">
                                    <ShieldCheck className="h-5 w-5 text-blue-300" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-white text-sm">Secure Approvals</h3>
                                    <p className="text-blue-100 text-xs mt-1">Multi-signature verification.</p>
                                </div>
                            </div>
                            <div className="flex items-start">
                                <div className="p-2 bg-white/10 rounded-lg mr-4">
                                    <TrendingUp className="h-5 w-5 text-blue-300" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-white text-sm">Liquidity</h3>
                                    <p className="text-blue-100 text-xs mt-1">Real-time exposure monitoring.</p>
                                </div>
                            </div>
                            <div className="flex items-start">
                                <div className="p-2 bg-white/10 rounded-lg mr-4">
                                    <Activity className="h-5 w-5 text-blue-300" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-white text-sm">Smart Ledger</h3>
                                    <p className="text-blue-100 text-xs mt-1">Immutable transaction recording.</p>
                                </div>
                            </div>
                            <div className="flex items-start">
                                <div className="p-2 bg-white/10 rounded-lg mr-4">
                                    <FileText className="h-5 w-5 text-blue-300" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-white text-sm">Regulatory Compliance</h3>
                                    <p className="text-blue-100 text-xs mt-1">Automated audit trails.</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Footer at Bottom */}
                    <div className="text-xs text-blue-300 border-t border-white/10 pt-6">
                        TrustChain Automated Clearing Protocol • v1.5
                    </div>
                </div>
            </div>

            {/* Right Panel - Content */}
            <div className="flex-1 h-full overflow-y-auto scroll-smooth">
                <div className="flex flex-col justify-start py-12 px-4 sm:px-6 lg:px-20 xl:px-24 min-h-full">
                    <div className="mx-auto w-full max-w-4xl">
                        {/* Header Section with Back Button in Flow */}
                        <div className="mb-8">
                            <Button
                                className="mb-4 inline-flex items-center px-6 py-3 border border-transparent text-sm font-bold rounded-lg shadow-lg text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 shadow-indigo-200 transition-all transform hover:-translate-y-0.5"
                                onClick={() => navigate('/issuer-dashboard')}
                            >
                                <ArrowLeft className="h-4 w-4 mr-2" /> Back to Dashboard
                            </Button>

                            <div className="flex justify-between items-end">
                                <h2 className="text-2xl font-bold text-gray-900">Pending Approvals</h2>
                                <Button
                                    variant="secondary"
                                    onClick={() => loadData()}
                                    disabled={loading}
                                    className="bg-white border text-gray-600 hover:bg-gray-50"
                                    size="sm"
                                >
                                    <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} /> Refresh
                                </Button>
                            </div>
                        </div>

                        <Card className="border-none shadow-xl bg-white overflow-hidden ring-1 ring-black/5">
                            <div className="h-2 bg-gradient-to-r from-emerald-500 to-green-500"></div>
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider w-1/4">Request ID</th>
                                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider w-1/4">Buyer Details</th>
                                            <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider w-1/4">Amount</th>
                                            <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider w-1/4">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-100">
                                        {fundRequests.length > 0 ? (
                                            fundRequests.map(req => (
                                                <tr key={req.requestId} className="hover:bg-indigo-50/30 transition-colors group">
                                                    <td className="px-6 py-5 whitespace-nowrap">
                                                        <span className="font-mono text-sm font-semibold text-gray-900 group-hover:text-indigo-700 transition-colors">
                                                            {req.requestId.slice(0, 16)}...
                                                        </span>
                                                        <div className="text-xs text-gray-400 mt-0.5">
                                                            {new Date().toLocaleDateString()}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-5 whitespace-nowrap">
                                                        <div className="flex items-center">
                                                            <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center text-xs font-bold text-indigo-700 mr-3">
                                                                {req.buyerId.substring(0, 2).toUpperCase()}
                                                            </div>
                                                            <div>
                                                                <div className="text-sm font-medium text-gray-900">{req.buyerId}</div>
                                                                <div className="text-xs text-gray-500">Verified Buyer</div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-5 whitespace-nowrap text-right">
                                                        <span className="text-lg font-bold text-gray-900 font-mono tracking-tight text-emerald-600">
                                                            ${req.amount.toLocaleString()}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-5 whitespace-nowrap text-right">
                                                        <Button
                                                            onClick={() => handleApproveFunds(req.requestId)}
                                                            isLoading={actionLoading === req.requestId}
                                                            size="sm"
                                                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow-md shadow-emerald-200 px-6 py-2 h-auto"
                                                        >
                                                            Approve
                                                        </Button>
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="4" className="px-6 py-24 text-center">
                                                    <div className="flex flex-col items-center justify-center text-gray-400">
                                                        <div className="h-16 w-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                                                            <CheckCircle className="h-8 w-8 text-gray-300" />
                                                        </div>
                                                        <h3 className="text-lg font-medium text-gray-900">All caught up!</h3>
                                                        <p className="text-sm text-gray-500 mt-1 max-w-xs mx-auto">
                                                            There are no pending fund requests requiring your approval at this time.
                                                        </p>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}
