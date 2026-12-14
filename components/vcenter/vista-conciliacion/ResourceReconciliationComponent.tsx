'use client'

import useSWR from 'swr';
import { Database, MonitorCog, Network, ReceiptText, RefreshCw } from 'lucide-react';
import { DataStateComponent } from '@/components/shared/DataStateComponent';
import { StatCard } from '@/components/shared/StatCard';
import { fetcher } from '@/lib/fetcher';
import { toApiDate } from '@/lib/consumption';
import type { ReconciliationResponse } from '@/interfaces/vcenterReconciliation';
import { ReconciliationCharts } from './ReconciliationCharts';
import { ReconciliationBillingCard } from './ReconciliationBillingCard';
import { ReconciliationKpiCards } from './ReconciliationKpiCards';
import { ReconciliationQualityCards } from './ReconciliationQualityCards';
import { ReconciliationResourceTable } from './ReconciliationResourceTable';

interface ResourceReconciliationComponentProps {
    startDate?: Date;
    endDate?: Date;
}

const formatDate = (value?: string | null, includeTime = false) => {
    if (!value) return 'Sin información';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return new Intl.DateTimeFormat('es-CO', {
        dateStyle: 'medium',
        ...(includeTime ? { timeStyle: 'short' as const } : {}),
    }).format(date);
};

export const ResourceReconciliationComponent = ({
    startDate,
    endDate,
}: ResourceReconciliationComponentProps) => {
    const endpoint = startDate && endDate
        ? '/api/vcenter/bridge/vcenter/reconciliation?date_from='
            + encodeURIComponent(toApiDate(startDate))
            + '&date_to='
            + encodeURIComponent(toApiDate(endDate))
        : null;
    const { data, error, isLoading } = useSWR<ReconciliationResponse>(endpoint, fetcher);

    if (!startDate || !endDate) {
        return (
            <DataStateComponent
                isEmpty
                emptyTitle='Sin período seleccionado'
                emptyDescription='Selecciona un rango de fechas para ejecutar la conciliación.'
            >
                {null}
            </DataStateComponent>
        );
    }

    return (
        <DataStateComponent
            isLoading={isLoading}
            error={error}
            isEmpty={Boolean(data && data.resources.length === 0)}
            emptyTitle='Sin datos para mostrar'
            emptyDescription='No encontramos inventario, monitoreo ni prefactura en el período seleccionado.'
        >
            {data && (
                <div className='w-full min-w-0 space-y-6 px-4 py-6'>
                    {data.warnings.map((warning) => (
                        <div
                            key={warning}
                            className='flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200'
                        >
                            <RefreshCw className='mt-0.5 h-4 w-4 shrink-0' />
                            <p>{warning}</p>
                        </div>
                    ))}

                    <ReconciliationKpiCards data={data} />

                    <div className='grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3'>
                        <ReconciliationBillingCard data={data} />
                    </div>

                    <div className='space-y-4'>
                        <div>
                            <h2 className='flex items-center gap-2 text-lg font-bold'>
                                <Network className='h-5 w-5 text-blue-600' />
                                Fuentes utilizadas en la conciliación
                            </h2>
                            <p className='text-sm text-muted-foreground'>
                                El inventario consolida todas las fotografías disponibles dentro del rango aplicado.
                            </p>
                        </div>
                        <div className='grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3'>
                            <StatCard
                                icon={Database}
                                title='Inventario vCenter'
                                value={data.sources.vcenter.resources}
                                unit='recursos'
                                color='blue'
                                subtitle={data.sources.vcenter.available ? 'Datos disponibles' : 'Sin datos en el período'}
                                description={data.sources.vcenter.snapshots_count
                                    ? data.sources.vcenter.snapshots_count
                                        + ' cargas: '
                                        + formatDate(data.sources.vcenter.snapshot_from, true)
                                        + ' — '
                                        + formatDate(data.sources.vcenter.snapshot_to, true)
                                    : 'Sin fotografías dentro del rango'}
                            />
                            <StatCard
                                icon={MonitorCog}
                                title='Monitoreo Nagios'
                                value={data.sources.nagios.resources}
                                unit='recursos'
                                color='purple'
                                subtitle={data.sources.nagios.available ? 'Datos disponibles' : 'Sin datos en el período'}
                                description={data.sources.nagios.date_from
                                    ? formatDate(data.sources.nagios.date_from) + ' — ' + formatDate(data.sources.nagios.date_to)
                                    : 'Sin métricas dentro del rango'}
                            />
                            <StatCard
                                icon={ReceiptText}
                                title='Prefactura'
                                value={data.sources.preinvoice.resources}
                                unit='recursos'
                                color='green'
                                subtitle={data.sources.preinvoice.available ? 'Datos disponibles' : 'Sin datos en el período'}
                                description={data.sources.preinvoice.last_load
                                    ? 'Última carga: ' + formatDate(data.sources.preinvoice.last_load, true)
                                    : 'Sin registros por date dentro del rango'}
                            />
                        </div>
                    </div>

                    <ReconciliationCharts data={data} />

                    <ReconciliationQualityCards data={data} />

                    <ReconciliationResourceTable resources={data.resources} />
                </div>
            )}
        </DataStateComponent>
    );
};
