import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Eye, EyeOff, Shield, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import Input from '../components/ui/Input';

const Login = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || null;

  const onSubmit = async (event) => {
    event.preventDefault();

    if (!form.email || !form.password) {
      setError('Please fill in all fields.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const user = await login(form.email, form.password);
      toast.success('Welcome back, ' + user.name);
      navigate(from || (user.role === 'admin' ? '/admin' : '/dashboard'), { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to sign in.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="section-wrap relative py-12 sm:py-16">
      <div className="pointer-events-none absolute inset-0 -z-10 opacity-50">
        <div className="absolute left-10 top-12 h-48 w-48 rounded-full bg-accent/20 blur-3xl" />
        <div className="absolute right-12 bottom-16 h-56 w-56 rounded-full bg-slate-400/20 blur-3xl" />
      </div>

      <div className="surface mx-auto grid max-w-5xl overflow-hidden shadow-soft lg:grid-cols-[1.05fr_1fr]">
        <div className="relative hidden bg-muted/30 p-10 lg:block">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(59,130,246,0.16),transparent_45%)]" />
          <div className="relative">
            <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              <Sparkles size={14} />
              CareerSync
            </p>
            <h2 className="mt-6 font-display text-4xl font-semibold tracking-tight">Placement operations, beautifully organized.</h2>
            <p className="mt-4 text-sm leading-7 text-muted-foreground">
              Keep teams aligned with a calm interface, clean workflows, and dependable visibility.
            </p>

            <div className="mt-8 space-y-3 text-sm text-muted-foreground">
              {[
                'One dashboard for admins and students',
                'Live updates for openings and outcomes',
                'Structured, distraction-free workflows',
              ].map((item) => (
                <p key={item} className="flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-accent" />
                  {item}
                </p>
              ))}
            </div>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: 'easeInOut' }}
          className="p-6 sm:p-10"
        >
          <h1 className="font-display text-4xl font-semibold tracking-tight">Sign in</h1>
          <p className="mt-3 text-sm text-muted-foreground">Continue to your CareerSync workspace.</p>

          {error ? <p className="mt-5 rounded-xl bg-rose-500/10 px-3 py-2 text-sm text-rose-500">{error}</p> : null}

          <form onSubmit={onSubmit} className="mt-8 space-y-5">
            <Input
              id="email"
              type="email"
              label="Email"
              value={form.email}
              onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
              placeholder="you@college.edu"
              className="h-12"
            />

            <div>
              <label htmlFor="password" className="mb-2 block text-sm font-semibold">Password</label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))}
                  className="h-12 w-full rounded-xl border border-border bg-background px-4 pr-11 text-sm outline-none transition focus:border-accent focus-visible:ring-2 focus-visible:ring-accent/30"
                  placeholder="Enter password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.2, ease: 'easeInOut' }}
              disabled={loading}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-accent text-sm font-semibold text-accent-foreground disabled:opacity-60"
            >
              {loading ? 'Signing in...' : 'Sign In'}
              {!loading ? <ArrowRight size={16} /> : null}
            </motion.button>
          </form>

          <div className="mt-6 rounded-xl border border-border bg-muted/40 p-3 text-xs text-muted-foreground">
            <p className="inline-flex items-center gap-2">
              <Shield size={14} className="text-accent" />
              Secure role-based access with protected routes.
            </p>
          </div>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            No account?{' '}
            <Link to="/register" className="font-semibold text-foreground hover:text-accent transition-colors">
              Create one
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
