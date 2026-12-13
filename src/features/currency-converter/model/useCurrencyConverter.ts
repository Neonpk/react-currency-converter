import type { SingleValue } from 'react-select';
import { cbrService } from '../../../services/cbr-api.serivce';
import { useQuery } from '@tanstack/react-query';
import { CURRENCIES, type CurrencyOptionType } from '../../../entities/models/types';
import { useState } from 'react';

type UseCurrencyConverterProps = {
  fromCurrency: SingleValue<CurrencyOptionType>;
  toCurrency: SingleValue<CurrencyOptionType>;
};

export function useCurrencyConverter({ fromCurrency, toCurrency }: UseCurrencyConverterProps) {
  
  const [amount, setAmount] = useState<string>(''); // Лучше строкой, чтобы не мешал 0 при вводе
  const [isConverting, setIsConverting] = useState<boolean>(false);
  const [resultText, setResultText] = useState<string>('');

  const ratesQuery = useQuery({
    queryKey: ['dailyRates'],
    queryFn: () => cbrService.getDailyRates(),
    staleTime: 1000 * 60 * 60,
    select: (data) => data.rates,
  });

  const rates = ratesQuery.data;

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
    ratesQuery,
    amount,
    setAmount,
    isConverting,
    resultText,
    handleConvert,
    canConvert: Boolean(rates && fromCurrency && toCurrency && !isConverting),
  };
}
