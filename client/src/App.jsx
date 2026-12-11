import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';

// Layout & Guards (small – always needed)
import Layout from './components/layout/Layout';
import { ProtectedRoute, RoleGuard, GuestRoute } from './components/layout/ProtectedRoute';
import Spinner from './components/common/Spinner';

// ── Lazy-loaded pages (code-split per route) ───────────────────────────────
const Home               = lazy(() => import('./pages/Home'));
const Login              = lazy(() => import('./pages/Login'));
const Register           = lazy(() => import('./pages/Register'));
const SearchDonors       = lazy(() => import('./pages/SearchDonors'));
const RequestsList       = lazy(() => import('./pages/RequestsList'));
const CreateRequest      = lazy(() => import('./pages/CreateRequest'));
const RequestDetails     = lazy(() => import('./pages/RequestDetails'));
const DonorDashboard     = lazy(() => import('./pages/DonorDashboard'));
const RequesterDashboard = lazy(() => import('./pages/RequesterDashboard'));
const AdminDashboard     = lazy(() => import('./pages/AdminDashboard'));
const NotFound           = lazy(() => import('./pages/NotFound'));

// Full-screen loading fallback shown while a chunk loads
const PageLoader = () => (
  <div className="min-h-[70vh] flex flex-col items-center justify-center gap-3">
    <Spinner size="lg" className="text-brand-600" />
    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Loading page</p>
  </div>
);

// Toast container that picks up the current theme
const ThemedToastContainer = () => {
  const { isDark } = useTheme();
  return (
    <ToastContainer
      position="top-right"
      autoClose={4000}
      hideProgressBar={false}
      newestOnTop
      closeOnClick
      rtl={false}
      pauseOnFocusLoss
      draggable
      pauseOnHover
      theme={isDark ? 'dark' : 'light'}
    />
  );
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <SocketProvider>
          <BrowserRouter>
            <ThemedToastContainer />
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path="/" element={<Layout />}>
                  {/* Public pages */}
                  <Route index element={<Home />} />
                  <Route path="donors" element={<SearchDonors />} />
                  <Route path="requests" element={<RequestsList />} />
                  <Route path="requests/:id" element={<RequestDetails />} />

                  {/* Guest-only auth */}
                  <Route path="login"    element={<GuestRoute><Login /></GuestRoute>} />
                  <Route path="register" element={<GuestRoute><Register /></GuestRoute>} />

                  {/* Protected – any logged-in user */}
                  <Route
                    path="requests/create"
                    element={<ProtectedRoute><CreateRequest /></ProtectedRoute>}
                  />

                  {/* Donor dashboard */}
                  <Route
                    path="dashboard/donor"
                    element={<RoleGuard allowedRoles={['donor', 'admin']}><DonorDashboard /></RoleGuard>}
                  />

                  {/* Requester dashboard */}
                  <Route
                    path="dashboard/requester"
                    element={<RoleGuard allowedRoles={['requester', 'admin']}><RequesterDashboard /></RoleGuard>}
                  />

                  {/* Admin console */}
                  <Route
                    path="admin/*"
                    element={<RoleGuard allowedRoles={['admin']}><AdminDashboard /></RoleGuard>}
                  />

                  {/* 404 */}
                  <Route path="*" element={<NotFound />} />
                </Route>
              </Routes>
            </Suspense>
          </BrowserRouter>
        </SocketProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
