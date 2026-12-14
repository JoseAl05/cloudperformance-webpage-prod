'use client'

import { useMemo, useState } from 'react';
import type { CellContext } from '@tanstack/react-table';
import { Eye, Server } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { createColumns, type DynamicColumn } from '@/components/data-table/columns';
import { DataTableGrouping } from '@/components/data-table/data-table-grouping';
import type { ReconciliationResource } from '@/interfaces/vcenterReconciliation';
import { ReconciliationDetailModal } from './ReconciliationDetailModal';

type Row = ReconciliationResource & {
    resource_name: string;
    __vcenter: boolean;
    __nagios: boolean;
    __preinvoice: boolean;
    __ips: string;
    __cost: number;
};

const rowOf = (info: unknown): Row => (info as CellContext<Row, unknown>).row.original;

const PresenceBadge = ({ enabled }: { enabled: boolean }) => enabled
    ? <Badge className='bg-green-500 text-[10px] text-white hover:bg-green-500'>Presente</Badge>
    : <Badge variant='outline' className='text-[10px] text-muted-foreground'>Ausente</Badge>;

const ClassificationCell = ({ row }: { row: Row }) => {
    const count = Number(row.presence.vcenter) + Number(row.presence.nagios) + Number(row.presence.preinvoice);
    if (count === 3) {
        return <Badge className='bg-green-500 text-[10px] text-white hover:bg-green-500'>Cruce completo</Badge>;
    }
    if (count === 2) {
        return <Badge className='bg-amber-500 text-[10px] text-white hover:bg-amber-500'>Cruce parcial</Badge>;
    }
    return <Badge variant='destructive' className='text-[10px]'>Fuente única</Badge>;
};

const DetailsCell = ({ row }: { row: Row }) => {
    const [open, setOpen] = useState(false);
    return (
        <>
            <Button
                variant='ghost'
                size='sm'
                className='h-8 w-8 p-0'
                onClick={() => setOpen(true)}
                aria-label='Ver detalle'
            >
                <Eye className='h-4 w-4 text-slate-500 dark:text-slate-400' />
            </Button>
            {open && (
                <ReconciliationDetailModal
                    resource={row}
                    isOpen={open}
                    onClose={() => setOpen(false)}
                />
            )}
        </>
    );
};

export const ReconciliationResourceTable = ({ resources }: { resources: ReconciliationResource[] }) => {
    const rows = useMemo<Row[]>(() => resources.map((resource) => ({
        ...resource,
        resource_name: resource.display_name,
        __vcenter: resource.presence.vcenter,
        __nagios: resource.presence.nagios,
        __preinvoice: resource.presence.preinvoice,
        __ips: resource.ips.join(', '),
        __cost: resource.preinvoice_cost,
    })), [resources]);

    const columns = useMemo(() => {
        const definitions: DynamicColumn<Row>[] = [
            {
                header: 'Recurso',
                accessorKey: 'resource_name',
                cell: (info: unknown) => {
                    const row = rowOf(info);
                    return (
                        <div className='flex items-center gap-2'>
                            <div className='rounded border border-slate-100 bg-slate-50 p-1.5 dark:border-slate-800 dark:bg-slate-900'>
                                <Server className='h-3.5 w-3.5 text-slate-500' />
                            </div>
                            <div className='flex min-w-0 flex-col'>
                                <span className='max-w-[220px] truncate text-sm font-semibold' title={row.display_name}>
                                    {row.display_name}
                                </span>
                                <span className='max-w-[220px] truncate font-mono text-[10px] text-muted-foreground'>
                                    {row.resource_id}
                                </span>
                            </div>
                        </div>
                    );
                },
                size: 250,
            },
            {
                header: 'vCenter',
                accessorKey: '__vcenter',
                cell: (info: unknown) => <PresenceBadge enabled={rowOf(info).__vcenter} />,
                size: 110,
            },
            {
                header: 'Nagios',
                accessorKey: '__nagios',
                cell: (info: unknown) => <PresenceBadge enabled={rowOf(info).__nagios} />,
                size: 110,
            },
            {
                header: 'Prefactura',
                accessorKey: '__preinvoice',
                cell: (info: unknown) => <PresenceBadge enabled={rowOf(info).__preinvoice} />,
                size: 120,
            },
            {
                header: 'Direcciones IP',
                accessorKey: '__ips',
                cell: (info: unknown) => {
                    const value = rowOf(info).__ips;
                    return <span className='block max-w-[220px] truncate text-xs text-muted-foreground' title={value}>{value || '—'}</span>;
                },
                size: 220,
            },
            {
                header: 'Clasificación',
                accessorKey: 'presence_key',
                cell: (info: unknown) => <ClassificationCell row={rowOf(info)} />,
                size: 150,
            },
            {
                header: 'Costo prefactura',
                accessorKey: '__cost',
                desc: true,
                cell: (info: unknown) => (
                    <span className='text-xs font-bold'>
                        {rowOf(info).__cost.toLocaleString('es-CO', {
                            style: 'currency',
                            currency: 'COP',
                            maximumFractionDigits: 0,
                        })}
                    </span>
                ),
                size: 150,
            },
            {
                header: 'Detalle',
                cell: (info: unknown) => <DetailsCell row={rowOf(info)} />,
                size: 90,
            },
        ];
        return createColumns(definitions);
    }, []);

    if (resources.length === 0) return null;

    return (
        <Card className='border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950'>
            <CardHeader className='border-b bg-slate-50/40 pb-4 dark:border-slate-800 dark:bg-slate-900/20'>
                <div className='flex items-center gap-3'>
                    <div className='rounded-lg bg-blue-100 p-2 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'>
                        <Server className='h-5 w-5' />
                    </div>
                    <div>
                        <CardTitle className='text-lg font-bold'>Detalle de recursos conciliados</CardTitle>
                        <CardDescription>Presencia, clasificación y costo de cada recurso en el período.</CardDescription>
                    </div>
                </div>
            </CardHeader>
            <CardContent className='p-0'>
                <DataTableGrouping
                    columns={columns}
                    data={rows}
                    filterColumn='resource_name'
                    filterPlaceholder='Filtrar por nombre...'
                    pageSizeItems={10}
                />
            </CardContent>
        </Card>
    );
};
