import i18next from 'i18next';

const resources = {
  ru: {
    translation: {
      appTitle: 'Коровий футбол',
      matchStats: 'Статистика матча',
    },
  },
  en: {
    translation: {
      appTitle: 'Cowball',
      matchStats: 'Match Stats',
    },
  },
};

export async function initI18n(lang = 'ru'): Promise<void> {
  const lng = lang === 'en' ? 'en' : 'ru';
  if (!i18next.isInitialized) {
    await i18next.init({
      lng,
      fallbackLng: 'ru',
      resources,
      interpolation: { escapeValue: false },
    });
  } else {
    await i18next.changeLanguage(lng);
  }
}

export function t(key: string, options?: Record<string, unknown>): string {
  if (!i18next.isInitialized) return key;
  return options ? String(i18next.t(key, options)) : String(i18next.t(key));
}
