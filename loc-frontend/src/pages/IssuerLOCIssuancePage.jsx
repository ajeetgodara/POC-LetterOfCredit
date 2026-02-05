import React, { useState, useEffect } from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { api } from '../services/api';
import { useToast } from '../components/Toast';
import { useModal } from '../components/Modal';
import { createInsufficientFundsNotification } from '../utils/notifications';
import { FileText, CheckCircle, ArrowLeft, RefreshCw, Eye, ShieldCheck, Scale, Globe } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function IssuerLOCIssuancePage() {
    const user = JSON.parse(localStorage.getItem('user'));
    const toast = useToast();
    const modal = useModal();
    const navigate = useNavigate();
    const [locs, setLocs] = useState([]);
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
            const requestedLOCs = allLOCs.filter(l => l.status === 'Requested');
            setLocs(requestedLOCs);
        } catch (err) {
            console.error('❌ Failed to load data:', err);
            toast.error('Failed to load LOCs');
        } finally {
            if (!background) setLoading(false);
        }
    };

    const handleIssueLOC = async (loc) => {
        // First, check buyer's available balance
        try {
            const accountRes = await api.get(`/getBankAccount?userID=${loc.buyerId}`);
            const buyerAccount = accountRes.data;

            if (buyerAccount.availableFunds < loc.amount) {
                const deficit = loc.amount - buyerAccount.availableFunds;

                // Show modal with Send Alert option
                const confirmed = await modal.confirm(
                    '❌ Insufficient Funds',
                    `LOC Amount: $${loc.amount.toLocaleString()}\nBuyer's Available Balance: $${buyerAccount.availableFunds.toLocaleString()}\nDeficit: $${deficit.toLocaleString()}\n\nCannot issue LOC. Click "Confirm" to send alert to buyer.`
                );

                if (confirmed) {
                    // Create notification for buyer
                    createInsufficientFundsNotification(
                        loc.buyerId,
                        loc.locId,
                        loc.amount,
                        buyerAccount.availableFunds
                    );
                    toast.success('Alert sent to buyer successfully!');
                }
                return;
            }
        } catch (err) {
            toast.error('Failed to check buyer account: ' + (err.response?.data?.error || err.message));
            return;
        }

        const verifierBank = await modal.prompt(
            'Assign Verifier Bank',
            `Enter the Verifier Bank ID for LOC ${loc.locId}:`
        );
        if (!verifierBank) return;

        setActionLoading(loc.locId);
        try {
            const res = await api.post('/issueLOC', {
                callerID: user.userID,
                locID: loc.locId,
                verifierBank
            });
            await modal.confirm(
                'LOC Issued Successfully',
                <div className="flex flex-col items-center justify-center text-center p-4">
                    <div className="h-16 w-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                        <CheckCircle className="h-10 w-10 text-green-600" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-2">Issuance Complete</h3>
                    <p className="text-gray-500 mb-6">The Letter of Credit has been officially generated and recorded on the blockchain.</p>

                    <div className="bg-gray-50 rounded-lg p-4 w-full border border-gray-200">
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Official LOC ID</span>
                            <span className="font-mono font-bold text-indigo-600">{res.data.officialLOCID}</span>
                        </div>
                        <div className="flex justify-between items-center border-t border-gray-200 pt-2 mt-2">
                            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Funds Locked</span>
                            <span className="font-mono font-bold text-green-600">${loc.amount.toLocaleString()}</span>
                        </div>
                    </div>
                </div>
            );
            await loadData(true);
        } catch (err) {
            toast.error(err.response?.data?.error || 'Failed to issue LOC');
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
                                <FileText className="h-7 w-7 text-white" />
                            </div>
                            <h1 className="text-3xl font-bold tracking-tight mb-4">Issuance</h1>
                            <p className="text-blue-100 text-sm leading-relaxed">
                                Review applications and authorize new Letters of Credit.
                            </p>
                        </div>

                        <div className="space-y-6">
                            <div className="flex items-start">
                                <div className="p-2 bg-white/10 rounded-lg mr-4">
                                    <Scale className="h-5 w-5 text-blue-300" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-white text-sm">Risk Assessment</h3>
                                    <p className="text-blue-100 text-xs mt-1">Automated credit worthiness checks.</p>
                                </div>
                            </div>
                            <div className="flex items-start">
                                <div className="p-2 bg-white/10 rounded-lg mr-4">
                                    <ShieldCheck className="h-5 w-5 text-blue-300" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-white text-sm">Compliance</h3>
                                    <p className="text-blue-100 text-xs mt-1">International trade regulation standards.</p>
                                </div>
                            </div>
                            <div className="flex items-start">
                                <div className="p-2 bg-white/10 rounded-lg mr-4">
                                    <Globe className="h-5 w-5 text-blue-300" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-white text-sm">Global Reach</h3>
                                    <p className="text-blue-100 text-xs mt-1">Cross-border instrument issuance.</p>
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
                                <h1 className="text-2xl font-bold text-gray-900">LOC Issuance Queue</h1>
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

                        {/* LOC Grid/Table */}
                        <Card className="border-gray-200 shadow-lg overflow-hidden bg-white">
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">LOC Details</th>
                                            <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Amount</th>
                                            <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-100">
                                        {locs.length > 0 ? (
                                            locs.map(loc => (
                                                <tr key={loc.locId} className="hover:bg-indigo-50/40 transition-colors group">
                                                    <td className="px-6 py-5 whitespace-nowrap">
                                                        <div className="flex flex-col">
                                                            <span className="font-mono text-sm font-semibold text-indigo-600 group-hover:underline decoration-2 underline-offset-2">{loc.locId}</span>
                                                            <span className="text-xs text-gray-500 mt-1">To: <span className="font-medium text-gray-700">{loc.sellerId}</span></span>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-5 whitespace-nowrap text-right">
                                                        <span className="text-sm font-bold text-gray-900 font-mono bg-gray-50 px-2 py-1 rounded border border-gray-200">${loc.amount.toLocaleString()}</span>
                                                    </td>
                                                    <td className="px-6 py-5 whitespace-nowrap text-right">
                                                        <div className="flex justify-end gap-3">
                                                            <Button
                                                                onClick={() => window.location.href = `/loc/${loc.locId}`}
                                                                variant="secondary"
                                                                size="sm"
                                                                className="px-3 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 border-gray-200 hover:border-indigo-200"
                                                                title="View Details"
                                                            >
                                                                <Eye className="h-4 w-4" />
                                                            </Button>
                                                            <Button
                                                                onClick={() => handleIssueLOC(loc)}
                                                                isLoading={actionLoading === loc.locId}
                                                                size="sm"
                                                                className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-md shadow-indigo-200 hover:shadow-lg hover:shadow-indigo-300 transition-all transform hover:-translate-y-0.5"
                                                            >
                                                                Issue LOC
                                                            </Button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="3" className="px-6 py-20 text-center">
                                                    <div className="flex flex-col items-center justify-center text-gray-400">
                                                        <CheckCircle className="h-12 w-12 mb-3 text-gray-200" />
                                                        <p className="text-sm font-medium">No LOCs awaiting issuance</p>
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
