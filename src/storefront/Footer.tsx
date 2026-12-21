import { Link } from 'react-router-dom';
import { useCms } from '../context/CmsContext';

export function Footer() {
  const { settings } = useCms();

  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-[#172554] text-slate-200">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <Link to="/" className="font-display text-2xl font-bold tracking-tight text-white">
              {settings.brandName}
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-slate-300 max-w-xs">
              {settings.footer.summary}
            </p>
            <p className="mt-4 text-xs text-slate-400">{settings.contact.email}</p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">Bookstore</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
              <li>
                <Link to="/explore" className="hover:text-white transition-colors">
                  Explore Books
                </Link>
              </li>
              <li>
                <Link to="/explore?tag=bestseller" className="hover:text-white transition-colors">
                  Bestsellers
                </Link>
              </li>
              <li>
                <Link to="/explore?tag=new" className="hover:text-white transition-colors">
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link to="/explore?view=categories" className="hover:text-white transition-colors">
                  Categories
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">Customer Care</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
              <li>
                <Link to="/account" className="hover:text-white transition-colors">
                  My Digital Library
                </Link>
              </li>
              <li>
                <Link to="/pages/faq" className="hover:text-white transition-colors">
                  FAQ
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  Contact Support
                </Link>
              </li>
              <li>
                <Link to="/pages/about-us" className="hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">Legal & Policies</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
              <li>
                <Link to="/pages/privacy-policy" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/pages/terms-and-conditions" className="hover:text-white transition-colors">
                  Terms & Conditions
                </Link>
              </li>
              <li>
                <Link to="/pages/refund-policy" className="hover:text-white transition-colors">
                  Refund Policy
                </Link>
              </li>
              <li className="pt-2 flex items-center gap-4 text-xs text-slate-400">
                <a
                  href={settings.contact.social.twitter}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors"
                >
                  X
                </a>
                <a
                  href={settings.contact.social.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors"
                >
                  Instagram
                </a>
                <a
                  href={settings.contact.social.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors"
                >
                  LinkedIn
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>{settings.footer.copyright}</p>
          <p>Secure digital delivery in PDF & EPUB · {settings.contact.address}</p>
        </div>
      </div>
    </footer>
  );
}
