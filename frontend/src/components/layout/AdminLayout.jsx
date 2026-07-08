import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Building2, ChevronLeft, ChevronRight, LayoutDashboard, LogOut, Users, BriefcaseBusiness, FileCheck2, Menu, X } from 'lucide-react';
import ThemeToggle from '../ThemeToggle';
import { useAuth } from '../../context/AuthContext';
import NotificationCenter from '../ui/NotificationCenter';
import LiveBackground from '../ui/LiveBackground';

const navItems = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard },
  { to: '/admin/companies', label: 'Companies', icon: Building2 },
  { to: '/admin/jobs', label: 'Jobs', icon: BriefcaseBusiness },
  { to: '/admin/applications', label: 'Applications', icon: FileCheck2 },
  { to: '/admin/students', label: 'Students', icon: Users },
];

const prefetchByPath = {
  '/admin': () => import('../../pages/admin/AdminDashboard'),
  '/admin/companies': () => import('../../pages/admin/ManageCompanies'),
  '/admin/jobs': () => import('../../pages/admin/ManageJobs'),
  '/admin/applications': () => import('../../pages/admin/ManageApplications'),
  '/admin/students': () => import('../../pages/admin/ViewStudents'),
};

const AdminLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const sidebarContent = (isMobile = false) => (
    <nav className="space-y-1 px-3 pt-2">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/admin'}
            onMouseEnter={() => prefetchByPath[item.to]?.()}
            onClick={() => isMobile && setMobileOpen(false)}
            className={({ isActive }) =>
              'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ' +
              (isActive
                ? 'bg-accent/10 text-accent'
                : 'text-muted-foreground hover:bg-muted/70 hover:text-foreground')
            }
          >
            <Icon size={18} />
            {(isMobile || !collapsed) && <span>{item.label}</span>}
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="relative isolate min-h-screen bg-background">
      <LiveBackground />
      <div className="flex min-h-screen">
        {/* Desktop sidebar */}
        <aside
          className={'hidden border-r border-border bg-card/80 backdrop-blur-sm transition-all duration-300 md:block ' + (collapsed ? 'w-20' : 'w-64')}
        >
          <div className="flex h-16 items-center justify-between px-4">
            <span className={'font-display font-semibold transition-opacity ' + (collapsed ? 'opacity-0 w-0' : 'opacity-100')}>
              CareerSync
            </span>
            <button
              onClick={() => setCollapsed((prev) => !prev)}
              className="rounded-lg p-2 text-muted-foreground hover:bg-muted"
              aria-label="Toggle sidebar"
            >
              {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
            </button>
          </div>
          {sidebarContent(false)}
        </aside>

        {/* Mobile sidebar overlay */}
        <AnimatePresence>
          {mobileOpen ? (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm md:hidden"
                onClick={() => setMobileOpen(false)}
              />
              <motion.aside
                initial={{ x: -280 }}
                animate={{ x: 0 }}
                exit={{ x: -280 }}
                transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
                className="fixed inset-y-0 left-0 z-50 w-72 border-r border-border bg-card md:hidden"
              >
                <div className="flex h-16 items-center justify-between px-4">
                  <span className="font-display font-semibold">CareerSync</span>
                  <button
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg p-2 text-muted-foreground hover:bg-muted"
                    aria-label="Close sidebar"
                  >
                    <X size={18} />
                  </button>
                </div>
                {sidebarContent(true)}
              </motion.aside>
            </>
          ) : null}
        </AnimatePresence>

        <div className="relative z-10 flex flex-1 flex-col">
          <header className="border-b border-border bg-background/90 px-4 backdrop-blur-md sm:px-6">
            <div className="flex h-16 items-center justify-between gap-2">
              {/* Mobile menu trigger */}
              <button
                onClick={() => setMobileOpen(true)}
                className="rounded-xl border border-border p-2 text-muted-foreground md:hidden"
                aria-label="Open sidebar"
              >
                <Menu size={18} />
              </button>

              {/* Breadcrumb */}
              <div className="hidden text-sm text-muted-foreground md:block">
                {navItems.find((item) => item.to === location.pathname)?.label || 'Admin'}
              </div>

              <div className="flex items-center gap-2">
                <ThemeToggle />
                <NotificationCenter />
                <div className="hidden rounded-xl border border-border bg-card px-3 py-2 text-sm text-muted-foreground lg:block">
                  {user?.name}
                </div>
                <button
                  onClick={handleLogout}
                  className="h-10 w-10 rounded-xl border border-border text-muted-foreground transition-transform duration-200 hover:-translate-y-0.5"
                  aria-label="Logout"
                >
                  <LogOut size={16} className="mx-auto" />
                </button>
              </div>
            </div>
          </header>

          <main className="flex-1 px-4 py-8 sm:px-6 lg:px-8">
            <motion.div
              key={location.pathname + location.search}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
            >
              <Outlet />
            </motion.div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;
