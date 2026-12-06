import { useEffect, useState } from 'react';
import type { SingleValue } from 'react-select';
import { CURRENCIES, type CurrencyCode, type CurrencyOptionType, type CurrencyRate } from '../../../entities/models/types';
import { CURRENCY_OPTIONS } from '../../../entities/models/currencyOptions';
import { cbrService } from '../../../services/cbr-api.serivce';

export function useCurrencyConverter() {
  const [fromCurrency, setFromCurrency] = useState<SingleValue<CurrencyOptionType>>(CURRENCY_OPTIONS[0]);
  const [toCurrency, setToCurrency] = useState<SingleValue<CurrencyOptionType>>(CURRENCY_OPTIONS[1]); // Сразу RUB для удобства
  const [amount, setAmount] = useState<string>(''); // Лучше строкой, чтобы не мешал 0 при вводе
  const [isConverting, setIsConverting] = useState<boolean>(false);

  const [rates, setRates] = useState<Record<CurrencyCode, CurrencyRate> | null>(null);
  const [isRatesLoading, setIsRatesLoading] = useState<boolean>(true);
  const [resultText, setResultText] = useState<string>('');

  useEffect(() => {
    cbrService
      .getDailyRates()
      .then((data) => setRates(data.rates))
      .finally(() => setIsRatesLoading(false));
  }, []);

  const handleConvert = () => {
    if (!rates || !fromCurrency || !toCurrency) return;

    setIsConverting(true);

    setTimeout(() => {
      const numericAmount = parseFloat(amount) || 0;
      const fromRate = rates[fromCurrency.value].unitRate;
      const toRate = rates[toCurrency.value].unitRate;

      const converted = (numericAmount * fromRate) / toRate;
      const symbol = CURRENCIES[toCurrency.value].symbol;

      setResultText(`${converted.toFixed(2)} ${symbol}`);
      setIsConverting(false);
    }, 500);
  };

  return {
    fromCurrency,
    setFromCurrency,
    toCurrency,
    setToCurrency,
    amount,
    setAmount,
    isConverting,
    isRatesLoading,
    resultText,
    handleConvert,
    canConvert: Boolean(rates && fromCurrency && toCurrency && !isConverting),
  };
}
