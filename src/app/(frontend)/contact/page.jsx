'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Mail, Phone, MapPin, Clock } from 'lucide-react';
import BRAND from '@/utils/brandConstants';
import AnswerCapsule from '@/components/seo/AnswerCapsule';
import KineticButton from '@/components/motion/KineticButton';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus(null);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await response.json();

      if (data.success) {
        setSubmitStatus('success');
        setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
      } else {
        setSubmitStatus('error');
      }
    } catch (_) {
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-canvas text-ink">
      <section className="border-b border-hairline bg-sage/35">
        <div className="container max-w-5xl py-10 md:py-14">
          <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-xs text-ink-secondary">
            <Link href="/" className="hover:text-burgundy transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="font-medium text-burgundy">Contact</span>
          </nav>

          <p className="spec-label text-burgundy mb-2">Studio Support</p>
          <h1 className="text-3xl md:text-4xl font-medium tracking-[-0.02em] text-ink">
            Contact Studio
          </h1>
          <AnswerCapsule
            className="mt-3 max-w-2xl"
            text="Reach Zammel for sizing questions, order updates, or return approvals. Studio hours run Monday through Saturday (PKT)."
          />
        </div>
      </section>

      <div className="container max-w-5xl py-12 md:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl border border-hairline bg-surface p-6 sm:p-7 space-y-6">
              <div className="flex items-start gap-3.5">
                <Mail className="w-4 h-4 text-burgundy mt-1 shrink-0" strokeWidth={1.5} />
                <div>
                  <p className="spec-label text-ink-muted">Email</p>
                  <a
                    href={`mailto:${BRAND.contact.email}`}
                    className="mt-1 block text-sm text-ink hover:text-burgundy transition-colors"
                  >
                    {BRAND.contact.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Phone className="w-4 h-4 text-burgundy mt-1 shrink-0" strokeWidth={1.5} />
                <div>
                  <p className="spec-label text-ink-muted">Phone</p>
                  <a
                    href={`tel:${BRAND.contact.phone}`}
                    className="mt-1 block tabular-nums text-sm text-ink hover:text-burgundy transition-colors"
                  >
                    {BRAND.contact.phone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <MapPin className="w-4 h-4 text-burgundy mt-1 shrink-0" strokeWidth={1.5} />
                <div>
                  <p className="spec-label text-ink-muted">Address</p>
                  <p className="mt-1 text-sm text-ink-secondary">
                    {BRAND.contact.address.fullAddress}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Clock className="w-4 h-4 text-burgundy mt-1 shrink-0" strokeWidth={1.5} />
                <div>
                  <p className="spec-label text-ink-muted">Hours</p>
                  <div className="mt-1 space-y-1 text-xs text-ink-secondary">
                    <p>{BRAND.contact.businessHours.weekdays}</p>
                    <p>{BRAND.contact.businessHours.saturday}</p>
                    <p>{BRAND.contact.businessHours.sunday}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-hairline bg-surface p-6 md:p-8 space-y-5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="name" className="block text-xs font-medium text-ink-secondary mb-2">
                    Name
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Full name"
                    className="w-full rounded-lg border border-hairline-strong bg-canvas px-4 py-2.5 text-sm text-ink focus:outline-none focus:border-obsidian"
                  />
                </div>
                <div>
                  <label htmlFor="email" className="block text-xs font-medium text-ink-secondary mb-2">
                    Email
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className="w-full rounded-lg border border-hairline-strong bg-canvas px-4 py-2.5 text-sm text-ink focus:outline-none focus:border-obsidian"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="phone" className="block text-xs font-medium text-ink-secondary mb-2">
                    Phone (optional)
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+92 300 0000000"
                    className="w-full rounded-lg border border-hairline-strong bg-canvas px-4 py-2.5 text-sm text-ink focus:outline-none focus:border-obsidian"
                  />
                </div>
                <div>
                  <label htmlFor="subject" className="block text-xs font-medium text-ink-secondary mb-2">
                    Subject
                  </label>
                  <input
                    id="subject"
                    name="subject"
                    type="text"
                    required
                    value={formData.subject}
                    onChange={handleChange}
                    placeholder="Order or sizing inquiry"
                    className="w-full rounded-lg border border-hairline-strong bg-canvas px-4 py-2.5 text-sm text-ink focus:outline-none focus:border-obsidian"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="message" className="block text-xs font-medium text-ink-secondary mb-2">
                  Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  required
                  rows={5}
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="How can we help"
                  className="w-full rounded-lg border border-hairline-strong bg-canvas px-4 py-2.5 text-sm text-ink focus:outline-none focus:border-obsidian resize-none"
                />
              </div>

              {submitStatus === 'success' && (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-900">
                  Message received. Our studio team will reply shortly.
                </div>
              )}

              {submitStatus === 'error' && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-900">
                  Could not send right now. Please email {BRAND.contact.email} directly.
                </div>
              )}

              <KineticButton
                type="submit"
                disabled={isSubmitting}
                variant="primary"
                size="md"
                showArrow={false}
                className="w-full"
              >
                {isSubmitting ? 'Sending' : 'Send Message'}
              </KineticButton>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}
