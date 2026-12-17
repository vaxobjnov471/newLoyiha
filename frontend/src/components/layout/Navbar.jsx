import { useEffect, useId, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ChevronDown,
  Heart,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  Plus,
  ShoppingCart,
  User,
  X,
} from 'lucide-react';
import { Logo } from '../common/Logo';
import { Button } from '../common/Button';
import { useThemeStore } from '../../store/useThemeStore';
import { useAuthStore } from '../../store/useAuthStore';
import { useCarStore } from '../../store/useCarStore';
import { cn } from '../../utils/cn';

const SECTION_LINKS = [
  { id: 'about', key: 'nav.about' },
  { id: 'features', key: 'nav.features' },
  { id: 'pricing', key: 'nav.pricing' },
];

export function Navbar() {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();

  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const cartCount = useCarStore((state) => state.cartIds.length);
  const favCount = useCarStore((state) => state.favoriteIds.length);

  const [activeSection, setActiveSection] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const dropdownRef = useRef(null);
  const drawerCloseBtnRef = useRef(null);
  const menuBtnRef = useRef(null);
  const dropdownId = useId();
  const drawerId = useId();

  const currentLang = i18n.language === 'en' ? 'en' : 'uz';

  // Track active section on HomePage via IntersectionObserver
  useEffect(() => {
    if (location.pathname !== '/') {
      setActiveSection(null);
      return;
    }

    const sectionIds = ['about', 'features', 'pricing'];
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    if (elements.length === 0 || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-35% 0px -45% 0px', threshold: [0.1, 0.4] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [location.pathname]);

  // Close menus on route change
  useEffect(() => {
    setDropdownOpen(false);
    setDrawerOpen(false);
  }, [location.pathname, location.search]);

  // Outside click & Escape for user dropdown
  useEffect(() => {
    if (!dropdownOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') setDropdownOpen(false);
    };
    const handleClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('keydown', handleKey);
    document.addEventListener('mousedown', handleClick);
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.removeEventListener('mousedown', handleClick);
    };
  }, [dropdownOpen]);

  // Escape and focus management for mobile drawer
  useEffect(() => {
    if (!drawerOpen) return;
    drawerCloseBtnRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (e) => {
      if (e.key === 'Escape') {
        setDrawerOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleKey);
    };
  }, [drawerOpen]);

  const handleSectionClick = (sectionId) => {
    setDrawerOpen(false);
    if (location.pathname === '/') {
      const target = document.getElementById(sectionId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setActiveSection(sectionId);
      }
    } else {
      navigate('/', { state: { scrollTo: sectionId } });
    }
  };

  const handleLogoClick = () => {
    setActiveSection(null);
    setDrawerOpen(false);
    if (location.pathname === '/') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleLogout = () => {
    logout();
    setDropdownOpen(false);
    setDrawerOpen(false);
    navigate('/');
  };

  const userInitial = user?.name?.trim()?.charAt(0)?.toUpperCase() || 'U';

  const navLinkClass = (isActive) =>
    cn(
      'relative inline-flex items-center px-3 py-2 text-sm font-medium rounded-full transition-colors whitespace-nowrap',
      isActive
        ? 'text-cyan-600 dark:text-cyan-400 bg-cyan-500/10 font-semibold after:absolute after:bottom-1 after:left-1/2 after:-translate-x-1/2 after:h-0.5 after:w-5 after:rounded-full after:bg-brand-gradient'
        : 'text-text-secondary hover:text-text-primary hover:bg-slate-900/5 dark:hover:bg-white/5'
    );

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-border-subtle glass-surface">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          {/* 1. Logo */}
          <Logo onClick={handleLogoClick} className="shrink-0" />

          {/* 2. Desktop Links */}
          <nav aria-label={t('nav.primaryNav')} className="hidden lg:flex items-center gap-1">
            {SECTION_LINKS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSectionClick(item.id)}
                className={navLinkClass(location.pathname === '/' && activeSection === item.id)}
              >
                {t(item.key)}
              </button>
            ))}
            <Link
              to="/contact"
              aria-current={location.pathname === '/contact' ? 'page' : undefined}
              className={navLinkClass(location.pathname === '/contact')}
            >
              {t('nav.contact')}
            </Link>
            <Link
              to="/cars"
              aria-current={location.pathname.startsWith('/cars') ? 'page' : undefined}
              className={navLinkClass(location.pathname.startsWith('/cars'))}
            >
              {t('nav.catalog')}
            </Link>
          </nav>

          {/* 3-7. Desktop Right Controls */}
          <div className="hidden lg:flex items-center gap-2.5 shrink-0">
            {/* Language Switcher Pill: UZB | ENG */}
            <div
              role="group"
              aria-label="Language switcher"
              className="inline-flex items-center rounded-full border border-border-subtle bg-slate-200/70 p-0.5 dark:bg-slate-900/70"
            >
              <button
                type="button"
                onClick={() => i18n.changeLanguage('uz')}
                aria-pressed={currentLang === 'uz'}
                className={cn(
                  'rounded-full px-2.5 py-1 text-xs font-bold transition-all',
                  currentLang === 'uz'
                    ? 'bg-brand-gradient text-white shadow-sm'
                    : 'text-text-secondary hover:text-text-primary'
                )}
              >
                UZB
              </button>
              <button
                type="button"
                onClick={() => i18n.changeLanguage('en')}
                aria-pressed={currentLang === 'en'}
                className={cn(
                  'rounded-full px-2.5 py-1 text-xs font-bold transition-all',
                  currentLang === 'en'
                    ? 'bg-brand-gradient text-white shadow-sm'
                    : 'text-text-secondary hover:text-text-primary'
                )}
              >
                ENG
              </button>
            </div>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? t('nav.switchToLight') : t('nav.switchToDark')}
              className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-bg-card px-3 py-1.5 text-xs font-semibold text-text-primary transition-colors hover:border-cyan-400/50"
            >
              {theme === 'dark' ? t('nav.lightLabel') : t('nav.darkLabel')}
            </button>

            {/* Favorites & Cart Badges */}
            <Link
              to="/cars?view=favorites"
              aria-label={`${t('nav.favorites')} (${favCount})`}
              title={t('nav.favorites')}
              className={cn(
                'relative flex h-10 w-10 items-center justify-center rounded-full border bg-bg-card transition-colors hover:border-cyan-400/50 hover:text-text-primary',
                location.pathname === '/cars' && location.search.includes('view=favorites')
                  ? 'border-rose-400/60 text-rose-500'
                  : 'border-border-subtle text-text-secondary'
              )}
            >
              <Heart className="h-4 w-4" aria-hidden="true" />
              <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand-gradient px-1 text-[10px] font-bold text-white">
                {favCount}
              </span>
            </Link>

            <Link
              to="/cars?view=cart"
              aria-label={`${t('nav.cart')} (${cartCount})`}
              title={t('nav.cart')}
              className={cn(
                'relative flex h-10 w-10 items-center justify-center rounded-full border bg-bg-card transition-colors hover:border-cyan-400/50 hover:text-text-primary',
                location.pathname === '/cars' && location.search.includes('view=cart')
                  ? 'border-cyan-400/60 text-cyan-500'
                  : 'border-border-subtle text-text-secondary'
              )}
            >
              <ShoppingCart className="h-4 w-4" aria-hidden="true" />
              <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand-gradient px-1 text-[10px] font-bold text-white">
                {cartCount}
              </span>
            </Link>

            {/* Sell Car CTA (like Birbir "Sotish +") */}
            <Link
              to="/sell"
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold transition-all whitespace-nowrap shadow-sm',
                location.pathname === '/sell'
                  ? 'bg-brand-gradient text-white shadow-glow'
                  : 'bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100'
              )}
            >
              <span>{t('nav.sellCar')}</span>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>

            {/* Auth Actions / User Dropdown */}
            {!user ? (
              <div className="flex items-center gap-2 pl-1">
                <Link
                  to="/login"
                  className="px-3 py-2 text-sm font-semibold text-text-primary transition-colors hover:text-cyan-500 dark:hover:text-cyan-400 whitespace-nowrap"
                >
                  {t('nav.signIn')}
                </Link>
                <Button as={Link} to="/register" size="sm" className="whitespace-nowrap">
                  {t('nav.getStarted')}
                </Button>
              </div>
            ) : (
              <div ref={dropdownRef} className="relative pl-1">
                <button
                  type="button"
                  onClick={() => setDropdownOpen((prev) => !prev)}
                  aria-expanded={dropdownOpen}
                  aria-controls={dropdownId}
                  className="inline-flex items-center gap-2 rounded-full border border-border-subtle bg-bg-card py-1 pl-1 pr-3 text-sm font-semibold text-text-primary transition-colors hover:border-cyan-400/50"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-gradient text-sm font-bold text-white">
                    {userInitial}
                  </span>
                  <span className="max-w-[110px] truncate">{user.name}</span>
                  <ChevronDown
                    className={cn(
                      'h-4 w-4 text-text-secondary transition-transform',
                      dropdownOpen && 'rotate-180'
                    )}
                    aria-hidden="true"
                  />
                </button>

                {dropdownOpen && (
                  <div
                    id={dropdownId}
                    className="absolute right-0 mt-2 w-56 rounded-2xl border border-border-subtle bg-bg-card p-2 shadow-card"
                  >
                    <div className="mb-1 border-b border-border-subtle px-3 py-2">
                      <p className="truncate text-sm font-semibold text-text-primary">{user.name}</p>
                      <p className="truncate text-xs text-text-secondary">{user.email}</p>
                    </div>
                    <Link
                      to="/cars?view=profile"
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-text-secondary transition-colors hover:bg-slate-900/5 hover:text-text-primary dark:hover:bg-white/5"
                    >
                      <User className="h-4 w-4 text-cyan-400" aria-hidden="true" />
                      {t('nav.profile')}
                    </Link>
                    <Link
                      to="/cars?view=listings"
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-text-secondary transition-colors hover:bg-slate-900/5 hover:text-text-primary dark:hover:bg-white/5"
                    >
                      <ListChecks className="h-4 w-4 text-cyan-400" aria-hidden="true" />
                      {t('nav.myListings')}
                    </Link>
                    <Link
                      to="/cars?view=cart"
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-text-secondary transition-colors hover:bg-slate-900/5 hover:text-text-primary dark:hover:bg-white/5"
                    >
                      <ShoppingCart className="h-4 w-4 text-cyan-400" aria-hidden="true" />
                      {t('nav.cart')} ({cartCount})
                    </Link>
                    <Link
                      to="/cars?view=favorites"
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-text-secondary transition-colors hover:bg-slate-900/5 hover:text-text-primary dark:hover:bg-white/5"
                    >
                      <Heart className="h-4 w-4 text-cyan-400" aria-hidden="true" />
                      {t('nav.favorites')} ({favCount})
                    </Link>
                    {user.role === 'admin' && (
                      <Link
                        to="/cars?view=admin"
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-emerald-600 transition-colors hover:bg-emerald-500/10 dark:text-emerald-400"
                      >
                        <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                        {t('nav.adminPanel')}
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="mt-1 flex w-full items-center gap-2.5 rounded-xl border-t border-border-subtle px-3 py-2 pt-2.5 text-left text-sm font-medium text-rose-500 transition-colors hover:bg-rose-500/10"
                    >
                      <LogOut className="h-4 w-4" aria-hidden="true" />
                      {t('nav.logout')}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 8. Mobile Right Controls (Cart/Fav + Hamburger) */}
          <div className="flex lg:hidden items-center gap-2">
            <Link
              to="/cars?view=favorites"
              aria-label={`${t('nav.favorites')} (${favCount})`}
              className="relative flex h-10 w-10 items-center justify-center rounded-full border border-border-subtle bg-bg-card text-text-secondary"
            >
              <Heart className="h-4 w-4" aria-hidden="true" />
              <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand-gradient px-1 text-[10px] font-bold text-white">
                {favCount}
              </span>
            </Link>
            <Link
              to="/cars?view=cart"
              aria-label={`${t('nav.cart')} (${cartCount})`}
              className="relative flex h-10 w-10 items-center justify-center rounded-full border border-border-subtle bg-bg-card text-text-secondary"
            >
              <ShoppingCart className="h-4 w-4" aria-hidden="true" />
              <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand-gradient px-1 text-[10px] font-bold text-white">
                {cartCount}
              </span>
            </Link>
            <button
              ref={menuBtnRef}
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label={t('nav.openMenu')}
              aria-expanded={drawerOpen}
              aria-controls={drawerId}
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-border-subtle bg-bg-card text-text-primary"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Side Drawer */}
      {drawerOpen && (
        <div
          id={drawerId}
          role="dialog"
          aria-modal="true"
          aria-label={t('nav.primaryNav')}
          className="fixed inset-0 z-50 flex justify-end lg:hidden"
        >
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={() => {
              setDrawerOpen(false);
              menuBtnRef.current?.focus();
            }}
            aria-hidden="true"
          />

          <div className="relative z-10 flex h-full w-full max-w-xs flex-col overflow-y-auto border-l border-border-subtle bg-bg-primary p-5 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <Logo onClick={handleLogoClick} />
              <button
                ref={drawerCloseBtnRef}
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  menuBtnRef.current?.focus();
                }}
                aria-label={t('nav.closeMenu')}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-border-subtle bg-bg-card text-text-primary"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Links */}
            <nav aria-label={t('nav.primaryNav')} className="flex flex-col gap-1.5">
              {SECTION_LINKS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSectionClick(item.id)}
                  className={cn(
                    'flex w-full items-center rounded-xl px-4 py-3 text-left text-base font-medium transition-colors',
                    location.pathname === '/' && activeSection === item.id
                      ? 'bg-cyan-500/10 text-cyan-500 dark:text-cyan-400 font-semibold'
                      : 'text-text-primary hover:bg-slate-900/5 dark:hover:bg-white/5'
                  )}
                >
                  {t(item.key)}
                </button>
              ))}
              <Link
                to="/contact"
                aria-current={location.pathname === '/contact' ? 'page' : undefined}
                className={cn(
                  'rounded-xl px-4 py-3 text-base font-medium transition-colors',
                  location.pathname === '/contact'
                    ? 'bg-cyan-500/10 text-cyan-500 dark:text-cyan-400 font-semibold'
                    : 'text-text-primary hover:bg-slate-900/5 dark:hover:bg-white/5'
                )}
              >
                {t('nav.contact')}
              </Link>
              <Link
                to="/cars"
                aria-current={location.pathname.startsWith('/cars') ? 'page' : undefined}
                className={cn(
                  'rounded-xl px-4 py-3 text-base font-medium transition-colors',
                  location.pathname.startsWith('/cars')
                    ? 'bg-cyan-500/10 text-cyan-500 dark:text-cyan-400 font-semibold'
                    : 'text-text-primary hover:bg-slate-900/5 dark:hover:bg-white/5'
                )}
              >
                {t('nav.catalog')}
              </Link>
              <Link
                to="/sell"
                aria-current={location.pathname === '/sell' ? 'page' : undefined}
                className="mt-1 flex items-center justify-center gap-2 rounded-xl bg-brand-gradient px-4 py-3 text-base font-bold text-white shadow-glow"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                {t('nav.sellCar')}
              </Link>
            </nav>

            {/* Controls: Language & Theme */}
            <div className="my-6 space-y-3 border-y border-border-subtle py-5">
              <div className="flex items-center justify-between gap-2">
                <div
                  role="group"
                  aria-label="Language switcher"
                  className="inline-flex items-center rounded-full border border-border-subtle bg-slate-200/70 p-0.5 dark:bg-slate-900/70"
                >
                  <button
                    type="button"
                    onClick={() => i18n.changeLanguage('uz')}
                    aria-pressed={currentLang === 'uz'}
                    className={cn(
                      'rounded-full px-3 py-1.5 text-xs font-bold transition-all',
                      currentLang === 'uz'
                        ? 'bg-brand-gradient text-white'
                        : 'text-text-secondary'
                    )}
                  >
                    UZB
                  </button>
                  <button
                    type="button"
                    onClick={() => i18n.changeLanguage('en')}
                    aria-pressed={currentLang === 'en'}
                    className={cn(
                      'rounded-full px-3 py-1.5 text-xs font-bold transition-all',
                      currentLang === 'en'
                        ? 'bg-brand-gradient text-white'
                        : 'text-text-secondary'
                    )}
                  >
                    ENG
                  </button>
                </div>

                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label={theme === 'dark' ? t('nav.switchToLight') : t('nav.switchToDark')}
                  className="inline-flex items-center rounded-full border border-border-subtle bg-bg-card px-3.5 py-2 text-xs font-semibold text-text-primary"
                >
                  {theme === 'dark' ? t('nav.lightLabel') : t('nav.darkLabel')}
                </button>
              </div>
            </div>

            {/* Auth Section */}
            {!user ? (
              <div className="mt-auto flex flex-col gap-3">
                <Button as={Link} to="/login" variant="secondary" className="w-full">
                  {t('nav.signIn')}
                </Button>
                <Button as={Link} to="/register" variant="primary" className="w-full">
                  {t('nav.getStarted')}
                </Button>
              </div>
            ) : (
              <div className="mt-auto space-y-2">
                <div className="flex items-center gap-3 rounded-2xl border border-border-subtle bg-bg-card p-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-gradient text-base font-bold text-white">
                    {userInitial}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-text-primary">{user.name}</p>
                    <p className="truncate text-xs text-text-secondary">{user.email}</p>
                  </div>
                </div>
                <Link
                  to="/cars?view=profile"
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-text-primary hover:bg-slate-900/5 dark:hover:bg-white/5"
                >
                  <User className="h-4 w-4 text-cyan-400" aria-hidden="true" />
                  {t('nav.profile')}
                </Link>
                <Link
                  to="/cars?view=listings"
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-text-primary hover:bg-slate-900/5 dark:hover:bg-white/5"
                >
                  <ListChecks className="h-4 w-4 text-cyan-400" aria-hidden="true" />
                  {t('nav.myListings')}
                </Link>
                {user.role === 'admin' && (
                  <Link
                    to="/cars?view=admin"
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-emerald-500 hover:bg-emerald-500/10"
                  >
                    <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                    {t('nav.adminPanel')}
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-rose-500 hover:bg-rose-500/10"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  {t('nav.logout')}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
