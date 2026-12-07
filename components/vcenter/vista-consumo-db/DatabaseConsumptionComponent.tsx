'use client'

import { Database, Server } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { DataStateComponent } from '@/components/shared/DataStateComponent';
import { ConsumptionView } from '@/components/shared/consumption/ConsumptionView';
import { VCENTER_DATABASE_VM } from '@/components/shared/consumption/consumptionConfigs';
import { DatabaseMetricSeriesComponent } from '@/components/vcenter/vista-recursos-db/DatabaseMetricSeriesComponent';
import { toApiDate } from '@/lib/consumption';
import type { DatabaseEngine } from '@/components/general_vcenter/filters/DatabaseEngineFilterComponent';

interface DatabaseConsumptionComponentProps {
    startDate?: Date;
    endDate?: Date;
    resourceIp?: string;
    databaseEngine?: DatabaseEngine;
}

export const DatabaseConsumptionComponent = ({
    startDate,
    endDate,
    resourceIp,
    databaseEngine = 'all',
}: DatabaseConsumptionComponentProps) => {
    const selectedResources = resourceIp && resourceIp !== 'all'
        ? resourceIp.split(',').map((value) => value.trim()).filter(Boolean)
        : [];
    const resourceSelection = selectedResources.length > 0 ? selectedResources.join(',') : null;
    const metricResource = selectedResources.length === 1 ? selectedResources[0] : null;
    const enabled = Boolean(startDate && endDate && resourceSelection);
    const params = {
        date_from: startDate && endDate ? toApiDate(startDate) : undefined,
        date_to: startDate && endDate ? toApiDate(endDate) : undefined,
        resource_ip: resourceSelection ?? undefined,
    };

    if (!enabled) {
        return (
            <DataStateComponent
                isEmpty
                emptyTitle="Sin información para la máquina virtual"
                emptyDescription="Selecciona una máquina virtual disponible en el período y aplica los filtros."
            >
                <></>
            </DataStateComponent>
        );
    }

    return (
        <div className="space-y-10 pb-8">
            <section>
                <div className="flex items-center gap-3 px-4 pt-6">
                    <div className="rounded-lg bg-slate-100 p-2 text-slate-600">
                        <Server className="h-5 w-5" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold">Infraestructura de la VM</h2>
                        <p className="text-sm text-muted-foreground">
                            CPU, memoria, almacenamiento, costo y clasificación de la VM que hospeda el motor.
                        </p>
                    </div>
                </div>
                <ConsumptionView
                    config={VCENTER_DATABASE_VM}
                    enabled
                    disabledText=""
                    params={params}
                    source="vcenter"
                />
            </section>

            <section className="space-y-4 px-4">
                <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-blue-100 p-2 text-blue-600">
                        <Database className="h-5 w-5" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold">Consumo del motor de base de datos</h2>
                        <p className="text-sm text-muted-foreground">
                            Métricas internas del motor, independientes del consumo general de infraestructura.
                        </p>
                    </div>
                </div>
                <Card>
                    {metricResource ? (
                        <DatabaseMetricSeriesComponent
                            resourceIp={metricResource}
                            params={{ ...params, resource_ip: metricResource }}
                            databaseEngine={databaseEngine}
                            showSummary
                        />
                    ) : (
                        <DataStateComponent
                            isEmpty
                            emptyTitle="Selecciona una sola máquina virtual"
                            emptyDescription="El resumen de infraestructura admite múltiples VM; para analizar las métricas internas del motor selecciona solamente una."
                        >
                            <></>
                        </DataStateComponent>
                    )}
                </Card>
            </section>
        </div>
    );
};
