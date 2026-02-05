import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Globe, Shield, Zap } from 'lucide-react';
import { Card, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { api, handleApiError } from '../services/api';

export function RegisterPage() {
    const [formData, setFormData] = useState({
        name: '',
        role: 'Buyer', // Default role
        bankID: '',
    });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const [successModalOpen, setSuccessModalOpen] = useState(false);
    const [registeredUser, setRegisteredUser] = useState(null);
    const [copySuccess, setCopySuccess] = useState(false);
    const navigate = useNavigate();

    const roles = ['Buyer', 'Seller', 'Issuer Bank', 'Verifier Bank'];

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        try {
            // Map UI roles to Chaincode expected roles (Case Sensitive, No Spaces)
            const roleMap = {
                'Buyer': 'Buyer',
                'Seller': 'Seller',
                'Issuer Bank': 'IssuerBank',
                'Verifier Bank': 'VerifierBank'
            };

            const payload = {
                ...formData,
                role: roleMap[formData.role]
            };

            console.log("Registering payload:", payload);

            const res = await api.post('/registerUser', payload);
            const newUserID = res.data.userID;

            // Auto-login (simulated) - Store the payload which has the CORRECT role 'IssuerBank'
            const userParams = { ...payload, userID: newUserID };
            localStorage.setItem('user', JSON.stringify(userParams));

            setRegisteredUser({
                userID: newUserID,
                name: formData.name,
                role: formData.role, // Display the UI friendly role name
                rawRole: payload.role // Keep internal role if needed
            });
            setSuccessModalOpen(true);

        } catch (err) {
            setError(err.message || 'Registration failed.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleCloseModal = () => {
        setSuccessModalOpen(false);
        navigate('/dashboard');
    };

    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text).then(() => {
            setCopySuccess(true);
            setTimeout(() => setCopySuccess(false), 2000);
        });
    };

    return (

        <div className="min-h-screen flex bg-white">
            {/* Left Panel - Branding (Matching Login) */}
            <div className="hidden lg:flex lg:w-1/3 relative bg-indigo-900 min-h-screen ml-64 shadow-2xl overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-tr from-indigo-900 via-blue-900 to-indigo-800 opacity-90"></div>
                <div className="absolute inset-0 opacity-20" style={{
                    backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
                    backgroundSize: '40px 40px'
                }}></div>
                {/* Abstract Shapes */}
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[40rem] h-[40rem] rounded-full bg-blue-600 blur-3xl opacity-10 animate-pulse"></div>

                <div className="relative z-10 flex flex-col justify-center p-12 text-white h-full">
                    <div className="mb-8">
                        <h1 className="text-4xl font-bold tracking-tight mb-4">Join the Network</h1>
                        <p className="text-blue-100 text-lg leading-relaxed max-w-md">
                            Create your entity profile to start issuing, verifying, and managing global trade finance instruments securely.
                        </p>
                    </div>

                    <div className="space-y-6">
                        <div className="flex items-start">
                            <div className="p-2 bg-white/10 rounded-lg mr-4">
                                <Globe className="h-5 w-5 text-blue-300" />
                            </div>
                            <div>
                                <h3 className="font-semibold text-white text-sm">Global Reach</h3>
                                <p className="text-blue-100 text-xs mt-1">Connect with verifying banks and issuers worldwide.</p>
                            </div>
                        </div>
                        <div className="flex items-start">
                            <div className="p-2 bg-white/10 rounded-lg mr-4">
                                <Shield className="h-5 w-5 text-blue-300" />
                            </div>
                            <div>
                                <h3 className="font-semibold text-white text-sm">Secure Identity</h3>
                                <p className="text-blue-100 text-xs mt-1">Blockchain-verified entity profiles for established trust.</p>
                            </div>
                        </div>
                        <div className="flex items-start">
                            <div className="p-2 bg-white/10 rounded-lg mr-4">
                                <Zap className="h-5 w-5 text-blue-300" />
                            </div>
                            <div>
                                <h3 className="font-semibold text-white text-sm">Fast Onboarding</h3>
                                <p className="text-blue-100 text-xs mt-1">Get approved and start trading in minutes, not days.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Panel - Register Form */}
            <div className="flex-1 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-20 xl:px-24 bg-gray-50 h-screen overflow-y-auto">
                <div className="mx-auto w-full max-w-md">
                    <div className="text-center lg:text-left mb-8">
                        <Link to="/login" className="text-sm font-medium text-indigo-600 hover:text-indigo-500 mb-4 inline-block">
                            &larr; Back to Login
                        </Link>
                        <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">
                            Create a new account
                        </h2>
                        <p className="mt-2 text-sm text-gray-600">
                            Enter your details below to get started.
                        </p>
                    </div>

                    <Card className="border-none shadow-xl bg-white/80 backdrop-blur-sm ring-1 ring-black/5">
                        <CardContent className="pt-8 pb-8 px-8">
                            <form className="space-y-6" onSubmit={handleRegister}>
                                <div>
                                    <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                                        Full Entity Name
                                    </label>
                                    <div className="mt-1 relative rounded-md shadow-sm">
                                        <input
                                            id="name"
                                            name="name"
                                            type="text"
                                            required
                                            className="block w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-all duration-200"
                                            value={formData.name}
                                            onChange={handleChange}
                                            placeholder="e.g. Global Trading Corp"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label htmlFor="role" className="block text-sm font-medium text-gray-700">
                                        Role
                                    </label>
                                    <div className="mt-1">
                                        <select
                                            id="role"
                                            name="role"
                                            className="block w-full px-3 py-3 border border-gray-300 bg-white rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-all duration-200"
                                            value={formData.role}
                                            onChange={handleChange}
                                        >
                                            {roles.map((r) => (
                                                <option key={r} value={r}>{r}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                {(formData.role === 'Buyer' || formData.role === 'Seller') && (
                                    <div className="bg-indigo-50/50 p-4 rounded-lg border border-indigo-100">
                                        <label htmlFor="bankID" className="block text-sm font-medium text-gray-900">
                                            Primary Issuer Bank ID
                                        </label>
                                        <div className="mt-2 relative rounded-md shadow-sm">
                                            <input
                                                id="bankID"
                                                name="bankID"
                                                type="text"
                                                required
                                                className="block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                                value={formData.bankID}
                                                onChange={handleChange}
                                                placeholder="e.g. bank1"
                                            />
                                        </div>
                                        <div className="mt-2 flex items-start">
                                            <svg className="h-4 w-4 text-indigo-400 mt-0.5 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                            </svg>
                                            <p className="text-xs text-indigo-600">
                                                This bank will manage your credit limits and fund approvals.
                                            </p>
                                        </div>
                                    </div>
                                )}

                                {error && (
                                    <div className="rounded-md bg-red-50 p-4 border border-red-200">
                                        <div className="flex">
                                            <div className="ml-3">
                                                <h3 className="text-sm font-medium text-red-800">Registration failed</h3>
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
                                        Create Account
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>

                    <div className="mt-6 text-center">
                        <p className="text-sm text-gray-600">
                            Already have an account?{' '}
                            <Link to="/login" className="font-medium text-indigo-600 hover:text-indigo-500 transition-colors">
                                Sign in
                            </Link>
                        </p>
                    </div>
                </div>
            </div>

            {/* Success Modal */}
            <Modal
                isOpen={successModalOpen}
                onClose={handleCloseModal}
                title="" // visually hidden for this custom layout
            >
                {registeredUser && (
                    <div className="flex flex-col items-center justify-center p-6 text-center space-y-6">

                        {/* Animated Success Icon */}
                        <div className="rounded-full bg-green-100 p-4 mb-2 animate-bounce-slow">
                            <svg className="w-12 h-12 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                        </div>

                        {/* Title & Description */}
                        <div>
                            <h3 className="text-2xl font-bold text-gray-900 mb-2">Registration Successful!</h3>
                            <p className="text-gray-500 text-sm">
                                Welcome aboard, <span className="font-semibold text-gray-800">{registeredUser.name}</span>.
                                <br />
                                You are now registered as a <span className="font-semibold text-indigo-600">{registeredUser.role}</span>.
                            </p>
                        </div>

                        {/* User ID Card */}
                        <div className="w-full bg-gray-50 border border-gray-200 rounded-xl p-5 shadow-sm relative group hover:border-indigo-300 transition-colors duration-200">
                            <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">Your Official User ID</p>

                            <div className="flex items-center justify-between bg-white border border-gray-200 rounded-lg p-3">
                                <code className="text-lg font-mono font-bold text-indigo-700 truncate tracking-tight">
                                    {registeredUser.userID}
                                </code>
                                <button
                                    onClick={() => copyToClipboard(registeredUser.userID)}
                                    className={`ml-3 px-3 py-2 text-sm font-medium transition-colors rounded-md flex items-center ${copySuccess
                                        ? 'bg-green-100 text-green-700 border border-green-200'
                                        : 'text-gray-400 hover:text-indigo-600 hover:bg-indigo-50'
                                        }`}
                                    title="Copy to clipboard"
                                >
                                    {copySuccess ? (
                                        <>
                                            <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                            </svg>
                                            Copied!
                                        </>
                                    ) : (
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                        </svg>
                                    )}
                                </button>
                            </div>
                            <p className="text-[10px] text-gray-400 mt-2 italic">
                                * Please save this ID securely. You will need it to sign in.
                            </p>
                        </div>

                        {/* Actions */}
                        <div className="w-full pt-2">
                            <Button
                                onClick={handleCloseModal}
                                className="w-full py-3 text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 bg-gradient-to-r from-indigo-600 to-blue-600 border-none"
                            >
                                Continue to Dashboard
                            </Button>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
}
