import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Check,
  Fuel,
  Gauge,
  Heart,
  MapPin,
  Settings2,
  ShoppingCart,
  Sparkles,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useCarStore } from '../../store/useCarStore';
import { formatNumber, formatPrice } from '../../utils/format';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=1000&q=80';

export function CarCard({ car }) {
  const { t, i18n } = useTranslation();
  const favoriteIds = useCarStore((state) => state.favoriteIds);
  const cartIds = useCarStore((state) => state.cartIds);
  const addToFavorites = useCarStore((state) => state.addToFavorites);
  const toggleFavorite = useCarStore((state) => state.toggleFavorite);
  const toggleCart = useCarStore((state) => state.toggleCart);

  const [imgSrc, setImgSrc] = useState(car.images?.[0] || FALLBACK_IMAGE);

  useEffect(() => {
    setImgSrc(car.images?.[0] || FALLBACK_IMAGE);
  }, [car.images]);

  const lang = i18n.language === 'en' ? 'en' : 'uz';
  const title = car.title || `${car.brand} ${car.model}`;
  const isFavorite = favoriteIds.includes(car.id);
  const isInCart = cartIds.includes(car.id);

  const handleFavoriteClick = () => {
    if (isFavorite) {
      toggleFavorite(car.id);
    } else {
      addToFavorites(car.id);
    }
  };

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-border-subtle bg-bg-card shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:border-cyan-400/40">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-200 dark:bg-slate-800">
        <Link to={`/cars/${car.id}`} className="block h-full w-full">
          <img
            src={imgSrc}
            alt={title}
            loading="lazy"
            onError={() => {
              if (imgSrc !== FALLBACK_IMAGE) setImgSrc(FALLBACK_IMAGE);
            }}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-950/75 to-transparent" />

        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-950/70 px-3 py-1 text-xs font-medium text-white backdrop-blur-md">
            <MapPin className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
            {car.city}
          </span>
          {car.negotiable && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/85 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              {t('car.negotiable')}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleFavoriteClick}
          aria-label={isFavorite ? t('car.favoriteRemove') : t('car.favoriteAdd')}
          aria-pressed={isFavorite}
          title={isFavorite ? t('car.favoriteRemove') : t('car.favoriteAdd')}
          className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-slate-950/65 text-white backdrop-blur-md transition-all hover:scale-105 hover:bg-slate-950/90"
        >
          <Heart
            className={`h-4 w-4 transition-colors ${
              isFavorite ? 'fill-rose-500 text-rose-500' : 'text-white'
            }`}
            aria-hidden="true"
          />
        </button>

        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
          <span className="rounded-full bg-brand-gradient px-3.5 py-1 text-sm font-bold text-white shadow-glow">
            {formatPrice(car.price, lang)}
          </span>
          {car.color && (
            <span className="rounded-full bg-slate-950/65 px-2.5 py-1 text-[11px] font-medium capitalize text-white backdrop-blur-md">
              {t(`car.colors.${car.color}`, { defaultValue: car.color })}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-3 flex items-start justify-between gap-2">
          <Link
            to={`/cars/${car.id}`}
            className="text-lg font-bold text-text-primary transition-colors group-hover:text-cyan-500 dark:group-hover:text-cyan-400"
          >
            {title}
          </Link>
          <span className="shrink-0 rounded-lg border border-border-subtle px-2 py-0.5 text-xs font-semibold text-text-secondary">
            {car.year}
          </span>
        </div>

        <p className="mb-4 line-clamp-2 text-sm text-text-secondary">
          {car.description?.[lang] || car.description?.uz}
        </p>

        <div className="mt-auto grid grid-cols-3 gap-2 border-t border-border-subtle pt-4 text-xs text-text-secondary">
          <div className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-cyan-500 dark:text-cyan-400" aria-hidden="true" />
            <span className="truncate">{car.year}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Gauge className="h-3.5 w-3.5 shrink-0 text-emerald-500 dark:text-emerald-400" aria-hidden="true" />
            <span className="truncate">
              {formatNumber(car.mileage, lang)} {t('common.km')}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Fuel className="h-3.5 w-3.5 shrink-0 text-cyan-500 dark:text-cyan-400" aria-hidden="true" />
            <span className="truncate">{t(`car.fuel.${car.fuel}`)}</span>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-border-subtle pt-3 text-xs">
          <span className="inline-flex items-center gap-1 text-text-muted">
            <Settings2 className="h-3.5 w-3.5" aria-hidden="true" />
            {t(`car.transmission.${car.transmission}`)}
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => toggleCart(car.id)}
              aria-pressed={isInCart}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${
                isInCart
                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                  : 'border border-border-subtle bg-bg-primary text-text-primary hover:border-cyan-400/60 hover:text-cyan-500'
              }`}
            >
              {isInCart ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  {t('car.inCart')}
                </>
              ) : (
                <>
                  <ShoppingCart className="h-3.5 w-3.5" aria-hidden="true" />
                  {t('car.addToCart')}
                </>
              )}
            </button>

            <Link
              to={`/cars/${car.id}`}
              className="font-semibold text-cyan-600 hover:underline dark:text-cyan-400"
            >
              {t('car.viewDetails')} →
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
