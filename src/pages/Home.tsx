import VsixChart from '../components/vsix-chart/VsixChart';
import { ParentSize } from '@visx/responsive';
import styles from './Home.module.scss';
import { CurrencyConverter } from '../features/currency-converter/ui/CurrencyConverter';
import type { SingleValue } from 'react-select';
import type { CurrencyOptionType } from '../entities/models/types';
import { CURRENCY_OPTIONS } from '../entities/models/currencyOptions';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

export function Home() {

    const [fromCurrency, setFromCurrency] = useState<SingleValue<CurrencyOptionType>>(CURRENCY_OPTIONS[0]);
    const [toCurrency, setToCurrency] = useState<SingleValue<CurrencyOptionType>>(CURRENCY_OPTIONS[1]);

    // Если пользователь очистит селект крестиком (isClearable), берем значения по умолчанию
    const fromCode = fromCurrency?.value ?? CURRENCY_OPTIONS[0].value;
    const toCode = toCurrency?.value ?? CURRENCY_OPTIONS[1].value;

    return <div className={styles.homeGrid}>
        <div className={styles.chartColumn}>
            <ParentSize>
                {({ width, height }) => (
                    // Здесь width и height — это уже готовые числа (например, 920 и 600)
                    <AnimatePresence mode='wait'>
                        <motion.div
                            key={`${fromCode}-${toCode}`} // При смене валюты срабатывает переход
                            initial={{ opacity: 0, scale: 0.9, y: 15 }} 
                            animate={{ opacity: 1, scale: 1, y: 0, transition: {type: 'spring', stiffness: 350, damping: 25} }}  // Конечное состояние
                            exit={{opacity: 0, scale: 0.95, transition: {duration: 0.15}}}
                            style={{ width, height }}
                            >
                            <VsixChart 
                                width={width} 
                                height={height} 
                                fromCurrency={fromCode}
                                toCurrency={toCode}
                            />
                        </motion.div>
                    </AnimatePresence>
                )}
            </ParentSize>
        </div>
            <CurrencyConverter 
                fromCurrency={fromCurrency}
                setFromCurrency={setFromCurrency}
                toCurrency={toCurrency}
                setToCurrency={setToCurrency}
            />
        </div>
}
