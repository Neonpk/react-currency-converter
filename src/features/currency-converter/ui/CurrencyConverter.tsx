import { CustomSelect } from '../../../components/custom-select/CustomSelect';
import { DoubleBounceSpinner } from '../../../components/doublebounce-spinner/DoubleBounceSpinner';
import { CurrencySelectOption } from '../../../entities/ui/CurrecySelectOption';
import { CURRENCY_OPTIONS } from '../../../entities/models/currencyOptions';
import { useCurrencyConverter } from '../model/useCurrencyConverter';
import styles from './CurrencyConverter.module.scss';
import type { CurrencyOptionType } from '../../../entities/models/types';
import type { SingleValue } from 'react-select';
import { AnimatePresence, motion } from 'framer-motion';
import { QueryBoundary } from '../../query-boundary/QueryBoundary';

type CurrencyConverterProps = {
  fromCurrency: SingleValue<CurrencyOptionType>;
  setFromCurrency: (val: SingleValue<CurrencyOptionType>) => void;
  toCurrency: SingleValue<CurrencyOptionType>;
  setToCurrency: (val: SingleValue<CurrencyOptionType>) => void;
};

export function CurrencyConverter({ fromCurrency, setFromCurrency, toCurrency, setToCurrency }: CurrencyConverterProps) {
  
  const {
    ratesQuery,
    amount,
    setAmount,
    isConverting,
    resultText,
    handleConvert,
    canConvert,
  } = useCurrencyConverter({ fromCurrency, toCurrency });

  return (
    <QueryBoundary query={ratesQuery}>
      <div className={styles.currencyValueBlock}>
        <div className={styles.customSelectsBlock}>
          <CustomSelect
            value={fromCurrency}
            onChange={setFromCurrency}
            options={CURRENCY_OPTIONS}
            placeholder="Исходная валюта"
            isClearable
            isSearchable
            className={styles.customSelect}
            classNamePrefix="rs"
            formatOptionLabel={(option) => <CurrencySelectOption currencyType={option} />}
          />
          <label>{'=>'}</label>
          <CustomSelect
            value={toCurrency}
            onChange={setToCurrency}
            options={CURRENCY_OPTIONS}
            placeholder="Валюта конвертации"
            isClearable
            isSearchable
            className={styles.customSelect}
            classNamePrefix="rs"
            formatOptionLabel={(option) => <CurrencySelectOption currencyType={option} />}
          />
        </div>

        <input
          type="number"
          className={styles.input}
          placeholder="Сумма конвертации"
          style={{ marginBottom: '1rem' }}
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />

        <button disabled={!canConvert} onClick={handleConvert}>
          <DoubleBounceSpinner isVisible={isConverting} />
          Конвертировать
        </button>

        <AnimatePresence mode='wait'>
          <motion.div 
            key={`${resultText}`} // При смене валюты срабатывает переход
            initial={{ opacity: 0, y: 12 }} // Начальное состояние (как PageSlide снизу)
            animate={{ opacity: 1, y: 0 }}  // Конечное состояние
            exit={{ opacity: 0, y: -12 }}   // Исчезновение старого графика
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            style={{ width: '100%', height: '100%' }}
            >
            {resultText && <h1>Результат: {resultText}</h1>}
          </motion.div>
        </AnimatePresence>
      </div>
    </QueryBoundary>
  );
}
