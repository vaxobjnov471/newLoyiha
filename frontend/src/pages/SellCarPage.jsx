import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Compass,
  ImagePlus,
  Loader2,
  LogIn,
  MapPin,
  MessageSquare,
  Phone,
  Plus,
  Send,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { POPULAR_BRANDS } from '../data/cars';
import { carService } from '../services/carService';
import { useAuthStore } from '../store/useAuthStore';
import { useCarStore } from '../store/useCarStore';
import { Button } from '../components/common/Button';
import { formatUzPhoneMask } from '../utils/format';

const DRAFT_STORAGE_KEY = 'avtouz_sell_draft';

const COLOR_OPTIONS = [
  { id: 'white', hex: '#f8fafc', border: 'border-slate-300' },
  { id: 'black', hex: '#0f172a', border: 'border-slate-700' },
  { id: 'silver', hex: '#cbd5e1', border: 'border-slate-400' },
  { id: 'gray', hex: '#64748b', border: 'border-slate-500' },
  { id: 'blue', hex: '#2563eb', border: 'border-blue-600' },
  { id: 'red', hex: '#dc2626', border: 'border-red-600' },
  { id: 'emerald', hex: '#059669', border: 'border-emerald-600' },
  { id: 'pearl', hex: '#fef3c7', border: 'border-amber-200' },
];

const CITY_COORDS = {
  Toshkent: { lat: 41.311081, lng: 69.240562 },
  Samarqand: { lat: 39.6542, lng: 66.9597 },
  Buxoro: { lat: 39.7747, lng: 64.4286 },
  Namangan: { lat: 40.9983, lng: 71.6726 },
  Andijon: { lat: 40.7821, lng: 72.3442 },
  "Farg'ona": { lat: 40.3842, lng: 71.7843 },
  Xorazm: { lat: 41.55, lng: 60.6333 },
  Qashqadaryo: { lat: 38.86, lng: 65.79 },
};

const EXTRA_BRANDS = ['Jetour', 'Chery', 'Volkswagen', 'Skoda', 'Li Auto', 'Zeekr'];

export function SellCarPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const login = useAuthStore((state) => state.login);
  const createCar = useCarStore((state) => state.createCar);

  const fileInputRef = useRef(null);

  const savedDraft = useMemo(() => {
    try {
      const raw = sessionStorage.getItem(DRAFT_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, []);

  const [images, setImages] = useState(savedDraft?.images || []);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [uploadingImages, setUploadingImages] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const [brand, setBrand] = useState(savedDraft?.brand || '');
  const [model, setModel] = useState(savedDraft?.model || '');
  const [title, setTitle] = useState(savedDraft?.title || '');

  const [color, setColor] = useState(savedDraft?.color || 'white');
  const [year, setYear] = useState(savedDraft?.year || '2024');
  const [mileage, setMileage] = useState(savedDraft?.mileage || '');
  const [bodyType, setBodyType] = useState(savedDraft?.bodyType || 'sedan');
  const [fuel, setFuel] = useState(savedDraft?.fuel || 'petrol');
  const [transmission, setTransmission] = useState(savedDraft?.transmission || 'automatic');

  const [price, setPrice] = useState(savedDraft?.price || '');
  const [negotiable, setNegotiable] = useState(savedDraft?.negotiable ?? true);
  const [exchangePossible, setExchangePossible] = useState(savedDraft?.exchangePossible ?? false);

  const [description, setDescription] = useState(savedDraft?.description || '');

  const [city, setCity] = useState(savedDraft?.city || 'Toshkent');
  const [address, setAddress] = useState(savedDraft?.address || '');
  const [landmark, setLandmark] = useState(savedDraft?.landmark || '');
  const [canDeliver, setCanDeliver] = useState(savedDraft?.canDeliver ?? false);
  const [coords, setCoords] = useState(savedDraft?.coords || CITY_COORDS.Toshkent);
  const [locating, setLocating] = useState(false);

  const [contactName, setContactName] = useState(savedDraft?.contactName || user?.name || '');
  const [contactPhone, setContactPhone] = useState(savedDraft?.contactPhone || user?.phone || '+998 ');
  const [contactMethods, setContactMethods] = useState(
    savedDraft?.contactMethods || ['phone', 'telegram', 'chat']
  );

  const [submitting, setSubmitting] = useState(false);
  const [demoLoggingIn, setDemoLoggingIn] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [createdCar, setCreatedCar] = useState(null);

  useEffect(() => {
    if (user) {
      if (!contactName) setContactName(user.name || '');
      if (!contactPhone || contactPhone === '+998 ') setContactPhone(user.phone || '+998 ');
    }
  }, [user]);

  useEffect(() => {
    try {
      sessionStorage.setItem(
        DRAFT_STORAGE_KEY,
        JSON.stringify({
          images,
          brand,
          model,
          title,
          color,
          year,
          mileage,
          bodyType,
          fuel,
          transmission,
          price,
          negotiable,
          exchangePossible,
          description,
          city,
          address,
          landmark,
          canDeliver,
          coords,
          contactName,
          contactPhone,
          contactMethods,
        })
      );
    } catch {
      // ignore storage errors
    }
  }, [
    images,
    brand,
    model,
    title,
    color,
    year,
    mileage,
    bodyType,
    fuel,
    transmission,
    price,
    negotiable,
    exchangePossible,
    description,
    city,
    address,
    landmark,
    canDeliver,
    coords,
    contactName,
    contactPhone,
    contactMethods,
  ]);

  const allBrands = useMemo(() => {
    const names = POPULAR_BRANDS.map((b) => b.name);
    EXTRA_BRANDS.forEach((b) => {
      if (!names.includes(b)) names.push(b);
    });
    return names;
  }, []);

  const handleFilesSelected = async (fileList) => {
    const files = Array.from(fileList || []).filter((f) => f.type.startsWith('image/'));
    if (files.length === 0) return;

    const remaining = 10 - images.length;
    if (remaining <= 0) return;
    const slice = files.slice(0, remaining);

    setUploadingImages(true);
    setErrorMsg('');
    try {
      const urls = await carService.uploadImages(slice);
      setImages((prev) => [...prev, ...urls].slice(0, 10));
    } catch {
      // No local DataURL fallback: a failed upload must not look like a
      // successfully stored listing photo.
      setErrorMsg(t('sellPage.errors.uploadFailed'));
    } finally {
      setUploadingImages(false);
    }
  };

  const handleAddImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed || images.length >= 10) return;
    setImages((prev) => [...prev, trimmed]);
    setImageUrlInput('');
  };

  const handleDetectLocation = () => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          lat: Number(pos.coords.latitude.toFixed(5)),
          lng: Number(pos.coords.longitude.toFixed(5)),
        });
        if (!address) {
          setAddress(`${city}, markaziy ko'cha`);
        }
        setLocating(false);
      },
      () => {
        setLocating(false);
      },
      { timeout: 6000 }
    );
  };

  const handleCityChange = (nextCity) => {
    setCity(nextCity);
    if (CITY_COORDS[nextCity]) {
      setCoords(CITY_COORDS[nextCity]);
    }
  };

  const toggleContactMethod = (method) => {
    setContactMethods((prev) =>
      prev.includes(method) ? prev.filter((m) => m !== method) : [...prev, method]
    );
  };

  const handleQuickDemoLogin = async () => {
    setDemoLoggingIn(true);
    setErrorMsg('');
    try {
      await login({ email: 'user@avto.uz', password: 'user123' });
    } catch {
      setErrorMsg(t('sellPage.errors.authFailed'));
    } finally {
      setDemoLoggingIn(false);
    }
  };

  // Checklist completion state matching the video's right-hand progress list
  const checklist = useMemo(
    () => [
      {
        id: 'sell-photos',
        label: t('sellPage.steps.photos'),
        done: images.length >= 1,
      },
      {
        id: 'sell-name',
        label: t('sellPage.steps.nameModel'),
        done: Boolean(brand.trim() && model.trim()),
      },
      {
        id: 'sell-specs',
        label: t('sellPage.steps.specsColor'),
        done: Boolean(color && Number(year) >= 1970 && mileage !== ''),
      },
      {
        id: 'sell-terms',
        label: t('sellPage.steps.terms'),
        done: Number(price) > 0,
      },
      {
        id: 'sell-desc',
        label: t('sellPage.steps.description'),
        done: description.trim().length >= 10,
      },
      {
        id: 'sell-location',
        label: t('sellPage.steps.location'),
        done: Boolean(city && (address.trim() || landmark.trim())),
      },
      {
        id: 'sell-contact',
        label: t('sellPage.steps.contact'),
        done: Boolean(user && contactPhone.replace(/\D/g, '').length >= 9),
      },
    ],
    [images, brand, model, color, year, mileage, price, description, city, address, landmark, user, contactPhone, t]
  );

  const completedCount = checklist.filter((item) => item.done).length;
  const progressPercent = Math.round((completedCount / checklist.length) * 100);

  const scrollToSection = (sectionId) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!user) {
      scrollToSection('sell-contact');
      setErrorMsg(t('sellPage.errors.loginRequired'));
      return;
    }
    if (!brand.trim() || !model.trim()) {
      scrollToSection('sell-name');
      setErrorMsg(t('sellPage.errors.brandModelRequired'));
      return;
    }
    if (!price || Number(price) <= 0) {
      scrollToSection('sell-terms');
      setErrorMsg(t('sellPage.errors.priceRequired'));
      return;
    }
    if (description.trim().length < 10) {
      scrollToSection('sell-desc');
      setErrorMsg(t('sellPage.errors.descriptionRequired'));
      return;
    }

    setSubmitting(true);
    try {
      const car = await createCar({
        brand: brand.trim(),
        model: model.trim(),
        title: title.trim() || `${brand.trim()} ${model.trim()}`,
        year: Number(year) || 2024,
        price: Number(price),
        mileage: Number(mileage) || 0,
        fuel,
        transmission,
        bodyType,
        color,
        city,
        address: address.trim() || `${city} markazi`,
        landmark: landmark.trim(),
        lat: coords?.lat ?? null,
        lng: coords?.lng ?? null,
        negotiable,
        canDeliver,
        exchangePossible,
        contactName: contactName.trim() || user.name,
        contactPhone: contactPhone.trim() || user.phone,
        sellerId: user.id,
        contactMethods: contactMethods.length ? contactMethods : ['phone', 'chat'],
        descriptionUz: description.trim(),
        descriptionEn: description.trim(),
        images:
          images.length > 0
            ? images
            : [
                'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=1000&q=80',
              ],
      });

      sessionStorage.removeItem(DRAFT_STORAGE_KEY);
      setCreatedCar(car);
    } catch (err) {
      const code = err?.message;
      if (code === 'BRAND_MODEL_REQUIRED') {
        setErrorMsg(t('sellPage.errors.brandModelRequired'));
      } else if (code === 'INVALID_PRICE') {
        setErrorMsg(t('sellPage.errors.priceRequired'));
      } else if (code === 'DESCRIPTION_REQUIRED') {
        setErrorMsg(t('sellPage.errors.descriptionRequired'));
      } else {
        setErrorMsg(t('sellPage.errors.submitFailed'));
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (createdCar) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
        <div className="rounded-3xl border border-emerald-500/30 bg-bg-card p-8 shadow-card sm:p-10">
          <CheckCircle2 className="mx-auto h-16 w-16 text-emerald-500" aria-hidden="true" />
          <h1 className="mt-4 text-3xl font-extrabold text-text-primary">
            {t('sellPage.successTitle')}
          </h1>
          <p className="mt-2 text-sm text-text-secondary">
            {t('sellPage.successText', {
              car: `${createdCar.brand} ${createdCar.model}`,
            })}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button onClick={() => navigate(`/cars/${createdCar.id}`)}>
              {t('sellPage.viewListing')}
            </Button>
            <Button as={Link} to="/cars?view=listings" variant="secondary">
              {t('nav.myListings')}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const mapBbox = `${coords.lng - 0.03},${coords.lat - 0.02},${coords.lng + 0.03},${coords.lat + 0.02}`;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Page Title */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-300">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {t('sellPage.badge')}
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-text-primary sm:text-4xl">
            {t('sellPage.title')}
          </h1>
          <p className="mt-1.5 text-sm text-text-secondary sm:text-base">
            {t('sellPage.subtitle')}
          </p>
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="mb-6 flex items-center gap-2.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3.5 text-sm font-medium text-rose-600 dark:text-rose-400"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-12">
        {/* LEFT COLUMN — Main Step Cards (like the uploaded video) */}
        <div className="space-y-6 lg:col-span-8">
          {/* 1. Rasmlar (1 tadan 10 tagacha) */}
          <section
            id="sell-photos"
            className="scroll-mt-24 rounded-3xl border border-border-subtle bg-bg-card p-6 shadow-card"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-xl font-bold text-text-primary">
                  {t('sellPage.photos.title')}
                </h2>
                <p className="mt-1 text-xs text-text-secondary sm:text-sm">
                  {t('sellPage.photos.subtitle')}
                </p>
              </div>
              <span className="rounded-full bg-bg-primary px-3 py-1 text-xs font-bold text-text-secondary">
                {images.length} / 10
              </span>
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragActive(false);
                handleFilesSelected(e.dataTransfer.files);
              }}
              className={`mt-5 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition-colors ${
                dragActive
                  ? 'border-cyan-400 bg-cyan-500/10'
                  : 'border-border-strong bg-bg-primary/60 hover:border-cyan-400/60'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                className="hidden"
                onChange={(e) => handleFilesSelected(e.target.files)}
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingImages || images.length >= 10}
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white shadow-sm transition-transform hover:scale-[1.02] disabled:opacity-50 dark:bg-brand-gradient"
              >
                {uploadingImages ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Upload className="h-4 w-4" aria-hidden="true" />
                )}
                {t('sellPage.photos.chooseFiles')}
              </button>

              <p className="mt-3 text-sm text-text-secondary">{t('sellPage.photos.dragHint')}</p>
              <p className="mt-1 text-xs text-text-muted">{t('sellPage.photos.formatsHint')}</p>
            </div>

            {/* Optional URL input */}
            <div className="mt-4 flex gap-2">
              <input
                type="url"
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
                placeholder={t('sellPage.photos.urlPlaceholder')}
                className="avto-input flex-1 rounded-xl border border-border-subtle bg-bg-primary px-4 text-sm text-text-primary placeholder:text-text-muted focus:border-cyan-400"
              />
              <Button
                type="button"
                variant="secondary"
                onClick={handleAddImageUrl}
                disabled={!imageUrlInput.trim() || images.length >= 10}
              >
                <ImagePlus className="h-4 w-4" aria-hidden="true" />
                {t('sellPage.photos.addUrlBtn')}
              </Button>
            </div>

            {images.length > 0 && (
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-5">
                {images.map((src, idx) => (
                  <div
                    key={`${src}-${idx}`}
                    className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-border-subtle bg-slate-200 dark:bg-slate-800"
                  >
                    <img src={src} alt={`Car ${idx + 1}`} className="h-full w-full object-cover" />
                    {idx === 0 && (
                      <span className="absolute left-1.5 top-1.5 rounded-md bg-slate-950/75 px-2 py-0.5 text-[10px] font-bold text-white">
                        {t('sellPage.photos.cover')}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                      aria-label={t('sellPage.photos.remove')}
                      className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-rose-500 text-white opacity-90 shadow hover:bg-rose-600"
                    >
                      <Trash2 className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 2. Nom, Marka va Model */}
          <section
            id="sell-name"
            className="scroll-mt-24 rounded-3xl border border-border-subtle bg-bg-card p-6 shadow-card"
          >
            <h2 className="text-xl font-bold text-text-primary">{t('sellPage.nameModel.title')}</h2>
            <p className="mt-1 text-xs text-text-secondary sm:text-sm">
              {t('sellPage.nameModel.subtitle')}
            </p>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="sell-brand" className="mb-1.5 block text-xs font-semibold text-text-secondary">
                  {t('sellPage.nameModel.brandLabel')} *
                </label>
                <select
                  id="sell-brand"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  className="avto-input w-full rounded-xl border border-border-subtle bg-bg-primary px-4 text-sm text-text-primary focus:border-cyan-400"
                >
                  <option value="">{t('sellPage.nameModel.brandPlaceholder')}</option>
                  {allBrands.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="sell-model" className="mb-1.5 block text-xs font-semibold text-text-secondary">
                  {t('sellPage.nameModel.modelLabel')} *
                </label>
                <input
                  id="sell-model"
                  type="text"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  placeholder={t('sellPage.nameModel.modelPlaceholder')}
                  className="avto-input w-full rounded-xl border border-border-subtle bg-bg-primary px-4 text-sm text-text-primary placeholder:text-text-muted focus:border-cyan-400"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="sell-title-input" className="mb-1.5 block text-xs font-semibold text-text-secondary">
                  {t('sellPage.nameModel.listingTitleLabel')}
                </label>
                <input
                  id="sell-title-input"
                  type="text"
                  maxLength={80}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={t('sellPage.nameModel.listingTitlePlaceholder')}
                  className="avto-input w-full rounded-xl border border-border-subtle bg-bg-primary px-4 text-sm text-text-primary placeholder:text-text-muted focus:border-cyan-400"
                />
              </div>
            </div>
          </section>

          {/* 3. Rang va Xususiyatlar */}
          <section
            id="sell-specs"
            className="scroll-mt-24 rounded-3xl border border-border-subtle bg-bg-card p-6 shadow-card"
          >
            <h2 className="text-xl font-bold text-text-primary">{t('sellPage.specs.title')}</h2>
            <p className="mt-1 text-xs text-text-secondary sm:text-sm">
              {t('sellPage.specs.subtitle')}
            </p>

            {/* Color Swatches */}
            <div className="mt-5">
              <span className="mb-2.5 block text-xs font-semibold text-text-secondary">
                {t('carDetail.specs.color')} *
              </span>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {COLOR_OPTIONS.map((c) => {
                  const selected = color === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setColor(c.id)}
                      aria-pressed={selected}
                      className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition-all ${
                        selected
                          ? 'border-cyan-400 bg-cyan-500/10 text-text-primary shadow-sm'
                          : 'border-border-subtle bg-bg-primary text-text-secondary hover:border-cyan-400/50'
                      }`}
                    >
                      <span
                        className={`h-5 w-5 shrink-0 rounded-full border ${c.border}`}
                        style={{ backgroundColor: c.hex }}
                        aria-hidden="true"
                      />
                      <span className="truncate">{t(`car.colors.${c.id}`)}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label htmlFor="sell-year" className="mb-1.5 block text-xs font-semibold text-text-secondary">
                  {t('carDetail.specs.year')} *
                </label>
                <input
                  id="sell-year"
                  type="number"
                  min="1975"
                  max={new Date().getFullYear() + 1}
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className="avto-input w-full rounded-xl border border-border-subtle bg-bg-primary px-4 text-sm text-text-primary focus:border-cyan-400"
                />
              </div>

              <div>
                <label htmlFor="sell-mileage" className="mb-1.5 block text-xs font-semibold text-text-secondary">
                  {t('carDetail.specs.mileage')} ({t('common.km')}) *
                </label>
                <input
                  id="sell-mileage"
                  type="text"
                  inputMode="numeric"
                  value={mileage}
                  onChange={(e) => setMileage(e.target.value.replace(/[^\d]/g, ''))}
                  placeholder="25000"
                  className="avto-input w-full rounded-xl border border-border-subtle bg-bg-primary px-4 text-sm text-text-primary placeholder:text-text-muted focus:border-cyan-400"
                />
              </div>

              <div>
                <label htmlFor="sell-body" className="mb-1.5 block text-xs font-semibold text-text-secondary">
                  {t('carDetail.specs.bodyType')}
                </label>
                <select
                  id="sell-body"
                  value={bodyType}
                  onChange={(e) => setBodyType(e.target.value)}
                  className="avto-input w-full rounded-xl border border-border-subtle bg-bg-primary px-4 text-sm text-text-primary focus:border-cyan-400"
                >
                  <option value="sedan">{t('car.bodyTypes.sedan')}</option>
                  <option value="suv">{t('car.bodyTypes.suv')}</option>
                  <option value="hatchback">{t('car.bodyTypes.hatchback')}</option>
                  <option value="minivan">{t('car.bodyTypes.minivan')}</option>
                  <option value="coupe">{t('car.bodyTypes.coupe')}</option>
                </select>
              </div>

              <div>
                <label htmlFor="sell-fuel" className="mb-1.5 block text-xs font-semibold text-text-secondary">
                  {t('carDetail.specs.fuel')}
                </label>
                <select
                  id="sell-fuel"
                  value={fuel}
                  onChange={(e) => setFuel(e.target.value)}
                  className="avto-input w-full rounded-xl border border-border-subtle bg-bg-primary px-4 text-sm text-text-primary focus:border-cyan-400"
                >
                  <option value="petrol">{t('car.fuel.petrol')}</option>
                  <option value="hybrid">{t('car.fuel.hybrid')}</option>
                  <option value="electric">{t('car.fuel.electric')}</option>
                  <option value="diesel">{t('car.fuel.diesel')}</option>
                </select>
              </div>

              <div>
                <label htmlFor="sell-trans" className="mb-1.5 block text-xs font-semibold text-text-secondary">
                  {t('carDetail.specs.transmission')}
                </label>
                <select
                  id="sell-trans"
                  value={transmission}
                  onChange={(e) => setTransmission(e.target.value)}
                  className="avto-input w-full rounded-xl border border-border-subtle bg-bg-primary px-4 text-sm text-text-primary focus:border-cyan-400"
                >
                  <option value="automatic">{t('car.transmission.automatic')}</option>
                  <option value="manual">{t('car.transmission.manual')}</option>
                </select>
              </div>
            </div>
          </section>

          {/* 4. Bitim shartlari (Narx) */}
          <section
            id="sell-terms"
            className="scroll-mt-24 rounded-3xl border border-border-subtle bg-bg-card p-6 shadow-card"
          >
            <h2 className="text-xl font-bold text-text-primary">{t('sellPage.terms.title')}</h2>
            <p className="mt-1 text-xs text-text-secondary sm:text-sm">
              {t('sellPage.terms.subtitle')}
            </p>

            <div className="mt-5 grid gap-4 sm:grid-cols-2 sm:items-end">
              <div>
                <label htmlFor="sell-price" className="mb-1.5 block text-xs font-semibold text-text-secondary">
                  {t('sellPage.terms.priceLabel')} *
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-base font-bold text-text-muted">
                    $
                  </span>
                  <input
                    id="sell-price"
                    type="text"
                    inputMode="numeric"
                    value={price}
                    onChange={(e) => setPrice(e.target.value.replace(/[^\d]/g, ''))}
                    placeholder="18500"
                    className="avto-input w-full rounded-xl border border-border-subtle bg-bg-primary pl-9 pr-4 text-base font-bold text-text-primary placeholder:text-text-muted focus:border-cyan-400"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border-subtle bg-bg-primary px-4 py-3 text-xs font-semibold text-text-primary">
                  <input
                    type="checkbox"
                    checked={negotiable}
                    onChange={(e) => setNegotiable(e.target.checked)}
                    className="h-4 w-4 rounded accent-cyan-500"
                  />
                  {t('car.negotiable')}
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border-subtle bg-bg-primary px-4 py-3 text-xs font-semibold text-text-primary">
                  <input
                    type="checkbox"
                    checked={exchangePossible}
                    onChange={(e) => setExchangePossible(e.target.checked)}
                    className="h-4 w-4 rounded accent-cyan-500"
                  />
                  {t('sellPage.terms.exchange')}
                </label>
              </div>
            </div>
          </section>

          {/* 5. Tavsif */}
          <section
            id="sell-desc"
            className="scroll-mt-24 rounded-3xl border border-border-subtle bg-bg-card p-6 shadow-card"
          >
            <h2 className="text-xl font-bold text-text-primary">{t('sellPage.description.title')}</h2>
            <p className="mt-1 text-xs text-text-secondary sm:text-sm">
              {t('sellPage.description.subtitle')}
            </p>

            <div className="mt-4">
              <textarea
                rows={5}
                maxLength={1000}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={t('sellPage.description.placeholder')}
                className="w-full rounded-2xl border border-border-subtle bg-bg-primary p-4 text-sm text-text-primary placeholder:text-text-muted focus:border-cyan-400"
              />
              <div className="mt-1.5 flex justify-end text-xs text-text-muted">
                {description.length}/1000
              </div>
            </div>
          </section>

          {/* 6. Bitim joyi (Interactive Map + Address like the video) */}
          <section
            id="sell-location"
            className="scroll-mt-24 rounded-3xl border border-border-subtle bg-bg-card p-6 shadow-card"
          >
            <h2 className="text-xl font-bold text-text-primary">{t('sellPage.location.title')}</h2>
            <p className="mt-1 text-xs text-text-secondary sm:text-sm">
              {t('sellPage.location.subtitle')}
            </p>

            <div className="mt-4 overflow-hidden rounded-2xl border border-border-subtle bg-bg-primary">
              <iframe
                title={t('sellPage.location.title')}
                src={`https://www.openstreetmap.org/export/embed.html?bbox=${mapBbox}&layer=mapnik&marker=${coords.lat},${coords.lng}`}
                className="h-56 w-full border-0"
                loading="lazy"
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-secondary">
                <MapPin className="h-4 w-4 text-cyan-500" aria-hidden="true" />
                {city} ({coords.lat}, {coords.lng})
              </span>
              <button
                type="button"
                onClick={handleDetectLocation}
                disabled={locating}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-600 hover:underline dark:text-cyan-400"
              >
                <Compass className="h-4 w-4" aria-hidden="true" />
                {locating ? t('common.loading') : t('sellPage.location.detectBtn')}
              </button>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="sell-city" className="mb-1.5 block text-xs font-semibold text-text-secondary">
                  {t('carDetail.specs.city')}
                </label>
                <select
                  id="sell-city"
                  value={city}
                  onChange={(e) => handleCityChange(e.target.value)}
                  className="avto-input w-full rounded-xl border border-border-subtle bg-bg-primary px-4 text-sm text-text-primary focus:border-cyan-400"
                >
                  {Object.keys(CITY_COORDS).map((cName) => (
                    <option key={cName} value={cName}>
                      {cName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="sell-address" className="mb-1.5 block text-xs font-semibold text-text-secondary">
                  {t('sellPage.location.addressLabel')}
                </label>
                <input
                  id="sell-address"
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder={t('sellPage.location.addressPlaceholder')}
                  className="avto-input w-full rounded-xl border border-border-subtle bg-bg-primary px-4 text-sm text-text-primary placeholder:text-text-muted focus:border-cyan-400"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="sell-landmark" className="mb-1.5 block text-xs font-semibold text-text-secondary">
                  {t('sellPage.location.landmarkLabel')}
                </label>
                <input
                  id="sell-landmark"
                  type="text"
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  placeholder={t('sellPage.location.landmarkPlaceholder')}
                  className="avto-input w-full rounded-xl border border-border-subtle bg-bg-primary px-4 text-sm text-text-primary placeholder:text-text-muted focus:border-cyan-400"
                />
              </div>
            </div>

            <label className="mt-4 inline-flex cursor-pointer items-center gap-2.5 text-sm text-text-secondary">
              <input
                type="checkbox"
                checked={canDeliver}
                onChange={(e) => setCanDeliver(e.target.checked)}
                className="h-4 w-4 rounded accent-cyan-500"
              />
              {t('sellPage.location.canDeliverLabel')}
            </label>
          </section>

          {/* 7. Avtorizatsiya / Aloqa ma'lumotlari */}
          <section
            id="sell-contact"
            className="scroll-mt-24 rounded-3xl border border-border-subtle bg-bg-card p-6 shadow-card"
          >
            {!user ? (
              <div>
                <h2 className="text-xl font-bold text-text-primary">{t('sellPage.auth.title')}</h2>
                <p className="mt-1 text-sm text-text-secondary">{t('sellPage.auth.subtitle')}</p>

                <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                  <Button
                    as={Link}
                    to="/login"
                    state={{ from: { pathname: '/sell', search: '' } }}
                    size="lg"
                    className="flex-1"
                  >
                    <LogIn className="h-4 w-4" aria-hidden="true" />
                    {t('sellPage.auth.loginRegisterBtn')}
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="lg"
                    disabled={demoLoggingIn}
                    onClick={handleQuickDemoLogin}
                  >
                    {demoLoggingIn ? t('common.loading') : t('auth.login.fillUser')}
                  </Button>
                </div>
              </div>
            ) : (
              <div>
                <h2 className="text-xl font-bold text-text-primary">
                  {t('sellPage.contact.title')}
                </h2>
                <p className="mt-1 text-xs text-text-secondary sm:text-sm">
                  {t('sellPage.contact.subtitle')}
                </p>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="sell-cname" className="mb-1.5 block text-xs font-semibold text-text-secondary">
                      {t('auth.register.nameLabel')}
                    </label>
                    <input
                      id="sell-cname"
                      type="text"
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      className="avto-input w-full rounded-xl border border-border-subtle bg-bg-primary px-4 text-sm text-text-primary focus:border-cyan-400"
                    />
                  </div>
                  <div>
                    <label htmlFor="sell-cphone" className="mb-1.5 block text-xs font-semibold text-text-secondary">
                      {t('auth.register.phoneLabel')}
                    </label>
                    <input
                      id="sell-cphone"
                      type="tel"
                      value={contactPhone}
                      onChange={(e) => setContactPhone(formatUzPhoneMask(e.target.value))}
                      placeholder="+998 90 123 45 67"
                      className="avto-input w-full rounded-xl border border-border-subtle bg-bg-primary px-4 text-sm text-text-primary focus:border-cyan-400"
                    />
                  </div>
                </div>

                <div className="mt-5">
                  <span className="mb-2 block text-xs font-semibold text-text-secondary">
                    {t('sellPage.contact.methodsLabel')}
                  </span>
                  <div className="flex flex-wrap gap-2.5">
                    {[
                      { id: 'phone', label: t('sellPage.contact.methodPhone'), icon: Phone },
                      { id: 'telegram', label: 'Telegram', icon: Send },
                      { id: 'chat', label: t('sellPage.contact.methodChat'), icon: MessageSquare },
                    ].map((m) => {
                      const active = contactMethods.includes(m.id);
                      const Icon = m.icon;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => toggleContactMethod(m.id)}
                          aria-pressed={active}
                          className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-all ${
                            active
                              ? 'border-cyan-400 bg-cyan-500/15 text-cyan-600 dark:text-cyan-300'
                              : 'border-border-subtle bg-bg-primary text-text-secondary'
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                          {m.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* RIGHT STICKY SIDEBAR — Live Checklist (exact structure of the video!) */}
        <aside className="lg:col-span-4">
          <div className="sticky top-24 rounded-3xl border border-border-subtle bg-bg-card p-6 shadow-card">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm font-bold text-text-primary">
                {t('sellPage.sidebarTitle')}
              </span>
              <span className="rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-xs font-bold text-cyan-600 dark:text-cyan-300">
                {progressPercent}%
              </span>
            </div>

            <div className="mb-5 h-2 w-full overflow-hidden rounded-full bg-bg-primary">
              <div
                className="h-full rounded-full bg-brand-gradient transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <ul className="space-y-3">
              {checklist.map((step) => (
                <li key={step.id}>
                  <button
                    type="button"
                    onClick={() => scrollToSection(step.id)}
                    className="flex w-full items-center gap-3 rounded-xl px-2 py-1.5 text-left text-sm transition-colors hover:bg-bg-primary"
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        step.done
                          ? 'border-emerald-500 bg-emerald-500 text-white'
                          : 'border-border-strong bg-bg-primary text-transparent'
                      }`}
                    >
                      <Check className="h-3 w-3" aria-hidden="true" />
                    </span>
                    <span
                      className={
                        step.done ? 'font-semibold text-text-primary' : 'text-text-secondary'
                      }
                    >
                      {step.label}
                    </span>
                  </button>
                </li>
              ))}
            </ul>

            <div className="mt-6 border-t border-border-subtle pt-5">
              <Button type="submit" size="lg" disabled={submitting} className="w-full">
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    {t('common.loading')}
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    {t('sellPage.publishBtn')}
                  </>
                )}
              </Button>
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
}
