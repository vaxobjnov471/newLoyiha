import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowLeft,
  Calendar,
  Car,
  Check,
  Fuel,
  Gauge,
  Heart,
  Layers,
  MapPin,
  Palette,
  Phone,
  Settings2,
  ShoppingCart,
  Trash2,
} from 'lucide-react';
import { carService } from '../services/carService';
import { useCarStore } from '../store/useCarStore';
import { formatDate, formatNumber, formatPrice } from '../utils/format';
import { Button } from '../components/common/Button';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=1000&q=80';

export function CarDetailPlaceholderPage() {
  const { id } = useParams();
  const { t, i18n } = useTranslation();
  const lang = i18n.language === 'en' ? 'en' : 'uz';

  const cars = useCarStore((state) => state.cars);
  const favoriteIds = useCarStore((state) => state.favoriteIds);
  const cartIds = useCarStore((state) => state.cartIds);
  const addToFavorites = useCarStore((state) => state.addToFavorites);
  const toggleFavorite = useCarStore((state) => state.toggleFavorite);
  const addToCart = useCarStore((state) => state.addToCart);
  const removeFromCart = useCarStore((state) => state.removeFromCart);

  const storeCar = cars.find((item) => item.id === id) || null;
  const [car, setCar] = useState(storeCar);
  const [loading, setLoading] = useState(!storeCar);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [imgSrc, setImgSrc] = useState(storeCar?.images?.[0] || FALLBACK_IMAGE);

  useEffect(() => {
    let active = true;
    setLoading(!storeCar);
    carService.getById(id).then((fetched) => {
      if (!active) return;
      if (fetched) setCar(fetched);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [id]);

  const images = car?.images?.length ? car.images : [FALLBACK_IMAGE];

  useEffect(() => {
    setActiveImageIdx(0);
    setImgSrc(images[0] || FALLBACK_IMAGE);
  }, [car?.id]);

  useEffect(() => {
    setImgSrc(images[activeImageIdx] || FALLBACK_IMAGE);
  }, [activeImageIdx, car?.images]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-center text-text-secondary">
        {t('common.loading')}
      </div>
    );
  }

  if (!car) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-3xl font-extrabold text-text-primary">{t('carDetail.notFound')}</h1>
        <Button as={Link} to="/cars" className="mt-6">
          {t('carDetail.backToCatalog')}
        </Button>
      </div>
    );
  }

  const isFavorite = favoriteIds.includes(car.id);
  const isInCart = cartIds.includes(car.id);
  const title = car.title || `${car.brand} ${car.model}`;
  const sellerPhone = car.contactPhone || car.seller?.phone || '+998 90 123 45 67';
  const sellerName = car.contactName || car.seller?.name || 'AvtoUz Seller';

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        to="/cars"
        className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-text-secondary transition-colors hover:text-cyan-500 dark:hover:text-cyan-400"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {t('carDetail.backToCatalog')}
      </Link>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="overflow-hidden rounded-3xl border border-border-subtle bg-bg-card shadow-card">
            <img
              src={imgSrc}
              alt={title}
              onError={() => {
                if (imgSrc !== FALLBACK_IMAGE) setImgSrc(FALLBACK_IMAGE);
              }}
              className="aspect-[16/10] w-full object-cover"
            />
          </div>

          {images.length > 1 && (
            <div className="grid grid-cols-5 gap-3">
              {images.map((src, idx) => (
                <button
                  key={`${src}-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={`overflow-hidden rounded-xl border-2 transition-all ${
                    activeImageIdx === idx
                      ? 'border-cyan-400 shadow-glow'
                      : 'border-border-subtle opacity-75 hover:opacity-100'
                  }`}
                >
                  <img
                    src={src}
                    alt={`${title} ${idx + 1}`}
                    className="aspect-[16/10] w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-2xl border border-border-subtle bg-bg-card p-6 shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-bold text-cyan-600 dark:text-cyan-300">
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                {t('carDetail.badge')}
              </span>
              {car.negotiable && (
                <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  {t('car.negotiable')}
                </span>
              )}
            </div>

            <h1 className="mt-3 text-3xl font-extrabold text-text-primary">{title}</h1>
            <p className="mt-2 text-3xl font-extrabold text-gradient">
              {formatPrice(car.price, lang)}
            </p>
            <p className="mt-1 text-xs text-text-muted">{formatDate(car.createdAt, lang)}</p>

            <p className="mt-4 text-sm leading-relaxed text-text-secondary">
              {car.description?.[lang] || car.description?.uz}
            </p>

            <dl className="mt-6 grid grid-cols-2 gap-3 border-t border-border-subtle pt-5 text-sm">
              {[
                { icon: Calendar, label: t('carDetail.specs.year'), value: car.year },
                {
                  icon: Gauge,
                  label: t('carDetail.specs.mileage'),
                  value: `${formatNumber(car.mileage, lang)} ${t('common.km')}`,
                },
                {
                  icon: Fuel,
                  label: t('carDetail.specs.fuel'),
                  value: t(`car.fuel.${car.fuel}`),
                },
                {
                  icon: Settings2,
                  label: t('carDetail.specs.transmission'),
                  value: t(`car.transmission.${car.transmission}`),
                },
                { icon: MapPin, label: t('carDetail.specs.city'), value: car.city },
                {
                  icon: Palette,
                  label: t('carDetail.specs.color'),
                  value: t(`car.colors.${car.color}`, { defaultValue: car.color }),
                },
                {
                  icon: Car,
                  label: t('carDetail.specs.bodyType'),
                  value: t(`car.bodyTypes.${car.bodyType || 'sedan'}`, {
                    defaultValue: car.bodyType || 'sedan',
                  }),
                },
              ].map((spec) => {
                const Icon = spec.icon;
                return (
                  <div key={spec.label} className="rounded-xl bg-bg-primary p-3">
                    <dt className="flex items-center gap-1.5 text-xs text-text-muted">
                      <Icon className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                      {spec.label}
                    </dt>
                    <dd className="mt-1 font-semibold capitalize text-text-primary">{spec.value}</dd>
                  </div>
                );
              })}
            </dl>
          </div>

          {/* Add to Cart & Favorites Card (replaces Stage 2 notice) */}
          <div className="rounded-2xl border border-cyan-400/35 bg-bg-card p-6 shadow-card space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row">
              {isInCart ? (
                <>
                  <Button as={Link} to="/cars?view=cart" size="lg" className="flex-1">
                    <Check className="h-4 w-4" aria-hidden="true" />
                    {t('carDetail.goToCart')}
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="lg"
                    onClick={() => removeFromCart(car.id)}
                    aria-label={t('carDetail.removeFromCart')}
                    title={t('carDetail.removeFromCart')}
                  >
                    <Trash2 className="h-4 w-4 text-rose-500" aria-hidden="true" />
                  </Button>
                </>
              ) : (
                <Button
                  type="button"
                  size="lg"
                  onClick={() => addToCart(car.id)}
                  className="flex-1"
                >
                  <ShoppingCart className="h-4 w-4" aria-hidden="true" />
                  {t('carDetail.addToCart')}
                </Button>
              )}

              <Button
                type="button"
                variant="secondary"
                size="lg"
                onClick={() => {
                  if (isFavorite) {
                    toggleFavorite(car.id);
                  } else {
                    addToFavorites(car.id);
                  }
                }}
                aria-pressed={isFavorite}
              >
                <Heart
                  className={`h-4 w-4 ${isFavorite ? 'fill-rose-500 text-rose-500' : ''}`}
                  aria-hidden="true"
                />
                {isFavorite ? t('carDetail.favorited') : t('carDetail.addToFavorites')}
              </Button>
            </div>

            <div className="border-t border-border-subtle pt-4 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs text-text-muted">{t('carDetail.sellerLabel')}</p>
                  <p className="font-bold text-text-primary">{sellerName}</p>
                  {(car.address || car.landmark) && (
                    <p className="mt-0.5 text-xs text-text-secondary">
                      {[car.address, car.landmark].filter(Boolean).join(' • ')}
                    </p>
                  )}
                </div>
                <a
                  href={`tel:${sellerPhone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-xs font-bold text-emerald-600 transition-colors hover:bg-emerald-500/20 dark:text-emerald-400"
                >
                  <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                  {sellerPhone}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
