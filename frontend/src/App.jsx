import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import PublicLayout from './components/layout/PublicLayout';
import StudentLayout from './components/layout/StudentLayout';
import AdminLayout from './components/layout/AdminLayout';
import Skeleton from './components/ui/Skeleton';

const LandingPage = lazy(() => import('./pages/LandingPage'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const StudentDashboard = lazy(() => import('./pages/StudentDashboard'));
const JobListings = lazy(() => import('./pages/JobListings'));
const ApplicationStatus = lazy(() => import('./pages/ApplicationStatus'));
const CompaniesDiscovery = lazy(() => import('./pages/student/CompaniesDiscovery'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const ManageCompanies = lazy(() => import('./pages/admin/ManageCompanies'));
const ManageJobs = lazy(() => import('./pages/admin/ManageJobs'));
const ManageApplications = lazy(() => import('./pages/admin/ManageApplications'));
const ViewStudents = lazy(() => import('./pages/admin/ViewStudents'));

const RouteFallback = () => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    transition={{ duration: 0.25, ease: 'easeInOut' }}
    className="section-wrap py-10"
  >
    <div className="mx-auto mb-6 max-w-2xl">
      <motion.div
        className="h-1.5 rounded-full bg-accent/20"
        initial={{ scaleX: 0.2, opacity: 0.5 }}
        animate={{ scaleX: [0.2, 1, 0.35], opacity: [0.5, 1, 0.7] }}
        transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
      />
      <p className="mt-3 text-center text-sm text-muted-foreground">Loading workspace...</p>
    </div>
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <Skeleton key={index} className="h-36" />
      ))}
    </div>
  </motion.div>
);

const HomeRedirect = () => {
  const { user } = useAuth();
  if (!user) return <LandingPage />;
  return <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace />;
};

const ThemedToaster = () => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        style: {
          borderRadius: '12px',
          border: '1px solid ' + (isDark ? 'rgba(40,52,72,1)' : 'rgba(229,231,235,1)'),
          background: isDark ? 'rgb(15, 20, 30)' : 'rgb(255, 255, 255)',
          color: isDark ? '#f1f5f9' : '#111827',
          fontSize: '14px',
          boxShadow: isDark ? '0 4px 24px rgba(0,0,0,0.4)' : '0 4px 24px rgba(2,6,23,0.08)',
        },
      }}
    />
  );
};

const App = () => (
  <ThemeProvider>
    <AuthProvider>
      <BrowserRouter>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomeRedirect />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
            </Route>

            <Route
              element={
                <ProtectedRoute requiredRole="student">
                  <StudentLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/dashboard" element={<StudentDashboard />} />
              <Route path="/jobs" element={<JobListings />} />
              <Route path="/applications" element={<ApplicationStatus />} />
              <Route path="/companies" element={<CompaniesDiscovery />} />
            </Route>

            <Route
              element={
                <ProtectedRoute requiredRole="admin">
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/companies" element={<ManageCompanies />} />
              <Route path="/admin/jobs" element={<ManageJobs />} />
              <Route path="/admin/applications" element={<ManageApplications />} />
              <Route path="/admin/students" element={<ViewStudents />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>

        <ThemedToaster />
      </BrowserRouter>
    </AuthProvider>
  </ThemeProvider>
);

export default App;
