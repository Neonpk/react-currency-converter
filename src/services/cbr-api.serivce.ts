import axios, { type AxiosInstance } from "axios";
import type { CbrDailyResponse, CurrencyCode } from "../entities/models/types";
import { parseCbrDailyXml } from "../utils/parseCbrXml";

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
}

export const cbrService = new CBRApiService();
