'use client'

import { Badge } from '@/components/ui/badge';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { ReconciliationResource } from '@/interfaces/vcenterReconciliation';

export type ReconciliationQualityMode = 'normalized' | 'ip-name' | 'alternate-names' | 'ip-conflicts';

export interface ReconciliationIpConflict {
    ip: string;
    resources: ReconciliationResource[];
}

const COPY: Record<ReconciliationQualityMode, { title: string; description: string }> = {
    normalized: {
        title: 'Enlaces normalizados',
        description: 'Recursos conciliados después de normalizar separadores y ceros iniciales.',
    },
    'ip-name': {
        title: 'Enlaces por IP y nombre',
        description: 'Recursos conciliados por compartir IP y tener nombres similares.',
    },
    'alternate-names': {
        title: 'Nombres facturados alternos',
        description: 'Recursos que aparecen con más de un nombre dentro de la prefactura.',
    },
    'ip-conflicts': {
        title: 'Conflictos de IP',
        description: 'Direcciones IP asociadas a más de un recurso lógico.',
    },
};

const values = (value: unknown): string[] => {
    if (Array.isArray(value)) return value.map(String).filter(Boolean);
    if (typeof value === 'string' && value.trim()) return [value.trim()];
    return [];
};

const namesFrom = (rows: Array<Record<string, unknown>>, keys: string[]) => Array.from(new Set(
    rows.flatMap((row) => keys.flatMap((key) => values(row[key]))),
)).sort((left, right) => left.localeCompare(right));

const NameList = ({ names }: { names: string[] }) => names.length ? (
    <div className='flex max-w-[260px] flex-wrap gap-1'>
        {names.map((name) => <Badge key={name} variant='secondary' className='font-normal'>{name}</Badge>)}
    </div>
) : <span className='text-muted-foreground'>—</span>;

interface ReconciliationQualityModalProps {
    isOpen: boolean;
    onClose: () => void;
    mode: ReconciliationQualityMode;
    resources: ReconciliationResource[];
    conflicts: ReconciliationIpConflict[];
}

export const ReconciliationQualityModal = ({
    isOpen,
    onClose,
    mode,
    resources,
    conflicts,
}: ReconciliationQualityModalProps) => {
    const total = mode === 'ip-conflicts' ? conflicts.length : resources.length;

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className='w-[calc(100vw-2rem)] overflow-hidden sm:max-w-6xl'>
                <DialogHeader className='pr-8'>
                    <DialogTitle>{COPY[mode].title}</DialogTitle>
                    <DialogDescription>{COPY[mode].description} Total: {total}.</DialogDescription>
                </DialogHeader>

                <ScrollArea className='h-[65vh] max-h-[650px] w-full min-w-0 rounded-lg border'>
                    {mode === 'ip-conflicts' ? (
                        <Table className='min-w-[760px]'>
                            <TableHeader className='sticky top-0 z-10 bg-background'>
                                <TableRow>
                                    <TableHead className='w-[180px]'>Dirección IP</TableHead>
                                    <TableHead className='w-[120px]'>Recursos</TableHead>
                                    <TableHead>Recursos lógicos asociados</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {conflicts.map((conflict) => (
                                    <TableRow key={conflict.ip}>
                                        <TableCell className='font-mono text-xs font-semibold'>{conflict.ip}</TableCell>
                                        <TableCell><Badge variant='outline'>{conflict.resources.length}</Badge></TableCell>
                                        <TableCell>
                                            <div className='flex flex-wrap gap-1'>
                                                {conflict.resources.map((resource) => (
                                                    <Badge key={resource.resource_id} variant='secondary'>{resource.display_name}</Badge>
                                                ))}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    ) : (
                        <Table className='min-w-[1050px]'>
                            <TableHeader className='sticky top-0 z-10 bg-background'>
                                <TableRow>
                                    <TableHead className='w-[210px]'>Recurso lógico</TableHead>
                                    <TableHead className='w-[160px]'>Direcciones IP</TableHead>
                                    <TableHead>Nombre vCenter</TableHead>
                                    <TableHead>Nombre Nagios</TableHead>
                                    <TableHead>Nombre prefactura</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {resources.map((resource) => (
                                    <TableRow key={resource.resource_id}>
                                        <TableCell>
                                            <p className='font-semibold'>{resource.display_name}</p>
                                            <p className='font-mono text-[10px] text-muted-foreground'>{resource.resource_id}</p>
                                        </TableCell>
                                        <TableCell className='text-xs text-muted-foreground'>
                                            {resource.ips.join(', ') || '—'}
                                        </TableCell>
                                        <TableCell>
                                            <NameList names={namesFrom(resource.vcenter, ['name', 'guest_hostname'])} />
                                        </TableCell>
                                        <TableCell>
                                            <NameList names={namesFrom(resource.nagios, ['hosts'])} />
                                        </TableCell>
                                        <TableCell>
                                            <NameList names={namesFrom(resource.preinvoice, ['hosts'])} />
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                    <ScrollBar orientation='horizontal' />
                </ScrollArea>
            </DialogContent>
        </Dialog>
    );
};
