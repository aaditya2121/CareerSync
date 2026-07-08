import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { BriefcaseBusiness, Menu, X } from 'lucide-react';
import ThemeToggle from '../ThemeToggle';
import { useAuth } from '../../context/AuthContext';

const linkBase = 'rounded-xl px-3 py-2 text-sm font-medium transition-colors';

const PublicNavbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const onAuthPage = location.pathname === '/login' || location.pathname === '/register';

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileOpen(false);
  };

  return (
    <motion.header
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="sticky top-0 z-40 border-b border-border/80 bg-background/90 backdrop-blur-md"
    >
      <div className="section-wrap flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent/10 text-accent">
            <BriefcaseBusiness size={18} />
          </span>
          <span className="font-display text-lg font-semibold tracking-tight">CareerSync</span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden items-center gap-3 md:flex">
          <ThemeToggle />
          {user ? (
            <>
              <NavLink
                to={user.role === 'admin' ? '/admin' : '/dashboard'}
                className={({ isActive }) =>
                  linkBase + ' ' + (isActive ? 'bg-muted text-foreground' : 'text-muted-foreground hover:text-foreground')
                }
              >
                Dashboard
              </NavLink>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.2, ease: 'easeInOut' }}
                onClick={handleLogout}
                className="rounded-xl border border-border px-4 py-2 text-sm font-medium"
              >
                Logout
              </motion.button>
            </>
          ) : onAuthPage ? (
            <NavLink
              to={location.pathname === '/login' ? '/register' : '/login'}
              className="rounded-xl border border-border px-4 py-2 text-sm font-semibold"
            >
              {location.pathname === '/login' ? 'Create Account' : 'Sign In'}
            </NavLink>
          ) : (
            <>
              <NavLink to="/login" className="rounded-xl px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground">
                Sign In
              </NavLink>
              <NavLink
                to="/register"
                className="rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground"
              >
                Get Started
              </NavLink>
            </>
          )}
        </div>

        {/* Mobile hamburger */}
        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            onClick={() => setMobileOpen((prev) => !prev)}
            className="rounded-xl border border-border p-2 text-muted-foreground"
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
              {user ? (
                <>
                  <NavLink
                    to={user.role === 'admin' ? '/admin' : '/dashboard'}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      linkBase + ' ' + (isActive ? 'bg-muted text-foreground' : 'text-muted-foreground')
                    }
                  >
                    Dashboard
                  </NavLink>
                  <button
                    onClick={handleLogout}
                    className="rounded-xl px-3 py-2 text-left text-sm font-medium text-muted-foreground hover:text-foreground"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <NavLink to="/login" onClick={() => setMobileOpen(false)} className={linkBase + ' text-muted-foreground'}>
                    Sign In
                  </NavLink>
                  <NavLink
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl bg-accent px-3 py-2 text-center text-sm font-semibold text-accent-foreground"
                  >
                    Get Started
                  </NavLink>
                </>
              )}
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.header>
  );
};

export default PublicNavbar;
