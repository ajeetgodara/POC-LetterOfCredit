import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, FileText, Send, Building2, Globe, DollarSign, FileCheck, Activity, Lock, History, Zap } from 'lucide-react';
import { Card, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { api } from '../services/api';

export function RequestLOCPage() {
    const user = JSON.parse(localStorage.getItem('user'));
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        sellerID: '',
        amount: '',
        currency: 'USD',
        issuerBank: user?.issuerBank || '',
        requiredDocs: 'Bill of Lading, Commercial Invoice',
    });

    if (!user || user.role !== 'Buyer') {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <div className="bg-red-100 p-3 rounded-full inline-flex mb-4">
                        <UserX className="h-6 w-6 text-red-600" />
                    </div>
                    <h2 className="text-xl font-bold text-gray-900">Access Denied</h2>
                    <p className="text-gray-500 mt-2">Only Authorized Buyers can initiate Letter of Credit requests.</p>
                    <Button className="mt-6" onClick={() => navigate('/dashboard')}>Return to Dashboard</Button>
                </div>
            </div>
        );
    }

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        try {
            const payload = {
                ...formData,
                buyerID: user.userID,
                amount: parseInt(formData.amount),
                requiredDocs: formData.requiredDocs.split(',').map(d => d.trim()),
            };

            const res = await api.post('/requestLOC', payload);
            const newLocID = res.data.requestID;

            const saved = JSON.parse(localStorage.getItem('savedLOCs') || '[]');
            if (!saved.includes(newLocID)) {
                saved.push(newLocID);
                localStorage.setItem('savedLOCs', JSON.stringify(saved));
            }

            navigate(`/loc/${newLocID}`);
        } catch (err) {
            console.error("Submission Error:", err);
            const msg = err.response?.data?.error || err.message || 'Request failed.';
            setError(msg);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="h-screen flex bg-gray-50/50 overflow-hidden">
            {/* Left Panel - Context & Guidance */}
            <div className="hidden lg:flex lg:w-1/3 relative bg-indigo-900 h-full ml-64 shadow-2xl overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-900 via-blue-900 to-indigo-800 opacity-95"></div>
                <div className="absolute inset-0 opacity-10" style={{
                    backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
                    backgroundSize: '32px 32px'
                }}></div>

                <div className="relative z-10 flex flex-col h-full p-12 text-white">
                    <div className="flex-1 flex flex-col justify-center">
                        <h1 className="text-3xl font-bold tracking-tight mb-4">New Trade Instrument</h1>
                        <p className="text-blue-100 text-sm leading-relaxed mb-8">
                            Initiate a secure Letter of Credit (LOC) to guarantee payment to your seller. This smart contract will hold funds in escrow until all document conditions are met.
                        </p>

                        <div className="space-y-6">
                            <div className="flex items-start">
                                <div className="p-2 bg-white/10 rounded-lg mr-4">
                                    <Building2 className="h-5 w-5 text-blue-300" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-white text-sm">Automated Routing</h3>
                                    <p className="text-blue-100 text-xs mt-1">Request is automatically routed to <span className="font-bold text-white">{user.issuerBank}</span> for capital verification.</p>
                                </div>
                            </div>
                            <div className="flex items-start">
                                <div className="p-2 bg-white/10 rounded-lg mr-4">
                                    <FileCheck className="h-5 w-5 text-blue-300" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-white text-sm">Smart Compliance</h3>
                                    <p className="text-blue-100 text-xs mt-1">Required documents are cryptographically verified before funds are released.</p>
                                </div>
                            </div>
                            <div className="flex items-start">
                                <div className="p-2 bg-white/10 rounded-lg mr-4">
                                    <Activity className="h-5 w-5 text-blue-300" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-white text-sm">Real-time Tracking</h3>
                                    <p className="text-blue-100 text-xs mt-1">Monitor shipment and payment status instantly on the blockchain.</p>
                                </div>
                            </div>
                            <div className="flex items-start">
                                <div className="p-2 bg-white/10 rounded-lg mr-4">
                                    <Lock className="h-5 w-5 text-blue-300" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-white text-sm">Bank-Grade Security</h3>
                                    <p className="text-blue-100 text-xs mt-1">End-to-end encryption ensures your trade secrets remain private.</p>
                                </div>
                            </div>
                            <div className="flex items-start">
                                <div className="p-2 bg-white/10 rounded-lg mr-4">
                                    <History className="h-5 w-5 text-blue-300" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-white text-sm">Immutable Audit Trail</h3>
                                    <p className="text-blue-100 text-xs mt-1">Every step is recorded on the ledger for complete transparency.</p>
                                </div>
                            </div>
                            <div className="flex items-start">
                                <div className="p-2 bg-white/10 rounded-lg mr-4">
                                    <Zap className="h-5 w-5 text-blue-300" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-white text-sm">Instant Settlement</h3>
                                    <p className="text-blue-100 text-xs mt-1">Smart contracts execute payments immediately upon verification.</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="text-xs text-blue-300 border-t border-white/10 pt-6">
                        TrustChain Automated Clearing Protocol • v1.5
                    </div>
                </div>
            </div>

            {/* Right Panel - Form */}
            <div className="flex-1 h-full overflow-y-auto scroll-smooth">
                <div className="flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-20 xl:px-24 min-h-full">
                    <div className="mx-auto w-full max-w-2xl">
                        <div className="mb-8">
                            <Button
                                className="mb-4 inline-flex items-center px-6 py-3 border border-transparent text-sm font-bold rounded-lg shadow-lg text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 shadow-indigo-200 transition-all transform hover:-translate-y-0.5"
                                onClick={() => navigate('/dashboard')}
                            >
                                <ArrowLeft className="h-4 w-4 mr-2" /> Back to Dashboard
                            </Button>
                            <h2 className="text-2xl font-bold text-gray-900">Request Letter of Credit</h2>
                        </div>

                        <Card className="border-none shadow-xl bg-white ring-1 ring-black/5 overflow-hidden">
                            <div className="h-2 bg-gradient-to-r from-indigo-500 to-blue-500"></div>
                            <CardContent className="p-8">
                                <form className="space-y-8" onSubmit={handleSubmit}>
                                    {/* Section 1: Counterparties */}
                                    <div>
                                        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4 flex items-center">
                                            <Globe className="h-4 w-4 mr-2" /> Counterparty Details
                                        </h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="relative group">
                                                <label className="block text-sm font-medium text-gray-700 mb-1 group-focus-within:text-indigo-600 transition-colors">Seller Identity</label>
                                                <div className="relative">
                                                    <input
                                                        type="text"
                                                        name="sellerID"
                                                        required
                                                        value={formData.sellerID}
                                                        onChange={handleChange}
                                                        className="block w-full pl-3 pr-3 py-3 border border-gray-300 rounded-lg leading-5 bg-gray-50 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white sm:text-sm transition-all duration-200"
                                                        placeholder="Enter Seller User ID"
                                                    />
                                                </div>
                                            </div>
                                            <div className="relative opacity-75">
                                                <label className="block text-sm font-medium text-gray-500 mb-1">Assigned Issuer</label>
                                                <input
                                                    type="text"
                                                    name="issuerBank"
                                                    readOnly
                                                    value={formData.issuerBank}
                                                    className="block w-full pl-3 pr-3 py-3 border border-gray-200 bg-gray-100/50 text-gray-600 font-medium rounded-lg sm:text-sm cursor-not-allowed"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="border-t border-gray-100"></div>

                                    {/* Section 2: Financials */}
                                    <div>
                                        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4 flex items-center">
                                            <DollarSign className="h-4 w-4 mr-2" /> Financial Terms
                                        </h3>
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                            <div className="md:col-span-1">
                                                <label className="block text-sm font-medium text-gray-700 mb-1">Currency</label>
                                                <select
                                                    name="currency"
                                                    value={formData.currency}
                                                    onChange={handleChange}
                                                    className="block w-full pl-3 pr-10 py-3 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm shadow-sm"
                                                >
                                                    <option value="USD">USD ($)</option>
                                                    <option value="EUR">EUR (€)</option>
                                                    <option value="GBP">GBP (£)</option>
                                                </select>
                                            </div>
                                            <div className="md:col-span-2">
                                                <label className="block text-sm font-medium text-gray-700 mb-1">Instrument Value</label>
                                                <div className="relative rounded-md shadow-sm">
                                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                        <span className="text-gray-500 sm:text-sm font-bold">$</span>
                                                    </div>
                                                    <input
                                                        type="number"
                                                        name="amount"
                                                        required
                                                        min="1"
                                                        value={formData.amount}
                                                        onChange={handleChange}
                                                        className="block w-full pl-7 pr-12 py-3 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm font-mono text-lg font-bold text-gray-900"
                                                        placeholder="0.00"
                                                    />
                                                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                                                        <span className="text-gray-400 sm:text-xs">USD</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="border-t border-gray-100"></div>

                                    {/* Section 3: Compliance */}
                                    <div>
                                        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4 flex items-center">
                                            <FileText className="h-4 w-4 mr-2" /> Contract Conditions
                                        </h3>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Required Documents</label>
                                            <div className="mt-1">
                                                <textarea
                                                    name="requiredDocs"
                                                    value={formData.requiredDocs}
                                                    onChange={handleChange}
                                                    rows={3}
                                                    className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-lg p-3 bg-gray-50 focus:bg-white transition-colors"
                                                    placeholder="e.g. Bill of Lading, Commercial Invoice, Packing List"
                                                />
                                            </div>
                                            <p className="mt-2 text-xs text-gray-500">Separate multiple documents with commas.</p>
                                        </div>
                                    </div>

                                    {error && (
                                        <div className="rounded-md bg-red-50 p-4 border border-red-100 animate-fade-in">
                                            <div className="flex">
                                                <div className="flex-shrink-0">
                                                    <svg className="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                                    </svg>
                                                </div>
                                                <div className="ml-3">
                                                    <h3 className="text-sm font-medium text-red-800">Submission Error</h3>
                                                    <div className="mt-2 text-sm text-red-700">
                                                        <p>{error}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    <div className="pt-4 flex items-center justify-between">
                                        <p className="text-xs text-gray-500 italic">
                                            By submitting, you agree to the smart contract terms.
                                        </p>
                                        <Button
                                            type="submit"
                                            isLoading={isLoading}
                                            className="inline-flex items-center px-6 py-3 border border-transparent text-sm font-bold rounded-lg shadow-lg text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 shadow-indigo-200 transition-all transform hover:-translate-y-0.5"
                                        >
                                            <Send className="h-4 w-4 mr-2" />
                                            Submit Request
                                        </Button>
                                    </div>
                                </form>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}
