import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', role: 'student' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { register } = useAuth();
  const navigate = useNavigate();

  const onSubmit = async (event) => {
    event.preventDefault();

    if (!form.name || !form.email || !form.password) {
      setError('Please fill in all required fields.');
      return;
    }

    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (form.password !== form.confirm) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const user = await register(form.name, form.email, form.password, form.role);
      toast.success('Account created successfully');
      navigate(user.role === 'admin' ? '/admin' : '/dashboard', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to create account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="section-wrap relative py-12 sm:py-16">
      <div className="pointer-events-none absolute inset-0 -z-10 opacity-50">
        <div className="absolute right-10 top-12 h-52 w-52 rounded-full bg-accent/20 blur-3xl" />
        <div className="absolute left-12 bottom-16 h-56 w-56 rounded-full bg-slate-400/20 blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        className="surface mx-auto max-w-2xl p-6 shadow-soft sm:p-10"
      >
        <p className="inline-flex items-center gap-2 rounded-full border border-border bg-muted px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          <UserPlus size={14} />
          Join CareerSync
        </p>
        <h1 className="mt-5 font-display text-4xl font-semibold tracking-tight">Create account</h1>
        <p className="mt-3 text-sm text-muted-foreground">Set up your profile to start managing placements.</p>

        {error ? <p className="mt-5 rounded-xl bg-rose-500/10 px-3 py-2 text-sm text-rose-500">{error}</p> : null}

        <form onSubmit={onSubmit} className="mt-8 space-y-5">
          <div>
            <label className="mb-2 block text-sm font-semibold">Full name</label>
            <input
              value={form.name}
              onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
              className="h-12 w-full rounded-xl border border-border bg-background px-4 text-sm outline-none transition focus:border-accent"
              placeholder="Your name"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
              className="h-12 w-full rounded-xl border border-border bg-background px-4 text-sm outline-none transition focus:border-accent"
              placeholder="you@college.edu"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold">Password</label>
              <input
                type="password"
                value={form.password}
                onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))}
                className="h-12 w-full rounded-xl border border-border bg-background px-4 text-sm outline-none transition focus:border-accent"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold">Confirm password</label>
              <input
                type="password"
                value={form.confirm}
                onChange={(event) => setForm((prev) => ({ ...prev, confirm: event.target.value }))}
                className="h-12 w-full rounded-xl border border-border bg-background px-4 text-sm outline-none transition focus:border-accent"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">Account type</label>
            <select
              value={form.role}
              onChange={(event) => setForm((prev) => ({ ...prev, role: event.target.value }))}
              className="h-12 w-full rounded-xl border border-border bg-background px-4 text-sm outline-none transition focus:border-accent"
            >
              <option value="student">Student</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            disabled={loading}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-accent text-sm font-semibold text-accent-foreground disabled:opacity-60"
          >
            {loading ? 'Creating...' : 'Create Account'}
            {!loading ? <ArrowRight size={16} /> : null}
          </motion.button>
        </form>

        <div className="mt-6 rounded-xl border border-border bg-muted/40 p-3 text-xs text-muted-foreground">
          <p className="inline-flex items-center gap-2">
            <CheckCircle2 size={14} className="text-accent" />
            You can switch between dark and light themes from the top bar.
          </p>
        </div>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-foreground">
            Sign in
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Register;
