import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LogOut } from 'lucide-react';
import ThemeToggle from '../ThemeToggle';
import { useAuth } from '../../context/AuthContext';
import NotificationCenter from '../ui/NotificationCenter';
import LiveBackground from '../ui/LiveBackground';
import AIRecommendationChat from '../ui/AIRecommendationChat';

const prefetchByPath = {
  '/dashboard': () => import('../../pages/StudentDashboard'),
  '/jobs': () => import('../../pages/JobListings'),
  '/applications': () => import('../../pages/ApplicationStatus'),
  '/companies': () => import('../../pages/student/CompaniesDiscovery'),
};

const StudentLayout = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <div className="relative isolate min-h-screen bg-background">
      <LiveBackground />
      <header className="relative z-[60] border-b border-border/80 bg-background/95 backdrop-blur">
        <div className="section-wrap flex h-16 items-center justify-between gap-4">
          <Link to="/dashboard" className="font-display text-lg font-semibold">CareerSync</Link>

          <nav className="hidden items-center gap-2 md:flex">
            {[
              { to: '/dashboard', label: 'Overview' },
              { to: '/jobs', label: 'Jobs' },
              { to: '/applications', label: 'Applications' },
              { to: '/companies', label: 'Companies' },
            ].map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onMouseEnter={() => prefetchByPath[item.to]?.()}
                className={({ isActive }) =>
                  `rounded-xl px-3 py-2 text-sm transition-transform duration-200 hover:-translate-y-0.5 ${isActive ? 'bg-muted font-semibold text-foreground' : 'text-muted-foreground hover:text-foreground'}`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <NotificationCenter />
            <span className="hidden text-sm text-muted-foreground md:inline">{user?.name}</span>
            <button
              onClick={() => {
                logout();
                navigate('/');
              }}
              className="h-10 w-10 rounded-xl border border-border text-muted-foreground transition-transform duration-200 hover:-translate-y-0.5"
            >
              <LogOut size={16} className="mx-auto" />
            </button>
          </div>
        </div>
      </header>

      <main className="section-wrap relative z-10 py-8">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: 'easeInOut' }}
        >
          <Outlet />
        </motion.div>
      </main>
      <AIRecommendationChat />
    </div>
  );
};

export default StudentLayout;

