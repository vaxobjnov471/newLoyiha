import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Check, CreditCard, Lock, ShieldCheck, Sparkles, X } from 'lucide-react';
import { Button } from './Button';
import { cn } from '../../utils/cn';
import { formatCardNumber, formatExpiry } from '../../utils/paymentFormat';
import { formatUzPhoneMask } from '../../utils/format';
import { useAuthStore } from '../../store/useAuthStore';
import { planService } from '../../services/planService';

export function PricingModal({ open, selectedPlanId, plans, onClose, onSuccess }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);

  const plan = useMemo(
    () => plans.find((p) => p.id === selectedPlanId) || plans[0] || null,
    [plans, selectedPlanId]
  );
  const isPaid = (plan?.priceUsd || 0) > 0;

  const [cardHolder, setCardHolder] = useState('');
  const [phone, setPhone] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError('');
    setSubmitting(false);
    setCardHolder(user?.name || '');
    setPhone(user?.phone || '+998 ');
    setCardNumber('');
    setCardExpiry('');
  }, [open, user?.name, user?.phone, selectedPlanId]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open || !plan) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!user) {
      onClose();
      navigate('/register', { state: { redirectTo: '/', selectedPlanId: plan.id, authRequired: true } });
      return;
    }

    const phoneClean = phone.trim();
    if (!/^\+998 \d{2} \d{3} \d{2} \d{2}$/.test(phoneClean)) {
      setError(t('pricing.payment.phoneError'));
      return;
    }

    if (isPaid) {
      const digits = cardNumber.replace(/\D/g, '');
      if (digits.length < 16) {
        setError(t('pricing.payment.cardNumberError'));
        return;
      }
      if (!/^\d{2}\/\d{2}$/.test(cardExpiry)) {
        setError(t('pricing.payment.expiryError'));
        return;
      }
      if (!cardHolder.trim()) {
        setError(t('pricing.payment.holderError'));
        return;
      }
    }

    setSubmitting(true);
    try {
      const data = await planService.subscribe({
        planId: plan.id,
        phone: phoneClean,
        cardNumber: isPaid ? cardNumber : undefined,
        cardExpiry: isPaid ? cardExpiry : undefined,
        cardHolder: cardHolder.trim() || user.name,
      });
      onSuccess?.(data);
    } catch (err) {
      const code = err?.data?.error || err?.message;
      if (code === 'UNAUTHORIZED') {
        onClose();
        navigate('/register', { state: { redirectTo: '/', selectedPlanId: plan.id, authRequired: true } });
        return;
      }
      if (code === 'INVALID_CARD_NUMBER') setError(t('pricing.payment.cardNumberError'));
      else if (code === 'INVALID_CARD_EXPIRY') setError(t('pricing.payment.expiryError'));
      else if (code === 'INVALID_PHONE') setError(t('pricing.payment.phoneError'));
      else setError(t('pricing.payment.genericError'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t('pricing.payment.title')}
    >
      <button
        type="button"
        aria-label={t('common.close')}
        className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-4xl overflow-hidden rounded-3xl border border-border-subtle bg-bg-card shadow-2xl">
        <div className="flex items-center justify-between border-b border-border-subtle px-5 py-4 sm:px-6">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-gradient text-white shadow-glow">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-bold text-text-primary">{t('pricing.payment.title')}</p>
              <p className="text-xs text-text-secondary">{t('pricing.payment.subtitle')}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-border-subtle text-text-secondary transition-colors hover:text-text-primary"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid gap-0 md:grid-cols-2">
          {/* Plan summary */}
          <div className="border-b border-border-subtle bg-bg-primary/60 p-5 sm:p-6 md:border-b-0 md:border-r">
            <p className="text-xs font-bold uppercase tracking-wider text-cyan-500 dark:text-cyan-400">
              {t('pricing.payment.selectedPlan')}
            </p>
            <h3 className="mt-2 text-2xl font-extrabold text-text-primary">{plan.name}</h3>
            <p className="mt-1 text-sm text-text-secondary">{plan.description}</p>

            <div className="mt-5 flex items-baseline gap-1">
              <span className="text-4xl font-extrabold text-gradient">{plan.priceLabel}</span>
              <span className="text-sm font-medium text-text-secondary">{t('pricing.perMonth')}</span>
            </div>

            <ul className="mt-6 space-y-3 text-sm text-text-secondary">
              {plan.features?.map((feat) => (
                <li key={feat} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500 dark:text-emerald-400" aria-hidden="true" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 rounded-2xl border border-border-subtle bg-bg-card p-4">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-cyan-500" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-text-primary">{t('pricing.payment.secureTitle')}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-text-secondary">
                    {t('pricing.payment.secureText')}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Payment / confirm */}
          <form onSubmit={handleSubmit} className="p-5 sm:p-6">
            {!user && (
              <div className="mb-4 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4">
                <p className="text-sm font-semibold text-amber-700 dark:text-amber-300">
                  {t('pricing.payment.authRequiredTitle')}
                </p>
                <p className="mt-1 text-xs text-amber-700/90 dark:text-amber-200/90">
                  {t('pricing.payment.authRequiredText')}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => {
                      onClose();
                      navigate('/register', { state: { redirectTo: '/', selectedPlanId: plan.id, authRequired: true } });
                    }}
                  >
                    {t('pricing.payment.createAccount')}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      onClose();
                      navigate('/login', { state: { from: { pathname: '/', search: '' }, redirectTo: '/', selectedPlanId: plan.id, authRequired: true } });
                    }}
                  >
                    {t('nav.signIn')}
                  </Button>
                </div>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <p className="text-sm font-semibold text-text-primary">
                  {isPaid ? t('pricing.payment.cardTitle') : t('pricing.payment.contactTitle')}
                </p>
                <p className="mt-0.5 text-xs text-text-secondary">
                  {isPaid ? t('pricing.payment.cardSubtitle') : t('pricing.payment.contactSubtitle')}
                </p>
              </div>

              <div>
                <label htmlFor="pay-phone" className="mb-1.5 block text-xs font-semibold text-text-secondary">
                  {t('pricing.payment.phoneLabel')}
                </label>
                <input
                  id="pay-phone"
                  type="tel"
                  inputMode="tel"
                  value={phone}
                  onChange={(e) => setPhone(formatUzPhoneMask(e.target.value))}
                  placeholder={t('pricing.payment.phonePlaceholder')}
                  className="avto-input w-full rounded-xl border border-border-subtle bg-bg-primary px-4 text-sm text-text-primary placeholder:text-text-muted focus:border-cyan-400"
                  autoComplete="tel"
                />
              </div>

              {isPaid && (
                <>
                  <div>
                    <label htmlFor="pay-holder" className="mb-1.5 block text-xs font-semibold text-text-secondary">
                      {t('pricing.payment.holderLabel')}
                    </label>
                    <input
                      id="pay-holder"
                      type="text"
                      value={cardHolder}
                      onChange={(e) => setCardHolder(e.target.value)}
                      placeholder={t('pricing.payment.holderPlaceholder')}
                      className="avto-input w-full rounded-xl border border-border-subtle bg-bg-primary px-4 text-sm text-text-primary placeholder:text-text-muted focus:border-cyan-400"
                      autoComplete="cc-name"
                    />
                  </div>

                  <div>
                    <label htmlFor="pay-number" className="mb-1.5 block text-xs font-semibold text-text-secondary">
                      {t('pricing.payment.cardNumberLabel')}
                    </label>
                    <div className="relative">
                      <input
                        id="pay-number"
                        type="text"
                        inputMode="numeric"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                        placeholder="8600 1234 5678 9012"
                        className="avto-input w-full rounded-xl border border-border-subtle bg-bg-primary px-4 pr-10 text-sm text-text-primary placeholder:text-text-muted focus:border-cyan-400"
                        autoComplete="cc-number"
                      />
                      <CreditCard className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" aria-hidden="true" />
                    </div>
                  </div>

                  <div className="max-w-[180px]">
                    <label htmlFor="pay-exp" className="mb-1.5 block text-xs font-semibold text-text-secondary">
                      {t('pricing.payment.expiryLabel')}
                    </label>
                    <input
                      id="pay-exp"
                      type="text"
                      inputMode="numeric"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                      placeholder="MM/YY"
                      className="avto-input w-full rounded-xl border border-border-subtle bg-bg-primary px-4 text-sm text-text-primary placeholder:text-text-muted focus:border-cyan-400"
                      autoComplete="cc-exp"
                    />
                  </div>

                  <p className="flex items-center gap-1.5 text-[11px] text-text-muted">
                    <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                    {t('pricing.payment.demoNote')}
                  </p>
                </>
              )}

              {!isPaid && (
                <div className="rounded-2xl border border-border-subtle bg-bg-primary/60 p-4">
                  <p className="text-sm font-semibold text-text-primary">{t('pricing.payment.freeTitle')}</p>
                  <p className="mt-1 text-sm text-text-secondary">{t('pricing.payment.freeText')}</p>
                </div>
              )}
            </div>

            {error && (
              <p role="alert" className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm font-medium text-rose-600 dark:text-rose-400">
                {error}
              </p>
            )}

            <div className="mt-6 flex flex-col gap-3">
              <Button type="submit" size="lg" disabled={submitting || (!user && false)} className="w-full">
                {submitting
                  ? t('pricing.payment.processing')
                  : isPaid
                    ? t('pricing.payment.payCta', { price: plan.priceLabel })
                    : t('pricing.payment.activateFree')}
              </Button>
              <button
                type="button"
                onClick={onClose}
                className="text-sm font-medium text-text-secondary transition-colors hover:text-text-primary"
              >
                {t('common.cancel')}
              </button>
            </div>

            <p className={cn('mt-4 text-center text-[11px] text-text-muted', !user && 'opacity-80')}>
              {user ? t('pricing.payment.loggedInAs', { email: user.email }) : t('pricing.payment.loginHint')}
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
