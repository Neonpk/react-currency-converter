import type { ReactNode } from 'react';
import type { UseQueryResult } from '@tanstack/react-query';
import { DoubleBounceSpinner } from '../../components/doublebounce-spinner/DoubleBounceSpinner';
import styles from './QueryBoundary.module.scss';

interface QueryBoundaryProps {
    query: Pick<UseQueryResult, 'isLoading' | 'isError' | 'error'>;
    children: ReactNode;
}

export function QueryBoundary({ query, children }: QueryBoundaryProps) {

    if (query.isLoading) {
        return <div className={styles.stateBox}><DoubleBounceSpinner size={30}/></div>;
    }

    if (query.isError) {
        return <div className={`${styles.stateBox} ${styles.error}`}>
            Ошибка: {query.error?.message}
        </div>;
    }

    return <>{children}</>;
}
