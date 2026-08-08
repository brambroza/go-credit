import React from 'react';
import { Route, Routes, BrowserRouter as Router, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { ThemeProvider } from 'next-themes';
import ScrollToTop from './components/ScrollToTop';
import AnalyticsTracker from './components/AnalyticsTracker';
import HomePage from './pages/HomePage';
import { ForgotPasswordPage, LoginPage, RegisterPage, VerifyEmailPage } from './pages/AuthPages';
import DashboardPage from './pages/app/DashboardPage';
import CustomersPage from './pages/app/CustomersPage';
import InvoicesPage from './pages/app/InvoicesPage';
import PaymentsPage from './pages/app/PaymentsPage';
import { ApprovalsPage, CreditRulesPage, ScoringPage } from './pages/app/CreditPages';
import { DunningPage, NotificationsPage } from './pages/app/OpsPages';
import ReportsPage from './pages/app/ReportsPage';
import IntegrationsPage from './pages/app/IntegrationsPage';
import { AuditPage, BillingPage, SettingsPage } from './pages/app/OrgPages';
import { Toaster } from '@/components/ui/toaster';
import { Button } from '@/components/ui/button';

function NotFoundPage() {
    return (
        <div className="grid min-h-screen place-items-center bg-background px-5 text-center">
            <Helmet>
                <title>ไม่พบหน้าที่ค้นหา | GO-CREDIT</title>
                <meta name="description" content="ไม่พบหน้าที่คุณค้นหาบนระบบ GO-CREDIT กรุณากลับสู่หน้าแรกหรือแดชบอร์ด" />
            </Helmet>
            <div>
                <p className="font-display text-6xl font-bold text-primary">404</p>
                <p className="mt-3 text-lg font-medium">ไม่พบหน้าที่คุณค้นหา</p>
                <p className="mt-1 text-sm text-muted-foreground">ลิงก์อาจถูกย้ายหรือไม่มีอยู่ในระบบแล้ว</p>
                <Button asChild className="mt-6 rounded-xl">
                    <Link to="/">กลับหน้าแรก</Link>
                </Button>
            </div>
        </div>
    );
}

function App() {
    return (
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
            <Router>
                <ScrollToTop />
                <AnalyticsTracker />
                <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                    <Route path="/verify-email" element={<VerifyEmailPage />} />
                    <Route path="/app" element={<DashboardPage />} />
                    <Route path="/app/customers" element={<CustomersPage />} />
                    <Route path="/app/invoices" element={<InvoicesPage />} />
                    <Route path="/app/payments" element={<PaymentsPage />} />
                    <Route path="/app/credit-rules" element={<CreditRulesPage />} />
                    <Route path="/app/scoring" element={<ScoringPage />} />
                    <Route path="/app/approvals" element={<ApprovalsPage />} />
                    <Route path="/app/dunning" element={<DunningPage />} />
                    <Route path="/app/notifications" element={<NotificationsPage />} />
                    <Route path="/app/reports" element={<ReportsPage />} />
                    <Route path="/app/integrations" element={<IntegrationsPage />} />
                    <Route path="/app/billing" element={<BillingPage />} />
                    <Route path="/app/audit" element={<AuditPage />} />
                    <Route path="/app/settings" element={<SettingsPage />} />
                    <Route path="*" element={<NotFoundPage />} />
                </Routes>
                <Toaster />
            </Router>
        </ThemeProvider>
    );
}

export default App;
