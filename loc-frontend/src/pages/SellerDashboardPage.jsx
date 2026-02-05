import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FileText, Package, CheckCircle, XCircle, AlertTriangle, RefreshCw } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { api } from '../services/api';
import { getStatusDisplayName, getStatusColor } from '../utils/locStateMachine';
import { getAvailableActions } from '../utils/permissions';

export function SellerDashboardPage() {
    const [user, setUser] = useState(null);
    const [locs, setLocs] = useState([]);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (!storedUser) {
            navigate('/login');
            return;
        }
        const u = JSON.parse(storedUser);
        if (u.role !== 'Seller') {
            navigate('/dashboard');
            return;
        }
        setUser(u);
        loadData(u);

        // Real-time polling
        const intervalId = setInterval(() => loadData(u, true), 5000);
        return () => clearInterval(intervalId);
    }, [navigate]);

    const loadData = async (u, background = false) => {
        if (!background) setLoading(true);
        try {
            const res = await api.get(`/getLOCsByUser?userID=${u.userID}&role=Seller`);
            const loadedLocs = Array.isArray(res.data) ? res.data : [];
            setLocs(loadedLocs);
        } catch (err) {
            console.error("Data load failed", err);
            if (!background) setLocs([]);
        } finally {
            if (!background) setLoading(false);
        }
    };

    if (!user) return null;

    // Categorize LOCs
    const actionRequired = locs.filter(loc => {
        const actions = getAvailableActions(loc, user);
        return actions.length > 0;
    });

    const awaitingOthers = locs.filter(loc => {
        const actions = getAvailableActions(loc, user);
        return actions.length === 0 && loc.status !== 'Completed' && loc.status !== 'Paid';
    });

    const completed = locs.filter(loc => loc.status === 'Completed' || loc.status === 'Paid');
    const rejected = locs.filter(loc => loc.status === 'Docs_Rejected');

    const totalRevenue = completed.reduce((sum, loc) => sum + loc.amount, 0);

    const StatusBadge = ({ status }) => {
        const color = getStatusColor(status);
        const colorClasses = {
            yellow: 'bg-yellow-100 text-yellow-800 border-yellow-200',
            blue: 'bg-blue-100 text-blue-800 border-blue-200',
            purple: 'bg-purple-100 text-purple-800 border-purple-200',
            indigo: 'bg-indigo-600 text-white font-bold',
            orange: 'bg-orange-100 text-orange-800 border-orange-200',
            sky: 'bg-sky-500 text-white font-bold',
            emerald: 'bg-emerald-100 text-emerald-800 border-emerald-200 font-black',
            green: 'bg-green-600 text-white font-black',
            slate: 'bg-slate-900 text-white font-black tracking-widest',
            red: 'bg-red-600 text-white font-black ring-2 ring-red-200',
            gray: 'bg-gray-100 text-gray-800'
        };

        return (
            <span className={`px-2.5 py-1 text-[9px] font-black rounded-sm uppercase tracking-tighter border shadow-sm ${colorClasses[color] || colorClasses.gray}`}>
                {getStatusDisplayName(status)}
            </span>
        );
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-black text-gray-900 tracking-tight uppercase">Seller Dashboard</h1>
                    <p className="text-xs text-gray-500 font-bold">Identity: {user.name} | Role: <span className="text-emerald-600 uppercase">{user.role}</span></p>
                </div>
                <div className="mt-4 sm:mt-0 flex space-x-2">
                    <button
                        onClick={() => loadData(user)}
                        disabled={loading}
                        className="inline-flex items-center px-3 py-1.5 text-sm bg-white text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
                    >
                        <RefreshCw className={`h-3 w-3 mr-2 ${loading ? 'animate-spin' : ''}`} /> Sync Ledger
                    </button>
                </div>
            </div>

            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card className="bg-gradient-to-br from-emerald-600 to-emerald-700 text-white border-none shadow-xl">
                    <CardContent className="pt-6 pb-6">
                        <p className="text-emerald-100 text-[9px] font-black uppercase tracking-widest">Action Required</p>
                        <h3 className="text-4xl font-black mt-1">{actionRequired.length}</h3>
                        <div className="mt-4 flex items-center gap-2">
                            <span className="text-[9px] font-bold bg-white/10 px-2 py-0.5 rounded uppercase">Needs Your Attention</span>
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-amber-500 to-amber-600 text-white border-none shadow-xl">
                    <CardContent className="pt-6 pb-6">
                        <p className="text-amber-100 text-[9px] font-black uppercase tracking-widest">Awaiting Others</p>
                        <h3 className="text-4xl font-black mt-1">{awaitingOthers.length}</h3>
                        <div className="mt-4 flex items-center gap-2">
                            <span className="text-[9px] font-bold bg-white/10 px-2 py-0.5 rounded uppercase">In Progress</span>
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-red-600 to-red-700 text-white border-none shadow-xl">
                    <CardContent className="pt-6 pb-6">
                        <p className="text-red-100 text-[9px] font-black uppercase tracking-widest">Docs Rejected</p>
                        <h3 className="text-4xl font-black mt-1">{rejected.length}</h3>
                        <div className="mt-4 flex items-center gap-2">
                            <span className="text-[9px] font-bold bg-white/10 px-2 py-0.5 rounded uppercase">Resubmit Required</span>
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-green-600 to-green-700 text-white border-none shadow-xl">
                    <CardContent className="pt-6 pb-6">
                        <p className="text-green-100 text-[9px] font-black uppercase tracking-widest">Total Revenue</p>
                        <h3 className="text-4xl font-black mt-1">${totalRevenue.toLocaleString()}</h3>
                        <div className="mt-4 flex items-center gap-2">
                            <span className="text-[9px] font-bold bg-white/10 px-2 py-0.5 rounded uppercase">{completed.length} Completed</span>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Action Required LOCs */}
            {actionRequired.length > 0 && (
                <Card className="border-emerald-100 ring-4 ring-emerald-50/50 shadow-2xl">
                    <CardHeader className="bg-gradient-to-r from-emerald-50 to-white border-b py-4">
                        <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center text-emerald-900">
                            <AlertTriangle className="h-5 w-5 mr-3 text-emerald-600" />
                            <span>Action Required</span>
                            <span className="ml-auto bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-[10px] font-bold">
                                {actionRequired.length} LOC{actionRequired.length !== 1 ? 's' : ''}
                            </span>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        <table className="min-w-full divide-y divide-gray-200 text-sm">
                            <thead className="bg-gray-50">
                                <tr className="text-[10px] uppercase text-gray-500 font-extrabold tracking-widest border-b border-gray-100">
                                    <th className="px-6 py-4 text-left">LOC ID</th>
                                    <th className="px-6 py-4 text-left">Buyer</th>
                                    <th className="px-6 py-4 text-right">Amount</th>
                                    <th className="px-6 py-4 text-left">Status</th>
                                    <th className="px-6 py-4 text-left">Required Action</th>
                                    <th className="px-6 py-4 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 bg-white">
                                {actionRequired.map(loc => {
                                    const actions = getAvailableActions(loc, user);
                                    return (
                                        <tr key={loc.locId} className="hover:bg-emerald-50/30 transition-colors group">
                                            <td className="px-6 py-4 font-bold text-gray-900 border-l-4 border-transparent group-hover:border-emerald-500 transition-all">
                                                {loc.locId}
                                            </td>
                                            <td className="px-6 py-4 text-gray-700 font-semibold text-xs">
                                                {loc.buyerId}
                                            </td>
                                            <td className="px-6 py-4 text-emerald-600 font-black text-right text-base font-mono tracking-tight">
                                                ${loc.amount.toLocaleString()}
                                            </td>
                                            <td className="px-6 py-4">
                                                <StatusBadge status={loc.status} />
                                            </td>
                                            <td className="px-6 py-4 text-xs text-gray-600">
                                                {actions[0]?.description || 'Review required'}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <Link to={`/loc/${loc.locId}`}>
                                                    <button className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] rounded shadow-md transition-colors">
                                                        TAKE ACTION
                                                    </button>
                                                </Link>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </CardContent>
                </Card>
            )}

            {/* Rejected Documents */}
            {rejected.length > 0 && (
                <Card className="border-red-100 ring-4 ring-red-50/50 shadow-2xl">
                    <CardHeader className="bg-gradient-to-r from-red-50 to-white border-b py-4">
                        <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center text-red-900">
                            <XCircle className="h-5 w-5 mr-3 text-red-600" />
                            <span>Documents Rejected - Resubmission Required</span>
                            <span className="ml-auto bg-red-100 text-red-700 px-3 py-1 rounded-full text-[10px] font-bold">
                                {rejected.length} LOC{rejected.length !== 1 ? 's' : ''}
                            </span>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        <table className="min-w-full divide-y divide-gray-200 text-sm">
                            <thead className="bg-gray-50">
                                <tr className="text-[10px] uppercase text-gray-500 font-extrabold tracking-widest border-b border-gray-100">
                                    <th className="px-6 py-4 text-left">LOC ID</th>
                                    <th className="px-6 py-4 text-left">Rejection Reason</th>
                                    <th className="px-6 py-4 text-right">Amount</th>
                                    <th className="px-6 py-4 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 bg-white">
                                {rejected.map(loc => (
                                    <tr key={loc.locId} className="hover:bg-red-50/30 transition-colors group">
                                        <td className="px-6 py-4 font-bold text-gray-900 border-l-4 border-transparent group-hover:border-red-500 transition-all">
                                            {loc.locId}
                                        </td>
                                        <td className="px-6 py-4 text-red-700 font-semibold text-xs">
                                            {loc.rejectReason || 'No reason provided'}
                                        </td>
                                        <td className="px-6 py-4 text-gray-600 font-black text-right text-base font-mono">
                                            ${loc.amount.toLocaleString()}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <Link to={`/loc/${loc.locId}`}>
                                                <button className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-[10px] rounded shadow-md transition-colors">
                                                    RESUBMIT DOCS
                                                </button>
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </CardContent>
                </Card>
            )}

            {/* All Assigned LOCs */}
            <Card className="shadow-lg border-none overflow-hidden">
                <CardHeader className="border-b bg-white py-4">
                    <CardTitle className="text-xs font-black uppercase tracking-widest flex items-center text-gray-500">
                        <FileText className="h-4 w-4 mr-2 text-indigo-600" /> All Assigned LOCs
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-0 text-xs">
                    {locs.length === 0 ? (
                        <div className="text-center py-16 text-gray-300">
                            <Package className="h-12 w-12 mx-auto mb-4 opacity-20" />
                            <p className="font-bold uppercase tracking-widest text-[10px]">No LOCs assigned yet</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50 text-[9px] uppercase font-black tracking-widest text-gray-400">
                                    <tr>
                                        <th className="px-6 py-4 text-left">LOC ID</th>
                                        <th className="px-6 py-4 text-left">Status</th>
                                        <th className="px-6 py-4 text-left">Buyer</th>
                                        <th className="px-6 py-4 text-right">Amount</th>
                                        <th className="px-6 py-4 text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {locs.map((loc) => (
                                        <tr key={loc.locId} className="hover:bg-indigo-50/30 transition-all">
                                            <td className="px-6 py-5 font-black text-indigo-600 tracking-tighter uppercase">
                                                <Link to={`/loc/${loc.locId}`}>{loc.locId}</Link>
                                            </td>
                                            <td className="px-6 py-5"><StatusBadge status={loc.status} /></td>
                                            <td className="px-6 py-5 font-bold text-gray-700">{loc.buyerId}</td>
                                            <td className="px-6 py-5 font-black text-gray-900 tracking-tight text-right">${loc.amount.toLocaleString()}</td>
                                            <td className="px-6 py-5 text-right">
                                                <Link to={`/loc/${loc.locId}`} className="text-xs font-black text-black bg-gray-100 px-4 py-2 rounded border hover:bg-black hover:text-white transition-all">
                                                    VIEW DETAILS
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
