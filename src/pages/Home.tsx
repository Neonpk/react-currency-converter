import VsixChart from '../components/vsix-chart/VsixChart';
import { ParentSize } from '@visx/responsive';
import styles from './Home.module.scss';
import { CurrencyConverter } from '../features/currency-converter/ui/CurrencyConverter';

export function Home() {

    return <div className={styles.homeGrid}>
        <div className={styles.chartColumn}>
            <ParentSize>
                {({ width, height }) => (
                    // Здесь width и height — это уже готовые числа (например, 920 и 600)
                    <VsixChart width={width} height={height} />
                )}
            </ParentSize>
        </div>
            <CurrencyConverter/>
        </div>
}
