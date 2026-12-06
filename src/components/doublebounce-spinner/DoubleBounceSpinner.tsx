import React, { type CSSProperties } from 'react';
import styles from './DoubleBounceSpinner.module.scss';

interface DoubleBounceSpinnerProps {
    isVisible?: boolean; // Управляет видимостью (по умолчанию true)
    keepSpace?: boolean; // Если true — скрывает через opacity, сохраняя место в верстке
    size?: number;
    color?: string;
    className?: string;
}

export const DoubleBounceSpinner: React.FC<DoubleBounceSpinnerProps> = ({
    isVisible = true,
    keepSpace = false,
    size = 15,
    color = '#9da9b9',
    className = '',
}) => {

    // Если не нужно резервировать место — просто не рендерим в DOM
    if (!isVisible && !keepSpace) {
     return null;
    }

  const customVars = {
    '--spinner-size': `${size}px`,
    '--spinner-color': color,
  } as CSSProperties;

  return (
    <div
      role="status"
      aria-label="Loading..."
      aria-hidden={!isVisible}
      style={customVars}
      className={`${styles.spinner} ${className}`.trim()}
    >
      <div className={styles.bounce1} />
      <div className={styles.bounce2} />
    </div>
  );
};
