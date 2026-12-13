export interface CurrencyOptionType {
    value: CurrencyCode;
    label: string;
    flagImagePath: string 
}

export interface CurrencyRate {
  code: CurrencyCode;
  nominal: number;
  value: number;
  unitRate: number; // Цена за 1 единицу (value / nominal)
}

export interface CurrencyHistoryPoint {
  date: string;
  rate: number;
  isOfficialUpdate: boolean; // true — курс обновился, false — выходной (взят прошлый)
}

export interface CbrDailyResponse {
  date: string;
  rates: Record<CurrencyCode, CurrencyRate>;
}

export const CURRENCIES = {
  RUB: {
    code: 'RUB',
    cbrId: 'R00000', // Условный ID для базовой валюты
    symbol: '₽',
    name: 'Российский рубль',
  },
  USD: {
    code: 'USD',
    cbrId: 'R01235',
    symbol: '$',
    name: 'Доллар США',
  },
  EUR: {
    code: 'EUR',
    cbrId: 'R01239',
    symbol: '€',
    name: 'Евро',
  },
} as const;

// Строгий тип кода валюты: 'RUB' | 'USD' | 'EUR' | 'CNY'
export type CurrencyCode = keyof typeof CURRENCIES;

export type CurrencyCbrId = keyof typeof CURRENCIES;

// Тип объекта метаданных одной валюты
export type CurrencyMeta = (typeof CURRENCIES)[CurrencyCode];

// Массив для удобного рендера выпадающих списков (<select>) в React
export const CURRENCY_LIST: CurrencyMeta[] = Object.values(CURRENCIES);
