import { AiFinopsMetrics } from '@/interfaces/ai-finops-metrics/aiFinopsMetricsInterfaces';

export const getReportCurrency = (data: AiFinopsMetrics): string =>
    data.currency || data.metadata?.currency || 'USD';

export const currencyDigits = (currency: string, usdDigits: number = 2): number =>
    currency === 'COP' ? 0 : usdDigits;

export const formatMoney = (value: number, currency: string, fractionDigits?: number): string => {
    const digits = fractionDigits ?? currencyDigits(currency);
    return new Intl.NumberFormat(currency === 'COP' ? 'es-CO' : 'en-US', {
        style: 'currency',
        currency,
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
    }).format(value);
};
