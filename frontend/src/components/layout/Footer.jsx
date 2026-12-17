import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { Logo } from '../common/Logo';

export function Footer() {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const year = new Date().getFullYear();

  const goToSection = (sectionId) => {
    if (location.pathname === '/') {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/', { state: { scrollTo: sectionId } });
    }
  };

  return (
    <footer className="border-t border-border-subtle bg-bg-secondary/70">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Logo />
            <p className="max-w-xs text-sm leading-relaxed text-text-secondary">
              {t('footer.description')}
            </p>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-text-primary">
              {t('footer.sections')}
            </h3>
            <ul className="space-y-2.5 text-sm text-text-secondary">
              <li>
                <button
                  type="button"
                  onClick={() => goToSection('about')}
                  className="transition-colors hover:text-cyan-500 dark:hover:text-cyan-400"
                >
                  {t('nav.about')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => goToSection('features')}
                  className="transition-colors hover:text-cyan-500 dark:hover:text-cyan-400"
                >
                  {t('nav.features')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => goToSection('pricing')}
                  className="transition-colors hover:text-cyan-500 dark:hover:text-cyan-400"
                >
                  {t('nav.pricing')}
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-text-primary">
              {t('footer.navigation')}
            </h3>
            <ul className="space-y-2.5 text-sm text-text-secondary">
              <li>
                <Link to="/cars" className="transition-colors hover:text-cyan-500 dark:hover:text-cyan-400">
                  {t('nav.catalog')}
                </Link>
              </li>
              <li>
                <Link to="/contact" className="transition-colors hover:text-cyan-500 dark:hover:text-cyan-400">
                  {t('nav.contact')}
                </Link>
              </li>
              <li>
                <Link to="/login" className="transition-colors hover:text-cyan-500 dark:hover:text-cyan-400">
                  {t('nav.signIn')}
                </Link>
              </li>
              <li>
                <Link to="/register" className="transition-colors hover:text-cyan-500 dark:hover:text-cyan-400">
                  {t('nav.getStarted')}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-text-primary">
              {t('footer.contacts')}
            </h3>
            <ul className="space-y-3 text-sm text-text-secondary">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-cyan-500 dark:text-cyan-400" aria-hidden="true" />
                <span>{t('footer.address')}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-cyan-500 dark:text-cyan-400" aria-hidden="true" />
                <span>+998 93 498 24 46</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-cyan-500 dark:text-cyan-400" aria-hidden="true" />
                <span>abduvalivaxobjanov@gmail.com</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-cyan-500 dark:text-cyan-400" aria-hidden="true" />
                <span>{t('footer.hours')}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-border-subtle pt-6 text-center text-xs text-text-muted sm:text-left">
          {t('footer.rights', { year })}
        </div>
      </div>
    </footer>
  );
}
