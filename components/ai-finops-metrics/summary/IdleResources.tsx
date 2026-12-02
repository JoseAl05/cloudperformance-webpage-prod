import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { HardDrive, Globe, ShieldCheck, PauseCircle, Database, PiggyBank, PowerOff, Camera, Receipt } from 'lucide-react';
import {
    AiFinopsMetrics,
    IdleDisk,
    IdleInventoryItem,
    IdlePublicIp,
    IdleResources as IdleResourcesData,
    UnallocatedBilling,
} from '@/interfaces/ai-finops-metrics/aiFinopsMetricsInterfaces';
import { formatMoney, getReportCurrency } from '@/components/ai-finops-metrics/finopsCurrency';

interface IdleResourcesProps {
    data: AiFinopsMetrics;
}

const REASON_META: Record<string, { label: string; className: string }> = {
    unattached: {
        label: 'Sin adjuntar',
        className: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-800',
    },
    owner_vm_deallocated: {
        label: 'VM detenida',
        className: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-800',
    },
};

const ITEM_NAME_KEYS = ['name', 'vm_name', 'resource_name', 'snapshot_name', 'id'];

const isVcenterIdle = (idle: IdleResourcesData): boolean =>
    idle.powered_off_vms !== undefined || idle.snapshots !== undefined || idle.unallocated_billing !== undefined;

const ReasonBadge = ({ reason }: { reason: string }) => {
    const meta = REASON_META[reason] ?? {
        label: reason,
        className: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
    };
    return (
        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-medium border whitespace-nowrap ${meta.className}`}>
            {reason === 'unattached' ? <ShieldCheck className="h-3 w-3" /> : <PauseCircle className="h-3 w-3" />}
            {meta.label}
        </span>
    );
};

const EmptyIdleCard = () => (
    <Card className="border-dashed">
        <CardContent className="flex items-center gap-3 py-6">
            <ShieldCheck className="h-5 w-5 text-emerald-500" />
            <p className="text-sm text-muted-foreground">
                No se detectaron recursos inactivos facturables en este período.
            </p>
        </CardContent>
    </Card>
);

const SavingsBanner = ({
    total,
    currency,
    breakdown,
}: {
    total: number;
    currency: string;
    breakdown: { label: string; value: string }[];
}) => (
    <Card className="relative overflow-hidden border-l-4 border-l-green-500 bg-gradient-to-r from-green-50 to-transparent dark:from-green-950/30 shadow-sm">
        <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
                <span className="p-2 rounded-full bg-green-500/10">
                    <PiggyBank className="h-6 w-6 text-green-600 dark:text-green-400" />
                </span>
                <div className="flex flex-col">
                    <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                        Ahorro por limpieza de recursos inactivos
                    </span>
                    <span className="text-3xl font-extrabold tracking-tight text-green-600 dark:text-green-400">
                        {formatMoney(total, currency)}
                        <span className="text-sm font-medium text-muted-foreground"> / mes</span>
                    </span>
                </div>
            </div>
            <div className="flex gap-6">
                {breakdown.map((item) => (
                    <div key={item.label} className="flex flex-col items-start sm:items-end">
                        <span className="text-xs text-muted-foreground">{item.label}</span>
                        <span className="text-sm font-semibold">{item.value}</span>
                    </div>
                ))}
            </div>
        </CardContent>
    </Card>
);

export const IdleResources = ({ data }: IdleResourcesProps) => {
    const idle = data.idle_resources;
    const currency = idle?.currency || getReportCurrency(data);

    const { diskTotal, ipTotal, diskCount, ipCount, hasItems } = useMemo(() => {
        const disks = idle?.idle_disks ?? [];
        const ips = idle?.idle_public_ips ?? [];
        return {
            diskTotal: disks.reduce((acc, d) => acc + (d.monthly_cost_in_usd || 0), 0),
            ipTotal: ips.reduce((acc, p) => acc + (p.monthly_cost_in_usd || 0), 0),
            diskCount: disks.length,
            ipCount: ips.length,
            hasItems: disks.length > 0 || ips.length > 0,
        };
    }, [idle]);

    if (idle && isVcenterIdle(idle)) {
        return <VcenterIdleResources idle={idle} currency={currency} />;
    }

    if (!idle || !hasItems) {
        return <EmptyIdleCard />;
    }

    return (
        <div className="flex flex-col gap-4">
            <SavingsBanner
                total={idle.total_savings_usd}
                currency={currency}
                breakdown={[
                    { label: `Discos (${diskCount})`, value: formatMoney(diskTotal, currency) },
                    { label: `IPs públicas (${ipCount})`, value: formatMoney(ipTotal, currency) },
                ]}
            />

            <div className="grid gap-4 lg:grid-cols-2">
                <Card className="flex flex-col border-t-4 border-t-blue-500 shadow-sm">
                    <CardHeader className="pb-3">
                        <CardTitle className="text-base font-bold flex items-center gap-2">
                            <Database className="h-5 w-5 text-blue-500" />
                            Discos inactivos
                        </CardTitle>
                        <CardDescription>Discos facturándose sin una VM activa asociada.</CardDescription>
                    </CardHeader>
                    <CardContent className="p-0">
                        {diskCount === 0 ? (
                            <p className="px-4 pb-4 text-sm text-muted-foreground">Sin discos inactivos.</p>
                        ) : (
                            <div className="divide-y divide-border">
                                {(idle.idle_disks ?? []).map((disk) => (
                                    <DiskRow key={disk.id} disk={disk} currency={currency} />
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>

                <Card className="flex flex-col border-t-4 border-t-indigo-500 shadow-sm">
                    <CardHeader className="pb-3">
                        <CardTitle className="text-base font-bold flex items-center gap-2">
                            <Globe className="h-5 w-5 text-indigo-500" />
                            IPs públicas inactivas
                        </CardTitle>
                        <CardDescription>Direcciones IP facturándose sin asociación activa.</CardDescription>
                    </CardHeader>
                    <CardContent className="p-0">
                        {ipCount === 0 ? (
                            <p className="px-4 pb-4 text-sm text-muted-foreground">Sin IPs públicas inactivas.</p>
                        ) : (
                            <div className="divide-y divide-border">
                                {(idle.idle_public_ips ?? []).map((ip) => (
                                    <PublicIpRow key={ip.id} ip={ip} currency={currency} />
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

const VcenterIdleResources = ({ idle, currency }: { idle: IdleResourcesData; currency: string }) => {
    const poweredOff = idle.powered_off_vms ?? [];
    const snapshots = idle.snapshots ?? [];
    const unallocated = idle.unallocated_billing;
    const hasIdleItems = poweredOff.length > 0 || snapshots.length > 0;

    return (
        <div className="flex flex-col gap-4">
            {hasIdleItems ? (
                <>
                    <SavingsBanner
                        total={idle.total_savings_usd}
                        currency={currency}
                        breakdown={[
                            { label: 'VMs apagadas', value: String(poweredOff.length) },
                            { label: 'Snapshots', value: String(snapshots.length) },
                        ]}
                    />
                    <div className="grid gap-4 lg:grid-cols-2">
                        <InventoryItemsCard
                            title="VMs apagadas"
                            description="Máquinas virtuales apagadas que siguen reservando recursos."
                            emptyText="Sin VMs apagadas."
                            icon={<PowerOff className="h-5 w-5 text-blue-500" />}
                            accentClass="border-t-blue-500"
                            items={poweredOff}
                            currency={currency}
                        />
                        <InventoryItemsCard
                            title="Snapshots"
                            description="Snapshots que consumen almacenamiento."
                            emptyText="Sin snapshots."
                            icon={<Camera className="h-5 w-5 text-indigo-500" />}
                            accentClass="border-t-indigo-500"
                            items={snapshots}
                            currency={currency}
                        />
                    </div>
                </>
            ) : (
                <EmptyIdleCard />
            )}

            {unallocated && <UnallocatedBillingCard billing={unallocated} />}
        </div>
    );
};

const InventoryItemsCard = ({
    title,
    description,
    emptyText,
    icon,
    accentClass,
    items,
    currency,
}: {
    title: string;
    description: string;
    emptyText: string;
    icon: React.ReactNode;
    accentClass: string;
    items: IdleInventoryItem[];
    currency: string;
}) => (
    <Card className={`flex flex-col border-t-4 ${accentClass} shadow-sm`}>
        <CardHeader className="pb-3">
            <CardTitle className="text-base font-bold flex items-center gap-2">
                {icon}
                {title} ({items.length})
            </CardTitle>
            <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
            {items.length === 0 ? (
                <p className="px-4 pb-4 text-sm text-muted-foreground">{emptyText}</p>
            ) : (
                <div className="divide-y divide-border">
                    {items.map((item, index) => (
                        <InventoryItemRow key={index} item={item} index={index} currency={currency} />
                    ))}
                </div>
            )}
        </CardContent>
    </Card>
);

const InventoryItemRow = ({ item, index, currency }: { item: IdleInventoryItem; index: number; currency: string }) => {
    const nameKey = ITEM_NAME_KEYS.find((key) => typeof item[key] === 'string' && item[key] !== '');
    const costKey = Object.keys(item).find(
        (key) => (key.includes('cost') || key.includes('saving')) && typeof item[key] === 'number'
    );
    const details = Object.entries(item)
        .filter(([key, value]) => key !== nameKey && key !== costKey && ['string', 'number', 'boolean'].includes(typeof value))
        .slice(0, 4);

    return (
        <div className="flex items-start justify-between gap-3 p-4 transition-colors hover:bg-muted/40">
            <div className="flex min-w-0 flex-col gap-1.5">
                <span className="truncate text-sm font-medium text-foreground">
                    {nameKey ? String(item[nameKey]) : `Elemento ${index + 1}`}
                </span>
                {details.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                        {details.map(([key, value]) => (
                            <span
                                key={key}
                                className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-medium border bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700"
                            >
                                {key}: {String(value)}
                            </span>
                        ))}
                    </div>
                )}
            </div>
            {costKey && (
                <span className="shrink-0 whitespace-nowrap text-sm font-bold text-green-600 dark:text-green-400">
                    {formatMoney(item[costKey] as number, currency)}
                </span>
            )}
        </div>
    );
};

const UnallocatedBillingCard = ({ billing }: { billing: UnallocatedBilling }) => (
    <Card className="border-l-4 border-l-amber-500 shadow-sm">
        <CardHeader className="pb-3">
            <CardTitle className="text-base font-bold flex items-center gap-2">
                <Receipt className="h-5 w-5 text-amber-500" />
                Facturación sin recurso asociado · {billing.billing_period}
            </CardTitle>
            <CardDescription>{billing.description}</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg border p-3">
                <span className="text-xs text-muted-foreground uppercase tracking-wider">Fija</span>
                <div className="text-lg font-bold tabular-nums">{formatMoney(billing.fijo.cost, billing.currency)}</div>
                <span className="text-xs text-muted-foreground">{billing.fijo.billed_hosts} hosts facturados</span>
            </div>
            <div className="rounded-lg border p-3">
                <span className="text-xs text-muted-foreground uppercase tracking-wider">Variable</span>
                <div className="text-lg font-bold tabular-nums">{formatMoney(billing.variable.cost, billing.currency)}</div>
                <span className="text-xs text-muted-foreground">{billing.variable.billed_hosts} hosts facturados</span>
            </div>
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 dark:border-amber-900 dark:bg-amber-950/20">
                <span className="text-xs text-muted-foreground uppercase tracking-wider">Total sin asignar</span>
                <div className="text-lg font-bold tabular-nums text-amber-700 dark:text-amber-300">
                    {formatMoney(billing.total_cost, billing.currency)}
                </div>
                <span className="text-xs text-muted-foreground">Brecha de asignación, no es un ahorro</span>
            </div>
        </CardContent>
    </Card>
);

const DiskRow = ({ disk, currency }: { disk: IdleDisk; currency: string }) => (
    <div className="flex items-start justify-between gap-3 p-4 transition-colors hover:bg-muted/40">
        <div className="flex min-w-0 flex-col gap-1.5">
            <span className="truncate text-sm font-medium text-foreground" title={disk.name}>
                {disk.name}
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
                <ReasonBadge reason={disk.reason} />
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-medium border bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700">
                    <HardDrive className="h-3 w-3" />
                    {disk.disk_size_gb} GB
                </span>
                <span className="text-[10px] text-muted-foreground">{disk.disk_state}</span>
            </div>
        </div>
        <span className="shrink-0 whitespace-nowrap text-sm font-bold text-green-600 dark:text-green-400">
            {formatMoney(disk.monthly_cost_in_usd, currency)}
        </span>
    </div>
);

const PublicIpRow = ({ ip, currency }: { ip: IdlePublicIp; currency: string }) => (
    <div className="flex items-start justify-between gap-3 p-4 transition-colors hover:bg-muted/40">
        <div className="flex min-w-0 flex-col gap-1.5">
            <span className="truncate text-sm font-medium text-foreground" title={ip.name}>
                {ip.name}
            </span>
            {ip.allocation_method && (
                <span className="inline-flex w-fit items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-medium border bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700">
                    {ip.allocation_method}
                </span>
            )}
        </div>
        <span className="shrink-0 whitespace-nowrap text-sm font-bold text-green-600 dark:text-green-400">
            {formatMoney(ip.monthly_cost_in_usd, currency)}
        </span>
    </div>
);
