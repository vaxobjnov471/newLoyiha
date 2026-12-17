import { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { AlertCircle, Eye, EyeOff, UserPlus } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { formatUzPhoneMask } from '../utils/format';
import { Button } from '../components/common/Button';

export function RegisterPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const registerUser = useAuthStore((state) => state.register);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [serverError, setServerError] = useState('');
  const redirectTo = location.state?.redirectTo || '/';
  const selectedPlanId = location.state?.selectedPlanId || null;

  const schema = useMemo(
    () =>
      z
        .object({
          name: z.string().trim().min(2, t('auth.validation.nameMin')),
          email: z.string().trim().email(t('auth.validation.emailInvalid')),
          phone: z
            .string()
            .trim()
            .regex(/^\+998 \d{2} \d{3} \d{2} \d{2}$/, t('auth.validation.phoneInvalid')),
          password: z.string().min(6, t('auth.validation.passwordMin')),
          confirmPassword: z.string().min(6, t('auth.validation.passwordMin')),
        })
        .refine((data) => data.password === data.confirmPassword, {
          message: t('auth.validation.passwordMismatch'),
          path: ['confirmPassword'],
        }),
    [t, i18n.language]
  );

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    mode: 'onBlur',
    reValidateMode: 'onChange',
    defaultValues: {
      name: '',
      email: '',
      phone: '+998 ',
      password: '',
      confirmPassword: '',
    },
  });

  const phoneField = register('phone');

  const onSubmit = async (data) => {
    setServerError('');
    try {
      await registerUser({
        name: data.name,
        email: data.email,
        phone: data.phone,
        password: data.password,
      });
      navigate(redirectTo, {
        replace: true,
        state: selectedPlanId ? { scrollTo: 'pricing', selectedPlanId } : undefined,
      });
    } catch (err) {
      if (err?.message === 'EMAIL_EXISTS') {
        setServerError(t('auth.register.emailExists'));
      } else if (err?.message === 'INVALID_PASSWORD') {
        setServerError(t('auth.validation.passwordMin'));
      } else if (err?.message === 'INVALID_EMAIL') {
        setServerError(t('auth.validation.emailInvalid'));
      } else if (err?.message === 'INVALID_NAME') {
        setServerError(t('auth.validation.nameMin'));
      } else {
        setServerError(t('auth.register.registerFailed'));
      }
    }
  };

  return (
    <div className="flex min-h-[calc(100dvh-10rem)] items-center justify-center px-4 py-12 sm:px-6">
      <div className="w-full max-w-md rounded-2xl border border-border-subtle bg-bg-card/95 p-6 shadow-card backdrop-blur-xl sm:p-8">
        <div className="text-center">
          <span className="inline-flex items-center rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-300">
            {t('auth.register.badge')}
          </span>
          <h1 className="mt-4 text-2xl font-extrabold text-text-primary sm:text-3xl">
            {t('auth.register.title')}
          </h1>
          <p className="mt-2 text-sm text-text-secondary">{t('auth.register.subtitle')}</p>
        </div>

        {serverError && (
          <div
            role="alert"
            className="mt-5 flex items-center gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-600 dark:text-rose-400"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{serverError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="reg-name"
              className="mb-1.5 block text-sm font-semibold text-text-primary"
            >
              {t('auth.register.nameLabel')}
            </label>
            <input
              id="reg-name"
              type="text"
              autoComplete="name"
              aria-invalid={errors.name ? 'true' : undefined}
              aria-describedby={errors.name ? 'reg-name-err' : undefined}
              placeholder={t('auth.register.namePlaceholder')}
              {...register('name')}
              className="avto-input w-full rounded-xl border border-border-subtle bg-bg-primary px-4 text-sm text-text-primary placeholder:text-text-muted focus:border-cyan-400"
            />
            {errors.name && (
              <p id="reg-name-err" role="alert" className="mt-1.5 text-xs font-medium text-rose-500">
                {errors.name.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="reg-email"
              className="mb-1.5 block text-sm font-semibold text-text-primary"
            >
              {t('auth.register.emailLabel')}
            </label>
            <input
              id="reg-email"
              type="email"
              autoComplete="email"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              aria-invalid={errors.email ? 'true' : undefined}
              aria-describedby={errors.email ? 'reg-email-err' : undefined}
              placeholder={t('auth.register.emailPlaceholder')}
              {...register('email')}
              className="avto-input w-full rounded-xl border border-border-subtle bg-bg-primary px-4 text-sm text-text-primary placeholder:text-text-muted focus:border-cyan-400"
            />
            {errors.email && (
              <p id="reg-email-err" role="alert" className="mt-1.5 text-xs font-medium text-rose-500">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="reg-phone"
              className="mb-1.5 block text-sm font-semibold text-text-primary"
            >
              {t('auth.register.phoneLabel')}
            </label>
            <input
              id="reg-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              aria-invalid={errors.phone ? 'true' : undefined}
              aria-describedby={errors.phone ? 'reg-phone-err' : undefined}
              placeholder={t('auth.register.phonePlaceholder')}
              {...phoneField}
              onChange={(e) => {
                const masked = formatUzPhoneMask(e.target.value);
                setValue('phone', masked, { shouldValidate: false });
              }}
              className="avto-input w-full rounded-xl border border-border-subtle bg-bg-primary px-4 text-sm text-text-primary placeholder:text-text-muted focus:border-cyan-400"
            />
            {errors.phone && (
              <p id="reg-phone-err" role="alert" className="mt-1.5 text-xs font-medium text-rose-500">
                {errors.phone.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="reg-password"
              className="mb-1.5 block text-sm font-semibold text-text-primary"
            >
              {t('auth.register.passwordLabel')}
            </label>
            <div className="relative">
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                aria-invalid={errors.password ? 'true' : undefined}
                aria-describedby={errors.password ? 'reg-password-err' : undefined}
                placeholder={t('auth.register.passwordPlaceholder')}
                {...register('password')}
                className="avto-input w-full rounded-xl border border-border-subtle bg-bg-primary pl-4 pr-12 text-sm text-text-primary placeholder:text-text-muted focus:border-cyan-400"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-pressed={showPassword}
                aria-label={showPassword ? t('auth.login.hidePassword') : t('auth.login.showPassword')}
                className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-text-secondary transition-colors hover:text-text-primary"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
            {errors.password && (
              <p id="reg-password-err" role="alert" className="mt-1.5 text-xs font-medium text-rose-500">
                {errors.password.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="reg-confirm"
              className="mb-1.5 block text-sm font-semibold text-text-primary"
            >
              {t('auth.register.confirmPasswordLabel')}
            </label>
            <div className="relative">
              <input
                id="reg-confirm"
                type={showConfirm ? 'text' : 'password'}
                autoComplete="new-password"
                aria-invalid={errors.confirmPassword ? 'true' : undefined}
                aria-describedby={errors.confirmPassword ? 'reg-confirm-err' : undefined}
                placeholder={t('auth.register.confirmPasswordPlaceholder')}
                {...register('confirmPassword')}
                className="avto-input w-full rounded-xl border border-border-subtle bg-bg-primary pl-4 pr-12 text-sm text-text-primary placeholder:text-text-muted focus:border-cyan-400"
              />
              <button
                type="button"
                onClick={() => setShowConfirm((prev) => !prev)}
                aria-pressed={showConfirm}
                aria-label={showConfirm ? t('auth.login.hidePassword') : t('auth.login.showPassword')}
                className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-text-secondary transition-colors hover:text-text-primary"
              >
                {showConfirm ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
            {errors.confirmPassword && (
              <p id="reg-confirm-err" role="alert" className="mt-1.5 text-xs font-medium text-rose-500">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>

          <Button type="submit" size="lg" disabled={isSubmitting} className="mt-2 w-full">
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            {isSubmitting ? t('auth.register.submitting') : t('auth.register.submit')}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-text-secondary">
          {t('auth.register.hasAccount')}{' '}
          <Link
            to="/login"
            state={location.state}
            className="font-semibold text-cyan-600 hover:underline dark:text-cyan-400"
          >
            {t('auth.register.loginLink')}
          </Link>
        </p>
      </div>
    </div>
  );
}
