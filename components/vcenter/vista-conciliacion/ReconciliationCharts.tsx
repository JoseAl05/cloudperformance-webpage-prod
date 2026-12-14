'use client'

import { useMemo, useRef, type RefObject } from 'react';
import type { EChartsOption } from 'echarts';
import { useTheme } from 'next-themes';
import { BarChart3, PieChart } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useECharts } from '@/lib/echartsGlobalConfig';
import type { ReconciliationResponse } from '@/interfaces/vcenterReconciliation';

const PRESENCE_LABELS: Record<string, string> = {
    'vcenter+nagios+preinvoice': 'Cruce completo',
    'vcenter+nagios': 'vCenter + Nagios',
    'vcenter+preinvoice': 'vCenter + Prefactura',
    'nagios+preinvoice': 'Nagios + Prefactura',
    vcenter: 'Solo vCenter',
    nagios: 'Solo Nagios',
    preinvoice: 'Solo Prefactura',
};

const COLORS: Record<string, string> = {
    'vcenter+nagios+preinvoice': '#10b981',
    'vcenter+nagios': '#3b82f6',
    'vcenter+preinvoice': '#8b5cf6',
    'nagios+preinvoice': '#06b6d4',
    vcenter: '#64748b',
    nagios: '#f59e0b',
    preinvoice: '#ef4444',
};

export const ReconciliationCharts = ({ data }: { data: ReconciliationResponse }) => {
    const presenceRef = useRef<HTMLDivElement>(null);
    const sourceRef = useRef<HTMLDivElement>(null);
    const { theme, resolvedTheme } = useTheme();
    const isDark = (resolvedTheme || theme) === 'dark';
    const textColor = isDark ? '#e2e8f0' : '#334155';
    const axisColor = isDark ? '#475569' : '#cbd5e1';

    const presenceOption = useMemo<EChartsOption>(() => ({
        backgroundColor: 'transparent',
        tooltip: { trigger: 'item', formatter: '{b}: <strong>{c}</strong> ({d}%)' },
        legend: { type: 'scroll', bottom: 0, textStyle: { color: textColor } },
        series: [{
            name: 'Presencia',
            type: 'pie',
            radius: ['48%', '72%'],
            center: ['50%', '43%'],
            label: { show: false },
            emphasis: { label: { show: true, fontSize: 13, fontWeight: 'bold', color: textColor } },
            data: Object.entries(data.presence_distribution)
                .filter(([, value]) => value > 0)
                .map(([key, value]) => ({
                    name: PRESENCE_LABELS[key] ?? key,
                    value,
                    itemStyle: { color: COLORS[key] ?? '#94a3b8' },
                })),
        }],
    }), [data.presence_distribution, textColor]);

    const sourceOption = useMemo<EChartsOption>(() => ({
        backgroundColor: 'transparent',
        tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
        grid: { left: 24, right: 24, top: 24, bottom: 24, containLabel: true },
        xAxis: {
            type: 'category',
            data: ['vCenter', 'Nagios', 'Prefactura'],
            axisLabel: { color: textColor },
            axisLine: { lineStyle: { color: axisColor } },
        },
        yAxis: {
            type: 'value',
            minInterval: 1,
            axisLabel: { color: textColor },
            splitLine: { lineStyle: { color: axisColor, opacity: 0.35 } },
        },
        series: [{
            type: 'bar',
            barMaxWidth: 72,
            data: [
                { value: data.sources.vcenter.resources, itemStyle: { color: '#3b82f6', borderRadius: [6, 6, 0, 0] } },
                { value: data.sources.nagios.resources, itemStyle: { color: '#f59e0b', borderRadius: [6, 6, 0, 0] } },
                { value: data.sources.preinvoice.resources, itemStyle: { color: '#8b5cf6', borderRadius: [6, 6, 0, 0] } },
            ],
            label: { show: true, position: 'top', color: textColor, fontWeight: 'bold' },
        }],
    }), [axisColor, data.sources, textColor]);

    useECharts(presenceRef as RefObject<HTMLDivElement>, presenceOption, [presenceOption], isDark ? 'cp-dark' : 'cp-light');
    useECharts(sourceRef as RefObject<HTMLDivElement>, sourceOption, [sourceOption], isDark ? 'cp-dark' : 'cp-light');

    return (
        <div className='grid grid-cols-1 gap-5 xl:grid-cols-2'>
            <Card className='shadow-sm'>
                <CardHeader className='pb-2'>
                    <CardTitle className='flex items-center gap-2 text-lg'>
                        <PieChart className='h-5 w-5 text-emerald-600' />
                        Distribución de presencia
                    </CardTitle>
                    <p className='text-sm text-muted-foreground'>Combinaciones entre inventario, monitoreo y prefactura.</p>
                </CardHeader>
                <CardContent><div ref={presenceRef} className='h-[360px] w-full' /></CardContent>
            </Card>
            <Card className='shadow-sm'>
                <CardHeader className='pb-2'>
                    <CardTitle className='flex items-center gap-2 text-lg'>
                        <BarChart3 className='h-5 w-5 text-blue-600' />
                        Recursos por fuente
                    </CardTitle>
                    <p className='text-sm text-muted-foreground'>Identificadores únicos detectados durante el mes.</p>
                </CardHeader>
                <CardContent><div ref={sourceRef} className='h-[360px] w-full' /></CardContent>
            </Card>
        </div>
    );
};
