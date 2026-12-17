import { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { AlertCircle, Eye, EyeOff, LogIn, ShieldCheck, User } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { Button } from '../components/common/Button';

export function LoginPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const login = useAuthStore((state) => state.login);

  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');

  const from = location.state?.redirectTo
    ? location.state.redirectTo
    : location.state?.from?.pathname
      ? `${location.state.from.pathname}${location.state.from.search || ''}`
      : '/';
  const selectedPlanId = location.state?.selectedPlanId || null;

  const schema = useMemo(
    () =>
      z.object({
        email: z.string().trim().email(t('auth.validation.emailInvalid')),
        password: z.string().min(6, t('auth.validation.passwordMin')),
      }),
    [t, i18n.language]
  );

  const {
    register,
    handleSubmit,
    setValue,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    mode: 'onBlur',
    reValidateMode: 'onChange',
    defaultValues: { email: '', password: '' },
  });

  const fillDemoAccount = (email, password) => {
    setValue('email', email, { shouldValidate: false });
    setValue('password', password, { shouldValidate: false });
    clearErrors();
    setAuthError('');
  };

  const onSubmit = async (data) => {
    setAuthError('');
    try {
      await login(data);
      navigate(from, {
        replace: true,
        state: selectedPlanId ? { scrollTo: 'pricing', selectedPlanId } : undefined,
      });
    } catch {
      setAuthError(t('auth.login.invalidCredentials'));
    }
  };

  return (
    <div className="flex min-h-[calc(100dvh-10rem)] items-center justify-center px-4 py-12 sm:px-6">
      <div className="w-full max-w-md rounded-2xl border border-border-subtle bg-bg-card/95 p-6 shadow-card backdrop-blur-xl sm:p-8">
        <div className="text-center">
          <span className="inline-flex items-center rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-300">
            {t('auth.login.badge')}
          </span>
          <h1 className="mt-4 text-2xl font-extrabold text-text-primary sm:text-3xl">
            {t('auth.login.title')}
          </h1>
          <p className="mt-2 text-sm text-text-secondary">{t('auth.login.subtitle')}</p>
        </div>

        {location.state?.authRequired && (
          <div
            role="status"
            className="mt-5 flex items-center gap-2.5 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-3 text-xs font-medium text-cyan-700 dark:text-cyan-300"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t('auth.login.redirectNotice')}</span>
          </div>
        )}

        {authError && (
          <div
            role="alert"
            className="mt-5 flex items-center gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-600 dark:text-rose-400"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{authError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="login-email"
              className="mb-1.5 block text-sm font-semibold text-text-primary"
            >
              {t('auth.login.emailLabel')}
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              aria-invalid={errors.email ? 'true' : undefined}
              aria-describedby={errors.email ? 'login-email-err' : undefined}
              placeholder={t('auth.login.emailPlaceholder')}
              {...register('email')}
              className="avto-input w-full rounded-xl border border-border-subtle bg-bg-primary px-4 text-sm text-text-primary placeholder:text-text-muted focus:border-cyan-400"
            />
            {errors.email && (
              <p id="login-email-err" role="alert" className="mt-1.5 text-xs font-medium text-rose-500">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="mb-1.5 block text-sm font-semibold text-text-primary"
            >
              {t('auth.login.passwordLabel')}
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                aria-invalid={errors.password ? 'true' : undefined}
                aria-describedby={errors.password ? 'login-password-err' : undefined}
                placeholder={t('auth.login.passwordPlaceholder')}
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
              <p id="login-password-err" role="alert" className="mt-1.5 text-xs font-medium text-rose-500">
                {errors.password.message}
              </p>
            )}
          </div>

          <Button type="submit" size="lg" disabled={isSubmitting} className="mt-2 w-full">
            <LogIn className="h-4 w-4" aria-hidden="true" />
            {isSubmitting ? t('auth.login.submitting') : t('auth.login.submit')}
          </Button>
        </form>

        {/* Demo Quick Fill */}
        <div className="mt-6 rounded-2xl border border-border-subtle bg-bg-primary/70 p-4">
          <p className="mb-2.5 text-xs font-semibold text-text-secondary">
            {t('auth.login.demoTitle')}
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => fillDemoAccount('user@avto.uz', 'user123')}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border-subtle bg-bg-card px-3 py-2 text-xs font-semibold text-text-primary transition-colors hover:border-cyan-400/50"
            >
              <User className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
              {t('auth.login.fillUser')}
            </button>
            <button
              type="button"
              onClick={() => fillDemoAccount('admin@avto.uz', 'admin123')}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border-subtle bg-bg-card px-3 py-2 text-xs font-semibold text-text-primary transition-colors hover:border-emerald-400/50"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              {t('auth.login.fillAdmin')}
            </button>
          </div>
          <p className="mt-2 text-[11px] text-text-muted">
            user@avto.uz / user123 • admin@avto.uz / admin123
          </p>
        </div>

        <p className="mt-6 text-center text-sm text-text-secondary">
          {t('auth.login.noAccount')}{' '}
          <Link
            to="/register"
            state={location.state}
            className="font-semibold text-cyan-600 hover:underline dark:text-cyan-400"
          >
            {t('auth.login.registerLink')}
          </Link>
        </p>
      </div>
    </div>
  );
}
