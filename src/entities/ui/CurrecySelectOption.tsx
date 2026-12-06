import React from "react";
import { type CurrencyOptionType } from "../models/types";
import styles from './CurrencySelectOption.module.scss';

interface Props {
    currencyType: CurrencyOptionType;
}

export const CurrencySelectOption: React.FC<Props> = React.memo(({currencyType}) => {

    return (
        <div className={styles.currencySelectOption}>
            <img src={currencyType.flagImagePath} alt={currencyType.label} width={32} height={32}/>
            <label>{currencyType.label}</label>
        </div>
    )
});
