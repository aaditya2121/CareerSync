import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Eye, EyeOff, Sparkles, UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import Input from '../components/ui/Input';

const getPasswordStrength = (password) => {
  if (!password) return { score: 0, label: '', color: '' };
  let score = 0;
  if (password.length >= 6) score++;
  if (password.length >= 10) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  if (score <= 1) return { score, label: 'Weak', color: 'bg-rose-500' };
  if (score <= 3) return { score, label: 'Fair', color: 'bg-amber-500' };
  return { score, label: 'Strong', color: 'bg-emerald-500' };
};

const Register = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { register } = useAuth();
  const navigate = useNavigate();

  const strength = useMemo(() => getPasswordStrength(form.password), [form.password]);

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
      const user = await register(form.name, form.email, form.password, 'student');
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

      <div className="surface mx-auto grid max-w-5xl overflow-hidden shadow-soft lg:grid-cols-[1fr_1.05fr]">
        {/* Left panel */}
        <div className="relative hidden bg-muted/30 p-10 lg:block">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_right,rgba(59,130,246,0.14),transparent_50%)]" />
          <div className="relative">
            <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              <Sparkles size={14} />
              CareerSync
            </p>
            <h2 className="mt-6 font-display text-4xl font-semibold tracking-tight">
              Your career workspace, ready in seconds.
            </h2>
            <p className="mt-4 text-sm leading-7 text-muted-foreground">
              Join thousands of students using CareerSync to discover opportunities and track their placement journey.
            </p>
            <div className="mt-8 space-y-3 text-sm text-muted-foreground">
              {[
                'Discover live job openings from verified companies',
                'AI-powered job matching and career coaching',
                'Real-time application status tracking',
              ].map((item) => (
                <p key={item} className="flex items-center gap-2">
                  <CheckCircle2 size={16} className="flex-shrink-0 text-accent" />
                  {item}
                </p>
              ))}
            </div>
          </div>
        </div>

        {/* Right panel: form */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: 'easeInOut' }}
          className="p-6 sm:p-10"
        >
          <p className="inline-flex items-center gap-2 rounded-full border border-border bg-muted px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            <UserPlus size={13} />
            Join CareerSync
          </p>
          <h1 className="mt-5 font-display text-4xl font-semibold tracking-tight">Create account</h1>
          <p className="mt-3 text-sm text-muted-foreground">Set up your student profile to start exploring opportunities.</p>

          {error ? <p className="mt-5 rounded-xl bg-rose-500/10 px-3 py-2 text-sm text-rose-500">{error}</p> : null}

          <form onSubmit={onSubmit} className="mt-8 space-y-5">
            <Input
              id="name"
              label="Full name"
              value={form.name}
              onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
              placeholder="Your name"
              className="h-12"
            />

            <Input
              id="email"
              type="email"
              label="Email"
              value={form.email}
              onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
              placeholder="you@college.edu"
              className="h-12"
            />

            {/* Password with strength indicator */}
            <div>
              <label htmlFor="password" className="mb-2 block text-sm font-semibold">Password</label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))}
                  className="h-12 w-full rounded-xl border border-border bg-background px-4 pr-11 text-sm outline-none transition focus:border-accent focus-visible:ring-2 focus-visible:ring-accent/30"
                  placeholder="Min. 6 characters"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {form.password ? (
                <div className="mt-2">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <div
                        key={i}
                        className={'h-1 flex-1 rounded-full transition-all duration-300 ' + (i <= strength.score ? strength.color : 'bg-muted')}
                      />
                    ))}
                  </div>
                  <p className={'mt-1 text-xs font-medium ' + (strength.score <= 1 ? 'text-rose-500' : strength.score <= 3 ? 'text-amber-500' : 'text-emerald-500')}>
                    {strength.label}
                  </p>
                </div>
              ) : null}
            </div>

            {/* Confirm password */}
            <div>
              <label htmlFor="confirm" className="mb-2 block text-sm font-semibold">Confirm password</label>
              <div className="relative">
                <input
                  id="confirm"
                  type={showConfirm ? 'text' : 'password'}
                  value={form.confirm}
                  onChange={(event) => setForm((prev) => ({ ...prev, confirm: event.target.value }))}
                  className={'h-12 w-full rounded-xl border bg-background px-4 pr-11 text-sm outline-none transition focus:border-accent focus-visible:ring-2 focus-visible:ring-accent/30 ' + (form.confirm && form.confirm !== form.password ? 'border-rose-500' : 'border-border')}
                  placeholder="Repeat your password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label={showConfirm ? 'Hide password' : 'Show password'}
                >
                  {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {form.confirm && form.confirm !== form.password ? (
                <p className="mt-1.5 text-xs text-rose-500">Passwords do not match</p>
              ) : null}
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

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Already registered?{' '}
            <Link to="/login" className="font-semibold text-foreground transition-colors hover:text-accent">
              Sign in
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default Register;
