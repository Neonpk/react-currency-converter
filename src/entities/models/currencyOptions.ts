import usFlag from '../../assets/us-flag.png';
import ruFlag from '../../assets/ru-flag.png';
import euFlag from '../../assets/eu-flag.png';
import type { CurrencyOptionType } from './types';

export const CURRENCY_OPTIONS: CurrencyOptionType[] = [
  { value: 'USD', label: 'USD - Доллар США', flagImagePath: usFlag },
  { value: 'RUB', label: 'RUB - Российский рубль', flagImagePath: ruFlag },
  { value: 'EUR', label: 'EURO - Евро', flagImagePath: euFlag },
];
