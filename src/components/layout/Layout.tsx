import React, { type ReactNode } from 'react';
import styles from './Layout.module.scss';

interface LayoutProps {
    children: ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({children}) => {

    const currentYear: number = new Date().getFullYear();

    return (
    <div className={styles.layout}>
      <main className={styles.content}>
        {children}
      </main>

      <footer className={styles.footer}>
        <span>© {currentYear} Currency Converter</span>
        <span>Данные курсов валют CBR API</span>
      </footer>
    </div>
  );
}
