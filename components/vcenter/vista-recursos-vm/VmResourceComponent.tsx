'use client'

import useSWR from 'swr';
import { Activity, ChartBar, Clock, Cpu, DollarSign, HardDrive, History, MapPin, MemoryStick, Network, Server, Tag } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ResourceSeriesTab } from '@/components/shared/consumption/ResourceSeriesTab';
import { DataStateComponent } from '@/components/shared/DataStateComponent';
import { VCENTER_VM } from '@/components/shared/consumption/consumptionConfigs';
import { DatabaseMetricSeriesComponent } from '@/components/vcenter/vista-recursos-db/DatabaseMetricSeriesComponent';
import { fetcher } from '@/lib/fetcher';
import { formatCurrency } from '@/lib/format';
import { formatDateTime, formatValue, getResourceValue, toApiDate } from '@/lib/consumption';
import type { QueryParams } from '@/lib/consumption';
import type { ConsumptionInfoResponse, ConsumptionResource } from '@/interfaces/consumption';
import type { DatabaseEngine } from '@/components/general_vcenter/filters/DatabaseEngineFilterComponent';

interface VmResourceContentProps {
    resource: ConsumptionResource;
    params: QueryParams;
    metricMode: 'all' | 'database';
    databaseEngine: DatabaseEngine;
}

interface VmResourceComponentProps {
    startDate?: Date;
    endDate?: Date;
    resourceIp?: string;
    metricMode?: 'all' | 'database';
    databaseEngine?: DatabaseEngine;
}

const SWR_OPTIONS = { revalidateOnFocus: false, shouldRetryOnError: false };

const textValue = (value: unknown): string =>
    value === null || value === undefined || value === '' ? '—' : String(value);

const numberValue = (resource: ConsumptionResource, path: string): number | null => {
    const value = getResourceValue(resource, path);
    return typeof value === 'number' && Number.isFinite(value) ? value : null;
};

const statusClass = (status: string | null) => {
    if (/running|active|poweredon/i.test(status ?? '')) return 'bg-green-500/10 text-green-600 border-green-500/20';
    if (/suspended|pending/i.test(status ?? '')) return 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20';
    return 'bg-red-500/10 text-red-600 border-red-500/20';
};

const usageLabel = (value: number | null) => {
    if (value === null) return { label: 'Sin monitoreo', className: 'text-muted-foreground' };
    if (value < 10) return { label: 'Uso bajo', className: 'text-amber-600' };
    if (value > 80) return { label: 'Uso elevado', className: 'text-red-600' };
    return { label: 'Uso normal', className: 'text-green-600' };
};

const VmResourceContent = ({ resource, params, metricMode, databaseEngine }: VmResourceContentProps) => {
    const history = [...resource.history].reverse();
    const tags = Object.entries(resource.tags);
    const syncDate = resource.sync_time ? new Date(resource.sync_time) : null;
    const today = new Date();
    const isToday = Boolean(syncDate
        && syncDate.getDate() === today.getDate()
        && syncDate.getMonth() === today.getMonth()
        && syncDate.getFullYear() === today.getFullYear());
    const cardTitle = isToday
        ? 'Máquina Virtual Actual'
        : `Máquina virtual a fecha de: ${syncDate ? syncDate.toLocaleDateString('es-CL') : '—'}`;

    const cpu = numberValue(resource, 'metrics.cpu_utilization');
    const memory = numberValue(resource, 'metrics.memory_utilization');
    const storage = numberValue(resource, 'metrics.storage_utilization');
    const summaryCards = [
        { title: 'Promedio Uso de CPU', value: formatValue(cpu, 'percent'), icon: Cpu, border: 'border-l-blue-500', usage: usageLabel(cpu) },
        { title: 'Promedio Uso de Memoria', value: formatValue(memory, 'percent'), icon: MemoryStick, border: 'border-l-violet-500', usage: usageLabel(memory) },
        { title: 'Uso de Almacenamiento', value: formatValue(storage, 'percent'), icon: HardDrive, border: 'border-l-amber-500', usage: usageLabel(storage) },
        {
            title: 'vCPU Asignadas',
            value: numberValue(resource, 'metrics.vcpus')?.toLocaleString('es-CL') ?? '—',
            icon: Cpu,
            border: 'border-l-cyan-500',
            usage: { label: 'Capacidad configurada', className: 'text-muted-foreground' },
        },
        {
            title: 'Memoria Asignada',
            value: formatValue(numberValue(resource, 'metrics.memory_gb'), 'gb'),
            icon: MemoryStick,
            border: 'border-l-indigo-500',
            usage: { label: 'Capacidad configurada', className: 'text-muted-foreground' },
        },
        {
            title: 'Costo del Período',
            value: resource.cost === null ? '—' : formatCurrency(resource.cost, { currency: resource.currency ?? 'COP' }),
            icon: DollarSign,
            border: 'border-l-green-500',
            usage: {
                label: resource.has_billing ? 'Prefactura asociada' : 'Sin prefactura asociada',
                className: 'text-muted-foreground',
            },
        },
    ];

    return (
        <div className="w-full min-w-0 px-4 py-6">
            <div className="flex min-w-0 flex-col gap-8 xl:flex-row">
                <div className="relative w-full min-w-0 xl:max-w-sm">
                    <div className="absolute -top-3 left-8 z-10 rounded-md border border-border/30 bg-background px-2 py-1 text-xs font-medium text-muted-foreground shadow-sm">
                        {history.length} observaciones
                    </div>
                    <Card className="h-full">
                        <CardHeader className="pb-3">
                            <CardTitle className="flex items-center gap-2 text-lg">
                                <Server className="h-5 w-5 text-blue-500" />
                                {cardTitle}
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-start justify-between gap-4">
                                <div className="min-w-0">
                                    <p className="truncate font-semibold" title={resource.resource_name}>{resource.resource_name}</p>
                                    <p className="break-all text-xs text-muted-foreground">{resource.resource_id}</p>
                                </div>
                                <Badge variant="outline" className={statusClass(resource.status)}>{resource.status ?? 'Sin estado'}</Badge>
                            </div>

                            <div className="space-y-2 text-sm">
                                <div className="flex justify-between gap-4"><span className="text-gray-500">Tipo:</span><span className="text-right font-medium">{resource.resource_type ?? '—'}</span></div>
                                <div className="flex justify-between gap-4"><span className="text-gray-500">SO:</span><span className="text-right font-medium">{textValue(resource.details.guest_os)}</span></div>
                                <div className="flex justify-between gap-4"><span className="text-gray-500">Hostname:</span><span className="text-right font-medium">{textValue(resource.details.guest_hostname)}</span></div>
                                <div className="flex justify-between gap-4"><span className="text-gray-500">Ambiente:</span><span className="flex items-center gap-1 text-right font-medium"><MapPin className="h-3 w-3" />{resource.region ?? '—'}</span></div>
                                <div className="flex justify-between gap-4"><span className="text-gray-500">Uptime:</span><span className="font-medium text-green-600">{numberValue(resource, 'metrics.uptime_days') === null ? '—' : `${numberValue(resource, 'metrics.uptime_days')} días`}</span></div>
                            </div>

                            <div className="grid grid-cols-2 gap-2 rounded-lg bg-muted/20 p-2">
                                <div className="rounded-md p-2 transition-colors hover:bg-muted/50">
                                    <div className="flex items-center gap-2 text-xs text-muted-foreground"><Cpu className="h-4 w-4" /> vCPU</div>
                                    <p className="mt-1 text-lg font-semibold">{numberValue(resource, 'metrics.vcpus') ?? '—'}</p>
                                </div>
                                <div className="rounded-md p-2 transition-colors hover:bg-muted/50">
                                    <div className="flex items-center gap-2 text-xs text-muted-foreground"><MemoryStick className="h-4 w-4" /> RAM</div>
                                    <p className="mt-1 text-lg font-semibold">{formatValue(numberValue(resource, 'metrics.memory_gb'), 'gb')}</p>
                                </div>
                                <div className="rounded-md p-2 transition-colors hover:bg-muted/50">
                                    <div className="flex items-center gap-2 text-xs text-muted-foreground"><HardDrive className="h-4 w-4" /> Disco</div>
                                    <p className="mt-1 text-lg font-semibold">{formatValue(numberValue(resource, 'metrics.provisioned_storage_gb'), 'gb')}</p>
                                </div>
                                <div className="rounded-md p-2 transition-colors hover:bg-muted/50">
                                    <div className="flex items-center gap-2 text-xs text-muted-foreground"><Network className="h-4 w-4" /> IPs</div>
                                    <p className="mt-1 truncate text-sm font-semibold" title={textValue(resource.details.ip_addresses)}>{textValue(resource.details.ip_addresses)}</p>
                                </div>
                            </div>

                            <Accordion type="single" collapsible className="w-full">
                                <AccordionItem value="vcenter" className="border-none">
                                    <AccordionTrigger className="cursor-pointer py-2 hover:no-underline">
                                        <span className="flex items-center gap-2 text-sm font-medium"><Server className="h-4 w-4" /> INFORMACIÓN VCENTER</span>
                                    </AccordionTrigger>
                                    <AccordionContent>
                                        <div className="space-y-3 border-l-2 border-border/30 pl-4 text-xs">
                                            <div><p className="text-muted-foreground">vCenter</p><p className="font-medium">{resource.scope ?? '—'}</p></div>
                                            <div><p className="text-muted-foreground">Host ESXi</p><p className="font-medium">{textValue(resource.details.esxi_host)}</p></div>
                                            <div><p className="text-muted-foreground">Resource Pool</p><p className="font-medium">{textValue(resource.details.resource_pool)}</p></div>
                                            <div><p className="text-muted-foreground">Versión de hardware</p><p className="font-medium">{textValue(resource.details.hardware_version)}</p></div>
                                            <div><p className="text-muted-foreground">VMware Tools</p><p className="font-medium">{textValue(resource.details.tools_status)}</p></div>
                                            <div><p className="text-muted-foreground">Último arranque</p><p className="font-medium">{formatDateTime(resource.details.boot_time as string | null)}</p></div>
                                        </div>
                                    </AccordionContent>
                                </AccordionItem>
                                <AccordionItem value="monitoring" className="border-none">
                                    <AccordionTrigger className="cursor-pointer py-2 hover:no-underline">
                                        <span className="flex items-center gap-2 text-sm font-medium"><Activity className="h-4 w-4" /> INFORMACIÓN MONITOREO</span>
                                    </AccordionTrigger>
                                    <AccordionContent>
                                        <div className="space-y-3 border-l-2 border-border/30 pl-4 text-xs">
                                            <div><p className="text-muted-foreground">Recurso monitoreado</p><p className="font-medium">{textValue(resource.details.monitored_as)}</p></div>
                                            <div><p className="text-muted-foreground">Dirección monitoreada</p><p className="font-medium">{textValue(resource.details.monitored_address)}</p></div>
                                            <div><p className="text-muted-foreground">Último chequeo</p><p className="font-medium">{formatDateTime(resource.details.last_check as string | null)}</p></div>
                                        </div>
                                    </AccordionContent>
                                </AccordionItem>
                                <AccordionItem value="tags" className="border-none">
                                    <AccordionTrigger className="cursor-pointer py-2 hover:no-underline">
                                        <span className="flex items-center gap-2 text-sm font-medium"><Tag className="h-4 w-4" /> TAGS LOCALES ({tags.length})</span>
                                    </AccordionTrigger>
                                    <AccordionContent>
                                        {tags.length === 0
                                            ? <p className="pl-4 text-xs text-muted-foreground">Sin tags locales configurados.</p>
                                            : <div className="flex flex-wrap gap-2 border-l-2 border-border/30 pl-4">{tags.map(([key, value]) => <Badge key={key} variant="secondary">{key}: {value}</Badge>)}</div>}
                                    </AccordionContent>
                                </AccordionItem>
                            </Accordion>

                            <div className="border-t pt-3 text-center text-sm text-muted-foreground">
                                <History className="mr-2 inline h-4 w-4 text-blue-500" />
                                Última sincronización: {formatDateTime(resource.sync_time)}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <div className="min-w-0 flex-1 space-y-6 overflow-hidden">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-3">
                        {summaryCards.map((metric) => {
                            const Icon = metric.icon;
                            return (
                                <Card key={metric.title} className={`${metric.border} group border-l-4 transition-all duration-200 hover:scale-[1.02] hover:shadow-md`}>
                                    <CardContent className="flex h-full flex-col p-4">
                                        <div className="flex items-center justify-between">
                                            <div className="rounded-lg bg-blue-50 p-2 transition-transform group-hover:scale-110 dark:bg-blue-950/20">
                                                <Icon className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                                            </div>
                                            <p className="text-xs font-medium text-muted-foreground">{isToday ? 'Actual' : syncDate?.toLocaleDateString('es-CL') ?? '—'}</p>
                                        </div>
                                        <h3 className="mt-2 text-sm font-medium text-muted-foreground">{metric.title}</h3>
                                        <div className="mt-auto pt-2">
                                            <p className="text-xl font-bold tracking-tight text-foreground">{metric.value}</p>
                                            <span className={`text-xs font-medium ${metric.usage.className}`}>{metric.usage.label}</span>
                                        </div>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>

                    <Card>
                        <CardHeader><CardTitle className="text-lg">Información de Facturación</CardTitle></CardHeader>
                        <CardContent className="grid grid-cols-1 gap-4 text-sm md:grid-cols-2">
                            <div><p className="text-muted-foreground">Productos facturados</p><p className="font-semibold">{textValue(resource.details.billing_products)}</p></div>
                            <div><p className="text-muted-foreground">Unidad de negocio</p><p className="font-semibold">{textValue(resource.details.business_unit)}</p></div>
                            <div><p className="text-muted-foreground">Cargo fijo</p><p className="font-semibold">{resource.details.cost_fixed == null ? '—' : formatCurrency(Number(resource.details.cost_fixed), { currency: resource.currency ?? 'COP' })}</p></div>
                            <div><p className="text-muted-foreground">Cargo variable</p><p className="font-semibold">{resource.details.cost_variable == null ? '—' : formatCurrency(Number(resource.details.cost_variable), { currency: resource.currency ?? 'COP' })}</p></div>
                        </CardContent>
                    </Card>
                </div>
            </div>

            <div className="mt-10 flex items-center gap-3 py-5">
                <ChartBar className="h-8 w-8 text-blue-500" />
                <h2 className="text-3xl font-bold text-foreground">
                    {metricMode === 'database' ? 'Métricas de Base de Datos' : 'Métricas de la Instancia'}
                </h2>
            </div>
            <Card className="w-full">
                <CardHeader><CardTitle>{metricMode === 'database' ? 'Rendimiento de la base de datos' : 'Uso y rendimiento'}</CardTitle></CardHeader>
                <CardContent className="p-0">
                    {metricMode === 'database'
                        ? <DatabaseMetricSeriesComponent
                            resourceIp={typeof resource.details.monitored_address === 'string' ? resource.details.monitored_address : null}
                            params={params}
                            databaseEngine={databaseEngine}
                        />
                        : VCENTER_VM.detailSeries && <ResourceSeriesTab resource={resource} config={VCENTER_VM} series={VCENTER_VM.detailSeries} params={params} />}
                </CardContent>
            </Card>

            <div className="mt-10 flex items-center gap-3 py-5">
                <Clock className="h-8 w-8 text-blue-500" />
                <h2 className="text-3xl font-bold text-foreground">Historial de la Instancia</h2>
            </div>
            <Card>
                <CardHeader><CardTitle>Sincronizaciones de inventario vCenter</CardTitle></CardHeader>
                <CardContent>
                    {history.length === 0
                        ? <p className="py-8 text-center text-sm text-muted-foreground">No hay sincronizaciones en el período seleccionado.</p>
                        : <div className="max-h-[480px] overflow-auto rounded-lg border">
                            <Table>
                                <TableHeader><TableRow><TableHead>Fecha</TableHead><TableHead>Estado</TableHead><TableHead>vCPU</TableHead><TableHead>RAM</TableHead><TableHead>Disco usado</TableHead><TableHead>Capacidad visible</TableHead></TableRow></TableHeader>
                                <TableBody>{history.map((snapshot, index) => (
                                    <TableRow key={`${snapshot.sync_time ?? 'snapshot'}-${index}`}>
                                        <TableCell className="whitespace-nowrap text-xs">{formatDateTime(snapshot.sync_time)}</TableCell>
                                        <TableCell><Badge variant="outline" className={statusClass(snapshot.status)}>{snapshot.status ?? '—'}</Badge></TableCell>
                                        <TableCell>{snapshot.metrics.vcpus ?? '—'}</TableCell>
                                        <TableCell>{formatValue(snapshot.metrics.memory_gb, 'gb')}</TableCell>
                                        <TableCell>{formatValue(snapshot.metrics.storage_used_gb, 'gb')}</TableCell>
                                        <TableCell>{formatValue(snapshot.metrics.storage_capacity_gb, 'gb')}</TableCell>
                                    </TableRow>
                                ))}</TableBody>
                            </Table>
                        </div>}
                </CardContent>
            </Card>
        </div>
    );
};

export const VmResourceComponent = ({
    startDate,
    endDate,
    resourceIp,
    metricMode = 'all',
    databaseEngine = 'all',
}: VmResourceComponentProps) => {
    const hasDates = Boolean(startDate && endDate);
    const selectedIp = resourceIp && resourceIp !== 'all' ? resourceIp : 'all';
    const params: QueryParams = {
        date_from: hasDates ? toApiDate(startDate as Date) : undefined,
        date_to: hasDates ? toApiDate(endDate as Date) : undefined,
        resource_ip: selectedIp,
    };
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') query.set(key, String(value));
    });

    const lookupUrl = hasDates
        ? `/api/vcenter/bridge/vcenter/consumption/vm/info?${query.toString()}`
        : null;
    const lookup = useSWR<ConsumptionInfoResponse>(lookupUrl, fetcher, SWR_OPTIONS);
    const resourceId = lookup.data?.resources[0]?.resource_id;

    const detailQuery = new URLSearchParams();
    if (hasDates) {
        detailQuery.set('date_from', toApiDate(startDate as Date));
        detailQuery.set('date_to', toApiDate(endDate as Date));
    }
    if (resourceId) detailQuery.set('resource_id', resourceId);

    const detailUrl = resourceId
        ? `/api/vcenter/bridge/vcenter/resources/vm/detail?${detailQuery.toString()}`
        : null;
    const detail = useSWR<ConsumptionResource>(detailUrl, fetcher, SWR_OPTIONS);

    return (
        <DataStateComponent
            isLoading={lookup.isLoading || Boolean(resourceId && detail.isLoading)}
            error={lookup.error || detail.error}
            isEmpty={!lookup.isLoading && (!resourceId || !detail.data)}
            emptyTitle="Sin información para la máquina virtual"
            emptyDescription="Selecciona una máquina virtual disponible en el período y aplica los filtros."
        >
            {detail.data && (
                <VmResourceContent
                    resource={detail.data}
                    params={params}
                    metricMode={metricMode}
                    databaseEngine={databaseEngine}
                />
            )}
        </DataStateComponent>
    );
};
