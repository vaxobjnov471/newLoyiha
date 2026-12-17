import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  CheckCircle2,
  Heart,
  Layers,
  ListChecks,
  Plus,
  Search,
  ShoppingCart,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { POPULAR_BRANDS } from '../data/cars';
import { useCarStore } from '../store/useCarStore';
import { useAuthStore } from '../store/useAuthStore';
import { CarCard } from '../components/common/CarCard';
import { Button } from '../components/common/Button';
import { formatPrice, formatUzPhoneMask } from '../utils/format';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=1000&q=80';

export function CarsPlaceholderPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language === 'en' ? 'en' : 'uz';
  const [searchParams, setSearchParams] = useSearchParams();

  const cars = useCarStore((state) => state.cars);
  const favoriteIds = useCarStore((state) => state.favoriteIds);
  const cartIds = useCarStore((state) => state.cartIds);
  const toggleFavorite = useCarStore((state) => state.toggleFavorite);
  const removeFromCart = useCarStore((state) => state.removeFromCart);
  const toggleCart = useCarStore((state) => state.toggleCart);
  const clearCart = useCarStore((state) => state.clearCart);
  const checkoutCart = useCarStore((state) => state.checkoutCart);
  const deleteCar = useCarStore((state) => state.deleteCar);
  const user = useAuthStore((state) => state.user);

  const brand = searchParams.get('brand') || '';
  const q = searchParams.get('q') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const fuel = searchParams.get('fuel') || '';
  const bodyType = searchParams.get('bodyType') || '';
  const sort = searchParams.get('sort') || 'newest';
  const view = searchParams.get('view') || '';

  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '+998 ');
  const [orderNote, setOrderNote] = useState('');
  const [orderError, setOrderError] = useState('');
  const [orderSuccess, setOrderSuccess] = useState(null);
  const [checkingOut, setCheckingOut] = useState(false);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next);
  };

  const filteredCars = useMemo(() => {
    let base = cars;
    if (view === 'favorites') {
      base = cars.filter((car) => favoriteIds.includes(car.id));
    } else if (view === 'cart') {
      base = cars.filter((car) => cartIds.includes(car.id));
    } else if (view === 'listings') {
      base = user ? cars.filter((car) => car.sellerId === user.id) : [];
    }

    const filtered = base.filter((car) => {
      if (brand && car.brand.toLowerCase() !== brand.toLowerCase()) return false;
      if (fuel && car.fuel?.toLowerCase() !== fuel.toLowerCase()) return false;
      if (bodyType && (car.bodyType || 'sedan').toLowerCase() !== bodyType.toLowerCase()) return false;
      if (q) {
        const needle = q.toLowerCase();
        const hay = `${car.brand} ${car.model} ${car.title || ''} ${car.city}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      if (maxPrice && Number(car.price) > Number(maxPrice)) return false;
      return true;
    });

    if (sort === 'price_asc') return [...filtered].sort((a, b) => a.price - b.price);
    if (sort === 'price_desc') return [...filtered].sort((a, b) => b.price - a.price);
    if (sort === 'year_desc') return [...filtered].sort((a, b) => b.year - a.year);
    return filtered;
  }, [cars, favoriteIds, cartIds, user, view, brand, fuel, bodyType, q, maxPrice, sort]);

  const hasFilters = Boolean(brand || q || maxPrice || fuel || bodyType);
  const totalCartPrice = useMemo(
    () => filteredCars.reduce((sum, item) => sum + Number(item.price || 0), 0),
    [filteredCars]
  );

  const handleCheckout = async (e) => {
    e.preventDefault();
    setOrderError('');
    const nameVal = (customerName || user?.name || '').trim();
    const phoneVal = (customerPhone || user?.phone || '').trim();
    if (nameVal.length < 2) {
      setOrderError(t('cartPage.nameRequired'));
      return;
    }
    if (phoneVal.replace(/\D/g, '').length < 9) {
      setOrderError(t('cartPage.phoneRequired'));
      return;
    }

    setCheckingOut(true);
    try {
      const result = await checkoutCart({
        customerName: nameVal,
        customerPhone: phoneVal,
        note: orderNote,
      });
      setOrderSuccess(result.order);
      setOrderNote('');
    } catch {
      setOrderError(t('cartPage.checkoutError'));
    } finally {
      setCheckingOut(false);
    }
  };

  const viewMeta = {
    favorites: {
      badge: t('nav.favorites'),
      title: t('favoritesPage.title'),
      subtitle: t('favoritesPage.subtitle', { count: filteredCars.length }),
      icon: Heart,
    },
    cart: {
      badge: t('nav.cart'),
      title: t('cartPage.title'),
      subtitle: t('cartPage.subtitle', { count: filteredCars.length }),
      icon: ShoppingCart,
    },
    listings: {
      badge: t('nav.myListings'),
      title: t('listingsPage.title'),
      subtitle: t('listingsPage.subtitle', { count: filteredCars.length }),
      icon: ListChecks,
    },
    profile: {
      badge: t('nav.profile'),
      title: user?.name || t('nav.profile'),
      subtitle: user?.email || '',
      icon: User,
    },
    admin: {
      badge: t('nav.adminPanel'),
      title: t('adminPage.title'),
      subtitle: t('adminPage.subtitle', { count: cars.length }),
      icon: Layers,
    },
  };

  const currentMeta = viewMeta[view] || {
    badge: t('carsPage.badge'),
    title: t('carsPage.title'),
    subtitle: t('carsPage.subtitle', { count: cars.length }),
    icon: Layers,
  };
  const HeaderIcon = currentMeta.icon;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header Banner */}
      <div className="mb-8 rounded-3xl border border-cyan-400/25 bg-bg-card p-6 shadow-card sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-300">
              <HeaderIcon className="h-3.5 w-3.5" aria-hidden="true" />
              {currentMeta.badge}
            </span>
            <h1 className="mt-3 text-3xl font-extrabold text-text-primary sm:text-4xl">
              {currentMeta.title}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-text-secondary sm:text-base">
              {currentMeta.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-center">
            {view && (
              <Button as={Link} to="/cars" variant="secondary" size="sm">
                {t('nav.catalog')}
              </Button>
            )}
            <Button as={Link} to="/sell" size="sm">
              <Plus className="h-4 w-4" aria-hidden="true" />
              {t('nav.sellCar')}
            </Button>
          </div>
        </div>

        {/* Filter bar for Catalog */}
        {(!view || view === 'catalog') && (
          <div className="mt-6 grid gap-3 border-t border-border-subtle pt-5 sm:grid-cols-2 lg:grid-cols-6">
            <div className="relative lg:col-span-2">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"
                aria-hidden="true"
              />
              <input
                type="search"
                value={q}
                onChange={(e) => updateParam('q', e.target.value)}
                placeholder={t('hero.search.modelPlaceholder')}
                className="avto-input w-full rounded-2xl border border-border-subtle bg-bg-primary pl-10 pr-3.5 text-sm text-text-primary placeholder:text-text-muted focus:border-cyan-400"
              />
            </div>

            <select
              value={brand}
              onChange={(e) => updateParam('brand', e.target.value)}
              aria-label={t('hero.search.brandLabel')}
              className="avto-input rounded-2xl border border-border-subtle bg-bg-primary px-3.5 text-sm text-text-primary focus:border-cyan-400"
            >
              <option value="">{t('common.allBrands')}</option>
              {POPULAR_BRANDS.map((b) => (
                <option key={b.name} value={b.name}>
                  {b.name}
                </option>
              ))}
            </select>

            <select
              value={fuel}
              onChange={(e) => updateParam('fuel', e.target.value)}
              aria-label={t('carDetail.specs.fuel')}
              className="avto-input rounded-2xl border border-border-subtle bg-bg-primary px-3.5 text-sm text-text-primary focus:border-cyan-400"
            >
              <option value="">{t('carsPage.allFuels')}</option>
              <option value="petrol">{t('car.fuel.petrol')}</option>
              <option value="hybrid">{t('car.fuel.hybrid')}</option>
              <option value="electric">{t('car.fuel.electric')}</option>
              <option value="diesel">{t('car.fuel.diesel')}</option>
            </select>

            <input
              type="text"
              inputMode="numeric"
              value={maxPrice}
              onChange={(e) => updateParam('maxPrice', e.target.value.replace(/[^\d]/g, ''))}
              placeholder={t('hero.search.priceLabel')}
              className="avto-input rounded-2xl border border-border-subtle bg-bg-primary px-3.5 text-sm text-text-primary placeholder:text-text-muted focus:border-cyan-400"
            />

            <select
              value={sort}
              onChange={(e) => updateParam('sort', e.target.value)}
              aria-label={t('carsPage.sortLabel')}
              className="avto-input rounded-2xl border border-border-subtle bg-bg-primary px-3.5 text-sm text-text-primary focus:border-cyan-400"
            >
              <option value="newest">{t('carsPage.sort.newest')}</option>
              <option value="price_asc">{t('carsPage.sort.priceAsc')}</option>
              <option value="price_desc">{t('carsPage.sort.priceDesc')}</option>
              <option value="year_desc">{t('carsPage.sort.yearDesc')}</option>
            </select>
          </div>
        )}

        {hasFilters && (!view || view === 'catalog') && (
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-text-secondary">{t('carsPage.activeQuery')}:</span>
            {brand && (
              <span className="rounded-full bg-cyan-500/15 px-3 py-1 font-semibold text-cyan-600 dark:text-cyan-300">
                {brand}
              </span>
            )}
            {q && (
              <span className="rounded-full bg-cyan-500/15 px-3 py-1 font-semibold text-cyan-600 dark:text-cyan-300">
                &ldquo;{q}&rdquo;
              </span>
            )}
            {fuel && (
              <span className="rounded-full bg-cyan-500/15 px-3 py-1 font-semibold text-cyan-600 dark:text-cyan-300">
                {t(`car.fuel.${fuel}`)}
              </span>
            )}
            {maxPrice && (
              <span className="rounded-full bg-emerald-500/15 px-3 py-1 font-semibold text-emerald-600 dark:text-emerald-300">
                ≤ ${maxPrice}
              </span>
            )}
            <button
              type="button"
              onClick={() => setSearchParams({})}
              className="inline-flex items-center gap-1 rounded-full border border-border-subtle px-2.5 py-1 font-semibold text-text-secondary hover:text-text-primary"
            >
              <X className="h-3 w-3" aria-hidden="true" />
              {t('carsPage.clearQuery')}
            </button>
          </div>
        )}
      </div>

      {/* Profile View */}
      {view === 'profile' ? (
        <div className="rounded-3xl border border-border-subtle bg-bg-card p-8 shadow-card">
          {!user ? (
            <div className="text-center py-8">
              <p className="text-text-secondary">{t('auth.login.redirectNotice')}</p>
              <Button as={Link} to="/login" className="mt-4">
                {t('nav.signIn')}
              </Button>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-3">
              <div className="rounded-2xl border border-border-subtle bg-bg-primary p-5">
                <p className="text-xs text-text-muted">{t('auth.register.nameLabel')}</p>
                <p className="mt-1 text-lg font-bold text-text-primary">{user.name}</p>
                <p className="mt-3 text-xs text-text-muted">{t('auth.register.emailLabel')}</p>
                <p className="mt-1 text-sm font-medium text-text-secondary">{user.email}</p>
                <p className="mt-3 text-xs text-text-muted">{t('auth.register.phoneLabel')}</p>
                <p className="mt-1 text-sm font-medium text-text-secondary">{user.phone || '-'}</p>
              </div>
              <Link
                to="/cars?view=favorites"
                className="rounded-2xl border border-border-subtle bg-bg-primary p-5 transition-colors hover:border-cyan-400/50"
              >
                <Heart className="h-6 w-6 text-rose-500" aria-hidden="true" />
                <p className="mt-3 text-3xl font-extrabold text-text-primary">{favoriteIds.length}</p>
                <p className="mt-1 text-sm text-text-secondary">{t('nav.favorites')}</p>
              </Link>
              <Link
                to="/cars?view=cart"
                className="rounded-2xl border border-border-subtle bg-bg-primary p-5 transition-colors hover:border-cyan-400/50"
              >
                <ShoppingCart className="h-6 w-6 text-cyan-500" aria-hidden="true" />
                <p className="mt-3 text-3xl font-extrabold text-text-primary">{cartIds.length}</p>
                <p className="mt-1 text-sm text-text-secondary">{t('nav.cart')}</p>
              </Link>
            </div>
          )}
        </div>
      ) : view === 'cart' ? (
        /* Cart View */
        orderSuccess ? (
          <div className="rounded-3xl border border-emerald-500/30 bg-bg-card p-10 text-center shadow-card">
            <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-500" aria-hidden="true" />
            <h2 className="mt-4 text-2xl font-extrabold text-text-primary">
              {t('cartPage.orderSuccessTitle')}
            </h2>
            <p className="mt-2 text-sm text-text-secondary">
              {t('cartPage.orderSuccessText', {
                id: orderSuccess.id,
                total: formatPrice(orderSuccess.totalPrice, lang),
              })}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button
                onClick={() => {
                  setOrderSuccess(null);
                  setSearchParams({});
                }}
              >
                {t('nav.catalog')}
              </Button>
            </div>
          </div>
        ) : filteredCars.length === 0 ? (
          <div className="rounded-2xl border border-border-subtle bg-bg-card p-12 text-center shadow-card">
            <ShoppingCart className="mx-auto h-12 w-12 text-text-muted" aria-hidden="true" />
            <h2 className="mt-4 text-xl font-bold text-text-primary">{t('cartPage.emptyTitle')}</h2>
            <p className="mt-2 text-sm text-text-secondary">{t('cartPage.emptyText')}</p>
            <Button as={Link} to="/cars" variant="primary" className="mt-6">
              {t('hero.browseCta')}
            </Button>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-8">
              {filteredCars.map((car) => (
                <div
                  key={car.id}
                  className="flex flex-col gap-4 rounded-2xl border border-border-subtle bg-bg-card p-4 shadow-card sm:flex-row sm:items-center"
                >
                  <Link
                    to={`/cars/${car.id}`}
                    className="aspect-[16/10] w-full shrink-0 overflow-hidden rounded-xl bg-slate-200 sm:w-44 dark:bg-slate-800"
                  >
                    <img
                      src={car.images?.[0] || FALLBACK_IMAGE}
                      alt={car.title || `${car.brand} ${car.model}`}
                      className="h-full w-full object-cover"
                    />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/cars/${car.id}`}
                      className="text-lg font-bold text-text-primary hover:text-cyan-500"
                    >
                      {car.title || `${car.brand} ${car.model}`}
                    </Link>
                    <p className="mt-1 text-xs text-text-secondary">
                      {car.year} • {car.city} • {t(`car.fuel.${car.fuel}`)}
                    </p>
                    <p className="mt-2 text-xl font-extrabold text-gradient">
                      {formatPrice(car.price, lang)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 self-end sm:self-center">
                    <Button as={Link} to={`/cars/${car.id}`} variant="secondary" size="sm">
                      {t('car.viewDetails')}
                    </Button>
                    <button
                      type="button"
                      onClick={() => removeFromCart(car.id)}
                      aria-label={t('carDetail.removeFromCart')}
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-border-subtle text-rose-500 transition-colors hover:bg-rose-500/10"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}

              <div className="flex justify-end">
                <Button type="button" variant="outline" size="sm" onClick={clearCart}>
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  {t('cartPage.clearCart')}
                </Button>
              </div>
            </div>

            <div className="lg:col-span-4">
              <form
                onSubmit={handleCheckout}
                className="sticky top-24 rounded-2xl border border-border-subtle bg-bg-card p-6 shadow-card space-y-4"
              >
                <h2 className="text-lg font-bold text-text-primary">{t('cartPage.summaryTitle')}</h2>
                <div className="flex items-center justify-between border-b border-border-subtle pb-3 text-sm">
                  <span className="text-text-secondary">{t('cartPage.itemsCount')}</span>
                  <span className="font-bold text-text-primary">{filteredCars.length}</span>
                </div>
                <div className="flex items-center justify-between text-base">
                  <span className="font-semibold text-text-secondary">{t('cartPage.totalLabel')}</span>
                  <span className="text-2xl font-extrabold text-gradient">
                    {formatPrice(totalCartPrice, lang)}
                  </span>
                </div>

                {orderError && (
                  <p role="alert" className="rounded-xl bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-500">
                    {orderError}
                  </p>
                )}

                <div>
                  <label htmlFor="cart-name" className="mb-1 block text-xs font-semibold text-text-secondary">
                    {t('auth.register.nameLabel')}
                  </label>
                  <input
                    id="cart-name"
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder={t('auth.register.namePlaceholder')}
                    className="avto-input w-full rounded-xl border border-border-subtle bg-bg-primary px-3.5 text-sm text-text-primary focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label htmlFor="cart-phone" className="mb-1 block text-xs font-semibold text-text-secondary">
                    {t('auth.register.phoneLabel')}
                  </label>
                  <input
                    id="cart-phone"
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(formatUzPhoneMask(e.target.value))}
                    placeholder="+998 90 123 45 67"
                    className="avto-input w-full rounded-xl border border-border-subtle bg-bg-primary px-3.5 text-sm text-text-primary focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label htmlFor="cart-note" className="mb-1 block text-xs font-semibold text-text-secondary">
                    {t('cartPage.noteLabel')}
                  </label>
                  <textarea
                    id="cart-note"
                    rows={2}
                    value={orderNote}
                    onChange={(e) => setOrderNote(e.target.value)}
                    placeholder={t('cartPage.notePlaceholder')}
                    className="w-full rounded-xl border border-border-subtle bg-bg-primary p-3 text-sm text-text-primary focus:border-cyan-400"
                  />
                </div>

                <Button type="submit" size="lg" disabled={checkingOut} className="w-full">
                  {checkingOut ? t('common.loading') : t('cartPage.checkoutBtn')}
                </Button>
              </form>
            </div>
          </div>
        )
      ) : view === 'favorites' ? (
        filteredCars.length === 0 ? (
          <div className="rounded-2xl border border-border-subtle bg-bg-card p-12 text-center shadow-card">
            <Heart className="mx-auto h-12 w-12 text-rose-500/50" aria-hidden="true" />
            <h2 className="mt-4 text-xl font-bold text-text-primary">{t('favoritesPage.emptyTitle')}</h2>
            <p className="mt-2 text-sm text-text-secondary">{t('favoritesPage.emptyText')}</p>
            <Button as={Link} to="/cars" variant="primary" className="mt-6">
              {t('hero.browseCta')}
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredCars.map((car) => {
              const title = car.title || `${car.brand} ${car.model}`;
              const isInCart = cartIds.includes(car.id);
              return (
                <div
                  key={car.id}
                  className="flex flex-col gap-4 rounded-2xl border border-border-subtle bg-bg-card p-4 shadow-card sm:flex-row sm:items-center"
                >
                  <Link
                    to={`/cars/${car.id}`}
                    className="aspect-[16/10] w-full shrink-0 overflow-hidden rounded-xl bg-slate-200 sm:w-52 dark:bg-slate-800"
                  >
                    <img
                      src={car.images?.[0] || FALLBACK_IMAGE}
                      alt={title}
                      className="h-full w-full object-cover"
                    />
                  </Link>

                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/cars/${car.id}`}
                      className="text-xl font-bold text-text-primary transition-colors hover:text-cyan-500"
                    >
                      {title}
                    </Link>
                    <p className="mt-1 text-sm text-text-secondary">
                      {car.year} • {car.city} • {t(`car.fuel.${car.fuel}`)}
                    </p>
                    <p className="mt-2 text-2xl font-extrabold text-cyan-500">
                      {formatPrice(car.price, lang)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    <Button
                      type="button"
                      variant={isInCart ? 'secondary' : 'primary'}
                      size="sm"
                      onClick={() => toggleCart(car.id)}
                      aria-pressed={isInCart}
                    >
                      {isInCart ? (
                        <>
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          {t('car.inCart')}
                        </>
                      ) : (
                        <>
                          <ShoppingCart className="h-4 w-4" aria-hidden="true" />
                          {t('car.addToCart')}
                        </>
                      )}
                    </Button>
                    <Button as={Link} to={`/cars/${car.id}`} variant="secondary" size="sm">
                      {t('car.viewDetails')}
                    </Button>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(car.id)}
                      aria-label={t('car.favoriteRemove')}
                      title={t('car.favoriteRemove')}
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-rose-500/20 text-rose-500 transition-colors hover:bg-rose-500/10"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : filteredCars.length === 0 ? (
        <div className="rounded-2xl border border-border-subtle bg-bg-card p-12 text-center shadow-card">
          <h2 className="text-xl font-bold text-text-primary">
            {view === 'favorites'
              ? t('favoritesPage.emptyTitle')
              : view === 'listings'
                ? t('listingsPage.emptyTitle')
                : t('carsPage.emptyTitle')}
          </h2>
          <p className="mt-2 text-sm text-text-secondary">
            {view === 'favorites'
              ? t('favoritesPage.emptyText')
              : view === 'listings'
                ? t('listingsPage.emptyText')
                : t('carsPage.emptyText')}
          </p>
          {view === 'listings' ? (
            <Button as={Link} to="/sell" variant="primary" className="mt-6">
              <Plus className="h-4 w-4" aria-hidden="true" />
              {t('nav.sellCar')}
            </Button>
          ) : view === 'favorites' ? (
            <Button as={Link} to="/cars" variant="primary" className="mt-6">
              {t('hero.browseCta')}
            </Button>
          ) : (
            <Button onClick={() => setSearchParams({})} variant="primary" className="mt-6">
              {t('carsPage.clearQuery')}
            </Button>
          )}
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCars.map((car) => (
            <div key={car.id} className="relative flex flex-col">
              <CarCard car={car} />
              {(view === 'listings' || (view === 'admin' && user?.role === 'admin')) && (
                <button
                  type="button"
                  onClick={() => deleteCar(car.id)}
                  className="mt-2 inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-500 transition-colors hover:bg-rose-500/20"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {t('listingsPage.deleteBtn')}
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="mt-10 text-center">
        <Button as={Link} to="/" variant="outline">
          {t('common.backHome')}
        </Button>
      </div>
    </div>
  );
}
