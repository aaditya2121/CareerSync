import { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { LogOut, Menu, X } from 'lucide-react';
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

const navItems = [
  { to: '/dashboard', label: 'Overview' },
  { to: '/jobs', label: 'Jobs' },
  { to: '/applications', label: 'Applications' },
  { to: '/companies', label: 'Companies' },
  { to: '/dashboard?tab=bookmarks', label: 'Bookmarks' },
];

const StudentLayout = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (item) => {
    const toPath = item.to.split('?')[0];
    const toSearch = item.to.includes('?') ? '?' + item.to.split('?')[1] : '';
    if (toSearch) {
      return location.pathname === toPath && location.search === toSearch;
    }
    return location.pathname === toPath && location.search !== '?tab=bookmarks';
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileOpen(false);
  };

  return (
    <div className="relative isolate min-h-screen bg-background">
      <LiveBackground />
      <header className="relative z-[60] border-b border-border/80 bg-background/95 backdrop-blur-md">
        <div className="section-wrap flex h-16 items-center justify-between gap-4">
          <Link to="/dashboard" className="font-display text-lg font-semibold">CareerSync</Link>

          {/* Desktop nav */}
          <nav className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => {
              const toPath = item.to.split('?')[0];
              const active = isActive(item);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onMouseEnter={() => prefetchByPath[toPath]?.()}
                  className={'relative rounded-xl px-3 py-2 text-sm transition-all duration-200 hover:-translate-y-0.5 ' + (active ? 'font-semibold text-foreground' : 'text-muted-foreground hover:text-foreground')}
                >
                  {item.label}
                  {active ? (
                    <motion.span
                      layoutId="student-nav-indicator"
                      className="absolute inset-x-1 -bottom-[13px] h-0.5 rounded-full bg-accent"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  ) : null}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <NotificationCenter />
            <span className="hidden text-sm text-muted-foreground lg:inline">{user?.name}</span>
            <button
              onClick={handleLogout}
              className="hidden h-10 w-10 items-center justify-center rounded-xl border border-border text-muted-foreground transition-transform duration-200 hover:-translate-y-0.5 md:inline-flex"
              aria-label="Logout"
            >
              <LogOut size={16} />
            </button>

            {/* Mobile hamburger */}
            <button
              onClick={() => setMobileOpen((prev) => !prev)}
              className="rounded-xl border border-border p-2 text-muted-foreground md:hidden"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile drawer */}
        <AnimatePresence>
          {mobileOpen ? (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25, ease: 'easeInOut' }}
              className="overflow-hidden border-t border-border md:hidden"
            >
              <nav className="flex flex-col gap-1 p-4">
                {navItems.map((item) => {
                  const active = isActive(item);
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className={'rounded-xl px-3 py-2.5 text-sm font-medium ' + (active ? 'bg-muted text-foreground' : 'text-muted-foreground')}
                    >
                      {item.label}
                    </Link>
                  );
                })}
                <button
                  onClick={handleLogout}
                  className="rounded-xl px-3 py-2.5 text-left text-sm font-medium text-muted-foreground hover:text-foreground"
                >
                  Logout
                </button>
              </nav>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </header>

      <main className="section-wrap relative z-10 py-8">
        <motion.div
          key={location.pathname + location.search}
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
