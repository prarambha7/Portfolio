import { useState, useRef, useEffect } from 'react';
import API from '../api/axios';
import { Send, MapPin, Mail, Clock, GitBranch, ExternalLink, MessageCircle, ArrowUpRight, CheckCircle2 } from 'lucide-react';

interface FormState {
  name: string;
  email: string;
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

type Status = 'idle' | 'loading' | 'success' | 'error';

const CONTACT_INFO = [
  {
    label: 'Email',
    value: 'prarambhakhadka@gmail.com',
    link: 'mailto:prarambhakhadka@gmail.com',
    icon: Mail,
    iconBg: 'bg-orange-50',
    iconColor: 'text-orange-400',
  },
  {
    label: 'Location',
    value: 'Lalitpur, Nepal 🇳🇵',
    link: null,
    icon: MapPin,
    iconBg: 'bg-blue-50',
    iconColor: 'text-blue-400',
  },
  {
    label: 'Availability',
    value: 'Open to opportunities',
    link: null,
    icon: Clock,
    iconBg: 'bg-emerald-50',
    iconColor: 'text-emerald-500',
    pulse: true,
  },
];

const SOCIAL_LINKS = [
  { label: 'GitHub', url: 'https://github.com/prarambha7', icon: GitBranch },
  { label: 'LinkedIn', url: 'https://www.linkedin.com/in/prarambha-khadka-0b41a3372/', icon: ExternalLink },
  { label: 'Instagram', url: 'https://instagram.com/prarambha_7', icon: MessageCircle },
];

export default function Contact() {
  const [form, setForm] = useState<FormState>({ name: '', email: '', message: '' });
  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<Status>('idle');
  const [focused, setFocused] = useState<string | null>(null);
  const revealRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = revealRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { el.classList.add('visible'); observer.disconnect(); } },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const validate = (): boolean => {
    const errs: FormErrors = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (!form.email.trim()) errs.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Invalid email address';
    if (!form.message.trim()) errs.message = 'Message is required';
    else if (form.message.trim().length < 10) errs.message = 'At least 10 characters please';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof FormErrors]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validate()) return;
    setStatus('loading');
    try {
      await API.post('/contact', form);
      setStatus('success');
      setForm({ name: '', email: '', message: '' });
      setErrors({});
    } catch (err) {
      console.error(err);
      setStatus('error');
    }
  };

  const fieldClass = (name: string) =>
    `w-full bg-white/60 backdrop-blur-sm border rounded-2xl px-5 py-4 font-body text-ink text-sm placeholder-muted focus:outline-none transition-all duration-200 resize-none ${
      focused === name
        ? 'border-accent/60 bg-white shadow-sm ring-2 ring-accent/10'
        : errors[name as keyof FormErrors]
        ? 'border-rose-300 bg-rose-50/30'
        : 'border-border hover:border-ink/20'
    }`;

  return (
    <main className="bg-cream min-h-screen pt-28 pb-24 px-6 md:px-10 overflow-hidden">

      {/* Subtle background glow */}
      <div
        className="pointer-events-none fixed top-0 right-0 w-[600px] h-[600px] opacity-[0.06] rounded-full"
        style={{ background: 'radial-gradient(circle, #f97316 0%, transparent 70%)', transform: 'translate(30%, -30%)' }}
      />

      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <div className="mb-16">
          <span className="font-mono text-xs tracking-[3px] uppercase text-accent mb-4 block">
            Get in touch
          </span>
          <h1 className="font-display text-5xl md:text-6xl font-bold text-ink tracking-tighter leading-tight mb-4">
            Let's work<br />
            <span
              className="italic font-medium"
              style={{
                background: 'linear-gradient(135deg, #f97316 0%, #fbbf24 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              together.
            </span>
          </h1>
          <div className="mt-8 h-px bg-border" />
        </div>

        <div ref={revealRef} className="reveal grid lg:grid-cols-5 gap-12 lg:gap-16">

          {/* ── Left Column ── */}
          <div className="lg:col-span-2 flex flex-col gap-10">
            <p className="font-body text-ink-light leading-relaxed text-lg">
              Have a project in mind or want to work together? Send me a message and I'll get back to you as soon as I can.
            </p>

            {/* Contact info cards */}
            <div className="space-y-3">
              {CONTACT_INFO.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="flex items-center gap-4 p-4 rounded-2xl border border-border bg-white/60 backdrop-blur-sm hover:bg-white hover:border-ink/20 hover:shadow-sm transition-all duration-200"
                  >
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${item.iconBg}`}>
                      {item.pulse ? (
                        <span className="relative flex h-2.5 w-2.5">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
                        </span>
                      ) : (
                        <Icon className={`w-4 h-4 ${item.iconColor}`} />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] uppercase tracking-widest text-muted mb-0.5">{item.label}</p>
                      {item.link ? (
                        <a href={item.link} className="font-medium text-ink text-sm hover:text-accent transition-colors truncate block">
                          {item.value}
                        </a>
                      ) : (
                        <p className="font-medium text-ink text-sm">{item.value}</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Social links */}
            <div>
              <p className="font-mono text-[10px] uppercase tracking-widest text-muted mb-4">Find me on</p>
              <div className="flex gap-2">
                {SOCIAL_LINKS.map(({ label, url, icon: Icon }) => (
                  <a
                    key={label}
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border bg-white/60 font-mono text-xs tracking-wider text-muted hover:border-ink hover:text-ink hover:bg-white hover:-translate-y-0.5 hover:shadow-sm transition-all duration-200"
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {label}
                    <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* ── Right Column — Form ── */}
          <div className="lg:col-span-3">
            {status === 'success' ? (
              <div className="flex flex-col items-center justify-center min-h-[440px] text-center gap-6 border border-emerald-200 bg-white/80 backdrop-blur-sm p-12 rounded-3xl shadow-sm">
                <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center">
                  <CheckCircle2 className="w-8 h-8 text-emerald-500" />
                </div>
                <div>
                  <h3 className="font-display text-3xl font-bold text-ink mb-2">Message sent!</h3>
                  <p className="font-body text-ink-light">Thank you — I'll get back to you soon.</p>
                </div>
                <button
                  onClick={() => setStatus('idle')}
                  className="mt-2 px-6 py-2.5 rounded-full border border-border font-mono text-xs tracking-widest uppercase text-muted hover:border-ink hover:text-ink transition-all duration-200"
                >
                  Send another →
                </button>
              </div>
            ) : (
              <div className="border border-border bg-white/70 backdrop-blur-sm rounded-3xl p-8 md:p-10 shadow-sm">
                <h2 className="font-display text-2xl font-bold text-ink mb-8">Send a message</h2>

                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block font-mono text-[10px] tracking-widest uppercase text-muted mb-2">
                        Name
                      </label>
                      <input
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        onFocus={() => setFocused('name')}
                        onBlur={() => setFocused(null)}
                        placeholder="Your full name"
                        className={fieldClass('name')}
                        autoComplete="name"
                      />
                      {errors.name && (
                        <p className="mt-1.5 font-mono text-xs text-rose-400">{errors.name}</p>
                      )}
                    </div>

                    <div>
                      <label className="block font-mono text-[10px] tracking-widest uppercase text-muted mb-2">
                        Email
                      </label>
                      <input
                        name="email"
                        type="email"
                        value={form.email}
                        onChange={handleChange}
                        onFocus={() => setFocused('email')}
                        onBlur={() => setFocused(null)}
                        placeholder="your@email.com"
                        className={fieldClass('email')}
                        autoComplete="email"
                      />
                      {errors.email && (
                        <p className="mt-1.5 font-mono text-xs text-rose-400">{errors.email}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] tracking-widest uppercase text-muted mb-2">
                      Message
                    </label>
                    <textarea
                      name="message"
                      value={form.message}
                      onChange={handleChange}
                      onFocus={() => setFocused('message')}
                      onBlur={() => setFocused(null)}
                      placeholder="Tell me about your project or idea..."
                      rows={6}
                      className={fieldClass('message')}
                    />
                    {errors.message && (
                      <p className="mt-1.5 font-mono text-xs text-rose-400">{errors.message}</p>
                    )}
                    <p className="mt-1.5 font-mono text-[10px] text-muted text-right">
                      {form.message.length} chars
                    </p>
                  </div>

                  <div className="flex items-center gap-5 pt-2">
                    <button
                      type="submit"
                      disabled={status === 'loading'}
                      className="group inline-flex items-center gap-2.5 px-8 py-4 bg-ink text-cream font-medium text-sm rounded-full hover:bg-accent disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 hover:scale-[1.02] hover:shadow-md"
                    >
                      {status === 'loading' ? (
                        <>
                          <span className="w-4 h-4 border-2 border-cream/30 border-t-cream rounded-full animate-spin" />
                          Sending...
                        </>
                      ) : (
                        <>
                          Send message
                          <Send className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                        </>
                      )}
                    </button>

                    {status === 'error' && (
                      <p className="font-mono text-xs text-rose-400">
                        Something went wrong. Try again.
                      </p>
                    )}
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}