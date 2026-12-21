import { useState } from 'react';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { useToast } from '../context/ToastContext';
import { cmsService } from '../services';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export function ContactPage() {
  const { settings } = useCms();
  const { notify } = useToast();

  useDocumentMeta({
    title: `Contact Support — ${settings.brandName}`,
    description: 'Reach NOTEORBIT support for help with orders, downloads, refunds, or catalog questions.',
    canonicalPath: '/contact',
  });

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await cmsService.submitContactMessage({ name, email, subject, message });
      notify(res.message, 'success');
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to send message.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="max-w-xl">
        <p className="text-xs font-medium text-[#2563EB] dark:text-[#14B8A6]">Customer Support</p>
        <h1 className="mt-1 font-display text-4xl font-semibold text-[#172554] dark:text-white">
          Contact Us
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#64748B] dark:text-slate-300">
          Questions about an order, secure download link, or bulk reading licenses? Send us a note and our team will respond promptly.
        </p>
      </div>

      <div className="mt-10 grid gap-12 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B33] p-6 sm:p-8 space-y-5"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="cnt-name" className="block text-xs font-medium mb-1.5">
                  Your Name
                </label>
                <input
                  id="cnt-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1120] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="cnt-email" className="block text-xs font-medium mb-1.5">
                  Email Address
                </label>
                <input
                  id="cnt-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1120] px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="cnt-subject" className="block text-xs font-medium mb-1.5">
                Subject or Order Number
              </label>
              <input
                id="cnt-subject"
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Download link help for NO-2026-1001"
                className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1120] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label htmlFor="cnt-message" className="block text-xs font-medium mb-1.5">
                Message
              </label>
              <textarea
                id="cnt-message"
                required
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us how we can help..."
                className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1120] px-3.5 py-2.5 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="rounded-md bg-[#2563EB] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#1D4ED8] disabled:opacity-50"
            >
              {busy ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>

        <aside className="lg:col-span-5 space-y-6">
          <div className="space-y-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B33] p-6 text-sm">
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-4 w-4 text-[#2563EB] shrink-0" aria-hidden="true" />
              <div>
                <p className="text-xs text-[#64748B] dark:text-slate-400">Support Email</p>
                <a href={`mailto:${settings.contact.email}`} className="font-medium hover:underline">
                  {settings.contact.email}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-4 w-4 text-[#2563EB] shrink-0" aria-hidden="true" />
              <div>
                <p className="text-xs text-[#64748B] dark:text-slate-400">Phone</p>
                <p className="font-medium tabular-nums">{settings.contact.phone}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-4 w-4 text-[#2563EB] shrink-0" aria-hidden="true" />
              <div>
                <p className="text-xs text-[#64748B] dark:text-slate-400">Support Hours</p>
                <p>{settings.contact.hours}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 text-[#2563EB] shrink-0" aria-hidden="true" />
              <div>
                <p className="text-xs text-[#64748B] dark:text-slate-400">Publishing Desk</p>
                <p>{settings.contact.address}</p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
