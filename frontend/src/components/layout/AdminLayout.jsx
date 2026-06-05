import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Building2, ChevronLeft, ChevronRight, LayoutDashboard, LogOut, Users, BriefcaseBusiness, FileCheck2 } from 'lucide-react';
import { useState } from 'react';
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
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <div className="relative isolate min-h-screen bg-background">
      <LiveBackground />
      <div className="flex min-h-screen">
        <aside className={`border-r border-border bg-card transition-all duration-300 ${collapsed ? 'w-20' : 'w-64'}`}>
          <div className="flex h-16 items-center justify-between px-4">
            <span className={`font-display font-semibold ${collapsed ? 'hidden' : 'inline'}`}>CareerSync</span>
            <button onClick={() => setCollapsed((prev) => !prev)} className="rounded-lg p-2 text-muted-foreground hover:bg-muted" aria-label="Toggle sidebar">
              {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
            </button>
          </div>

          <nav className="space-y-1 px-3 pt-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onMouseEnter={() => prefetchByPath[item.to]?.()}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-transform duration-200 hover:-translate-y-0.5 ${isActive ? 'bg-muted text-foreground' : 'text-muted-foreground hover:bg-muted/70 hover:text-foreground'}`
                  }
                >
                  <Icon size={16} />
                  {!collapsed && <span>{item.label}</span>}
                </NavLink>
              );
            })}
          </nav>
        </aside>

        <div className="relative z-10 flex flex-1 flex-col">
          <header className="border-b border-border bg-background/90 px-4 backdrop-blur sm:px-6">
            <div className="flex h-16 items-center justify-end gap-2">
              <ThemeToggle />
              <NotificationCenter />
              <div className="hidden rounded-xl border border-border bg-card px-3 py-2 text-sm text-muted-foreground md:block">
                {user?.name}
              </div>
              <button
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                className="h-10 w-10 rounded-xl border border-border text-muted-foreground transition-transform duration-200 hover:-translate-y-0.5"
                aria-label="Logout"
              >
                <LogOut size={16} className="mx-auto" />
              </button>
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
