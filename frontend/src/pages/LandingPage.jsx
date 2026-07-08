import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BarChart3,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  ChevronDown,
  GraduationCap,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Star,
  Zap,
} from 'lucide-react';
import useCountUp from '../hooks/useCountUp';
import CompanyAvatar from '../components/ui/CompanyAvatar';

const companies = [
  { name: 'Google', domain: 'google.com' },
  { name: 'Microsoft', domain: 'microsoft.com' },
  { name: 'Amazon', domain: 'amazon.com' },
  { name: 'Adobe', domain: 'adobe.com' },
  { name: 'IBM', domain: 'ibm.com' },
  { name: 'Infosys', domain: 'infosys.com' },
];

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

const testimonials = [
  {
    name: 'Priya Sharma',
    role: 'Placement Officer, NIT Surathkal',
    quote: 'CareerSync reduced our pipeline management time by 60%. The real-time dashboard is a game changer.',
    rating: 5,
  },
  {
    name: 'Arjun Mehta',
    role: 'Final Year CSE Student',
    quote: 'I could track all my applications in one place. The AI coach helped me find roles I had missed.',
    rating: 5,
  },
  {
    name: 'Dr. Rekha Nair',
    role: 'Dean, VIT Vellore',
    quote: 'The admin tools gave us complete visibility into company-wise conversion rates and bottlenecks.',
    rating: 5,
  },
];

const faqs = [
  {
    q: 'Is CareerSync free for students?',
    a: 'Yes, students get free access to job discovery, applications, bookmarks, and the AI Coach through their campus placement cell.',
  },
  {
    q: 'How does the AI Coach work?',
    a: 'The AI Coach analyzes your profile and application data to recommend matching jobs and provide personalized career guidance using secure backend intelligence.',
  },
  {
    q: 'Can admins manage multiple drives simultaneously?',
    a: 'Absolutely. The admin dashboard supports bulk operations, segment-based filtering, and timeline-tracked status transitions across all active drives.',
  },
  {
    q: 'Is my data secure?',
    a: 'All data is encrypted and stored securely. Role-based access ensures students and admins only see what they are authorized to view.',
  },
];

const Stat = ({ label, value, suffix }) => {
  const count = useCountUp(value, 1000);
  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="surface p-6"
    >
      <p className="font-display text-3xl font-semibold tracking-tight">
        {count}
        {suffix}
      </p>
      <p className="mt-2 text-sm text-muted-foreground">{label}</p>
    </motion.article>
  );
};

const FAQItem = ({ item }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-border">
      <button
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between py-4 text-left text-sm font-semibold"
      >
        {item.q}
        <ChevronDown
          size={16}
          className={'text-muted-foreground transition-transform duration-200 ' + (open ? 'rotate-180' : '')}
        />
      </button>
      <motion.div
        initial={false}
        animate={{ height: open ? 'auto' : 0, opacity: open ? 1 : 0 }}
        transition={{ duration: 0.25, ease: 'easeInOut' }}
        className="overflow-hidden"
      >
        <p className="pb-4 text-sm leading-6 text-muted-foreground">{item.a}</p>
      </motion.div>
    </div>
  );
};

const LandingPage = () => {
  return (
    <div className="pb-20">
      {/* Hero */}
      <section className="section-wrap pt-20 sm:pt-28">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: 'easeInOut' }}
          className="mx-auto max-w-4xl text-center"
        >
          <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card/85 px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground backdrop-blur">
            <Sparkles size={14} className="text-accent" />
            AI-Powered Placement Management Platform
          </p>

          <h1 className="text-balance font-display text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
            From hiring signal to final offer,
            <span className="gradient-text"> in one calm workflow.</span>
          </h1>

          <p className="mx-auto mt-6 max-w-3xl text-base leading-7 text-muted-foreground sm:text-lg">
            CareerSync gives students and placement teams a premium workspace for live openings, application movement, and company-level clarity.
            No clutter, no guesswork, just execution.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link to="/register" className="group inline-flex items-center gap-2 rounded-xl bg-accent px-6 py-3 text-sm font-semibold text-accent-foreground transition-transform hover:-translate-y-0.5">
              Create Workspace
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link to="/login" className="rounded-xl border border-border bg-card/70 px-6 py-3 text-sm font-semibold backdrop-blur transition-transform hover:-translate-y-0.5">
              Explore Dashboard
            </Link>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-3 text-xs text-muted-foreground">
            {['Live company profiles', 'Timeline-based decisions', 'Notifications that matter'].map((item) => (
              <span key={item} className="inline-flex items-center gap-1 rounded-full border border-border bg-card/65 px-3 py-1.5">
                <CheckCircle2 size={13} className="text-emerald-500" />
                {item}
              </span>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Trusted companies */}
      <section className="section-wrap mt-16">
        <p className="mb-4 text-center text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Trusted by leading recruiters</p>
        <div className="surface p-4">
          <div className="grid gap-3 text-center sm:grid-cols-3 lg:grid-cols-6">
            {companies.map((company, index) => (
              <motion.div
                key={company.name}
                initial={{ opacity: 0, y: 8 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.24, delay: index * 0.04, ease: 'easeInOut' }}
                className="flex items-center justify-center gap-2.5 rounded-xl border border-border bg-muted/30 px-3 py-3 text-sm font-medium"
              >
                <CompanyAvatar companyName={company.name} domain={company.domain} size="sm" />
                {company.name}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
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
              <span className="mb-4 inline-flex rounded-xl bg-accent/10 p-2.5 text-accent">
                <Icon size={20} />
              </span>
              <h3 className="font-display text-lg font-semibold">{feature.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{feature.description}</p>
            </motion.article>
          );
        })}
      </section>

      {/* AI Features Section */}
      <section className="section-wrap mt-20">
        <div className="surface overflow-hidden">
          <div className="grid lg:grid-cols-2">
            <div className="p-8 lg:p-10">
              <p className="inline-flex items-center gap-2 rounded-full bg-accent/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-accent">
                <Sparkles size={13} />
                AI-Powered
              </p>
              <h2 className="mt-4 font-display text-3xl font-semibold tracking-tight">Intelligence built into every interaction</h2>
              <p className="mt-3 max-w-lg text-sm leading-7 text-muted-foreground">
                Our AI Coach analyzes your skills, application history, and job market data to deliver personalized recommendations and career guidance.
              </p>
              <div className="mt-6 space-y-4">
                {[
                  { icon: Zap, title: 'Smart Job Matching', desc: 'AI-powered skill matching scores every opportunity against your profile.' },
                  { icon: MessageSquare, title: 'AI Career Coach', desc: 'Get instant answers about applications, deadlines, and career strategy.' },
                  { icon: BarChart3, title: 'Placement Analytics', desc: 'Real-time insights into hiring trends, conversion rates, and pipeline health.' },
                ].map((item) => (
                  <div key={item.title} className="flex gap-3">
                    <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent">
                      <item.icon size={18} />
                    </span>
                    <div>
                      <p className="text-sm font-semibold">{item.title}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="border-t border-border bg-muted/20 p-8 lg:border-l lg:border-t-0 lg:p-10">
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
                    className="rounded-xl border border-border bg-card px-3 py-3"
                  >
                    <p className="text-sm font-medium">{item.text}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{item.time}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dashboard Preview */}
      <section className="section-wrap mt-20">
        <motion.div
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
        </motion.div>
      </section>

      {/* How it works */}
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
                className="rounded-xl border border-border bg-muted/25 p-5"
              >
                <p className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent/10 text-xs font-bold text-accent">{item.step}</p>
                <p className="mt-3 text-base font-semibold">{item.title}</p>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.text}</p>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="section-wrap mt-20 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Stat key={stat.label} {...stat} />
        ))}
      </section>

      {/* Testimonials */}
      <section className="section-wrap mt-20">
        <div className="text-center">
          <h2 className="font-display text-2xl font-semibold tracking-tight">What our users say</h2>
          <p className="mt-2 text-sm text-muted-foreground">Trusted by placement cells and students across top institutions.</p>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {testimonials.map((t, index) => (
            <motion.article
              key={t.name}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.3, delay: index * 0.06, ease: 'easeInOut' }}
              className="surface p-6"
            >
              <div className="flex gap-0.5">
                {Array.from({ length: t.rating }).map((_, i) => (
                  <Star key={i} size={14} className="fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">"{t.quote}"</p>
              <div className="mt-4 border-t border-border pt-4">
                <p className="text-sm font-semibold">{t.name}</p>
                <p className="text-xs text-muted-foreground">{t.role}</p>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="section-wrap mt-20">
        <div className="surface p-6 sm:p-8">
          <h2 className="font-display text-2xl font-semibold tracking-tight">Frequently asked questions</h2>
          <div className="mt-6">
            {faqs.map((faq) => (
              <FAQItem key={faq.q} item={faq} />
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section-wrap mt-20">
        <div className="surface p-10 text-center sm:p-14">
          <h2 className="font-display text-3xl font-semibold tracking-tight">Give your placement process a world-class operating layer.</h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">
            Start with live jobs, stage timelines, and actionable notifications so students and admins stay aligned every day.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link to="/register" className="rounded-xl bg-accent px-6 py-3 text-sm font-semibold text-accent-foreground transition-transform hover:-translate-y-0.5">Start Free</Link>
            <Link to="/login" className="rounded-xl border border-border bg-card px-6 py-3 text-sm font-semibold transition-transform hover:-translate-y-0.5">Sign In</Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="section-wrap mt-16 border-t border-border pt-8">
        <div className="grid gap-8 pb-8 sm:grid-cols-3">
          <div>
            <p className="font-display text-lg font-semibold">CareerSync</p>
            <p className="mt-2 text-sm text-muted-foreground">Placement ops for modern campuses. AI-powered, enterprise-grade.</p>
          </div>
          <div>
            <p className="text-sm font-semibold">Product</p>
            <div className="mt-3 flex flex-col gap-2 text-sm text-muted-foreground">
              <Link to="/register" className="hover:text-foreground">Get Started</Link>
              <Link to="/login" className="hover:text-foreground">Sign In</Link>
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold">Platform</p>
            <div className="mt-3 flex flex-col gap-2 text-sm text-muted-foreground">
              <span>Student Dashboard</span>
              <span>Admin Panel</span>
              <span>AI Coach</span>
            </div>
          </div>
        </div>
        <div className="border-t border-border py-4 text-center text-xs text-muted-foreground">
          Built with care for campus placements.
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
