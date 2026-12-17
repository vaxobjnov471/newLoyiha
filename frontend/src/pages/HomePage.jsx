import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  Award,
  BarChart3,
  BatteryCharging,
  Car,
  Check,
  ChevronDown,
  Fuel,
  HeartHandshake,
  Plus,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  Truck,
  Zap,
} from 'lucide-react';
import { POPULAR_BRANDS } from '../data/cars';
import { useCarStore } from '../store/useCarStore';
import { useAuthStore } from '../store/useAuthStore';
import { CarCard } from '../components/common/CarCard';
import { Button } from '../components/common/Button';
import { RevealSection } from '../components/common/RevealSection';
import { PricingModal } from '../components/common/PricingModal';
import { cn } from '../utils/cn';
import { formatNumber } from '../utils/format';
import { planService } from '../services/planService';
import { carService } from '../services/carService';
import { STORAGE_KEYS, writeStorage } from '../services/storageService';

const FEATURE_ICONS = [Search, ShieldCheck, BarChart3, HeartHandshake, Zap, Smartphone];
const PLAN_IDS = ['free', 'premium', 'dealer'];

export function HomePage() {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const cars = useCarStore((state) => state.cars);
  const refreshCars = useCarStore((state) => state.refreshCars);
  const user = useAuthStore((state) => state.user);
  const lang = i18n.language === 'en' ? 'en' : 'uz';

  const [brand, setBrand] = useState('');
  const [query, setQuery] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [selectedPlanId, setSelectedPlanId] = useState(null);
  const [planNotice, setPlanNotice] = useState('');
  const [brandCards, setBrandCards] = useState(POPULAR_BRANDS);

  // Smooth scroll when navigated from another route with state.scrollTo
  useEffect(() => {
    const sectionId = location.state?.scrollTo;
    const requestedPlanId = location.state?.selectedPlanId;
    if (!sectionId && !requestedPlanId) return;
    if (requestedPlanId && PLAN_IDS.includes(requestedPlanId)) {
      setSelectedPlanId(requestedPlanId);
    }
    const timer = setTimeout(() => {
      if (sectionId) {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 80);
    return () => clearTimeout(timer);
  }, [location.state]);

  // Brand counts come from PostgreSQL (active listings only), never hardcoded.
  useEffect(() => {
    let cancelled = false;
    carService.getBrands().then((brands) => {
      if (cancelled || !Array.isArray(brands) || brands.length === 0) return;
      setBrandCards(
        brands.map((item) => ({ name: item.name, count: Number(item.count) || 0 }))
      );
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const latestCars = cars.slice(0, 6);
  const featureItems = t('features.items', { returnObjects: true }) || [];
  const aboutPoints = t('about.points', { returnObjects: true }) || [];
  const plansRaw = t('pricing.plans', { returnObjects: true }) || [];
  const plans = useMemo(
    () =>
      (Array.isArray(plansRaw) ? plansRaw : []).map((plan, index) => ({
        ...plan,
        id: PLAN_IDS[index] || `plan-${index}`,
        priceUsd: index === 1 ? 19 : index === 2 ? 79 : 0,
        priceLabel: plan.price || (index === 1 ? '$19' : index === 2 ? '$79' : '$0'),
      })),
    [plansRaw]
  );
  const testimonials = t('testimonials.items', { returnObjects: true }) || [];
  const faqItems = t('faq.items', { returnObjects: true }) || [];

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (brand) params.set('brand', brand);
    if (query.trim()) params.set('q', query.trim());
    if (maxPrice.trim()) params.set('maxPrice', maxPrice.trim());
    const qs = params.toString();
    navigate(qs ? `/cars?${qs}` : '/cars');
  };

  const openPlan = (planId) => {
    if (!user) {
      navigate('/register', { state: { redirectTo: '/', selectedPlanId: planId, authRequired: true } });
      return;
    }
    setPlanNotice('');
    setSelectedPlanId(planId);
  };

  const handlePlanSuccess = async (data) => {
    if (data?.user) {
      // Keep session in sync with backend plan state
      writeStorage(STORAGE_KEYS.SESSION, data.user);
      useAuthStore.setState({ user: data.user });
    }
    await refreshCars();
    const planName = plans.find((p) => p.id === data?.subscription?.planId)?.name || '';
    setPlanNotice(t('pricing.payment.success', { plan: planName }));
    setSelectedPlanId(null);
  };

  return (
    <div className="pb-16">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden pb-16 pt-12 sm:pt-20 lg:pb-24 lg:pt-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-4xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-4 py-1.5 text-xs font-semibold text-cyan-600 dark:text-cyan-300">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {t('hero.badge')}
            </span>

            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-text-primary sm:text-5xl lg:text-6xl leading-[1.12]">
              {t('hero.title')}
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-text-secondary sm:text-lg">
              {t('hero.subtitle')}
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <Button as={Link} to="/cars" size="lg">
                {t('hero.browseCta')}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button as={Link} to="/sell" variant="secondary" size="lg">
                <Plus className="h-4 w-4" aria-hidden="true" />
                {t('nav.sellCar')}
              </Button>
            </div>
          </div>

          {/* Search Panel */}
          <search className="mx-auto mt-12 max-w-4xl">
            <form
              onSubmit={handleHeroSearch}
              className="rounded-3xl border border-border-subtle bg-bg-card/90 p-3 shadow-card backdrop-blur-xl sm:p-4"
            >
              <div className="grid gap-3 md:grid-cols-[1fr_1.3fr_1fr_auto] md:items-end">
                <div className="text-left">
                  <label
                    htmlFor="hero-brand"
                    className="mb-1.5 block px-1 text-xs font-semibold text-text-secondary"
                  >
                    {t('hero.search.brandLabel')}
                  </label>
                  <select
                    id="hero-brand"
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    className="avto-input w-full rounded-2xl border border-border-subtle bg-bg-primary px-3.5 text-sm text-text-primary transition-colors focus:border-cyan-400"
                  >
                    <option value="">{t('hero.search.brandPlaceholder')}</option>
                    {POPULAR_BRANDS.map((b) => (
                      <option key={b.name} value={b.name}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="text-left">
                  <label
                    htmlFor="hero-model"
                    className="mb-1.5 block px-1 text-xs font-semibold text-text-secondary"
                  >
                    {t('hero.search.modelLabel')}
                  </label>
                  <input
                    id="hero-model"
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t('hero.search.modelPlaceholder')}
                    className="avto-input w-full rounded-2xl border border-border-subtle bg-bg-primary px-3.5 text-sm text-text-primary placeholder:text-text-muted transition-colors focus:border-cyan-400"
                  />
                </div>

                <div className="text-left">
                  <label
                    htmlFor="hero-price"
                    className="mb-1.5 block px-1 text-xs font-semibold text-text-secondary"
                  >
                    {t('hero.search.priceLabel')}
                  </label>
                  <input
                    id="hero-price"
                    type="text"
                    inputMode="numeric"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value.replace(/[^\d]/g, ''))}
                    placeholder={t('hero.search.pricePlaceholder')}
                    className="avto-input w-full rounded-2xl border border-border-subtle bg-bg-primary px-3.5 text-sm text-text-primary placeholder:text-text-muted transition-colors focus:border-cyan-400"
                  />
                </div>

                <Button type="submit" size="lg" className="w-full md:w-auto">
                  <Search className="h-4 w-4" aria-hidden="true" />
                  {t('hero.search.submit')}
                </Button>
              </div>
            </form>
          </search>

          {/* Hero Stats */}
          <div className="mx-auto mt-10 grid max-w-3xl grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              { value: t('hero.stats.carsValue'), label: t('hero.stats.carsLabel') },
              { value: t('hero.stats.sellersValue'), label: t('hero.stats.sellersLabel') },
              { value: t('hero.stats.satisfactionValue'), label: t('hero.stats.satisfactionLabel') },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-border-subtle bg-bg-card/70 px-5 py-4 text-center shadow-card backdrop-blur-md"
              >
                <p className="text-2xl font-extrabold text-gradient sm:text-3xl">{stat.value}</p>
                <p className="mt-1 text-xs font-medium text-text-secondary sm:text-sm">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. QUICK CATEGORIES (Birbir-style category tiles adapted for cars) */}
      <RevealSection className="pt-10 pb-6">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-text-primary sm:text-3xl">
              {t('categories.title')}
            </h2>
            <Link
              to="/sell"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-cyan-600 hover:underline dark:text-cyan-400"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {t('nav.sellCar')}
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {[
              { label: t('car.bodyTypes.sedan'), to: '/cars?bodyType=sedan', icon: Car },
              { label: t('car.bodyTypes.suv'), to: '/cars?bodyType=suv', icon: Truck },
              { label: t('car.fuel.electric'), to: '/cars?fuel=electric', icon: BatteryCharging },
              { label: t('car.fuel.hybrid'), to: '/cars?fuel=hybrid', icon: Fuel },
              { label: t('categories.budget'), to: '/cars?maxPrice=20000', icon: Sparkles },
              { label: t('categories.all'), to: '/cars', icon: ArrowRight },
            ].map((cat) => {
              const Icon = cat.icon;
              return (
                <Link
                  key={cat.label}
                  to={cat.to}
                  className="group flex items-center justify-between gap-3 rounded-2xl border border-border-subtle bg-bg-card px-4 py-4 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-cyan-400/50"
                >
                  <span className="text-sm font-semibold text-text-primary">{cat.label}</span>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-600 transition-colors group-hover:bg-brand-gradient group-hover:text-white dark:text-cyan-400">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </RevealSection>

      {/* 2b. POPULAR BRANDS */}
      <RevealSection className="py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-cyan-500 dark:text-cyan-400">
                {t('brands.badge')}
              </span>
              <h2 className="mt-1 text-2xl font-bold text-text-primary sm:text-3xl">
                {t('brands.title')}
              </h2>
              <p className="mt-1 text-sm text-text-secondary">{t('brands.subtitle')}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-9">
            {brandCards.map((item) => (
              <Link
                key={item.name}
                to={`/cars?brand=${encodeURIComponent(item.name)}`}
                className="group flex flex-col items-center justify-center rounded-2xl border border-border-subtle bg-bg-card p-4 text-center shadow-card transition-all duration-200 hover:-translate-y-1 hover:border-cyan-400/50"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/10 text-sm font-extrabold text-cyan-600 transition-colors group-hover:bg-brand-gradient group-hover:text-white dark:text-cyan-400">
                  {item.name.slice(0, 2).toUpperCase()}
                </span>
                <span className="mt-2.5 text-sm font-semibold text-text-primary">{item.name}</span>
                <span className="mt-0.5 text-[11px] text-text-muted">
                  {t('brands.adsCount', { count: formatNumber(item.count, lang) })}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </RevealSection>

      {/* 3. NEWLY ADDED CARS (6 cards) */}
      <RevealSection className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-cyan-500 dark:text-cyan-400">
                {t('latestCars.badge')}
              </span>
              <h2 className="mt-1 text-2xl font-bold text-text-primary sm:text-3xl">
                {t('latestCars.title')}
              </h2>
              <p className="mt-1 text-sm text-text-secondary">{t('latestCars.subtitle')}</p>
            </div>
            <Button as={Link} to="/cars" variant="secondary" size="sm" className="self-start sm:self-auto">
              {t('latestCars.viewAll')}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {latestCars.map((car) => (
              <CarCard key={car.id} car={car} />
            ))}
          </div>
        </div>
      </RevealSection>

      {/* 4. ABOUT US */}
      <RevealSection id="about" className="scroll-mt-20 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <span className="inline-flex items-center rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-300">
                {t('about.badge')}
              </span>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-text-primary sm:text-4xl">
                {t('about.title')}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-text-secondary">
                {t('about.description')}
              </p>

              <ul className="mt-6 space-y-3">
                {Array.isArray(aboutPoints) &&
                  aboutPoints.map((point) => (
                    <li key={point} className="flex items-start gap-3 text-sm text-text-primary sm:text-base">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-500 dark:text-emerald-400">
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
              </ul>
            </div>

            <div className="relative">
              <div className="overflow-hidden rounded-3xl border border-border-subtle bg-bg-card p-2 shadow-card">
                <img
                  src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1100&q=80"
                  alt="AvtoUz premium vehicle showcase"
                  loading="lazy"
                  className="aspect-[16/10] w-full rounded-2xl object-cover"
                />
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-border-subtle bg-bg-card p-5 shadow-card">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-gradient text-white">
                      <Award className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-text-primary">{t('about.cardTitle')}</p>
                      <p className="text-xs text-text-secondary">{t('about.cardSubtitle')}</p>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-border-subtle bg-bg-card p-5 shadow-card flex flex-col justify-center">
                  <span className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                    {t('about.metricLabel')}
                  </span>
                  <span className="mt-1 text-3xl font-extrabold text-gradient">
                    {t('about.metricValue')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </RevealSection>

      {/* 5. FEATURES (6 icon cards) */}
      <RevealSection id="features" className="scroll-mt-20 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-cyan-500 dark:text-cyan-400">
              {t('features.badge')}
            </span>
            <h2 className="mt-2 text-3xl font-extrabold text-text-primary sm:text-4xl">
              {t('features.title')}
            </h2>
            <p className="mt-3 text-base text-text-secondary">{t('features.subtitle')}</p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.isArray(featureItems) &&
              featureItems.map((item, idx) => {
                const Icon = FEATURE_ICONS[idx % FEATURE_ICONS.length];
                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-border-subtle bg-bg-card p-6 shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:border-cyan-400/40"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-gradient text-white shadow-glow">
                      <Icon className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <h3 className="mt-5 text-lg font-bold text-text-primary">{item.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                      {item.description}
                    </p>
                  </div>
                );
              })}
          </div>
        </div>
      </RevealSection>

      {/* 6. PRICING (3 tiers, Premium highlighted) */}
      <RevealSection id="pricing" className="scroll-mt-20 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-cyan-500 dark:text-cyan-400">
              {t('pricing.badge')}
            </span>
            <h2 className="mt-2 text-3xl font-extrabold text-text-primary sm:text-4xl">
              {t('pricing.title')}
            </h2>
            <p className="mt-3 text-base text-text-secondary">{t('pricing.subtitle')}</p>
          </div>

          {planNotice && (
            <div
              role="status"
              className="mx-auto mt-8 max-w-2xl rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-center text-sm font-medium text-emerald-700 dark:text-emerald-300"
            >
              {planNotice}
            </div>
          )}

          <div className="mt-12 grid gap-6 lg:grid-cols-3 lg:items-stretch">
            {Array.isArray(plans) &&
              plans.map((plan, index) => {
                const isPopular = index === 1;
                const isCurrent = user?.plan === plan.id;
                return (
                  <div
                    key={plan.id}
                    className={cn(
                      'relative flex flex-col rounded-2xl p-7 transition-all duration-300 hover:-translate-y-1.5',
                      isPopular
                        ? 'border-2 border-cyan-400/70 bg-bg-card shadow-glow'
                        : 'border border-border-subtle bg-bg-card shadow-card'
                    )}
                  >
                    {isPopular && (
                      <span className="absolute -top-3.5 right-6 rounded-full bg-brand-gradient px-3.5 py-1 text-xs font-bold uppercase tracking-wide text-white shadow-glow">
                        {t('pricing.popularBadge')}
                      </span>
                    )}

                    <h3 className="text-xl font-bold text-text-primary">{plan.name}</h3>
                    <p className="mt-2 text-sm text-text-secondary">{plan.description}</p>

                    <div className="mt-6 flex items-baseline gap-1">
                      <span className="text-4xl font-extrabold text-text-primary">
                        {plan.priceLabel}
                      </span>
                      <span className="text-sm font-medium text-text-secondary">
                        {t('pricing.perMonth')}
                      </span>
                    </div>

                    <ul className="my-7 flex-1 space-y-3 text-sm text-text-secondary">
                      {plan.features?.map((feat) => (
                        <li key={feat} className="flex items-start gap-2.5">
                          <Check
                            className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500 dark:text-emerald-400"
                            aria-hidden="true"
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>

                    <Button
                      type="button"
                      variant={isCurrent ? 'outline' : isPopular ? 'primary' : 'secondary'}
                      className="w-full"
                      disabled={isCurrent}
                      onClick={() => openPlan(plan.id)}
                    >
                      {isCurrent ? t('pricing.currentPlan') : t('pricing.choosePlan')}
                    </Button>
                  </div>
                );
              })}
          </div>
        </div>
      </RevealSection>

      {/* 7. TESTIMONIALS */}
      <RevealSection className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-cyan-500 dark:text-cyan-400">
              {t('testimonials.badge')}
            </span>
            <h2 className="mt-2 text-3xl font-extrabold text-text-primary sm:text-4xl">
              {t('testimonials.title')}
            </h2>
            <p className="mt-3 text-base text-text-secondary">{t('testimonials.subtitle')}</p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {Array.isArray(testimonials) &&
              testimonials.map((item) => (
                <figure
                  key={item.name}
                  className="flex flex-col justify-between rounded-2xl border border-border-subtle bg-bg-card p-6 shadow-card transition-all duration-300 hover:-translate-y-1"
                >
                  <div>
                    <div className="mb-4 flex gap-1 text-amber-400" aria-label="5 out of 5 stars">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-current" aria-hidden="true" />
                      ))}
                    </div>
                    <blockquote className="text-sm leading-relaxed text-text-secondary">
                      &ldquo;{item.quote}&rdquo;
                    </blockquote>
                  </div>

                  <figcaption className="mt-6 flex items-center gap-3 border-t border-border-subtle pt-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-gradient text-sm font-bold text-white">
                      {item.name.charAt(0)}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-text-primary">{item.name}</p>
                      <p className="text-xs text-text-muted">{item.role}</p>
                    </div>
                  </figcaption>
                </figure>
              ))}
          </div>
        </div>
      </RevealSection>

      {/* 8. FAQ (Accessible native details accordion) */}
      <RevealSection className="py-20" aria-labelledby="faq-heading">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-cyan-500 dark:text-cyan-400">
              {t('faq.badge')}
            </span>
            <h2 id="faq-heading" className="mt-2 text-3xl font-extrabold text-text-primary sm:text-4xl">
              {t('faq.title')}
            </h2>
            <p className="mt-3 text-base text-text-secondary">{t('faq.subtitle')}</p>
          </div>

          <div className="mt-10 space-y-3">
            {Array.isArray(faqItems) &&
              faqItems.map((item, idx) => (
                <details
                  key={item.q}
                  open={idx === 0}
                  className="faq-item group rounded-2xl border border-border-subtle bg-bg-card shadow-card transition-colors open:border-cyan-400/50"
                >
                  <summary className="flex items-center justify-between gap-4 px-6 py-4 text-left text-base font-semibold text-text-primary">
                    <span>{item.q}</span>
                    <ChevronDown
                      className="h-5 w-5 shrink-0 text-cyan-500 transition-transform duration-200 group-open:rotate-180 dark:text-cyan-400"
                      aria-hidden="true"
                    />
                  </summary>
                  <div className="px-6 pb-5 pt-1 text-sm leading-relaxed text-text-secondary">
                    {item.a}
                  </div>
                </details>
              ))}
          </div>
        </div>
      </RevealSection>

      {/* 9. CTA BANNER */}
      {!user && (
        <RevealSection className="pt-8">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="relative overflow-hidden rounded-3xl border border-cyan-400/30 bg-bg-card p-8 text-center shadow-card sm:p-14">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-cyan-500/20 blur-3xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-emerald-500/20 blur-3xl"
              />

              <div className="relative z-10 mx-auto max-w-2xl">
                <h2 className="text-2xl font-extrabold text-text-primary sm:text-4xl">
                  {t('cta.title')}
                </h2>
                <p className="mt-4 text-base text-text-secondary">{t('cta.subtitle')}</p>
                <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                  <Button as={Link} to="/register" size="lg">
                    {t('cta.primary')}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button as={Link} to="/contact" variant="secondary" size="lg">
                    {t('cta.secondary')}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </RevealSection>
      )}

      <PricingModal
        open={Boolean(selectedPlanId)}
        selectedPlanId={selectedPlanId}
        plans={plans}
        onClose={() => setSelectedPlanId(null)}
        onSuccess={handlePlanSuccess}
      />
    </div>
  );
}
