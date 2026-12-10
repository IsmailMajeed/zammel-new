'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Mail, Phone, MapPin, ArrowUpRight } from 'lucide-react';
import { FaWhatsapp, FaInstagram, FaFacebook } from 'react-icons/fa';
import BRAND from '@/utils/brandConstants';
import ZammelLogoSvg from '@/components/brand/ZammelLogoSvg';
import KineticButton from '@/components/motion/KineticButton';
import { useSubscribeNewsletterMutation } from '@/redux/api/Newsletter';

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const [email, setEmail] = useState('');
  const [subscribeNewsletter, { isLoading: isSubmitting }] = useSubscribeNewsletterMutation();
  const [submitStatus, setSubmitStatus] = useState(null);
  const [submitMessage, setSubmitMessage] = useState('');

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();

    if (!email) {
      setSubmitStatus('error');
      setSubmitMessage('Please enter an email address.');
      return;
    }

    setSubmitStatus(null);
    setSubmitMessage('');

    try {
      const result = await subscribeNewsletter({ email }).unwrap();
      if (result.success) {
        setSubmitStatus('success');
        setSubmitMessage('Subscribed. You will hear from us on new drops.');
        setEmail('');
      }
    } catch (error) {
      setSubmitStatus('error');
      setSubmitMessage(
        error?.data?.message || error?.message || 'Unable to subscribe right now.'
      );
    }
  };

  return (
    <footer className="bg-obsidian text-canvas border-t border-white/10">
      {/* Newsletter Band */}
      <div className="border-b border-white/10">
        <div className="container py-12 md:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-6">
              <p className="spec-label text-cream/85 mb-3">Dispatches</p>
              <h2 className="text-2xl md:text-3xl font-medium tracking-tight text-canvas">
                New seasonal fleece drops, straight to your inbox
              </h2>
            </div>

            <div className="lg:col-span-6">
              <form
                onSubmit={handleNewsletterSubmit}
                className="flex flex-col sm:flex-row gap-3"
              >
                <label htmlFor="footer-newsletter-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="footer-newsletter-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  required
                  disabled={isSubmitting}
                  className="flex-1 rounded-lg border border-cream/25 bg-obsidian-surface px-4 py-3 text-sm text-canvas placeholder:text-canvas/55 focus:outline-none focus:border-cream/65"
                />
                <KineticButton
                  type="submit"
                  disabled={isSubmitting}
                  variant="inverse"
                  size="md"
                  className="shrink-0"
                >
                  {isSubmitting ? 'Subscribing' : 'Subscribe'}
                </KineticButton>
              </form>
              {submitStatus && (
                <p
                  className={`mt-3 text-xs ${
                    submitStatus === 'success' ? 'text-emerald-300' : 'text-red-300'
                  }`}
                >
                  {submitMessage}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Directory */}
      <div className="container py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4">
            <div className="inline-flex items-center gap-2.5 text-canvas">
              <ZammelLogoSvg
                size={24}
                accentColor="var(--bg-cream)"
                inkColor="var(--bg-canvas)"
              />
              <span className="brand-wordmark text-lg text-canvas">{BRAND.name}</span>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-canvas/70">
              Heavyweight brushed fleece and everyday silhouettes from Lahore. First in Pakistan with
              Open Parcel Delivery — inspect your order before paying.
            </p>
            <div className="mt-6 flex items-center gap-4">
              <a
                href={BRAND.social.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Zammel on WhatsApp"
                className="text-canvas/60 transition-colors hover:text-canvas"
              >
                <FaWhatsapp size={18} />
              </a>
              <a
                href={BRAND.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Zammel on Instagram"
                className="text-canvas/60 transition-colors hover:text-canvas"
              >
                <FaInstagram size={18} />
              </a>
              <a
                href={BRAND.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Zammel on Facebook"
                className="text-canvas/60 transition-colors hover:text-canvas"
              >
                <FaFacebook size={18} />
              </a>
            </div>
          </div>

          <div className="lg:col-span-2">
            <h3 className="spec-label text-canvas/55 mb-4">Shop</h3>
            <ul className="space-y-2.5 text-sm text-canvas/80">
              <li>
                <Link href="/collections/hoodie" className="transition-colors hover:text-canvas">
                  Hoodies
                </Link>
              </li>
              <li>
                <Link href="/collections" className="transition-colors hover:text-canvas">
                  All Collections
                </Link>
              </li>
              <li>
                <Link href="/size-guide" className="transition-colors hover:text-canvas">
                  Size Guide
                </Link>
              </li>
              <li>
                <Link href="/about" className="transition-colors hover:text-canvas">
                  About
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="spec-label text-canvas/55 mb-4">Customer Care</h3>
            <ul className="space-y-2.5 text-sm text-canvas/80">
              <li>
                <Link href="/shipping" className="transition-colors hover:text-canvas">
                  Shipping Information
                </Link>
              </li>
              <li>
                <Link href="/returns" className="transition-colors hover:text-canvas">
                  Returns &amp; Exchanges
                </Link>
              </li>
              <li>
                <Link href="/faq" className="transition-colors hover:text-canvas">
                  Frequently Asked Questions
                </Link>
              </li>
              <li>
                <Link href="/contact" className="transition-colors hover:text-canvas">
                  Contact Studio
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="spec-label text-canvas/55 mb-4">Studio</h3>
            <div className="space-y-3 text-sm text-canvas/80">
              <a
                href={`mailto:${BRAND.contact.email}`}
                className="flex items-center gap-2.5 transition-colors hover:text-canvas"
              >
                <Mail className="w-4 h-4 text-canvas/55 shrink-0" strokeWidth={1.5} />
                <span>{BRAND.contact.email}</span>
              </a>
              <a
                href={`tel:${BRAND.contact.phone}`}
                className="flex items-center gap-2.5 transition-colors hover:text-canvas"
              >
                <Phone className="w-4 h-4 text-canvas/55 shrink-0" strokeWidth={1.5} />
                <span className="tabular-nums">{BRAND.contact.phone}</span>
              </a>
              <div className="flex items-start gap-2.5 text-canvas/70">
                <MapPin className="w-4 h-4 text-canvas/55 shrink-0 mt-0.5" strokeWidth={1.5} />
                <span>{BRAND.contact.address.city}, Pakistan</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="border-t border-white/10">
        <div className="container py-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-xs text-canvas/60">
          <p>
            © {currentYear} {BRAND.name}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-6">
            <Link href="/privacy" className="transition-colors hover:text-canvas">
              Privacy Policy
            </Link>
            <Link href="/terms" className="transition-colors hover:text-canvas">
              Terms of Service
            </Link>
            <Link href="/llms.txt" className="transition-colors hover:text-canvas">
              llms.txt
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
