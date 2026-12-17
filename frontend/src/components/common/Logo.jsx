import { CarFront } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { cn } from '../../utils/cn';

export function Logo({ className, onClick }) {
  const { t } = useTranslation();

  return (
    <Link
      to="/"
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-2.5 font-extrabold text-xl tracking-tight select-none group',
        className
      )}
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-gradient text-white shadow-glow transition-transform duration-200 group-hover:scale-105">
        <CarFront className="h-5 w-5" aria-hidden="true" />
      </span>
      <span>
        <span className="text-slate-900 dark:text-white">{t('common.brand')}</span>
        <span className="text-cyan-500 dark:text-cyan-400">{t('common.brandAccent')}</span>
      </span>
    </Link>
  );
}
