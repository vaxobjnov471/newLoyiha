import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft } from 'lucide-react';
import { Button } from '../components/common/Button';

export function NotFoundPage() {
  const { t } = useTranslation();

  return (
    <div className="flex min-h-[calc(100dvh-12rem)] items-center justify-center px-4 py-16 text-center">
      <div className="max-w-lg rounded-3xl border border-border-subtle bg-bg-card p-8 shadow-card sm:p-12">
        <p className="text-7xl font-extrabold text-gradient sm:text-8xl">{t('notFound.code')}</p>
        <h1 className="mt-4 text-2xl font-bold text-text-primary sm:text-3xl">
          {t('notFound.title')}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-text-secondary sm:text-base">
          {t('notFound.subtitle')}
        </p>
        <Button as={Link} to="/" size="lg" className="mt-8">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t('notFound.cta')}
        </Button>
      </div>
    </div>
  );
}
