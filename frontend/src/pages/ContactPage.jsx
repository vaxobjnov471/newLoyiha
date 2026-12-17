import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import { contactService } from '../services/contactService';
import { Button } from '../components/common/Button';

export function ContactPage() {
  const { t, i18n } = useTranslation();
  const [submitted, setSubmitted] = useState(false);

  const schema = useMemo(
    () =>
      z.object({
        name: z.string().trim().min(2, t('contact.validation.nameMin')),
        email: z.string().trim().email(t('contact.validation.emailInvalid')),
        subject: z.string().trim().min(3, t('contact.validation.subjectMin')),
        message: z.string().trim().min(10, t('contact.validation.messageMin')),
      }),
    [t, i18n.language]
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    mode: 'onBlur',
    reValidateMode: 'onChange',
    defaultValues: { name: '', email: '', subject: '', message: '' },
  });

  const onSubmit = async (data) => {
    await contactService.submit(data);
    setSubmitted(true);
    reset();
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <div className="mx-auto max-w-2xl text-center">
        <span className="inline-flex items-center rounded-full border border-cyan-500/30 bg-cyan-500/10 px-4 py-1 text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-300">
          {t('contact.badge')}
        </span>
        <h1 className="mt-4 text-3xl font-extrabold text-text-primary sm:text-5xl">
          {t('contact.title')}
        </h1>
        <p className="mt-3 text-base text-text-secondary">{t('contact.subtitle')}</p>
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-12">
        {/* Form Card */}
        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-border-subtle bg-bg-card p-6 shadow-card sm:p-8">
            <h2 className="mb-6 text-xl font-bold text-text-primary">{t('contact.formTitle')}</h2>

            {submitted ? (
              <div
                role="status"
                aria-live="polite"
                className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6 text-center"
              >
                <CheckCircle2
                  className="mx-auto h-12 w-12 text-emerald-500 dark:text-emerald-400"
                  aria-hidden="true"
                />
                <h3 className="mt-3 text-lg font-bold text-text-primary">
                  {t('contact.successTitle')}
                </h3>
                <p className="mt-2 text-sm text-text-secondary">{t('contact.successText')}</p>
                <Button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  variant="secondary"
                  className="mt-6"
                >
                  {t('contact.sendAnother')}
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="mb-1.5 block text-sm font-semibold text-text-primary"
                    >
                      {t('contact.nameLabel')} <span aria-hidden="true">*</span>
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      autoComplete="name"
                      aria-invalid={errors.name ? 'true' : undefined}
                      aria-describedby={errors.name ? 'contact-name-error' : undefined}
                      placeholder={t('contact.namePlaceholder')}
                      {...register('name')}
                      className="avto-input w-full rounded-xl border border-border-subtle bg-bg-primary px-4 text-sm text-text-primary placeholder:text-text-muted focus:border-cyan-400"
                    />
                    {errors.name && (
                      <p id="contact-name-error" role="alert" className="mt-1.5 text-xs font-medium text-rose-500">
                        {errors.name.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="mb-1.5 block text-sm font-semibold text-text-primary"
                    >
                      {t('contact.emailLabel')} <span aria-hidden="true">*</span>
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      autoComplete="email"
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      aria-invalid={errors.email ? 'true' : undefined}
                      aria-describedby={errors.email ? 'contact-email-error' : undefined}
                      placeholder={t('contact.emailPlaceholder')}
                      {...register('email')}
                      className="avto-input w-full rounded-xl border border-border-subtle bg-bg-primary px-4 text-sm text-text-primary placeholder:text-text-muted focus:border-cyan-400"
                    />
                    {errors.email && (
                      <p id="contact-email-error" role="alert" className="mt-1.5 text-xs font-medium text-rose-500">
                        {errors.email.message}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="mb-1.5 block text-sm font-semibold text-text-primary"
                  >
                    {t('contact.subjectLabel')} <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    aria-invalid={errors.subject ? 'true' : undefined}
                    aria-describedby={errors.subject ? 'contact-subject-error' : undefined}
                    placeholder={t('contact.subjectPlaceholder')}
                    {...register('subject')}
                    className="avto-input w-full rounded-xl border border-border-subtle bg-bg-primary px-4 text-sm text-text-primary placeholder:text-text-muted focus:border-cyan-400"
                  />
                  {errors.subject && (
                    <p id="contact-subject-error" role="alert" className="mt-1.5 text-xs font-medium text-rose-500">
                      {errors.subject.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="mb-1.5 block text-sm font-semibold text-text-primary"
                  >
                    {t('contact.messageLabel')} <span aria-hidden="true">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    aria-invalid={errors.message ? 'true' : undefined}
                    aria-describedby={errors.message ? 'contact-message-error' : undefined}
                    placeholder={t('contact.messagePlaceholder')}
                    {...register('message')}
                    className="w-full rounded-xl border border-border-subtle bg-bg-primary p-4 text-base text-text-primary placeholder:text-text-muted focus:border-cyan-400 sm:text-sm"
                  />
                  {errors.message && (
                    <p id="contact-message-error" role="alert" className="mt-1.5 text-xs font-medium text-rose-500">
                      {errors.message.message}
                    </p>
                  )}
                </div>

                <Button type="submit" size="lg" disabled={isSubmitting} className="w-full sm:w-auto">
                  <Send className="h-4 w-4" aria-hidden="true" />
                  {isSubmitting ? t('contact.sending') : t('contact.submit')}
                </Button>
              </form>
            )}
          </div>
        </div>

        {/* Contact Info + Map Placeholder */}
        <div className="space-y-6 lg:col-span-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            {[
              {
                icon: MapPin,
                title: t('contact.info.addressTitle'),
                value: t('contact.info.addressValue'),
              },
              {
                icon: Phone,
                title: t('contact.info.phoneTitle'),
                value: t('contact.info.phoneValue'),
              },
              {
                icon: Mail,
                title: t('contact.info.emailTitle'),
                value: t('contact.info.emailValue'),
              },
              {
                icon: Clock,
                title: t('contact.info.hoursTitle'),
                value: t('contact.info.hoursValue'),
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-4 rounded-2xl border border-border-subtle bg-bg-card p-5 shadow-card"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-gradient text-white shadow-glow">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-text-primary">{item.title}</h3>
                    <p className="mt-1 text-sm text-text-secondary">{item.value}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Styled Map Card */}
          <div className="relative overflow-hidden rounded-2xl border border-border-subtle bg-bg-card p-6 shadow-card">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-25"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 30% 40%, rgba(6, 182, 212, 0.35) 0, transparent 55%), linear-gradient(to right, rgba(148,163,184,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.18) 1px, transparent 1px)',
                backgroundSize: '100% 100%, 28px 28px, 28px 28px',
              }}
            />
            <div className="relative z-10 flex min-h-[170px] flex-col items-center justify-center text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-gradient text-white shadow-glow">
                <MapPin className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 className="mt-3 text-base font-bold text-text-primary">
                {t('contact.info.mapTitle')}
              </h3>
              <p className="mt-1 max-w-xs text-xs text-text-secondary">
                {t('contact.info.mapSubtitle')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
