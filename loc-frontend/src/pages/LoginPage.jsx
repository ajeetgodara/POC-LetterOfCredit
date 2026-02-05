import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, ShieldCheck, Activity } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { api, handleApiError } from '../services/api';

export function LoginPage() {
    const [userID, setUserID] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        if (!userID.trim()) return;

        setIsLoading(true);
        setError(null);

        try {
            // For POC, we just fetch user details to "login"
            const response = await api.get(`/getUser?userID=${userID}`);
            const user = response.data;

            // Normalize user object to ensure userID is present (backend returns userId)
            const userData = {
                ...user,
                userID: user.userID || user.userId || userID // Fallback to input if missing
            };

            // Store in simple local storage for POC auth
            localStorage.setItem('user', JSON.stringify(userData));

            // Redirect based on role (or just to dashboard)
            navigate('/dashboard');
        } catch (err) {
            setError(err.message || 'Login failed. Please check User ID.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex bg-white">
            {/* Left Panel - Branding & Visuals */}
            <div className="hidden lg:flex lg:w-1/3 relative bg-indigo-900 min-h-screen ml-64 shadow-2xl overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-900 via-blue-900 to-indigo-800 opacity-90"></div>
                <div className="absolute inset-0 opacity-20" style={{
                    backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
                    backgroundSize: '40px 40px'
                }}></div>

                {/* Abstract Shapes */}
                <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 rounded-full bg-blue-500 blur-3xl opacity-20 animate-pulse"></div>
                <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-indigo-400 blur-3xl opacity-20"></div>

                <div className="relative z-10 flex flex-col justify-center p-12 text-white h-full">
                    <div className="mb-8">
                        <div className="h-12 w-12 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center mb-6 shadow-2xl border border-white/20">
                            <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                            </svg>
                        </div>
                        <h1 className="text-4xl font-bold tracking-tight mb-4">ChainTrace</h1>
                        <p className="text-blue-100 text-lg leading-relaxed max-w-md">
                            The secure, blockchain-powered platform for global trade finance and letter of credit management.
                        </p>
                    </div>

                    <div className="space-y-6">
                        <div className="flex items-start">
                            <div className="p-2 bg-white/10 rounded-lg mr-4">
                                <Lock className="h-5 w-5 text-blue-300" />
                            </div>
                            <div>
                                <h3 className="font-semibold text-white text-sm">Secure Access</h3>
                                <p className="text-blue-100 text-xs mt-1">Bank-grade encryption protects your credentials and data.</p>
                            </div>
                        </div>
                        <div className="flex items-start">
                            <div className="p-2 bg-white/10 rounded-lg mr-4">
                                <ShieldCheck className="h-5 w-5 text-blue-300" />
                            </div>
                            <div>
                                <h3 className="font-semibold text-white text-sm">Verified Trust</h3>
                                <p className="text-blue-100 text-xs mt-1">Access a network of fully vetted and compliant trade partners.</p>
                            </div>
                        </div>
                        <div className="flex items-start">
                            <div className="p-2 bg-white/10 rounded-lg mr-4">
                                <Activity className="h-5 w-5 text-blue-300" />
                            </div>
                            <div>
                                <h3 className="font-semibold text-white text-sm">Real-Time Data</h3>
                                <p className="text-blue-100 text-xs mt-1">Instant visibility into your credit lines and active positions.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Panel - Login Form */}
            <div className="flex-1 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-20 xl:px-24 bg-gray-50">
                <div className="mx-auto w-full max-w-sm lg:w-96">
                    <div className="text-center lg:text-left">
                        <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">
                            Welcome back
                        </h2>
                        <p className="mt-2 text-sm text-gray-600">
                            Please sign in to access your dashboard.
                        </p>
                    </div>

                    <div className="mt-8">
                        <Card className="border-none shadow-xl bg-white/80 backdrop-blur-sm ring-1 ring-black/5">
                            <CardContent className="pt-8 pb-8 px-8">
                                <form className="space-y-6" onSubmit={handleLogin}>
                                    <div>
                                        <label htmlFor="userID" className="block text-sm font-medium text-gray-700">
                                            User ID
                                        </label>
                                        <div className="mt-1 relative rounded-md shadow-sm">
                                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                                                    <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                                                </svg>
                                            </div>
                                            <input
                                                id="userID"
                                                name="userID"
                                                type="text"
                                                required
                                                className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-all duration-200"
                                                value={userID}
                                                onChange={(e) => setUserID(e.target.value)}
                                                placeholder="Enter your User ID"
                                            />
                                        </div>
                                    </div>

                                    {error && (
                                        <div className="rounded-md bg-red-50 p-4 border border-red-200">
                                            <div className="flex">
                                                <div className="flex-shrink-0">
                                                    <svg className="h-5 w-5 text-red-400" fill="currentColor" viewBox="0 0 20 20">
                                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                                    </svg>
                                                </div>
                                                <div className="ml-3">
                                                    <h3 className="text-sm font-medium text-red-800">Login failed</h3>
                                                    <div className="mt-2 text-sm text-red-700">
                                                        <p>{error}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    <div>
                                        <Button
                                            type="submit"
                                            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-200 shadow-indigo-200"
                                            isLoading={isLoading}
                                        >
                                            Sign in
                                        </Button>
                                    </div>
                                </form>
                            </CardContent>
                        </Card>

                        <div className="mt-6 text-center">
                            <p className="text-sm text-gray-600">
                                Don't have an account?{' '}
                                <Link to="/register" className="font-medium text-indigo-600 hover:text-indigo-500 transition-colors">
                                    Register as a new entity
                                </Link>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
