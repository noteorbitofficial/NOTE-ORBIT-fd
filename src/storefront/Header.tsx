import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, Moon, Search, ShoppingBag, Sun, User, X } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export function Header() {
  const { settings } = useCms();
  const { itemCount, openDrawer } = useCart();
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchValue.trim();
    setSearchOpen(false);
    setMobileMenuOpen(false);
    navigate(q ? `/explore?q=${encodeURIComponent(q)}` : '/explore');
  };

  return (
    <>
      {settings.announcement.enabled && !bannerDismissed && (
        <div className="bg-[#172554] text-white text-xs">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2 sm:px-6 lg:px-8">
            <p className="truncate">
              {settings.announcement.text}{' '}
              <Link
                to={settings.announcement.linkPath}
                className="font-medium underline underline-offset-2 text-[#5EEAD4] hover:text-white ml-1 whitespace-nowrap"
              >
                {settings.announcement.linkText}
              </Link>
            </p>
            <button
              type="button"
              onClick={() => setBannerDismissed(true)}
              aria-label="Dismiss announcement"
              className="rounded p-0.5 text-white/75 hover:text-white shrink-0"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/95 dark:bg-[#0B1120]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 lg:gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Single-line brand wordmark */}
          <Link
            to="/"
            className="font-display text-xl font-bold tracking-tight text-[#172554] dark:text-white whitespace-nowrap shrink-0"
          >
            {settings.brandName}
          </Link>

          {/* Zone 2: Concise single-line CMS-controlled navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 lg:gap-7 text-sm font-medium"
          >
            {settings.navigation.slice(0, 5).map((item) => {
              const active =
                item.path === '/'
                  ? location.pathname === '/'
                  : location.pathname + location.search === item.path ||
                    (item.path === '/explore' && location.pathname === '/explore' && !location.search);
              return (
                <Link
                  key={item.label}
                  to={item.path}
                  className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
                    active
                      ? 'border-[#2563EB] text-[#172554] dark:text-white'
                      : 'border-transparent text-[#64748B] dark:text-slate-300 hover:text-[#0F172A] dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Action controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Toggle search bar"
              aria-expanded={searchOpen}
              className="rounded-md p-2 text-[#475569] dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-[#0F172A] dark:hover:text-white transition-colors"
            >
              <Search className="h-[18px] w-[18px]" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              className="rounded-md p-2 text-[#475569] dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-[#0F172A] dark:hover:text-white transition-colors"
            >
              {theme === 'light' ? (
                <Moon className="h-[18px] w-[18px]" aria-hidden="true" />
              ) : (
                <Sun className="h-[18px] w-[18px]" aria-hidden="true" />
              )}
            </button>

            <Link
              to={user ? '/account' : '/login'}
              aria-label={user ? 'Customer dashboard' : 'Sign in to account'}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-md px-2.5 py-2 text-sm font-medium text-[#475569] dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-[#0F172A] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              <User className="h-[18px] w-[18px]" aria-hidden="true" />
              <span className="hidden lg:inline">{user ? 'Account' : 'Sign In'}</span>
            </Link>

            <button
              type="button"
              onClick={openDrawer}
              aria-label={`Open shopping cart with ${itemCount} items`}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#2563EB] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#1D4ED8] transition-colors whitespace-nowrap shrink-0 min-h-[38px]"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span>Cart</span>
              <span className="tabular-nums font-mono text-[11px] bg-white/20 px-1.5 py-0.5 rounded-sm">
                {itemCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden rounded-md p-2 text-[#475569] dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] px-4 py-3 sm:px-6 lg:px-8">
            <form
              onSubmit={handleSearchSubmit}
              className="mx-auto flex max-w-2xl items-center gap-2"
            >
              <label htmlFor="header-search-input" className="sr-only">
                Search eBooks by title, author, or topic
              </label>
              <input
                id="header-search-input"
                type="search"
                autoFocus
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder="Search by book title, author, or topic..."
                className="min-w-0 flex-1 rounded-md border border-slate-300 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#111B33] px-4 py-2.5 text-sm text-[#0F172A] dark:text-white focus:border-[#2563EB] focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-md bg-[#172554] dark:bg-[#2563EB] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#1E3A8A] whitespace-nowrap"
              >
                Search
              </button>
            </form>
          </div>
        )}

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] px-4 py-4 space-y-1">
            {settings.navigation.map((item) => (
              <Link
                key={item.label}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-md px-3 py-2.5 text-sm font-medium text-[#0F172A] dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/explore?tag=new"
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-md px-3 py-2.5 text-sm font-medium text-[#0F172A] dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              New Arrivals
            </Link>
            <Link
              to="/contact"
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-md px-3 py-2.5 text-sm font-medium text-[#0F172A] dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Contact Us
            </Link>
            <Link
              to={user ? '/account' : '/login'}
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-md px-3 py-2.5 text-sm font-medium text-[#2563EB] dark:text-[#60A5FA] hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {user ? 'My Account & Library' : 'Sign In / Register'}
            </Link>
          </div>
        )}
      </header>
    </>
  );
}
