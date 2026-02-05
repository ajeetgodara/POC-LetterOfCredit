import React, { useState, useEffect } from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { api } from '../services/api';
import { useToast } from '../components/Toast';
import { useModal } from '../components/Modal';
import { FileText, CheckCircle, RefreshCw, Eye, ShieldCheck, Search, ArrowLeft, Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function VerifierLOCVerificationPage() {
    const user = JSON.parse(localStorage.getItem('user'));
    const toast = useToast();
    const modal = useModal();
    const navigate = useNavigate();
    const [locs, setLocs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(null);

    useEffect(() => {
        if (!user || user.role !== 'VerifierBank') {
            navigate('/login');
            return;
        }
        loadData();
    }, []);

    const loadData = async (background = false) => {
        if (!background) setLoading(true);
        try {
            const res = await api.get(`/getLOCsByUser?userID=${user.userID}&role=VerifierBank`);
            const allLOCs = Array.isArray(res.data) ? res.data : [];
            const toVerify = allLOCs.filter(l => l.status === 'Issued');
            setLocs(toVerify);
        } catch (err) {
            console.error('❌ Failed to load data:', err);
            toast.error('Failed to load LOCs');
        } finally {
            if (!background) setLoading(false);
        }
    };

    const handleVerifyLOC = async (locID) => {
        const isConfirmed = await modal.confirm(
            'Verify Instrument Authenticity',
            <div className="flex flex-col gap-4">
                <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-100 flex items-start gap-3">
                    <ShieldCheck className="h-6 w-6 text-indigo-600 flex-shrink-0 mt-0.5" />
                    <div>
                        <p className="text-sm font-bold text-indigo-900">Authenticate LOC #{locID}</p>
                        <p className="text-xs text-indigo-700 mt-1">
                            You are certifying that this issuance is valid and matches the registered trade terms.
                        </p>
                    </div>
                </div>
                <p className="text-sm text-gray-500">
                    This validation is permanent and will authorize the beneficiary to proceed with shipment and document submission.
                </p>
            </div>
        );

        if (!isConfirmed) return;

        setActionLoading(locID);
        try {
            await api.post('/verifyLOC', {
                callerID: user.userID,
                locID
            });
            await modal.confirm('✓ Verification Complete', 'The instrument has been authenticated and is now ready for beneficiary acceptance.');
            await loadData(true);
        } catch (err) {
            toast.error(err.response?.data?.error || 'Failed to verify LOC');
        } finally {
            setActionLoading(null);
        }
    };

    if (loading) return <div className="flex h-screen items-center justify-center"><RefreshCw className="h-8 w-8 animate-spin text-indigo-600" /></div>;

    return (
        <div className="h-screen flex bg-gray-50/50 overflow-hidden">
            {/* Left Panel - Branding */}
            <div className="hidden lg:flex lg:w-1/3 relative bg-indigo-900 h-full ml-64 shadow-2xl overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-900 via-blue-900 to-indigo-800 opacity-95"></div>
                {/* Decorative Elements */}
                <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 rounded-full bg-blue-500 blur-3xl opacity-20"></div>
                <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-purple-500 blur-3xl opacity-20"></div>

                <div className="relative z-10 flex flex-col h-full p-12 text-white">
                    <div className="mt-20 mb-12">
                        <div className="h-16 w-16 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center mb-6 shadow-xl border border-white/20">
                            <Lock className="h-8 w-8 text-indigo-200" />
                        </div>
                        <h1 className="text-4xl font-extrabold tracking-tight mb-4">Authenticity Protocol</h1>
                        <p className="text-indigo-200 text-lg leading-relaxed max-w-sm">
                            Cryptographic verification for secure global trade instruments.
                        </p>
                    </div>

                    <div className="space-y-8">
                        <div className="flex items-start">
                            <div className="p-2 bg-indigo-500/20 rounded-lg mr-4 border border-indigo-400/20">
                                <Search className="h-6 w-6 text-indigo-300" />
                            </div>
                            <div>
                                <h3 className="font-bold text-white mb-1">Deep Trace Analysis</h3>
                                <p className="text-indigo-200 text-sm">Origin verification for all trade participants.</p>
                            </div>
                        </div>
                        <div className="flex items-start">
                            <div className="p-2 bg-indigo-500/20 rounded-lg mr-4 border border-indigo-400/20">
                                <FileText className="h-6 w-6 text-indigo-300" />
                            </div>
                            <div>
                                <h3 className="font-bold text-white mb-1">Smart Contract Audit</h3>
                                <p className="text-indigo-200 text-sm">Automated validation of LC terms and conditions.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Panel - Content */}
            <div className="flex-1 h-full overflow-y-auto scroll-smooth">
                <div className="flex flex-col justify-start py-12 px-4 sm:px-6 lg:px-20 xl:px-24 min-h-full">
                    <div className="mx-auto w-full max-w-4xl">
                        <div className="mb-0 pt-8">
                            <Button
                                className="mb-6 inline-flex items-center px-4 py-2 border border-gray-200 shadow-sm text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                onClick={() => navigate('/verifier-dashboard')}
                            >
                                <ArrowLeft className="h-4 w-4 mr-2" /> Back to Dashboard
                            </Button>
                            <div className="flex justify-between items-end mb-8">
                                <div>
                                    <h1 className="text-3xl font-bold text-gray-900">LOC Verification Queue</h1>
                                    <p className="mt-2 text-gray-500">Pending authenticity checks for issued letters of credit.</p>
                                </div>
                                <Button variant="secondary" onClick={() => loadData()} disabled={loading} size="sm">
                                    <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} /> Refresh
                                </Button>
                            </div>
                        </div>

                        <Card className="border-gray-200 shadow-md bg-white">
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Instrument Details</th>
                                            <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Value</th>
                                            <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-100">
                                        {locs.length > 0 ? (
                                            locs.map(loc => (
                                                <tr key={loc.locId} className="hover:bg-indigo-50/30 transition-colors">
                                                    <td className="px-6 py-5 whitespace-nowrap">
                                                        <div className="flex flex-col">
                                                            <span className="font-mono text-sm font-bold text-indigo-700">{loc.locId}</span>
                                                            <span className="text-xs text-gray-500 mt-1">Issuer: {loc.issuerBank}</span>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-5 whitespace-nowrap text-right">
                                                        <span className="text-sm font-bold text-gray-900 font-mono bg-gray-100 px-2 py-1 rounded">${loc.amount.toLocaleString()}</span>
                                                    </td>
                                                    <td className="px-6 py-5 whitespace-nowrap text-right">
                                                        <div className="flex justify-end gap-3">
                                                            <Button
                                                                onClick={() => window.location.href = `/loc/${loc.locId}`}
                                                                variant="ghost"
                                                                size="sm"
                                                                className="text-gray-600 hover:text-indigo-600"
                                                            >
                                                                <Eye className="h-4 w-4" />
                                                            </Button>
                                                            <Button
                                                                onClick={() => handleVerifyLOC(loc.locId)}
                                                                isLoading={actionLoading === loc.locId}
                                                                size="sm"
                                                                className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-sm"
                                                            >
                                                                Verify Authenticity
                                                            </Button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="3" className="px-6 py-20 text-center">
                                                    <div className="flex flex-col items-center justify-center text-gray-400">
                                                        <div className="h-12 w-12 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                                                            <CheckCircle className="h-6 w-6 text-gray-300" />
                                                        </div>
                                                        <p className="text-sm font-medium">All pending verifications completed</p>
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
