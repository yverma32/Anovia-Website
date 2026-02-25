import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Heart,
  Flame,
  Leaf,
  Sparkles,
  Mail,
  Phone,
  MapPin,
  Send,
  ArrowRight,
} from 'lucide-react';
import { ROUTES, CONTACT_INFO } from '../constants';
import toast from 'react-hot-toast';

const values = [
  {
    icon: <Heart size={24} />,
    title: 'Handcrafted with Love',
    description:
      'Every candle is hand-poured in small batches at our home studio, ensuring each one gets the care and attention it deserves.',
  },
  {
    icon: <Leaf size={24} />,
    title: '100% Natural',
    description:
      'We use only premium soy wax, cotton wicks, and pure essential oils — no synthetic fragrances, no paraffin, no compromises.',
  },
  {
    icon: <Flame size={24} />,
    title: 'Slow-Burning Quality',
    description:
      'Our candles burn longer and cleaner than conventional ones, filling your space with a warm, even glow for hours on end.',
  },
  {
    icon: <Sparkles size={24} />,
    title: 'Thoughtful Scents',
    description:
      'Each fragrance is carefully curated to evoke a mood — from calming lavender evenings to invigorating citrus mornings.',
  },
];

const milestones = [
  { year: '2023', label: 'Started making candles in our kitchen' },
  { year: '2023', label: 'First 50 candles sold to friends & family' },
  { year: '2024', label: 'Launched Anovia Candles online' },
  { year: '2024', label: 'Expanded to 30+ unique scents' },
  { year: '2025', label: 'Shipped 5,000+ candles across India' },
];

const AboutPage: React.FC = () => {
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [isSending, setIsSending] = useState(false);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.name || !contactForm.email || !contactForm.message) {
      toast.error('Please fill in all required fields');
      return;
    }
    setIsSending(true);
    // Simulate send (replace with actual email service later)
    await new Promise((r) => setTimeout(r, 1200));
    toast.success('Message sent! We\'ll get back to you soon.');
    setContactForm({ name: '', email: '', subject: '', message: '' });
    setIsSending(false);
  };

  return (
    <div className="min-h-screen bg-warm-50">
      {/* ═══ Hero ═══ */}
      <section className="relative bg-primary-950 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-accent-900/20 via-transparent to-primary-900/40" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-accent-500/5 blur-3xl pointer-events-none" />

        <div className="container-custom relative z-10 py-24 lg:py-32 text-center">
          <span className="inline-block text-accent-400 text-xs uppercase tracking-[0.3em] font-semibold mb-4">
            Our Story
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight max-w-3xl mx-auto">
            Born from a Small Kitchen,{' '}
            <span className="text-accent-400">Built with Heart</span>
          </h1>
          <p className="mt-6 text-primary-300 text-lg max-w-2xl mx-auto leading-relaxed">
            Anovia Candles started as a simple dream at our kitchen table — a passion for
            creating beautiful, natural candles that turn everyday moments into something special.
          </p>
        </div>
      </section>

      {/* ═══ Our Story ═══ */}
      <section className="py-20 lg:py-28">
        <div className="container-custom">
          <div className="max-w-3xl mx-auto text-center">
            <span className="inline-block text-accent-600 text-xs uppercase tracking-[0.3em] font-semibold mb-3">
              About Us
            </span>
            <h2 className="font-serif text-3xl lg:text-4xl font-bold text-primary-900 mb-8">
              A Small Business, a Big Vision
            </h2>
            <div className="prose prose-lg text-primary-600 leading-relaxed space-y-5 text-left sm:text-center">
              <p>
                We're a small, home-grown business that started with a simple idea: everyone deserves
                candles that are <strong className="text-primary-800">beautiful, safe, and honest</strong>.
                What began as weekend experiments with soy wax and essential oils at our dining table quickly
                became a passion we couldn't ignore.
              </p>
              <p>
                We were tired of mass-produced candles filled with synthetic chemicals and artificial scents.
                So we decided to do things differently — hand-pouring every candle, choosing only natural
                ingredients, and putting genuine care into every single product that leaves our studio.
              </p>
              <p>
                The name <strong className="text-primary-800">"Anovia"</strong> means
                <em> a new beginning</em> — and that's exactly what we hope each candle brings to your home.
                A moment to pause, breathe, and enjoy the warm glow of something made with love.
              </p>
              <p>
                Today, we've grown from gifting candles to friends into a brand that ships across India.
                But we're still the same two people at heart — crafting small batches, perfecting scents,
                and genuinely caring that each candle brightens your day.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ Values ═══ */}
      <section className="py-20 bg-white">
        <div className="container-custom">
          <div className="text-center mb-14">
            <span className="inline-block text-accent-600 text-xs uppercase tracking-[0.3em] font-semibold mb-3">
              Why Anovia
            </span>
            <h2 className="font-serif text-3xl lg:text-4xl font-bold text-primary-900">
              What Makes Us Different
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((v, idx) => (
              <div
                key={idx}
                className="group text-center p-6 rounded-2xl border border-primary-100 hover:border-accent-200 hover:shadow-lg hover:shadow-accent-100/30 transition-all duration-300"
              >
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-accent-50 text-accent-600 group-hover:bg-accent-500 group-hover:text-white mb-5 transition-all duration-300">
                  {v.icon}
                </div>
                <h3 className="font-serif text-lg font-bold text-primary-900 mb-2">{v.title}</h3>
                <p className="text-sm text-primary-500 leading-relaxed">{v.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ Journey Timeline ═══ */}
      <section className="py-20">
        <div className="container-custom">
          <div className="text-center mb-14">
            <span className="inline-block text-accent-600 text-xs uppercase tracking-[0.3em] font-semibold mb-3">
              Our Journey
            </span>
            <h2 className="font-serif text-3xl lg:text-4xl font-bold text-primary-900">
              From Kitchen Table to Your Home
            </h2>
          </div>
          <div className="max-w-2xl mx-auto">
            <div className="relative">
              {/* Vertical line */}
              <div className="absolute left-6 top-0 bottom-0 w-px bg-accent-200" />

              {milestones.map((m, idx) => (
                <div key={idx} className="relative flex items-start gap-5 mb-8 last:mb-0">
                  <div className="relative z-10 flex-shrink-0 w-12 h-12 rounded-full bg-accent-50 border-2 border-accent-300 flex items-center justify-center">
                    <span className="text-xs font-bold text-accent-700">{m.year}</span>
                  </div>
                  <div className="pt-2.5">
                    <p className="text-primary-700 font-medium">{m.label}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══ CTA Banner ═══ */}
      <section className="py-16 bg-primary-950">
        <div className="container-custom text-center">
          <h2 className="font-serif text-3xl font-bold text-white mb-4">
            Ready to Experience Anovia?
          </h2>
          <p className="text-primary-300 mb-8 max-w-lg mx-auto">
            Browse our collection of hand-poured, 100% natural candles and find the perfect scent for your space.
          </p>
          <Link
            to={ROUTES.SHOP}
            className="inline-flex items-center gap-2 px-8 py-3.5 bg-accent-500 hover:bg-accent-600 text-white font-semibold rounded-lg transition-colors"
          >
            Shop Now <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* ═══ Contact Section ═══ */}
      <section id="contact" className="py-20 lg:py-28 bg-white">
        <div className="container-custom">
          <div className="text-center mb-14">
            <span className="inline-block text-accent-600 text-xs uppercase tracking-[0.3em] font-semibold mb-3">
              Get in Touch
            </span>
            <h2 className="font-serif text-3xl lg:text-4xl font-bold text-primary-900">
              We'd Love to Hear from You
            </h2>
            <p className="text-primary-500 mt-3 max-w-lg mx-auto">
              Have a question, custom order request, or just want to say hi? Drop us a message.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-12 max-w-5xl mx-auto">
            {/* Contact Info */}
            <div className="lg:col-span-2 space-y-6">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-accent-50 text-accent-600 flex items-center justify-center">
                  <Mail size={18} />
                </div>
                <div>
                  <h4 className="font-semibold text-primary-900 text-sm">Email</h4>
                  <a
                    href={`mailto:${CONTACT_INFO.EMAIL}`}
                    className="text-sm text-primary-500 hover:text-accent-600 transition-colors"
                  >
                    {CONTACT_INFO.EMAIL}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-accent-50 text-accent-600 flex items-center justify-center">
                  <Phone size={18} />
                </div>
                <div>
                  <h4 className="font-semibold text-primary-900 text-sm">Phone</h4>
                  <p className="text-sm text-primary-500">{CONTACT_INFO.PHONE}</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-accent-50 text-accent-600 flex items-center justify-center">
                  <MapPin size={18} />
                </div>
                <div>
                  <h4 className="font-semibold text-primary-900 text-sm">Address</h4>
                  <p className="text-sm text-primary-500">{CONTACT_INFO.ADDRESS}</p>
                </div>
              </div>

              <div className="pt-4 border-t border-primary-100">
                <p className="text-xs text-primary-400 leading-relaxed">
                  We typically respond within 24 hours. For urgent queries, please call us directly.
                </p>
              </div>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-3">
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-primary-700 mb-1.5">Name *</label>
                    <input
                      type="text"
                      value={contactForm.name}
                      onChange={(e) => setContactForm((f) => ({ ...f, name: e.target.value }))}
                      placeholder="Your name"
                      className="w-full px-4 py-3 rounded-lg border border-primary-200 bg-warm-50 text-sm text-primary-900 placeholder-primary-400 focus:outline-none focus:ring-2 focus:ring-accent-400/30 focus:border-accent-400 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-primary-700 mb-1.5">Email *</label>
                    <input
                      type="email"
                      value={contactForm.email}
                      onChange={(e) => setContactForm((f) => ({ ...f, email: e.target.value }))}
                      placeholder="you@example.com"
                      className="w-full px-4 py-3 rounded-lg border border-primary-200 bg-warm-50 text-sm text-primary-900 placeholder-primary-400 focus:outline-none focus:ring-2 focus:ring-accent-400/30 focus:border-accent-400 transition-all"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-primary-700 mb-1.5">Subject</label>
                  <input
                    type="text"
                    value={contactForm.subject}
                    onChange={(e) => setContactForm((f) => ({ ...f, subject: e.target.value }))}
                    placeholder="What's this about?"
                    className="w-full px-4 py-3 rounded-lg border border-primary-200 bg-warm-50 text-sm text-primary-900 placeholder-primary-400 focus:outline-none focus:ring-2 focus:ring-accent-400/30 focus:border-accent-400 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-primary-700 mb-1.5">Message *</label>
                  <textarea
                    value={contactForm.message}
                    onChange={(e) => setContactForm((f) => ({ ...f, message: e.target.value }))}
                    rows={5}
                    placeholder="Tell us what's on your mind..."
                    className="w-full px-4 py-3 rounded-lg border border-primary-200 bg-warm-50 text-sm text-primary-900 placeholder-primary-400 focus:outline-none focus:ring-2 focus:ring-accent-400/30 focus:border-accent-400 transition-all resize-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSending}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-primary-900 hover:bg-primary-800 disabled:bg-primary-400 text-white text-sm font-semibold rounded-lg transition-all"
                >
                  <Send size={16} />
                  {isSending ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;
