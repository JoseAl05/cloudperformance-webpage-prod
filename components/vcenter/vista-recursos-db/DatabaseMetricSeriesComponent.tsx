'use client'

import { useMemo, useState } from 'react';
import { Database } from 'lucide-react';
import useSWR from 'swr';
import { ConsumptionCharts } from '@/components/shared/consumption/ConsumptionCharts';
import { DataStateComponent } from '@/components/shared/DataStateComponent';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';
import { fetcher } from '@/lib/fetcher';
import { consumptionUrl, definitionFromUnit, metricKey, toQueryString } from '@/lib/consumption';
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
}

const SWR_OPTIONS = { revalidateOnFocus: false, shouldRetryOnError: false };

export const DatabaseMetricSeriesComponent = ({ resourceIp, params, databaseEngine }: DatabaseMetricSeriesComponentProps) => {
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
    const points = series.data?.points ?? [];
    const groups = useMemo(() => {
        const grouped = new Map<string, DatabaseMetricDescriptor[]>();
        metrics.forEach((item) => grouped.set(item.family, [...(grouped.get(item.family) ?? []), item]));
        return Array.from(grouped.entries());
    }, [metrics]);
    const definition = descriptor ? definitionFromUnit(descriptor.metric, descriptor.unit) : null;
    const overrides = active && definition ? { [metricKey(active)]: definition } : undefined;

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
