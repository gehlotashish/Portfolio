import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Github,
  Linkedin,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import { portfolioApi } from '../services/api';

const INITIAL_FORM = {
  fullName: '',
  email: '',
  subject: '',
  message: '',
  website: '',
};

const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;

export default function ContactSection({ config }) {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = async () => {
    if (!config?.email) return;
    try {
      await navigator.clipboard?.writeText(config.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (status.message) setStatus({ type: '', message: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const fullName = formData.fullName.trim();
    const email = formData.email.trim();
    const subject = formData.subject.trim();
    const message = formData.message.trim();

    if (!fullName || !email || !subject || !message) {
      setStatus({ type: 'error', message: 'Please fill in all required fields.' });
      return;
    }

    if (!EMAIL_PATTERN.test(email)) {
      setStatus({ type: 'error', message: 'Please enter a valid email address.' });
      return;
    }

    if (message.length < 10) {
      setStatus({
        type: 'error',
        message: 'Please write a message of at least 10 characters.',
      });
      return;
    }

    try {
      setSubmitting(true);
      const res = await portfolioApi.submitContact(formData);
      setStatus({
        type: 'success',
        message: res.message || 'Message sent successfully! Thank you for connecting.',
      });
      setFormData(INITIAL_FORM);
    } catch (error) {
      setStatus({
        type: 'error',
        message:
          error.response?.data?.message ||
          'Unable to send message right now. Please try again shortly.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const messageLen = formData.message.trim().length;

  return (
    <section id="contact" className="py-12 sm:py-20 bg-[#F6F5FF]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="relative section-card-surface rounded-[24px] sm:rounded-[32px] overflow-hidden p-4 sm:p-8 lg:p-12"
        >
          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="origin-left pointer-events-none absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-sky-400"
            aria-hidden="true"
          />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Side: Info */}
            <div className="lg:col-span-4 space-y-5">
              <div>
                <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-[11px] font-bold tracking-[0.14em] uppercase bg-indigo-50 text-indigo-700 border border-indigo-200/70 mb-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                  <span>GET IN TOUCH</span>
                </span>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#131936] tracking-tight">
                  Let&apos;s Connect
                </h2>
                <p className="mt-3 text-slate-600 text-sm sm:text-base leading-relaxed">
                  Have a project idea, internship, or full stack developer opportunity? Send a
                  message and let&apos;s build something impactful together.
                </p>
              </div>

              <div className="space-y-2.5 pt-1">
                {config?.email && (
                  <motion.div
                    whileHover={{ x: 4 }}
                    className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50/80 hover:bg-indigo-50/60 border border-slate-100 hover:border-indigo-200/70 text-sm text-slate-700 transition-colors"
                  >
                    <a
                      href={`mailto:${config.email}`}
                      className="flex items-center gap-3 min-w-0 hover:text-indigo-600 transition-colors"
                    >
                      <span className="w-9 h-9 rounded-xl bg-white text-indigo-600 border border-indigo-100 shadow-sm flex items-center justify-center shrink-0">
                        <Mail className="w-4 h-4" />
                      </span>
                      <span className="break-all font-medium">{config.email}</span>
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      aria-label="Copy contact email"
                      className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white hover:bg-indigo-50 text-slate-600 hover:text-indigo-700 border border-slate-200/80 shadow-sm transition-colors"
                    >
                      {copiedEmail ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span className="text-emerald-700">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </motion.div>
                )}

                {config?.phone && (
                  <motion.a
                    whileHover={{ x: 4 }}
                    href={`tel:${config.phone}`}
                    className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-50/80 hover:bg-indigo-50/60 border border-slate-100 hover:border-indigo-200/70 text-sm text-slate-700 hover:text-indigo-600 transition-colors"
                  >
                    <span className="w-9 h-9 rounded-xl bg-white text-indigo-600 border border-indigo-100 shadow-sm flex items-center justify-center shrink-0">
                      <Phone className="w-4 h-4" />
                    </span>
                    <span className="font-medium">{config.phone}</span>
                  </motion.a>
                )}

                <div className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-50/80 border border-slate-100 text-sm text-slate-700">
                  <span className="w-9 h-9 rounded-xl bg-white text-indigo-600 border border-indigo-100 shadow-sm flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4" />
                  </span>
                  <span className="font-medium">
                    {config?.location || 'Indore, Madhya Pradesh, India'}
                  </span>
                </div>
              </div>

              {(config?.githubUrl || config?.linkedinUrl || config?.email) && (
                <div className="flex items-center gap-3 pt-2">
                  {config?.githubUrl && (
                    <motion.a
                      whileHover={{ y: -3, scale: 1.08 }}
                      whileTap={{ scale: 0.94 }}
                      href={config.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="GitHub"
                      className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-indigo-600 text-slate-700 hover:text-white flex items-center justify-center transition-colors"
                    >
                      <Github className="w-4 h-4" />
                    </motion.a>
                  )}
                  {config?.linkedinUrl && (
                    <motion.a
                      whileHover={{ y: -3, scale: 1.08 }}
                      whileTap={{ scale: 0.94 }}
                      href={config.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="LinkedIn"
                      className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-indigo-600 text-slate-700 hover:text-white flex items-center justify-center transition-colors"
                    >
                      <Linkedin className="w-4 h-4" />
                    </motion.a>
                  )}
                  {config?.email && (
                    <motion.a
                      whileHover={{ y: -3, scale: 1.08 }}
                      whileTap={{ scale: 0.94 }}
                      href={`mailto:${config.email}`}
                      aria-label="Email"
                      className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-indigo-600 text-slate-700 hover:text-white flex items-center justify-center transition-colors"
                    >
                      <Mail className="w-4 h-4" />
                    </motion.a>
                  )}
                </div>
              )}
            </div>

            {/* Center Floating 3D Developer Illustration */}
            <div className="lg:col-span-3 flex justify-center">
              <motion.div
                animate={{ y: [-5, 5, -5] }}
                transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
                whileHover={{ scale: 1.04 }}
                className="w-full max-w-[230px] rounded-[24px] overflow-hidden bg-gradient-to-br from-sky-50/70 to-indigo-100/70 shadow-sm"
              >
                <img
                  src="/images/contact-dev.jpg"
                  alt="3D Developer pointing to contact form"
                  loading="lazy"
                  className="w-full h-auto object-cover block"
                />
              </motion.div>
            </div>

            {/* Right Side: Functional Contact Form */}
            <div className="lg:col-span-5 bg-slate-50/70 border border-slate-200/70 rounded-2xl p-4 sm:p-6">
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="website">Website</label>
                  <input
                    id="website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={formData.website}
                    onChange={handleChange}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="fullName" className="block text-xs font-semibold text-slate-600 mb-1.5">
                      Full Name
                    </label>
                    <input
                      id="fullName"
                      name="fullName"
                      type="text"
                      required
                      maxLength={100}
                      autoComplete="name"
                      placeholder="Your Name"
                      value={formData.fullName}
                      onChange={handleChange}
                      className="w-full px-4 py-3 rounded-xl bg-white border border-slate-200/90 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-indigo-500/15 focus:border-indigo-500 transition-all"
                    />
                  </div>

                  <div>
                    <label htmlFor="email" className="block text-xs font-semibold text-slate-600 mb-1.5">
                      Email Address
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      placeholder="Your Email"
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full px-4 py-3 rounded-xl bg-white border border-slate-200/90 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-indigo-500/15 focus:border-indigo-500 transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="subject" className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Subject
                  </label>
                  <input
                    id="subject"
                    name="subject"
                    type="text"
                    required
                    maxLength={160}
                    autoComplete="off"
                    placeholder="Subject"
                    value={formData.subject}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl bg-white border border-slate-200/90 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-indigo-500/15 focus:border-indigo-500 transition-all"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="message" className="block text-xs font-semibold text-slate-600">
                      Message
                    </label>
                    <span
                      className={`text-[11px] font-medium ${
                        messageLen > 0 && messageLen < 10 ? 'text-amber-600' : 'text-slate-400'
                      }`}
                    >
                      {messageLen} / 3000 {messageLen > 0 && messageLen < 10 ? '(min 10 chars)' : ''}
                    </span>
                  </div>
                  <textarea
                    id="message"
                    name="message"
                    rows={4}
                    required
                    maxLength={3000}
                    autoComplete="off"
                    placeholder="Your Message"
                    value={formData.message}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl bg-white border border-slate-200/90 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-indigo-500/15 focus:border-indigo-500 transition-all resize-none"
                  />
                </div>

                <AnimatePresence mode="wait">
                  {status.message && (
                    <motion.div
                      key={status.type + status.message}
                      initial={{ opacity: 0, y: -8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.25 }}
                      role="alert"
                      className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-medium ${
                        status.type === 'success'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {status.type === 'success' ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                      ) : (
                        <AlertCircle className="w-4 h-4 shrink-0" />
                      )}
                      <span>{status.message}</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                <motion.button
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={submitting}
                  className="group gradient-btn w-full py-3.5 px-6 rounded-xl text-white font-semibold text-sm sm:text-base shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Sending Message...</span>
                    </>
                  ) : (
                    <>
                      <span>Send Message</span>
                      <Send className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1 group-hover:-translate-y-0.5" />
                    </>
                  )}
                </motion.button>
              </form>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
