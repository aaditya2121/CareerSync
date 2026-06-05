import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [menuOpen, setMenuOpen] = useState(false);

    const handleLogout = () => {
        logout();
        toast.success('Logged out successfully');
        navigate('/login');
    };

    const isActive = (path) => location.pathname === path;

    const studentLinks = [
        { to: '/dashboard', label: 'Dashboard' },
        { to: '/jobs', label: 'Job Listings' },
        { to: '/applications', label: 'My Applications' },
    ];

    const adminLinks = [
        { to: '/admin', label: 'Dashboard' },
        { to: '/admin/jobs', label: 'Manage Jobs' },
        { to: '/admin/applications', label: 'Applications' },
        { to: '/admin/students', label: 'Students' },
    ];

    const links = user?.role === 'admin' ? adminLinks : studentLinks;

    return (
        <nav style={{
            background: 'rgba(26,26,46,0.95)',
            backdropFilter: 'blur(12px)',
            borderBottom: '1px solid rgba(255,255,255,0.08)',
            position: 'sticky',
            top: 0,
            zIndex: 100,
            height: '64px',
        }}>
            <div style={{
                maxWidth: '1200px', margin: '0 auto',
                padding: '0 1.5rem', height: '100%',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            }}>
                {/* Logo */}
                <Link to={user?.role === 'admin' ? '/admin' : '/dashboard'} style={{
                    display: 'flex', alignItems: 'center', gap: '0.6rem',
                    textDecoration: 'none', fontWeight: 800, fontSize: '1.2rem',
                }}>
                    <span style={{
                        width: '36px', height: '36px', borderRadius: '10px',
                        background: 'linear-gradient(135deg, #6366f1, #06b6d4)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '1.1rem', flexShrink: 0,
                    }}>🎓</span>
                    <span className="gradient-text">CareerSync</span>
                </Link>

                {/* Desktop links */}
                {user && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }} className="nav-links">
                        {links.map((link) => (
                            <Link
                                key={link.to}
                                to={link.to}
                                style={{
                                    padding: '0.5rem 0.9rem',
                                    borderRadius: '8px',
                                    textDecoration: 'none',
                                    fontSize: '0.9rem',
                                    fontWeight: isActive(link.to) ? 600 : 400,
                                    color: isActive(link.to) ? 'var(--primary-light)' : 'var(--text-secondary)',
                                    background: isActive(link.to) ? 'rgba(99,102,241,0.12)' : 'transparent',
                                    transition: 'all 0.2s',
                                }}
                            >
                                {link.label}
                            </Link>
                        ))}
                    </div>
                )}

                {/* Right side */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                    {user ? (
                        <>
                            {/* User chip */}
                            <div style={{
                                display: 'flex', alignItems: 'center', gap: '0.5rem',
                                background: 'rgba(255,255,255,0.05)',
                                border: '1px solid rgba(255,255,255,0.08)',
                                borderRadius: '99px', padding: '0.3rem 0.8rem 0.3rem 0.4rem',
                            }}>
                                <div style={{
                                    width: '28px', height: '28px', borderRadius: '50%',
                                    background: 'linear-gradient(135deg, #6366f1, #06b6d4)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    fontSize: '0.75rem', fontWeight: 700, color: 'white',
                                }}>
                                    {user.name?.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <div style={{ fontSize: '0.82rem', fontWeight: 600, lineHeight: 1.2 }}>{user.name}</div>
                                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', lineHeight: 1 }}>
                                        {user.role === 'admin' ? '🔑 Admin' : '🎓 Student'}
                                    </div>
                                </div>
                            </div>
                            <button
                                onClick={handleLogout}
                                className="btn btn-secondary btn-sm"
                                id="logout-btn"
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="btn btn-secondary btn-sm">Login</Link>
                            <Link to="/register" className="btn btn-primary btn-sm">Register</Link>
                        </>
                    )}
                </div>
            </div>

            <style>{`
        @media (max-width: 768px) {
          .nav-links { display: none !important; }
        }
      `}</style>
        </nav>
    );
};

export default Navbar;
