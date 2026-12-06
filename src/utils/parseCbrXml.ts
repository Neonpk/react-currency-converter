import { CURRENCIES, type CurrencyCode } from '../entities/models/types';
import { type CurrencyRate } from '../entities/models/types';

/**
 * Type Guard: проверяет, входит ли строка из XML в наш список CURRENCIES
 */
function isSupportedCurrency(code: string): code is CurrencyCode {
  return Object.prototype.hasOwnProperty.call(CURRENCIES, code);
}

export function parseCbrDailyXml(xmlString: string) {
    
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlString, 'text/xml');

    if (xmlDoc.querySelector('parsererror')) {
        throw new Error('Parsing error XML by CBR'); 
    }

    const date = xmlDoc.querySelector('ValCurs')?.getAttribute('Date') ?? '';

    // 1. Заполняем базовыми значениями (для RUB курс всегда 1, для остальных 0 до парсинга)
    const rates = {} as Record<CurrencyCode, CurrencyRate>;

    (Object.keys(CURRENCIES) as CurrencyCode[]).forEach((code) => {
        rates[code] = {
        code,
        nominal: 1,
        value: code === 'RUB' ? 1 : 0,
        unitRate: code === 'RUB' ? 1 : 0,
        };
    });

    // 2. Проходим по XML и обновляем только нужные нам валюты
    const valuteNodes = xmlDoc.querySelectorAll('Valute');

    valuteNodes.forEach((node) => {
        const rawCode = node.querySelector('CharCode')?.textContent?.trim() ?? '';

        // Игнорируем все валюты ЦБ, которых нет в вашем объекте CURRENCIES
        if (!isSupportedCurrency(rawCode)) return;

        const nominal = Number(node.querySelector('Nominal')?.textContent?.trim()) || 1;
        const rawValue = node.querySelector('Value')?.textContent?.trim().replace(',', '.') ?? '0';
        const value = Number(rawValue);

        if (!Number.isNaN(value) && value > 0) {
        rates[rawCode] = {
            code: rawCode,
            nominal,
            value,
            unitRate: value / nominal,
        };
        }
    });

    return { date, rates };
}
