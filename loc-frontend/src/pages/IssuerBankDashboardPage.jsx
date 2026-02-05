import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { api } from '../services/api';
import { useToast } from '../components/Toast';
import { Wallet, FileText, CheckCircle, RefreshCw, Search, ArrowRight, DollarSign, Activity, Landmark, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function IssuerBankDashboardPage() {
    const user = JSON.parse(localStorage.getItem('user'));
    const navigate = useNavigate();
    const [fundRequests, setFundRequests] = useState([]);
    const [locs, setLocs] = useState([]);
    const [loading, setLoading] = useState(true);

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
            console.log('🏦 IssuerBank Dashboard - Loading data for user:', user.userID);

            const [fundsRes, locsRes] = await Promise.all([
                api.get('/getAllFundRequests'),
                api.get(`/getLOCsByUser?userID=${user.userID}&role=IssuerBank`)
            ]);

            // Ensure data is an array
            const allFundRequests = Array.isArray(fundsRes.data) ? fundsRes.data : [];
            const allLOCs = Array.isArray(locsRes.data) ? locsRes.data : [];

            // Filter fund requests for this bank
            const myRequests = allFundRequests.filter(req => req.issuerBank === user.userID);

            setFundRequests(myRequests);
            setLocs(allLOCs);
        } catch (err) {
            console.error('❌ Failed to load data:', err);
        } finally {
            if (!background) setLoading(false);
        }
    };

    const getStatusColor = (status) => {
        const colors = {
            'Pending': 'bg-amber-100 text-amber-800 border-amber-200',
            'Approved': 'bg-emerald-100 text-emerald-800 border-emerald-200',
            'Requested': 'bg-blue-100 text-blue-800 border-blue-200',
            'Issued': 'bg-indigo-100 text-indigo-800 border-indigo-200',
            'Docs_Prechecked': 'bg-purple-100 text-purple-800 border-purple-200',
            'Docs_Verified': 'bg-teal-100 text-teal-800 border-teal-200',
            'Paid': 'bg-green-100 text-green-800 border-green-200',
            'Docs_Rejected': 'bg-red-100 text-red-800 border-red-200',
            'Completed': 'bg-slate-100 text-slate-800 border-slate-200'
        };
        return colors[status] || 'bg-gray-100 text-gray-800 border-gray-200';
    };

    const pendingFunds = fundRequests.filter(r => r.status === 'Pending');
    const requestedLOCs = locs.filter(l => l.status === 'Requested');
    const precheckedDocs = locs.filter(l => l.status === 'Docs_Prechecked');
    const verifiedDocs = locs.filter(l => l.status === 'Docs_Verified');

    if (loading) return <div className="flex h-screen items-center justify-center"><RefreshCw className="h-8 w-8 animate-spin text-indigo-600" /></div>;

    return (
        <div className="min-h-screen bg-gray-50/50 pb-24">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">

                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-12">
                    <div>
                        <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight flex items-center gap-3">
                            <Landmark className="h-10 w-10 text-indigo-600" />
                            Issuer Portal
                        </h1>
                        <p className="mt-2 text-base text-gray-500 font-medium max-w-2xl">Manage capital requests, issue LOCs, and oversee settlements with precision.</p>
                    </div>
                    <div className="mt-6 md:mt-0 flex items-center gap-4">
                        <span className="hidden md:inline-flex items-center px-4 py-1.5 rounded-full text-sm font-medium bg-white text-gray-700 shadow-sm border border-gray-200">
                            <ShieldCheck className="h-4 w-4 mr-2 text-indigo-500" /> Verified Institution
                        </span>
                        <Button variant="secondary" onClick={() => loadData()} disabled={loading} className="bg-white hover:bg-gray-50 text-gray-700 shadow-sm border border-gray-200 h-11 px-6">
                            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} /> Sync Ledger
                        </Button>
                    </div>
                </div>

                {/* Dashboard Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16 animate-fade-in">
                    {/* Stat Card 1: Fund Requests */}
                    <Card
                        onClick={() => navigate('/issuer-dashboard/funds')}
                        className="cursor-pointer border-none shadow-xl bg-white relative overflow-hidden group hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1"
                    >
                        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-bl-full -mr-6 -mt-6 transition-transform group-hover:scale-110"></div>
                        <CardContent className="pt-8 pb-8 px-6 relative z-10">
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Fund Requests</p>
                                    <h3 className="text-4xl font-black text-gray-900 mt-3">{pendingFunds.length}</h3>
                                </div>
                                <div className="p-3 bg-indigo-100 rounded-xl shadow-sm">
                                    <Wallet className="h-6 w-6 text-indigo-600" />
                                </div>
                            </div>
                            <div className="mt-6 flex items-center">
                                <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full flex items-center border border-emerald-100">
                                    <Activity className="h-3 w-3 mr-1.5" /> Action Required
                                </span>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Stat Card 2: LOC Approvals */}
                    <Card
                        onClick={() => navigate('/issuer-dashboard/issuance')}
                        className="cursor-pointer border-none shadow-xl bg-white relative overflow-hidden group hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1"
                    >
                        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 rounded-bl-full -mr-6 -mt-6 transition-transform group-hover:scale-110"></div>
                        <CardContent className="pt-8 pb-8 px-6 relative z-10">
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">LOC Approvals</p>
                                    <h3 className="text-4xl font-black text-gray-900 mt-3">{requestedLOCs.length}</h3>
                                </div>
                                <div className="p-3 bg-emerald-100 rounded-xl shadow-sm">
                                    <FileText className="h-6 w-6 text-emerald-600" />
                                </div>
                            </div>
                            <div className="mt-6 flex items-center">
                                <span className="text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full flex items-center border border-blue-100">
                                    <Activity className="h-3 w-3 mr-1.5" /> Pending Issues
                                </span>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Stat Card 3: Docs Review */}
                    <Card
                        onClick={() => navigate('/issuer-dashboard/verification')}
                        className="cursor-pointer border-none shadow-xl bg-white relative overflow-hidden group hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1"
                    >
                        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-50 rounded-bl-full -mr-6 -mt-6 transition-transform group-hover:scale-110"></div>
                        <CardContent className="pt-8 pb-8 px-6 relative z-10">
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Docs Review</p>
                                    <h3 className="text-4xl font-black text-gray-900 mt-3">{precheckedDocs.length}</h3>
                                </div>
                                <div className="p-3 bg-amber-100 rounded-xl shadow-sm">
                                    <CheckCircle className="h-6 w-6 text-amber-600" />
                                </div>
                            </div>
                            <div className="mt-6 flex items-center">
                                <span className="text-xs font-bold text-amber-600 bg-amber-50 px-3 py-1 rounded-full flex items-center border border-amber-100">
                                    <Activity className="h-3 w-3 mr-1.5" /> Verification Queue
                                </span>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Stat Card 4: Pending Settlements */}
                    <Card
                        onClick={() => navigate('/issuer-dashboard/settlements')}
                        className="cursor-pointer border-none shadow-xl bg-white relative overflow-hidden group hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1"
                    >
                        <div className="absolute top-0 right-0 w-32 h-32 bg-purple-50 rounded-bl-full -mr-6 -mt-6 transition-transform group-hover:scale-110"></div>
                        <CardContent className="pt-8 pb-8 px-6 relative z-10">
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Pending Settlements</p>
                                    <h3 className="text-4xl font-black text-gray-900 mt-3">{verifiedDocs.length}</h3>
                                </div>
                                <div className="p-3 bg-purple-100 rounded-xl shadow-sm">
                                    <DollarSign className="h-6 w-6 text-purple-600" />
                                </div>
                            </div>
                            <div className="mt-6 flex items-center">
                                <span className="text-xs font-bold text-purple-600 bg-purple-50 px-3 py-1 rounded-full flex items-center border border-purple-100">
                                    <Activity className="h-3 w-3 mr-1.5" /> Awaiting Transfer
                                </span>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Only Showing All LOC Registry */}
                <div className="space-y-6">
                    <div className="flex items-center justify-between px-1">
                        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-3">
                            <span className="p-2 bg-gray-100 rounded-lg text-gray-600"><Search className="h-5 w-5" /></span>
                            All LOC Registry
                        </h2>
                    </div>
                    <Card className="border-gray-200 shadow-lg overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50/80">
                                    <tr>
                                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">LOC ID</th>
                                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Parties Involved</th>
                                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Amount</th>
                                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Current Status</th>
                                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Last Update</th>
                                        <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-100">
                                    {locs.map(loc => (
                                        <tr key={loc.locId} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="font-mono text-sm font-semibold text-indigo-600 bg-indigo-50 px-2 py-1 rounded">{loc.locId}</span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex flex-col">
                                                    <span className="text-xs font-medium text-gray-900 flex items-center"><span className="text-gray-400 w-12 mr-1">Buyer:</span> {loc.buyerId}</span>
                                                    <span className="text-xs text-gray-600 flex items-center mt-1"><span className="text-gray-400 w-12 mr-1">Seller:</span> {loc.sellerId}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="text-sm font-bold text-gray-900 font-mono">${loc.amount.toLocaleString()}</span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(loc.status)} shadow-sm`}>
                                                    {loc.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-xs text-gray-500 font-medium">
                                                {new Date(loc.updatedAt || loc.createdAt).toLocaleDateString()}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 font-medium"
                                                    onClick={() => navigate(`/loc/${loc.locId}`)}
                                                >
                                                    Details <ArrowRight className="h-3 w-3 ml-1" />
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
}
