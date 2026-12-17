import { useTranslation } from 'react-i18next';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

export function Layout({ children }) {
  const { t } = useTranslation();

  return (
    <div className="relative flex min-h-dvh flex-col bg-bg-primary text-text-primary">
      <a href="#main-content" className="skip-link visually-hidden">
        {t('common.skipToContent')}
      </a>

      {/* Decorative ambient blur gradient blobs */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-0 overflow-hidden"
      >
        <div className="absolute -left-32 -top-32 h-[420px] w-[420px] rounded-full bg-cyan-500/15 blur-[120px] dark:bg-cyan-500/20" />
        <div className="absolute -right-24 top-1/4 h-[380px] w-[380px] rounded-full bg-emerald-500/15 blur-[130px] dark:bg-emerald-500/15" />
        <div className="absolute bottom-0 left-1/3 h-[340px] w-[340px] rounded-full bg-cyan-400/10 blur-[140px]" />
      </div>

      <Navbar />

      <main id="main-content" className="relative z-10 flex-1">
        {children}
      </main>

      <Footer />
    </div>
  );
}
