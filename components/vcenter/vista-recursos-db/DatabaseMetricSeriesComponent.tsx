'use client'

import { useMemo, useState } from 'react';
import { Activity, Database, ShieldCheck, TrendingDown, TrendingUp } from 'lucide-react';
import useSWR from 'swr';
import { ConsumptionCharts } from '@/components/shared/consumption/ConsumptionCharts';
import { DataStateComponent } from '@/components/shared/DataStateComponent';
import { StatCard, type StatCardColor } from '@/components/shared/StatCard';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';
import { fetcher } from '@/lib/fetcher';
import { consumptionUrl, definitionFromUnit, formatValue, metricKey, toQueryString } from '@/lib/consumption';
import type { QueryParams } from '@/lib/consumption';
import type { ResourceSeriesResponse } from '@/interfaces/consumption';
import type { DatabaseEngine } from '@/components/general_vcenter/filters/DatabaseEngineFilterComponent';

interface DatabaseMetricDescriptor {
    family: string;
    metric: string;
    metric_label: string;
    service: string;
    unit: string | null;
}

interface DatabaseMetricSeriesComponentProps {
    resourceIp: string | null;
    params: QueryParams;
    databaseEngine: DatabaseEngine;
    showSummary?: boolean;
}

const SWR_OPTIONS = { revalidateOnFocus: false, shouldRetryOnError: false };

export const DatabaseMetricSeriesComponent = ({
    resourceIp,
    params,
    databaseEngine,
    showSummary = false,
}: DatabaseMetricSeriesComponentProps) => {
    const [selected, setSelected] = useState<string | null>(null);
    const metricsUrl = resourceIp
        ? `/api/vcenter/bridge/vcenter/database-resources/vm/metrics?${toQueryString({
            ...params,
            resource_ip: resourceIp,
            engine: databaseEngine,
        })}`
        : null;
    const metricList = useSWR<DatabaseMetricDescriptor[]>(metricsUrl, fetcher, SWR_OPTIONS);
    const metrics = useMemo(
        () => Array.from(new Map((metricList.data ?? []).map((item) => [item.metric_label, item])).values()),
        [metricList.data],
    );
    const active = selected && metrics.some((item) => item.metric_label === selected)
        ? selected
        : metrics[0]?.metric_label ?? null;
    const descriptor = metrics.find((item) => item.metric_label === active);
    const seriesUrl = resourceIp && active
        ? consumptionUrl('vcenter', 'vm', 'series', { ...params, resource_ip: resourceIp, metric: active })
        : null;
    const series = useSWR<ResourceSeriesResponse>(seriesUrl, fetcher, SWR_OPTIONS);
    const points = useMemo(() => series.data?.points ?? [], [series.data]);
    const groups = useMemo(() => {
        const grouped = new Map<string, DatabaseMetricDescriptor[]>();
        metrics.forEach((item) => grouped.set(item.family, [...(grouped.get(item.family) ?? []), item]));
        return Array.from(grouped.entries());
    }, [metrics]);
    const definition = descriptor ? definitionFromUnit(descriptor.metric, descriptor.unit) : null;
    const overrides = active && definition ? { [metricKey(active)]: definition } : undefined;
    const summary = useMemo(() => {
        const valid = points
            .filter((point) => point.avg_value !== null)
            .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
        const values = valid.map((point) => point.avg_value as number);
        if (values.length === 0) return null;
        return {
            latest: values[values.length - 1],
            average: values.reduce((total, value) => total + value, 0) / values.length,
            minimum: Math.min(...values),
            maximum: Math.max(...values),
            samples: values.length,
        };
    }, [points]);
    const thresholds = series.data?.metrics.find((metric) => metric.metric === active);
    const status = useMemo<{ label: string; description: string; color: StatCardColor }>(() => {
        if (!summary) return { label: 'Sin datos', description: 'No hay lecturas para evaluar.', color: 'slate' };
        if (thresholds?.critical !== null && thresholds?.critical !== undefined && summary.latest >= thresholds.critical) {
            return { label: 'Crítico', description: `Supera el umbral crítico de ${thresholds.critical}.`, color: 'red' };
        }
        if (thresholds?.warning !== null && thresholds?.warning !== undefined && summary.latest >= thresholds.warning) {
            return { label: 'Advertencia', description: `Supera el umbral de advertencia de ${thresholds.warning}.`, color: 'amber' };
        }
        if (thresholds?.warning !== null && thresholds?.warning !== undefined
            || thresholds?.critical !== null && thresholds?.critical !== undefined) {
            return { label: 'Normal', description: 'El último valor está dentro de los umbrales configurados.', color: 'green' };
        }
        return { label: 'Sin umbral', description: 'La métrica no tiene umbrales altos configurados.', color: 'slate' };
    }, [summary, thresholds]);
    const displayValue = (value: number) => definition
        ? formatValue(value, definition.format, definition.unit)
        : value.toLocaleString('es-CL', { maximumFractionDigits: 3 });

    if (!resourceIp) {
        return <p className="p-6 text-center text-sm text-muted-foreground">La VM no tiene una dirección de monitoreo asociada.</p>;
    }

    return (
        <div className="space-y-5 p-6">
            <DataStateComponent
                isLoading={metricList.isLoading}
                error={metricList.error}
                isEmpty={metrics.length === 0}
                emptyDescription="La VM no tiene métricas de bases de datos en el período seleccionado."
            >
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div>
                        <h3 className="flex items-center gap-2 font-semibold">
                            <Database className="h-5 w-5 text-blue-500" />
                            Métricas de base de datos
                        </h3>
                        <p className="mt-1 text-xs text-muted-foreground">
                            {metrics.length} métricas detectadas para {resourceIp}
                        </p>
                    </div>
                    <Select value={active ?? undefined} onValueChange={setSelected}>
                        <SelectTrigger className="w-full md:w-[420px]">
                            <SelectValue placeholder="Seleccionar métrica..." />
                        </SelectTrigger>
                        <SelectContent>
                            {groups.map(([family, items]) => (
                                <SelectGroup key={family}>
                                    <SelectLabel>{family}</SelectLabel>
                                    {items.map((item) => (
                                        <SelectItem key={item.metric_label} value={item.metric_label}>
                                            {item.metric}{item.unit ? ` (${item.unit})` : ''}
                                        </SelectItem>
                                    ))}
                                </SelectGroup>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                {showSummary && summary && (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
                        <StatCard
                            title="Último valor"
                            value={displayValue(summary.latest)}
                            icon={Activity}
                            description={`${summary.samples.toLocaleString('es-CL')} lecturas evaluadas.`}
                            color="blue"
                        />
                        <StatCard
                            title="Promedio"
                            value={displayValue(summary.average)}
                            icon={Database}
                            description="Promedio del período seleccionado."
                            color="purple"
                        />
                        <StatCard
                            title="Mínimo"
                            value={displayValue(summary.minimum)}
                            icon={TrendingDown}
                            description="Menor lectura observada."
                            color="green"
                        />
                        <StatCard
                            title="Máximo"
                            value={displayValue(summary.maximum)}
                            icon={TrendingUp}
                            description="Mayor lectura observada."
                            color="amber"
                        />
                        <StatCard
                            title="Estado del último valor"
                            value={status.label}
                            icon={ShieldCheck}
                            description={status.description}
                            color={status.color}
                        />
                    </div>
                )}
                <DataStateComponent
                    isLoading={series.isLoading}
                    error={series.error}
                    isEmpty={points.length === 0}
                    emptyDescription="No hay lecturas para esta métrica en el período seleccionado."
                >
                    <ConsumptionCharts data={points} metricOverrides={overrides} />
                </DataStateComponent>
            </DataStateComponent>
        </div>
    );
};
