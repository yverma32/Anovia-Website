import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Instagram, Twitter, Heart } from 'lucide-react';
import { ROUTES, CONTACT_INFO, SOCIAL_LINKS } from '../../constants';

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-primary-950 text-primary-300">
      {/* Elegant top border */}
      <div className="h-px bg-linear-to-r from-transparent via-accent-500/40 to-transparent" />

      {/* Main Footer */}
      <div className="container-custom py-16 md:py-20">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-14">
          {/* Brand */}
          <div className="text-center md:text-left">
            <div className="flex items-center gap-3 mb-5 justify-center md:justify-start">
              <div className="h-9 w-9 rounded-full bg-linear-to-br from-accent-400 to-accent-600" />
              <span className="font-serif text-2xl font-bold text-white tracking-wide">Anovia</span>
            </div>
            <p className="text-primary-400 text-sm leading-relaxed mb-6">
              Luxury handcrafted candles, meticulously poured with premium fragrances to transform your space.
            </p>
            <div className="flex gap-4 justify-center md:justify-start">
              <a
                href={SOCIAL_LINKS.INSTAGRAM}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full border border-primary-700 flex items-center justify-center text-primary-400 hover:text-accent-400 hover:border-accent-500/50 transition-all duration-300"
              >
                <Instagram size={16} />
              </a>
              <a
                href={SOCIAL_LINKS.FACEBOOK}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full border border-primary-700 flex items-center justify-center text-primary-400 hover:text-accent-400 hover:border-accent-500/50 transition-all duration-300"
              >
                <Facebook size={16} />
              </a>
              <a
                href={SOCIAL_LINKS.TWITTER}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full border border-primary-700 flex items-center justify-center text-primary-400 hover:text-accent-400 hover:border-accent-500/50 transition-all duration-300"
              >
                <Twitter size={16} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="text-center md:text-left">
            <h3 className="text-xs uppercase tracking-[0.2em] text-accent-500 font-semibold mb-6">Quick Links</h3>
            <ul className="space-y-3 text-sm">
              <li>
                <Link to={ROUTES.HOME} className="text-primary-400 hover:text-accent-400 transition-colors duration-300">
                  Home
                </Link>
              </li>
              <li>
                <Link to={ROUTES.SHOP} className="text-primary-400 hover:text-accent-400 transition-colors duration-300">
                  Shop
                </Link>
              </li>
              <li>
                <Link to={ROUTES.ABOUT} className="text-primary-400 hover:text-accent-400 transition-colors duration-300">
                  About Us
                </Link>
              </li>
              <li>
                <Link to={`${ROUTES.ABOUT}#contact`} className="text-primary-400 hover:text-accent-400 transition-colors duration-300">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Service */}
          <div className="text-center md:text-left">
            <h3 className="text-xs uppercase tracking-[0.2em] text-accent-500 font-semibold mb-6">Customer Service</h3>
            <ul className="space-y-3 text-sm">
              <li>
                <Link to={`${ROUTES.CUSTOMER_SERVICE}#shipping`} className="text-primary-400 hover:text-accent-400 transition-colors duration-300">
                  Shipping Info
                </Link>
              </li>
              <li>
                <Link to={`${ROUTES.CUSTOMER_SERVICE}#returns`} className="text-primary-400 hover:text-accent-400 transition-colors duration-300">
                  Returns & Exchanges
                </Link>
              </li>
              <li>
                <Link to={`${ROUTES.CUSTOMER_SERVICE}#faq`} className="text-primary-400 hover:text-accent-400 transition-colors duration-300">
                  FAQ
                </Link>
              </li>
              <li>
                <Link to={`${ROUTES.CUSTOMER_SERVICE}#privacy`} className="text-primary-400 hover:text-accent-400 transition-colors duration-300">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="text-center md:text-left">
            <h3 className="text-xs uppercase tracking-[0.2em] text-accent-500 font-semibold mb-6">Get In Touch</h3>
            <div className="space-y-4 text-sm">
              <p>
                <span className="text-primary-500 text-xs uppercase tracking-wider">Email</span><br />
                <a href={`mailto:${CONTACT_INFO.EMAIL}`} className="text-primary-300 hover:text-accent-400 transition-colors duration-300">
                  {CONTACT_INFO.EMAIL}
                </a>
              </p>
              <p>
                <span className="text-primary-500 text-xs uppercase tracking-wider">Phone</span><br />
                <a href={`tel:${CONTACT_INFO.PHONE}`} className="text-primary-300 hover:text-accent-400 transition-colors duration-300">
                  {CONTACT_INFO.PHONE}
                </a>
              </p>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="h-px bg-linear-to-r from-transparent via-primary-700/50 to-transparent mb-8" />

        {/* Bottom Footer */}
        <div className="flex flex-col md:flex-row items-center justify-between text-xs text-primary-500">
          <p className="tracking-wide">
            © {currentYear} Anovia Candles. All rights reserved. Made with{' '}
            <Heart size={12} className="inline text-accent-500" /> by Anovia Team.
          </p>
          <div className="flex gap-6 mt-4 md:mt-0">
            <a href="#terms" className="hover:text-accent-400 transition-colors duration-300">
              Terms & Conditions
            </a>
            <Link to={`${ROUTES.CUSTOMER_SERVICE}#privacy`} className="hover:text-accent-400 transition-colors duration-300">
              Privacy Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
