export function formatPrice(amount, lang = 'uz') {
  const locale = lang === 'en' ? 'en-US' : 'uz-UZ';
  const formatted = new Intl.NumberFormat(locale, {
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
  return `$${formatted}`;
}

export function formatNumber(value, lang = 'uz') {
  const locale = lang === 'en' ? 'en-US' : 'uz-UZ';
  return new Intl.NumberFormat(locale, {
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

export function formatDate(isoString, lang = 'uz') {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  const locale = lang === 'en' ? 'en-US' : 'uz-Latn-UZ';
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date);
}

export function formatUzPhoneMask(rawValue) {
  const digits = rawValue.replace(/\D/g, '');
  let localDigits = digits;
  if (localDigits.startsWith('998')) {
    localDigits = localDigits.slice(3);
  }
  localDigits = localDigits.slice(0, 9);

  let formatted = '+998';
  if (localDigits.length > 0) formatted += ` ${localDigits.slice(0, 2)}`;
  if (localDigits.length > 2) formatted += ` ${localDigits.slice(2, 5)}`;
  if (localDigits.length > 5) formatted += ` ${localDigits.slice(5, 7)}`;
  if (localDigits.length > 7) formatted += ` ${localDigits.slice(7, 9)}`;
  return formatted;
}
