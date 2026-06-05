import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, BarChart3, BriefcaseBusiness, Building2, CheckCircle2, GraduationCap, ShieldCheck, Sparkles } from 'lucide-react';
import useCountUp from '../hooks/useCountUp';

const companies = ['Google', 'Microsoft', 'Amazon', 'Adobe', 'IBM', 'Infosys'];

const featureItems = [
  {
    title: 'Admin Command Center',
    description: 'Post roles, run bulk updates, and move candidates through stages with complete timeline visibility.',
    icon: ShieldCheck,
  },
  {
    title: 'Student Hiring Workspace',
    description: 'Discover company-backed openings, compare fit, and apply without leaving context.',
    icon: GraduationCap,
  },
  {
    title: 'Live Hiring Graph',
    description: 'Real-time jobs, activity updates, and stage movement synced across every screen.',
    icon: BriefcaseBusiness,
  },
  {
    title: 'Placement Intelligence',
    description: 'Track funnel health from opening to offer with focused analytics built for TPO teams.',
    icon: BarChart3,
  },
];

const stats = [
  { label: 'Active students', value: 4200, suffix: '+' },
  { label: 'Hiring companies', value: 190, suffix: '+' },
  { label: 'Offer conversion', value: 34, suffix: '%' },
  { label: 'On-time closures', value: 96, suffix: '%' },
];

const process = [
  {
    step: '01',
    title: 'Source and publish openings',
    text: 'Ingest live roles from verified companies and push clean postings to student feeds.',
  },
  {
    step: '02',
    title: 'Track every application stage',
    text: 'Applied, shortlisted, interview, selected, rejected with notes and full history.',
  },
  {
    step: '03',
    title: 'Close the loop with insights',
    text: 'Measure response speed, pipeline bottlenecks, and conversion quality per company.',
  },
];

const liveUpdates = [
  { text: 'Adobe opened Frontend Engineer', time: '2m ago' },
  { text: 'Google moved 8 candidates to Interview', time: '5m ago' },
  { text: 'Amazon posted Operations Analyst', time: '12m ago' },
  { text: 'IBM closed role after final shortlist', time: '21m ago' },
];

const Stat = ({ label, value, suffix }) => {
  const count = useCountUp(value, 1000);
  return (
    <article className="surface p-6">
      <p className="font-display text-3xl font-semibold tracking-tight">
        {count}
        {suffix}
      </p>
      <p className="mt-2 text-sm text-muted-foreground">{label}</p>
    </article>
  );
};

const LandingPage = () => {
  return (
    <div className="pb-20">
      <section className="section-wrap pt-20 sm:pt-28">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: 'easeInOut' }}
          className="mx-auto max-w-4xl text-center"
        >
          <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card/85 px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground backdrop-blur">
            <Sparkles size={14} className="text-accent" />
            Modern Placement Platform
          </p>

          <h1 className="text-balance font-display text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
            From hiring signal to final offer,
            <span className="text-accent"> in one calm workflow.</span>
          </h1>

          <p className="mx-auto mt-6 max-w-3xl text-base leading-7 text-muted-foreground sm:text-lg">
            CareerSync gives students and placement teams a premium workspace for live openings, application movement, and company-level clarity.
            No clutter, no guesswork, just execution.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link to="/register" className="inline-flex items-center gap-2 rounded-xl bg-accent px-6 py-3 text-sm font-semibold text-accent-foreground">
              Create Workspace
              <ArrowRight size={16} />
            </Link>
            <Link to="/login" className="rounded-xl border border-border bg-card/70 px-6 py-3 text-sm font-semibold backdrop-blur">
              Explore Dashboard
            </Link>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1 rounded-full border border-border bg-card/65 px-3 py-1.5"><CheckCircle2 size={13} className="text-emerald-500" /> Live company profiles</span>
            <span className="inline-flex items-center gap-1 rounded-full border border-border bg-card/65 px-3 py-1.5"><CheckCircle2 size={13} className="text-emerald-500" /> Timeline-based decisions</span>
            <span className="inline-flex items-center gap-1 rounded-full border border-border bg-card/65 px-3 py-1.5"><CheckCircle2 size={13} className="text-emerald-500" /> Notifications that matter</span>
          </div>
        </motion.div>
      </section>

      <section className="section-wrap mt-16">
        <div className="surface p-4">
          <div className="grid gap-3 text-center sm:grid-cols-3 lg:grid-cols-6">
            {companies.map((company, index) => (
              <motion.div
                key={company}
                initial={{ opacity: 0, y: 8 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.24, delay: index * 0.04, ease: 'easeInOut' }}
                className="rounded-xl border border-border bg-muted/30 px-3 py-3 text-sm font-medium"
              >
                {company}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-wrap mt-20 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {featureItems.map((feature, index) => {
          const Icon = feature.icon;
          return (
            <motion.article
              key={feature.title}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.3, delay: index * 0.06, ease: 'easeInOut' }}
              whileHover={{ y: -4 }}
              className="surface p-6"
            >
              <span className="mb-4 inline-flex rounded-xl bg-accent/10 p-2 text-accent">
                <Icon size={18} />
              </span>
              <h3 className="font-display text-lg font-semibold">{feature.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{feature.description}</p>
            </motion.article>
          );
        })}
      </section>

      <section className="section-wrap mt-20">
        <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr]">
          <motion.article
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.35, ease: 'easeInOut' }}
            className="surface p-6 sm:p-8"
          >
            <p className="inline-flex items-center gap-2 rounded-full bg-accent/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-accent">
              <Building2 size={13} />
              Product Preview
            </p>
            <h2 className="mt-4 font-display text-3xl font-semibold tracking-tight">A real placement cockpit, not a template.</h2>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">
              Monitor live openings, application stages, and recruiter activity in a single interface that stays fast and structured as volume grows.
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {[
                { label: 'Live roles', value: '148' },
                { label: 'Applications today', value: '426' },
                { label: 'Interviews this week', value: '73' },
              ].map((item) => (
                <div key={item.label} className="rounded-xl border border-border bg-muted/35 p-4">
                  <p className="text-xs text-muted-foreground">{item.label}</p>
                  <p className="mt-2 font-display text-2xl font-semibold tracking-tight">{item.value}</p>
                </div>
              ))}
            </div>
          </motion.article>

          <motion.article
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.35, delay: 0.08, ease: 'easeInOut' }}
            className="surface p-6"
          >
            <h3 className="font-display text-xl font-semibold">Live Activity</h3>
            <p className="mt-1 text-sm text-muted-foreground">Events moving right now across your workspace.</p>
            <div className="mt-5 space-y-3">
              {liveUpdates.map((item, index) => (
                <motion.div
                  key={item.text}
                  initial={{ opacity: 0, x: 10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.25, delay: 0.05 * index, ease: 'easeInOut' }}
                  className="rounded-xl border border-border bg-muted/35 px-3 py-3"
                >
                  <p className="text-sm font-medium">{item.text}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{item.time}</p>
                </motion.div>
              ))}
            </div>
          </motion.article>
        </div>
      </section>

      <section className="section-wrap mt-20">
        <div className="surface p-6 sm:p-8">
          <h2 className="font-display text-2xl font-semibold tracking-tight">How teams run hiring with CareerSync</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {process.map((item, index) => (
              <motion.article
                key={item.step}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.28, delay: index * 0.06, ease: 'easeInOut' }}
                className="rounded-xl border border-border bg-muted/25 p-4"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">Step {item.step}</p>
                <p className="mt-2 text-base font-semibold">{item.title}</p>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.text}</p>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      <section className="section-wrap mt-20 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Stat key={stat.label} {...stat} />
        ))}
      </section>

      <section className="section-wrap mt-20">
        <div className="surface p-10 text-center sm:p-14">
          <h2 className="font-display text-3xl font-semibold tracking-tight">Give your placement process a world-class operating layer.</h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">
            Start with live jobs, stage timelines, and actionable notifications so students and admins stay aligned every day.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link to="/register" className="rounded-xl bg-accent px-6 py-3 text-sm font-semibold text-accent-foreground">Start Free</Link>
            <Link to="/login" className="rounded-xl border border-border bg-card px-6 py-3 text-sm font-semibold">Sign In</Link>
          </div>
        </div>
      </section>

      <footer className="section-wrap mt-16 border-t border-border pt-8">
        <div className="flex flex-col gap-3 pb-4 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>CareerSync</p>
          <p>Placement ops for modern campuses</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
