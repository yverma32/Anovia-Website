import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Truck,
  RotateCcw,
  HelpCircle,
  Shield,
  ChevronDown,
  Package,
  Clock,
  MapPin,
  CreditCard,
  ArrowRight,
} from 'lucide-react';
import { ROUTES, CONTACT_INFO } from '../constants';

/* ── FAQ Data ── */
const faqs = [
  {
    q: 'How long do your candles burn?',
    a: 'Burn times vary by size. Our standard 200g candles burn for approximately 40–50 hours, while our larger 400g candles last 70–80 hours. Always trim the wick to ¼ inch before each use for the best burn.',
  },
  {
    q: 'Are your candles safe for pets?',
    a: 'Our candles are made with 100% natural soy wax and pure essential oils — no synthetic fragrances or paraffin. However, some essential oils can be sensitive for certain pets. We recommend burning in a well-ventilated room and keeping candles out of direct reach of pets.',
  },
  {
    q: 'Do you offer custom or bulk orders?',
    a: "Yes! We love creating custom candles for weddings, corporate gifts, and special occasions. Reach out to us at hello@anoviacandles.com with your requirements, and we'll get back to you within 24 hours.",
  },
  {
    q: 'What wax do you use?',
    a: 'We use 100% natural soy wax sourced from sustainable farms. Soy wax burns cleaner and longer than paraffin, produces less soot, and is biodegradable.',
  },
  {
    q: 'How should I care for my candle?',
    a: "For the best experience: (1) Trim the wick to ¼ inch before each burn, (2) Let the wax melt across the entire surface on the first burn to prevent tunnelling, (3) Don't burn for more than 4 hours at a time, (4) Keep away from drafts.",
  },
  {
    q: 'Can I recycle the candle jar?',
    a: 'Absolutely! Once your candle is finished, clean out any remaining wax with warm water. Our jars are food-safe glass — perfect for storing small items, as a planter, or even as a drinking glass.',
  },
  {
    q: 'Do you ship internationally?',
    a: "Currently we only ship within India. We're working on international shipping and hope to offer it soon. Follow us on social media for updates!",
  },
  {
    q: 'How can I track my order?',
    a: "Once your order is shipped, you'll receive a tracking link via email. You can also check your order status anytime from your account under My Orders.",
  },
];

/* ── Section nav items ── */
const sections = [
  { id: 'shipping', label: 'Shipping Info', icon: <Truck size={16} /> },
  { id: 'returns', label: 'Returns & Exchanges', icon: <RotateCcw size={16} /> },
  { id: 'faq', label: 'FAQ', icon: <HelpCircle size={16} /> },
  { id: 'privacy', label: 'Privacy Policy', icon: <Shield size={16} /> },
];

/* ── FAQ Accordion Item ── */
const FaqItem: React.FC<{ question: string; answer: string }> = ({ question, answer }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-primary-100 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-primary-50/50 transition-colors"
      >
        <span className="font-medium text-primary-800 text-sm pr-4">{question}</span>
        <ChevronDown
          size={18}
          className={`flex-shrink-0 text-primary-400 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>
      {open && (
        <div className="px-5 pb-4 text-sm text-primary-600 leading-relaxed border-t border-primary-50 pt-3">
          {answer}
        </div>
      )}
    </div>
  );
};

/* ====================================================================== */

const CustomerServicePage: React.FC = () => {
  const { hash } = useLocation();

  return (
    <div className="min-h-screen bg-warm-50">
      {/* ═══ Hero ═══ */}
      <section className="bg-primary-950 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-accent-900/15 via-transparent to-primary-900/30" />
        <div className="container-custom relative z-10 py-20 lg:py-24 text-center">
          <span className="inline-block text-accent-400 text-xs uppercase tracking-[0.3em] font-semibold mb-4">
            Help & Support
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-white leading-tight">
            Customer Service
          </h1>
          <p className="mt-4 text-primary-300 max-w-lg mx-auto">
            Everything you need to know about shipping, returns, and more.
          </p>

          {/* Section quick links */}
          <div className="flex flex-wrap justify-center gap-3 mt-8">
            {sections.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                  hash === `#${s.id}`
                    ? 'bg-accent-500 text-white'
                    : 'bg-primary-800/60 text-primary-300 hover:bg-primary-800 hover:text-white'
                }`}
              >
                {s.icon} {s.label}
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ Shipping Info ═══ */}
      <section id="shipping" className="py-20 scroll-mt-20">
        <div className="container-custom max-w-4xl">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-accent-50 text-accent-600 flex items-center justify-center">
              <Truck size={20} />
            </div>
            <h2 className="font-serif text-3xl font-bold text-primary-900">Shipping Info</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
            <div className="bg-white rounded-xl border border-primary-100 p-6">
              <Package size={22} className="text-accent-500 mb-3" />
              <h3 className="font-semibold text-primary-900 mb-1">Standard Shipping</h3>
              <p className="text-sm text-primary-500">5–7 business days</p>
              <p className="text-sm font-semibold text-primary-800 mt-2">₹49 · Free above ₹1,499</p>
            </div>
            <div className="bg-white rounded-xl border border-primary-100 p-6">
              <Clock size={22} className="text-accent-500 mb-3" />
              <h3 className="font-semibold text-primary-900 mb-1">Express Shipping</h3>
              <p className="text-sm text-primary-500">2–3 business days</p>
              <p className="text-sm font-semibold text-primary-800 mt-2">₹149</p>
            </div>
            <div className="bg-white rounded-xl border border-primary-100 p-6">
              <MapPin size={22} className="text-accent-500 mb-3" />
              <h3 className="font-semibold text-primary-900 mb-1">Coverage</h3>
              <p className="text-sm text-primary-500">Pan-India delivery</p>
              <p className="text-sm font-semibold text-primary-800 mt-2">All pin codes supported</p>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-primary-100 p-6 space-y-4 text-sm text-primary-600 leading-relaxed">
            <h3 className="font-semibold text-primary-900 text-base">Shipping Details</h3>
            <ul className="list-disc list-inside space-y-2">
              <li>Orders are processed within <strong className="text-primary-800">1–2 business days</strong> after payment confirmation.</li>
              <li>You will receive a <strong className="text-primary-800">tracking link via email</strong> once your order has been dispatched.</li>
              <li>Delivery timelines may vary during festivals, sales events, or extreme weather conditions.</li>
              <li>All orders are carefully packaged with bubble wrap and eco-friendly materials to ensure your candles arrive safely.</li>
              <li>If your order arrives damaged, please contact us within 48 hours with photos and we'll arrange a replacement.</li>
            </ul>
            <div className="flex items-center gap-2 pt-2 text-xs text-primary-400">
              <CreditCard size={14} />
              Payments are 100% secure via Razorpay.
            </div>
          </div>
        </div>
      </section>

      {/* ═══ Returns & Exchanges ═══ */}
      <section id="returns" className="py-20 bg-white scroll-mt-20">
        <div className="container-custom max-w-4xl">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-accent-50 text-accent-600 flex items-center justify-center">
              <RotateCcw size={20} />
            </div>
            <h2 className="font-serif text-3xl font-bold text-primary-900">Returns & Exchanges</h2>
          </div>

          <div className="space-y-6 text-sm text-primary-600 leading-relaxed">
            <div className="bg-accent-50/40 border border-accent-100 rounded-xl p-6">
              <h3 className="font-semibold text-primary-900 text-base mb-2">Our Promise</h3>
              <p>
                We want you to be completely happy with your Anovia candles. If something isn't right,
                we'll do our best to make it right — that's our commitment to you.
              </p>
            </div>

            <div className="bg-warm-50 rounded-xl border border-primary-100 p-6 space-y-4">
              <h3 className="font-semibold text-primary-900 text-base">Return Policy</h3>
              <ul className="list-disc list-inside space-y-2">
                <li>Returns are accepted within <strong className="text-primary-800">7 days of delivery</strong> for unused, unopened products in original packaging.</li>
                <li>If you received a damaged or defective product, contact us within <strong className="text-primary-800">48 hours</strong> of delivery with photos, and we'll send a free replacement.</li>
                <li>Due to the nature of our products, we <strong className="text-primary-800">cannot accept returns on used candles</strong> for hygiene reasons.</li>
                <li>Refunds will be processed to the original payment method within <strong className="text-primary-800">5–7 business days</strong> after we receive the returned item.</li>
              </ul>
            </div>

            <div className="bg-warm-50 rounded-xl border border-primary-100 p-6 space-y-4">
              <h3 className="font-semibold text-primary-900 text-base">Exchange Policy</h3>
              <ul className="list-disc list-inside space-y-2">
                <li>Want a different scent? We offer <strong className="text-primary-800">one-time exchanges</strong> within 7 days of delivery for unopened products.</li>
                <li>Exchanges are subject to stock availability. If your preferred scent is unavailable, we'll offer a store credit.</li>
                <li>The customer bears the return shipping cost for exchanges; we cover the cost of shipping the replacement.</li>
              </ul>
            </div>

            <div className="bg-warm-50 rounded-xl border border-primary-100 p-6 space-y-4">
              <h3 className="font-semibold text-primary-900 text-base">How to Initiate a Return / Exchange</h3>
              <ol className="list-decimal list-inside space-y-2">
                <li>Email us at <a href={`mailto:${CONTACT_INFO.EMAIL}`} className="text-accent-600 hover:underline font-medium">{CONTACT_INFO.EMAIL}</a> with your order ID and reason.</li>
                <li>Our team will review and respond within 24 hours.</li>
                <li>Once approved, ship the product back to us (we'll share the address).</li>
                <li>Refund or replacement will be processed after inspection.</li>
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ FAQ ═══ */}
      <section id="faq" className="py-20 scroll-mt-20">
        <div className="container-custom max-w-3xl">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-accent-50 text-accent-600 flex items-center justify-center">
              <HelpCircle size={20} />
            </div>
            <h2 className="font-serif text-3xl font-bold text-primary-900">Frequently Asked Questions</h2>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, idx) => (
              <FaqItem key={idx} question={faq.q} answer={faq.a} />
            ))}
          </div>

          <div className="mt-10 text-center bg-white rounded-xl border border-primary-100 p-8">
            <p className="text-primary-600 mb-4">Still have questions?</p>
            <Link
              to={`${ROUTES.ABOUT}#contact`}
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-primary-900 hover:bg-primary-800 text-white text-sm font-semibold rounded-lg transition-colors"
            >
              Contact Us <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* ═══ Privacy Policy ═══ */}
      <section id="privacy" className="py-20 bg-white scroll-mt-20">
        <div className="container-custom max-w-4xl">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-accent-50 text-accent-600 flex items-center justify-center">
              <Shield size={20} />
            </div>
            <h2 className="font-serif text-3xl font-bold text-primary-900">Privacy Policy</h2>
          </div>
          <p className="text-xs text-primary-400 mb-8">Last updated: February 2026</p>

          <div className="prose prose-sm max-w-none text-primary-600 leading-relaxed space-y-6">
            <div>
              <h3 className="font-semibold text-primary-900 text-base mb-2">1. Information We Collect</h3>
              <p>When you visit our website or place an order, we may collect the following information:</p>
              <ul className="list-disc list-inside space-y-1 mt-2">
                <li><strong className="text-primary-800">Personal Information:</strong> Name, email address, phone number, and shipping address provided during registration or checkout.</li>
                <li><strong className="text-primary-800">Payment Information:</strong> Payment details are processed securely through Razorpay. We do not store your card details on our servers.</li>
                <li><strong className="text-primary-800">Usage Data:</strong> Browser type, pages visited, time spent on the site, and other analytics data to improve your experience.</li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-primary-900 text-base mb-2">2. How We Use Your Information</h3>
              <ul className="list-disc list-inside space-y-1">
                <li>To process and fulfil your orders, including shipping and delivery notifications.</li>
                <li>To communicate with you about your orders, account, and customer service inquiries.</li>
                <li>To send promotional emails and offers (only if you opt in — you can unsubscribe anytime).</li>
                <li>To improve our website, products, and overall customer experience.</li>
                <li>To prevent fraud and ensure the security of our platform.</li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-primary-900 text-base mb-2">3. Data Sharing</h3>
              <p>We do <strong className="text-primary-800">not</strong> sell, trade, or share your personal information with third parties, except:</p>
              <ul className="list-disc list-inside space-y-1 mt-2">
                <li><strong className="text-primary-800">Payment Processors:</strong> Razorpay for secure payment handling.</li>
                <li><strong className="text-primary-800">Shipping Partners:</strong> Courier services to deliver your orders.</li>
                <li><strong className="text-primary-800">Legal Compliance:</strong> When required by law or to protect our rights.</li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-primary-900 text-base mb-2">4. Cookies</h3>
              <p>
                We use cookies and similar technologies to remember your preferences, keep you signed in,
                and understand how you use our site. You can disable cookies in your browser settings,
                but some features may not work as expected.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-primary-900 text-base mb-2">5. Data Security</h3>
              <p>
                We use industry-standard security measures, including encryption and Firebase's secure
                infrastructure, to protect your data. However, no method of electronic transmission is
                100% secure, and we cannot guarantee absolute security.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-primary-900 text-base mb-2">6. Your Rights</h3>
              <ul className="list-disc list-inside space-y-1">
                <li>You can access, update, or delete your personal data from your account settings at any time.</li>
                <li>You can opt out of marketing emails by clicking the unsubscribe link or contacting us.</li>
                <li>You can request a copy of all data we hold about you by emailing us.</li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-primary-900 text-base mb-2">7. Contact Us</h3>
              <p>
                If you have questions about this Privacy Policy or how we handle your data, please reach out:
              </p>
              <p className="mt-2">
                <strong className="text-primary-800">Email:</strong>{' '}
                <a href={`mailto:${CONTACT_INFO.EMAIL}`} className="text-accent-600 hover:underline">
                  {CONTACT_INFO.EMAIL}
                </a>
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default CustomerServicePage;
