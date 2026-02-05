import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ShieldCheck, LogOut } from 'lucide-react';
import { Button } from './ui/Button';

export function Navbar() {
    const [isOpen, setIsOpen] = useState(false);
    const location = useLocation();
    const user = JSON.parse(localStorage.getItem('user') || 'null');

    const handleLogout = () => {
        localStorage.removeItem('user');
        window.location.href = '/';
    };

    const isActive = (path) => location.pathname === path;

    return (
        <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    <div className="flex">
                        <Link to={user ? "/dashboard" : "/"} className="flex-shrink-0 flex items-center">
                            <ShieldCheck className="h-8 w-8 text-indigo-600" />
                            <span className="ml-2 text-xl font-bold text-gray-900 tracking-tight">TrustChain LOC</span>
                        </Link>
                    </div>

                    <div className="hidden sm:ml-6 sm:flex sm:items-center sm:space-x-2">
                        {!user ? (
                            <>
                                <Link to="/login">
                                    <Button variant="ghost">Log in</Button>
                                </Link>
                                <Link to="/register">
                                    <Button>Get Started</Button>
                                </Link>
                            </>
                        ) : (
                            <>
                                {!isActive('/dashboard') && !isActive('/issuer-dashboard') && !location.pathname.startsWith('/loc/') && user.role !== 'VerifierBank' && (
                                    <Link to="/dashboard" className="mr-2">
                                        <Button variant={isActive('/dashboard') ? 'primary' : 'secondary'}>Dashboard</Button>
                                    </Link>
                                )}

                                <div className="h-6 w-px bg-gray-200 mx-2"></div>

                                <div className="flex items-center gap-3 px-4 py-1.5 rounded-full bg-gray-50 border border-gray-200 transition-colors hover:bg-gray-100 group cursor-default">
                                    <div className="text-right hidden lg:block">
                                        <div className="text-xs font-bold text-gray-900 leading-none mb-1 group-hover:text-indigo-700">{user.name}</div>
                                        <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wide leading-none">{user.role}</div>
                                    </div>
                                    <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center text-white text-xs font-bold shadow-sm ring-2 ring-white">
                                        {user.name.charAt(0).toUpperCase()}
                                    </div>
                                </div>

                                <Button
                                    variant="ghost"
                                    onClick={handleLogout}
                                    className="ml-2 text-gray-400 hover:text-red-600 hover:bg-red-50 p-2 rounded-full"
                                    title="Log out"
                                >
                                    <LogOut className="h-5 w-5" />
                                </Button>
                            </>
                        )}
                    </div>

                    <div className="-mr-2 flex items-center sm:hidden">
                        <button
                            onClick={() => setIsOpen(!isOpen)}
                            className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-500"
                        >
                            <span className="sr-only">Open main menu</span>
                            {isOpen ? <X className="block h-6 w-6" /> : <Menu className="block h-6 w-6" />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile menu */}
            {isOpen && (
                <div className="sm:hidden">
                    <div className="pt-2 pb-3 space-y-1">
                        {!user ? (
                            <>
                                <Link
                                    to="/login"
                                    className="block pl-3 pr-4 py-2 border-l-4 border-transparent text-base font-medium text-gray-600 hover:bg-gray-50 hover:border-gray-300 hover:text-gray-800"
                                >
                                    Log in
                                </Link>
                                <Link
                                    to="/register"
                                    className="block pl-3 pr-4 py-2 border-l-4 border-transparent text-base font-medium text-gray-600 hover:bg-gray-50 hover:border-gray-300 hover:text-gray-800"
                                >
                                    Register
                                </Link>
                            </>
                        ) : (
                            <>
                                {user.role !== 'VerifierBank' && (
                                    <Link
                                        to="/dashboard"
                                        className="block pl-3 pr-4 py-2 border-l-4 border-indigo-500 text-base font-medium text-indigo-700 bg-indigo-50"
                                    >
                                        Dashboard
                                    </Link>
                                )}
                                <button
                                    onClick={handleLogout}
                                    className="block w-full text-left pl-3 pr-4 py-2 border-l-4 border-transparent text-base font-medium text-gray-600 hover:bg-gray-50 hover:border-gray-300 hover:text-gray-800"
                                >
                                    Log out
                                </button>
                            </>
                        )}
                    </div>
                </div>
            )}
        </nav>
    );
}
