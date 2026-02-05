import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { api } from '../services/api';
import { useToast } from '../components/Toast';
import { useModal } from '../components/Modal';
import { ArrowLeft, RefreshCw, CheckCircle, Wallet, ShieldCheck, TrendingUp, Activity, DollarSign } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function IssuerSettlementsPage() {
    const user = JSON.parse(localStorage.getItem('user'));
    const toast = useToast();
    const modal = useModal();
    const navigate = useNavigate();
    const [verifiedDocs, setVerifiedDocs] = useState([]);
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
            const locsRes = await api.get(`/getLOCsByUser?userID=${user.userID}&role=IssuerBank`);
            const allLOCs = Array.isArray(locsRes.data) ? locsRes.data : [];
            // Only fetch Docs_Verified for settlements page
            const verified = allLOCs.filter(l => l.status === 'Docs_Verified');
            setVerifiedDocs(verified);
        } catch (err) {
            console.error('❌ Failed to load data:', err);
            toast.error('Failed to load settlement tasks');
        } finally {
            if (!background) setLoading(false);
        }
    };

    const handlePaySeller = async (locID) => {
        const confirmed = await modal.confirm('Release Payment', 'Confirm funds transfer to seller? This action is irreversible.');
        if (!confirmed) return;

        setActionLoading(locID);
        try {
            await api.post('/paySeller', {
                callerID: user.userID,
                locID
            });
            await loadData(true);
            toast.success('Payment released successfully');
        } catch (err) {
            toast.error(err.response?.data?.error || 'Failed to release payment');
        } finally {
            setActionLoading(null);
        }
    };

    if (loading) return <div className="flex h-screen items-center justify-center"><RefreshCw className="h-8 w-8 animate-spin text-indigo-600" /></div>;

    return (
        <div className="h-screen flex bg-gray-50/50 overflow-hidden">
            {/* Left Panel - Branding & Visuals */}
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
                    {/* Top Aligned Content */}
                    <div className="flex-1 flex flex-col justify-start pt-12">
                        <div className="mb-8">
                            <div className="h-14 w-14 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center mb-6 shadow-2xl border border-white/20">
                                <Wallet className="h-7 w-7 text-white" />
                            </div>
                            <h1 className="text-3xl font-bold tracking-tight mb-4">Settlements</h1>
                            <p className="text-blue-100 text-sm leading-relaxed">
                                Execute final payment releases for verified letters of credit.
                            </p>
                        </div>

                        <div className="space-y-6">
                            <div className="flex items-start">
                                <div className="p-2 bg-white/10 rounded-lg mr-4">
                                    <ShieldCheck className="h-5 w-5 text-blue-300" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-white text-sm">Secure Transfer</h3>
                                    <p className="text-blue-100 text-xs mt-1">Multi-factor authorization required.</p>
                                </div>
                            </div>
                            <div className="flex items-start">
                                <div className="p-2 bg-white/10 rounded-lg mr-4">
                                    <TrendingUp className="h-5 w-5 text-blue-300" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-white text-sm">Real-time Clearing</h3>
                                    <p className="text-blue-100 text-xs mt-1">Instant fund availability for sellers.</p>
                                </div>
                            </div>
                            <div className="flex items-start">
                                <div className="p-2 bg-white/10 rounded-lg mr-4">
                                    <Activity className="h-5 w-5 text-blue-300" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-white text-sm">Audit Log</h3>
                                    <p className="text-blue-100 text-xs mt-1">Transaction hash immutably recorded.</p>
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
                                <h2 className="text-2xl font-bold text-gray-900">Pending Settlements</h2>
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

                        {/* Settlements Grid */}
                        <div className="space-y-6">
                            {verifiedDocs.length > 0 ? (
                                <div className="space-y-4">
                                    {verifiedDocs.map(loc => (
                                        <Card key={loc.locId} className="border-l-[6px] border-l-purple-500 shadow-md hover:shadow-xl transition-all duration-300 bg-purple-50/20 group">
                                            <CardContent className="p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                                                <div>
                                                    <div className="flex items-center gap-2 mb-2">
                                                        <span className="text-xs font-bold bg-purple-100 text-purple-700 px-2.5 py-0.5 rounded-full border border-purple-200">Awaiting Transfer</span>
                                                        <span className="text-xs text-gray-400 font-medium">{new Date(loc.updatedAt).toLocaleDateString()}</span>
                                                    </div>
                                                    <h3 className="font-mono font-bold text-gray-900 text-xl group-hover:text-purple-700 transition-colors">{loc.locId}</h3>
                                                    <div className="text-sm text-gray-600 mt-1">
                                                        Beneficiary: <span className="font-medium text-gray-900 text-lg">{loc.seller}</span>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <div className="text-2xl font-bold text-gray-900 mb-2 flex items-center justify-end">
                                                        <span className="text-purple-600 mr-1">$</span>
                                                        {loc.amount.toLocaleString()}
                                                    </div>
                                                    <Button
                                                        size="sm"
                                                        className="w-full sm:w-auto bg-purple-600 hover:bg-purple-700 text-white px-6 font-bold shadow-lg shadow-purple-200 hover:shadow-xl hover:shadow-purple-300 transition-all transform hover:-translate-y-0.5"
                                                        onClick={() => handlePaySeller(loc.locId)}
                                                        isLoading={actionLoading === loc.locId}
                                                    >
                                                        Release Payment
                                                    </Button>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>
                            ) : (
                                <Card className="border-none shadow-xl bg-white p-12 text-center">
                                    <div className="flex flex-col items-center justify-center text-gray-400">
                                        <div className="h-20 w-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
                                            <Wallet className="h-10 w-10 text-gray-300" />
                                        </div>
                                        <h3 className="text-xl font-medium text-gray-900">No Pending Settlements</h3>
                                        <p className="text-base text-gray-500 mt-2 max-w-sm mx-auto">
                                            All verified letters of credit have been settled.
                                        </p>
                                    </div>
                                </Card>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
