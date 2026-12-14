import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import API from '../api/axios';
import { Send, MapPin, Mail, Clock, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import Magnetic from '../components/Magnetic';
import Reveal from '../components/Reveal';
import SpotlightCard from '../components/SpotlightCard';
import { SOCIAL_LINKS } from '../components/socials';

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
  { label: 'Email', value: 'prarambhakhadka@gmail.com', link: 'mailto:prarambhakhadka@gmail.com', icon: Mail, color: 'text-coral' },
  { label: 'Location', value: 'Lalitpur, Nepal 🇳🇵', link: null, icon: MapPin, color: 'text-cyan' },
  { label: 'Availability', value: 'Open to opportunities', link: null, icon: Clock, color: 'text-emerald-400' },
];

export default function Contact() {
  const [form, setForm] = useState<FormState>({ name: '', email: '', message: '' });
  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<Status>('idle');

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

  // A blank placeholder lets the label float with :placeholder-shown
  const field = (name: keyof FormState, label: string) => {
    const props = {
      id: name,
      name,
      value: form[name],
      onChange: handleChange,
      placeholder: ' ',
      'aria-invalid': !!errors[name],
      'aria-describedby': errors[name] ? `${name}-error` : undefined,
      className: `peer w-full resize-none rounded-2xl border bg-white/[0.03] px-5 pb-3 pt-7 text-sm text-fg transition-all focus:border-violet focus:bg-violet/5 focus:shadow-[0_0_30px_-10px_#8b5cf6] focus:outline-none ${
        errors[name] ? 'border-coral/70' : 'border-white/10 hover:border-white/25'
      }`,
    };

    return (
      <div>
        <div className="relative">
          {name === 'message'
            ? <textarea {...props} rows={6} />
            : <input {...props} type={name === 'email' ? 'email' : 'text'} autoComplete={name} />}
          <label
            htmlFor={name}
            className="pointer-events-none absolute left-5 top-2.5 font-mono text-[10px] uppercase tracking-widest text-cyan transition-all peer-placeholder-shown:top-5 peer-placeholder-shown:text-xs peer-placeholder-shown:text-muted peer-focus:top-2.5 peer-focus:text-[10px] peer-focus:text-cyan"
          >
            {label}
          </label>
        </div>
        {errors[name] && (
          <p id={`${name}-error`} className="mt-1.5 font-mono text-xs text-coral">{errors[name]}</p>
        )}
      </div>
    );
  };

  return (
    <main className="overflow-hidden px-6 pb-28 pt-36 md:px-10">
      <div className="mx-auto max-w-6xl">
        <Reveal className="mb-16">
          <p className="eyebrow mb-4">Get in touch</p>
          <h1 className="font-display text-5xl font-bold leading-[1.02] tracking-tighter md:text-8xl">
            Let's work<br />
            <span className="text-gradient">together.</span>
          </h1>
        </Reveal>

        <div className="grid gap-10 lg:grid-cols-5 lg:gap-14">
          <Reveal delay={0.1} className="flex flex-col gap-8 lg:col-span-2">
            <p className="text-lg leading-relaxed text-soft">
              Have a project in mind or want to work together? Send me a message and I'll get back to you as soon as I can.
            </p>

            <div className="space-y-3">
              {CONTACT_INFO.map(({ label, value, link, icon: Icon, color }) => (
                <SpotlightCard key={label} className="!rounded-2xl p-4">
                  <div className="relative flex items-center gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5">
                      <Icon className={`h-5 w-5 ${color}`} />
                    </span>
                    <div className="min-w-0">
                      <p className="mb-0.5 font-mono text-[10px] uppercase tracking-widest text-muted">{label}</p>
                      {link ? (
                        <a href={link} className="block truncate text-sm font-medium transition-colors hover:text-cyan">{value}</a>
                      ) : (
                        <p className="text-sm font-medium">{value}</p>
                      )}
                    </div>
                  </div>
                </SpotlightCard>
              ))}
            </div>

            <div>
              <p className="mb-4 font-mono text-[10px] uppercase tracking-widest text-muted">Find me on</p>
              <div className="flex flex-wrap gap-2">
                {SOCIAL_LINKS.map(({ label, url, icon: Icon }) => (
                  <Magnetic key={label}>
                    <a href={url} target="_blank" rel="noreferrer" className="btn-ghost group !px-4 !py-2.5 !text-xs">
                      <Icon className="h-3.5 w-3.5" />
                      {label}
                      <ArrowUpRight className="h-3 w-3 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </a>
                  </Magnetic>
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.2} className="lg:col-span-3">
            <SpotlightCard className="p-6 md:p-10">
              <AnimatePresence mode="wait" initial={false}>
                {status === 'success' ? (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    role="status"
                    className="relative flex min-h-[420px] flex-col items-center justify-center gap-6 text-center"
                  >
                    <motion.div
                      initial={{ scale: 0, rotate: -90 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: 'spring', stiffness: 220, damping: 14, delay: 0.15 }}
                      className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-400/10 shadow-[0_0_60px_-10px_#34d399]"
                    >
                      <CheckCircle2 className="h-10 w-10 text-emerald-400" />
                    </motion.div>
                    <div>
                      <h3 className="mb-2 font-display text-3xl font-bold">Message sent!</h3>
                      <p className="text-soft">Thank you — I'll get back to you soon.</p>
                    </div>
                    <button onClick={() => setStatus('idle')} className="btn-ghost">Send another →</button>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, y: -20 }}
                    onSubmit={handleSubmit}
                    noValidate
                    className="relative space-y-5"
                  >
                    <h2 className="mb-8 font-display text-2xl font-bold">Send a message</h2>
                    <div className="grid gap-5 sm:grid-cols-2">
                      {field('name', 'Your name')}
                      {field('email', 'Email')}
                    </div>
                    {field('message', 'Your project or idea')}
                    <p className="text-right font-mono text-[10px] text-muted">{form.message.length} chars</p>

                    <div className="flex flex-wrap items-center gap-5">
                      <Magnetic>
                        <button type="submit" disabled={status === 'loading'} className="btn-primary">
                          {status === 'loading' ? (
                            <>
                              <span className="h-4 w-4 animate-spin rounded-full border-2 border-night/30 border-t-night" />
                              Sending...
                            </>
                          ) : (
                            <>Send message <Send className="h-4 w-4" /></>
                          )}
                        </button>
                      </Magnetic>
                      {status === 'error' && (
                        <p role="alert" className="font-mono text-xs text-coral">Something went wrong. Try again.</p>
                      )}
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </SpotlightCard>
          </Reveal>
        </div>
      </div>
    </main>
  );
}
