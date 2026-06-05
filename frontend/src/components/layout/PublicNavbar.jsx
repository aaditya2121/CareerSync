import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BriefcaseBusiness } from 'lucide-react';
import ThemeToggle from '../ThemeToggle';
import { useAuth } from '../../context/AuthContext';

const linkBase = 'rounded-xl px-3 py-2 text-sm font-medium transition-colors';

const PublicNavbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const onAuthPage = location.pathname === '/login' || location.pathname === '/register';

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <motion.header
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="sticky top-0 z-40 border-b border-border/80 bg-background/90 backdrop-blur"
    >
      <div className="section-wrap flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent/10 text-accent">
            <BriefcaseBusiness size={18} />
          </span>
          <span className="font-display text-lg font-semibold tracking-tight">CareerSync</span>
        </Link>

        <div className="flex items-center gap-3">
          <ThemeToggle />

          {user ? (
            <>
              <NavLink
                to={user.role === 'admin' ? '/admin' : '/dashboard'}
                className={({ isActive }) =>
                  `${linkBase} ${isActive ? 'bg-muted text-foreground' : 'text-muted-foreground hover:text-foreground'}`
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
      </div>
    </motion.header>
  );
};

export default PublicNavbar;
