import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { CheckCircle, RefreshCw, XCircle, AlertCircle, FileText, Landmark, Users, Info, DollarSign, Plus, ArrowLeft, ShieldCheck, FileCheck } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { api } from '../services/api';
import { useToast } from '../components/Toast';
import { useModal } from '../components/Modal';
import { canPerformLOCAction, getAvailableActions, canViewLOC } from '../utils/permissions';
import { getStatusDisplayName, getStatusColor } from '../utils/locStateMachine';
import { getNotifications, deleteNotification, updateNotification } from '../utils/notifications';

export function LOCDetailsPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const toast = useToast();
    const modal = useModal();
    const [loc, setLoc] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [actionLoading, setActionLoading] = useState(false);
    const [verifierBank, setVerifierBank] = useState('');
    const [rejectReason, setRejectReason] = useState('');
    const [notification, setNotification] = useState(null);
    const [account, setAccount] = useState(null);
    const [uploadedDocs, setUploadedDocs] = useState([]);
    const user = JSON.parse(localStorage.getItem('user'));

    useEffect(() => { loadLOC(); }, [id]);

    const loadLOC = async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await api.get(`/getLOC?locID=${id}`);
            const locData = res.data;

            // Check if user can view this LOC
            const viewPermission = canViewLOC(locData, user);
            if (!viewPermission.allowed) {
                setError(viewPermission.reason);
                setLoc(null);
            } else {
                setLoc(locData);

                // If buyer, load account and check for notifications
                if (user.role === 'Buyer' && user.userID === locData.buyerId) {
                    try {
                        const accountRes = await api.get(`/getBankAccount?userID=${user.userID}`);
                        setAccount(accountRes.data);

                        // Check for insufficient funds notification for this LOC
                        const notifications = getNotifications(user.userID);
                        const locNotification = notifications.find(
                            n => n.type === 'insufficient_funds' && n.locId === id && !n.read
                        );

                        if (locNotification) {
                            // Auto-remove if balance is now sufficient
                            const currentBalance = Number(accountRes.data.availableFunds);
                            const requiredAmount = Number(locData.amount);

                            console.log(`Checking balance: Current=${currentBalance}, Required=${requiredAmount}`);

                            if (currentBalance >= requiredAmount) {
                                console.log('Balance sufficient, removing notification');
                                deleteNotification(locNotification.id);
                                setNotification(null);
                            } else {
                                // Update notification with current values
                                const newDeficit = requiredAmount - currentBalance;

                                const updatedNotification = {
                                    ...locNotification,
                                    details: {
                                        ...locNotification.details,
                                        currentBalance: currentBalance,
                                        deficit: newDeficit
                                    }
                                };
                                updateNotification(updatedNotification);
                                setNotification(updatedNotification);
                            }
                        }
                    } catch (err) {
                        console.error('Failed to load account:', err);
                    }
                }
            }
        } catch (err) {
            setError(err.response?.data?.error || 'LOC not found');
        } finally {
            setLoading(false);
        }
    };

    const [insufficientFundsData, setInsufficientFundsData] = useState(null);

    const handleAction = async (action, endpoint, payload = {}) => {
        // Check permission before confirming
        const permission = canPerformLOCAction(loc, user, action);
        if (!permission.allowed) {
            toast.warning(`Action not allowed: ${permission.reason}`);
            return;
        }

        let title = 'Confirm Blockchain Transaction';
        let message = `Action: ${action}\nNext Status: ${permission.nextStatus}\n\nContinue with this blockchain transaction?`;

        // specialized confirmations
        if (action === 'issueLOC' && payload.verifierBank) {
            title = 'Confirm LC Issuance & Verifier Assignment';
            message = `You are about to officially ISSUE this Letter of Credit and assign Verifier duties to bank: "${payload.verifierBank}".\n\nThis action will:\n1. Lock the required capital in Escrow.\n2. Create an immutable record on the Ledger.\n3. Grant the Verifier Bank authority to inspect documents.\n\nAre you sure you want to proceed?`;
        } else if (action === 'verifyLOC') {
            title = 'Verify Instrument Authenticity';
            message = <div className="flex flex-col gap-4">
                <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-100 flex items-start gap-3">
                    <ShieldCheck className="h-6 w-6 text-indigo-600 flex-shrink-0 mt-0.5" />
                    <div>
                        <p className="text-sm font-bold text-indigo-900">Authenticate LOC #{id}</p>
                        <p className="text-xs text-indigo-700 mt-1">
                            You are certifying that this issuance is valid and matches the registered trade terms.
                        </p>
                    </div>
                </div>
                <p className="text-sm text-gray-500">
                    This validation is permanent and will authorize the beneficiary to proceed with shipment and document submission.
                </p>
            </div>;
        } else if (action === 'precheckDocuments') {
            title = 'Approve Document Compliance';
            message = <div className="flex flex-col gap-4">
                <div className="bg-purple-50 p-4 rounded-lg border border-purple-100 flex items-start gap-3">
                    <FileCheck className="h-6 w-6 text-purple-600 flex-shrink-0 mt-0.5" />
                    <div>
                        <p className="text-sm font-bold text-purple-900">Pre-check LOC #{id}</p>
                        <p className="text-xs text-purple-700 mt-1">
                            You are confirming that the submitted documents meet visual compliance standards.
                        </p>
                    </div>
                </div>
                <p className="text-sm text-gray-500">
                    This approval will forward the documents to the Issuer Bank for final settlement reviews.
                </p>
            </div>;
        }

        const confirmed = await modal.confirm(title, message);
        if (!confirmed) {
            return;
        }

        setActionLoading(true);
        try {
            const res = await api.post(endpoint, { callerID: user.userID, locID: id, ...payload });

            // If action was IssueLOC, the ID changes from REQ-... to LOC-...
            // We must redirect to the new ID.
            if (action === 'issueLOC' && res.data.officialLOCID) {
                toast.success('LOC Issued Successfully! Redirecting to new record...');
                navigate(`/loc/${res.data.officialLOCID}`);
                return;
            }

            // Specialized Success Messages
            if (action === 'verifyLOC') {
                await modal.confirm('✓ Verification Complete', 'The instrument has been authenticated and is now ready for beneficiary acceptance.');
            } else if (action === 'precheckDocuments') {
                await modal.confirm('✓ Documents Approved', 'The shipment documents have been validated and forwarded to the Issuing Bank for final review.');
            } else {
                toast.success(`Action completed successfully!\nNew status: ${permission.nextStatus}`);
            }

            await loadLOC();
        } catch (err) {
            const errorData = err.response?.data;

            // Check for Insufficient Funds Structure
            if (errorData?.error === 'Insufficient Funds' && errorData?.details) {
                setInsufficientFundsData(errorData.details);
            } else {
                // Formatting helper for generic errors
                const errorMsg = errorData?.error || err.message;
                toast.error(`Action failed: ${errorMsg}`);
            }
        } finally {
            setActionLoading(false);
        }
    };

    const handleNotifyBuyer = async () => {
        if (!insufficientFundsData) return;

        try {
            await api.post('/notifyBuyer', {
                buyerID: insufficientFundsData.buyerId,
                type: 'insufficient_funds',
                message: `Insufficient funds for LOC ${id}`,
                details: {
                    locId: id,
                    locAmount: insufficientFundsData.required,
                    currentBalance: insufficientFundsData.available,
                    deficit: insufficientFundsData.deficit
                }
            });
            toast.success('Notification sent to Buyer.');
            setInsufficientFundsData(null); // Close modal
        } catch (err) {
            toast.error('Failed to notify buyer');
        }
    };


    const handleAddFunds = async () => {
        const amount = await modal.prompt('Add Funds', 'Enter amount to add to your account ($):');
        if (amount && !isNaN(amount)) {
            try {
                await api.post('/requestAddFunds', { buyerID: user.userID, amount: parseFloat(amount) });
                toast.success('Fund request sent to bank for approval.');
                await loadLOC();
            } catch (err) {
                toast.error(err.response?.data?.error || err.message);
            }
        }
    };

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // 1. Prefix Validation
        const isValid = loc.requiredDocs.some(req => file.name.startsWith(req));
        if (!isValid) {
            toast.error(`File name must start with: ${loc.requiredDocs.join(', ')}`);
            e.target.value = ''; // Reset input
            return;
        }

        // 2. Upload
        const formData = new FormData();
        formData.append('file', file);

        setActionLoading(true);
        try {
            const res = await api.post('/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            const uploadedName = res.data.filename;
            setUploadedDocs(prev => [...prev, uploadedName]);
            toast.success(`Uploaded: ${uploadedName}`);
        } catch (err) {
            console.error(err);
            toast.error('Upload failed');
        } finally {
            setActionLoading(false);
            e.target.value = '';
        }
    };
    const StatusTimeline = ({ status }) => {
        const steps = [
            'Requested', 'Issued', 'Verified', 'Accepted', 'DocumentsSubmitted',
            'Docs_Prechecked', 'Docs_Verified', 'Paid', 'Completed'
        ];
        const isRejected = status === 'Docs_Rejected';
        const currentIndex = steps.indexOf(status);

        return (
            <div className="flex items-center justify-between mb-8 overflow-x-auto pb-6 border-b">
                {steps.map((step, idx) => {
                    let state = idx < currentIndex ? 'completed' : (idx === currentIndex ? 'current' : 'pending');
                    if (isRejected && step === 'DocumentsSubmitted') state = 'rejected';

                    return (
                        <div key={step} className="flex flex-col items-center min-w-[120px] px-2 relative">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 mb-2 z-10
                              ${state === 'completed' ? 'bg-green-100 border-green-500 text-green-600' :
                                    state === 'rejected' ? 'bg-red-100 border-red-500 text-red-600 scale-110' :
                                        state === 'current' ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg' :
                                            'bg-gray-50 border-gray-200 text-gray-300'}`}>
                                {state === 'completed' ? <CheckCircle className="w-4 h-4" /> :
                                    state === 'rejected' ? <AlertCircle className="w-5 h-5" /> :
                                        <span className="text-[10px] font-bold">{idx + 1}</span>}
                            </div>
                            <span className={`text-[10px] font-black uppercase tracking-tighter text-center leading-tight 
                                ${state === 'current' ? 'text-indigo-600' :
                                    state === 'rejected' ? 'text-red-600' : 'text-gray-400'}`}>
                                {step.replace('_', ' ')}
                            </span>
                        </div>
                    );
                })}
            </div>
        );
    };

    if (!user) {
        return <div className="p-10 text-center text-red-600">Please log in to view this page.</div>;
    }

    if (loading) {
        return <div className="p-10 text-center">Loading LOC details...</div>;
    }

    if (error || !loc) {
        return (
            <div className="p-10 text-center">
                <XCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                <p className="text-red-600 font-bold">{error || 'LOC not found'}</p>
                <button onClick={() => navigate('/dashboard')} className="mt-4 text-indigo-600 hover:underline">
                    Return to Dashboard
                </button>
            </div>
        );
    }

    // Filter out 'issueLOC' because it is handled by a custom UI section (Section 2)
    const availableActions = getAvailableActions(loc, user).filter(a => a.action !== 'issueLOC');

    return (
        <div className="space-y-6 max-w-6xl mx-auto py-8">

            {/* Insufficient Funds Error Modal */}
            <Modal
                isOpen={!!insufficientFundsData}
                onClose={() => setInsufficientFundsData(null)}
                title="Transaction Failed: Insufficient Funds"
            >
                <div className="space-y-4">
                    <div className="bg-red-50 p-4 rounded-lg border border-red-100 flex gap-4">
                        <AlertCircle className="h-6 w-6 text-red-600 flex-shrink-0" />
                        <div>
                            <p className="text-red-900 font-bold text-sm">Escrow Allocation Failed</p>
                            <p className="text-red-700 text-xs mt-1">The buyer's account does not have enough liquidity to secure this Letter of Credit.</p>
                        </div>
                    </div>

                    {insufficientFundsData && (
                        <div className="grid grid-cols-3 gap-4 text-center">
                            <div className="bg-slate-50 p-3 rounded border">
                                <p className="text-[10px] uppercase font-bold text-slate-500">Required</p>
                                <p className="text-lg font-black text-slate-900">${insufficientFundsData.required.toLocaleString()}</p>
                            </div>
                            <div className="bg-slate-50 p-3 rounded border">
                                <p className="text-[10px] uppercase font-bold text-slate-500">Available</p>
                                <p className="text-lg font-black text-slate-900">${insufficientFundsData.available.toLocaleString()}</p>
                            </div>
                            <div className="bg-red-50 p-3 rounded border border-red-200">
                                <p className="text-[10px] uppercase font-bold text-red-500">Deficit</p>
                                <p className="text-lg font-black text-red-600">-${insufficientFundsData.deficit.toLocaleString()}</p>
                            </div>
                        </div>
                    )}

                    <div className="flex justify-end gap-3 pt-4 border-t">
                        <Button variant="secondary" onClick={() => setInsufficientFundsData(null)}>
                            Dismiss
                        </Button>
                        <Button
                            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold"
                            onClick={handleNotifyBuyer}
                        >
                            Notify Buyer & Request Funds
                        </Button>
                    </div>
                </div>
            </Modal>

            <div className="mb-6">
                <Button
                    className="inline-flex items-center px-6 py-3 border border-transparent text-sm font-bold rounded-lg shadow-lg text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 shadow-indigo-200 transition-all transform hover:-translate-y-0.5"
                    onClick={() => navigate('/dashboard')}
                >
                    <ArrowLeft className="h-4 w-4 mr-2" /> Back to Dashboard
                </Button>
            </div>

            <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <div className="bg-indigo-100 p-2 rounded-lg"><CheckCircle className="text-indigo-600 h-6 w-6" /></div>
                    <h1 className="text-2xl font-black text-gray-900 tracking-tight uppercase">LC Record: <span className="text-indigo-600">{loc.locId}</span></h1>
                </div>
                <button
                    onClick={loadLOC}
                    disabled={loading}
                    className="inline-flex items-center px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
                >
                    <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} /> Sync Ledger
                </button>
            </div>


            {/* Insufficient Funds Notification */}
            {notification && (
                <Card className="border-orange-200 bg-gradient-to-r from-orange-50 to-red-50 mb-6 shadow-lg">
                    <CardContent className="py-4">
                        <div className="flex items-start gap-4">
                            <AlertCircle className="w-6 h-6 text-orange-600 flex-shrink-0 mt-1" />
                            <div className="flex-1">
                                <h3 className="text-sm font-bold text-orange-900 mb-2">
                                    ⚠️ Insufficient Funds - Action Required
                                </h3>
                                <p className="text-sm text-orange-800 mb-3">
                                    Your issuer bank cannot process this LOC due to insufficient funds in your account.
                                </p>
                                <div className="bg-white/60 rounded p-3 text-xs space-y-1 mb-4">
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">LOC Amount:</span>
                                        <span className="font-bold text-gray-900">${notification.details.locAmount.toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Your Balance:</span>
                                        <span className="font-bold text-gray-900">${notification.details.currentBalance.toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between border-t pt-1 mt-1">
                                        <span className="text-red-600 font-semibold">Deficit:</span>
                                        <span className="font-bold text-red-600">${notification.details.deficit.toLocaleString()}</span>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={handleAddFunds}
                                        className="inline-flex items-center gap-2 px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white text-sm font-bold rounded-lg shadow-md transition-colors"
                                    >
                                        <DollarSign className="w-4 h-4" />
                                        Add Funds Now
                                    </button>
                                    <button
                                        onClick={() => {
                                            deleteNotification(notification.id);
                                            setNotification(null);
                                        }}
                                        className="px-4 py-2 bg-white hover:bg-gray-50 text-gray-700 text-sm font-medium rounded-lg border border-gray-300 transition-colors"
                                    >
                                        Dismiss
                                    </button>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}
            <StatusTimeline status={loc.status} />

            {loc.rejectReason && (
                <Card className="border-red-200 bg-red-50 mb-6">
                    <CardContent className="py-4 flex items-center gap-4 text-red-800">
                        <XCircle className="h-6 w-6 flex-shrink-0" />
                        <div>
                            <p className="font-bold text-sm">Action Required: Document Rejection</p>
                            <p className="text-xs mt-1">{loc.rejectReason}</p>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* SECTION 1: VIEW LOC DETAILS */}
            <Card className="border-2 border-indigo-100 shadow-xl">
                <CardHeader className="bg-gradient-to-r from-indigo-50 to-white border-b py-4">
                    <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center text-indigo-900">
                        <FileText className="h-5 w-5 mr-3 text-indigo-600" />
                        <span>LOC Details & Information</span>
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="md:col-span-2 space-y-6">
                            <div className="grid grid-cols-2 gap-6">
                                <div>
                                    <p className="text-[10px] uppercase text-gray-400 font-bold mb-1">Financial Value</p>
                                    <p className="text-3xl font-black text-gray-900">${loc.amount.toLocaleString()} {loc.currency}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] uppercase text-gray-400 font-bold mb-1">Current Status</p>
                                    <p className="text-xl font-black text-indigo-600 uppercase italic tracking-tighter">{getStatusDisplayName(loc.status)}</p>
                                </div>
                            </div>
                            <div className="border-t pt-4">
                                <p className="text-[10px] uppercase text-gray-400 font-bold mb-2">Required Documentation</p>
                                <div className="flex flex-wrap gap-2">
                                    {loc.requiredDocs.map(d => (
                                        <span key={d} className="bg-white border text-[10px] font-bold px-3 py-1 rounded shadow-sm">{d}</span>
                                    ))}
                                </div>
                            </div>
                            {loc.documents && loc.documents.length > 0 && (
                                <div className="border-t pt-4">
                                    <p className="text-[10px] uppercase text-gray-400 font-bold mb-2">Submitted Documents</p>
                                    <div className="flex flex-wrap gap-2">
                                        {loc.documents.map(d => (
                                            <span key={d} className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold px-3 py-1 rounded shadow-sm">{d}</span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="border-l pl-6">
                            <p className="text-[10px] uppercase text-gray-400 font-bold mb-4">Stakeholder Registry</p>
                            <div className="space-y-4">
                                <div><p className="text-[9px] uppercase font-bold text-gray-400">Buyer</p><p className="text-sm font-black">{loc.buyerId}</p></div>
                                <div><p className="text-[9px] uppercase font-bold text-gray-400">Seller</p><p className="text-sm font-black">{loc.sellerId}</p></div>
                                <div><p className="text-[9px] uppercase font-bold text-gray-400">Issuing Bank</p><p className="text-sm font-black">{loc.issuerBank}</p></div>
                                <div><p className="text-[9px] uppercase font-bold text-gray-400">Advising Bank</p><p className="text-sm font-black">{loc.verifierBank || 'Awaiting Assignment'}</p></div>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* SECTION 2: ISSUE LOC & ASSIGN VERIFIER BANK (Issuer Bank Only) */}
            {user.role === 'IssuerBank' && loc.status === 'Requested' && loc.issuerBank === user.userID && (
                <Card className="border-2 border-emerald-100 shadow-xl ring-4 ring-emerald-50/50">
                    <CardHeader className="bg-gradient-to-r from-emerald-50 to-white border-b py-4">
                        <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center text-emerald-900">
                            <Landmark className="h-5 w-5 mr-3 text-emerald-600" />
                            <span>Issue LOC & Assign Verifier Bank</span>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-6">
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">Verifier Bank ID</label>
                                <input
                                    type="text"
                                    value={verifierBank}
                                    onChange={(e) => setVerifierBank(e.target.value)}
                                    placeholder="e.g. verifier1, V1"
                                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 font-mono text-sm"
                                />
                                <p className="mt-2 text-xs text-gray-500 italic">Enter the ID of the advising bank that will verify this LOC's authenticity.</p>
                            </div>
                            <div className="flex justify-end pt-2">
                                <button
                                    onClick={() => {
                                        if (verifierBank.trim()) {
                                            handleAction('issueLOC', '/issueLOC', { verifierBank: verifierBank.trim() });
                                        } else {
                                            toast.warning('Please enter a Verifier Bank ID');
                                        }
                                    }}
                                    disabled={actionLoading}
                                    className="inline-flex items-center justify-center bg-emerald-600 hover:bg-emerald-700 text-white font-black px-8 py-3 text-sm shadow-lg rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <CheckCircle className="h-4 w-4 mr-2" />
                                    {actionLoading ? 'PROCESSING...' : 'AUTHENTICATE & ISSUE LOC'}
                                </button>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* SECTION 3: AVAILABLE ACTIONS */}
            {availableActions.length > 0 && (
                <Card className="border-2 border-purple-100 shadow-xl">
                    <CardHeader className="bg-gradient-to-r from-purple-50 to-white border-b py-4">
                        <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center text-purple-900">
                            <Users className="h-5 w-5 mr-3 text-purple-600" />
                            <span>Authorized Operations Console</span>
                            <span className="ml-auto bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-[10px] font-bold">
                                {availableActions.length} Action{availableActions.length !== 1 ? 's' : ''} Available
                            </span>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-6">
                        <div className="space-y-4">
                            {availableActions.map(({ action, description, requiresField }) => (
                                <div key={action} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border">
                                    <div className="flex-1">
                                        <p className="font-bold text-sm text-gray-900">{description}</p>
                                        <p className="text-xs text-gray-500 mt-1">Action: {action}</p>
                                    </div>
                                    {action === 'submitDocuments' ? (
                                        <div className="w-full pl-4">
                                            <div className="mb-4">
                                                <p className="text-xs font-bold text-gray-500 mb-2 uppercase">Required: {loc.requiredDocs.join(', ')}</p>
                                                <div className="flex gap-2 mb-2">
                                                    <input
                                                        type="file"
                                                        onChange={handleFileUpload}
                                                        className="block w-full text-sm text-gray-500
                                                          file:mr-4 file:py-2 file:px-4
                                                          file:rounded-full file:border-0
                                                          file:text-sm file:font-semibold
                                                          file:bg-indigo-50 file:text-indigo-700
                                                          hover:file:bg-indigo-100"
                                                    />
                                                </div>
                                                {uploadedDocs.length > 0 && (
                                                    <div className="flex flex-wrap gap-2 mb-4">
                                                        {uploadedDocs.map((doc, idx) => (
                                                            <span key={idx} className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs px-2 py-1 rounded flex items-center gap-1">
                                                                {doc}
                                                                <button onClick={() => setUploadedDocs(uploadedDocs.filter((_, i) => i !== idx))}>
                                                                    <XCircle className="w-3 h-3 hover:text-red-500" />
                                                                </button>
                                                            </span>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                            <button
                                                onClick={() => {
                                                    if (uploadedDocs.length > 0) {
                                                        handleAction(action, `/${action}`, { documents: uploadedDocs });
                                                        setUploadedDocs([]);
                                                    } else {
                                                        toast.warning('Please add at least one document');
                                                    }
                                                }}
                                                disabled={actionLoading || uploadedDocs.length === 0}
                                                className="w-full px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded text-sm shadow-md disabled:opacity-50 transition-colors"
                                            >
                                                {actionLoading ? 'UPLOADING...' : `SUBMIT ${uploadedDocs.length} DOCUMENTS`}
                                            </button>
                                        </div>
                                    ) : action === 'rejectDocuments' ? (
                                        <div className="flex items-center gap-2">
                                            <input
                                                type="text"
                                                placeholder="Rejection reason..."
                                                value={rejectReason}
                                                onChange={(e) => setRejectReason(e.target.value)}
                                                className="px-3 py-2 border rounded text-sm w-64"
                                            />
                                            <button
                                                onClick={() => {
                                                    if (rejectReason.trim()) {
                                                        handleAction(action, `/${action}`, { reason: rejectReason.trim() });
                                                        setRejectReason('');
                                                    } else {
                                                        toast.warning('Please enter a rejection reason');
                                                    }
                                                }}
                                                disabled={actionLoading}
                                                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded text-sm disabled:opacity-50"
                                            >
                                                REJECT
                                            </button>
                                        </div>
                                    ) : (
                                        <button
                                            onClick={() => {
                                                // Generic action handler
                                                handleAction(action, `/${action}`, {});
                                            }}
                                            disabled={actionLoading}
                                            className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded text-sm shadow-md disabled:opacity-50 transition-colors"
                                        >
                                            {actionLoading ? 'PROCESSING...' : description.toUpperCase()}
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* NO ACTIONS AVAILABLE MESSAGE */}
            {availableActions.length === 0 && loc.status !== 'Completed' && (
                <Card className="border-gray-200">
                    <CardContent className="py-8 text-center">
                        <Info className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-500 font-bold">No actions available at this time</p>
                        <p className="text-xs text-gray-400 mt-2">Waiting for other participants to complete their actions</p>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
