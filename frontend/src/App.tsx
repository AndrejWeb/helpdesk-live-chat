import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuthStore } from './stores/authStore';
import { AppLayout } from './components/layout/AppLayout';
import { CustomerChatWidget } from './components/chat/CustomerChatWidget';
import { ToastContainer } from './components/ui/Toast';
import { LoadingSpinner } from './components/ui/LoadingSpinner';
import { useSocket } from './hooks/useSocket';
import { showToast } from './components/ui/Toast';

import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import TicketsPage from './pages/TicketsPage';
import TicketDetailPage from './pages/TicketDetailPage';
import MyTicketsPage from './pages/MyTicketsPage';
import ChatPage from './pages/ChatPage';
import KnowledgeBasePage from './pages/KnowledgeBasePage';
import ArticlePage from './pages/ArticlePage';
import CannedResponsesPage from './pages/CannedResponsesPage';
import SLAPoliciesPage from './pages/SLAPoliciesPage';
import UsersPage from './pages/UsersPage';
import AccountPage from './pages/AccountPage';

function getDefaultRoute(role?: string): string {
  return role === 'customer' ? '/my-tickets' : '/';
}

function ProtectedRoute({ children, roles }: { children: React.ReactNode; roles?: string[] }) {
  const { isAuthenticated, isLoading, user } = useAuthStore();

  if (isLoading) return <LoadingSpinner size="lg" />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (roles && user && !roles.includes(user.role)) {
    return <Navigate to={getDefaultRoute(user.role)} replace />;
  }

  return <>{children}</>;
}

function HomeRedirect() {
  const role = useAuthStore((state) => state.user?.role);
  if (role === 'customer') return <Navigate to="/my-tickets" replace />;
  return <DashboardPage />;
}

function AppContent() {
  useSocket((notification) => {
    showToast({ type: 'info', title: notification.title, message: notification.message });
  });

  const { user } = useAuthStore();
  const isCustomer = user?.role === 'customer';

  return (
    <>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route
          path="/"
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<HomeRedirect />} />
          <Route path="tickets" element={<ProtectedRoute roles={['admin', 'agent']}><TicketsPage /></ProtectedRoute>} />
          <Route path="tickets/:id" element={<ProtectedRoute roles={['admin', 'agent']}><TicketDetailPage /></ProtectedRoute>} />
          <Route path="chat" element={<ProtectedRoute roles={['admin', 'agent']}><ChatPage /></ProtectedRoute>} />
          <Route path="my-tickets" element={<ProtectedRoute roles={['customer']}><MyTicketsPage /></ProtectedRoute>} />
          <Route path="my-tickets/:id" element={<ProtectedRoute roles={['customer']}><TicketDetailPage /></ProtectedRoute>} />
          <Route path="kb" element={<KnowledgeBasePage />} />
          <Route path="kb/:slug" element={<ArticlePage />} />
          <Route path="settings/account" element={<AccountPage />} />
          <Route path="settings/canned-responses" element={<ProtectedRoute roles={['admin', 'agent']}><CannedResponsesPage /></ProtectedRoute>} />
          <Route path="settings/sla-policies" element={<ProtectedRoute roles={['admin']}><SLAPoliciesPage /></ProtectedRoute>} />
          <Route path="settings/users" element={<ProtectedRoute roles={['admin']}><UsersPage /></ProtectedRoute>} />
        </Route>

        {/* Fallback redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {isCustomer && <CustomerChatWidget />}
      <ToastContainer />
    </>
  );
}

export default function App() {
  const { loadUser } = useAuthStore();

  useEffect(() => {
    const publicRoutes = new Set(['/login', '/register']);
    if (publicRoutes.has(window.location.pathname)) {
      if (useAuthStore.getState().isLoading) {
        useAuthStore.setState({ isLoading: false });
      }
      return;
    }

    void loadUser();
  }, [loadUser]);

  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
