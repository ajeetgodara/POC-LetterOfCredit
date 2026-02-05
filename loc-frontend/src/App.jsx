import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { MainLayout } from './layouts/MainLayout';
import { LandingPage } from './pages/LandingPage';
import { ToastProvider } from './components/Toast';
import { ModalProvider } from './components/Modal';

import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardPage } from './pages/DashboardPage';
import { SellerDashboardPage } from './pages/SellerDashboardPage';
import { IssuerBankDashboardPage } from './pages/IssuerBankDashboardPage';
import { IssuerFundRequestsPage } from './pages/IssuerFundRequestsPage';
import { IssuerLOCIssuancePage } from './pages/IssuerLOCIssuancePage';
import { IssuerDocsVerificationPage } from './pages/IssuerDocsVerificationPage';
import { IssuerSettlementsPage } from './pages/IssuerSettlementsPage';
import { VerifierBankDashboardPage } from './pages/VerifierBankDashboardPage';
import { VerifierLOCVerificationPage } from './pages/VerifierLOCVerificationPage';
import { VerifierDocsPrecheckPage } from './pages/VerifierDocsPrecheckPage';
import { RequestLOCPage } from './pages/RequestLOCPage';
import { LOCDetailsPage } from './pages/LOCDetailsPage';
import { DebugPage } from './pages/DebugPage';

function App() {
  return (
    <ToastProvider>
      <ModalProvider>
        <Router>
          <MainLayout>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/seller-dashboard" element={<SellerDashboardPage />} />
              <Route path="/issuer-dashboard" element={<IssuerBankDashboardPage />} />
              <Route path="/issuer-dashboard/funds" element={<IssuerFundRequestsPage />} />
              <Route path="/issuer-dashboard/issuance" element={<IssuerLOCIssuancePage />} />
              <Route path="/issuer-dashboard/verification" element={<IssuerDocsVerificationPage />} />
              <Route path="/issuer-dashboard/settlements" element={<IssuerSettlementsPage />} />
              <Route path="/verifier-dashboard" element={<VerifierBankDashboardPage />} />
              <Route path="/verifier-dashboard/loc-verification" element={<VerifierLOCVerificationPage />} />
              <Route path="/verifier-dashboard/doc-precheck" element={<VerifierDocsPrecheckPage />} />
              <Route path="/loc/request" element={<RequestLOCPage />} />
              <Route path="/loc/:id" element={<LOCDetailsPage />} />
              <Route path="/debug" element={<DebugPage />} />
              <Route path="*" element={<div className="text-center py-20 text-red-500">404 Not Found</div>} />
            </Routes>
          </MainLayout>
        </Router>
      </ModalProvider>
    </ToastProvider>
  );
}

export default App;
