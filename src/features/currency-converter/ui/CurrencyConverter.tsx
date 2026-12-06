import { CustomSelect } from '../../../components/custom-select/CustomSelect';
import { DoubleBounceSpinner } from '../../../components/doublebounce-spinner/DoubleBounceSpinner';
import { CurrencySelectOption } from '../../../entities/ui/CurrecySelectOption';
import { CURRENCY_OPTIONS } from '../../../entities/models/currencyOptions';
import { useCurrencyConverter } from '../model/useCurrencyConverter';
import styles from './CurrencyConverter.module.scss';

export function CurrencyConverter() {
  const {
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
    canConvert,
  } = useCurrencyConverter();

  if (isRatesLoading) {
    return <div>Загрузка курсов...</div>;
  }

  return (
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

      {resultText && <h1>Результат: {resultText}</h1>}
    </div>
  );
}
