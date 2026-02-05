import React from 'react';
import { Navbar } from '../components/Navbar';

import { useLocation } from 'react-router-dom';

export function MainLayout({ children }) {
    const location = useLocation();

    // Pages that take over the full screen (no navbar, no container constraint)
    const fullScreenPaths = ['/loc/request', '/login', '/register', '/', '/issuer-dashboard/funds', '/issuer-dashboard/verification', '/issuer-dashboard/settlements', '/issuer-dashboard/issuance', '/verifier-dashboard/loc-verification', '/verifier-dashboard/doc-precheck'];
    // Note: Landing page '/' might want Navbar but different layout? 
    // Actually user said landing page redirects. Let's stick to known full screens.
    // If landing page needs navbar, remove it from list.
    // The user had a landing page route.

    const isFullScreen = fullScreenPaths.includes(location.pathname);

    if (isFullScreen) {
        return <>{children}</>;
    }

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <Navbar />
            <main className="flex-grow">
                <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                    {children}
                </div>
            </main>
            <footer className="bg-white border-t border-gray-200 mt-auto">
                <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
                    <p className="text-center text-sm text-gray-500">
                        &copy; {new Date().getFullYear()} TrustChain LOC Platform. POC Build.
                    </p>
                </div>
            </footer>
        </div>
    );
}
