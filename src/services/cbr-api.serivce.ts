import axios, { type AxiosInstance } from "axios";
import { CURRENCIES, type CbrDailyResponse, type CurrencyCode, type CurrencyHistoryPoint } from "../entities/models/types";
import { parseCbrDailyXml, parseCbrDynamicXml } from "../utils/parseCbrXml";

class CBRApiService {

    private readonly client: AxiosInstance;

    constructor() {
        this.client = axios.create({
            baseURL: '/api/cbr',
            timeout: 8000,
        });
    }

    public async getDailyRates(): Promise<CbrDailyResponse> {

        const { data } = await this.client.get<ArrayBuffer>('/scripts/XML_daily.asp', {
            responseType: 'arraybuffer',
        });

        const xmlText = new TextDecoder('windows-1251').decode(data);
        return parseCbrDailyXml(xmlText);   
    }

    public async convert(amount: number, from: CurrencyCode, to: CurrencyCode): Promise<number> {
        
        if (from === to) return amount;

        const { rates } = await this.getDailyRates();
        const result = (amount * rates[from].unitRate) / rates[to].unitRate;
    
        return Number(result.toFixed(2));
    }

    // Новый метод для графика за N дней (по умолчанию 30)
    public async getCurrencyHistory(currency: CurrencyCode, days = 30): Promise<CurrencyHistoryPoint[]> {
        if (currency === 'RUB') {
            return this.buildFlatHistory(days, 1);
        }

        // 1. Узнаем внутренний ID валюты ЦБ (например, R01235) из ежедневных курсов
        const valuteId = CURRENCIES[currency]?.cbrId;

        if (!valuteId) {
            throw new Error(`Не найден ID ЦБ для валюты ${currency}`);
        }

        // 2. Запрашиваем данные с запасом +12 дней на случай новогодних/майских праздников
        const endDate = new Date();
        const fetchStartDate = new Date();
        fetchStartDate.setDate(endDate.getDate() - (days + 12));

        const { data } = await this.client.get<ArrayBuffer>('/scripts/XML_dynamic.asp', {
            params: {
                date_req1: this.formatDateForCbr(fetchStartDate), // DD/MM/YYYY
                date_req2: this.formatDateForCbr(endDate),        // DD/MM/YYYY
                VAL_NM_RQ: valuteId,
            },
            responseType: 'arraybuffer',
        });

        const xmlText = new TextDecoder('windows-1251').decode(data);
        const rawRates = parseCbrDynamicXml(xmlText); // Словарь { "09.12.2026": 98.45, ... }

        console.log(rawRates);

        // 3. Собираем непрерывный массив за 30 дней с заполнением выходных (Forward Fill)
        return this.fillMissingDays(rawRates ?? {}, days);
    }

    private fillMissingDays(rawRates: Record<string, number>, days: number): CurrencyHistoryPoint[] {
        const result: CurrencyHistoryPoint[] = [];
        const today = new Date();

        // Находим самый первый доступный курс из загруженного запаса, чтобы не было пустоты в начале
        const sortedDates = Object.keys(rawRates);
        let lastKnownRate = sortedDates.length > 0 ? rawRates[sortedDates[0]] : 0;

        for (let i = days + 12; i >= 0; i--) {
            const current = new Date(today);
            current.setDate(today.getDate() - i);

            const cbrKey = this.formatDateDot(current); // "DD.MM.YYYY"
            const hasOfficialRate = rawRates[cbrKey] !== undefined;

            if (hasOfficialRate) {
                lastKnownRate = rawRates[cbrKey];
            }

            // В итоговый массив кладем только последние `days` (30) дней
            if (i < days && lastKnownRate > 0) {
                result.push({
                    date: cbrKey,
                    rate: Number(lastKnownRate.toFixed(4)),
                    isOfficialUpdate: hasOfficialRate,
                });
            }
        }

        return result;
    }

    private buildFlatHistory(days: number, rate: number): CurrencyHistoryPoint[] {
        const today = new Date();
        return Array.from({ length: days }, (_, idx) => {
            const d = new Date(today);
            d.setDate(today.getDate() - (days - 1 - idx));
            return { date: this.formatDateDot(d), rate, isOfficialUpdate: true };
        });
    }

    private formatDateForCbr(date: Date): string {
        const dd = String(date.getDate()).padStart(2, '0');
        const mm = String(date.getMonth() + 1).padStart(2, '0');
        const yyyy = date.getFullYear();
        return `${dd}/${mm}/${yyyy}`;
    }

    private formatDateDot(date: Date): string {
        const dd = String(date.getDate()).padStart(2, '0');
        const mm = String(date.getMonth() + 1).padStart(2, '0');
        const yyyy = date.getFullYear();
        return `${dd}.${mm}.${yyyy}`;
    }
}



export const cbrService = new CBRApiService();
