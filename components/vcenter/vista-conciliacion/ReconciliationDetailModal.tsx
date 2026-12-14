'use client'

import { CheckCircle2, Database, Link2, MonitorCog, ReceiptText, XCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { HistoryModal, type HistoryModalTab } from '@/components/general_gcp/modal/HistoryModal';
import type { ReconciliationResource } from '@/interfaces/vcenterReconciliation';

const formatValue = (value: unknown) => {
    if (Array.isArray(value)) return value.join(', ') || '—';
    if (value === null || value === undefined || value === '') return '—';
    if (typeof value === 'number') return value.toLocaleString('es-CO');
    return String(value);
};

const PresenceCard = ({
    title,
    enabled,
    count,
    icon: Icon,
}: {
    title: string;
    enabled: boolean;
    count: number;
    icon: typeof Database;
}) => (
    <div className='rounded-xl border bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900/50'>
        <div className='flex items-start justify-between'>
            <div>
                <span className='text-xs font-bold uppercase text-muted-foreground'>{title}</span>
                <p className='mt-1 text-2xl font-bold'>{count}</p>
            </div>
            <Icon className='h-5 w-5 text-blue-600' />
        </div>
        <div className='mt-3 flex items-center gap-2 text-xs'>
            {enabled
                ? <CheckCircle2 className='h-4 w-4 text-emerald-600' />
                : <XCircle className='h-4 w-4 text-slate-400' />}
            <span>{enabled ? 'Presente en la fuente' : 'Ausente en la fuente'}</span>
        </div>
    </div>
);

const SummaryTab = ({ resource }: { resource: ReconciliationResource }) => (
    <ScrollArea className='flex-1'>
        <div className='space-y-6 p-6'>
            <div className='grid grid-cols-1 gap-4 md:grid-cols-3'>
                <PresenceCard title='vCenter' enabled={resource.presence.vcenter} count={resource.vcenter.length} icon={Database} />
                <PresenceCard title='Nagios' enabled={resource.presence.nagios} count={resource.nagios.length} icon={MonitorCog} />
                <PresenceCard title='Prefactura' enabled={resource.presence.preinvoice} count={resource.preinvoice.length} icon={ReceiptText} />
            </div>
            <div className='rounded-lg border p-4 dark:border-slate-800'>
                <h4 className='mb-3 text-sm font-semibold'>Información general</h4>
                <div className='grid grid-cols-1 gap-4 text-sm md:grid-cols-2'>
                    <div>
                        <span className='text-muted-foreground'>Nombre canónico:</span>
                        <p className='font-medium'>{resource.display_name}</p>
                    </div>
                    <div>
                        <span className='text-muted-foreground'>Identificador lógico:</span>
                        <p className='break-all font-mono text-xs font-medium'>{resource.resource_id}</p>
                    </div>
                    <div>
                        <span className='text-muted-foreground'>Direcciones IP:</span>
                        <p className='font-medium'>{resource.ips.join(', ') || '—'}</p>
                    </div>
                    <div>
                        <span className='text-muted-foreground'>Costo prefactura:</span>
                        <p className='font-bold'>
                            {resource.preinvoice_cost.toLocaleString('es-CO', {
                                style: 'currency',
                                currency: 'COP',
                                maximumFractionDigits: 0,
                            })}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    </ScrollArea>
);

const SourceSection = ({
    title,
    rows,
    icon: Icon,
}: {
    title: string;
    rows: Array<Record<string, unknown>>;
    icon: typeof Database;
}) => (
    <div className='overflow-hidden rounded-lg border dark:border-slate-800'>
        <div className='flex items-center gap-2 border-b bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-900'>
            <Icon className='h-4 w-4 text-blue-600' />
            <h5 className='text-sm font-semibold'>{title}</h5>
            <Badge variant='secondary'>{rows.length}</Badge>
        </div>
        {rows.length ? (
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Campo</TableHead>
                        <TableHead>Valor</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {rows.flatMap((row, rowIndex) => Object.entries(row).map(([key, value]) => (
                        <TableRow key={title + '-' + rowIndex + '-' + key}>
                            <TableCell className='font-mono text-xs font-semibold'>{key}</TableCell>
                            <TableCell className='max-w-xl break-all text-xs'>{formatValue(value)}</TableCell>
                        </TableRow>
                    )))}
                </TableBody>
            </Table>
        ) : (
            <p className='p-6 text-center text-sm text-muted-foreground'>No existe información en esta fuente.</p>
        )}
    </div>
);

const SourcesTab = ({ resource }: { resource: ReconciliationResource }) => (
    <ScrollArea className='flex-1'>
        <div className='space-y-4 p-6'>
            <SourceSection title='Inventario vCenter' rows={resource.vcenter} icon={Database} />
            <SourceSection title='Monitoreo Nagios' rows={resource.nagios} icon={MonitorCog} />
            <SourceSection title='Prefactura' rows={resource.preinvoice} icon={ReceiptText} />
        </div>
    </ScrollArea>
);

const MatchingTab = ({ resource }: { resource: ReconciliationResource }) => (
    <ScrollArea className='flex-1'>
        <div className='space-y-4 p-6'>
            <div className='rounded-lg border-l-4 border-blue-500 bg-blue-50 p-4 text-blue-900 dark:bg-blue-950/40 dark:text-blue-200'>
                <h4 className='flex items-center gap-2 text-sm font-bold'>
                    <Link2 className='h-5 w-5' /> Reglas utilizadas para formar el recurso lógico
                </h4>
                <p className='mt-2 text-sm opacity-90'>
                    El enlace prioriza nombres exactos y normalizados. La IP solo se utiliza cuando los nombres también son similares.
                </p>
            </div>
            <div className='rounded-lg border p-4 dark:border-slate-800'>
                <h5 className='mb-3 text-sm font-semibold'>Reglas aplicadas</h5>
                <div className='flex flex-wrap gap-2'>
                    {resource.match_rules.length
                        ? resource.match_rules.map((rule) => <Badge key={rule} variant='secondary'>{rule}</Badge>)
                        : <span className='text-sm text-muted-foreground'>Recurso presente en una sola fuente; no requirió enlace.</span>}
                </div>
            </div>
        </div>
    </ScrollArea>
);

interface ReconciliationDetailModalProps {
    resource: ReconciliationResource;
    isOpen: boolean;
    onClose: () => void;
}

export const ReconciliationDetailModal = ({
    resource,
    isOpen,
    onClose,
}: ReconciliationDetailModalProps) => {
    const tabs: HistoryModalTab[] = [
        { value: 'resumen', label: 'Información', content: <SummaryTab resource={resource} /> },
        { value: 'fuentes', label: 'Fuentes', content: <SourcesTab resource={resource} /> },
        { value: 'conciliacion', label: 'Conciliación', content: <MatchingTab resource={resource} /> },
    ];
    return (
        <HistoryModal
            isOpen={isOpen}
            onClose={onClose}
            title={resource.resource_id}
            subTitle={resource.display_name}
            region={resource.ips[0] ?? 'Sin IP'}
            resourceType='Recurso conciliado'
            tabs={tabs}
        />
    );
};
